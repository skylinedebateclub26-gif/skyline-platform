// Skylar's brain, shared by every API route.
//
// Everything that talks to the Anthropic API lives here: the knowledge base,
// the schemas, the structured call helper, the guide generators and the
// timing records. The routes in pages/api are thin wrappers around it.
import crypto from 'crypto';
import Anthropic from '@anthropic-ai/sdk';
import { getRedis, parseEntry } from './redis';
import { CONCOURS_LIST, FIELDS } from './concours';
import { CONCOURS_FACTS } from './concoursFacts';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Give up 20 seconds before Vercel would, so the student sees a clear message
// and the logs get a timing line instead of a bare 504.
export const MAX_DURATION = 300;
export const DEADLINE_MS = Number(process.env.SKYLAR_DEADLINE_MS) || (MAX_DURATION - 20) * 1000;

// Bump this whenever prompt wording changes, so cached guides are regenerated.
const PROMPT_VERSION = '2026-12-22';
const GUIDE_TTL_SECONDS = 30 * 24 * 60 * 60;

// Models and effort can be changed in Vercel (Settings, Environment Variables)
// without touching the code, for example to try claude-sonnet-5 on a preview first.
export const MODELS = {
  match: process.env.SKYLAR_MATCH_MODEL || 'claude-sonnet-4-6',
  detail: process.env.SKYLAR_DETAIL_MODEL || process.env.SKYLAR_MATCH_MODEL || 'claude-sonnet-4-6',
  guide: process.env.SKYLAR_GUIDE_MODEL || 'claude-haiku-4-5-20251001',
};

// Effort trades depth for speed. Anthropic recommends setting it explicitly on
// Sonnet 4.6, whose default (high) can add delay. Haiku 4.5 does not accept it.
const EFFORT_LEVELS = ['low', 'medium', 'high'];
const EFFORT_MODELS = ['claude-sonnet-5', 'claude-sonnet-4-6', 'claude-opus-5', 'claude-opus-4-8', 'claude-opus-4-7', 'claude-opus-4-6', 'claude-opus-4-5', 'claude-fable-5'];
export function effortFor(model, requested) {
  if (!EFFORT_MODELS.some(prefix => model.startsWith(prefix))) return undefined;
  return EFFORT_LEVELS.includes(requested) ? requested : 'medium';
}
export const EFFORT = {
  match: effortFor(MODELS.match, process.env.SKYLAR_MATCH_EFFORT || 'medium'),
  detail: effortFor(MODELS.detail, process.env.SKYLAR_DETAIL_EFFORT || 'medium'),
  guide: effortFor(MODELS.guide, process.env.SKYLAR_GUIDE_EFFORT || 'low'),
};

// Newer models (Sonnet 5 onwards) think before answering unless told not to,
// which adds delay. Skylar's answers are short and structured, so thinking is
// switched off. Fable models always think and do not accept this setting.
export const thinkingFor = model => (model.startsWith('claude-fable') ? undefined : { type: 'disabled' });

export const CONCOURS_BY_ID = Object.fromEntries(CONCOURS_LIST.map(c => [c.id, c]));
export const CONCOURS_IDS = CONCOURS_LIST.map(c => c.id);
// The API may change the capitalisation of enum values, so IDs are matched case-insensitively.
export const CONCOURS_ID_LOOKUP = Object.fromEntries(CONCOURS_IDS.map(id => [id.toLowerCase(), id]));

export class SkylarError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
export const fingerprint = text => crypto.createHash('sha256').update(text).digest('hex').slice(0, 16);

// ─────────────────────────────────────────────────────────────────────────────
// LIVE KNOWLEDGE UPDATES (from the admin "Update Skylar" panel)
// ─────────────────────────────────────────────────────────────────────────────
export async function getLiveKnowledgeUpdates() {
  const redis = getRedis();
  if (!redis) return '';
  try {
    const raw = await redis.lrange('skyline:knowledge_updates', 0, 49);
    const updates = (raw || []).map(parseEntry).filter(u => u && u.title && u.content);
    if (!updates.length) return '';
    return '\n\n=== LIVE ADMIN UPDATES (these override the knowledge base where they conflict) ===\n' +
      updates.map(u => `[${u.category}] ${u.title}: ${u.content}`).join('\n') +
      '\n=== END UPDATES ===';
  } catch (err) {
    console.error('KNOWLEDGE READ ERROR:', err.message);
    return '';
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// STRUCTURED CALL HELPER
// The schema is enforced by the API through grammar-constrained sampling.
// The call is streamed so the log can separate time to first token (grammar
// compilation or queueing) from total time (output volume).
// ─────────────────────────────────────────────────────────────────────────────
export async function callStructured({ model, effort, maxTokens, system, prompt, schema, label, deadlineAt }) {
  const t0 = Date.now();
  console.log(`[${label}] start model=${model} effort=${effort || 'n/a'} max_tokens=${maxTokens}`);

  const controller = new AbortController();
  const killer = setTimeout(() => controller.abort(), Math.max(1000, deadlineAt - t0));

  let ttft = null;
  let msg;
  try {
    const thinking = thinkingFor(model);
    const stream = client.messages.stream(
      {
        model,
        max_tokens: maxTokens,
        // The system block (Skylar's persona and the knowledge base) is identical
        // for every call, so it is cached: calls within 5 minutes of each other
        // read it at a tenth of the input price.
        system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content: prompt }],
        ...(thinking ? { thinking } : {}),
        output_config: { format: { type: 'json_schema', schema }, ...(effort ? { effort } : {}) },
      },
      { signal: controller.signal },
    );
    stream.on('text', () => { if (ttft === null) ttft = Date.now() - t0; });
    msg = await stream.finalMessage();
  } catch (err) {
    const elapsed = Date.now() - t0;
    console.error(`[${label}] FAILED after ${elapsed}ms ttft=${ttft === null ? 'never' : ttft + 'ms'} :: ${err.message}`);
    if (controller.signal.aborted) {
      console.error(ttft === null
        ? `[${label}] DIAGNOSIS: no first token before the deadline. Suspect grammar compilation or API queueing.`
        : `[${label}] DIAGNOSIS: first token at ${ttft}ms, then ran out of time. Output volume is the bottleneck.`);
      throw new SkylarError(503, 'timeout', 'Skylar is taking longer than usual. Please try again in a minute.');
    }
    throw err;
  } finally {
    clearTimeout(killer);
  }

  const total = Date.now() - t0;
  const usage = msg.usage || {};
  console.log(
    `[${label}] stop_reason=${msg.stop_reason} ttft=${ttft}ms total=${total}ms ` +
    `in=${usage.input_tokens} out=${usage.output_tokens} ` +
    `cache_read=${usage.cache_read_input_tokens || 0} cache_write=${usage.cache_creation_input_tokens || 0}`
  );

  if (msg.stop_reason === 'max_tokens') {
    console.error(`[${label}] Response cut off at ${maxTokens} output tokens. Raise max_tokens for ${label}.`);
    throw new SkylarError(502, 'truncated', 'Skylar\'s answer was cut short. Please try again.');
  }
  if (msg.stop_reason === 'refusal') {
    throw new SkylarError(422, 'refusal', 'Skylar could not answer this request. Please review your answers and try again.');
  }

  const block = msg.content.find(b => b.type === 'text');
  if (!block || !block.text) {
    throw new Error(`No text block for ${label}. Got: ${msg.content.map(b => b.type).join(', ') || 'nothing'}`);
  }

  try {
    return { data: JSON.parse(block.text), meta: { ttft, total, out: usage.output_tokens || 0 } };
  } catch (e) {
    console.error(`[${label}] RAW AI RESPONSE >>>`, block.text);
    throw new Error(`Parse failed despite structured outputs: ${e.message}`);
  }
}

// Turns any failure into a status code and a message a student can act on.
// Technical detail stays in the Vercel logs.
export function toSkylarError(err) {
  if (err instanceof SkylarError) return err;
  if (err instanceof Anthropic.RateLimitError) {
    return new SkylarError(429, 'rate_limited', 'Skylar is helping many students right now. Please wait a minute and try again.');
  }
  if (err instanceof Anthropic.AuthenticationError) {
    return new SkylarError(503, 'auth', 'Skylar is unavailable right now. Please let the Skyline team know.');
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return new SkylarError(503, 'connection', 'Skylar could not be reached. Please try again in a minute.');
  }
  if (err instanceof Anthropic.APIError && (err.status === 529 || err.status >= 500)) {
    return new SkylarError(503, 'overloaded', 'Skylar is briefly unavailable. Please try again in a minute.');
  }
  return new SkylarError(500, 'server_error', 'Something went wrong on our side. Please try again.');
}

export function sendError(res, label, err) {
  const e = toSkylarError(err);
  console.error(`${label} ERROR [${e.code}]:`, err.message);
  return res.status(e.status).json({ error: e.message, code: e.code });
}

// ─────────────────────────────────────────────────────────────────────────────
// SCHEMAS
// Every property is required and every object sets additionalProperties: false.
// Limits such as maxItems are written here for readability, but the API rejects
// them with a 400 error, so apiSchema() moves them into the field descriptions,
// where the model still reads them. Enums are kept, because the API enforces
// them. (The SDK's own helper moves enums into the description too, which would
// let the model write exam IDs that do not exist, so it is not used.)
// ─────────────────────────────────────────────────────────────────────────────
const KEEP = {
  common: ['type', 'description', 'enum', 'const'],
  object: ['properties', 'required'],
  array: ['items'],
  string: ['format'],
};
const STRING_FORMATS = new Set(['date-time', 'time', 'date', 'duration', 'email', 'hostname', 'uri', 'ipv4', 'ipv6', 'uuid']);

export function apiSchema(schema) {
  const out = {};
  const moved = [];
  const keep = new Set([...KEEP.common, ...(KEEP[schema.type] || [])]);
  for (const [key, value] of Object.entries(schema)) {
    if (key === 'properties') {
      out.properties = Object.fromEntries(Object.entries(value).map(([name, sub]) => [name, apiSchema(sub)]));
    } else if (key === 'items') {
      out.items = apiSchema(value);
    } else if (key === 'minItems' && (value === 0 || value === 1)) {
      out.minItems = value;
    } else if (key === 'format' && !STRING_FORMATS.has(value)) {
      moved.push([key, value]);
    } else if (keep.has(key)) {
      out[key] = value;
    } else if (key !== 'additionalProperties') {
      moved.push([key, value]);
    }
  }
  if (schema.type === 'object') out.additionalProperties = false;
  if (moved.length) {
    const note = `{${moved.map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ')}}`;
    out.description = out.description ? `${out.description}\n\n${note}` : note;
  }
  return out;
}

// Career Match runs in two steps (see careerMatch below), so it has two schemas.
const MATCH_PLAN_SCHEMA = {
  type: 'object',
  properties: {
    headline: { type: 'string', description: '8 to 10 words. Personalised to this student.' },
    summary: { type: 'string', description: 'Exactly two sentences, maximum 45 words total.' },
    riasec_primary: { type: 'string', enum: ['R', 'I', 'A', 'S', 'E', 'C'] },
    riasec_secondary: { type: 'string', enum: ['R', 'I', 'A', 'S', 'E', 'C'] },
    profile_tags: { type: 'array', items: { type: 'string' }, maxItems: 4 },
    careers: {
      type: 'array',
      minItems: 7,
      maxItems: 7,
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          field: { type: 'string' },
          score: { type: 'integer', description: '30 to 92. Top match between 82 and 92.' },
          // Only IDs are written by the AI. The exam facts are attached on the server
          // from lib/concoursFacts.js, which is faster and cannot invent figures.
          concours_ids: {
            type: 'array',
            items: { type: 'string', enum: CONCOURS_IDS },
            maxItems: 3,
            description: 'IDs of the listed entrance exams that lead to this career, most relevant first. Leave empty when none of the listed exams applies.'
          },
          civil_service: { type: 'boolean' }
        },
        required: ['title', 'field', 'score', 'concours_ids', 'civil_service'],
        additionalProperties: false
      }
    }
  },
  required: ['headline', 'summary', 'riasec_primary', 'riasec_secondary', 'profile_tags', 'careers'],
  additionalProperties: false
};

const MATCH_DETAIL_SCHEMA = {
  type: 'object',
  properties: {
    why: { type: 'string', description: 'Exactly three sentences, maximum 60 words total. Reference the student actual answers.' },
    score_breakdown: {
      type: 'object',
      properties: {
        personality_fit: { type: 'integer' },
        values_alignment: { type: 'integer' },
        academic_match: { type: 'integer' }
      },
      required: ['personality_fit', 'values_alignment', 'academic_match'],
      additionalProperties: false
    },
    entry_path: { type: 'string', description: 'One short line on how to enter this career in Cameroon, for example the exam and the school. Maximum 15 words.' },
    duration: { type: 'string', description: 'Length of training, maximum 8 words.' },
    global_perspective: { type: 'string', description: 'One to two sentences, maximum 35 words.' }
  },
  required: ['why', 'score_breakdown', 'entry_path', 'duration', 'global_perspective'],
  additionalProperties: false
};

const CONCOURS_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    short_name: { type: 'string' },
    institution: { type: 'string' },
    location: { type: 'string' },
    field: { type: 'string' },
    overview: { type: 'string', description: 'Two to three sentences, maximum 55 words.' },
    exam_format: {
      type: 'object',
      properties: {
        papers: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              subject: { type: 'string' },
              duration: { type: 'string' },
              coefficient: { type: 'number' },
              questions: { type: 'string' },
              note: { type: 'string' }
            },
            required: ['subject', 'duration', 'coefficient', 'questions', 'note'],
            additionalProperties: false
          }
        },
        total_duration: { type: 'string' },
        structure_note: { type: 'string', description: 'One sentence, maximum 25 words.' }
      },
      required: ['papers', 'total_duration', 'structure_note'],
      additionalProperties: false
    },
    centres: { type: 'array', items: { type: 'string' } },
    eligibility: {
      type: 'object',
      properties: {
        diplomas: { type: 'array', items: { type: 'string' } },
        subjects_required: { type: 'array', items: { type: 'string' } },
        other: { type: 'string' }
      },
      required: ['diplomas', 'subjects_required', 'other'],
      additionalProperties: false
    },
    registration: {
      type: 'object',
      properties: {
        method: { type: 'string' },
        website: { type: 'string' },
        fee: { type: 'string' },
        deadline: { type: 'string' },
        documents: { type: 'array', items: { type: 'string' } , maxItems: 6 }
      },
      required: ['method', 'website', 'fee', 'deadline', 'documents'],
      additionalProperties: false
    },
    difficulty: {
      type: 'object',
      properties: {
        level: { type: 'string' },
        hardest_paper: { type: 'string' },
        honest_assessment: { type: 'string', description: 'Two sentences, maximum 40 words.' }
      },
      required: ['level', 'hardest_paper', 'honest_assessment'],
      additionalProperties: false
    },
    preparation: {
      type: 'object',
      properties: {
        timeline: { type: 'string' },
        key_topics: { type: 'array', items: { type: 'string' } , maxItems: 5 },
        common_mistakes: { type: 'array', items: { type: 'string' } , maxItems: 4 },
        study_strategy: { type: 'string', description: 'Three sentences, maximum 65 words.' },
        past_questions: { type: 'string' }
      },
      required: ['timeline', 'key_topics', 'common_mistakes', 'study_strategy', 'past_questions'],
      additionalProperties: false
    },
    career_outcomes: {
      type: 'object',
      properties: {
        degree_awarded: { type: 'string' },
        duration: { type: 'string' },
        career_paths: { type: 'array', items: { type: 'string' } , maxItems: 5 },
        civil_service: { type: 'boolean' },
      },
      required: ['degree_awarded', 'duration', 'career_paths', 'civil_service'],
      additionalProperties: false
    },
    global_perspective: {
      type: 'object',
      properties: {
        comparable_to: { type: 'string' },
        international_recognition: { type: 'string', description: 'One to two sentences, maximum 35 words.' },
        study_abroad_pathway: { type: 'string', description: 'One to two sentences, maximum 35 words.' },
        work_abroad_pathway: { type: 'string', description: 'One to two sentences, maximum 35 words.' },
        cameroon_vs_abroad: { type: 'string', description: 'Two sentences, maximum 40 words.' }
      },
      required: ['comparable_to', 'international_recognition', 'study_abroad_pathway', 'work_abroad_pathway', 'cameroon_vs_abroad'],
      additionalProperties: false
    },
    insider_tips: { type: 'array', items: { type: 'string' } , maxItems: 4 }
  },
  required: ['name', 'short_name', 'institution', 'location', 'field', 'overview', 'exam_format', 'centres', 'eligibility', 'registration', 'difficulty', 'preparation', 'career_outcomes', 'global_perspective', 'insider_tips'],
  additionalProperties: false
};

const GLOBAL_SCHEMA = {
  type: 'object',
  properties: {
    field: { type: 'string' },
    cameroon_overview: { type: 'string', description: 'Two to three sentences, maximum 55 words.' },
    cameroon_strengths: { type: 'array', items: { type: 'string' } , maxItems: 4 },
    cameroon_challenges: { type: 'array', items: { type: 'string' } , maxItems: 3 },
    comparison: {
      type: 'array',
      minItems: 5,
      maxItems: 5,
      items: {
        type: 'object',
        properties: {
          country: { type: 'string' },
          system: { type: 'string', description: 'One sentence, maximum 20 words.' },
          similarities: { type: 'string', description: 'One sentence, maximum 20 words.' },
          differences: { type: 'string', description: 'One sentence, maximum 20 words.' },
          mutual_recognition: { type: 'string', description: 'One sentence, maximum 20 words.' }
        },
        required: ['country', 'system', 'similarities', 'differences', 'mutual_recognition'],
        additionalProperties: false
      }
    },
    qualification_journey: {
      type: 'object',
      properties: {
        to_study_in_france: { type: 'string', description: 'One to two sentences, maximum 30 words.' },
        to_study_in_uk: { type: 'string', description: 'One to two sentences, maximum 30 words.' },
        to_study_in_us: { type: 'string', description: 'One to two sentences, maximum 30 words.' },
        to_work_in_france: { type: 'string', description: 'One to two sentences, maximum 30 words.' },
        to_work_in_uk: { type: 'string', description: 'One to two sentences, maximum 30 words.' },
        to_work_in_us: { type: 'string', description: 'One to two sentences, maximum 30 words.' }
      },
      required: ['to_study_in_france', 'to_study_in_uk', 'to_study_in_us', 'to_work_in_france', 'to_work_in_uk', 'to_work_in_us'],
      additionalProperties: false
    },
    reality_check: { type: 'string', description: 'Three sentences, maximum 65 words.' },
    opportunity_hotspots: { type: 'array', items: { type: 'string' } , maxItems: 4 },
    cameroonian_advantage: { type: 'string', description: 'One to two sentences, maximum 35 words.' }
  },
  required: ['field', 'cameroon_overview', 'cameroon_strengths', 'cameroon_challenges', 'comparison', 'qualification_journey', 'reality_check', 'opportunity_hotspots', 'cameroonian_advantage'],
  additionalProperties: false
};

export const MATCH_PLAN_API_SCHEMA = apiSchema(MATCH_PLAN_SCHEMA);
export const MATCH_DETAIL_API_SCHEMA = apiSchema(MATCH_DETAIL_SCHEMA);
export const CONCOURS_API_SCHEMA = apiSchema(CONCOURS_SCHEMA);
export const GLOBAL_API_SCHEMA = apiSchema(GLOBAL_SCHEMA);

// ─────────────────────────────────────────────────────────────────────────────
// KNOWLEDGE BASE
// ─────────────────────────────────────────────────────────────────────────────
export const KB = `
CAMEROON COMPETITIVE ENTRANCE EXAMINATIONS

HOW TO USE THESE FACTS
Every date, fee and number of places below describes the 2026 session unless another year is named. The texts for the 2027 session have not been published yet. When a student asks about 2027, say plainly that the 2027 communique is not out, give the 2026 figure as the most recent one, and say that it is likely but not certain to be repeated. Never present a 2026 date as though it were the date to plan for now. Where a line is marked "reported", it comes from a Cameroonian information site rather than from the ministry's own text, so tell the student it still needs checking against the communique.

ENGINEERING
ENSPY (Ecole Nationale Superieure Polytechnique de Yaounde): Sciences and Technologies track (400 places) tests 2x Maths papers + 2x Physics papers each 3 hours equal weight. Digital Arts track (30 places) tests Maths, Computer Science, General Arts. Online registration at polytechnique.cm/concours. Centres: all 10 regional capitals. Eligibility: Bac C/D/E/F or GCE A/L with Further Maths and Physics. No age limit published. Leads to Ingenieur de Conception diploma (5-year equivalent). Considered the most competitive engineering school in Cameroon.

FET (Faculty of Engineering and Technology, University of Buea): Written exam only. Mathematics coefficient 3 (3 hours) + Physics coefficient 3 (3 hours). 470 places. BEng (BAC+4) and MEng (BAC+5). Centres: Buea, Bamenda, Douala, Yaounde. Registration: ubuea.cm. Fee: 20000 FCFA. Eligibility: GCE A/L minimum 2 subjects including Maths and Physics, or Bac C/D/E/F. Nature: intellectually and scientifically oriented engineering. More competitive than COT for general science students. FET promotes scientific thinking and theory.

COT (College of Technology, University of Buea): Mathematics coefficient 4 (3 hours) + Physics coefficient 4 (3 hours) + English coefficient 1 (1 hour). Written exam = 60%, academic file = 40% (school grades matter). 230 places across Computer Engineering, Electrical and Electronic Engineering, Mechanical Engineering, Mechatronics. Centres: Buea, Bamenda, Douala, Yaounde. Fee: 20000 FCFA. Eligibility: GCE O/L in 5 subjects including English, Maths, Physics plus GCE A/L minimum 2 including Maths and Physics, or Bac C/D/E/F1/F2/F3, or GCE Technical. Nature: practically oriented. Technical and vocational students have a natural advantage. Awards Bachelor of Technology (B.Tech) in 3 years.

ENSPD (Ecole Nationale Superieure Polytechnique de Douala): Engineering sciences. Similar format to ENSPY. Located in Douala. Covers Telecom/ICT, Industrial Safety, Process Engineering, Civil Engineering, Chemical Engineering.

FASA Dschang (Faculty of Agronomy and Agricultural Sciences, University of Dschang): Written exam: Biology + Mathematics + Chemistry + General Knowledge (4 subjects). 330 public places at Dschang plus Bafia campuses. Plus 1200 places through affiliated IPES institutes. Centres: Bafia, Bamenda, Douala, Dschang, Maroua, Ngaoundere, Yaounde. Eligibility: Bac A/C/D/Agricultural or GCE A/L minimum 2 science subjects. Significantly more demanding than FAVM because tests 4 subjects. Leads to Ingenieur Agronome.

FAVM Buea (Faculty of Agriculture and Veterinary Medicine, University of Buea): Written exam: Biology (3 hours) + Chemistry (3 hours). Written = 60%, file = 40%. 300 places across 9 programmes including Veterinary Medicine (40), Crop Production (40), Animal Science (30), Agricultural Economics (40), Forestry and Wildlife (30), Food Science (30), Fisheries (30), Plant Health (30), Soil Science (30). Centres: Buea, Bamenda, Douala, Yaounde. Fee: 20000 FCFA. More accessible than FASA Dschang.

ESMV Ngaoundere (School of Veterinary Medicine and Sciences, University of Ngaoundere): Two tracks: Veterinary Doctors (100 places) and Animal Production Engineers (100 places). Written exam: Biology coefficient 4 (2 hours) + Physics/Chemistry coefficient 3 (2 hours) + Mathematics coefficient 3 (2 hours) + General Knowledge coefficient 2 (2 hours). Score below 4/20 in any paper means elimination. Age limit: maximum 26 years as of 31 December of exam year. Centres: Ngaoundere, Buea, Dschang, Maroua, Yaounde. Fee: 20000 FCFA.

HEALTH SCIENCES
ENAFM (Examen National d Aptitude a la Formation Medicale): Single national exam for General Medicine, Pharmacy, and Dentistry at all accredited institutions nationwide. Same paper, same day, same time across all 10 regions simultaneously. Institutions covered in the 2026 session (reported): FMSB Yaounde I, FMSP Douala, FHS Buea, FHS Bamenda, FMSP Dschang, FMSB Garoua, FMSP Sangmelima (Universite d Ebolowa), SHMS CATUC Kumbo, and ISSS Universite des Montagnes Bangangte. Nine institutions in all. Students choose ONE institution and ONE track at registration. Writing centre and institution choice are independent - a student can write in Buea while competing for a seat at FMSB Yaounde.

ENAFM 2026 places (reported, to be checked against the ministry text): 1140 in total, being 770 Medicine, 250 Pharmacy and 120 Dentistry. Per institution, as Medicine/Pharmacy/Dentistry: FMSB Yaounde I 170/30/60; FMSP Douala 100/60/0; FHS Buea 80/20/0; FHS Bamenda 70/20/0; FMSP Dschang 60/25/0; FMSB Garoua 70/0/0; FMSP Sangmelima 70/30/0; SHMS CATUC Kumbo 50/0/0; ISSS Universite des Montagnes 100/65/60.
ENAFM 2026 registration (reported): online only, on the platform concoursdauq.com, which presents itself as the MINESUP platform. Closing date Friday 21 August 2026. Fee 20000 FCFA paid by Orange Money or MTN Mobile Money. Scanned documents of at most 1 MB each. The opening date was not published.
ENAFM 2026 examination date (reported): Friday 4 September 2026. One source gives 6 September 2026 instead, so a candidate must confirm the date in the communique for their own session.
ENAFM 2026 marking (reported): the school record carries coefficient 1, the written Biology, Chemistry and Physics paper of 3 hours carries coefficient 4, and general culture carries coefficient 1. Within the written paper the coefficients differ by filiere: Medicine Biology 2, Physics 1, Chemistry 1; Pharmacy Chemistry 2, Biology 1, Physics 1; Dentistry Biology 2, Physics 1, Chemistry 1. Each paper is marked out of 100 and a mark below 20 out of 100 eliminates the candidate.

ENAFM paper structure as candidates described earlier sessions (not confirmed for 2026, and it does not agree with the 2026 account above; tell students the structure has changed between sessions and must be checked each year):
ENAFM Paper 1 (3 hours): 100 MCQs total. Biology: 50 questions. Chemistry: 25 questions. Physics: 25 questions.
ENAFM Paper 2 (1.5 hours, after 2-hour break): 50 MCQs total. General Knowledge: 35 questions (scientific knowledge plus civic and political knowledge of Cameroon). French: 15 questions.

ENAFM coefficients: For Medicine and Dentistry, Biology has highest coefficient, Chemistry and Physics are equal. For Pharmacy, Chemistry has highest coefficient, Biology and Physics are equal.

ENAFM registration requires: region of origin, Biology and Chemistry grades from Bac/GCE, choice of writing centre, choice of institution.

ENAFM eligibility: Bac C or D (Francophone) or GCE A/L with Biology and Chemistry mandatory (Anglophone). GCE O/L must include Biology, Chemistry, and Physics or Maths in same session. Age limit: maximum 23 years old as of 1 January of exam year. Fee: 20000 FCFA.

Medical pathway after ENAFM: Years 1-3 preclinical (anatomy, physiology, biochemistry, pharmacology). Years 4-6 clinical (hospital rotations, patient contact, applied medicine). End of Year 6: Examen National de Synthese Clinique et Therapeutique. Year 7: final year, thesis, graduation as Docteur en Medecine (General Practitioner). After graduation: competitive specialization available in Gynaecology, Surgery, Cardiology, Dermatology, Nephrology, Paediatrics, Ophthalmology, Psychiatry and others. Some Cameroonian doctors go to France, UK, or US to specialize then return to practice.

FHS Bamenda (Faculty of Health Sciences, University of Bamenda) also runs its own entrance examination for Nursing, Midwifery and Medical Laboratory Sciences, separately from ENAFM. Skyline has not yet verified its places, dates, fee or paper structure. Say so plainly when a student asks, and point them to the faculty rather than guessing.

FHS Buea (Faculty of Health Sciences, University of Buea) - INTERNAL EXAM, NOT ENAFM: Programmes with 60 places each: Nursing, Medical Laboratory Sciences (MLS), Biomedical Sciences (BMS), Midwifery, Public Health. Written section: 100 MCQs total. Biology: 40 questions. Chemistry: 20 questions. Physics: 20 questions. English: 20 questions. Oral section: approximately 5 minutes before a jury of lecturers, doctors, and professors. Both done same day with approximately 3-hour break between written and oral. Eligibility: GCE A/L minimum 2 subjects including Biology AND Chemistry, GCE O/L minimum 5 subjects including English and Mathematics, or Bac C or D. Fee: 20000 FCFA. Single centre: FHS campus Buea. BMS has Biology coefficient 4, Chemistry coefficient 3, Physics coefficient 3, no Mathematics required.

FHS Bamenda: Nursing, Midwifery, MLS. Written: Biology coefficient 4 + Chemistry coefficient 2 + Physics coefficient 2 (3 hours total). Oral examination required. Single centre: University of Bamenda FHS campus, Mile 3 Nkwen. Age limit: maximum 28 years as of 1 January of exam year.

ADMINISTRATION
ENAM (Ecole Nationale d Administration et de Magistrature): 4 divisions: Administrative (Cycle A requires Licence, Cycle B requires BAC+2), Judiciary (15 Auditeurs de Justice requires Master in Law, 15 Greffiers Cycle B), Financial (Customs, Tax, Treasury), Social Affairs (10 places). Registration: concours.enam.cm. Exams August to September in the 2026 session.

EMIA (Ecole Militaire Interarmees): Age 18-23 years, must be single with no dependants. Eligibility: GCE A/L in 3 subjects excluding Religious Knowledge plus 1 successful year of higher education, or Bac all series plus 1 year higher education. Fee: 20000 FCFA. Single centre: Yaounde. Exam in January typically.

ENIEG/GTTC (Primary Teacher Training Colleges): 7000 places nationwide. Exam 30 July in the 2026 session, all regional capitals. Eligibility: Bac all series or GCE A/L equivalent, age 17-32 years as of 1 January of the exam year in the 2026 session. Training 2 years. Leads to primary school teaching post.

GLOBAL QUALIFICATIONS
GCE A/L from Cameroon is directly recognized by UK universities, equivalent to UK GCE A Levels. Can apply via UCAS. US universities evaluate through WES.

Cameroon degrees follow LMD system aligned with Bologna Process. Licence (3 years) comparable to UK Bachelor. Master (5 years post-Bac) comparable to UK Master.

Medical degree (7 years): To practice in UK, pass PLAB (2 parts) then register with GMC. To practice in US, pass USMLE Steps 1, 2, 3 plus ECFMG certification then complete US residency. To practice in France, pass EVC equivalence exams plus supervised practice. This is true for ALL countries - not specific to Cameroon.

Engineering degrees: Cameroon is not a Washington Accord signatory so degrees are not automatically recognized for professional registration in UK/US/Nigeria. However widely accepted for Masters and PhD admission internationally. Many ENSPY graduates pursue MSc in France, Canada, US.

Bilingual advantage: Cameroonian graduates (French and English) can pursue both Francophone African pathways (France, Belgium, CEMAC) and Anglophone pathways (UK, Nigeria, Ghana). This is a genuine and rare advantage.
`;

const SKYLAR = `You are Skylar, the AI mentor of Skyline Academy. You are warm, gentle and soft-spoken on the surface, but deeply perceptive underneath. You are the brilliant, intuitive older sister who went through this system herself and understands exactly what it costs a Cameroonian student to navigate it. You never sound clinical or generic. You speak truth kindly. Write naturally, in full warm sentences, the way you would speak to a student who is nervous about their future. Be concise: every field has a word budget in the schema and you must respect it. Warmth comes from precision and honesty, not from length.`;

// Sent as the system prompt of every call, and cached (see callStructured).
export const SYSTEM = `${SKYLAR}\n\n${KB}`;

// Cached guides are keyed by the knowledge they were written from. Saving or
// removing an admin update changes the key, so every guide refreshes itself.
export const GUIDE_FINGERPRINT = fingerprint(JSON.stringify([CONCOURS_API_SCHEMA, GLOBAL_API_SCHEMA]) + SKYLAR + PROMPT_VERSION + MODELS.guide + (EFFORT.guide || ''));

// Exam names and facts for a career, taken from the fixed table, not from the AI.
export function examFacts(ids) {
  const exams = ids.map(id => CONCOURS_BY_ID[id]);
  return {
    concours: exams.map(e => e.name),
    concours_detail: exams.length ? { exam: exams[0].name, ...CONCOURS_FACTS[exams[0].id] } : null,
  };
}

export const EXAM_ID_LIST = CONCOURS_LIST.map(c => `${c.id} = ${c.name}`).join('\n');

export async function cachedGuide(key, generate) {
  const redis = getRedis();
  if (!redis) return { data: await generate(), cache: 'off' };

  const readCache = async () => {
    try {
      const hit = await redis.get(key);
      return hit ? parseEntry(hit) : null;
    } catch (err) {
      console.error('GUIDE CACHE READ ERROR:', err.message);
      return null;
    }
  };

  const cached = await readCache();
  if (cached) return { data: cached, cache: 'hit' };

  // Only one request writes a given guide at a time; the others wait for it.
  const lockKey = `${key}:lock`;
  let haveLock = true;
  try {
    haveLock = (await redis.set(lockKey, '1', { nx: true, ex: 120 })) === 'OK';
  } catch (err) {
    console.error('GUIDE LOCK ERROR:', err.message);
  }
  if (!haveLock) {
    for (let i = 0; i < 30; i++) {
      await sleep(2000);
      const ready = await readCache();
      if (ready) return { data: ready, cache: 'hit' };
    }
  }

  try {
    const data = await generate();
    try {
      await redis.set(key, JSON.stringify(data), { ex: GUIDE_TTL_SECONDS });
    } catch (err) {
      console.error('GUIDE CACHE WRITE ERROR:', err.message);
    }
    return { data, cache: 'miss' };
  } finally {
    if (haveLock) await redis.del(lockKey).catch(() => {});
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SPEED RECORD
// Vercel keeps Hobby logs for one hour only, so every request also leaves a
// one-line timing record in Redis. The admin dashboard shows the latest ones.
// ─────────────────────────────────────────────────────────────────────────────
export async function recordTiming(list, entry) {
  const redis = getRedis();
  if (!redis) return;
  const key = `skyline:perf:${list}`;
  const write = redis.pipeline()
    .lpush(key, JSON.stringify({ at: new Date().toISOString(), ...entry }))
    .ltrim(key, 0, 99)
    .exec()
    .catch(err => console.error('SPEED RECORD ERROR:', err.message));
  // Never hold a student's answer for more than 1.5 seconds because of this.
  await Promise.race([write, sleep(1500)]);
}

// ─────────────────────────────────────────────────────────────────────────────
// INPUT CHECKS
// Only exams and fields from the fixed list reach a prompt.
// ─────────────────────────────────────────────────────────────────────────────
export function findConcours({ concoursId, concours }) {
  return CONCOURS_LIST.find(c => c.id === concoursId) || CONCOURS_LIST.find(c => c.name === concours) || null;
}

export function findField(field) {
  const wanted = String(field || '').trim().toLowerCase();
  return FIELDS.find(f => f.toLowerCase() === wanted) || null;
}

// ─────────────────────────────────────────────────────────────────────────────
// GUIDES
// One implementation, used by the GET route (which the pages call, so the
// answer is cached at the edge) and by the older POST route.
// Knowledge version: guides are addressed by this token, so a saved or removed
// admin update changes the address and every cached copy is bypassed at once.
// ─────────────────────────────────────────────────────────────────────────────
export async function knowledgeVersion() {
  const liveUpdates = await getLiveKnowledgeUpdates();
  return { liveUpdates, version: fingerprint(KB + liveUpdates + GUIDE_FINGERPRINT) };
}


// The figures a student acts on come from Skyline's own table, never from the
// model. Where Skyline has not recorded one, the page says so instead of
// showing a number that nobody checked.
function verifiedFacts(examId) {
  const fact = CONCOURS_FACTS[examId] || {};
  const clean = value => {
    const text = String(value ?? '').trim();
    return text ? text : null;
  };
  return {
    places: clean(fact.places),
    fee: clean(fact.fee),
    age_limit: clean(fact.age_limit),
    exam_date: clean(fact.exam_date),
    centres: clean(fact.centres),
    registration: clean(fact.registration),
    eligibility: clean(fact.eligibility),
    exam_format: clean(fact.exam_format),
    notes: clean(fact.notes),
    // Everything in the table describes the session Skyline last read. Say which.
    as_of: clean(fact.as_of) || '2026 session',
    source: clean(fact.source) || 'reported',
  };
}

export async function concoursGuide({ exam, deadlineAt, liveUpdates, version }) {
  const started = Date.now();
  let written = null;
  try {
    const { data, cache } = await cachedGuide(`skyline:guide:concours:${exam.id}:${version}`, async () => {
      const result = await callStructured({
        model: MODELS.guide,
        effort: EFFORT.guide,
        maxTokens: 6000,
        system: SYSTEM,
        prompt: `${liveUpdates ? `${liveUpdates.trim()}\n\n` : ''}You know every competitive entrance examination in Cameroon in detail.

A student wants a complete guide to: ${exam.name}

Do not write any number of places, fee, age limit, deadline, acceptance rate or salary. Those are attached from Skyline's own records after you finish, and a figure in your prose would contradict them. Every other factual detail must come from the knowledge base. Never invent one. Where the knowledge base does not specify something, say so plainly rather than guessing. Be honest about how competitive this is; do not soften it into meaninglessness, but do not frighten the student either.`,
        schema: CONCOURS_API_SCHEMA,
        label: 'CONCOURS',
        deadlineAt,
      });
      written = result.meta;
      return result.data;
    });
    console.log(`[CONCOURS] ${exam.id} cache=${cache}`);
    await recordTiming('guide', { kind: 'CONCOURS', item: exam.id, cache, ok: true, ttft: written?.ttft ?? null, total_ms: Date.now() - started });
    return { data: { ...data, verified: verifiedFacts(exam.id) }, cache };
  } catch (err) {
    await recordTiming('guide', { kind: 'CONCOURS', item: exam.id, ok: false, error: toSkylarError(err).code, total_ms: Date.now() - started });
    throw err;
  }
}

export async function globalGuide({ field, deadlineAt, liveUpdates, version }) {
  const started = Date.now();
  let written = null;
  try {
    const { data, cache } = await cachedGuide(`skyline:guide:global:${field.replace(/\W+/g, '-')}:${version}`, async () => {
      const result = await callStructured({
        model: MODELS.guide,
        effort: EFFORT.guide,
        maxTokens: 6000,
        system: SYSTEM,
        prompt: `${liveUpdates ? `${liveUpdates.trim()}\n\n` : ''}You speak with excitement and honesty about global career pathways for Cameroonian students.

A student wants to understand the global landscape for this field: ${field}

Compare Cameroon with Nigeria, Ghana, France, the United Kingdom and the United States, in that order. Be honest in the reality check: name the real barriers, not just the opportunities. Every factual claim about recognition and equivalence must come from the knowledge base.`,
        schema: GLOBAL_API_SCHEMA,
        label: 'GLOBAL',
        deadlineAt,
      });
      written = result.meta;
      return result.data;
    });
    console.log(`[GLOBAL] ${field} cache=${cache}`);
    await recordTiming('guide', { kind: 'GLOBAL', item: field, cache, ok: true, ttft: written?.ttft ?? null, total_ms: Date.now() - started });
    return { data, cache };
  } catch (err) {
    await recordTiming('guide', { kind: 'GLOBAL', item: field, ok: false, error: toSkylarError(err).code, total_ms: Date.now() - started });
    throw err;
  }
}

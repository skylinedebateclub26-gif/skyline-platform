// My Career Match.
//
// The order of operations is the point. Eligibility and interest fit are
// computed from stored rules and reviewed Holland codes, on the server, in
// milliseconds. The results page opens on that. Skylar is then asked only to
// explain what the rules already decided, one short call per career, all at
// once. The model never produces a score, a place count, a date or a fee.
//
// Fluid compute (switched on in vercel.json, free on Hobby) lets functions run
// for up to 300 seconds. Without it, Hobby allows only 60.
import {
  MAX_DURATION, DEADLINE_MS, MODELS, EFFORT, SYSTEM, callStructured, toSkylarError,
  sendError, recordTiming, getLiveKnowledgeUpdates, sleep, apiSchema, knowledgeVersion,
  concoursGuide, globalGuide, findConcours, findField,
} from '../../lib/skylarCore';
import { runMatch } from '../../lib/careerEngine';
import { INTEREST_ITEMS, CONFIDENCE_ITEMS, TYPE_NAMES } from '../../lib/riasec';
import { LABOUR_MARKET } from '../../lib/labourMarket';

export const config = { maxDuration: MAX_DURATION };

const RETRYABLE = new Set(['rate_limited', 'overloaded', 'connection', 'server_error', 'truncated']);
const toText = (value, max) => String(value ?? '').trim().slice(0, max);

// ─────────────────────────────────────────────────────────────────────────────
// SCHEMAS
// Two small ones. Both describe prose only.
// ─────────────────────────────────────────────────────────────────────────────
const HEADER_SCHEMA = {
  type: 'object',
  properties: {
    headline: { type: 'string', description: '8 to 12 words, addressed to this student, no exclamation mark.' },
    summary: { type: 'string', description: 'Exactly two sentences, maximum 45 words, naming what their answers point to and what it does not settle.' },
    profile_tags: { type: 'array', items: { type: 'string' }, maxItems: 4, description: 'Short phrases describing how this student works, drawn from their answers.' },
  },
  required: ['headline', 'summary', 'profile_tags'],
  additionalProperties: false,
};

const DETAIL_SCHEMA = {
  type: 'object',
  properties: {
    why: { type: 'string', description: 'Three sentences, maximum 60 words, on why this career suits this student, referring to their own answers. No figures, no dates, no fees.' },
    next_step: { type: 'string', description: 'One concrete thing to do this term, maximum 20 words. No invented dates.' },
  },
  required: ['why', 'next_step'],
  additionalProperties: false,
};

const HEADER_API_SCHEMA = apiSchema(HEADER_SCHEMA);
const DETAIL_API_SCHEMA = apiSchema(DETAIL_SCHEMA);

// ─────────────────────────────────────────────────────────────────────────────
// WHAT SKYLAR IS TOLD
// ─────────────────────────────────────────────────────────────────────────────
const RULES_FOR_SKYLAR = `You are writing around results that have already been decided by Skyline's own rules. You must not produce any number, date, fee, number of places, age limit or probability. Those are shown to the student separately, from verified records. ${LABOUR_MARKET.caution} Never say a career is guaranteed, and never tell a student their result is a verdict: interests are still settling at their age.`;

function answerDigest(interests, confidence) {
  const liked = INTEREST_ITEMS
    .filter(item => Number(interests?.[item.id]) >= 3)
    .map(item => item.text);
  const disliked = INTEREST_ITEMS
    .filter(item => Number(interests?.[item.id]) <= 1)
    .map(item => item.text);
  const confident = CONFIDENCE_ITEMS
    .filter(item => Number(confidence?.[item.id]) >= 3)
    .map(item => TYPE_NAMES[item.type]);
  const unsure = CONFIDENCE_ITEMS
    .filter(item => Number(confidence?.[item.id]) <= 1)
    .map(item => TYPE_NAMES[item.type]);
  return [
    liked.length ? `Activities they liked: ${liked.slice(0, 10).join('; ')}.` : '',
    disliked.length ? `Activities they disliked: ${disliked.slice(0, 8).join('; ')}.` : '',
    confident.length ? `They feel able to: ${confident.join('; ')}.` : '',
    unsure.length ? `They do not yet feel able to: ${unsure.join('; ')}.` : '',
  ].filter(Boolean).join('\n');
}

function headerPrompt(result, digest, dream) {
  return `${RULES_FOR_SKYLAR}

A student has finished the Skyline interest questionnaire.
${digest}
${dream ? `In their own words, what they want: ${dream}` : ''}

Skyline's rules put their leading interest types as ${result.profile.top.map(t => `${t} (${TYPE_NAMES[t]})`).join(', ')}, and their strongest open matches as ${result.matches.slice(0, 3).map(m => m.title).join(', ')}.

Write the opening of their report: a headline, a two sentence summary, and up to four short tags describing how they work.`;
}

function detailPrompt(result, digest, dream, career) {
  const blocked = result.closed.length
    ? `Some routes are closed to them on the entry rules, including ${result.closed.slice(0, 2).map(c => c.title).join(' and ')}. Do not discuss those here.`
    : '';
  const pending = career.eligibility === 'pending_result'
    ? 'They are still waiting for their result, and this school admits candidates who are waiting.'
    : '';
  const gap = career.confidenceGap
    ? 'They are drawn to this kind of work but do not yet feel able to do it. Say plainly that confidence here is built by practice and teaching, not something they either have or lack.'
    : '';
  return `${RULES_FOR_SKYLAR}

${digest}
${dream ? `In their own words: ${dream}` : ''}
${blocked}

Write the explanation for one career on their list: ${career.title}, in ${career.field}. Skyline's rules matched it to their interest profile ${result.profile.code} at the level "${career.band}". ${pending} ${gap}

What this work involves, for your reference only, not to be repeated back verbatim: ${career.work}

Reference only the answers that genuinely bear on this career. Where their answers point somewhere else, say what the fit is and what it is not, rather than bending an unrelated answer to fit. Do not repeat the facts about places, dates, fees or age limits, which the student sees separately.`;
}

async function withRetry(run, deadlineAt) {
  try {
    return await run();
  } catch (err) {
    const { code } = toSkylarError(err);
    if (!RETRYABLE.has(code) || deadlineAt - Date.now() < 30000) throw err;
    await sleep(code === 'rate_limited' ? 3000 : 1000);
    return run();
  }
}

function openStream(res) {
  res.writeHead(200, {
    'Content-Type': 'application/x-ndjson; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    'X-Accel-Buffering': 'no',
  });
  return event => {
    if (res.writableEnded || res.destroyed) return;
    res.write(`${JSON.stringify(event)}\n`);
    if (typeof res.flush === 'function') res.flush();
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CAREER MATCH
// ─────────────────────────────────────────────────────────────────────────────
async function careerMatch(res, { body, stream, deadlineAt }) {
  const started = Date.now();
  const dream = toText(body.dream, 1200);

  let result;
  try {
    result = runMatch({
      interests: body.interests || {},
      confidence: body.confidence || {},
      record: body.record || {},
      limit: 7,
    });
  } catch (err) {
    console.error('MATCH ENGINE ERROR:', err.message);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again.', code: 'server_error' });
  }

  if (result.profile.answered < INTEREST_ITEMS.length - 3) {
    return res.status(400).json({ error: 'Please answer all the questions before submitting.', code: 'incomplete' });
  }

  // The rules are done. The page can open now, before any AI call.
  const send = stream ? openStream(res) : null;
  if (send) send({ type: 'plan', data: result });

  const digest = answerDigest(body.interests, body.confidence);
  const liveUpdates = await getLiveKnowledgeUpdates();
  const system = liveUpdates ? `${SYSTEM}\n${liveUpdates}` : SYSTEM;

  let failed = 0;
  const writeHeader = (async () => {
    try {
      const { data } = await withRetry(() => callStructured({
        model: MODELS.match, effort: EFFORT.match, maxTokens: 1000, system,
        prompt: headerPrompt(result, digest, dream), schema: HEADER_API_SCHEMA, label: 'MATCH_HEADER', deadlineAt,
      }), deadlineAt);
      const header = {
        headline: toText(data?.headline, 200),
        summary: toText(data?.summary, 600),
        profile_tags: (Array.isArray(data?.profile_tags) ? data.profile_tags : []).map(t => toText(t, 60)).filter(Boolean).slice(0, 4),
      };
      if (send) send({ type: 'header', data: header });
      return header;
    } catch (err) {
      failed += 1;
      console.error('MATCH_HEADER ERROR:', err.message);
      if (send) send({ type: 'header', error: true });
      return null;
    }
  })();

  // Nine calls share one system prompt of about three thousand tokens. Fired at
  // the same instant they all miss the cache and all pay to write it. The header
  // call goes first and the rest follow a moment later, by which time the cache
  // is warm and they read it at a tenth of the price. The student sees none of
  // this: their results are already on screen.
  await sleep(Math.min(400, Math.max(0, deadlineAt - Date.now() - 1000)));

  const details = await Promise.all(result.matches.map(async (career, index) => {
    const label = `MATCH_DETAIL_${index + 1}`;
    try {
      const { data } = await withRetry(() => callStructured({
        model: MODELS.detail, effort: EFFORT.detail, maxTokens: 900, system,
        prompt: detailPrompt(result, digest, dream, career), schema: DETAIL_API_SCHEMA, label, deadlineAt,
      }), deadlineAt);
      const detail = { why: toText(data?.why, 800), next_step: toText(data?.next_step, 200) };
      if (send) send({ type: 'career', index, data: detail });
      return detail;
    } catch (err) {
      failed += 1;
      console.error(`${label} ERROR [${toSkylarError(err).code}]:`, err.message);
      if (send) send({ type: 'career', index, error: 'Skylar could not finish this explanation. Please try again later.' });
      return null;
    }
  }));

  const header = await writeHeader;
  const total = Date.now() - started;
  console.log(`[MATCH] engine=${result.matches.length} written=${details.filter(Boolean).length} failed=${failed} total=${total}ms`);
  await recordTiming('match', {
    kind: 'MATCH', model: MODELS.match, detail_model: MODELS.detail,
    ok: failed === 0, details_failed: failed, first_ms: 0, total_ms: total,
    code: result.profile.code, eligible: result.matches.filter(m => m.eligibility !== 'not_checkable').length,
  });

  if (send) {
    send({ type: 'done', details_failed: failed });
    return res.end();
  }
  return res.status(200).json({
    ...result,
    ...(header || {}),
    matches: result.matches.map((m, i) => ({ ...m, ...(details[i] || {}) })),
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// HANDLER
// Career Match, plus the older POST route for the guides, kept so that a page
// served before this deployment still works. New guide requests go to
// /api/guide, which is cached at the edge.
// ─────────────────────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const deadlineAt = Date.now() + DEADLINE_MS;
  const body = req.body || {};
  const type = body.type || 'match';

  if (type === 'match') {
    return careerMatch(res, { body, stream: body.stream === true, deadlineAt });
  }

  if (type === 'concours' || type === 'global') {
    const exam = type === 'concours' ? findConcours(body) : null;
    const field = type === 'global' ? findField(body.field) : null;
    if (type === 'concours' && !exam) return res.status(400).json({ error: 'Please choose an exam from the list.' });
    if (type === 'global' && !field) return res.status(400).json({ error: 'Please choose a field from the list.' });

    try {
      const { liveUpdates, version } = await knowledgeVersion();
      const { data, cache } = exam
        ? await concoursGuide({ exam, deadlineAt, liveUpdates, version })
        : await globalGuide({ field, deadlineAt, liveUpdates, version });
      res.setHeader('X-Skyline-Cache', cache);
      return res.status(200).json(data);
    } catch (err) {
      return sendError(res, exam ? 'CONCOURS' : 'GLOBAL', err);
    }
  }

  return res.status(400).json({ error: 'Invalid request type' });
}

// Can this student enter this programme, and if not, why not.
//
// The answer has four states, not two:
//   eligible        the student meets the rule as read
//   later_step      the route is real and reachable, but it opens on a
//                   certificate above the one they are working towards. A
//                   student is told which certificate, not told no.
//   pending_result  they meet it except that the certificate is not in hand yet,
//                   and the school admits candidates still awaiting results
//   not_eligible    a named rule blocks them, quoted so they can check it
//   not_checkable   Skyline has no rule text for this programme, or the student
//                   has not given enough of their record to judge
//
// Nothing here guesses. A missing rule produces not_checkable, never a pass.

import { PATHWAYS, PATHWAY_BY_ID } from './pathways.js';

const norm = s => String(s || '').trim().toLowerCase();

const SUBJECT_ALIASES = {
  bio: 'biology', biology: 'biology',
  chem: 'chemistry', chemistry: 'chemistry',
  phy: 'physics', physics: 'physics',
  math: 'mathematics', maths: 'mathematics', mathematics: 'mathematics',
  'further maths': 'further mathematics', 'further mathematics': 'further mathematics',
  english: 'english language', 'english language': 'english language',
  econ: 'economics', economics: 'economics',
  'computer science': 'computer science', ict: 'computer science',
  geography: 'geography', history: 'history', literature: 'literature in english',
  'religious knowledge': 'religious knowledge', rk: 'religious knowledge',
};

// Which certificate a route opens on, and where the student stands.
export const LEVELS = ['none', 'cep', 'bepc_ol', 'probatoire', 'bac_al', 'bac_plus_2', 'licence', 'master'];
const LEVEL_RANK = Object.fromEntries(LEVELS.map((name, index) => [name, index]));
export const LEVEL_LABEL = {
  none: 'no certificate yet',
  cep: 'the primary school certificate',
  bepc_ol: 'the BEPC or the GCE Ordinary Level',
  probatoire: 'the Probatoire',
  bac_al: 'the Baccalaureat or the GCE Advanced Level',
  bac_plus_2: 'two years of higher education',
  licence: 'a first degree',
  master: 'a Masters',
};

const SCIENCE_SUBJECTS = new Set(['biology', 'chemistry', 'physics', 'mathematics', 'further mathematics', 'geology', 'computer science']);

export function canonicalSubject(name) {
  const key = norm(name);
  return SUBJECT_ALIASES[key] || key;
}

// A student's record. Subjects are given as { subject, session } so that rules
// requiring passes "in one sitting" can be checked properly.
export function cleanRecord(input = {}) {
  const subsystem = input.subsystem === 'francophone' ? 'francophone' : input.subsystem === 'anglophone' ? 'anglophone' : null;
  const list = value => (Array.isArray(value) ? value : [])
    .map(entry => (typeof entry === 'string'
      ? { subject: canonicalSubject(entry), session: null }
      : { subject: canonicalSubject(entry?.subject), session: entry?.session ? String(entry.session).slice(0, 12) : null }))
    .filter(entry => entry.subject);
  return {
    subsystem,
    level: LEVELS.includes(input.level) ? input.level : (Array.isArray(input.al) && input.al.length ? 'bac_al' : null),
    status: ['has_certificate', 'final_year', 'repeating'].includes(input.status) ? input.status : null,
    series: input.series ? String(input.series).trim().toUpperCase().slice(0, 12) : null,
    al: list(input.al),
    ol: list(input.ol),
    birthYear: Number.isFinite(Number(input.birthYear)) ? Number(input.birthYear) : null,
    examYear: Number.isFinite(Number(input.examYear)) ? Number(input.examYear) : new Date().getFullYear() + 1,
  };
}

function passesInOneSitting(subjects, excluded = []) {
  const bySession = new Map();
  for (const entry of subjects) {
    if (excluded.map(canonicalSubject).includes(entry.subject)) continue;
    const key = entry.session || 'unknown';
    bySession.set(key, (bySession.get(key) || 0) + 1);
  }
  let best = 0;
  let known = false;
  for (const [session, count] of bySession) {
    if (session !== 'unknown') known = true;
    best = Math.max(best, count);
  }
  return { best, known };
}

function countable(subjects, excluded = []) {
  const skip = excluded.map(canonicalSubject);
  return subjects.filter(entry => !skip.includes(entry.subject)).length;
}

function has(subjects, name) {
  const wanted = canonicalSubject(name);
  return subjects.some(entry => entry.subject === wanted);
}

export function ageOnReference(record, rule) {
  if (!record.birthYear) return null;
  // Both reference dates fall in the examination year, so the year difference is
  // the age that counts under either wording.
  return record.examYear - record.birthYear;
}

export function evaluate(record, pathwayId) {
  const rule = PATHWAY_BY_ID[pathwayId];
  if (!rule) {
    return { state: 'not_checkable', reasons: ['Skyline has not yet recorded the entry rules for this programme.'], pathwayId };
  }
  const missing = [];
  const blocking = [];
  const notes = [];

  // Some work is not gated by any examination. Telling a student they are not
  // eligible to teach themselves to write software would be false, so a route
  // marked open is never blocked by a subject or an age.
  if (rule.open_route) {
    return {
      pathwayId, programme: rule.programme, institution: rule.institution, exam: null,
      state: 'eligible',
      reasons: [],
      notes: ['No school and no examination stands between you and this work. What stands there is evidence: finished work people can look at.'],
      ruleStatus: rule.status, sessionRead: null, source: rule.source,
      places: rule.places, ageMax: null, entryAfter: rule.entry_after || 'none',
    };
  }

  // A route that opens on a higher certificate is not closed to a student. It
  // is further along the same road, and saying which certificate opens it is
  // the most useful sentence a career tool can give a secondary school student.
  const needed = rule.entry_after || 'bac_al';
  if (record.level && LEVEL_RANK[needed] > LEVEL_RANK[record.level]) {
    return {
      pathwayId, programme: rule.programme, institution: rule.institution, exam: rule.exam,
      state: 'later_step',
      reasons: [`This opens on ${LEVEL_LABEL[needed]}. You are working towards ${LEVEL_LABEL[record.level]}, so this is a step after the next one, not a door that is closed to you.`],
      notes: Array.isArray(rule.notes_extra) ? rule.notes_extra.slice() : [],
      ruleStatus: rule.status, sessionRead: rule.session_read, source: rule.source,
      places: rule.places, ageMax: rule.age_max, entryAfter: needed,
    };
  }

  if (!record.subsystem) missing.push('which system you studied in, the GCE or the Baccalaureat');
  if (!record.status) missing.push('whether you already hold the certificate');

  // Diploma and subjects
  if (record.subsystem === 'francophone') {
    if (!record.series) {
      missing.push('your Baccalaureat series');
    } else if (Array.isArray(rule.accepted_series) && rule.accepted_series.length && !rule.accepted_series.includes('any')) {
      if (!rule.accepted_series.includes(record.series)) {
        blocking.push(`This programme accepts the series ${rule.accepted_series.join(', ')}. Your series is ${record.series}, so the file would be rejected before the examination.`);
      }
    }
  } else if (record.subsystem === 'anglophone') {
    const atLeastAl = !record.level || LEVEL_RANK[record.level] >= LEVEL_RANK.bac_al;
    if (atLeastAl && !record.al.length && record.status !== 'final_year') {
      missing.push('your Advanced Level subjects');
    }
    for (const subject of rule.required_al_subjects || []) {
      if (record.al.length && !has(record.al, subject)) {
        blocking.push(`Advanced Level ${subject} is required and is not in your subjects.`);
      }
    }
    if (rule.al_min_science_subjects && record.al.length) {
      const sciences = record.al.filter(entry => SCIENCE_SUBJECTS.has(entry.subject)).length;
      if (sciences < rule.al_min_science_subjects) {
        blocking.push(`At least ${rule.al_min_science_subjects} science subjects at Advanced Level are required. You have ${sciences}.`);
      }
    }
    if (rule.al_min_subjects && record.al.length && record.al.length < rule.al_min_subjects) {
      blocking.push(`At least ${rule.al_min_subjects} Advanced Level passes are required. You have ${record.al.length}.`);
    }
    if (rule.al_any_of && record.al.length && !rule.al_any_of.some(subject => has(record.al, subject))) {
      blocking.push(`At least one of ${rule.al_any_of.join(', ')} is required at Advanced Level.`);
    }
    if (rule.al_same_sitting && record.al.length) {
      const { best, known } = passesInOneSitting(record.al);
      if (!known) {
        notes.push('This school requires the Advanced Level passes to come from one sitting. Check your certificate.');
      } else if (best < Math.max(2, (rule.required_al_subjects || []).length)) {
        blocking.push('This school requires the Advanced Level passes to come from a single sitting, and yours are spread across sittings.');
      }
    }
    // Ordinary Level
    if (!record.ol.length) {
      missing.push('your Ordinary Level subjects');
    } else {
      for (const subject of rule.ol_required_subjects || []) {
        if (!has(record.ol, subject)) blocking.push(`Ordinary Level ${subject} is required and is not in your subjects.`);
      }
      for (const group of rule.ol_required_any_of || []) {
        if (!group.some(subject => has(record.ol, subject))) {
          blocking.push(`Ordinary Level ${group.join(' or ')} is required. Neither is in your subjects. This is the quiet rule that stops candidates who hold the right Advanced Levels.`);
        }
      }
      const counted = countable(record.ol, rule.ol_excluded_subjects);
      if (rule.ol_min_subjects && counted < rule.ol_min_subjects) {
        blocking.push(`At least ${rule.ol_min_subjects} Ordinary Level passes are required${(rule.ol_excluded_subjects || []).length ? `, not counting ${rule.ol_excluded_subjects.join(' or ')}` : ''}. You have ${counted}.`);
      }
      if (rule.ol_same_sitting) {
        const { best, known } = passesInOneSitting(record.ol, rule.ol_excluded_subjects);
        if (!known) {
          notes.push(`This school requires ${rule.ol_min_subjects} Ordinary Level passes in one sitting. Check which sitting yours came from.`);
        } else if (best < rule.ol_min_subjects) {
          blocking.push(`This school requires ${rule.ol_min_subjects} Ordinary Level passes in a single sitting. Your best single sitting has ${best}.`);
        }
      }
    }
  }

  // Age
  const age = ageOnReference(record, rule);
  if (rule.age_max && age === null) {
    missing.push('your year of birth');
  } else if (rule.age_max && age !== null && age > rule.age_max) {
    blocking.push(`The age limit is ${rule.age_max} on ${rule.age_reference}. You would be ${age}.`);
  } else if (rule.age_max && age !== null && rule.age_max - age <= 1) {
    notes.push(`You are close to the age limit of ${rule.age_max}. This is one of the first doors to close.`);
  }
  if (rule.age_min && age !== null && age < rule.age_min) {
    blocking.push(`The minimum age is ${rule.age_min} on ${rule.age_reference}. You would be ${age}.`);
  }

  let state;
  if (rule.status === 'unverified') state = 'not_checkable';
  else if (blocking.length) state = 'not_eligible';
  else if (missing.length) state = 'not_checkable';
  else if (record.status === 'final_year') state = rule.admits_final_year ? 'pending_result' : 'not_eligible';
  else state = 'eligible';

  if (state === 'pending_result') {
    notes.push('You can register while still waiting for your result, and present the certificate if you succeed.');
  }

  return {
    pathwayId,
    programme: rule.programme,
    institution: rule.institution,
    exam: rule.exam,
    state,
    reasons: state === 'not_eligible' ? blocking : state === 'not_checkable' ? (missing.length ? [`To judge this one, Skylar needs ${missing.join(', ')}.`] : ['Skyline has not yet recorded the entry rules for this programme.']) : [],
    notes: notes.concat(Array.isArray(rule.notes_extra) ? rule.notes_extra : []),
    entryAfter: rule.entry_after || 'bac_al',
    ruleStatus: rule.status,
    sessionRead: rule.session_read,
    source: rule.source,
    places: rule.places,
    ageMax: rule.age_max,
  };
}

export function evaluateAll(record) {
  return PATHWAYS.map(p => evaluate(record, p.id));
}

// The doors that close first, so a student hears about them before anything else.
export function closingSoon(record) {
  const age = record.birthYear ? record.examYear - record.birthYear : null;
  if (age === null) return [];
  return PATHWAYS
    .filter(p => p.age_max && p.age_max - age <= 2 && p.age_max - age >= -1)
    .map(p => ({ programme: p.programme, ageMax: p.age_max, yearsLeft: p.age_max - age, source: p.source }))
    .sort((a, b) => a.yearsLeft - b.yearsLeft);
}

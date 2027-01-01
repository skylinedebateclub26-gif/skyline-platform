// My Career Match, decided by rules.
//
// The order of operations is the point. The engine computes eligibility and
// interest correspondence from stored rules and reviewed Holland codes, and only
// then does Skylar write anything. The model explains; it does not rank, score
// or invent a figure. A model cannot mistype a number it was never asked to write.

import { scoreInterests, scoreConfidence, correspondence, band, BAND_MEANING, TYPES, TYPE_NAMES, TYPE_BLURBS } from './riasec.js';
import { CAREERS, CAREER_BY_ID } from './careers.js';
import { cleanRecord, evaluate, closingSoon } from './eligibility.js';
import { PATHWAY_BY_ID } from './pathways.js';
import { LABOUR_MARKET } from './labourMarket.js';

const STATE_ORDER = { eligible: 0, pending_result: 1, later_step: 2, not_checkable: 3, not_eligible: 4 };

// For ranking, waiting for a result is not a weaker position than holding the
// certificate: it is simply where every final year student stands. Treating it
// as weaker pushed school routes below trades that need no certificate at all,
// which is an artefact of the calendar rather than a fact about the student.
const RANK_FOR_SORT = { eligible: 0, pending_result: 0, later_step: 1, not_checkable: 2, not_eligible: 3 };

// A career is only as open as its most open pathway.
function careerEligibility(career, record) {
  if (!career.pathways.length) {
    return { state: 'not_checkable', detail: null, reasons: ['Skyline has not yet recorded an entry rule for this route.'] };
  }
  const results = career.pathways.map(id => evaluate(record, id));
  results.sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state]);
  const best = results[0];
  return { state: best.state, detail: best, reasons: best.reasons, all: results };
}

export function runMatch({ interests, confidence, record: rawRecord, limit = 7 }) {
  const record = cleanRecord(rawRecord);
  const scores = scoreInterests(interests);
  const confidenceScores = scoreConfidence(confidence);

  const ranked = CAREERS.map(career => {
    const fit = correspondence(scores.profile, career.holland);
    const eligibility = careerEligibility(career, record);
    return {
      id: career.id,
      title: career.title,
      field: career.field,
      holland: career.holland,
      duration: career.duration,
      work: career.work,
      reality: career.reality,
      fit,
      band: band(fit),
      eligibility: eligibility.state,
      eligibilityReasons: eligibility.reasons,
      // Every route Skyline holds a rule for, so a student can see the second
      // and third door as well as the first one.
      routes: (eligibility.all || []).map(r => ({
        id: r.pathwayId,
        programme: r.programme,
        institution: r.institution,
        state: r.state,
        reasons: r.reasons,
      })),
      pathway: eligibility.detail
        ? {
            id: eligibility.detail.pathwayId,
            programme: eligibility.detail.programme,
            institution: eligibility.detail.institution,
            places: eligibility.detail.places,
            ageMax: eligibility.detail.ageMax,
            ruleStatus: eligibility.detail.ruleStatus,
            sessionRead: eligibility.detail.sessionRead,
            source: eligibility.detail.source,
            notes: eligibility.detail.notes,
          }
        : null,
      // A career the student is drawn to but does not feel able to do is a thing
      // to develop, never a reason to rank it down.
      confidenceGap: (() => {
        const letter = career.holland[0];
        const c = confidenceScores[letter];
        return c !== null && c !== undefined && scores.profile[letter] > 0.3 && c <= 1;
      })(),
    };
  });

  // Ranking, with two corrections that matter.
  //
  // First, differences of a few thousandths in correspondence are measurement
  // noise, not information, so the sort rounds before it compares. Within a
  // rounded step, an open door beats one that is only probably open.
  //
  // Second, a science leaning student would otherwise be handed seven versions
  // of the same job. Good guidance practice is to widen the field of view, not
  // narrow it, so no single field takes more than two of the first places.
  const BAND_RANK = { strong: 0, possible: 1, weak: 2 };
  const byMerit = (a, b) => (
    BAND_RANK[a.band] - BAND_RANK[b.band]
    || Math.round(b.fit * 100) - Math.round(a.fit * 100)
    || RANK_FOR_SORT[a.eligibility] - RANK_FOR_SORT[b.eligibility]
    || b.fit - a.fit
  );

  const open = ranked
    .filter(c => c.eligibility === 'eligible' || c.eligibility === 'pending_result')
    .sort(byMerit);
  // Reachable, but on a certificate above the one they are sitting. Worth
  // seeing: it is how a student learns that the thing they want has a road.
  const later = ranked.filter(c => c.eligibility === 'later_step').sort(byMerit);
  const unchecked = ranked.filter(c => c.eligibility === 'not_checkable').sort(byMerit);
  const closed = ranked.filter(c => c.eligibility === 'not_eligible').sort(byMerit);

  // No cap and no quota. Dropping medicine from a science student's list to
  // make room for variety would be the worst kind of tidiness, and which two of
  // five near-identical health careers survived a cap would be arbitrary. The
  // whole qualifying set is returned and the page groups it by field, so the
  // student sees breadth without anything being hidden from them.
  const matches = [...open, ...later, ...unchecked].slice(0, limit);

  // Field order for display: the field holding the best match comes first.
  const fieldOrder = [];
  for (const career of matches) if (!fieldOrder.includes(career.field)) fieldOrder.push(career.field);

  return {
    profile: {
      code: scores.code,
      top: scores.top,
      ties: scores.ties,
      scores: scores.profile,
      raw: scores.raw,
      lowInformation: scores.lowInformation,
      answered: scores.answered,
      typeNames: Object.fromEntries(scores.top.map(t => [t, TYPE_NAMES[t]])),
      typeBlurbs: Object.fromEntries(scores.top.map(t => [t, TYPE_BLURBS[t]])),
    },
    confidence: confidenceScores,
    matches,
    fieldOrder,
    // Shown separately, with the rule that blocks them and what it would take.
    closed: closed.slice(0, 6),
    closingSoon: closingSoon(record),
    record: {
      subsystem: record.subsystem,
      series: record.series,
      status: record.status,
      examYear: record.examYear,
      alCount: record.al.length,
      olCount: record.ol.length,
    },
    bandMeaning: BAND_MEANING,
    // What the national survey actually measured. A student choosing a career
    // deserves the real distribution rather than a salary invented per job.
    labour: {
      source: LABOUR_MARKET.source,
      year: LABOUR_MARKET.year,
      earningsBySector: LABOUR_MARKET.earningsBySector,
      graduateUnemployment: LABOUR_MARKET.unemployment.headline,
      byAge: LABOUR_MARKET.unemployment.byAge,
      byAgeSource: LABOUR_MARKET.unemployment.byAgeSource,
      byGender: LABOUR_MARKET.unemployment.byGender,
      underemployment: LABOUR_MARKET.unemployment.underemployment,
      informal: LABOUR_MARKET.unemployment.informal,
      expectationGap: LABOUR_MARKET.expectationGap,
      caution: LABOUR_MARKET.caution,
    },
    caveat: 'About three in four students get the same leading interest type if they take this again a month later, so read the top two or three together rather than the first one alone. Interests are still settling at your age: it is worth taking this again in a year.',
    // Said plainly, on the page, because a checklist that looks scientific and
    // has not been tested is worse than one that admits what it is. The interest
    // model behind it has been tested in South Africa and holds up there. No
    // published study has tested it on a Cameroonian sample, including ours.
    instrumentNote: 'This is an exploratory checklist that Skyline wrote for Cameroonian students. It has not been validated here: no published study has tested this kind of interest measure on a Cameroonian sample. Read it as a starting point for a conversation with a teacher, a counsellor or your parents, not as a verdict on who you are. The entry rules below are a different matter. Those are checked against the published requirements, and each one says where it came from.',
  };
}

// What Skylar is allowed to write about, and nothing else.
export function explanationBrief(result) {
  return {
    code: result.profile.code,
    top: result.profile.top,
    matches: result.matches.map(m => ({
      id: m.id, title: m.title, field: m.field, holland: m.holland,
      band: m.band, eligibility: m.eligibility, duration: m.duration,
      pathway: m.pathway ? m.pathway.programme : null,
    })),
    closed: result.closed.map(c => ({ title: c.title, reasons: c.eligibilityReasons })),
  };
}

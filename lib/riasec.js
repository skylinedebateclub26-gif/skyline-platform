// The interest and confidence instrument behind My Career Match.
//
// Design follows the method published for the O*NET Interest Profiler rather
// than its items: short work activity statements, no occupational titles (which
// carry stereotypes), plain words, five items per type. The items themselves are
// Skyline's own, written for Cameroonian students, so nothing here depends on a
// licence. The structure is what is borrowed, and it is documented:
//   https://www.onetcenter.org/dl_files/Mini-IP.pdf
//
// Five items per type is the shortest configuration with published adequate
// reliability (alpha .70 to .81 on the 30 item form, correlating .95 to .96 with
// the 60 item form). Three per type is below the floor.
//
// Confidence items exist because interest alone is the wrong instrument for a
// student under economic constraint: self efficacy relates to interest at r .53
// to .59 and drives choice more strongly where opportunity is narrow.
//   https://stelar.edc.org/sites/default/files/2022-12/Social%20cognitive%20career%20theory%20at%2025_JVB_print%20online.pdf

export const TYPES = ['R', 'I', 'A', 'S', 'E', 'C'];

export const TYPE_NAMES = {
  R: 'Practical and hands on',
  I: 'Investigative',
  A: 'Creative',
  S: 'People centred',
  E: 'Enterprising',
  C: 'Organising',
};

export const TYPE_BLURBS = {
  R: 'You would rather work with your hands, with machines, tools, plants or animals, and see a result you can touch.',
  I: 'You like to find out why something happens, test it, and work from evidence rather than opinion.',
  A: 'You think in images, words or sound, and you want room to make something of your own.',
  S: 'You are drawn to work that helps, teaches or cares for people directly.',
  E: 'You like to lead, persuade and take a risk on something you have started.',
  C: 'You like order, accuracy and systems that work the same way every time.',
};

// The interest scale. Each item is one activity, written below an eighth grade
// reading level, with no job title in it.
export const INTEREST_ITEMS = [
  { id: 'r1', type: 'R', text: 'Repair the engine of a motorcycle or a generator' },
  { id: 'i1', type: 'I', text: 'Test water samples in a laboratory to find out why people are falling sick' },
  { id: 'a1', type: 'A', text: 'Write stories, poems or songs' },
  { id: 's1', type: 'S', text: 'Teach a class of students' },
  { id: 'e1', type: 'E', text: 'Start and run your own business' },
  { id: 'c1', type: 'C', text: 'Keep the accounts of an organisation accurate to the last franc' },

  { id: 'r2', type: 'R', text: 'Wire the electricity in a new building' },
  { id: 'i2', type: 'I', text: 'Study how a disease spreads through a village' },
  { id: 'a2', type: 'A', text: 'Design the logo and the posters for a new business' },
  { id: 's2', type: 'S', text: 'Care for patients at their bedside' },
  { id: 'e2', type: 'E', text: 'Convince a customer to buy something' },
  { id: 'c2', type: 'C', text: 'Organise records so that any file can be found in seconds' },

  { id: 'r3', type: 'R', text: 'Set up and run irrigation equipment on a farm' },
  { id: 'i3', type: 'I', text: 'Work out with mathematics why a structure failed' },
  { id: 'a3', type: 'A', text: 'Act in a play or a film' },
  { id: 's3', type: 'S', text: 'Sit with a young person who is struggling and help them think it through' },
  { id: 'e3', type: 'E', text: 'Lead a team towards a target you set yourself' },
  { id: 'c3', type: 'C', text: 'Check documents for errors before they are submitted' },

  { id: 'r4', type: 'R', text: 'Build furniture or fittings out of wood' },
  { id: 'i4', type: 'I', text: 'Compare two treatments to see which one works better' },
  { id: 'a4', type: 'A', text: 'Film and edit an event so that it tells a story' },
  { id: 's4', type: 'S', text: 'Run a health talk for a community' },
  { id: 'e4', type: 'E', text: 'Negotiate an agreement between two parties' },
  { id: 'c4', type: 'C', text: 'Follow a written procedure exactly, from the first step to the last' },

  { id: 'r5', type: 'R', text: 'Operate machines in a workshop or a factory' },
  { id: 'i5', type: 'I', text: 'Collect data and analyse it to answer a question nobody has answered' },
  { id: 'a5', type: 'A', text: 'Design how a building or a room should look' },
  { id: 's5', type: 'S', text: 'Train a group of farmers or traders in a new method' },
  { id: 'e5', type: 'E', text: 'Organise a large event and manage its budget' },
  { id: 'c5', type: 'C', text: 'Manage the stock and supplies of a store or a pharmacy' },
];

export const INTEREST_SCALE = [
  { value: 0, label: 'Strongly dislike' },
  { value: 1, label: 'Dislike' },
  { value: 2, label: 'Not sure' },
  { value: 3, label: 'Like' },
  { value: 4, label: 'Strongly like' },
];

// One confidence item per type. These are scored separately and never reduce a
// recommendation: high interest with low confidence is a thing to develop, not a
// reason to steer a student away.
export const CONFIDENCE_ITEMS = [
  { id: 'cf_r', type: 'R', text: 'Work with tools, machines or equipment until they do what they should' },
  { id: 'cf_i', type: 'I', text: 'Handle science and mathematics at a higher level than you do now' },
  { id: 'cf_a', type: 'A', text: 'Produce creative work that other people would pay for' },
  { id: 'cf_s', type: 'S', text: 'Teach, care for or counsel people, including people older than you' },
  { id: 'cf_e', type: 'E', text: 'Lead a team, sell an idea, or run something of your own' },
  { id: 'cf_c', type: 'C', text: 'Work accurately with figures, records and procedures, day after day' },
];

export const CONFIDENCE_SCALE = [
  { value: 0, label: 'Not at all sure' },
  { value: 1, label: 'Slightly sure' },
  { value: 2, label: 'Fairly sure' },
  { value: 3, label: 'Sure' },
  { value: 4, label: 'Very sure' },
];

// Hexagon weights from the meta analysis of interest fit and job satisfaction:
// a matching type carries rho .25, an adjacent type .07, an alternate type .04,
// and an opposite type about nothing. Distance is measured around R I A S E C.
//   https://www.researchgate.net/publication/344755247_Interest_Fit_and_Job_Satisfaction_A_Systematic_Review_and_Meta-Analysis
const DISTANCE_WEIGHT = [0.25, 0.07, 0.04, -0.02];

export function typeDistance(a, b) {
  const i = TYPES.indexOf(a);
  const j = TYPES.indexOf(b);
  if (i < 0 || j < 0) return 3;
  const d = Math.abs(i - j);
  return Math.min(d, 6 - d);
}

export function weightFor(a, b) {
  return DISTANCE_WEIGHT[typeDistance(a, b)];
}

const clampResponse = v => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(4, Math.round(n))) : null;
};

// Raw scores, then a within person profile. The standardisation is not a
// refinement: acquiescence is the dominant threat on a short inventory, and in
// comparable African data a general factor took about 55 per cent of common
// variance. A student who likes everything must not rank like a student with a
// shape to their answers.
export function scoreInterests(answers) {
  const used = [];
  const sums = Object.fromEntries(TYPES.map(t => [t, 0]));
  const counts = Object.fromEntries(TYPES.map(t => [t, 0]));

  for (const item of INTEREST_ITEMS) {
    const value = clampResponse(answers?.[item.id]);
    if (value === null) continue;
    sums[item.type] += value;
    counts[item.type] += 1;
    used.push(value);
  }

  const answered = used.length;
  const mean = answered ? used.reduce((a, b) => a + b, 0) / answered : 0;
  const variance = answered ? used.reduce((a, b) => a + (b - mean) ** 2, 0) / answered : 0;
  const sd = Math.sqrt(variance);

  const raw = {};
  const profile = {};
  for (const type of TYPES) {
    const n = counts[type];
    raw[type] = sums[type];
    const typeMean = n ? sums[type] / n : 0;
    profile[type] = sd > 0.001 ? Number(((typeMean - mean) / sd).toFixed(3)) : 0;
  }

  // Low information: a flat profile, or one answer used for nearly everything.
  const sameOption = used.length
    ? Math.max(...[0, 1, 2, 3, 4].map(v => used.filter(x => x === v).length)) / used.length
    : 1;
  const lowInformation = answered < INTEREST_ITEMS.length - 3 || sd < 0.5 || sameOption > 0.8;

  const ranked = [...TYPES].sort((a, b) => profile[b] - profile[a]);
  const top = ranked.slice(0, 3);
  // Ties matter: three in four students repeat their top letter on a retest, so
  // the answer is the top two or three, never a single letter.
  const ties = ranked.filter(t => Math.abs(profile[t] - profile[top[0]]) < 0.15);

  return {
    raw,
    profile,
    code: top.join(''),
    top,
    ties,
    answered,
    responseSpread: Number(sd.toFixed(3)),
    lowInformation,
  };
}

export function scoreConfidence(answers) {
  const out = {};
  for (const item of CONFIDENCE_ITEMS) {
    const value = clampResponse(answers?.[item.id]);
    out[item.type] = value === null ? null : value;
  }
  return out;
}

// How well a career's Holland code matches this student, as a number between
// about -0.02 and 0.25 per letter, averaged over the career's letters and
// weighted so the first letter counts most.
export function correspondence(profile, careerCode) {
  const letters = String(careerCode || '').toUpperCase().split('').filter(l => TYPES.includes(l)).slice(0, 3);
  if (!letters.length) return 0;
  const letterWeights = [1, 0.6, 0.3];
  let total = 0;
  let weightSum = 0;
  letters.forEach((letter, index) => {
    const lw = letterWeights[index] ?? 0.2;
    // How strongly the student leans towards this letter, and towards its neighbours.
    let best = -1;
    for (const type of TYPES) {
      const value = (profile[type] ?? 0) * weightFor(type, letter);
      if (value > best) best = value;
    }
    total += best * lw;
    weightSum += lw;
  });
  return Number((total / weightSum).toFixed(4));
}

// Bands, not a score out of 100. A 30 item instrument with first letter
// agreement of kappa .73 cannot support the difference between 68 and 73.
export function band(score) {
  if (score >= 0.14) return 'strong';
  if (score >= 0.04) return 'possible';
  return 'weak';
}

export const BAND_MEANING = {
  strong: 'Your answers point clearly towards this kind of work.',
  possible: 'This is worth looking at, though your answers point elsewhere first.',
  weak: 'Your answers do not point here. That is not a verdict on whether you could do it.',
};

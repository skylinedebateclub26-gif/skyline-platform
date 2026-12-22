// The careers My Career Match can recommend, each with a Holland code reviewed
// by a person, the programmes that lead to it, and an honest note on what the
// work is like in Cameroon.
//
// Holland codes are stored data, not model output. The interest engine compares
// the student's profile against these three letters.
// Pathways refer to lib/pathways.js, which holds the entry rules.

export const CAREERS = [
  // Health
  { id: 'medical_doctor', title: 'Medical doctor', field: 'Health Sciences', holland: 'ISR',
    pathways: ['ENAFM_Medicine'], duration: '7 years to the Docteur en Medecine',
    work: 'Diagnosing and treating patients, long hospital hours, and responsibility from early on.',
    reality: 'The most competitive entry in the country, with an age limit of 23 that closes before most others. Training capacity is about 1,000 doctors a year nationally and government recruits fewer than 100.' },
  { id: 'pharmacist', title: 'Pharmacist', field: 'Health Sciences', holland: 'ICS',
    pathways: ['ENAFM_Pharmacy'], duration: '6 to 7 years',
    work: 'Medicines, their preparation, their supply and advising on their use.',
    reality: 'Fewer places than medicine and a stronger chemistry weighting in the examination.' },
  { id: 'dentist', title: 'Dentist', field: 'Health Sciences', holland: 'IRS',
    pathways: ['ENAFM_Dentistry'], duration: '6 to 7 years',
    work: 'Hands on clinical work on teeth and the mouth, with fine motor skill and patient contact in equal measure.',
    reality: 'Offered at only two institutions, so places are very few.' },
  { id: 'medical_lab_scientist', title: 'Medical laboratory scientist', field: 'Health Sciences', holland: 'IRC',
    pathways: ['FHS_Buea'], duration: '3 to 5 years',
    work: 'Running the tests that diagnosis depends on, from blood counts to parasitology and microbiology.',
    reality: 'A shorter route into clinical work than medicine, with its own faculty examination rather than the national one.' },
  { id: 'nurse', title: 'Nurse', field: 'Health Sciences', holland: 'SIR',
    pathways: ['FHS_Buea'], duration: '3 to 4 years',
    work: 'Direct care of patients, in hospitals, health centres and communities.',
    reality: 'Among the professions the public service recruits most, and a qualification that travels, though recruitment abroad is restricted by the World Health Organization safeguards list.' },
  { id: 'midwife', title: 'Midwife', field: 'Health Sciences', holland: 'SIC',
    pathways: ['FHS_Buea'], duration: '3 to 4 years',
    work: 'Care through pregnancy, birth and the weeks after, often as the senior clinician present.',
    reality: 'Steady demand across the country, including in rural health districts where posting is likely.' },
  { id: 'public_health', title: 'Public health officer', field: 'Health Sciences', holland: 'SIE',
    pathways: ['FHS_Buea'], duration: '3 to 5 years',
    work: 'Working on the health of a population rather than one patient: outbreaks, vaccination, water, health education.',
    reality: 'Employers are ministries, councils and non governmental organisations, and project funding makes posts come and go.' },
  { id: 'veterinarian', title: 'Veterinary doctor', field: 'Agriculture', holland: 'IRS',
    pathways: ['ESMV'], duration: '6 years',
    work: 'Animal health, livestock production and the food safety that depends on both.',
    reality: 'One school nationally, with an age limit of 26 and about 70 places.' },

  // Engineering and technology
  { id: 'engineer_civil', title: 'Civil engineer', field: 'Engineering', holland: 'RIC',
    pathways: ['ENSPY'], duration: '5 years to the Ingenieur de Conception',
    work: 'Roads, bridges, buildings and water systems, from design through to site.',
    reality: 'Construction is one of the sectors the national development strategy targets for growth, though the degree carries no automatic recognition abroad.' },
  { id: 'engineer_electrical', title: 'Electrical and electronic engineer', field: 'Engineering', holland: 'RIE',
    pathways: ['ENSPY'], duration: '5 years',
    work: 'Power, electronics and the systems that keep both running.',
    reality: 'Energy is a declared national priority, with a target of 5,000 megawatts installed by 2030.' },
  { id: 'software_engineer', title: 'Software engineer or developer', field: 'Engineering', holland: 'IRC',
    pathways: ['FACULTY_SCIENCE', 'ENSPY', 'SELF_DIRECTED'], duration: '3 to 5 years, and skills can be built outside a degree',
    work: 'Building and maintaining software, increasingly for clients outside Cameroon.',
    reality: 'The one field where self taught skill and a portfolio count almost as much as a certificate. The formal sector is small: about 625 digital jobs a year were created between 2000 and 2016.' },
  { id: 'telecoms_engineer', title: 'Telecommunications engineer', field: 'Engineering', holland: 'RIC',
    pathways: ['ENSPY'], duration: '5 years',
    work: 'Networks, transmission and the infrastructure behind mobile and internet service.',
    reality: 'Employers are the operators, the regulator and contractors, concentrated in Douala and Yaounde.' },

  // Agriculture
  { id: 'agronomist', title: 'Agronomist', field: 'Agriculture', holland: 'RIS',
    pathways: ['FASA'], duration: '5 years to Ingenieur Agronome',
    work: 'Crops, soils and farm systems, with field work as a constant.',
    reality: 'Agriculture carries the largest share of employment in the country, and FASA is one of the few science led schools that accepts Arts series candidates by name.' },
  { id: 'agribusiness', title: 'Agribusiness manager', field: 'Agriculture', holland: 'ESR',
    pathways: ['FASA', 'ESSEC'], duration: '3 to 5 years',
    work: 'Turning what a farm produces into a business: supply, processing, pricing and markets.',
    reality: 'Agro industry is a stated priority of the national development strategy. Much of the work is self employment rather than a salaried post.' },

  // Teaching and research
  { id: 'secondary_teacher_science', title: 'Secondary school teacher, sciences', field: 'Education', holland: 'SIC',
    pathways: ['ENS_Yaounde_science'], duration: '3 to 5 years',
    work: 'Teaching mathematics, computer science or a science in a secondary school.',
    reality: 'Education is the largest employer in the public service, at 45.8 per cent of staff, and teacher training admissions make up the bulk of recent recruitment announcements.' },
  { id: 'secondary_teacher_arts', title: 'Secondary school teacher, languages and arts', field: 'Education', holland: 'SAE',
    pathways: ['ENS_Yaounde_arts'], duration: '3 to 5 years',
    work: 'Teaching languages, literature or the humanities.',
    reality: 'The same public service route as the science teacher, and one of the few professional schools open to Arts series candidates.' },
  { id: 'primary_teacher', title: 'Primary school teacher', field: 'Education', holland: 'SCE',
    pathways: ['ENIEG'], duration: '2 years',
    work: 'Teaching a class of young children across every subject.',
    reality: 'The widest open door in the system: all series accepted, thousands of places, and an age range up to 32.' },
  { id: 'researcher', title: 'Research scientist', field: 'Science and research', holland: 'IRA',
    pathways: ['FACULTY_SCIENCE', 'ENS_Yaounde_science', 'FASA'], duration: '5 years and beyond, usually a Masters then a doctorate',
    work: 'Designing studies, collecting and analysing data, and publishing what you find.',
    reality: 'Posts sit in universities, research institutes and projects funded from outside the country, so the route is competitive and often insecure early on.' },

  // Creative and communication
  { id: 'graphic_designer', title: 'Graphic designer or digital creative', field: 'Engineering', holland: 'ARE',
    pathways: ['SELF_DIRECTED', 'ENSPY'], duration: '2 to 5 years, and a portfolio counts for as much as the certificate',
    work: 'Logos, posters, interfaces and motion, for businesses that need to be seen.',
    reality: 'ENSPY runs a small digital arts track, about 20 places. Most of this work is freelance, paid per job, and increasingly for clients outside Cameroon.' },
  { id: 'architect', title: 'Architect', field: 'Engineering', holland: 'ARI',
    pathways: [], duration: '5 years or more',
    work: 'Designing buildings and spaces, between the drawing and the site.',
    reality: 'Skyline has not yet verified which Cameroonian schools admit directly from secondary school, so treat the route as unconfirmed and ask the school before planning around it.' },
  { id: 'journalist', title: 'Journalist or communication officer', field: 'Administration', holland: 'ASE',
    pathways: ['FACULTY_ARTS', 'SELF_DIRECTED'], duration: '3 to 5 years',
    work: 'Reporting, writing and producing for broadcast, print or an organisation.',
    reality: 'Entry is usually through a school of journalism rather than the concours in this list, and Skyline has not yet verified its current rules.' },

  // Business and administration
  { id: 'accountant', title: 'Accountant', field: 'Administration', holland: 'CEI',
    pathways: ['ESSEC', 'ENSET_finance', 'FACULTY_ARTS'], duration: '3 to 5 years',
    work: 'Keeping the books of an organisation right, and explaining what they mean.',
    reality: 'Demand across the formal private sector and the public service, and a qualification that also supports self employment.' },
  { id: 'manager', title: 'Business and management professional', field: 'Administration', holland: 'ECS',
    pathways: ['ESSEC', 'FACULTY_ARTS'], duration: '3 to 5 years',
    work: 'Running operations, people and budgets in a company or an organisation.',
    reality: 'ESSEC accepts almost every series, which makes it one of the broadest doors in the system.' },
  { id: 'entrepreneur', title: 'Founder of your own business', field: 'Administration', holland: 'ESR',
    pathways: ['SELF_DIRECTED', 'ESSEC'], duration: 'No fixed route',
    work: 'Finding something people will pay for, and building the thing that delivers it.',
    reality: 'Six in ten young Cameroonians say they would rather start a business than take a public sector job, and 86.6 per cent of employment is already informal. National programmes exist, though announced budgets have run well ahead of what was disbursed.' },
  { id: 'civil_administrator', title: 'Civil administrator', field: 'Administration', holland: 'CES',
    pathways: [], duration: '2 to 4 years after a first degree',
    work: 'Running the machinery of the state, from a ministry or a divisional office.',
    reality: 'Entry is through ENAM, which is not entered directly from secondary school: it requires a prior degree. Skyline has not yet verified the current ENAM rules.' },
];

export const CAREER_BY_ID = Object.fromEntries(CAREERS.map(c => [c.id, c]));
export const CAREER_FIELDS = [...new Set(CAREERS.map(c => c.field))];

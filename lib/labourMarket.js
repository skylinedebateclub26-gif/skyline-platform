// What Cameroon actually publishes about work and pay, with the source and the
// year on every figure.
//
// The rule this file exists to enforce: no Cameroonian agency publishes earnings
// by occupation or by field of study. Any "average salary for a nurse in
// Cameroon" figure in circulation comes from a job board or a careers blog, not
// from a statistical agency. So the platform publishes sector and public service
// figures, which are real, and refuses to publish per profession salaries, which
// are not. Skylar is told the same thing in the prompt.

export const LABOUR_MARKET = {
  // Cited the way a reviewer can check it. The definition matters: these are
  // ILO unemployment rates (SU1) for persons aged 14 and over, not a looser
  // "youth unemployment" figure of the kind that circulates at 70 or 80 per cent
  // and mixes unemployment with underemployment.
  source: 'Institut National de la Statistique du Cameroun, Troisieme Enquete sur l Emploi et le Secteur Informel (EESI 3), Phase 1, fielded May to July 2021, main report dated August 2022. ILO definition (SU1), persons aged 14 and over. There is no EESI 4.',
  year: 2021,
  earningsBySector: [
    { sector: 'Public administration', men: 168377, women: 135429 },
    { sector: 'Public enterprise', men: 146560, women: 142213 },
    { sector: 'Formal private sector', men: 124957, women: 98246 },
    { sector: 'Informal non agricultural', men: 94472, women: 56652 },
    { sector: 'Informal agricultural', men: 60277, women: 34299 },
  ],
  unemployment: {
    headline: '6.1 per cent nationally in 2021, but 1.6 per cent among people with no schooling and 17.6 per cent among holders of a higher education qualification.',
    byAge: 'Among people aged 25 to 35 the same pattern is sharper: 3 per cent of those who never went to school are unemployed, against 4.2 per cent after primary, 7.2 per cent after lower secondary, 10.2 per cent after upper secondary and 14.8 per cent among holders of a higher education qualification.',
    byAgeSource: 'Institut National de la Statistique, education and training sector analysis, 2022.',
    byGender: 'Among holders of a higher education qualification the rate is 28.2 per cent for women and 12.1 per cent for men.',
    underemployment: '56.4 per cent of workers are underemployed, and 47.0 per cent earn below the legal hourly minimum.',
    informal: '86.6 per cent of all employment is informal.',
  },
  expectationGap: 'The average wage the unemployed say they want is 188 625 FCFA a month, and the least they say they would accept is 122 780 FCFA. Both are above the average earnings of the best paid sector in the country.',
  minimumWage: '41,875 to 60,000 FCFA a month depending on sector under the decree of 21 March 2023, with the state agent tier raised to 43,969 FCFA in February 2024. The status of the other tiers after that decree needs checking in the Journal Officiel.',
  publicServiceGrid: 'Reported from the decree of 21 February 2024: index 100 is 51,137 FCFA and index 1,140 is 321,129 FCFA. Doctors, engineers, civil administrators and secondary school teachers all sit in category A2, which runs from 179,366 to 321,129 FCFA. Verified through a secondary source, not the decree itself.',
  publicServiceRecruitment: 'Posts opened: 5,179 in 2018, 5,411 in 2019, 2,235 in 2023, 1,210 in 2024, 2,860 planned for 2025. The 12,242 announced for 2026 is not comparable, since only about 1,100 are open competition and the rest are regularisations and teacher training admissions. No selection ratios are published, so nobody can say how many apply per place.',
  healthWorkforce: 'About 1,000 doctors are trained each year and a reported 75 per cent leave the country. The Cameroon Medical Council describes one practising doctor per 50,000 people. Government recruits fewer than 100 doctors a year.',
  ict: 'GSMA counted 101 start ups and 25 hubs in 2021, and about 10,000 digital jobs created between 2000 and 2016, which is roughly 625 a year. No source gives the size of the developer workforce.',
  caution: 'Do not quote a salary for a named profession. The data does not exist. Quote the sector figure, say which year it is from, and say plainly that pay varies.',
};

export const QUALIFICATION_ABROAD = {
  engineering: 'Cameroon is not a signatory or provisional member of the Washington Accord, so an engineering degree carries no automatic recognition in the United Kingdom, the United States, Canada or Australia. Degrees are still widely accepted for Masters and doctoral admission.',
  medicine: 'What matters is the individual school and the year of graduation in the World Directory of Medical Schools, not the country. Canadian licensing needs a Canada Sponsor Note and a graduation date inside the window. Cameroon is on the World Health Organization safeguards list, which bars active recruitment of health workers by the United Kingdom, though individuals may still apply on their own.',
  general: 'For every country, recognition is decided profession by profession and school by school. Check the regulator of the destination country before planning around it.',
};

// Concours Guide and Global Perspective, served over GET so that Vercel's edge
// network can cache the answer.
//
// The address of a guide carries the knowledge version. A request without it,
// or with an old one, is redirected to the current address, so saving or
// removing an admin update takes effect within half a minute while each version
// stays cacheable for a month. With no Redis store connected, the edge cache
// alone keeps the guides instant after the first student opens them.
import {
  MAX_DURATION, DEADLINE_MS, knowledgeVersion, concoursGuide, globalGuide,
  findConcours, findField, sendError,
} from '../../lib/skylarCore';

export const config = { maxDuration: MAX_DURATION };

const EDGE_TTL_SECONDS = 30 * 24 * 60 * 60;   // a month
const REDIRECT_TTL_SECONDS = 30;              // how long a knowledge update takes to show

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const examId = typeof req.query.exam === 'string' ? req.query.exam : '';
  const fieldName = typeof req.query.field === 'string' ? req.query.field : '';
  const exam = examId ? findConcours({ concoursId: examId }) : null;
  const field = fieldName ? findField(fieldName) : null;

  if (!exam && !field) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ error: 'Please choose an exam or a field from the list.' });
  }

  const deadlineAt = Date.now() + DEADLINE_MS;

  let liveUpdates = '';
  let version = '';
  try {
    ({ liveUpdates, version } = await knowledgeVersion());
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    return sendError(res, exam ? 'CONCOURS' : 'GLOBAL', err);
  }

  if (req.query.v !== version) {
    const target = exam
      ? `/api/guide?exam=${encodeURIComponent(exam.id)}&v=${version}`
      : `/api/guide?field=${encodeURIComponent(field)}&v=${version}`;
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control', `public, s-maxage=${REDIRECT_TTL_SECONDS}`);
    res.setHeader('CDN-Cache-Control', `public, s-maxage=${REDIRECT_TTL_SECONDS}`);
    return res.redirect(307, target);
  }

  try {
    const { data, cache } = exam
      ? await concoursGuide({ exam, deadlineAt, liveUpdates, version })
      : await globalGuide({ field, deadlineAt, liveUpdates, version });
    res.setHeader('X-Skyline-Cache', cache);
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control', `public, s-maxage=${EDGE_TTL_SECONDS}, stale-while-revalidate=86400`);
    res.setHeader('CDN-Cache-Control', `public, s-maxage=${EDGE_TTL_SECONDS}, stale-while-revalidate=86400`);
    return res.status(200).json(data);
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    return sendError(res, exam ? 'CONCOURS' : 'GLOBAL', err);
  }
}

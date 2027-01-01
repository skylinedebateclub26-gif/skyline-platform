// My Career Match.
//
// The instrument: 30 interest items, 6 confidence items, and a factual record
// of what the student has actually passed and when. Nothing here produces a
// score out of 100, because the measurement does not support one. It produces
// three bands, a two or three letter interest code, and a list of routes with
// the exact rule that opens or closes each one.
//
// The questions are Skyline's own wording. They describe activities, not job
// titles, so a student who has never met an agronomist can still answer.
import Head from 'next/head';
import Image from 'next/image';
import { useEffect } from 'react';
import { track, trackSessionStart } from '../lib/track';
import { INTEREST_ITEMS, CONFIDENCE_ITEMS } from '../lib/riasec';
import { runMatch } from '../lib/careerEngine';

const PER_PAGE = 6;
const INTEREST_PAGES = [];
for (let i = 0; i < INTEREST_ITEMS.length; i += PER_PAGE) {
  INTEREST_PAGES.push(INTEREST_ITEMS.slice(i, i + PER_PAGE));
}
const FIRST_INTEREST_STEP = 3;
const CONFIDENCE_STEP = FIRST_INTEREST_STEP + INTEREST_PAGES.length;
const DREAM_STEP = CONFIDENCE_STEP + 1;
const LOADING_STEP = DREAM_STEP + 1;
const RESULT_STEP = LOADING_STEP + 1;
const TOTAL_STEPS = DREAM_STEP;

const SCALE = [
  { value: 0, short: '1', label: 'Strongly dislike' },
  { value: 1, short: '2', label: 'Dislike' },
  { value: 2, short: '3', label: 'Not sure' },
  { value: 3, short: '4', label: 'Like' },
  { value: 4, short: '5', label: 'Strongly like' },
];
const CONF_SCALE = [
  { value: 0, short: '1', label: 'Not at all sure' },
  { value: 1, short: '2', label: 'A little sure' },
  { value: 2, short: '3', label: 'Fairly sure' },
  { value: 3, short: '4', label: 'Sure' },
  { value: 4, short: '5', label: 'Very sure' },
];

const AL_SUBJECTS = [
  'Biology', 'Chemistry', 'Physics', 'Mathematics', 'Further Mathematics',
  'Geography', 'Economics', 'Computer Science', 'Literature', 'History',
  'Religious Knowledge', 'Food Science', 'French', 'Geology',
];
const OL_SUBJECTS = [
  'English Language', 'Mathematics', 'Biology', 'Chemistry', 'Physics',
  'Additional Mathematics', 'Geography', 'Economics', 'Commerce', 'History',
  'Literature', 'French', 'Religious Knowledge', 'Computer Science',
  'Food and Nutrition', 'Agriculture', 'Technical Drawing', 'Citizenship',
];
const SERIES = [
  { code: 'A1', note: 'Languages, Latin' },
  { code: 'A2', note: 'Languages' },
  { code: 'A3', note: 'Languages, arts' },
  { code: 'A4', note: 'Philosophy, languages' },
  { code: 'A5', note: 'Languages, German' },
  { code: 'B', note: 'Economics and social science' },
  { code: 'C', note: 'Mathematics and physical science' },
  { code: 'D', note: 'Mathematics and natural science' },
  { code: 'E', note: 'Mathematics and technology' },
  { code: 'F1', note: 'Mechanical construction' },
  { code: 'F2', note: 'Electronics' },
  { code: 'F3', note: 'Electrotechnics' },
  { code: 'F4', note: 'Civil engineering' },
  { code: 'F5', note: 'Chemistry' },
  { code: 'F6', note: 'Wood' },
  { code: 'F7', note: 'Biochemistry' },
  { code: 'F8', note: 'Medical and social science' },
  { code: 'G1', note: 'Secretarial' },
  { code: 'G2', note: 'Accounting' },
  { code: 'G3', note: 'Commerce' },
  { code: 'TI', note: 'Computer technology' },
];

const YEAR = new Date().getFullYear();
const BIRTH_YEARS = [];
for (let y = YEAR - 13; y >= YEAR - 40; y--) BIRTH_YEARS.push(y);
const EXAM_YEARS = [];
for (let y = YEAR + 2; y >= YEAR - 8; y--) EXAM_YEARS.push(y);

function Likert({ item, kind, scale }) {
  return (
    <div className="q-card" id={'card-' + item.id}>
      <div className="q-text">{item.text}</div>
      <div className="likert-wrap">
        {scale.map(point => (
          <button
            key={point.value}
            type="button"
            className="likert-btn"
            id={'b-' + item.id + '-' + point.value}
            aria-label={point.label}
            onClick={undefined}
            data-item={item.id}
            data-kind={kind}
            data-value={point.value}
          >{point.short}</button>
        ))}
      </div>
      <div className="likert-labels">
        <span>{scale[0].label}</span>
        <span>{scale[scale.length - 1].label}</span>
      </div>
    </div>
  );
}

export default function CareerMatch() {
  useEffect(() => {
    window.track = track;
    trackSessionStart();
    // The rules that decide a student's result run here, in their browser. The
    // server is needed only for Skylar's prose, so a student with no signal
    // still gets every match, every closed door and the rule behind each.
    window.__runMatch = runMatch;
  }, []);

  return (
    <>
      <Head>
        <title>My Career Match, Skyline Academy</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="Match your interests and your actual results to the courses and concours you can really enter in Cameroon." />
      </Head>
      <style dangerouslySetInnerHTML={{__html:`
        :root {
          --navy: #0E7C8A; --navy-mid: #14A3B3; --navy-light: #5CC8D6;
          --amber: #F7941E; --amber-light: #FFC97A;
          --cream: #F8F6F1; --gray-light: #E8E6E1; --gray-mid: #C2BFB8;
          --gray-text: #7A776F; --white: #FFFFFF;
          --green: #1A7F5A; --green-light: #E3F5ED;
          --red: #C0392B; --red-light: #FDECEA;
          --radius: 12px; --radius-sm: 8px;
          --shadow: 0 2px 16px rgba(11,31,58,0.10);
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; background: var(--cream); color: var(--navy); min-height: 100vh; line-height: 1.6; }
        .site-header { background: var(--white); padding: 10px 24px; display: flex; align-items: center; gap: 12px; border-bottom: 1px solid var(--gray-light); box-shadow: 0 1px 8px rgba(14,124,138,0.06); }
        .logo-img { border-radius: 6px; object-fit: contain; }
        .brand { color: var(--navy); font-size: 16px; font-weight: 700; letter-spacing: .01em; }
        .brand span { color: var(--amber); }
        .nav-links { margin-left: auto; display: flex; gap: 20px; }
        .nav-links a { color: var(--gray-text); text-decoration: none; font-size: 14px; font-weight: 500; transition: color .15s; }
        .nav-links a:hover { color: var(--navy); }
        .nav-links a.active { color: var(--navy); font-weight: 700; }
        .container { max-width: 720px; margin: 0 auto; padding: 32px 20px 64px; }
        .step { display: none; animation: fadeIn .3s ease; }
        .step.active { display: block; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        .hero { background: var(--navy); border-radius: var(--radius); padding: 48px 36px; text-align: center; margin-bottom: 24px; position: relative; overflow: hidden; }
        .hero::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; background:var(--amber); opacity:.06; border-radius:50%; }
        .hero-eyebrow { font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--amber); font-weight:700; margin-bottom:16px; }
        .hero-logo-badge { width:84px; height:84px; background:white; border-radius:18px; display:flex; align-items:center; justify-content:center; margin:0 auto 18px; box-shadow:0 6px 24px rgba(0,0,0,.18); overflow:hidden; }
        .hero h1 { font-size:34px; font-weight:700; color:white; line-height:1.2; margin-bottom:14px; }
        .hero h1 em { color:var(--amber); font-style:normal; }
        .hero p { font-size:16px; color:rgba(255,255,255,.72); max-width:460px; margin:0 auto 28px; line-height:1.65; }
        .hero-stats { display:flex; gap:24px; justify-content:center; flex-wrap:wrap; margin-bottom:32px; }
        .hero-stat .num { font-size:22px; font-weight:700; color:var(--amber); }
        .hero-stat .lbl { font-size:11px; color:rgba(255,255,255,.55); text-transform:uppercase; letter-spacing:.05em; }
        .progress-wrap { margin-bottom:28px; }
        .progress-meta { display:flex; justify-content:space-between; margin-bottom:8px; }
        .progress-label { font-size:12px; color:var(--gray-text); letter-spacing:.04em; text-transform:uppercase; font-weight:600; }
        .progress-frac { font-size:12px; color:var(--gray-text); }
        .progress-track { height:5px; background:var(--gray-light); border-radius:3px; overflow:hidden; }
        .progress-bar { height:100%; background:linear-gradient(90deg,var(--navy-light),var(--amber)); border-radius:3px; transition:width .5s; }
        .section-eyebrow { font-size:11px; letter-spacing:.1em; text-transform:uppercase; color:var(--amber); font-weight:700; margin-bottom:6px; }
        .section-title { font-size:21px; font-weight:700; color:var(--navy); line-height:1.25; margin-bottom:6px; }
        .section-sub { font-size:14px; color:var(--gray-text); line-height:1.6; margin-bottom:22px; }
        .q-card { background:white; border-radius:var(--radius); padding:22px 24px; margin-bottom:16px; box-shadow:var(--shadow); border:1px solid rgba(11,31,58,.06); }
        .q-number { font-size:11px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--amber); margin-bottom:8px; }
        .q-text { font-size:16px; font-weight:600; color:var(--navy); margin-bottom:16px; line-height:1.45; }
        .q-scenario { font-size:13px; color:var(--gray-text); background:var(--cream); border-left:3px solid var(--amber); padding:10px 14px; border-radius:0 6px 6px 0; margin-bottom:16px; line-height:1.55; font-style:italic; }
        .options { display:flex; flex-direction:column; gap:10px; }
        .opt-btn { display:flex; align-items:flex-start; gap:14px; padding:14px 16px; border-radius:var(--radius-sm); border:1.5px solid var(--gray-light); background:var(--cream); cursor:pointer; text-align:left; font-family:inherit; transition:all .18s; width:100%; }
        .opt-btn:hover { border-color:var(--navy-light); background:white; }
        .opt-btn.selected { border-color:var(--navy); background:var(--navy); color:white; }
        .opt-btn.selected .opt-letter { background:var(--amber); color:var(--navy); }
        .opt-btn.selected .opt-text { color:white; }
        .opt-btn.selected .opt-sub { color:rgba(255,255,255,.65); }
        .opt-letter { width:28px; height:28px; border-radius:50%; background:var(--gray-light); color:var(--gray-text); font-size:12px; font-weight:700; display:flex; align-items:center; justify-content:center; flex-shrink:0; margin-top:1px; transition:all .18s; }
        .opt-text { font-size:15px; font-weight:500; color:var(--navy); line-height:1.4; }
        .opt-sub { font-size:13px; color:var(--gray-text); margin-top:3px; line-height:1.4; }
        .likert-wrap { display:flex; gap:8px; }
        .likert-labels { display:flex; justify-content:space-between; font-size:11px; color:var(--gray-text); margin-top:6px; }
        .likert-btn { flex:1; height:40px; border-radius:6px; border:1.5px solid var(--gray-light); background:var(--cream); cursor:pointer; font-size:13px; font-weight:600; color:var(--gray-text); transition:all .15s; font-family:inherit; }
        .likert-btn:hover { border-color:var(--navy-light); color:var(--navy); }
        .likert-btn.selected { background:var(--navy); border-color:var(--navy); color:white; }
        .nav-row { display:flex; justify-content:space-between; align-items:center; margin-top:24px; gap:12px; }
        .btn { padding:13px 28px; border-radius:var(--radius-sm); font-size:15px; font-weight:600; cursor:pointer; font-family:inherit; transition:all .18s; border:1.5px solid transparent; }
        .btn-secondary { background:transparent; border-color:var(--gray-mid); color:var(--gray-text); }
        .btn-secondary:hover { border-color:var(--navy); color:var(--navy); }
        .btn-primary { background:var(--navy); color:white; flex:1; max-width:260px; border-color:var(--navy); }
        .btn-primary:hover { background:var(--navy-mid); }
        .btn-amber { background:var(--amber); color:var(--navy); font-weight:700; border:none; padding:15px 36px; font-size:16px; border-radius:var(--radius-sm); cursor:pointer; font-family:inherit; transition:all .18s; }
        .btn-amber:hover { background:#e09520; }
        .err-msg { display:none; background:var(--red-light); color:var(--red); font-size:13px; padding:10px 14px; border-radius:var(--radius-sm); margin-top:12px; border-left:3px solid var(--red); }
        .stream-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:6px; }
        .stream-card { padding:18px 16px; border-radius:var(--radius); border:1.5px solid var(--gray-light); background:white; cursor:pointer; text-align:left; transition:all .18s; font-family:inherit; width:100%; }
        .stream-card:hover { border-color:var(--navy-mid); }
        .stream-card.selected { border-color:var(--navy); background:var(--navy); }
        .stream-card.selected .stream-title { color:white; }
        .stream-card.selected .stream-subs { color:rgba(255,255,255,.6); }
        .stream-card.selected .stream-badge { background:var(--amber); color:var(--navy); }
        .stream-badge { display:inline-block; background:var(--gray-light); color:var(--gray-text); font-size:11px; font-weight:700; padding:2px 9px; border-radius:20px; margin-bottom:8px; }
        .stream-title { font-size:15px; font-weight:700; color:var(--navy); margin-bottom:4px; }
        .stream-subs { font-size:12px; color:var(--gray-text); line-height:1.5; }
        .subject-grid { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:6px; }
        .subject-chip { padding:7px 14px; border-radius:20px; border:1.5px solid var(--gray-light); background:white; color:var(--navy); font-size:13px; font-weight:500; cursor:pointer; font-family:inherit; transition:all .15s; }
        .subject-chip:hover { border-color:var(--navy-mid); }
        .subject-chip.selected { background:var(--navy); border-color:var(--navy); color:white; }
        .info-note { font-size:12px; color:var(--gray-text); margin-top:8px; display:flex; align-items:flex-start; gap:6px; line-height:1.5; }
        .loading-wrap { text-align:center; padding:64px 20px; }
        .loader-ring { width:56px; height:56px; border:4px solid var(--gray-light); border-top-color:var(--navy); border-radius:50%; animation:spin 1s linear infinite; margin:0 auto 24px; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .loading-title { font-size:20px; font-weight:700; color:var(--navy); margin-bottom:8px; }
        .loading-sub { font-size:14px; color:var(--gray-text); }
        .load-stage { display:flex; align-items:center; gap:10px; padding:8px 0; font-size:14px; color:var(--gray-text); opacity:.4; transition:opacity .4s; }
        .load-stage.active { opacity:1; color:var(--navy); font-weight:500; }
        .load-stage.done { opacity:.7; color:var(--green); }
        .load-dot { width:8px; height:8px; border-radius:50%; background:var(--gray-mid); flex-shrink:0; }
        .load-stage.active .load-dot { background:var(--amber); }
        .load-stage.done .load-dot { background:var(--green); }
        .result-hero { background:var(--navy); border-radius:var(--radius); padding:32px 28px; margin-bottom:24px; text-align:center; }
        .result-hero .eyebrow { color:var(--amber); font-size:11px; letter-spacing:.1em; text-transform:uppercase; font-weight:700; margin-bottom:10px; }
        .result-hero h2 { color:white; font-size:26px; font-weight:700; margin-bottom:8px; line-height:1.25; }
        .result-hero p { color:rgba(255,255,255,.65); font-size:14px; line-height:1.6; }
        .profile-badges { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin-top:16px; }
        .profile-badge { background:rgba(245,166,35,.15); border:1px solid rgba(245,166,35,.3); color:var(--amber-light); font-size:12px; font-weight:600; padding:5px 12px; border-radius:20px; }
        .careers-label { font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--gray-text); margin-bottom:14px; margin-top:4px; }
        .career-card { background:white; border-radius:var(--radius); padding:22px 24px; margin-bottom:14px; box-shadow:var(--shadow); border:1.5px solid var(--gray-light); opacity:0; transform:translateY(16px); transition:opacity .5s ease, transform .5s ease; }
        .career-card.visible { opacity:1; transform:translateY(0); }
        .career-card.top-match { border-color:var(--amber); }
        .card-top { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; margin-bottom:14px; }
        .top-badge-pill { display:inline-block; background:var(--amber); color:var(--navy); font-size:11px; font-weight:700; padding:3px 10px; border-radius:20px; margin-bottom:6px; }
        .career-title { font-size:18px; font-weight:700; color:var(--navy); line-height:1.2; margin-bottom:3px; overflow-wrap:anywhere; }
        .career-field { font-size:13px; color:var(--gray-text); }
        .score-circle { width:62px; height:62px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-direction:column; flex-shrink:0; border:3px solid var(--gray-light); }
        .score-circle .score-num { font-size:20px; font-weight:700; color:var(--navy); line-height:1; }
        .score-circle .score-pct { font-size:10px; color:var(--gray-text); font-weight:600; }
        .score-circle.high { border-color:var(--green); }
        .score-circle.high .score-num { color:var(--green); }
        .score-circle.mid { border-color:var(--amber); }
        .score-circle.mid .score-num { color:#c47e0a; }
        .bar-wrap { margin-bottom:14px; }
        .bar-label { display:flex; justify-content:space-between; font-size:12px; color:var(--gray-text); margin-bottom:5px; }
        .bar-track { height:7px; background:var(--gray-light); border-radius:4px; overflow:hidden; }
        .bar-fill { height:100%; border-radius:4px; width:0; transition:width 1.2s cubic-bezier(.4,0,.2,1); }
        .bar-navy { background:var(--navy); } .bar-amber { background:var(--amber); } .bar-green { background:var(--green); }
        .card-why { font-size:14px; color:#4A4740; line-height:1.65; margin-bottom:14px; padding:12px 14px; background:var(--cream); border-radius:var(--radius-sm); border-left:3px solid var(--navy-light); }
        .concours-label { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.07em; color:var(--gray-text); margin-bottom:7px; }
        .concours-chips { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px; }
        .concours-chip { background:var(--cream); border:1px solid var(--gray-light); color:var(--navy-mid); font-size:12px; font-weight:600; padding:4px 11px; border-radius:20px; }
        .dim-bars { display:flex; gap:8px; margin-top:12px; }
        .dim-bar-item { flex:1; }
        .dim-bar-label { font-size:11px; color:var(--gray-text); margin-bottom:4px; text-align:center; }
        .dim-bar-track { height:5px; background:var(--gray-light); border-radius:3px; overflow:hidden; }
        .dim-bar-fill { height:100%; border-radius:3px; width:0; transition:width 1.4s cubic-bezier(.4,0,.2,1); background:var(--navy-light); }
        .concours-detail-box { background:var(--cream); border-radius:var(--radius-sm); border:1px solid var(--gray-light); padding:14px 16px; margin-bottom:12px; }
        .concours-detail-title { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.07em; color:var(--navy); margin-bottom:10px; }
        .concours-detail-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
        .cd-item { }
        .cd-label { font-size:10px; color:var(--gray-text); font-weight:600; text-transform:uppercase; letter-spacing:.05em; }
        .cd-value { font-size:13px; color:var(--navy); font-weight:500; line-height:1.4; }
        .cd-note { grid-column:1/-1; font-size:11px; color:var(--gray-text); line-height:1.5; margin-top:4px; padding-top:8px; border-top:1px dashed var(--gray-light); }
        .card-why.pending { display:flex; flex-direction:column; gap:8px; }
        .card-why.missing { color:var(--gray-text); font-style:italic; }
        .skeleton { display:block; height:10px; border-radius:5px; background:linear-gradient(90deg, var(--gray-light) 25%, #f6f2ea 50%, var(--gray-light) 75%); background-size:200% 100%; animation:shimmer 1.4s ease-in-out infinite; }
        .skeleton.short { width:60%; }
        @keyframes shimmer { from { background-position:200% 0; } to { background-position:-200% 0; } }
        .why-wait { font-size:12px; color:var(--gray-text); }
        .entry-path { font-size:13px; color:var(--navy); line-height:1.5; margin:-4px 0 12px; }
        .entry-label { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:.06em; color:var(--gray-text); margin-right:6px; }
        .entry-path:empty { display:none; }
        .results-note { background:var(--cream); border:1px solid var(--gray-light); border-radius:var(--radius-sm); padding:12px 14px; font-size:13px; color:var(--gray-text); line-height:1.55; margin-bottom:14px; }
        @media (prefers-reduced-motion: reduce) { .skeleton { animation:none; } }
        .global-pill { display:inline-block; background:rgba(14,124,138,.08); border:1px solid rgba(14,124,138,.2); color:var(--navy); font-size:13px; padding:10px 14px; border-radius:var(--radius-sm); line-height:1.55; margin-bottom:12px; }
        .result-footer { text-align:center; margin-top:32px; padding-top:24px; border-top:1px solid var(--gray-light); }
        .result-footer p { font-size:14px; color:var(--gray-text); margin-bottom:16px; }
        .footer-btns { display:flex; gap:12px; justify-content:center; flex-wrap:wrap; }
        .btn-outline-navy { background:transparent; border:1.5px solid var(--navy); color:var(--navy); padding:12px 24px; border-radius:var(--radius-sm); font-size:14px; font-weight:600; cursor:pointer; font-family:inherit; text-decoration:none; display:inline-block; }
        .btn-outline-navy:hover { background:var(--navy); color:white; }
        textarea:focus { outline:2px solid var(--navy-light); }
        @media (max-width:520px) {
          .hero { padding:32px 20px; }
          .hero h1 { font-size:26px; }
          .stream-grid { grid-template-columns:1fr; }
          .concours-detail-grid { grid-template-columns:1fr; }
        }
        .field-row { display:flex; flex-wrap:wrap; gap:10px; margin-bottom:6px; }
        .field-label { font-size:13px; font-weight:700; color:var(--navy); margin:18px 0 8px; }
        .field-help { font-size:12px; color:var(--gray-text); margin:-4px 0 8px; line-height:1.5; }
        select.field-select { padding:11px 12px; border-radius:var(--radius-sm); border:1.5px solid var(--gray-light); background:white; color:var(--navy); font-size:15px; font-family:inherit; min-width:150px; }
        select.field-select:focus { outline:2px solid var(--navy-light); }
        .sitting-box { background:var(--cream); border:1px solid var(--gray-light); border-radius:var(--radius-sm); padding:12px 14px; margin-top:10px; }
        .sitting-toggle { display:flex; align-items:center; gap:10px; font-size:13px; color:var(--navy); cursor:pointer; line-height:1.4; }
        .sitting-toggle input { width:18px; height:18px; accent-color:var(--navy); flex-shrink:0; }
        .sitting-rows { margin-top:10px; display:none; }
        .sitting-rows.open { display:block; }
        .sitting-row { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:6px 0; border-top:1px dashed var(--gray-light); }
        .sitting-row:first-child { border-top:none; }
        .sitting-name { font-size:13px; color:var(--navy); }
        .sitting-pick { display:flex; gap:6px; flex-shrink:0; }
        .sitting-pick button { padding:5px 11px; border-radius:6px; border:1.5px solid var(--gray-light); background:white; font-size:12px; font-weight:600; color:var(--gray-text); cursor:pointer; font-family:inherit; }
        .sitting-pick button.on { background:var(--navy); border-color:var(--navy); color:white; }
        .band-chip { display:inline-block; font-size:11px; font-weight:700; letter-spacing:.05em; text-transform:uppercase; padding:4px 10px; border-radius:20px; }
        .band-strong { background:var(--green-light); color:var(--green); }
        .band-possible { background:#FFF3E0; color:#9A6100; }
        .band-weak { background:var(--gray-light); color:var(--gray-text); }
        .state-chip { display:inline-block; font-size:11px; font-weight:600; padding:4px 10px; border-radius:20px; border:1px solid transparent; }
        .state-eligible { background:var(--green-light); color:var(--green); border-color:rgba(26,127,90,.25); }
        .state-pending { background:#FFF7E6; color:#8A6100; border-color:rgba(245,166,35,.3); }
        .state-unknown { background:var(--cream); color:var(--gray-text); border-color:var(--gray-light); }
        .state-closed { background:var(--red-light); color:var(--red); border-color:rgba(192,57,43,.25); }
        .chip-row { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px; }
        .field-heading { font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--navy); margin:22px 0 12px; padding-bottom:6px; border-bottom:1px solid var(--gray-light); }
        .route-box { background:var(--cream); border:1px solid var(--gray-light); border-radius:var(--radius-sm); padding:13px 15px; margin-bottom:12px; }
        details.route-box > summary { color:var(--navy); margin-bottom:8px; }
        details.route-box[open] > summary { margin-bottom:10px; }
        .route-title { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.07em; color:var(--navy); margin-bottom:8px; }
        .route-line { font-size:13px; color:var(--navy); line-height:1.5; margin-bottom:5px; }
        .route-line span.k { color:var(--gray-text); font-size:11px; text-transform:uppercase; letter-spacing:.05em; font-weight:600; display:block; }
        .route-alt { font-size:12px; color:var(--gray-text); line-height:1.55; margin-top:8px; padding-top:8px; border-top:1px dashed var(--gray-light); }
        .rule-stamp { font-size:11px; color:var(--gray-text); line-height:1.5; margin-top:8px; padding-top:8px; border-top:1px dashed var(--gray-light); }
        .rule-stamp a { color:var(--navy); }
        .closed-card { background:white; border:1px solid var(--gray-light); border-left:3px solid var(--red); border-radius:var(--radius-sm); padding:14px 16px; margin-bottom:10px; }
        .closed-title { font-size:15px; font-weight:700; color:var(--navy); margin-bottom:6px; }
        .closed-reason { font-size:13px; color:#4A4740; line-height:1.6; }
        .profile-card { background:white; border-radius:var(--radius); padding:20px 22px; margin-bottom:18px; box-shadow:var(--shadow); border:1px solid rgba(11,31,58,.06); }
        .type-row { display:flex; gap:12px; align-items:flex-start; padding:12px 0; border-top:1px solid var(--gray-light); }
        .type-row:first-of-type { border-top:none; }
        .type-letter { width:34px; height:34px; border-radius:9px; background:var(--navy); color:white; font-size:15px; font-weight:700; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .type-name { font-size:14px; font-weight:700; color:var(--navy); }
        .type-blurb { font-size:13px; color:var(--gray-text); line-height:1.55; }
        .warn-box { background:#FFF7E6; border:1px solid rgba(245,166,35,.35); border-left:3px solid var(--amber); border-radius:var(--radius-sm); padding:12px 15px; font-size:13px; color:#6B4E12; line-height:1.6; margin-bottom:16px; }
        .confidence-note { font-size:12px; color:var(--navy); background:rgba(14,124,138,.07); border-radius:6px; padding:8px 11px; line-height:1.5; margin-bottom:12px; }
        .pay-box { background:white; border-radius:var(--radius); padding:20px 22px; margin-top:26px; box-shadow:var(--shadow); border:1px solid rgba(11,31,58,.06); }
        .pay-title { font-size:16px; font-weight:700; color:var(--navy); margin-bottom:6px; }
        .pay-lede { font-size:13px; color:var(--gray-text); line-height:1.6; margin-bottom:16px; }
        .pay-row { margin-bottom:14px; }
        .pay-name { font-size:13px; font-weight:600; color:var(--navy); margin-bottom:5px; }
        .pay-track { position:relative; height:12px; background:var(--gray-light); border-radius:6px; overflow:hidden; }
        .pay-base { position:absolute; left:0; top:0; height:12px; background:rgba(14,124,138,.28); border-radius:6px 0 0 6px; }
        .pay-span { position:absolute; top:0; height:12px; background:var(--navy); border-radius:0 6px 6px 0; box-shadow:-2px 0 0 0 var(--cream); }
        .pay-value { font-size:12px; color:var(--gray-text); margin-top:4px; }
        .pay-value strong { color:var(--navy); font-weight:600; }
        .pay-foot { font-size:11px; color:var(--gray-text); line-height:1.55; margin-top:14px; padding-top:12px; border-top:1px dashed var(--gray-light); }
        .share-box { background:white; border:1px solid var(--gray-light); border-radius:var(--radius); padding:18px 20px; margin-top:20px; }
        .share-title { font-size:14px; font-weight:700; color:var(--navy); margin-bottom:6px; }
        .share-text { font-size:13px; color:var(--gray-text); line-height:1.6; margin-bottom:12px; }
        .mini-link { background:none; border:none; color:var(--navy); font-size:13px; font-weight:600; text-decoration:underline; cursor:pointer; font-family:inherit; padding:0; }
        @media print {
          .site-header, .nav-row, .footer-btns, .share-box, .btn { display:none !important; }
          .career-card, .closed-card, .profile-card { break-inside:avoid; box-shadow:none; }
        }
      `}} />

      <header className="site-header">
        <Image src="/skyline-logo.jpeg" alt="Skyline Academy" width={44} height={44} className="logo-img" priority />
        <div className="brand">My Career <span>Match</span></div>
        <nav className="nav-links">
          <a href="/" className="active">Career Match</a>
          <a href="/careers">All careers</a>
          <a href="/concours">Concours Guide</a>
          <a href="/about">How it works</a>
        </nav>
      </header>

      <div className="container">

        {/* 0. Start */}
        <div className="step active" id="step-0">
          <div className="hero">
            <div className="hero-logo-badge">
              <Image src="/skyline-logo.jpeg" alt="Skyline Academy" width={64} height={64} />
            </div>
            <div className="hero-eyebrow">Skyline Academy</div>
            <h1>Find the courses you can <em>actually</em> enter</h1>
            <p>Thirty six short questions about the work you enjoy, plus the subjects you have passed. You get back the routes your results open, the ones they close, and the rule behind each.</p>
            <div className="hero-stats">
              <div className="hero-stat"><div className="num">36</div><div className="lbl">Questions</div></div>
              <div className="hero-stat"><div className="num">10</div><div className="lbl">Minutes</div></div>
              <div className="hero-stat"><div className="num">25</div><div className="lbl">Careers checked</div></div>
            </div>
            <button className="btn-amber" id="start-btn">Start</button>
          </div>
          <div className="results-note">
            No account and no fee. Your answers are used to work out your results and are not stored: close the page and
            nothing of yours remains. Answer honestly rather than how you think you should, because there is no pass mark
            here. The questions are an exploratory checklist, not a validated test, and the result is a starting point for
            a conversation rather than a verdict. <a href="/about" style={{ color: 'var(--navy)' }}>How this works, and what we do with your answers</a>.
          </div>
          <div className="results-note" style={{ marginTop: '-6px' }}>
            If you are under 18, show this page to a parent, a guardian or a teacher before you use it.
          </div>
        </div>

        {/* 1. About you */}
        <div className="step" id="step-1">
          <div className="progress-wrap">
            <div className="progress-meta"><span className="progress-label">Your record</span><span className="progress-frac" id="frac-1"></span></div>
            <div className="progress-track"><div className="progress-bar" id="bar-1"></div></div>
          </div>
          <div className="section-eyebrow">First</div>
          <div className="section-title">Which examination do you sit?</div>
          <div className="section-sub">Entry rules are written around the certificate, so this decides everything that follows.</div>
          <div className="stream-grid">
            <button type="button" className="stream-card" id="sub-anglophone" data-subsystem="anglophone">
              <div className="stream-badge">Anglophone</div>
              <div className="stream-title">GCE</div>
              <div className="stream-subs">Ordinary Level and Advanced Level, Cameroon GCE Board</div>
            </button>
            <button type="button" className="stream-card" id="sub-francophone" data-subsystem="francophone">
              <div className="stream-badge">Francophone</div>
              <div className="stream-title">Baccalaureat</div>
              <div className="stream-subs">Probatoire then Baccalaureat, by series</div>
            </button>
          </div>

          <div className="field-label">What is the highest certificate you hold, or are sitting now?</div>
          <div className="field-help">This decides which routes are open to you now and which open later. Many real routes in Cameroon open on the primary certificate or the Ordinary Level, and almost nobody is told that.</div>
          <select className="field-select" id="level" defaultValue="">
            <option value="">Select</option>
            <option value="cep">Primary school certificate (CEP or FSLC)</option>
            <option value="bepc_ol">BEPC or GCE Ordinary Level</option>
            <option value="probatoire">Probatoire</option>
            <option value="bac_al">Baccalaureat or GCE Advanced Level</option>
            <option value="bac_plus_2">Two years of higher education (DUT, BTS or HND)</option>
            <option value="licence">A first degree (Licence or Bachelor)</option>
            <option value="master">A Masters</option>
          </select>

          <div className="field-label">Where are you now?</div>
          <div className="field-row" id="status-row">
            <button type="button" className="subject-chip" data-status="final_year">In my final year, waiting for results</button>
            <button type="button" className="subject-chip" data-status="has_certificate">I already hold the certificate</button>
            <button type="button" className="subject-chip" data-status="repeating">Repeating, or sitting again</button>
          </div>
          <div className="field-help">Some schools let you register while you wait for your result. Others do not. This is how we tell you which.</div>

          <div className="field-label">Year of birth</div>
          <div className="field-help">Several concours have an age limit on a fixed date. Without this we cannot tell you which doors close first.</div>
          <select className="field-select" id="birth-year" defaultValue="">
            <option value="">Select year</option>
            {BIRTH_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>

          <div className="field-label">Year of your final examination</div>
          <select className="field-select" id="exam-year" defaultValue="">
            <option value="">Select year</option>
            {EXAM_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>

          <div className="err-msg" id="err-1"></div>
          <div className="nav-row">
            <button className="btn btn-secondary" data-back="0">Back</button>
            <button className="btn btn-primary" data-next="2">Continue</button>
          </div>
        </div>

        {/* 2. Subjects */}
        <div className="step" id="step-2">
          <div className="progress-wrap">
            <div className="progress-meta"><span className="progress-label">Your record</span><span className="progress-frac" id="frac-2"></span></div>
            <div className="progress-track"><div className="progress-bar" id="bar-2"></div></div>
          </div>

          <div id="panel-anglophone">
            <div className="section-eyebrow">Your subjects</div>
            <div className="section-title">What have you passed, and when?</div>
            <div className="section-sub">Several schools require a set number of Ordinary Level passes <strong>in one sitting</strong>. It is the rule that stops the most candidates, and almost nobody is told about it in advance.</div>

            <div id="al-block">
            <div className="field-label">Advanced Level subjects</div>
            <div className="field-help">Tick what you have passed, or what you are sitting this year.</div>
            <div className="subject-grid" id="al-grid">
              {AL_SUBJECTS.map(subject => (
                <button type="button" className="subject-chip" data-al={subject} key={'al' + subject}>{subject}</button>
              ))}
            </div>
            <div className="sitting-box">
              <label className="sitting-toggle"><input type="checkbox" id="al-one-sitting" defaultChecked /> I passed, or will sit, all of these in one sitting</label>
              <div className="sitting-rows" id="al-sittings"></div>
            </div>

            </div>
            <div id="ol-block">
            <div className="field-label">Ordinary Level subjects</div>
            <div className="field-help">All of them, including the ones you think do not matter. They are counted.</div>
            <div className="subject-grid" id="ol-grid">
              {OL_SUBJECTS.map(subject => (
                <button type="button" className="subject-chip" data-ol={subject} key={'ol' + subject}>{subject}</button>
              ))}
            </div>
            <div className="sitting-box">
              <label className="sitting-toggle"><input type="checkbox" id="ol-one-sitting" defaultChecked /> I passed all of these in one sitting</label>
              <div className="sitting-rows" id="ol-sittings"></div>
            </div>
            </div>
          </div>

          <div id="panel-francophone" style={{ display: 'none' }}>
            <div className="section-eyebrow">Votre serie</div>
            <div className="section-title">Which series are you sitting?</div>
            <div className="section-sub">Most concours accept a named list of series and reject the rest at the file stage, before the examination.</div>
            <div className="subject-grid" id="series-grid">
              {SERIES.map(entry => (
                <button type="button" className="subject-chip" data-series={entry.code} key={entry.code}>
                  {entry.code} <span style={{ opacity: .55, fontSize: '11px' }}>{entry.note}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="err-msg" id="err-2"></div>
          <div className="nav-row">
            <button className="btn btn-secondary" data-back="1">Back</button>
            <button className="btn btn-primary" data-next="3">Continue</button>
          </div>
        </div>

        {/* 3 onwards. Interests */}
        {INTEREST_PAGES.map((page, pageIndex) => (
          <div className="step" id={'step-' + (FIRST_INTEREST_STEP + pageIndex)} key={'ip' + pageIndex}>
            <div className="progress-wrap">
              <div className="progress-meta">
                <span className="progress-label">What you enjoy</span>
                <span className="progress-frac" id={'frac-' + (FIRST_INTEREST_STEP + pageIndex)}></span>
              </div>
              <div className="progress-track"><div className="progress-bar" id={'bar-' + (FIRST_INTEREST_STEP + pageIndex)}></div></div>
            </div>
            {pageIndex === 0 && (
              <>
                <div className="section-eyebrow">Part two</div>
                <div className="section-title">Would you enjoy doing this?</div>
                <div className="section-sub">Not whether you would be good at it, and not whether it pays. Only whether the work itself appeals to you. There are no right answers.</div>
              </>
            )}
            {page.map(item => (
              <Likert key={item.id} item={item} kind="interest" scale={SCALE} />
            ))}
            <div className="err-msg" id={'err-' + (FIRST_INTEREST_STEP + pageIndex)}></div>
            <div className="nav-row">
              <button className="btn btn-secondary" data-back={FIRST_INTEREST_STEP + pageIndex - 1}>Back</button>
              <button className="btn btn-primary" data-next={FIRST_INTEREST_STEP + pageIndex + 1}>Continue</button>
            </div>
          </div>
        ))}

        {/* CONFIDENCE */}
        <div className="step" id={'step-' + CONFIDENCE_STEP}>
          <div className="progress-wrap">
            <div className="progress-meta"><span className="progress-label">What you can learn</span><span className="progress-frac" id={'frac-' + CONFIDENCE_STEP}></span></div>
            <div className="progress-track"><div className="progress-bar" id={'bar-' + CONFIDENCE_STEP}></div></div>
          </div>
          <div className="section-eyebrow">Part three</div>
          <div className="section-title">How sure are you that you could learn to do this well?</div>
          <div className="section-sub">With effort and teaching, not today. Students often rule out work they would be good at because nobody ever showed them they could do it, so we read this separately from what you enjoy.</div>
          {CONFIDENCE_ITEMS.map(item => (
            <Likert key={item.id} item={item} kind="confidence" scale={CONF_SCALE} />
          ))}
          <div className="err-msg" id={'err-' + CONFIDENCE_STEP}></div>
          <div className="nav-row">
            <button className="btn btn-secondary" data-back={CONFIDENCE_STEP - 1}>Back</button>
            <button className="btn btn-primary" data-next={DREAM_STEP}>Continue</button>
          </div>
        </div>

        {/* DREAM */}
        <div className="step" id={'step-' + DREAM_STEP}>
          <div className="progress-wrap">
            <div className="progress-meta"><span className="progress-label">Last one</span><span className="progress-frac" id={'frac-' + DREAM_STEP}></span></div>
            <div className="progress-track"><div className="progress-bar" id={'bar-' + DREAM_STEP}></div></div>
          </div>
          <div className="section-eyebrow">In your own words</div>
          <div className="section-title">Is there work you already have in mind?</div>
          <div className="section-sub">Optional. If you name it, we check its entry rule against your record along with everything else, and tell you plainly whether it is open to you.</div>
          <div className="q-card">
            <textarea id="dream" rows={4} maxLength={300} placeholder="For example: I want to work in a hospital laboratory, or I want to build things."
              style={{ width: '100%', padding: '14px', border: '1.5px solid var(--gray-light)', borderRadius: '8px', fontSize: '15px', fontFamily: 'inherit', color: 'var(--navy)', resize: 'vertical' }} />
            <div className="info-note"><span>•</span><span>Write in English or French. Either is fine.</span></div>
          </div>
          <div className="err-msg" id={'err-' + DREAM_STEP}></div>
          <div className="nav-row">
            <button className="btn btn-secondary" data-back={DREAM_STEP - 1}>Back</button>
            <button className="btn btn-primary" id="submit-btn">See my matches</button>
          </div>
        </div>

        {/* LOADING */}
        <div className="step" id={'step-' + LOADING_STEP}>
          <div className="loading-wrap">
            <div className="loader-ring"></div>
            <div className="loading-title">Checking your record against the rules</div>
            <div className="loading-sub" id="load-sub">This part is not guesswork. It is arithmetic.</div>
            <div style={{ maxWidth: '320px', margin: '28px auto 0', textAlign: 'left' }}>
              <div className="load-stage active" id="stage-0"><span className="load-dot"></span><span>Reading your subjects and sittings</span></div>
              <div className="load-stage" id="stage-1"><span className="load-dot"></span><span>Testing every programme we hold a rule for</span></div>
              <div className="load-stage" id="stage-2"><span className="load-dot"></span><span>Asking Skylar to explain the result</span></div>
            </div>
          </div>
        </div>

        {/* RESULTS */}
        <div className="step" id={'step-' + RESULT_STEP}>
          <div className="result-hero">
            <div className="eyebrow">Your match</div>
            <h2 id="r-headline">Your results</h2>
            <p id="r-summary"></p>
            <div className="profile-badges" id="r-badges"></div>
          </div>
          <div id="r-warnings"></div>
          <div className="profile-card" id="r-profile"></div>
          <div id="r-matches"></div>
          <div id="r-closed"></div>
          <div id="r-pay"></div>
          <div className="share-box">
            <div className="share-title">Keep this</div>
            <div className="share-text">Nothing is saved when you close the page. Print it, or copy a short version to send to a parent or a teacher.</div>
            <div className="footer-btns">
              <button className="btn-outline-navy" id="print-btn">Print or save as PDF</button>
              <button className="btn-outline-navy" id="copy-btn">Copy a short summary</button>
            </div>
          </div>
          <div className="result-footer">
            <p>Interests keep moving at your age. Take this again in a year, and before you register for a concours check the current notice, because the rules are reissued every session.</p>
            <div className="footer-btns">
              <a href="/concours" className="btn-outline-navy">Open the Concours Guide</a>
              <button className="btn-outline-navy" id="restart-btn">Start again</button>
            </div>
          </div>
        </div>
      </div>


      <script dangerouslySetInnerHTML={{__html:`
        var FIRST_INTEREST_STEP = 3;
        var CONFIDENCE_STEP = 8;
        var DREAM_STEP = 9;
        var LOADING_STEP = 10;
        var RESULT_STEP = 11;
        var TOTAL_STEPS = 9;
        var INTEREST_IDS = ["r1", "i1", "a1", "s1", "e1", "c1", "r2", "i2", "a2", "s2", "e2", "c2", "r3", "i3", "a3", "s3", "e3", "c3", "r4", "i4", "a4", "s4", "e4", "c4", "r5", "i5", "a5", "s5", "e5", "c5"];
        var CONFIDENCE_IDS = ["cf_r", "cf_i", "cf_a", "cf_s", "cf_e", "cf_c"];
        var PAGE_ITEMS = [["r1", "i1", "a1", "s1", "e1", "c1"], ["r2", "i2", "a2", "s2", "e2", "c2"], ["r3", "i3", "a3", "s3", "e3", "c3"], ["r4", "i4", "a4", "s4", "e4", "c4"], ["r5", "i5", "a5", "s5", "e5", "c5"]];

        var A = { interest: {}, confidence: {} };
        var R = { subsystem: null, level: null, status: null, series: null, al: [], ol: [], alSitting: {}, olSitting: {}, alOne: true, olOne: true, birthYear: null, examYear: null };
        var PLAN = null;
        var current = 0;

        function esc(v) {
          return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
          });
        }
        function el(id) { return document.getElementById(id); }
        function ping(name, props) { try { if (window.track) window.track(name, props || {}); } catch (e) {} }

        function show(step) {
          var all = document.querySelectorAll('.step');
          for (var i = 0; i < all.length; i++) all[i].classList.remove('active');
          var target = el('step-' + step);
          if (target) target.classList.add('active');
          current = step;
          if (step >= 1 && step <= TOTAL_STEPS) {
            var frac = el('frac-' + step);
            var bar = el('bar-' + step);
            if (frac) frac.textContent = 'Step ' + step + ' of ' + TOTAL_STEPS;
            if (bar) bar.style.width = Math.round((step / TOTAL_STEPS) * 100) + '%';
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function fail(step, message) {
          var box = el('err-' + step);
          if (!box) return;
          box.textContent = message;
          box.style.display = 'block';
        }
        function clearFail(step) {
          var box = el('err-' + step);
          if (box) box.style.display = 'none';
        }

        function renderSittings(which) {
          var host = el(which + '-sittings');
          var list = which === 'al' ? R.al : R.ol;
          var store = which === 'al' ? R.alSitting : R.olSitting;
          var html = '';
          for (var i = 0; i < list.length; i++) {
            var name = list[i];
            var pick = store[name] || 's1';
            html += '<div class="sitting-row"><span class="sitting-name">' + esc(name) + '</span><span class="sitting-pick">'
              + '<button type="button" data-sit="' + which + '|' + esc(name) + '|s1" class="' + (pick === 's1' ? 'on' : '') + '">First</button>'
              + '<button type="button" data-sit="' + which + '|' + esc(name) + '|s2" class="' + (pick === 's2' ? 'on' : '') + '">Second</button>'
              + '</span></div>';
          }
          host.innerHTML = html || '<div class="sitting-name" style="opacity:.6">Tick your subjects first.</div>';
        }

        document.addEventListener('click', function (event) {
          var node = event.target.closest ? event.target.closest('button, [data-next], [data-back]') : null;
          if (!node) return;

          if (node.id === 'start-btn') { show(1); return; }
          if (node.id === 'restart-btn') { location.reload(); return; }
          if (node.id === 'print-btn') { window.print(); return; }
          if (node.id === 'copy-btn') { copySummary(); return; }
          if (node.id === 'submit-btn') { submit(); return; }

          if (node.dataset.subsystem) {
            R.subsystem = node.dataset.subsystem;
            el('sub-anglophone').classList.toggle('selected', R.subsystem === 'anglophone');
            el('sub-francophone').classList.toggle('selected', R.subsystem === 'francophone');
            el('panel-anglophone').style.display = R.subsystem === 'anglophone' ? 'block' : 'none';
            el('panel-francophone').style.display = R.subsystem === 'francophone' ? 'block' : 'none';
            clearFail(1);
            return;
          }
          if (node.dataset.status) {
            R.status = node.dataset.status;
            var row = el('status-row').querySelectorAll('button');
            for (var i = 0; i < row.length; i++) row[i].classList.toggle('selected', row[i].dataset.status === R.status);
            clearFail(1);
            return;
          }
          if (node.dataset.al || node.dataset.ol) {
            var which = node.dataset.al ? 'al' : 'ol';
            var subject = node.dataset.al || node.dataset.ol;
            var list = which === 'al' ? R.al : R.ol;
            var at = list.indexOf(subject);
            if (at === -1) list.push(subject); else list.splice(at, 1);
            node.classList.toggle('selected', at === -1);
            renderSittings(which);
            clearFail(2);
            return;
          }
          if (node.dataset.series) {
            R.series = node.dataset.series;
            var all = el('series-grid').querySelectorAll('button');
            for (var s = 0; s < all.length; s++) all[s].classList.toggle('selected', all[s].dataset.series === R.series);
            clearFail(2);
            return;
          }
          if (node.dataset.sit) {
            var parts = node.dataset.sit.split('|');
            var store = parts[0] === 'al' ? R.alSitting : R.olSitting;
            store[parts[1]] = parts[2];
            renderSittings(parts[0]);
            return;
          }
          if (node.dataset.item) {
            var kind = node.dataset.kind;
            var id = node.dataset.item;
            A[kind][id] = Number(node.dataset.value);
            var card = el('card-' + id);
            var buttons = card.querySelectorAll('.likert-btn');
            for (var b = 0; b < buttons.length; b++) buttons[b].classList.remove('selected');
            node.classList.add('selected');
            clearFail(current);
            return;
          }
          if (node.dataset.next) { forward(Number(node.dataset.next)); return; }
          if (node.dataset.back) { show(Number(node.dataset.back)); return; }
        });

        el('al-one-sitting').addEventListener('change', function (e) {
          R.alOne = e.target.checked;
          el('al-sittings').classList.toggle('open', !e.target.checked);
          if (!e.target.checked) renderSittings('al');
        });
        el('ol-one-sitting').addEventListener('change', function (e) {
          R.olOne = e.target.checked;
          el('ol-sittings').classList.toggle('open', !e.target.checked);
          if (!e.target.checked) renderSittings('ol');
        });
        el('level').addEventListener('change', function (e) {
          R.level = e.target.value || null;
          var atLeastAl = ['bac_al', 'bac_plus_2', 'licence', 'master'].indexOf(R.level) !== -1;
          var alBlock = el('al-block');
          if (alBlock) alBlock.style.display = atLeastAl ? 'block' : 'none';
          var olBlock = el('ol-block');
          if (olBlock) olBlock.style.display = R.level === 'cep' ? 'none' : 'block';
          clearFail(1);
        });
        el('birth-year').addEventListener('change', function (e) { R.birthYear = Number(e.target.value) || null; clearFail(1); });
        el('exam-year').addEventListener('change', function (e) { R.examYear = Number(e.target.value) || null; clearFail(1); });

        function forward(next) {
          clearFail(current);
          if (current === 1) {
            if (!R.subsystem) return fail(1, 'Choose the examination you sit.');
            if (!R.level) return fail(1, 'Choose the highest certificate you hold or are sitting.');
            if (!R.status) return fail(1, 'Tell us where you are now.');
            if (!R.birthYear) return fail(1, 'Select your year of birth. Age limits are checked against it.');
            if (!R.examYear) return fail(1, 'Select the year of your final examination.');
          }
          if (current === 2) {
            if (R.subsystem === 'francophone' && !R.series && ['bac_al', 'bac_plus_2', 'licence', 'master'].indexOf(R.level) !== -1) {
              return fail(2, 'Choose your series.');
            }
            var atAl = ['bac_al', 'bac_plus_2', 'licence', 'master'].indexOf(R.level) !== -1;
            if (R.subsystem === 'anglophone' && R.level !== 'cep') {
              if (!R.ol.length) return fail(2, 'Tick your Ordinary Level subjects. Most entry rules are written around them.');
              if (atAl && R.status !== 'final_year' && !R.al.length) return fail(2, 'Tick your Advanced Level subjects.');
            }
          }
          var page = PAGE_ITEMS[current - FIRST_INTEREST_STEP];
          if (page) {
            for (var i = 0; i < page.length; i++) {
              if (A.interest[page[i]] === undefined) {
                var card = el('card-' + page[i]);
                if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                return fail(current, 'Answer every question on this screen. There is no wrong answer.');
              }
            }
          }
          if (current === CONFIDENCE_STEP) {
            for (var c = 0; c < CONFIDENCE_IDS.length; c++) {
              if (A.confidence[CONFIDENCE_IDS[c]] === undefined) return fail(current, 'Answer all six.');
            }
          }
          show(next);
        }

        // ── Submit ───────────────────────────────────────────────────────────
        function buildRecord() {
          function withSessions(list, one, store, fallback) {
            var out = [];
            for (var i = 0; i < list.length; i++) {
              var session = one ? 's1' : (store[list[i]] || 's1');
              out.push({ subject: list[i], session: session });
            }
            return out;
          }
          return {
            subsystem: R.subsystem,
            level: R.level,
            status: R.status,
            series: R.series,
            al: withSessions(R.al, R.alOne, R.alSitting),
            ol: withSessions(R.ol, R.olOne, R.olSitting),
            birthYear: R.birthYear,
            examYear: R.examYear
          };
        }

        function stage(n) {
          for (var i = 0; i < 3; i++) {
            var node = el('stage-' + i);
            if (!node) continue;
            node.classList.toggle('done', i < n);
            node.classList.toggle('active', i === n);
          }
        }

        function explanationsUnavailable(message) {
          var pending = document.querySelectorAll('.card-why.pending');
          for (var i = 0; i < pending.length; i++) {
            pending[i].className = 'card-why missing';
            pending[i].textContent = message;
          }
          var head = el('r-summary');
          if (head && !head.textContent) {
            el('r-headline').textContent = 'Your results';
            head.textContent = 'Your matches and the rules behind them are complete. Skylar could not be reached to write the explanations.';
          }
          var warn = el('r-warnings');
          if (warn && warn.getAttribute('data-offline') !== '1') {
            warn.setAttribute('data-offline', '1');
            warn.innerHTML = '<div class="warn-box"><strong>You are working without a connection.</strong> Everything below was worked out on your own phone: your matches, the routes, the closed doors and the rule behind each one. Only the written explanations need a connection, and they will appear if you open this again on signal.</div>' + warn.innerHTML;
          }
        }

        function submit() {
          show(LOADING_STEP);
          stage(0);
          var body = {
            interests: A.interest,
            confidence: A.confidence,
            record: buildRecord(),
            dream: (el('dream').value || '').slice(0, 300),
            stream: true
          };

          // Worked out here, before any request. On a good connection this is
          // simply faster than a round trip. On no connection it is the
          // difference between a result and a spinner.
          var local = null;
          try {
            if (window.__runMatch) {
              local = window.__runMatch({
                interests: body.interests, confidence: body.confidence,
                record: body.record, limit: 7
              });
            }
          } catch (err) { local = null; }
          if (local) {
            PLAN = local;
            stage(2);
            renderPlan(local);
            show(RESULT_STEP);
            var top = local.matches[0];
            ping('career_match_completed', {
              top_career: top ? top.title : '',
              top_field: top ? top.field : '',
              stream: local.record ? local.record.subsystem : ''
            });
          }
          fetch('/api/match', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
          }).then(function (response) {
            if (!response.ok || !response.body) {
              return response.json().then(function (data) { throw new Error(data && data.message ? data.message : 'Something went wrong.'); },
                function () { throw new Error('Something went wrong. Please try again.'); });
            }
            var reader = response.body.getReader();
            var decoder = new TextDecoder();
            var buffer = '';
            function pump() {
              return reader.read().then(function (chunk) {
                if (chunk.done) return;
                buffer += decoder.decode(chunk.value, { stream: true });
                var lines = buffer.split(String.fromCharCode(10));
                buffer = lines.pop();
                for (var i = 0; i < lines.length; i++) {
                  var line = lines[i].trim();
                  if (!line) continue;
                  var event;
                  try { event = JSON.parse(line); } catch (e) { continue; }
                  handle(event);
                }
                return pump();
              });
            }
            return pump();
          }).catch(function (error) {
            if (PLAN) {
              explanationsUnavailable('This needs a connection. The rule above does not.');
              return;
            }
            show(DREAM_STEP);
            fail(DREAM_STEP, error.message || 'Something went wrong. Please try again.');
          });
        }

        function handle(event) {
          if (event.type === 'plan') {
            if (PLAN) return;
            PLAN = event.data;
            stage(2);
            renderPlan(event.data);
            show(RESULT_STEP);
            var first = event.data.matches[0];
            ping('career_match_completed', {
              top_career: first ? first.title : '',
              top_field: first ? first.field : '',
              stream: event.data.record ? event.data.record.subsystem : '',
            });
          } else if (event.type === 'header') {
            if (event.data) applyHeader(event.data);
            else {
              el('r-headline').textContent = 'Your results';
              el('r-summary').textContent = 'Skylar could not write the opening note, but everything below comes from the rules and is unaffected.';
            }
          } else if (event.type === 'career') {
            applyCareer(event.index, event.data, event.error);
          } else if (event.type === 'error') {
            show(DREAM_STEP);
            fail(DREAM_STEP, event.message || 'Something went wrong.');
          }
        }

        // ── Results ──────────────────────────────────────────────────────────
        var STATE_TEXT = {
          eligible: ['state-eligible', 'You qualify'],
          pending_result: ['state-pending', 'Open, once your result is out'],
          not_checkable: ['state-unknown', 'Rule not confirmed'],
          not_eligible: ['state-closed', 'Closed by a rule']
        };
        var BAND_TEXT = { strong: 'Strong fit', possible: 'Possible fit', weak: 'Weak fit' };

        function routeBox(career, open) {
          var p = career.pathway;
          if (!p) return '';
          var html = '<details class="route-box"' + (open ? ' open' : '') + '><summary class="route-title" style="cursor:pointer;list-style:revert">The route, and the rule behind it</summary>';
          html += '<div class="route-line"><span class="k">Programme</span>' + esc(p.programme) + '</div>';
          html += '<div class="route-line"><span class="k">Where</span>' + esc(p.institution) + '</div>';
          if (p.places && p.places.toLowerCase().indexOf('not limited') === -1) {
            html += '<div class="route-line"><span class="k">Places</span>' + esc(p.places) + '</div>';
          }
          if (p.ageMax) html += '<div class="route-line"><span class="k">Age limit</span>' + esc(p.ageMax) + '</div>';
          if (p.notes && p.notes.length) {
            for (var n = 0; n < p.notes.length; n++) html += '<div class="route-alt">' + esc(p.notes[n]) + '</div>';
          }
          var others = [];
          for (var i = 0; i < (career.routes || []).length; i++) {
            var r = career.routes[i];
            if (r.id === p.id) continue;
            others.push(esc(r.programme) + ' at ' + esc(r.institution) + ' (' + esc(STATE_TEXT[r.state] ? STATE_TEXT[r.state][1].toLowerCase() : r.state) + ')');
          }
          if (others.length) html += '<div class="route-alt"><strong>Other routes into the same work:</strong> ' + others.join('; ') + '</div>';
          var stampBits = [];
          // The four labels, named the same way here, on the directory and on the
          // method page. A general rule is not an unverified one, and calling it
          // that understated what we do know.
          if (p.ruleStatus === 'verified') stampBits.push('Read from an official notice' + (p.sessionRead ? ' for the ' + esc(p.sessionRead) + ' session' : ''));
          else if (p.ruleStatus === 'reported') stampBits.push('Reported: from a Cameroonian information site, not yet checked against the official text');
          else if (p.ruleStatus === 'general') stampBits.push('A general rule for this kind of route rather than the notice of one school, so a school may add conditions');
          else stampBits.push('Not recorded yet: Skyline has not found this text, so it will not judge this route');
          var stamp = stampBits.join(' ') + '. Rules are reissued every session, so confirm on the current notice before you register. <a href="/about">How we label our sources</a>.';
          if (p.source && p.source.indexOf('http') === 0) stamp += ' <a href="' + esc(p.source) + '" target="_blank" rel="noopener noreferrer">Source</a>';
          html += '<div class="rule-stamp">' + stamp + '</div>';
          html += '</details>';
          return html;
        }

        function careerCard(career, index) {
          var state = STATE_TEXT[career.eligibility] || STATE_TEXT.not_checkable;
          // If every answer was the same, the profile carries no information and
          // a fit band would be an invention. The rules still hold, so the card
          // stays, but it does not pretend to rank.
          var flat = PLAN && PLAN.profile && PLAN.profile.lowInformation;
          var html = '<div class="career-card' + (index === 0 ? ' top-match' : '') + '" id="career-' + index + '">';
          html += '<div class="card-top"><div>';
          html += '<div class="career-title">' + esc(career.title) + '</div>';
          html += '<div class="career-field">' + esc(career.work) + '</div>';
          html += '</div></div>';
          html += '<div class="chip-row">';
          if (flat) html += '<span class="band-chip band-weak">Fit not measured</span>';
          else html += '<span class="band-chip band-' + esc(career.band) + '">' + esc(BAND_TEXT[career.band] || career.band) + '</span>';
          html += '<span class="state-chip ' + state[0] + '">' + esc(state[1]) + '</span></div>';
          html += '<div class="career-field" style="margin:-6px 0 12px">Training: ' + esc(career.duration) + '</div>';
          if (career.eligibility === 'not_checkable' && career.eligibilityReasons.length) {
            html += '<div class="confidence-note">' + esc(career.eligibilityReasons[0]) + '</div>';
          }
          if (career.confidenceGap) {
            html += '<div class="confidence-note">You said you enjoy this kind of work but are not sure you could learn it. That is a gap in teaching or practice, not in ability, and it is the most common reason students rule themselves out.</div>';
          }
          html += '<div class="card-why pending" id="why-' + index + '"><span class="skeleton"></span><span class="skeleton"></span><span class="skeleton short"></span><span class="why-wait">Skylar is writing this part.</span></div>';
          html += '<div class="entry-path" id="next-' + index + '"></div>';
          html += routeBox(career, index === 0);
          html += '<div class="results-note" style="margin-bottom:0">' + esc(career.reality) + '</div>';
          html += '</div>';
          return html;
        }

        function renderPlan(plan) {
          var badges = '';
          for (var i = 0; i < plan.profile.top.length; i++) {
            var letter = plan.profile.top[i];
            badges += '<span class="profile-badge">' + esc(plan.profile.typeNames[letter] || letter) + '</span>';
          }
          el('r-badges').innerHTML = badges;

          var warn = '';
          if (plan.profile.lowInformation) {
            warn += '<div class="warn-box">Your answers were very similar to one another, so the pattern they make is weak. Read the list below as a starting point for a conversation rather than a result, and consider answering again when you have more time.</div>';
          }
          if (plan.closingSoon && plan.closingSoon.length) {
            var lines = [];
            for (var c = 0; c < plan.closingSoon.length; c++) lines.push(esc(plan.closingSoon[c]));
            warn += '<div class="warn-box"><strong>Closing soon for you:</strong> ' + lines.join(' ') + '</div>';
          }
          el('r-warnings').innerHTML = warn;

          var profile = '<div class="type-name" style="margin-bottom:10px">Your interest code is ' + esc(plan.profile.code) + '</div>';
          for (var t = 0; t < plan.profile.top.length; t++) {
            var L = plan.profile.top[t];
            profile += '<div class="type-row"><div class="type-letter">' + esc(L) + '</div><div><div class="type-name">' + esc(plan.profile.typeNames[L] || L) + '</div><div class="type-blurb">' + esc(plan.profile.typeBlurbs[L] || '') + '</div></div></div>';
          }
          profile += '<div class="rule-stamp">' + esc(plan.caveat) + '</div>';
          if (plan.instrumentNote) {
            profile += '<div class="rule-stamp"><strong>What this checklist is, and is not.</strong> ' + esc(plan.instrumentNote) + '</div>';
          }
          el('r-profile').innerHTML = profile;

          var byField = {};
          for (var m = 0; m < plan.matches.length; m++) {
            var f = plan.matches[m].field;
            if (!byField[f]) byField[f] = [];
            byField[f].push({ career: plan.matches[m], index: m });
          }
          var html = '<div class="careers-label">What your record opens, by field</div>';
          var order = plan.fieldOrder || Object.keys(byField);
          for (var o = 0; o < order.length; o++) {
            var group = byField[order[o]];
            if (!group) continue;
            html += '<div class="field-heading">' + esc(order[o]) + '</div>';
            for (var g = 0; g < group.length; g++) html += careerCard(group[g].career, group[g].index);
          }
          el('r-matches').innerHTML = html;
          var cards = document.querySelectorAll('.career-card');
          for (var v = 0; v < cards.length; v++) {
            (function (node, delay) { setTimeout(function () { node.classList.add('visible'); }, delay); })(cards[v], v * 60);
          }

          renderPay(plan.labour);

          if (plan.closed && plan.closed.length) {
            var closed = '<div class="careers-label" style="margin-top:28px">Closed to you right now, and the exact rule</div>';
            closed += '<div class="results-note">These are not judgements about you. Each one is a line in a published entry rule, and most students only discover them on the day their file is rejected. Where the rule is a subject you do not have, sitting that subject reopens the door.</div>';
            for (var k = 0; k < plan.closed.length; k++) {
              var item = plan.closed[k];
              closed += '<div class="closed-card"><div class="closed-title">' + esc(item.title) + '</div>';
              for (var rz = 0; rz < item.eligibilityReasons.length; rz++) {
                closed += '<div class="closed-reason">' + esc(item.eligibilityReasons[rz]) + '</div>';
              }
              if (item.pathway) closed += '<div class="rule-stamp">' + esc(item.pathway.programme) + ', ' + esc(item.pathway.institution) + '</div>';
              closed += '</div>';
            }
            el('r-closed').innerHTML = closed;
          }
        }


        // Average monthly earnings by sector, from the national survey. One bar
        // per sector spanning the women's figure to the men's, because a single
        // averaged number would hide the thing a student most needs to see. No
        // chart library: this has to draw on a slow phone.
        function renderPay(labour) {
          if (!labour || !labour.earningsBySector) return;
          var money = function (n) {
            try { return Number(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' '); }
            catch (e) { return String(n); }
          };
          var top = 0;
          for (var i = 0; i < labour.earningsBySector.length; i++) {
            top = Math.max(top, labour.earningsBySector[i].men, labour.earningsBySector[i].women);
          }
          var html = '<div class="pay-box"><div class="pay-title">What the pay figures actually say</div>';
          html += '<div class="pay-lede">No reliable salary exists for a named profession in Cameroon, so anyone who quotes you one is guessing. What the national survey does measure is the average for each sector. Each bar reaches the average for men, and the darker end marks the gap to the average for women.</div>';
          for (var k = 0; k < labour.earningsBySector.length; k++) {
            var row = labour.earningsBySector[k];
            var lo = Math.min(row.men, row.women);
            var hi = Math.max(row.men, row.women);
            var base = (lo / top) * 100;
            var gap = Math.max(((hi - lo) / top) * 100, 1.5);
            html += '<div class="pay-row"><div class="pay-name">' + esc(row.sector) + '</div>';
            html += '<div class="pay-track">'
              + '<div class="pay-base" style="width:' + base.toFixed(1) + '%"></div>'
              + '<div class="pay-span" style="left:' + base.toFixed(1) + '%;width:' + gap.toFixed(1) + '%"></div>'
              + '</div>';
            html += '<div class="pay-value"><strong>' + money(row.women) + '</strong> to <strong>' + money(row.men) + '</strong> FCFA a month</div></div>';
          }
          html += '<div class="pay-foot"><strong>Unemployment rises with the certificate, not down.</strong> ' + esc(labour.graduateUnemployment) + ' ' + esc(labour.byAge || '') + ' ' + esc(labour.underemployment) + ' ' + esc(labour.informal) + '</div>';
          html += '<div class="pay-foot">' + esc(labour.expectationGap) + '</div>';
          if (labour.byGender) html += '<div class="pay-foot">' + esc(labour.byGender) + '</div>';
          html += '<div class="pay-foot">Sources: ' + esc(labour.source) + (labour.byAgeSource ? ' The figures for ages 25 to 35 come from the ' + esc(labour.byAgeSource) : '') + '</div>';
          html += '</div>';
          el('r-pay').innerHTML = html;
        }

        function applyHeader(header) {
          el('r-headline').textContent = header.headline || 'Your results';
          el('r-summary').textContent = header.summary || '';
          if (header.profile_tags && header.profile_tags.length) {
            var extra = '';
            for (var i = 0; i < header.profile_tags.length; i++) extra += '<span class="profile-badge">' + esc(header.profile_tags[i]) + '</span>';
            el('r-badges').innerHTML += extra;
          }
        }

        function applyCareer(index, detail, error) {
          var why = el('why-' + index);
          if (!why) return;
          if (error || !detail) {
            why.className = 'card-why missing';
            why.textContent = 'Skylar could not write this one. The rule above is unaffected.';
            return;
          }
          why.className = 'card-why';
          why.textContent = detail.why || '';
          if (detail.next_step) {
            el('next-' + index).innerHTML = '<span class="entry-label">Do this</span>' + esc(detail.next_step);
          }
        }

        function copySummary() {
          if (!PLAN) return;
          var lines = ['My Career Match, Skyline Academy', ''];
          lines.push('Interest code: ' + PLAN.profile.code);
          lines.push('');
          lines.push('Open to me now:');
          for (var i = 0; i < PLAN.matches.length; i++) {
            var m = PLAN.matches[i];
            var bandText = PLAN.profile.lowInformation ? 'fit not measured' : (BAND_TEXT[m.band] || m.band);
            lines.push('- ' + m.title + ' (' + bandText + ', ' + (STATE_TEXT[m.eligibility] ? STATE_TEXT[m.eligibility][1] : m.eligibility) + ')');
          }
          if (PLAN.closed && PLAN.closed.length) {
            lines.push('');
            lines.push('Closed by a rule:');
            for (var c = 0; c < PLAN.closed.length; c++) {
              lines.push('- ' + PLAN.closed[c].title + ': ' + (PLAN.closed[c].eligibilityReasons[0] || ''));
            }
          }
          lines.push('');
          lines.push('Rules are reissued every session. Check the current notice before registering.');
          var text = lines.join(String.fromCharCode(10));
          var done = function () {
            var button = el('copy-btn');
            button.textContent = 'Copied';
            setTimeout(function () { button.textContent = 'Copy a short summary'; }, 2000);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy this:', text); });
          } else {
            window.prompt('Copy this:', text);
          }
        }
      `}} />
    </>
  );
}

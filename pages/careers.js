// Every career Skyline holds, open to anybody, with no assessment first.
//
// A student who wants to know what a customs officer does, or what opens on an
// Ordinary Level, should not have to answer thirty six questions to find out.
// The page is rendered on the server so that the whole catalogue is readable on
// a slow connection, and filtering happens in the page without another request.
import Head from 'next/head';
import Image from 'next/image';
import { useEffect } from 'react';
import { track, trackSessionStart } from '../lib/track';
import { CAREERS, FIELDS } from '../lib/careers';
import { PATHWAY_BY_ID } from '../lib/pathways';
import { LEVEL_LABEL, LEVELS } from '../lib/eligibility';

const LEVEL_RANK = Object.fromEntries(LEVELS.map((name, index) => [name, index]));
const LEVEL_SHORT = {
  none: 'No certificate needed',
  cep: 'Primary certificate',
  bepc_ol: 'BEPC or O Level',
  probatoire: 'Probatoire',
  bac_al: 'Bac or A Level',
  bac_plus_2: 'Two years of higher study',
  licence: 'A first degree',
  master: 'A Masters',
};

function describe(career) {
  const routes = career.pathways.map(id => PATHWAY_BY_ID[id]).filter(Boolean);
  let lowest = 'master';
  for (const route of routes) {
    const level = route.entry_after || 'bac_al';
    if (LEVEL_RANK[level] < LEVEL_RANK[lowest]) lowest = level;
  }
  const needsConcours = routes.some(r => r.selection_mode === 'written' || r.selection_mode === 'written and physical' || r.selection_mode === 'written, oral and physical' || r.selection_mode === 'written and portfolio');
  const noGate = routes.some(r => r.open_route || r.selection_mode === 'none');
  return { routes, lowest, needsConcours, noGate };
}

const ENTRIES = CAREERS.map(career => ({ career, ...describe(career) }));
const SEARCH_SUBJECTS = Array.from(new Set(CAREERS.flatMap(c => c.subjects || []))).sort();

export default function CareerDirectory() {
  useEffect(() => {
    window.track = track;
    trackSessionStart();
  }, []);

  return (
    <>
      <Head>
        <title>All careers — Skyline Academy</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="Every career route Skyline holds for Cameroon, from the concours to the trades, with what each one opens on." />
      </Head>
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --navy:#0E7C8A; --navy-mid:#14A3B3; --navy-light:#5CC8D6;
          --amber:#F7941E; --cream:#F8F6F1; --gray-light:#E8E6E1; --gray-mid:#C2BFB8;
          --gray-text:#7A776F; --white:#fff; --green:#1A7F5A; --green-light:#E3F5ED;
          --radius:12px; --radius-sm:8px; --shadow:0 2px 16px rgba(11,31,58,.10);
        }
        * { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; background:var(--cream); color:var(--navy); line-height:1.6; }
        .site-header { background:var(--white); padding:10px 20px; display:flex; align-items:center; gap:12px; border-bottom:1px solid var(--gray-light); }
        .logo-img { border-radius:6px; object-fit:contain; }
        .brand { font-size:16px; font-weight:700; }
        .brand span { color:var(--amber); }
        .nav-links { margin-left:auto; display:flex; gap:16px; flex-wrap:wrap; }
        .nav-links a { color:var(--gray-text); text-decoration:none; font-size:14px; font-weight:500; }
        .nav-links a.active { color:var(--navy); font-weight:700; }
        .wrap { max-width:860px; margin:0 auto; padding:24px 18px 64px; }
        h1 { font-size:26px; line-height:1.2; margin-bottom:10px; }
        .lede { font-size:15px; color:var(--gray-text); margin-bottom:20px; max-width:640px; }
        .count { font-size:13px; color:var(--gray-text); margin:14px 0 18px; }
        .controls { background:white; border:1px solid var(--gray-light); border-radius:var(--radius); padding:16px; margin-bottom:18px; box-shadow:var(--shadow); }
        .ctl-label { font-size:11px; font-weight:700; letter-spacing:.07em; text-transform:uppercase; color:var(--gray-text); margin-bottom:8px; }
        .ctl-row { margin-bottom:14px; }
        .ctl-row:last-child { margin-bottom:0; }
        input.search, select.pick { width:100%; padding:11px 13px; border:1.5px solid var(--gray-light); border-radius:var(--radius-sm); font-size:15px; font-family:inherit; color:var(--navy); background:white; }
        input.search:focus, select.pick:focus { outline:2px solid var(--navy-light); }
        .chips { display:flex; flex-wrap:wrap; gap:7px; }
        .chip { padding:6px 12px; border-radius:20px; border:1.5px solid var(--gray-light); background:white; color:var(--navy); font-size:12.5px; font-weight:500; cursor:pointer; font-family:inherit; }
        .chip.on { background:var(--navy); border-color:var(--navy); color:white; }
        .field-head { font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--navy); margin:26px 0 12px; padding-bottom:6px; border-bottom:1px solid var(--gray-light); }
        .card { background:white; border:1px solid var(--gray-light); border-radius:var(--radius); padding:16px 18px; margin-bottom:10px; }
        .card h2 { font-size:17px; font-weight:700; line-height:1.25; margin-bottom:4px; }
        .card .what { font-size:14px; color:#4A4740; line-height:1.55; margin-bottom:10px; }
        .tags { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:4px; }
        .tag { font-size:11px; font-weight:600; padding:3px 9px; border-radius:20px; background:var(--cream); border:1px solid var(--gray-light); color:var(--gray-text); }
        .tag.level { background:var(--green-light); border-color:rgba(26,127,90,.25); color:var(--green); }
        .tag.open { background:#FFF7E6; border-color:rgba(245,166,35,.35); color:#8A6100; }
        details.more { margin-top:10px; }
        details.more > summary { font-size:12.5px; font-weight:600; color:var(--navy); cursor:pointer; padding:4px 0; }
        .detail { padding:10px 0 2px; font-size:13.5px; line-height:1.6; color:#4A4740; }
        .detail .k { display:block; font-size:10.5px; text-transform:uppercase; letter-spacing:.06em; color:var(--gray-text); font-weight:700; margin-top:10px; }
        .route { font-size:13px; color:var(--navy); line-height:1.5; margin-top:3px; }
        .route em { font-style:normal; color:var(--gray-text); }
        .stamp { font-size:11px; color:var(--gray-text); margin-top:10px; padding-top:8px; border-top:1px dashed var(--gray-light); line-height:1.5; }
        .empty { background:white; border:1px dashed var(--gray-mid); border-radius:var(--radius); padding:26px; text-align:center; color:var(--gray-text); font-size:14px; }
        .cta { background:var(--navy); border-radius:var(--radius); padding:22px; margin-top:28px; color:white; }
        .cta h3 { font-size:17px; margin-bottom:6px; }
        .cta p { font-size:14px; color:rgba(255,255,255,.72); margin-bottom:14px; line-height:1.6; }
        .cta a { display:inline-block; background:var(--amber); color:var(--navy); font-weight:700; padding:11px 22px; border-radius:var(--radius-sm); text-decoration:none; font-size:15px; }
        .foot { font-size:12px; color:var(--gray-text); margin-top:26px; line-height:1.6; }
        @media (max-width:560px) {
          h1 { font-size:22px; }
          .wrap { padding:18px 14px 56px; }
          /* Eighteen stacked field chips pushed the list off the screen. One
             scrolling row keeps the careers where a phone can see them. */
          #fields { flex-wrap:nowrap; overflow-x:auto; padding-bottom:6px; -webkit-overflow-scrolling:touch; scrollbar-width:thin; }
          #fields .chip { flex:0 0 auto; }
        }
      ` }} />

      <header className="site-header">
        <Image src="/skyline-logo.jpeg" alt="Skyline Academy" width={40} height={40} className="logo-img" priority />
        <div className="brand">Skyline <span>Careers</span></div>
        <nav className="nav-links">
          <a href="/">Career Match</a>
          <a href="/careers" className="active">All careers</a>
          <a href="/concours">Concours Guide</a>
          <a href="/about">How it works</a>
        </nav>
      </header>

      <div className="wrap">
        <h1>Every route we hold, in one place</h1>
        <p className="lede">
          {CAREERS.length} careers across {FIELDS.length} fields, for the science series and the arts series, the
          commercial and the technical, and for students who will never sit a concours at all. Each one says what the
          work is, what it opens on, and what the route is honestly like here.
        </p>

        <div className="controls">
          <div className="ctl-row">
            <div className="ctl-label">Search</div>
            <input className="search" id="q" type="search" placeholder="A job, a subject, a word" autoComplete="off" />
          </div>
          <div className="ctl-row">
            <div className="ctl-label">What you have, or are sitting</div>
            <select className="pick" id="level" defaultValue="">
              <option value="">Any certificate</option>
              {LEVELS.filter(l => l !== 'none').map(level => (
                <option key={level} value={level}>{LEVEL_LABEL[level].replace(/^the /, '').replace(/^a /, '')}</option>
              ))}
            </select>
          </div>
          <div className="ctl-row">
            <div className="ctl-label">Field</div>
            <div className="chips" id="fields">
              <button type="button" className="chip on" data-field="">All</button>
              {FIELDS.map(field => (
                <button type="button" className="chip" data-field={field} key={field}>{field}</button>
              ))}
            </div>
          </div>
          <div className="ctl-row">
            <div className="ctl-label">Route</div>
            <div className="chips" id="routes">
              <button type="button" className="chip on" data-route="">Any route</button>
              <button type="button" className="chip" data-route="nogate">No examination needed</button>
              <button type="button" className="chip" data-route="concours">Entered by concours</button>
            </div>
          </div>
        </div>

        <div className="count" id="count">Showing all {CAREERS.length} careers</div>

        <div id="list">
          {FIELDS.map(field => {
            const group = ENTRIES.filter(e => e.career.field === field);
            if (!group.length) return null;
            return (
              <section key={field} data-group={field}>
                <div className="field-head">{field}</div>
                {group.map(({ career, routes, lowest, needsConcours, noGate }) => (
                  <article
                    className="card"
                    key={career.id}
                    data-field={career.field}
                    data-level={lowest}
                    data-route={[noGate ? 'nogate' : '', needsConcours ? 'concours' : ''].filter(Boolean).join(' ')}
                    data-search={[career.title, career.field, career.work, career.reality, (career.subjects || []).join(' '), routes.map(r => r.institution + ' ' + r.programme).join(' ')].join(' ').toLowerCase()}
                  >
                    <h2>{career.title}</h2>
                    <div className="what">{career.work}</div>
                    <div className="tags">
                      <span className="tag level">{LEVEL_SHORT[lowest]}</span>
                      <span className="tag">{career.duration}</span>
                      {noGate && <span className="tag open">No examination needed</span>}
                      {needsConcours && <span className="tag">Concours</span>}
                    </div>
                    <details className="more">
                      <summary>Routes, subjects and the honest picture</summary>
                      <div className="detail">
                        <span className="k">How people get in</span>
                        {routes.map(route => (
                          <div className="route" key={route.id}>
                            {route.programme} <em>at {route.institution}</em>
                            {route.age_max ? <em> · age limit {route.age_max}</em> : null}
                            {route.entry_after && route.entry_after !== lowest ? <em> · opens on {LEVEL_SHORT[route.entry_after].toLowerCase()}</em> : null}
                          </div>
                        ))}
                        {(career.subjects || []).length > 0 && (
                          <>
                            <span className="k">Subjects that help</span>
                            <div className="route">{career.subjects.join(', ')}</div>
                          </>
                        )}
                        <span className="k">What it is really like here</span>
                        <div className="route" style={{ color: '#4A4740' }}>{career.reality}</div>
                        <div className="stamp">
                          {routes.every(r => r.status === 'verified')
                            ? 'Entry rules read from the official notices.'
                            : routes.some(r => r.status === 'verified')
                              ? 'Some of these rules were read from an official notice and some are reported or general. Check the current notice before you register.'
                              : 'These rules are reported or are the general rule for this kind of route, not read from a notice. Check with the school before you register.'}
                        </div>
                      </div>
                    </details>
                  </article>
                ))}
              </section>
            );
          })}
        </div>

        <div className="empty" id="empty" style={{ display: 'none' }}>
          Nothing here matches that. Try a wider field, or clear the certificate filter.
        </div>

        <div className="cta">
          <h3>Not sure which of these is for you?</h3>
          <p>My Career Match asks thirty six short questions and checks your own subjects against the entry rules, then tells you which of these routes are open to you, which are closed, and the exact rule behind each.</p>
          <a href="/">Take My Career Match</a>
        </div>

        <p className="foot">
          Entry rules in Cameroon are reissued every session, school by school. Every route here carries one of four
          labels saying how well established its rule is: read from an official notice, reported, a general rule for
          that kind of route, or not recorded yet. Where we do not know, the platform says so instead of guessing.
          <a href="/about"> How this works, and where the rules come from</a>. Always confirm on the current communique
          before you pay a fee or travel to a centre.
        </p>
      </div>

      <script dangerouslySetInnerHTML={{ __html: `
        (function () {
          var LEVELS = ${JSON.stringify(LEVELS)};
          var rank = {};
          for (var i = 0; i < LEVELS.length; i++) rank[LEVELS[i]] = i;
          var state = { q: '', level: '', field: '', route: '' };
          var cards = [].slice.call(document.querySelectorAll('.card'));
          var groups = [].slice.call(document.querySelectorAll('[data-group]'));

          function apply() {
            var shown = 0;
            for (var i = 0; i < cards.length; i++) {
              var card = cards[i];
              var ok = true;
              if (state.q && card.getAttribute('data-search').indexOf(state.q) === -1) ok = false;
              if (ok && state.field && card.getAttribute('data-field') !== state.field) ok = false;
              if (ok && state.route && card.getAttribute('data-route').indexOf(state.route) === -1) ok = false;
              if (ok && state.level && rank[card.getAttribute('data-level')] > rank[state.level]) ok = false;
              card.style.display = ok ? '' : 'none';
              if (ok) shown++;
            }
            for (var g = 0; g < groups.length; g++) {
              var any = groups[g].querySelectorAll('.card:not([style*="none"])').length;
              groups[g].style.display = any ? '' : 'none';
            }
            document.getElementById('empty').style.display = shown ? 'none' : 'block';
            var label = shown === cards.length
              ? 'Showing all ' + cards.length + ' careers'
              : 'Showing ' + shown + ' of ' + cards.length + ' careers';
            document.getElementById('count').textContent = label;
          }

          document.getElementById('q').addEventListener('input', function (e) {
            state.q = e.target.value.trim().toLowerCase();
            apply();
          });
          document.getElementById('level').addEventListener('change', function (e) {
            state.level = e.target.value;
            apply();
          });
          function chipGroup(hostId, key, attr) {
            var host = document.getElementById(hostId);
            host.addEventListener('click', function (e) {
              var button = e.target.closest('button');
              if (!button) return;
              state[key] = button.getAttribute(attr);
              var all = host.querySelectorAll('button');
              for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === button);
              apply();
            });
          }
          chipGroup('fields', 'field', 'data-field');
          chipGroup('routes', 'route', 'data-route');
        })();
      ` }} />
    </>
  );
}

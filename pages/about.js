// How the platform decides, where its rules come from, and what happens to a
// student's answers.
//
// This page exists because the thing that makes Skyline different from a course
// directory is not the questionnaire. It is that every entry rule carries a
// label saying how well established it is, and that the platform refuses to
// answer where it does not know. That claim is only worth anything if a student,
// a teacher or a reviewer can read the labels for themselves.
import Head from 'next/head';
import Image from 'next/image';
import { CAREERS } from '../lib/careers';
import { PATHWAYS } from '../lib/pathways';

const COUNTS = PATHWAYS.reduce((out, route) => {
  out[route.status] = (out[route.status] || 0) + 1;
  return out;
}, {});

const TIERS = [
  {
    key: 'verified',
    label: 'Read from an official notice',
    count: COUNTS.verified || 0,
    body: 'Somebody at Skyline opened the ministry or school notice and read the rule out of it. The route shows which session the notice describes and links to the document.',
  },
  {
    key: 'reported',
    label: 'Reported',
    count: COUNTS.reported || 0,
    body: 'The rule comes from a Cameroonian information site rather than from the official text. It is usually right and it is not good enough to act on alone, so the page says so and tells you to check the communique.',
  },
  {
    key: 'general',
    label: 'General rule',
    count: COUNTS.general || 0,
    body: 'The ordinary rule for that kind of route rather than one school\u2019s notice: what a state university faculty asks for, what a vocational centre asks for, what an apprenticeship asks for. True as a floor. A particular school may add conditions.',
  },
  {
    key: 'unverified',
    label: 'Not recorded yet',
    count: COUNTS.unverified || 0,
    body: 'Skyline has not yet found the text. The platform refuses to judge these routes rather than guessing at them, and says plainly that it cannot. A guess here would send a student to a bank to pay a fee for a file that will be rejected.',
  },
];

export default function About() {
  return (
    <>
      <Head>
        <title>How this works — Skyline Academy</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="How Skyline decides what is open to a student, where its entry rules come from, and what happens to the answers." />
      </Head>
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --navy:#0E7C8A; --navy-mid:#14A3B3; --amber:#F7941E; --cream:#F8F6F1;
          --gray-light:#E8E6E1; --gray-mid:#C2BFB8; --gray-text:#7A776F; --white:#fff;
          --green:#1A7F5A; --green-light:#E3F5ED; --red:#C0392B;
          --radius:12px; --radius-sm:8px; --shadow:0 2px 16px rgba(11,31,58,.10);
        }
        * { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; background:var(--cream); color:var(--navy); line-height:1.65; }
        .site-header { background:var(--white); padding:10px 20px; display:flex; align-items:center; gap:12px; border-bottom:1px solid var(--gray-light); }
        .logo-img { border-radius:6px; object-fit:contain; }
        .brand { font-size:16px; font-weight:700; }
        .brand span { color:var(--amber); }
        .nav-links { margin-left:auto; display:flex; gap:16px; flex-wrap:wrap; }
        .nav-links a { color:var(--gray-text); text-decoration:none; font-size:14px; font-weight:500; }
        .nav-links a.active { color:var(--navy); font-weight:700; }
        .wrap { max-width:720px; margin:0 auto; padding:28px 18px 72px; }
        h1 { font-size:28px; line-height:1.2; margin-bottom:12px; }
        h2 { font-size:19px; margin:34px 0 10px; line-height:1.3; }
        h3 { font-size:15px; margin:18px 0 6px; }
        p { font-size:15px; color:#4A4740; margin-bottom:12px; }
        p.lede { font-size:16px; color:var(--gray-text); }
        ul { margin:0 0 14px 18px; }
        li { font-size:15px; color:#4A4740; margin-bottom:7px; }
        strong { color:var(--navy); }
        a { color:var(--navy); }
        .tier { background:white; border:1px solid var(--gray-light); border-left:3px solid var(--navy); border-radius:var(--radius-sm); padding:14px 16px; margin-bottom:10px; }
        .tier.t-verified { border-left-color:var(--green); }
        .tier.t-reported { border-left-color:var(--amber); }
        .tier.t-general { border-left-color:var(--navy-mid); }
        .tier.t-unverified { border-left-color:var(--gray-mid); }
        .tier-top { display:flex; align-items:baseline; justify-content:space-between; gap:10px; margin-bottom:5px; }
        .tier-name { font-size:15px; font-weight:700; }
        .tier-count { font-size:12px; color:var(--gray-text); white-space:nowrap; }
        .tier p { font-size:14px; margin:0; }
        .box { background:white; border:1px solid var(--gray-light); border-radius:var(--radius); padding:18px 20px; margin:16px 0; box-shadow:var(--shadow); }
        .box.warn { background:#FFF7E6; border-color:rgba(245,166,35,.35); }
        .box h3 { margin-top:0; }
        .stat-row { display:flex; gap:18px; flex-wrap:wrap; margin:14px 0 18px; }
        .stat .n { font-size:24px; font-weight:700; color:var(--navy); line-height:1.1; }
        .stat .l { font-size:12px; color:var(--gray-text); text-transform:uppercase; letter-spacing:.05em; }
        .foot { font-size:13px; color:var(--gray-text); margin-top:30px; padding-top:16px; border-top:1px solid var(--gray-light); }
        @media (max-width:520px) { h1 { font-size:23px; } .wrap { padding:20px 14px 56px; } }
      ` }} />

      <header className="site-header">
        <Image src="/skyline-logo.jpeg" alt="Skyline Academy" width={40} height={40} className="logo-img" priority />
        <div className="brand">Skyline <span>Academy</span></div>
        <nav className="nav-links">
          <a href="/">Career Match</a>
          <a href="/careers">All careers</a>
          <a href="/concours">Concours Guide</a>
          <a href="/about" className="active">How it works</a>
        </nav>
      </header>

      <div className="wrap">
        <h1>How this works</h1>
        <p className="lede">
          Skyline Academy has run career clubs in schools in the South West Region since 2022. This platform is the same
          work in a form that reaches further. It does two things: it asks what kind of work you enjoy, and it checks
          what you have actually passed against the published requirements of the routes open in Cameroon.
        </p>

        <div className="stat-row">
          <div className="stat"><div className="n">{CAREERS.length}</div><div className="l">Careers</div></div>
          <div className="stat"><div className="n">{PATHWAYS.length}</div><div className="l">Entry routes</div></div>
          <div className="stat"><div className="n">36</div><div className="l">Questions</div></div>
          <div className="stat"><div className="n">0</div><div className="l">Answers stored</div></div>
        </div>

        <h2>The rules decide. The AI only explains.</h2>
        <p>
          Eligibility and interest fit are worked out on our server from stored rules, in a few milliseconds, and shown
          to you before anything is asked of an AI model. Skylar, our assistant, is then asked to write the explanation
          beside each career in plain language.
        </p>
        <p>
          <strong>Skylar is not allowed to produce a number, a date, a fee, a number of places, an age limit or a
          probability.</strong> Every figure you see came from our own records, not from a model. A model cannot mistype
          a figure it was never asked to write. This is the opposite of how most AI career tools work, and it is
          deliberate: a student who travels to a bank and pays a fee on the strength of an invented deadline has been
          failed by the tool, not served by it.
        </p>
        <p>
          The answer about a route is one of four things, never a yes or no: <strong>you qualify</strong>,
          <strong> open once your result is out</strong>, <strong>open to you later</strong>, naming the certificate that
          opens it, or <strong>closed by a named rule</strong>, quoting the line that closes it and what would reopen it.
        </p>

        <h2>Where the rules come from, and how sure we are</h2>
        <p>
          Entry rules in Cameroon are reissued every session, school by school, and they are decided at the document
          stage, months before anybody writes a paper. The rule that stops the most candidates is not difficulty. It is
          a line in a communique that nobody read to them. So every route on this platform carries one of four labels,
          and you can see the label on the route itself.
        </p>
        {TIERS.map(tier => (
          <div className={'tier t-' + tier.key} key={tier.key}>
            <div className="tier-top">
              <span className="tier-name">{tier.label}</span>
              <span className="tier-count">{tier.count} of {PATHWAYS.length} routes</span>
            </div>
            <p>{tier.body}</p>
          </div>
        ))}
        <div className="box warn">
          <h3>Whatever the label says, check the current notice.</h3>
          <p>
            Every rule here describes the session we read it from. The texts for the 2027 session were not published when
            this page was written. Confirm on the communique for your own session before you pay a fee or travel to a
            centre, and tell us if you find a rule here that is out of date.
          </p>
        </div>

        <h2>What the questionnaire is, and what it is not</h2>
        <p>
          Thirty interest questions and six about confidence. They ask about activities rather than job titles, because a
          student who has never met an agronomist cannot say whether they want to be one, but can say whether they would
          enjoy working out why a crop failed.
        </p>
        <p>
          <strong>It is an exploratory checklist, not a validated test.</strong> The interest model behind it has been
          tested on South African samples and holds up there. No published study has tested this kind of measure on a
          Cameroonian sample, including ours. We intend to run one, and we will publish what it shows whatever it shows.
        </p>
        <p>
          That is why you will never see a score out of a hundred or a match percentage on this platform. You see three
          bands, strong, possible and weak, and a note saying that about three in four students get the same leading
          result if they take it again a month later. Read your result as something to discuss with a teacher, a
          counsellor or your parents. It is not a verdict on who you are.
        </p>

        <h2 id="privacy">What happens to your answers</h2>
        <div className="box">
          <h3>Nothing is stored. There is no account.</h3>
          <p>
            Your answers, your subjects, your year of birth and anything you type about the work you have in mind are
            sent to our server, used to work out your result, and are not written to any database. Close the page and
            nothing of yours remains. There is nothing for us to lose, sell or hand over, because we do not keep it.
          </p>
        </div>
        <h3>What leaves your device</h3>
        <ul>
          <li>Your answers to the 36 questions, your subjects and the sitting each one came from, your year of birth and your examination year. These are used to compute your result and are then discarded.</li>
          <li>The sentence you may write about work you already have in mind, which is passed to Skylar so the explanation can answer it.</li>
          <li>A count that a visit happened and that an assessment was finished, with which career and field came top and which examination system you sit. It carries a random number that exists only while your browser tab is open and points to nobody.</li>
        </ul>
        <h3>Where it goes</h3>
        <p>
          The explanations are written by an AI model through Anthropic&apos;s interface, and the platform itself is
          hosted, both of them on servers outside Cameroon. Under <strong>Law No. 2024/017 of 23 December 2024 on the
          protection of personal data</strong>, sending personal data abroad is a transfer under Article 32 and requires
          prior authorisation, as does processing under Article 19.
        </p>
        <h3>Where that law stands, honestly</h3>
        <p>
          The eighteen month transition under Article 73 ended on 23 June 2026, so the law applies to us in full. The
          Authority that Articles 19 and 32 require an authorisation from has not, so far as we can establish, been
          created yet by decree. Nobody can currently obtain the authorisation the law requires. We have taken the only
          honest position available: keep a record of what we process, process as little as possible, store none of it,
          and have the authorisation file ready to lodge on the day it can be lodged.
        </p>
        <h3>If you are under 18</h3>
        <p>
          Article 9(3) of the same law says a minor&apos;s consent must be accompanied by the consent of a parent or
          guardian. Because we store nothing, there is no record of yours for anyone to consent to keeping. Show this
          page to a parent, a guardian or a teacher before you use the platform. If we ever add the ability to save a
          result, it will be switched off by default and will require that consent in writing, and we will say so here
          before it ships.
        </p>
        <h3>What we will never do</h3>
        <ul>
          <li>Ask for your name, your telephone number, your school or your examination number.</li>
          <li>Sell or share anything about you with a school, an institute or an advertiser.</li>
          <li>Take a fee from a school or an institute to rank it higher in your results. Nothing on this platform is a paid placement.</li>
        </ul>

        <h2>What this platform cannot do yet</h2>
        <ul>
          <li><strong>It is in English only.</strong> Roughly half of the students it is built for sit the Baccalaureat and work in French. That is the largest single gap and we know it.</li>
          <li><strong>Our rules are thin outside the main routes.</strong> Of {PATHWAYS.length} routes, {COUNTS.verified || 0} are read from an official notice. The rest are reported or general, and the pages say which.</li>
          <li><strong>No selection ratio exists for any concours in Cameroon.</strong> Nobody publishes how many candidates sit against how many places, so we do not show a chance of success. Anyone who shows you one invented it.</li>
          <li><strong>No salary figure exists for any named profession here.</strong> The national survey measures earnings by sector, so that is what we show, with the year and the source on it.</li>
          <li><strong>Information is not the whole problem.</strong> Studies of this kind of intervention find real but modest effects, and none at all for the poorest households, because knowing the route does not pay for it. We are a guidance tool, not a scholarship.</li>
        </ul>

        <h2>Telling us we are wrong</h2>
        <p>
          If you find a rule on this platform that does not match the notice for your session, tell us and we will
          correct it and change its label. That is the whole point of labelling them. Write to Skyline Academy, Molyko,
          Buea, through the career club in your school or through the contact on our main page.
        </p>

        <p className="foot">
          Skyline Academy, Molyko, Buea, South West Region, Cameroon. Career clubs since 2022. This platform is free to
          students and always will be.
        </p>
      </div>
    </>
  );
}

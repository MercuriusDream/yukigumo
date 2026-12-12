import { useEffect, useRef, useState } from 'react';
import {
  ABOUT, AUTHOR, CONTACT, CREDIT, EMAIL, EXAMPLE, HOME, HOW, JOIN, MARK, QUESTIONS, RECORDS,
  RECORDS_TITLE, RELEASE, SECTIONS, STATEMENT, SUMMARY, WORK,
} from './content.js';
import { READING, TITLE } from './pixel-text.js';
import { startSnow } from './snow.js';
import { leaveTo } from './veil.js';

// Japanese set in dots: each path unit is one dot of a 16-dot face.
function Dots({ glyphs, className, label }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${glyphs.width} ${glyphs.height}`}
      style={{ '--w': glyphs.width, '--h': glyphs.height }}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      lang={label ? 'ja' : undefined}
    >
      <path d={glyphs.d} />
    </svg>
  );
}

// The words of content.js, with each word between asterisks set as stressed.
function stressed(text) {
  return text.split(/\*(.+?)\*/).map((part, index) => (index % 2 ? <em key={index}>{part}</em> : part));
}

// The falling snow. It is drawn behind everything and takes no input.
function Snow() {
  const canvas = useRef(null);
  useEffect(() => startSnow(canvas.current), []);
  return <canvas ref={canvas} className="snow" aria-hidden="true" />;
}

// The home page's arrow, as on its project rows.
function Arrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 12 12 4M5 4h7v7" />
    </svg>
  );
}

const SHEET = 'M5.5 5.5L13.5 5.5L13.5 13.5L5.5 13.5L5.5 5.5';
const CHECK = 'M3.5 8.5L3.5 8.5L6.5 11.5L12.5 4.5L12.5 4.5';

async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, and pages not served over HTTPS.
    const active = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;opacity:0';
    document.body.append(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {}
    field.remove();
    active?.focus?.({ preventScroll: true });
    return copied;
  }
}

// The credit, as a thing to take. Pressing the row copies it.
function CopyRow({ text }) {
  const [state, setState] = useState('idle');
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    const copied = await writeClipboard(text);
    clearTimeout(timer.current);
    setState(copied ? 'copied' : 'failed');
    if (copied) timer.current = setTimeout(() => setState('idle'), 2000);
  }

  return (
    <>
      <button type="button" className="row" data-state={state} aria-label={`Copy ${text}`} onClick={copy}>
        <span className="row-name">{text}</span>
        <svg className="copy-glyph" viewBox="0 0 16 16" aria-hidden="true">
          <path className="copy-back" d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
          <path className="copy-front" d={state === 'copied' ? CHECK : SHEET} />
        </svg>
      </button>
      <p className={state === 'failed' ? 'copy-status' : 'copy-status visually-hidden'} role="status">
        {state === 'copied' && 'Copied'}
        {state === 'failed' && 'Copy failed. Type it instead.'}
      </p>
    </>
  );
}

// A plain press on the way home fades this page onto the home page's plane first.
function goHome(event) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  leaveTo(HOME);
}

function Records() {
  return (
    <ul className="rows cve-list" data-shelter>
      {RECORDS.map(({ id, url }) => (
        <li key={id}>
          <a className="row" href={url} target="_blank" rel="noopener noreferrer">
            <span className="row-name">{id}</span>
            <Arrow />
          </a>
        </li>
      ))}
      <li className="row row-static">
        <span className="row-name">More to come...</span>
      </li>
    </ul>
  );
}

function CreditPreview() {
  const [name, setName] = useState('');
  const credit = `${name.trim()} ${CREDIT}`;
  return (
    <div className="preview">
      <div className="preview-input">
        <label htmlFor="name">{JOIN.label}</label>
        <input
          id="name"
          type="text"
          autoComplete="off"
          spellCheck={false}
          dir="auto"
          placeholder={AUTHOR}
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-describedby="preview-note"
        />
        <p id="preview-note">{JOIN.note}</p>
      </div>
      {name.trim() ? (
        <CopyRow text={credit} key={credit} />
      ) : (
        <p className="row example"><span>{JOIN.example} · {EXAMPLE}</span></p>
      )}
    </div>
  );
}

function ProjectNotes() {
  return (
    <div className="notes">
      <nav aria-label="About the project" className="contents">
        <Dots glyphs={TITLE} className="dots title-kanji" />
        {Object.entries(SECTIONS).map(([id, { title }]) => (
          <a className="chip" href={`#${id}`} key={id}>{title}</a>
        ))}
      </nav>
      <div className="chapters">
        <section aria-labelledby="about">
          <h2 id="about">{ABOUT.title}</h2>
          <p>{ABOUT.introduction}</p>
          <figure>
            <blockquote cite={RELEASE.url}>{RELEASE.credit}</blockquote>
            <figcaption>
              <a href={RELEASE.url}>{RELEASE.label}</a>
            </figcaption>
          </figure>
          {ABOUT.paragraphs.map((paragraph) => <p key={paragraph}>{stressed(paragraph)}</p>)}
        </section>

        <section aria-labelledby="credit">
          <h2 id="credit">{JOIN.title}</h2>
          <p>{JOIN.paragraphs[0]}</p>
          <CreditPreview />
          <p>{JOIN.paragraphs[1]}</p>
        </section>

        <section aria-labelledby="records">
          <h2 id="records">{WORK.title}</h2>
          <p>{WORK.intro}</p>
          <ul className="record-links">
            {RECORDS.map(({ id, url, note }) => (
              <li key={id}>
                <a href={url}>{id}</a>
                <p>{note}</p>
              </li>
            ))}
          </ul>
          <p>{WORK.closing}</p>
        </section>

        <section aria-labelledby="questions">
          <h2 id="questions">{QUESTIONS.title}</h2>
          <div className="questions">
            {QUESTIONS.items.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
          <p>{CONTACT} <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        </section>
        <a href="#top" className="chip jump back">Back to the top<Down /></a>
      </div>
    </div>
  );
}

function Down() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 2v11M3 8l5 5 5-5" />
    </svg>
  );
}

function Landscape() {
  const [user, host] = EMAIL.split('@');

  return (
    <div id="top" className="app">
      <Snow />

      <div className="stage">
        <header className="top">
          <a className="chip icon" href={HOME} aria-label="Back to home" onClick={goHome} data-shelter>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13 8H3M7 4 3 8l4 4" />
            </svg>
          </a>
          <a href="#about" className="chip jump" data-shelter>About the project<Down /></a>
        </header>

        <div className="column" id="main">
          <h1>
            <span className="title-mark" data-shelter>
              <Dots glyphs={READING} className="dots title-reading" />
              <Dots glyphs={TITLE} className="dots title-kanji" label={TITLE.text} />
            </span>
            <span className="title-name" data-shelter>{MARK}</span>
          </h1>
          <p className="summary" data-shelter>{SUMMARY}</p>

          <div className="statement">
            {STATEMENT.map((paragraph) => (
              <p key={paragraph} data-shelter>{stressed(paragraph)}</p>
            ))}
          </div>

          <div className="join">
            <p data-shelter>{stressed(HOW)}</p>
            <ul className="rows" data-shelter>
              <li>
                <CopyRow text={CREDIT} />
              </li>
              <li>
                <a className="row" href={`mailto:${EMAIL}`}>
                  <span className="row-text">
                    <span className="row-name">Inquiries</span>{' '}
                    <span className="row-detail">
                      {user}@<wbr />{host}
                    </span>
                  </span>
                  <Arrow />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <aside className="cves" aria-labelledby="public-records">
          <h2 id="public-records" data-shelter>{RECORDS_TITLE}</h2>
          <Records />
        </aside>
      </div>

      <div className="ground">
        <div className="scene" aria-hidden="true" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main>
        <Landscape />
        <ProjectNotes />
      </main>
      <footer className="site-footer">
        <span className="chip handle">@mercuriusdream</span>
        <a className="chip icp" href="https://icp.gov.moe/?keyword=20260535" target="_blank" rel="noopener noreferrer">
          <span lang="zh-CN">萌ICP备20260535号</span>
        </a>
        <a className="chip egg" href="https://mizukiakiyama.com" target="_blank" rel="noopener noreferrer" aria-label="Smirnova Oyama is cute">
          <span className="emoji">🍥</span>
        </a>
      </footer>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { CREDIT, CVES, EMAIL, HOME, HOW, MARK, STATEMENT } from './content.js';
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

export default function App() {
  const [user, host] = EMAIL.split('@');

  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>

      <Snow />

      <div className="stage">
        <header className="top">
          <a className="chip icon" href={HOME} aria-label="Back to home" onClick={goHome} data-shelter>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13 8H3M7 4 3 8l4 4" />
            </svg>
          </a>
        </header>

        <main className="column" id="main">
          <h1>
            <span className="title-mark" data-shelter>
              <Dots glyphs={READING} className="dots title-reading" />
              <Dots glyphs={TITLE} className="dots title-kanji" label={TITLE.text} />
            </span>
            <span className="title-name" data-shelter>{MARK}</span>
          </h1>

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
        </main>

        <aside className="cves" aria-label="CVEs">
          <ul className="rows cve-list" data-shelter>
            {CVES.map(({ id, url }) => (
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
        </aside>
      </div>

      {/* The picture, and the footer standing on its snow: the same footer as the home page. */}
      <div className="ground">
        <div className="scene" aria-hidden="true" />
        <footer className="site-footer" data-shelter>
          <span className="chip handle">@mercuriusdream</span>
          <a className="chip icp" href="https://icp.gov.moe/?keyword=20260535" target="_blank" rel="noopener noreferrer">
            <span lang="zh-CN">萌ICP备20260535号</span>
          </a>
          <a className="chip egg" href="https://mizukiakiyama.com" target="_blank" rel="noopener noreferrer" aria-label="Smirnova Oyama is cute">
            <span className="emoji">🍥</span>
          </a>
        </footer>
      </div>
    </div>
  );
}

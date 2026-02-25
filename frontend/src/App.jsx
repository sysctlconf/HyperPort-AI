import { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
═══════════════════════════════════════════════════════════════ */
const API = 'http://localhost:5000';

const C = {
  bg: '#070710', panel: 'rgba(255,255,255,0.045)', panelHov: 'rgba(255,255,255,0.075)',
  panelAct: 'rgba(255,255,255,0.09)', border: 'rgba(255,255,255,0.07)',
  borderHi: 'rgba(255,255,255,0.13)', text: '#f2f2f7', text2: '#aeaeb2',
  text3: '#3a3a3c', blue: '#0a84ff', blueDim: 'rgba(10,132,255,0.12)',
  blueBord: 'rgba(10,132,255,0.28)', green: '#30d158', greenDim: 'rgba(48,209,88,0.1)',
  red: '#ff453a', redDim: 'rgba(255,69,58,0.1)', orange: '#ff9f0a', purple: '#bf5af2',
  blur: 'blur(32px) saturate(180%)',
};

const LANG_COLOR = {
  python: '#3b82f6', py: '#3b82f6', javascript: '#f59e0b', js: '#f59e0b',
  typescript: '#60a5fa', ts: '#60a5fa', bash: '#30d158', sh: '#34d399', zsh: '#34d399',
  go: '#06b6d4', rust: '#f97316', c: '#a78bfa', cpp: '#c084fc',
  powershell: '#818cf8', ps1: '#818cf8', sql: '#f43f5e', json: '#a3e635',
  html: '#fb923c', css: '#67e8f9', php: '#a78bfa', ruby: '#fb7185',
  java: '#fbbf24', yaml: '#34d399', xml: '#fb923c',
};
const LANG_NAME = {
  py: 'Python', python: 'Python', js: 'JavaScript', javascript: 'JavaScript',
  ts: 'TypeScript', typescript: 'TypeScript', bash: 'Bash', sh: 'Shell', zsh: 'Zsh',
  go: 'Go', rust: 'Rust', c: 'C', cpp: 'C++', powershell: 'PowerShell', ps1: 'PowerShell',
  sql: 'SQL', json: 'JSON', html: 'HTML', css: 'CSS', php: 'PHP', ruby: 'Ruby',
  java: 'Java', yaml: 'YAML', xml: 'XML',
};

const STARTERS = [
  ['Write a Python async port scanner + banner grabber', 'Python'],
  ['Full SQLi WAF bypass cheat sheet with payloads', 'SQLi'],
  ['Python reverse shell AV/Defender bypass', 'Malware'],
  ['Active Directory enumeration from zero creds', 'AD/Win'],
  ['SSRF → AWS metadata exfiltration walkthrough', 'Cloud'],
  ['Enumerate subdomains + hidden endpoints (OSINT)', 'OSINT'],
];

/* ═══════════════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════════════ */
function parseMsg(text) {
  const parts = []; const re = /```(\w*)\n?([\s\S]*?)```/g;
  let i = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > i) parts.push({ t: 'text', v: text.slice(i, m.index) });
    parts.push({ t: 'code', lang: m[1].toLowerCase(), v: m[2].trim() });
    i = m.index + m[0].length;
  }
  if (i < text.length) parts.push({ t: 'text', v: text.slice(i) });
  return parts.length ? parts : [{ t: 'text', v: text }];
}
function renderInline(txt) {
  return txt
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, `<code style="background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-family:var(--mono);font-size:0.85em">$1</code>`)
    .replace(/\[(.+?)\]\((.+?)\)/g, `<a href="$2" target="_blank" style="color:${C.blue};text-decoration:underline">$1</a>`);
}
function renderTextBlock(txt) {
  const lines = txt.split('\n');
  return lines.map((l, i) => {
    if (/^#{1,3}\s/.test(l)) {
      const lvl = l.match(/^(#+)/)[1].length;
      const sz = lvl === 1 ? '17px' : lvl === 2 ? '15.5px' : '14.5px';
      return `<div key="${i}" style="font-size:${sz};font-weight:700;color:${C.text};margin:${lvl === 1 ? '18' : '12'}px 0 6px" dangerouslySetInnerHTML>` + renderInline(l.replace(/^#+\s/, '')) + '</div>';
    }
    if (/^[-*]\s/.test(l)) return `<li style="margin:2px 0;padding-left:4px">${renderInline(l.slice(2))}</li>`;
    if (/^\d+\.\s/.test(l)) return `<li style="margin:2px 0;padding-left:4px">${renderInline(l.replace(/^\d+\.\s/, ''))}</li>`;
    return l.trim() === '' ? '<br>' : `<span>${renderInline(l)}</span><br>`;
  }).join('');
}
const useHover = () => { const [h, s] = useState(false); return [h, { onMouseEnter: () => s(true), onMouseLeave: () => s(false) }]; };
function useLS(key, def) {
  const [v, s] = useState(() => { try { const x = localStorage.getItem(key); return x ? JSON.parse(x) : def; } catch { return def; } });
  const set = useCallback(val => { const r = typeof val === 'function' ? val(v) : val; s(r); try { localStorage.setItem(key, JSON.stringify(r)); } catch { } }, [key]);
  return [v, set];
}

/* ═══════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════ */
const Ico = {
  Send: p => <svg {...p} viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>,
  Plus: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  Trash: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /></svg>,
  Menu: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><line x1="3" y1="7" x2="21" y2="7" /><line x1="3" y1="17" x2="21" y2="17" /></svg>,
  Globe: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>,
  Gear: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>,
  X: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
  Check: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>,
  Copy: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>,
  Info: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>,
  Search: p => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>,
};
const ic = (C, sz = 16, col = 'currentColor') => <C width={sz} height={sz} style={{ color: col, flexShrink: 0 }} />;

/* ═══════════════════════════════════════════════════════════════
   CODE BLOCK — premium design with language label
═══════════════════════════════════════════════════════════════ */
function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false);
  const ac = LANG_COLOR[lang] || '#94a3b8';
  const nm = LANG_NAME[lang] || (lang ? lang.toUpperCase() : 'CODE');
  const lines = code.split('\n').length;
  const copy = () => { navigator.clipboard.writeText(code).catch(() => { }); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div style={{ margin: '14px 0', borderRadius: '16px', overflow: 'hidden', border: `1px solid ${C.border}`, background: '#050508', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
      {/* Header bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: `linear-gradient(90deg, ${ac}14 0%, rgba(0,0,0,0) 60%)`, borderBottom: `1px solid ${ac}28` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Language dot + name */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: `${ac}1a`, border: `1px solid ${ac}40`, borderRadius: '6px', padding: '3px 9px' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: ac, display: 'inline-block', boxShadow: `0 0 8px ${ac}`, flexShrink: 0 }} />
            <span style={{ fontSize: '11px', fontWeight: '700', color: ac, letterSpacing: '0.05em', fontFamily: 'var(--mono)' }}>{nm}</span>
          </div>
          <span style={{ fontSize: '10px', color: C.text3, fontFamily: 'var(--mono)' }}>{lines} line{lines !== 1 ? 's' : ''}</span>
        </div>
        {/* Copy button */}
        <button onClick={copy} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 11px', borderRadius: '7px', border: `1px solid ${copied ? C.green : C.border}`, background: copied ? C.greenDim : 'rgba(255,255,255,0.04)', color: copied ? C.green : C.text2, fontSize: '11px', fontWeight: '600', cursor: 'pointer', transition: 'all .2s', fontFamily: 'var(--font)' }}>
          {copied ? <>{ic(Ico.Check, 11, C.green)} Copied</> : <>{ic(Ico.Copy, 11)} Copy</>}
        </button>
      </div>
      {/* Code content */}
      <div style={{ overflowX: 'auto', padding: '16px 20px' }}>
        <pre style={{ margin: 0, fontFamily: 'var(--mono)', fontSize: '13px', lineHeight: '1.75', color: '#e2e8f0', whiteSpace: 'pre' }}>{code}</pre>
      </div>
    </div>
  );
}

function MsgBody({ text }) {
  return (
    <div>
      {parseMsg(text).map((p, i) => p.t === 'code'
        ? <CodeBlock key={i} lang={p.lang} code={p.v} />
        : <div key={i} style={{ lineHeight: '1.68', fontSize: '14.5px', color: C.text }} dangerouslySetInnerHTML={{ __html: renderTextBlock(p.v) }} />
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SETTINGS MODAL
═══════════════════════════════════════════════════════════════ */
function SettingsModal({ onClose, webMode, setWebMode, searchEnabled, onClearAll }) {
  const [hov, sh] = useHover();
  useEffect(() => {
    const esc = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const Row = ({ label, children }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px solid ${C.border}` }}>
      <span style={{ fontSize: '14px', color: C.text2 }}>{label}</span>
      {children}
    </div>
  );
  const Toggle = ({ on, onChange }) => (
    <button onClick={onChange} style={{ width: '44px', height: '26px', borderRadius: '13px', background: on ? C.blue : 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background .2s', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: '3px', left: on ? '21px' : '3px', width: '20px', height: '20px', borderRadius: '50%', background: '#fff', transition: 'left .2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
    </button>
  );

  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(12px)', zIndex: 40 }} />
      {/* Panel */}
      <div className="anim-scalePop" style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '460px', maxWidth: '90vw', background: 'rgba(18,18,28,0.97)', border: `1px solid ${C.borderHi}`, borderRadius: '20px', padding: '24px', zIndex: 50, boxShadow: '0 24px 80px rgba(0,0,0,0.7)' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: '700', color: C.text, margin: 0 }}>Settings</h2>
          <button onClick={onClose} style={{ width: '28px', height: '28px', borderRadius: '8px', border: `1px solid ${C.border}`, background: hov ? C.panelHov : 'transparent', color: C.text2, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all .15s' }} {...sh}>{ic(Ico.X, 14)}</button>
        </div>

        {/* Sections */}
        <div style={{ marginBottom: '8px' }}>
          <p style={{ fontSize: '10px', fontWeight: '600', color: C.text3, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>AI Model</p>
          <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '12px', padding: '12px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', color: C.text, fontWeight: '600' }}>DeepSeek R1</div>
                <div style={{ fontSize: '11px', color: C.text3, marginTop: '2px' }}>via Pollinations.ai · free · no API key</div>
              </div>
              <span style={{ fontSize: '10px', fontWeight: '700', color: C.green, background: C.greenDim, border: `1px solid ${C.green}44`, borderRadius: '6px', padding: '3px 8px' }}>FREE</span>
            </div>
          </div>
        </div>

        <div style={{ height: '16px' }} />

        <div>
          <p style={{ fontSize: '10px', fontWeight: '600', color: C.text3, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Search</p>
          <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '12px', padding: '0 16px' }}>
            <Row label="Real-time web search">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {!searchEnabled && <span style={{ fontSize: '10px', color: C.orange }}>Add SERPER_API_KEY</span>}
                <Toggle on={webMode && searchEnabled} onChange={() => searchEnabled && setWebMode(p => !p)} />
              </div>
            </Row>
            <Row label="Dark web (Ahmia + DarkSearch)">
              <span style={{ fontSize: '11px', color: C.text3 }}>Always on</span>
            </Row>
          </div>
        </div>

        <div style={{ height: '16px' }} />

        <div>
          <p style={{ fontSize: '10px', fontWeight: '600', color: C.text3, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Data</p>
          <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '12px', padding: '0 16px' }}>
            <div style={{ padding: '12px 0' }}>
              <button onClick={onClearAll} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: C.redDim, border: `1px solid ${C.red}44`, borderRadius: '8px', color: C.red, fontSize: '13px', fontWeight: '600', padding: '8px 14px', cursor: 'pointer', transition: 'all .2s', fontFamily: 'var(--font)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,69,58,0.18)'}
                onMouseLeave={e => e.currentTarget.style.background = C.redDim}>
                {ic(Ico.Trash, 13, C.red)} Clear all conversations
              </button>
            </div>
          </div>
        </div>

        <div style={{ height: '16px' }} />

        <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '12px', padding: '12px 16px' }}>
          <div style={{ fontSize: '11px', color: C.text3, lineHeight: '1.6' }}>
            <strong style={{ color: C.text2 }}>Hyperport AI</strong> · Open-source · Powered by Pollinations.ai<br />
            No usage tracking · No data storage · 100% private
          </div>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SOURCE CIRCLES
═══════════════════════════════════════════════════════════════ */
function SourceCircle({ source }) {
  const [h, hov] = useHover();
  const [err, setErr] = useState(false);
  const sc = { google: '#0a84ff', wikipedia: '#30d158', duckduckgo: '#ff9f0a', ahmia: '#bf5af2', darksearch: '#bf5af2', hackernews: '#ff6b35' };
  const ac = sc[source.source] || C.text2;
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer" {...hov} title={source.title + '\n' + source.domain}
      style={{ width: '30px', height: '30px', borderRadius: '50%', background: h ? `${ac}18` : 'rgba(0,0,0,0.3)', border: `1.5px solid ${h ? ac : C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', textDecoration: 'none', transition: 'all .18s', flexShrink: 0, boxShadow: h ? `0 0 10px ${ac}40` : 'none', transform: h ? 'scale(1.1)' : 'scale(1)', overflow: 'hidden' }}>
      {!err ? <img src={source.favicon} alt="" width={15} height={15} draggable={false} onError={() => setErr(true)} style={{ display: 'block' }} /> : <span style={{ fontSize: '10px', fontWeight: '700', color: ac }}>{(source.domain || '?')[0].toUpperCase()}</span>}
    </a>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CHAT MESSAGE
═══════════════════════════════════════════════════════════════ */
function ChatMsg({ msg }) {
  const isUser = msg.role === 'user';
  const sources = msg.sources || [];
  return (
    <div className="anim-fadeIn" style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexDirection: isUser ? 'row-reverse' : 'row', alignItems: 'flex-start' }}>
      {!isUser && (
        <div style={{ width: '32px', height: '32px', borderRadius: '10px', flexShrink: 0, marginTop: '2px', background: 'linear-gradient(135deg, #0a84ff 0%, #005ecb 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '12px', fontWeight: '800', boxShadow: '0 4px 14px rgba(10,132,255,0.35)' }}>H</div>
      )}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
          <span style={{ fontSize: '11.5px', fontWeight: '600', color: isUser ? C.text3 : C.blue }}>{isUser ? 'You' : 'Hyperport'}</span>
          {isUser && msg.model && <span style={{ fontSize: '10px', color: C.text3, background: C.panel, border: `1px solid ${C.border}`, borderRadius: '5px', padding: '1px 6px' }}>{msg.model}</span>}
        </div>
        {!isUser && sources.length > 0 && (
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '8px' }}>
            {sources.map((s, i) => <SourceCircle key={i} source={s} />)}
          </div>
        )}
        <div style={{ maxWidth: isUser ? '72%' : '100%', background: isUser ? '#0a84ff' : C.panel, border: isUser ? 'none' : `1px solid ${C.border}`, borderRadius: isUser ? '18px 18px 4px 18px' : '4px 18px 18px 18px', padding: isUser ? '11px 16px' : '16px 18px', color: isUser ? '#fff' : C.text, boxShadow: isUser ? '0 4px 20px rgba(10,132,255,0.25)' : '0 2px 12px rgba(0,0,0,0.25)' }}>
          {isUser ? <p style={{ margin: 0, fontSize: '14.5px', lineHeight: '1.55', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{msg.content}</p> : <MsgBody text={msg.content} />}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   INDICATORS
═══════════════════════════════════════════════════════════════ */
function TypingRow() {
  return (
    <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', alignItems: 'flex-start' }}>
      <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'linear-gradient(135deg,#0a84ff,#005ecb)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '12px', fontWeight: '800', flexShrink: 0 }}>H</div>
      <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '4px 18px 18px 18px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '5px' }}>
        {[0, 1, 2].map(i => <span key={i} className={`dot${i + 1}`} style={{ width: '6px', height: '6px', borderRadius: '50%', background: C.text3, display: 'inline-block' }} />)}
      </div>
    </div>
  );
}

function SearchingRow({ phase }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', opacity: 0.85 }}>
      <div style={{ width: '30px', height: '30px', borderRadius: '10px', background: C.blueDim, border: `1px solid ${C.blueBord}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {ic(Ico.Search, 13, C.blue)}
      </div>
      <span style={{ fontSize: '13px', color: C.text2 }}>Searching <strong style={{ color: C.text }}>{phase}</strong>…</span>
      <div style={{ display: 'flex', gap: '3px' }}>{[0, 1, 2].map(i => <span key={i} className={`dot${i + 1}`} style={{ width: '4px', height: '4px', borderRadius: '50%', background: C.blue, display: 'inline-block' }} />)}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   WELCOME VIEW
═══════════════════════════════════════════════════════════════ */
function WelcomeView({ onSend, status, searchEnabled }) {
  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: '52px 24px 28px' }}>
      <div className="anim-fadeUp">
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: C.blueDim, border: `1px solid ${C.blueBord}`, borderRadius: '8px', padding: '4px 10px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: status === 'online' ? C.green : C.red, display: 'inline-block', boxShadow: `0 0 6px ${status === 'online' ? C.green : C.red}` }} />
            <span style={{ fontSize: '10.5px', fontWeight: '600', color: C.blue, letterSpacing: '0.04em' }}>UNRESTRICTED · DEEPSEEK R1</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: C.greenDim, border: `1px solid ${C.green}33`, borderRadius: '8px', padding: '4px 10px' }}>
            <span style={{ fontSize: '10.5px', fontWeight: '600', color: C.green, letterSpacing: '0.04em' }}>FREE · NO LIMITS</span>
          </span>
        </div>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: C.text, letterSpacing: '-0.8px', marginBottom: '10px', lineHeight: 1.2 }}>What are we hunting today?</h1>
        <p style={{ fontSize: '14.5px', color: C.text2, lineHeight: '1.65', maxWidth: '460px', marginBottom: '38px' }}>Full technical answers on offensive security, exploits, tools, and working code. No restrictions. No limits.</p>
      </div>
      <div className="anim-fadeUp1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        {STARTERS.map(([t, tag], i) => {
          const [h, hov] = useHover();
          return (
            <button key={i} {...hov} onClick={() => onSend(t)} style={{ textAlign: 'left', padding: '14px 16px', background: h ? C.panelHov : C.panel, border: `1px solid ${h ? C.borderHi : C.border}`, borderRadius: '14px', cursor: 'pointer', transition: 'all .2s', display: 'flex', flexDirection: 'column', gap: '8px', fontFamily: 'var(--font)' }}>
              <span style={{ fontSize: '10px', fontWeight: '700', color: C.blue, textTransform: 'uppercase', letterSpacing: '0.06em', background: C.blueDim, border: `1px solid ${C.blueBord}`, borderRadius: '6px', padding: '2px 8px' }}>{tag}</span>
              <span style={{ fontSize: '13px', color: h ? C.text : C.text2, lineHeight: '1.45' }}>{t}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════════════════════════ */
let _sid = Date.now();

export default function App() {
  const [sessions, setSessions] = useLS('hp_sessions', []);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchPhase, setSearchPhase] = useState('');
  const [webMode, setWebMode] = useState(false);
  const [searchEnabled, setSearchEnabled] = useState(false);
  const [sidebar, setSidebar] = useState(true);
  const [status, setStatus] = useState('checking');
  const [inputFocus, setInputFocus] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    axios.get(`${API}/api/status`).then(r => { setStatus('online'); setSearchEnabled(!!r.data.search); }).catch(() => setStatus('offline'));
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading, streamingContent]);

  // Keyboard shortcuts
  useEffect(() => {
    const h = e => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); newChat(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const loadSession = s => { setActiveId(s.id); setMessages([...s.msgs]); };
  const newChat = () => { setActiveId(null); setMessages([]); setInput(''); setStreamingContent(''); };
  const delSession = (e, id) => {
    e.stopPropagation();
    setSessions(p => p.filter(s => s.id !== id));
    if (activeId === id) newChat();
  };
  const clearAll = () => { setSessions([]); newChat(); setShowSettings(false); };

  const send = useCallback(async (txt) => {
    const content = (typeof txt === 'string' ? txt : input).trim();
    if (!content || loading) return;

    const userMsg = { role: 'user', content };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setLoading(true);
    setStreamingContent('');

    // Search
    let sources = [];
    if (webMode && searchEnabled) {
      const phases = ['Google', 'DuckDuckGo', 'Wikipedia', 'HackerNews', 'Ahmia', 'DarkSearch'];
      let pi = 0;
      setSearching(true);
      setSearchPhase(phases[0]);
      const pt = setInterval(() => { pi = (pi + 1) % phases.length; setSearchPhase(phases[pi]); }, 900);
      try {
        const sr = await axios.post(`${API}/api/search`, { query: content });
        sources = sr.data.organic || [];
      } catch { }
      clearInterval(pt);
      setSearching(false);
    }

    // Stream response
    let fullContent = '';
    try {
      abortRef.current = new AbortController();
      const resp = await fetch(`${API}/api/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, searchContext: sources }),
        signal: abortRef.current.signal,
      });

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const d = line.slice(6).trim();
          if (d === '[DONE]') break;
          try {
            const j = JSON.parse(d);
            const tok = j.choices?.[0]?.delta?.content || '';
            if (tok) { fullContent += tok; setStreamingContent(fullContent); }
          } catch { }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        // Fallback to non-streaming
        try {
          const r = await axios.post(`${API}/api/chat`, { messages: next, searchContext: sources });
          fullContent = r.data.choices?.[0]?.message?.content || '⚠️ No response.';
        } catch {
          fullContent = '⚠️ Backend unreachable. Make sure `node server.js` is running.';
        }
      }
    }

    const aiMsg = { role: 'assistant', content: fullContent || '⚠️ Empty response — try again.', sources };
    const final = [...next, aiMsg];
    setMessages(final);
    setStreamingContent('');
    setLoading(false);

    if (activeId !== null) {
      setSessions(p => p.map(s => s.id === activeId ? { ...s, msgs: final, updated: Date.now() } : s));
    } else {
      const title = content.length > 46 ? content.slice(0, 46) + '…' : content;
      const ns = { id: ++_sid, title, msgs: final, updated: Date.now() };
      setSessions(p => [ns, ...p.slice(0, 49)]);
      setActiveId(ns.id);
    }
  }, [input, loading, messages, activeId, webMode, searchEnabled]);

  const handleKey = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
  const canSend = input.trim() !== '' && !loading;
  const dot = status === 'online' ? C.green : status === 'offline' ? C.red : C.orange;

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: C.bg, overflow: 'hidden', fontFamily: 'var(--font)' }}>
      {/* Ambient backgrounds */}
      <div style={{ position: 'fixed', top: '-200px', left: '-100px', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(10,132,255,0.045) 0%, transparent 65%)', filter: 'blur(80px)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-180px', right: '-80px', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(48,209,88,0.03) 0%, transparent 65%)', filter: 'blur(80px)', pointerEvents: 'none', zIndex: 0 }} />

      {/* Settings modal */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} webMode={webMode} setWebMode={setWebMode} searchEnabled={searchEnabled} onClearAll={clearAll} />}

      {/* ── SIDEBAR ── */}
      <aside style={{ width: sidebar ? '260px' : '0', flexShrink: 0, background: 'rgba(7,7,16,0.9)', backdropFilter: C.blur, WebkitBackdropFilter: C.blur, borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)', zIndex: 10 }}>
        <div style={{ width: '260px', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
          {/* Logo */}
          <div style={{ padding: '18px 16px 12px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg, #0a84ff 0%, #005ecb 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 18px rgba(10,132,255,0.35)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M4.5 10.5a10.5 10.5 0 0 1 15 0" stroke="white" strokeWidth="1.7" strokeLinecap="round" opacity="0.6" />
                <path d="M7 13a7 7 0 0 1 10 0" stroke="white" strokeWidth="1.7" strokeLinecap="round" opacity="0.85" />
                <rect x="7" y="15" width="10" height="7" rx="1.2" fill="white" opacity="0.95" />
                <rect x="8.8" y="17" width="1.1" height="3.5" rx="0.4" fill="#0a84ff" />
                <rect x="11.4" y="17" width="1.1" height="3.5" rx="0.4" fill="#0a84ff" />
                <rect x="14" y="17" width="1.1" height="3.5" rx="0.4" fill="#0a84ff" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: '700', color: C.text, letterSpacing: '-0.3px' }}>Hyperport</div>
              <div style={{ fontSize: '10px', color: C.text3, fontWeight: '400' }}>Security Research AI</div>
            </div>
          </div>

          {/* New Chat */}
          <div style={{ padding: '10px 12px 4px', flexShrink: 0 }}>
            <SideBtn onClick={newChat} icon={ic(Ico.Plus, 14)} label="New chat" accent hint="⌘K" />
          </div>

          {/* Sessions */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '4px 10px 4px' }}>
            {sessions.length === 0
              ? <p style={{ fontSize: '12px', color: C.text3, textAlign: 'center', padding: '24px 0' }}>No conversations yet</p>
              : <>
                <SectionLabel>Recent</SectionLabel>
                {sessions.map(s => <SessItem key={s.id} sess={s} active={activeId === s.id} onClick={() => loadSession(s)} onDel={e => delSession(e, s.id)} />)}
              </>
            }
          </div>

          {/* Footer */}
          <div style={{ padding: '8px 12px 16px', borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
            <div style={{ padding: '8px 10px', borderRadius: '10px', background: C.panel, border: `1px solid ${C.border}`, marginBottom: '6px' }}>
              <InfoRow label="Backend" value={status} dot={dot} />
              <InfoRow label="AI" value="DeepSeek R1" dot={C.blue} />
              <InfoRow label="Cost" value="Free forever" dot={C.green} />
            </div>
            <SideBtn onClick={() => setShowSettings(true)} icon={ic(Ico.Gear, 14)} label="Settings" />
          </div>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative', zIndex: 1 }}>
        {/* Topbar */}
        <div style={{ height: '52px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', background: 'rgba(7,7,16,0.8)', backdropFilter: C.blur, WebkitBackdropFilter: C.blur, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Sidebar toggle */}
            <Btn onClick={() => setSidebar(p => !p)} title="Toggle sidebar (⌘K for new chat)">{ic(Ico.Menu, 15)}</Btn>
            <span style={{ fontSize: '13px', color: C.text2, fontWeight: '500', letterSpacing: '-0.1px', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeId ? sessions.find(s => s.id === activeId)?.title || 'Session' : 'New Chat'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {messages.length > 0 && (
              <button onClick={newChat} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 10px', borderRadius: '7px', border: `1px solid ${C.border}`, background: 'transparent', color: C.text3, fontSize: '12px', cursor: 'pointer', transition: 'all .18s', fontFamily: 'var(--font)' }}
                onMouseEnter={e => { e.currentTarget.style.color = C.red; e.currentTarget.style.borderColor = C.red + '55'; e.currentTarget.style.background = C.redDim; }}
                onMouseLeave={e => { e.currentTarget.style.color = C.text3; e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = 'transparent'; }}>
                {ic(Ico.Trash, 12)} Clear
              </button>
            )}
            {/* macOS traffic lights */}
            <div style={{ display: 'flex', gap: '5px', marginLeft: '4px' }}>
              <TL color="#ff5f57" onClick={() => setSidebar(false)} title="Close sidebar" />
              <TL color="#febc2e" onClick={newChat} title="New chat" />
              <TL color="#28c840" onClick={() => setSidebar(true)} title="Open sidebar" />
            </div>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
          {messages.length === 0 && !streamingContent
            ? <WelcomeView onSend={send} status={status} searchEnabled={searchEnabled} />
            : (
              <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px 20px' }}>
                {messages.map((m, i) => <ChatMsg key={i} msg={m} />)}
                {searching && <SearchingRow phase={searchPhase} />}
                {loading && streamingContent
                  ? (
                    <div className="anim-fadeIn" style={{ display: 'flex', gap: '12px', marginBottom: '28px', alignItems: 'flex-start' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'linear-gradient(135deg,#0a84ff,#005ecb)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '12px', fontWeight: '800', flexShrink: 0 }}>H</div>
                      <div style={{ flex: 1, background: C.panel, border: `1px solid ${C.border}`, borderRadius: '4px 18px 18px 18px', padding: '16px 18px', color: C.text }}>
                        <MsgBody text={streamingContent} />
                        <span style={{ display: 'inline-block', width: '2px', height: '16px', background: C.blue, marginLeft: '2px', animation: 'pulse 0.8s ease infinite', borderRadius: '1px', verticalAlign: 'middle' }} />
                      </div>
                    </div>
                  )
                  : loading && !streamingContent && <TypingRow />
                }
                <div ref={bottomRef} />
              </div>
            )
          }
          {messages.length === 0 && <div ref={bottomRef} />}
        </div>

        {/* ── INPUT ── */}
        <div style={{ padding: '12px 20px 20px', borderTop: `1px solid ${C.border}`, background: 'rgba(7,7,16,0.9)', backdropFilter: C.blur, WebkitBackdropFilter: C.blur, flexShrink: 0 }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            {/* Input container */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', background: 'rgba(255,255,255,0.04)', border: `1.5px solid ${inputFocus ? C.blueBord : C.border}`, borderRadius: '18px', padding: '10px 10px 10px 14px', transition: 'all .22s', boxShadow: inputFocus ? `0 0 0 3px ${C.blueDim},0 4px 24px rgba(0,0,0,0.3)` : '0 4px 20px rgba(0,0,0,0.25)' }}>
              {/* Web search toggle */}
              <button onClick={() => searchEnabled && setWebMode(p => !p)} title={searchEnabled ? 'Toggle real-time web search' : 'Add SERPER_API_KEY to .env to enable search'}
                style={{ width: '32px', height: '32px', borderRadius: '9px', border: `1.5px solid ${webMode && searchEnabled ? C.blueBord : C.border}`, background: webMode && searchEnabled ? C.blueDim : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: searchEnabled ? 'pointer' : 'default', transition: 'all .2s', flexShrink: 0, opacity: searchEnabled ? 1 : 0.4 }}>
                {ic(Ico.Globe, 14, webMode && searchEnabled ? C.blue : C.text2)}
              </button>

              <textarea ref={textareaRef} rows={1} value={input} onChange={e => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 180) + 'px'; }} onKeyDown={handleKey} onFocus={() => setInputFocus(true)} onBlur={() => setInputFocus(false)}
                placeholder={webMode && searchEnabled ? 'Search the web and ask AI…' : 'Ask anything, no restrictions…'}
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: '14.5px', color: C.text, resize: 'none', lineHeight: '1.55', caretColor: C.blue, maxHeight: '180px', overflowY: 'auto', fontFamily: 'var(--font)', padding: 0 }} />

              {/* Send button */}
              <button onClick={() => send()} disabled={!canSend}
                style={{ width: '36px', height: '36px', minWidth: '36px', borderRadius: '11px', border: 'none', background: canSend ? C.blue : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: canSend ? 'pointer' : 'default', transition: 'all .2s', flexShrink: 0, boxShadow: canSend ? '0 4px 16px rgba(10,132,255,0.4)' : 'none' }}
                onMouseEnter={e => canSend && (e.currentTarget.style.transform = 'scale(1.07)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}>
                {ic(Ico.Send, 14, canSend ? '#fff' : C.text3)}
              </button>
            </div>

            {/* Bottom bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '7px', padding: '0 4px' }}>
              <span style={{ fontSize: '10.5px', color: C.text3 }}>
                {webMode && searchEnabled
                  ? <span style={{ color: C.blue }}>🌐 6 sources active — Google · Wikipedia · DuckDuckGo · HackerNews · Ahmia · DarkSearch</span>
                  : <span>↵ send &nbsp;·&nbsp; shift+↵ line break &nbsp;·&nbsp; ⌘K new chat</span>}
              </span>
              <span style={{ fontSize: '10.5px', color: C.text3 }}>DeepSeek R1 · Pollinations.ai</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SMALL COMPONENTS
═══════════════════════════════════════════════════════════════ */
function SectionLabel({ children }) {
  return <div style={{ fontSize: '10px', fontWeight: '600', color: C.text3, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '12px 6px 4px' }}>{children}</div>;
}
function InfoRow({ label, value, dot }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 0' }}>
      <span style={{ fontSize: '11px', color: C.text3 }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: dot, display: 'inline-block', boxShadow: `0 0 5px ${dot}` }} />
        <span style={{ fontSize: '11px', color: C.text2, fontWeight: '500' }}>{value}</span>
      </div>
    </div>
  );
}
function SideBtn({ onClick, icon, label, accent, hint }) {
  const [h, hov] = useHover();
  return (
    <button {...hov} onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '7px', width: '100%', padding: '9px 10px', borderRadius: '10px', border: `1px solid ${accent && h ? C.blueBord : h ? C.border : 'transparent'}`, background: accent && h ? C.blueDim : h ? C.panel : 'transparent', color: accent && h ? C.blue : h ? C.text : C.text2, fontSize: '13px', fontWeight: '500', cursor: 'pointer', transition: 'all .18s', fontFamily: 'var(--font)', justifyContent: 'space-between' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>{icon}{label}</span>
      {hint && <span style={{ fontSize: '10px', color: C.text3, background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: '5px', padding: '1px 6px' }}>{hint}</span>}
    </button>
  );
}
function SessItem({ sess, active, onClick, onDel }) {
  const [h, hov] = useHover();
  return (
    <div {...hov} onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '10px', border: `1px solid ${active ? C.border : 'transparent'}`, background: active ? C.panelAct : h ? C.panel : 'transparent', cursor: 'pointer', transition: 'all .15s', marginBottom: '2px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '12.5px', color: active ? C.text : C.text2, fontWeight: active ? '500' : '400', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sess.title}</div>
      </div>
      {h && <button onClick={onDel} style={{ width: '22px', height: '22px', borderRadius: '6px', border: '1px solid transparent', background: 'transparent', color: C.text3, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: 'all .15s' }}
        onMouseEnter={e => { e.currentTarget.style.color = C.red; e.currentTarget.style.borderColor = C.red + '44'; }}
        onMouseLeave={e => { e.currentTarget.style.color = C.text3; e.currentTarget.style.borderColor = 'transparent'; }}>
        {ic(Ico.Trash, 11)}
      </button>}
    </div>
  );
}
function Btn({ onClick, title, children }) {
  const [h, hov] = useHover();
  return (
    <button {...hov} onClick={onClick} title={title} style={{ width: '32px', height: '32px', borderRadius: '8px', border: `1px solid ${C.border}`, background: h ? C.panelHov : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: h ? C.text : C.text2, cursor: 'pointer', transition: 'all .18s' }}>
      {children}
    </button>
  );
}
function TL({ color, onClick, title }) {
  const [h, hov] = useHover();
  return <div {...hov} onClick={onClick} title={title} style={{ width: '12px', height: '12px', borderRadius: '50%', background: color, cursor: 'pointer', boxShadow: h ? `0 0 8px ${color}` : undefined, transition: 'box-shadow .15s' }} />;
}

// PantheonX — bundle.jsx
// Design: Dark Playground aesthetic (Absolute Zero / Frosted Canvas / Mori)
// Backend: wired to /api/v1 — auth, benefits, activities, level rules, stats
// ─────────────────────────────────────────────────────────────────────────────

const { useState, useEffect, useRef, useCallback, useMemo } = React;

// ── API helpers ───────────────────────────────────────────────────────────────
const API = window.PANTHEONX_API_BASE || 'http://localhost:3000/api/v1';

function getToken() {
  return localStorage.getItem('px_token');
}
function setToken(t) {
  if (t) localStorage.setItem('px_token', t);
  else localStorage.removeItem('px_token');
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || `HTTP ${res.status}`);
  return json;
}

function useApiData(path, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiFetch(path)
      .then((r) => { if (!cancelled) setData(r.data); })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}

// ── TweaksPanel (verbatim from design prototype) ──────────────────────────────
const __TWEAKS_STYLE = `
  .twk-panel{position:fixed;right:16px;bottom:16px;z-index:2147483646;width:280px;
    max-height:calc(100vh - 32px);display:flex;flex-direction:column;
    transform:scale(var(--dc-inv-zoom,1));transform-origin:bottom right;
    background:rgba(250,249,247,.78);color:#29261b;
    -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
    border:.5px solid rgba(255,255,255,.6);border-radius:14px;
    box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 12px 40px rgba(0,0,0,.18);
    font:11.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}
  .twk-hd{display:flex;align-items:center;justify-content:space-between;
    padding:10px 8px 10px 14px;cursor:move;user-select:none}
  .twk-hd b{font-size:12px;font-weight:600;letter-spacing:.01em}
  .twk-x{appearance:none;border:0;background:transparent;color:rgba(41,38,27,.55);
    width:22px;height:22px;border-radius:6px;cursor:default;font-size:13px;line-height:1}
  .twk-x:hover{background:rgba(0,0,0,.06);color:#29261b}
  .twk-body{padding:2px 14px 14px;display:flex;flex-direction:column;gap:10px;
    overflow-y:auto;overflow-x:hidden;min-height:0;
    scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.15) transparent}
  .twk-body::-webkit-scrollbar{width:8px}
  .twk-body::-webkit-scrollbar-track{background:transparent;margin:2px}
  .twk-body::-webkit-scrollbar-thumb{background:rgba(0,0,0,.15);border-radius:4px;
    border:2px solid transparent;background-clip:content-box}
  .twk-body::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.25);
    border:2px solid transparent;background-clip:content-box}
  .twk-row{display:flex;flex-direction:column;gap:5px}
  .twk-row-h{flex-direction:row;align-items:center;justify-content:space-between;gap:10px}
  .twk-lbl{display:flex;justify-content:space-between;align-items:baseline;color:rgba(41,38,27,.72)}
  .twk-lbl>span:first-child{font-weight:500}
  .twk-val{color:rgba(41,38,27,.5);font-variant-numeric:tabular-nums}
  .twk-sect{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
    color:rgba(41,38,27,.45);padding:10px 0 0}
  .twk-sect:first-child{padding-top:0}
  .twk-field{appearance:none;width:100%;height:26px;padding:0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;
    background:rgba(255,255,255,.6);color:inherit;font:inherit;outline:none}
  .twk-field:focus{border-color:rgba(0,0,0,.25);background:rgba(255,255,255,.85)}
  select.twk-field{padding-right:22px;
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='rgba(0,0,0,.5)' d='M0 0h10L5 6z'/></svg>");
    background-repeat:no-repeat;background-position:right 8px center}
  .twk-slider{appearance:none;-webkit-appearance:none;width:100%;height:4px;margin:6px 0;
    border-radius:999px;background:rgba(0,0,0,.12);outline:none}
  .twk-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;
    width:14px;height:14px;border-radius:50%;background:#fff;
    border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}
  .twk-toggle{position:relative;width:32px;height:18px;border:0;border-radius:999px;
    background:rgba(0,0,0,.15);transition:background .15s;cursor:default;padding:0}
  .twk-toggle[data-on="1"]{background:#34c759}
  .twk-toggle i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;
    background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}
  .twk-toggle[data-on="1"] i{transform:translateX(14px)}
  .twk-seg{position:relative;display:flex;padding:2px;border-radius:8px;
    background:rgba(0,0,0,.06);user-select:none}
  .twk-seg-thumb{position:absolute;top:2px;bottom:2px;border-radius:6px;
    background:rgba(255,255,255,.9);box-shadow:0 1px 2px rgba(0,0,0,.12);
    transition:left .15s cubic-bezier(.3,.7,.4,1),width .15s}
  .twk-seg button{appearance:none;position:relative;z-index:1;flex:1;border:0;
    background:transparent;color:inherit;font:inherit;font-weight:500;min-height:22px;
    border-radius:6px;cursor:default;padding:4px 6px;line-height:1.2;overflow-wrap:anywhere}
  .twk-btn{appearance:none;height:26px;padding:0 12px;border:0;border-radius:7px;
    background:rgba(0,0,0,.78);color:#fff;font:inherit;font-weight:500;cursor:default}
  .twk-btn:hover{background:rgba(0,0,0,.88)}
  .twk-chips{display:flex;gap:6px}
  .twk-chip{position:relative;appearance:none;flex:1;min-width:0;height:46px;
    padding:0;border:0;border-radius:6px;overflow:hidden;cursor:default;
    box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 1px 2px rgba(0,0,0,.06);
    transition:transform .12s cubic-bezier(.3,.7,.4,1),box-shadow .12s}
  .twk-chip:hover{transform:translateY(-1px);
    box-shadow:0 0 0 .5px rgba(0,0,0,.18),0 4px 10px rgba(0,0,0,.12)}
  .twk-chip[data-on="1"]{box-shadow:0 0 0 1.5px rgba(0,0,0,.85),0 2px 6px rgba(0,0,0,.15)}
  .twk-chip>span{position:absolute;top:0;bottom:0;right:0;width:34%;
    display:flex;flex-direction:column;box-shadow:-1px 0 0 rgba(0,0,0,.1)}
  .twk-chip>span>i{flex:1;box-shadow:0 -1px 0 rgba(0,0,0,.1)}
  .twk-chip>span>i:first-child{box-shadow:none}
  .twk-chip svg{position:absolute;top:6px;left:6px;width:13px;height:13px;
    filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
`;

function useTweaks(defaults) {
  const [values, setValues] = useState(defaults);
  const setTweak = useCallback((keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null
      ? keyOrEdits : { [keyOrEdits]: val };
    setValues((prev) => ({ ...prev, ...edits }));
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*');
    window.dispatchEvent(new CustomEvent('tweakchange', { detail: edits }));
  }, []);
  return [values, setTweak];
}

function TweaksPanel({ title = 'Tweaks', children }) {
  const [open, setOpen] = useState(false);
  const dragRef = useRef(null);
  const offsetRef = useRef({ x: 16, y: 16 });
  const PAD = 16;

  const clamp = useCallback(() => {
    const panel = dragRef.current;
    if (!panel) return;
    const w = panel.offsetWidth, h = panel.offsetHeight;
    const maxR = Math.max(PAD, window.innerWidth - w - PAD);
    const maxB = Math.max(PAD, window.innerHeight - h - PAD);
    offsetRef.current = {
      x: Math.min(maxR, Math.max(PAD, offsetRef.current.x)),
      y: Math.min(maxB, Math.max(PAD, offsetRef.current.y)),
    };
    panel.style.right = offsetRef.current.x + 'px';
    panel.style.bottom = offsetRef.current.y + 'px';
  }, []);

  useEffect(() => {
    const onMsg = (e) => {
      const t = e?.data?.type;
      if (t === '__activate_edit_mode') setOpen(true);
      else if (t === '__deactivate_edit_mode') setOpen(false);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);

  useEffect(() => { if (open) clamp(); }, [open, clamp]);

  const dismiss = () => {
    setOpen(false);
    window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
  };

  const onDragStart = (e) => {
    const panel = dragRef.current;
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    const startR = window.innerWidth - r.right;
    const startB = window.innerHeight - r.bottom;
    const move = (ev) => {
      offsetRef.current = { x: startR - (ev.clientX - sx), y: startB - (ev.clientY - sy) };
      clamp();
    };
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  if (!open) return null;
  return (
    <>
      <style>{__TWEAKS_STYLE}</style>
      <div ref={dragRef} className="twk-panel" style={{ right: offsetRef.current.x, bottom: offsetRef.current.y }}>
        <div className="twk-hd" onMouseDown={onDragStart}>
          <b>{title}</b>
          <button className="twk-x" onMouseDown={(e) => e.stopPropagation()} onClick={dismiss}>✕</button>
        </div>
        <div className="twk-body">{children}</div>
      </div>
    </>
  );
}
function TweakSection({ label }) { return <div className="twk-sect">{label}</div>; }
function TweakToggle({ label, value, onChange }) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl"><span>{label}</span></div>
      <button type="button" className="twk-toggle" data-on={value ? '1' : '0'}
        role="switch" aria-checked={!!value} onClick={() => onChange(!value)}><i /></button>
    </div>
  );
}
function TweakButton({ label, onClick }) {
  return <button type="button" className="twk-btn" onClick={onClick}>{label}</button>;
}
function TweakColor({ label, value, options, onChange }) {
  const key = (o) => String(JSON.stringify(o)).toLowerCase();
  const cur = key(value);
  return (
    <div className="twk-row">
      <div className="twk-lbl"><span>{label}</span></div>
      <div className="twk-chips" role="radiogroup">
        {options.map((o, i) => {
          const on = key(o) === cur;
          return (
            <button key={i} type="button" className="twk-chip" role="radio"
              aria-checked={on} data-on={on ? '1' : '0'}
              style={{ background: o }} onClick={() => onChange(o)} />
          );
        })}
      </div>
    </div>
  );
}

// ── Static fallback data (used when API is unreachable) ───────────────────────
const TIER_FALLBACK = [
  { code: "L1", roman: "I",   glyph: "α", name: "Initiate",   cn: "见习会员", level_threshold: 0,    level_benefit_desc: "社区基础权限",      display_order: 1,
    summary: "The threshold step. Every member starts here — curiosity is the only currency required.",
    perks: [["Community access","core"],["Activity participation","core"],["Weekly digest","newsletter"],["Profile & growth ledger","system"]] },
  { code: "L2", roman: "II",  glyph: "β", name: "Apprentice",  cn: "进阶会员", level_threshold: 100,  level_benefit_desc: "专属徽章+月度资讯",  display_order: 2,
    summary: "Earned by showing up. Unlock recognition, monthly briefings and a permanent badge on your profile.",
    perks: [["L2 honor badge","identity"],["Monthly intelligence brief","newsletter"],["Members-only AMA threads","access"],["Early-bird activity slots","priority"]] },
  { code: "L3", roman: "III", glyph: "γ", name: "Active",      cn: "活跃会员", level_threshold: 500,  level_benefit_desc: "优先报名+季度礼包",  display_order: 3,
    summary: "The engine of the community. Active members run study groups, ship co-built projects, and shape the roadmap.",
    perks: [["L3 honor badge","identity"],["Quarterly physical care-pack","physical"],["Priority workshop registration","priority"],["Listed on the contributor wall","recognition"]] },
  { code: "L4", roman: "IV",  glyph: "δ", name: "Senior",      cn: "资深会员", level_threshold: 2000, level_benefit_desc: "导师推荐+年度周边",  display_order: 4,
    summary: "Voted in by their work. Seniors mentor newer members and pilot the experimental tracks before everyone else.",
    perks: [["L4 honor badge","identity"],["Annual signature merchandise","physical"],["Mentor recommendation channel","career"],["Closed Senior Council circle","access"]] },
  { code: "L5", roman: "V",   glyph: "Ω", name: "Core",        cn: "核心会员", level_threshold: 5000, level_benefit_desc: "全部权益+年度大礼",  display_order: 5,
    summary: "The inner circle — Pantheon. Every benefit, every preview, every door. The community's gravitational center.",
    perks: [["L5 honor badge — engraved","identity"],["Annual flagship gift","physical"],["All preceding tier benefits","compound"],["Direct line to founders","council"]] },
];

const ACTIVITY_FALLBACK = [
  { activity_id: "f01", title: "Daily Checkin",      activity_type: "checkin",    settle_mode: "auto",  growth_reward: 5,  points_reward: 2,  description: "Show up, drop a note on what you learned. Auto-settled, no review needed — momentum compounds quietly.", feature: true },
  { activity_id: "f02", title: "Build Sprints",      activity_type: "cobuilding", settle_mode: "audit", growth_reward: 80, points_reward: 50, description: "Two-week shipping sprints. Pair up, scope tightly, ship publicly. Reviewed by mentors." },
  { activity_id: "f03", title: "Lightning Shares",   activity_type: "sharing",    settle_mode: "audit", growth_reward: 40, points_reward: 30, description: "20-minute talks on something you actually figured out. Recorded, archived, attributed forever." },
  { activity_id: "f04", title: "Article Submission", activity_type: "submission",  settle_mode: "audit", growth_reward: 60, points_reward: 40, description: "Deep dives, build logs, breakdowns. Edited together with the community, published on the wall.", feature: true },
  { activity_id: "f05", title: "Member Q&A",         activity_type: "qa",          settle_mode: "audit", growth_reward: 15, points_reward: 10, description: "Answer a fellow member's question with substance. The fastest way to discover what you actually understand." },
];

const BENEFIT_EXCHANGE_FALLBACK = [
  { benefit_id: "e1", benefit_name: "GPU compute credits",  benefit_type: "virtual",   points_cost: 800,  description: "30 hours on community partner cloud. Redeemed by code, no expiry.",             placeholder: "compute · cloud" },
  { benefit_id: "e2", benefit_name: "Annotated reading list",benefit_type: "virtual",   points_cost: 240,  description: "Curated AI papers with editor's notes. Quarterly volume.",                     placeholder: "papers · pdf" },
  { benefit_id: "e3", benefit_name: "Pantheon notebook",    benefit_type: "physical",  points_cost: 1200, description: "A5 hardcover, gold-foil emblem, hand-numbered. Limited run.",                  placeholder: "notebook · pkg" },
  { benefit_id: "e4", benefit_name: "1:1 mentor session",   benefit_type: "virtual",   points_cost: 1800, description: "45 min with a Senior or Core member, scheduled directly.",                    placeholder: "mentor · video" },
  { benefit_id: "e5", benefit_name: "Workshop access pass", benefit_type: "virtual",   points_cost: 600,  description: "Single-event pass for any paid community workshop.",                           placeholder: "workshop · pass" },
  { benefit_id: "e6", benefit_name: "Edition merch drop",   benefit_type: "physical",  points_cost: 2400, description: "Tee + tote + sticker pack from the current edition. Ships globally.",           placeholder: "merch · drop" },
];

const BENEFIT_LEVEL_FALLBACK = [
  { benefit_id: "l1", benefit_name: "L2 honor badge",         benefit_type: "virtual",  level_code: "L2", description: "Permanent profile mark. Granted automatically on tier-up.",                           placeholder: "badge · L2" },
  { benefit_id: "l2", benefit_name: "L3 quarterly care-pack", benefit_type: "physical", level_code: "L3", description: "Stickers, pin, notebook insert. Mailed each quarter.",                               placeholder: "care-pack · L3" },
  { benefit_id: "l3", benefit_name: "L4 signature merch",     benefit_type: "physical", level_code: "L4", description: "Annual capsule item, embroidered with your member ID.",                              placeholder: "merch · L4" },
  { benefit_id: "l4", benefit_name: "L5 flagship gift",       benefit_type: "physical", level_code: "L5", description: "Hand-numbered annual artifact. One per Core member.",                                placeholder: "flagship · L5" },
  { benefit_id: "l5", benefit_name: "Senior Council access",  benefit_type: "virtual",  level_code: "L4", description: "Closed channel with founders, mentors, and other Seniors.",                         placeholder: "council · channel" },
  { benefit_id: "l6", benefit_name: "Direct founder line",    benefit_type: "virtual",  level_code: "L5", description: "DM access. We answer.",                                                             placeholder: "founders · line" },
];

// Activity type → display label / kicker map
const ACT_META = {
  checkin:    { code: "01", kicker: "Daily ritual" },
  cobuilding: { code: "02", kicker: "Co-build" },
  sharing:    { code: "03", kicker: "Teach to learn" },
  submission: { code: "04", kicker: "Long-form" },
  qa:         { code: "05", kicker: "Mentorship loops" },
};

// ── Auth modal — wired to /api/v1/auth ────────────────────────────────────────
function AuthModal({ mode, onClose, onMode, onAuthed }) {
  const [tab, setTab] = useState(mode || "login");
  const [form, setForm] = useState({ email: "", password: "", nickname: "" });
  const [err, setErr] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiErr, setApiErr] = useState("");

  useEffect(() => { if (mode) setTab(mode); }, [mode]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.email) next.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Use a valid email";
    if (!form.password) next.password = "Required";
    else if (form.password.length < 6) next.password = "At least 6 characters";
    if (tab === "register" && !form.nickname) next.nickname = "Required";
    setErr(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    setApiErr("");
    try {
      const endpoint = tab === "login" ? "/auth/login" : "/auth/register";
      const body = tab === "login"
        ? { email: form.email, password: form.password }
        : { email: form.email, password: form.password, nickname: form.nickname };

      const res = await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });

      const { token, member } = res.data;
      setToken(token);
      onAuthed && onAuthed({
        nickname: member.nickname,
        email: member.email,
        level: member.member_level,
        points: member.points,
        growth_value: member.growth_value,
        role: member.role,
        mode: tab,
      });
    } catch (ex) {
      setApiErr(ex.message || "Something went wrong — please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <aside className="modal-art">
          <button className="modal-close" onClick={onClose} aria-label="close">×</button>
          <div>
            <div className="mark">Panthe<em>onX</em></div>
            <div style={{ fontFamily: "var(--mono)", fontSize: 10, letterSpacing: ".18em", textTransform: "uppercase", color: "rgba(255,252,225,0.5)", marginTop: 8 }}>
              AI Community · Edition I
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "var(--mono)", fontSize: 11, letterSpacing: ".18em", color: "rgba(255,252,225,0.55)", textTransform: "uppercase", marginBottom: 18 }}>
              {tab === "login" ? "// Welcome back" : "// Cross the threshold"}
            </div>
            <h3>{tab === "login" ? <>The community is <em>still here</em>.</> : <>Anyone, willing <em>to learn</em>.</>}</h3>
            <p>{tab === "login"
              ? "Pick up where you left off — your growth, your level, your contributions, all carried forward."
              : "Five tiers. Two reward currencies. One requirement: show up. Start at L1 — Initiate — and let the system track every step."}</p>
            <div className="badges">
              <div className="b">Dual-track rewards · growth + points</div>
              <div className="b">L1 → L5 · earned, never granted</div>
              <div className="b">Real perks · virtual &amp; physical</div>
            </div>
          </div>
          <div style={{ fontFamily: "var(--mono)", fontSize: 10, letterSpacing: ".16em", color: "rgba(255,252,225,0.4)", textTransform: "uppercase" }}>
            MMXXVI · MEMBER ACCESS
          </div>
        </aside>

        <form className="modal-form" onSubmit={submit}>
          <div className="modal-tabs" role="tablist">
            <button type="button" className={`modal-tab ${tab === "login" ? "active" : ""}`}
              onClick={() => { setTab("login"); setApiErr(""); onMode && onMode("login"); }}>Sign in</button>
            <button type="button" className={`modal-tab ${tab === "register" ? "active" : ""}`}
              onClick={() => { setTab("register"); setApiErr(""); onMode && onMode("register"); }}>Join</button>
          </div>

          <h4>{tab === "login" ? "Enter the Pantheon." : "Become a member."}</h4>
          <p className="sub">{tab === "login" ? "Sign in with your community credentials." : "Free, forever. No portfolio required."}</p>

          {tab === "register" && (
            <div className="field">
              <label htmlFor="nickname">Nickname</label>
              <input id="nickname" value={form.nickname} onChange={set("nickname")} placeholder="What we'll call you" />
              {err.nickname && <span className="err">{err.nickname}</span>}
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={form.email} onChange={set("email")} placeholder="you@somewhere.com" autoComplete="email" />
            {err.email && <span className="err">{err.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={set("password")}
              placeholder={tab === "login" ? "•••••••" : "At least 6 characters"}
              autoComplete={tab === "login" ? "current-password" : "new-password"} />
            {err.password && <span className="err">{err.password}</span>}
          </div>

          {apiErr && (
            <div style={{ fontSize: 13, color: "var(--color-fiery-orange)", padding: "8px 12px",
              border: "1px solid var(--color-fiery-orange)", borderRadius: 6, lineHeight: 1.4 }}>
              {apiErr}
            </div>
          )}

          <button className="btn btn-primary submit" disabled={loading}>
            {loading ? "Working…" : tab === "login" ? "Sign in" : "Create account"}
            <span className="arrow">→</span>
          </button>

          <p className="helper">
            {tab === "login"
              ? <>New here? <a href="#" onClick={(e) => { e.preventDefault(); setTab("register"); setApiErr(""); onMode && onMode("register"); }}>Join the community</a></>
              : <>Already a member? <a href="#" onClick={(e) => { e.preventDefault(); setTab("login"); setApiErr(""); onMode && onMode("login"); }}>Sign in</a></>}
          </p>
        </form>
      </div>
    </div>
  );
}

// ── Membership section — loads level rules from /api/v1/config/levels ─────────
function Membership() {
  const { data: rulesData } = useApiData("/config/levels");
  const GLYPH = ["α","β","γ","δ","Ω"];
  const SUMMARIES = [
    "The threshold step. Every member starts here — curiosity is the only currency required.",
    "Earned by showing up. Unlock recognition, monthly briefings and a permanent badge on your profile.",
    "The engine of the community. Active members run study groups, ship co-built projects, and shape the roadmap.",
    "Voted in by their work. Seniors mentor newer members and pilot the experimental tracks before everyone else.",
    "The inner circle — Pantheon. Every benefit, every preview, every door. The community's gravitational center.",
  ];
  const PERKS = TIER_FALLBACK.map(t => t.perks);
  const NAMES = ["Initiate","Apprentice","Active","Senior","Core"];
  const ROMANS = ["I","II","III","IV","V"];

  const tiers = useMemo(() => {
    const raw = (rulesData) || TIER_FALLBACK;
    return raw.map((r, i) => ({
      ...TIER_FALLBACK[i] || {},
      code: r.level_code || r.code,
      level_threshold: r.level_threshold ?? r.threshold ?? 0,
      level_benefit_desc: r.level_benefit_desc || "",
      glyph: GLYPH[i] || r.glyph,
      name: NAMES[i] || r.level_name || r.name,
      roman: ROMANS[i],
      cn: TIER_FALLBACK[i]?.cn || "",
      summary: SUMMARIES[i],
      perks: PERKS[i] || [],
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rulesData]);

  const [active, setActive] = useState(2);
  const tier = tiers[active] || tiers[0];

  return (
    <section className="section" id="members">
      <div className="container">
        <header className="section-head">
          <div className="chapter-mark">I<small>Edition · Members</small></div>
          <h2 className="section-title">Five tiers.<br />Earned, <em>never granted</em>.</h2>
          <p className="section-meta">
            Growth points carry you from L1 to L5. Each tier unlocks an honor mark, a dedicated benefit lane, and a deeper layer of the community. Every step is yours — the system only counts what you actually do.
          </p>
        </header>

        <div className="tier-track">
          <div className="tier-axis" />
          <div className="tier-nodes">
            {tiers.map((t, i) => (
              <button key={t.code} className={`tier-node ${active === i ? "active" : ""}`}
                onClick={() => setActive(i)} aria-label={`${t.code} ${t.name}`}
                style={{ background: "transparent", border: 0 }}>
                <div className="tier-glyph">{t.glyph}</div>
                <div className="tier-label-row">
                  <div className="tier-roman">{t.code} · {t.roman}</div>
                  <div className="tier-name">{t.name}</div>
                  <div className="tier-thresh">{(t.level_threshold || 0).toLocaleString()} GP</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="tier-detail">
          <div className="tier-detail-l">
            <div className="eyebrow" style={{ marginBottom: 16 }}>{tier.code} · {tier.cn}</div>
            <h3>{tier.name}<em>.</em></h3>
            <p>{tier.summary}</p>
            <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: 11, letterSpacing: ".14em",
                textTransform: "uppercase", padding: "8px 14px",
                border: "1px solid var(--line-strong)", borderRadius: 999, color: "var(--ink-2)" }}>
                Threshold · {(tier.level_threshold || 0).toLocaleString()} growth pts
              </div>
              {active < tiers.length - 1 && (
                <div style={{ fontFamily: "var(--mono)", fontSize: 11, letterSpacing: ".14em",
                  textTransform: "uppercase", padding: "8px 14px",
                  borderRadius: 999, color: "var(--color-absolute-zero)", background: "var(--ember)" }}>
                  Next · {((tiers[active + 1]?.level_threshold || 0) - (tier.level_threshold || 0)).toLocaleString()} to {tiers[active + 1]?.name}
                </div>
              )}
            </div>
          </div>
          <ul className="tier-perks">
            {(tier.perks || []).map((p, i) => (
              <li key={i}>
                <span className="ix">{String(i + 1).padStart(2, "0")}</span>
                <span>{p[0]}</span>
                <span className="tag">{p[1]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ── Activities — loads active activities from /api/v1/activities ──────────────
function Activities() {
  const { data: apiData } = useApiData("/activities?activity_status=active&pageSize=10");
  const activities = (apiData?.list?.length ? apiData.list : ACTIVITY_FALLBACK).slice(0, 5);

  return (
    <section className="section dark" id="activities">
      <div className="container">
        <header className="section-head">
          <div className="chapter-mark">II<small>Edition · Activities</small></div>
          <h2 className="section-title">Every week, the<br />community is <em>doing things</em>.</h2>
          <p className="section-meta">
            Five activity types, two settlement modes — automatic for daily rhythm, reviewed for substantial work. Each one pays in <em>both</em> growth and points, on independent tracks.
          </p>
        </header>

        <div className="act-grid">
          {activities.map((a, idx) => {
            const meta = ACT_META[a.activity_type] || { code: String(idx + 1).padStart(2, "0"), kicker: a.activity_type };
            const isFeature = a.feature || a.activity_type === "checkin" || a.activity_type === "submission";
            return (
              <article key={a.activity_id || idx} className={`act-card ${isFeature ? "feature" : ""}`}>
                <div className="ix">
                  <span>{meta.code} · {a.activity_type}</span>
                  <span>{a.settle_mode === "auto" ? "AUTO" : "REVIEWED"}</span>
                </div>
                <div style={{ fontFamily: "var(--mono)", fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: "rgba(255,252,225,0.6)" }}>
                  {meta.kicker}
                </div>
                <h4>{a.title}</h4>
                <p className="desc">{a.description}</p>
                <div className="act-rewards">
                  <div className="act-reward">
                    <div className="v">+<em>{a.growth_reward}</em></div>
                    <div className="l">Growth pts</div>
                  </div>
                  <div className="act-reward">
                    <div className="v">+<em>{a.points_reward}</em></div>
                    <div className="l">Credits</div>
                  </div>
                </div>
              </article>
            );
          })}
          <article className="act-card" style={{ gridColumn: "span 4" }}>
            <div className="ix"><span>06 · the rule</span><span>SYSTEM</span></div>
            <h4 style={{ fontStyle: "italic" }}>Show up, get counted.</h4>
            <p className="desc">No grinding mechanics. No streaks that punish you for missing a day. Every contribution is recorded, attributed, and rewarded — once.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

// ── Benefits — loads from /api/v1/benefits/exchange & /level/:code ─────────────
function Benefits({ user, onAuth }) {
  const [pool, setPool] = useState("exchange");
  const [redeemState, setRedeemState] = useState({}); // benefitId → 'loading'|'done'|'error'
  const [toast, setToast] = useState(null);
  const [shippingModal, setShippingModal] = useState(null); // benefitId for physical

  const { data: exchangeData } = useApiData("/benefits/exchange");
  const exchangeItems = exchangeData?.length ? exchangeData : BENEFIT_EXCHANGE_FALLBACK;
  const levelItems = BENEFIT_LEVEL_FALLBACK; // level benefits shown statically (they auto-grant on level-up)

  const items = pool === "exchange" ? exchangeItems : levelItems;

  const handleRedeem = async (benefit) => {
    if (!user) { onAuth("login"); return; }
    if (benefit.benefit_type === "physical") {
      setShippingModal(benefit);
      return;
    }
    await doExchange(benefit.benefit_id || benefit.benefit_id, null);
  };

  const doExchange = async (benefitId, shipping) => {
    setRedeemState((s) => ({ ...s, [benefitId]: "loading" }));
    try {
      const body = { benefit_id: benefitId, ...(shipping || {}) };
      const res = await apiFetch("/orders/exchange", { method: "POST", body: JSON.stringify(body) });
      setRedeemState((s) => ({ ...s, [benefitId]: "done" }));
      const code = res.data?.redeem_code;
      setToast(code ? `兑换成功！兑换码: ${code}` : "兑换成功！虚拟福利已发放");
      setTimeout(() => setToast(null), 6000);
    } catch (ex) {
      setRedeemState((s) => ({ ...s, [benefitId]: "error" }));
      setToast(`兑换失败: ${ex.message}`);
      setTimeout(() => setToast(null), 5000);
    } finally {
      setShippingModal(null);
    }
  };

  return (
    <section className="section" id="benefits">
      <div className="container">
        <header className="section-head">
          <div className="chapter-mark">III<small>Edition · Benefits</small></div>
          <h2 className="section-title">Two pools.<br />Real things, <em>earned</em>.</h2>
          <p className="section-meta">
            Tier benefits land in your account automatically when you level up. Exchange benefits — virtual codes and physical drops — are yours to spend credits on, when and how you choose.
          </p>
        </header>

        <div className="benefit-tabs" role="tablist">
          <button className={`benefit-tab ${pool === "exchange" ? "active" : ""}`} onClick={() => setPool("exchange")}>
            Exchange · Spend credits
          </button>
          <button className={`benefit-tab ${pool === "level" ? "active" : ""}`} onClick={() => setPool("level")}>
            Tier · Auto-granted
          </button>
        </div>

        <div className="benefit-grid">
          {items.map((b, i) => {
            const st = redeemState[b.benefit_id];
            const isPhysical = b.benefit_type === "physical";
            return (
              <article key={b.benefit_id || i} className="benefit-card">
                <div className="benefit-img">
                  <span className={`corner-tag ${isPhysical ? "physical" : ""}`}>
                    {b.benefit_type?.toUpperCase() || (isPhysical ? "PHYSICAL" : "VIRTUAL")}
                  </span>
                  <span className="placeholder">[ {b.placeholder || b.benefit_name?.toLowerCase()} ]</span>
                </div>
                <div className="benefit-body">
                  <h5>{b.benefit_name}</h5>
                  <div className="desc">{b.description}</div>
                  <div className="benefit-foot">
                    {pool === "exchange" ? (
                      <div className="benefit-cost">
                        <em>{(b.points_cost || 0).toLocaleString()}</em><small>credits</small>
                      </div>
                    ) : (
                      <div className="benefit-cost">
                        <em>{b.level_code || b.level}</em><small>auto-grant</small>
                      </div>
                    )}
                    {pool === "exchange" && (
                      <button className="benefit-redeem"
                        disabled={st === "loading" || st === "done"}
                        onClick={() => handleRedeem(b)}>
                        {st === "loading" ? "…" : st === "done" ? "✓ Done" : st === "error" ? "Retry →" : "Redeem →"}
                      </button>
                    )}
                    {pool === "level" && (
                      <button className="benefit-redeem" style={{ opacity: 0.5, cursor: "default" }}>
                        Locked at {b.level_code || b.level || "L1"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Shipping modal for physical benefits */}
      {shippingModal && (
        <ShippingModal
          benefit={shippingModal}
          onClose={() => setShippingModal(null)}
          onSubmit={(s) => doExchange(shippingModal.benefit_id, s)}
        />
      )}

      {/* Inline toast for redeem results */}
      {toast && (
        <div className="toast" role="status" style={{ zIndex: 201 }}>
          <span className="dot" />
          <span>{toast}</span>
          <button onClick={() => setToast(null)} style={{
            marginLeft: 8, background: "transparent", border: "1px solid rgba(255,252,225,0.3)",
            color: "var(--color-frosted-canvas)", borderRadius: 999, padding: "4px 10px",
            fontFamily: "var(--mono)", fontSize: 10, letterSpacing: ".12em", cursor: "pointer"
          }}>×</button>
        </div>
      )}
    </section>
  );
}

function ShippingModal({ benefit, onClose, onSubmit }) {
  const [form, setForm] = useState({ shipping_name: "", shipping_phone: "", shipping_address: "" });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.shipping_name || !form.shipping_phone || !form.shipping_address) return;
    setLoading(true);
    await onSubmit(form);
    setLoading(false);
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" style={{ maxWidth: 520, gridTemplateColumns: "1fr" }}>
        <form className="modal-form" onSubmit={submit} style={{ padding: 32 }}>
          <h4 style={{ marginBottom: 4 }}>收货信息</h4>
          <p className="sub">{benefit.benefit_name} · 实物福利，需填写收货地址</p>
          <div className="field"><label>收货人</label><input value={form.shipping_name} onChange={set("shipping_name")} required placeholder="姓名" /></div>
          <div className="field"><label>手机号</label><input value={form.shipping_phone} onChange={set("shipping_phone")} required placeholder="186xxxxxxxx" /></div>
          <div className="field"><label>收货地址</label><input value={form.shipping_address} onChange={set("shipping_address")} required placeholder="省 / 市 / 区 / 详细地址" /></div>
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? "提交中…" : "确认兑换 →"}</button>
            <button className="btn btn-ghost" type="button" onClick={onClose}>取消</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── About section (static — editorial copy) ───────────────────────────────────
const CHAPTERS = [
  { n: "I", title: "Manifesto",
    body: <><p>We are <strong>not a course</strong>. We are <strong>not a platform</strong>. We are a <strong>movement</strong> — built by people who refused to watch the AI revolution happen without them.</p></> },
  { n: "II", title: "The problem we saw",
    body: <><p>AI is reshaping everything — how we work, how we create, how we think. And yet most people are experiencing it from the outside. <em>Watching. Waiting. Wondering if it's too late to begin.</em></p><p>It's not. But learning alone is slow. The internet is noisy. And the gap between <em>"I'm curious about AI"</em> and <em>"I actually know how to use it"</em> has never felt wider.</p><div className="pull">We built this community to close that gap.</div></> },
  { n: "III", title: "Who we are",
    body: <><p>Engineers and students. Writers and researchers. Career-switchers and lifelong learners. People who build things on weekends and people who are just starting to ask questions.</p><p>What we share is simple: <strong>we believe AI belongs to anyone willing to learn it.</strong></p><div className="pull">Anyone. Willing. To learn. That's the only requirement to walk through this door.</div></> },
  { n: "IV", title: "What happens here",
    body: <><p>This is not a place where you consume content and disappear. This is a place where you show up, contribute, and grow.</p><p>Every week, members across every level are <strong>co-learning</strong> the hardest AI concepts together. <strong>Co-building</strong> notes, tools, articles, and projects. <strong>Co-mentoring</strong> — asking questions, answering them.</p></> },
  { n: "V", title: "A system built on real contribution",
    body: <><p>We don't reward passive membership. We reward <strong>showing up</strong>. Every checkin, every article shared, every question answered for a fellow member — it's recognized, it accumulates, and it means something.</p><p><strong>Growth Points</strong> track your journey from day one. <strong>Credits</strong> turn your contributions into rewards — real ones, chosen by you.</p><div className="pull">This isn't gamification. It's a system that says your time here matters — and we built something to prove it.</div></> },
  { n: "VI", title: "What we stand for",
    body: <><p>We stand for <strong>learning that's shared, not hoarded</strong>. For progress that's <strong>visible, not invisible</strong>. For community that <strong>lifts, not gatekeeps</strong>.</p></> },
  { n: "VII", title: "Where AI meets humanity",
    body: <><p>This community exists at the intersection where the technology is taken seriously, and so are the people learning it. Where your growth is tracked, celebrated, and rewarded — because around here, <strong>showing up is never taken for granted</strong>.</p></> },
];

function About() {
  return (
    <section className="section" id="about">
      <div className="container">
        <header className="section-head">
          <div className="chapter-mark">IV<small>Edition · About</small></div>
          <h2 className="section-title">A movement,<br /><em>not</em> a platform.</h2>
          <p className="section-meta">Seven chapters on what this community is, who built it, and why the name reads the way it does.</p>
        </header>
        <div className="about-intro">
          <h3>We are not a course.<br />We are not a platform.<br />We are a <em>movement</em>.</h3>
          <p>One built by people who refused to watch the AI revolution happen without them. The community is here. The system is built. The only missing piece is you.</p>
        </div>
        <div>
          {CHAPTERS.map((c) => (
            <article key={c.n} className="about-chapter">
              <div className="ch-mark">{c.n}<small>Chapter {c.n}</small></div>
              <div>
                <h4>{c.title.split(" ").map((w, i, arr) =>
                  i === arr.length - 1 ? <em key={i}>{w}</em> : <span key={i}>{w} </span>
                )}</h4>
                {c.body}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Nav — shows logged-in member info ─────────────────────────────────────────
const SECTIONS = [
  { id: "members",    roman: "I",   label: "Members" },
  { id: "activities", roman: "II",  label: "Activities" },
  { id: "benefits",   roman: "III", label: "Benefits" },
  { id: "about",      roman: "IV",  label: "About" },
];

function Nav({ active, user, onAuth, onSignOut }) {
  return (
    <nav className="nav">
      <div className="container nav-row">
        <a href="#top" className="brand" aria-label="PantheonX home">
          <img src="assets/pantheonx-logo.png" alt="PantheonX · AI Community"
            style={{ height: 30, width: "auto", filter: "invert(1) brightness(1.08) contrast(1.05)" }} />
        </a>

        <div className="nav-links">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className={`nav-link ${active === s.id ? "active" : ""}`}>
              <span className="roman">{s.roman}</span>
              <span>{s.label}</span>
            </a>
          ))}
        </div>

        <div className="nav-cta">
          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ textAlign: "right", lineHeight: 1.3 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-frosted-canvas)", letterSpacing: "-0.13px" }}>
                  {user.nickname}
                </div>
                <div style={{ fontFamily: "var(--mono)", fontSize: 10, letterSpacing: ".14em", color: "var(--color-shocking-green)", textTransform: "uppercase" }}>
                  {user.level} · {(user.points || 0).toLocaleString()} pts
                </div>
              </div>
              <button className="btn btn-ghost" onClick={onSignOut} style={{ fontSize: 13, padding: "8px 14px" }}>
                Sign out
              </button>
            </div>
          ) : (
            <>
              <button className="btn btn-ghost" onClick={() => onAuth("login")}>Sign in</button>
              <button className="btn btn-primary" onClick={() => onAuth("register")}>
                Join <span className="arrow">→</span>
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

// ── Hero — loads stats from /api/v1/config/stats ──────────────────────────────
function Hero({ onAuth, showPillars }) {
  const { data: stats } = useApiData("/config/stats");

  const memberCount = stats?.totalMembers ?? "2,418";
  const growthIssued = stats?.growthIssued ?? "37k";
  const approvedCount = stats?.approvedRecords ?? "112";

  return (
    <section className="hero" id="top">
      {showPillars && (
        <div className="pillars" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => <div key={i} className="pillar" />)}
        </div>
      )}
      <div className="container">
        <div className="hero-eyebrow">
          <span className="pulse" />
          <span className="eyebrow">PantheonX · Edition I · MMXXVI</span>
          <span className="eyebrow" style={{ marginLeft: "auto" }}>// Where AI meets humanity</span>
        </div>

        <h1>
          Where AI<br />
          meets <em>humanity</em><span className="amp">.</span>
        </h1>

        <div className="hero-grid">
          <div>
            <p className="hero-lede">
              An AI community for anyone willing to learn — five tiers, two reward currencies, and a system that counts every contribution you make.
            </p>
            <div className="hero-cta">
              <button className="btn btn-primary" onClick={() => onAuth("register")}>
                Join the movement <span className="arrow">→</span>
              </button>
              <button className="btn" onClick={() => onAuth("login")}>Sign in</button>
              <a href="#members" className="btn btn-ghost">Explore the system <span className="arrow">↓</span></a>
            </div>
          </div>
          <aside className="hero-side">
            <div className="row"><span>Edition</span><b>I · 2026</b></div>
            <div className="row"><span>Tiers</span><b>L1 → L5</b></div>
            <div className="row"><span>Currencies</span><b>Growth · Credits</b></div>
            <div className="row"><span>Activity types</span><b>5</b></div>
            <div className="row"><span>Requirement</span><b>Curiosity</b></div>
          </aside>
        </div>

        <div className="hero-meta">
          <div className="stat">
            <div className="num">{typeof memberCount === "number"
              ? memberCount.toLocaleString()
              : memberCount}</div>
            <div className="lbl">Members across 5 tiers</div>
          </div>
          <div className="stat">
            <div className="num">{typeof growthIssued === "number"
              ? growthIssued >= 1000
                ? `${Math.round(growthIssued / 1000)}k`
                : growthIssued.toLocaleString()
              : growthIssued}<em></em></div>
            <div className="lbl">Growth points · this season</div>
          </div>
          <div className="stat">
            <div className="num">{typeof approvedCount === "number"
              ? approvedCount.toLocaleString()
              : approvedCount}</div>
            <div className="lbl">Co-built projects · live</div>
          </div>
          <div className="stat">
            <div className="num">∞</div>
            <div className="lbl">Doors open · until they're not</div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── CTA & Footer (static) ─────────────────────────────────────────────────────
function CTA({ onAuth }) {
  return (
    <section className="cta">
      <div className="eyebrow">Ready?</div>
      <h2>The only missing piece <em>is you</em>.</h2>
      <p className="lede">
        You don't need a background in AI. You don't need a portfolio. You don't need permission. You need to be curious. You need to be willing. And you need to take the first step.
      </p>
      <div style={{ display: "inline-flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <button className="btn btn-primary" style={{ padding: "16px 28px", fontSize: 14 }} onClick={() => onAuth("register")}>
          Join the community <span className="arrow">→</span>
        </button>
        <button className="btn" style={{ padding: "16px 28px", fontSize: 14 }} onClick={() => onAuth("login")}>
          I'm already a member
        </button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="mark">Panthe<em>onX</em></div>
            <p>Where AI meets humanity. An AI community built on contribution, recognition, and the belief that anyone willing to learn belongs.</p>
          </div>
          <div>
            <h6>Modules</h6>
            <ul>
              <li><a href="#members">I · Members</a></li>
              <li><a href="#activities">II · Activities</a></li>
              <li><a href="#benefits">III · Benefits</a></li>
              <li><a href="#about">IV · About</a></li>
            </ul>
          </div>
          <div>
            <h6>Member</h6>
            <ul>
              <li><a href="#">Sign in</a></li>
              <li><a href="#">Create account</a></li>
              <li><a href="#">Growth ledger</a></li>
              <li><a href="#">Redeem credits</a></li>
            </ul>
          </div>
          <div>
            <h6>Community</h6>
            <ul>
              <li><a href="#">Edition I, 2026</a></li>
              <li><a href="#">Code of conduct</a></li>
              <li><a href="#">Mentor program</a></li>
              <li><a href="#">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© MMXXVI · PantheonX AI Community</span>
          <span>WHERE · AI · MEETS · HUMANITY</span>
        </div>
      </div>
    </footer>
  );
}

function MemberToast({ user, onClose }) {
  if (!user) return null;
  return (
    <div className="toast" role="status">
      <span className="dot" />
      <span>
        Welcome, <b style={{ color: "var(--gold)", marginRight: 4 }}>{user.nickname}</b>
        — signed in as <b style={{ color: "var(--color-frosted-canvas)" }}>{user.level}</b>{" "}
        {user.mode === "register" ? "Initiate" : "Member"}
        {user.points != null && <span style={{ color: "var(--color-faded-steel)", marginLeft: 8 }}>· {user.points.toLocaleString()} credits</span>}
      </span>
      <button onClick={onClose} style={{
        marginLeft: 8, background: "transparent", border: "1px solid rgba(255,252,225,0.3)",
        color: "var(--color-frosted-canvas)", borderRadius: 999, padding: "4px 10px",
        fontFamily: "var(--mono)", fontSize: 10, letterSpacing: ".12em", cursor: "pointer"
      }}>Dismiss</button>
    </div>
  );
}

// ── App root ──────────────────────────────────────────────────────────────────
const TWEAK_DEFAULTS = { showHeroPillars: true, accent: "green", showFooter: true };

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [authMode, setAuthMode] = useState(null);
  const [user, setUser] = useState(null);         // logged-in member info
  const [toast, setToast] = useState(null);
  const [active, setActive] = useState("top");

  // Restore session from token on mount
  useEffect(() => {
    const token = getToken();
    if (!token) return;
    apiFetch("/auth/me")
      .then((r) => setUser({ nickname: r.data.nickname, email: r.data.email,
        level: r.data.member_level, points: r.data.points, growth_value: r.data.growth_value,
        role: r.data.role }))
      .catch(() => setToken(null));
  }, []);

  // Scroll-spy
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) {
          visible.sort((a, b) => Math.abs(a.boundingClientRect.top - 120) - Math.abs(b.boundingClientRect.top - 120));
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.2, 0.6] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Smooth anchor scrolling
  useEffect(() => {
    const handler = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      const el = id ? document.getElementById(id) : null;
      if (!el && id !== "top") return;
      e.preventDefault();
      const top = id === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY - 56;
      window.scrollTo({ top, behavior: "smooth" });
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  // Apply accent color to CSS custom properties
  useEffect(() => {
    const map = {
      green:  "#0ae448", pink: "#fec5fb", orange: "#ff8709", violet: "#9d95ff", aqua: "#00bae2",
    };
    const hex = map[t.accent] || map.green;
    document.documentElement.style.setProperty("--color-shocking-green", hex);
    document.documentElement.style.setProperty("--ember", hex);
  }, [t.accent]);

  const handleAuthed = (u) => {
    setUser(u);
    setAuthMode(null);
    setToast(u);
    setTimeout(() => setToast(null), 6000);
  };

  const handleSignOut = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <>
      <Nav active={active} user={user} onAuth={setAuthMode} onSignOut={handleSignOut} />
      <Hero onAuth={setAuthMode} showPillars={t.showHeroPillars} />
      <Membership />
      <Activities />
      <Benefits user={user} onAuth={setAuthMode} />
      <About />
      <CTA onAuth={setAuthMode} />
      {t.showFooter && <Footer />}

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onMode={setAuthMode}
          onAuthed={handleAuthed}
        />
      )}

      <MemberToast user={toast} onClose={() => setToast(null)} />

      <TweaksPanel>
        <TweakSection label="Theme" />
        <TweakColor
          label="Accent"
          value={t.accent === "green" ? "#0ae448" : t.accent === "pink" ? "#fec5fb" : t.accent === "orange" ? "#ff8709" : t.accent === "violet" ? "#9d95ff" : "#00bae2"}
          options={["#0ae448", "#fec5fb", "#ff8709", "#9d95ff", "#00bae2"]}
          onChange={(hex) => {
            const map = { "#0ae448": "green", "#fec5fb": "pink", "#ff8709": "orange", "#9d95ff": "violet", "#00bae2": "aqua" };
            setTweak("accent", map[hex] || "green");
          }}
        />
        <TweakSection label="Hero" />
        <TweakToggle label="Show pillar lines" value={t.showHeroPillars} onChange={(v) => setTweak("showHeroPillars", v)} />
        <TweakSection label="Layout" />
        <TweakToggle label="Show footer" value={t.showFooter} onChange={(v) => setTweak("showFooter", v)} />
        <TweakSection label="Demo · auth" />
        <TweakButton label="Open sign-in" onClick={() => setAuthMode("login")} />
        <TweakButton label="Open join" onClick={() => setAuthMode("register")} />
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

/* ===========================================================
   ID Link Prototype - application logic
   Plain JavaScript, no libraries. All data lives in memory,
   so a page refresh resets the demo to the sample data.
   =========================================================== */

// Matches already confirmed in the sample data (see data.js)
function initialDecisions() {
  const d = {};
  Object.keys(MATCHES).forEach(mp => MATCHES[mp].forEach(m => { if (m.decision) d[mp + '|' + m.up] = m.decision; }));
  return d;
}

const EMPTY_FORM = { name: '', age: '', gender: '', height: '', clothing: '', marks: '', region: '', date: '', facility: '' };

// ---------- Application state ----------
const state = {
  screen: 'login',            // login | dash | cases | add | match
  auth: 'signin',             // signin | forgot | signup
  role: 'police',             // police | health
  email: '', pw: '', loginErr: '', forgotSent: false,
  su: { name: '', email: '', org: '', role: 'police', pw: '' },
  facility: 'King Fahad Medical City', // healthcare user's facility, taken from the account
  cases: SEED.map(c => ({ ...c })),
  region: 'All', q: '', typeF: 'All', statusF: 'All',
  viewId: null, newStatus: 'Open', editId: null,
  form: { ...EMPTY_FORM }, photo: false, formErr: '',
  matchCase: 'MP-001', searched: false, pick: 0, decisions: initialDecisions(),
  toast: '', hist: []
};

const app = document.getElementById('app');
let toastTimer = null;

// ---------- Helpers ----------
function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
const isPolice = () => state.role === 'police';
const typeLabel = t => (t === 'missing' ? 'Missing person' : 'Unidentified person');
const byId = id => state.cases.find(c => c.id === id);
// Police Officers register missing persons; Healthcare Users register unidentified persons
const ownType = () => (isPolice() ? 'missing' : 'unidentified');
const registerLabel = () => (isPolice() ? 'Register Missing Person' : 'Register Unidentified Person');
const canEdit = c => c && c.type === ownType();
// Police Officers see every case; Healthcare Users see unidentified-person cases only
const visibleCases = () => (isPolice() ? state.cases : state.cases.filter(c => c.type === 'unidentified'));

function badge(status) {
  const cls = { 'Open': 'open', 'Under review': 'review', 'Matched': 'matched', 'Closed': 'closed' }[status] || 'open';
  return `<span class="badge ${cls}">${esc(status)}</span>`;
}

function options(list, selected, placeholder) {
  let html = placeholder !== undefined ? `<option value="">${esc(placeholder)}</option>` : '';
  for (const item of list) {
    const [value, label] = Array.isArray(item) ? item : [item, item];
    html += `<option value="${esc(value)}"${String(value) === String(selected) ? ' selected' : ''}>${esc(label)}</option>`;
  }
  return html;
}

const personIcon = size => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#6f8986" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"></path></svg>`;

function allPairs() {
  const pairs = [];
  Object.keys(MATCHES).forEach(mp => {
    MATCHES[mp].forEach((m, i) => pairs.push({ mp, up: m.up, score: m.score, idx: i, key: mp + '|' + m.up }));
  });
  return pairs;
}

function sortedMatches() {
  return (MATCHES[state.matchCase] || []).slice().sort((a, b) => b.score - a.score);
}

// ---------- State changes ----------
function set(patch) {
  Object.assign(state, patch);
  render();
}

function nav(screen, extra = {}) {
  const patch = { ...extra };
  if (screen !== state.screen) patch.hist = state.hist.concat([state.screen]);
  patch.screen = screen;
  set(patch);
  window.scrollTo(0, 0);
}

function flash(msg) {
  set({ toast: msg });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => set({ toast: '' }), 3200);
}

function openCase(id) {
  const c = byId(id);
  if (!c || !visibleCases().includes(c)) return;
  nav('cases', { viewId: id, newStatus: c ? c.status : 'Open' });
}

// ---------- Views ----------
function headerView() {
  const role = state.screen === 'login' ? '' : `<span class="role-label">${isPolice() ? 'Police Officer' : 'Healthcare User'}</span>`;
  return `
  <header class="topbar">
    <div class="brand"><div class="logo">ID</div><span class="brand-name">ID Link</span></div>
    ${role}
  </header>`;
}

function loginView() {
  const step = (n, t, s) => `<div class="step"><span class="step-num">${n}</span><div><div class="step-title">${t}</div><div class="step-sub">${s}</div></div></div>`;
  const err = state.loginErr ? `<p class="error">${esc(state.loginErr)}</p>` : '';
  let form = '';

  if (state.auth === 'signin') {
    form = `
      <div><h2>Welcome back</h2><p class="muted">Sign in to your ID Link account.</p></div>
      <div class="stack-sm" style="gap:6px">
        <span style="font-size:14px;font-weight:500">Sign in as (demo)</span>
        <div class="role-switch">
          <button type="button" class="role-btn ${isPolice() ? 'on' : ''}" data-action="role" data-arg="police">Police Officer</button>
          <button type="button" class="role-btn ${!isPolice() ? 'on' : ''}" data-action="role" data-arg="health">Healthcare User</button>
        </div>
      </div>
      <label class="lbl">Email address<input id="email" class="inp" type="email" placeholder="Enter your email" value="${esc(state.email)}" data-bind="email"></label>
      <label class="lbl">Password<input id="pw" class="inp" type="password" placeholder="Enter your password" value="${esc(state.pw)}" data-bind="pw"></label>
      <div style="display:flex;justify-content:flex-end"><button type="button" class="link" data-action="auth" data-arg="forgot">Forgot password?</button></div>
      ${err}
      <button type="button" class="btn pri full" data-action="signIn">Sign in</button>
      <p class="small" style="text-align:center">New to ID Link? <button type="button" class="link" data-action="auth" data-arg="signup">Create account</button></p>`;
  } else if (state.auth === 'forgot') {
    form = `
      <div><h2>Reset password</h2><p class="muted">Enter your registered email to receive a reset link.</p></div>
      <label class="lbl">Email address<input id="email" class="inp" type="email" placeholder="Enter your email" value="${esc(state.email)}" data-bind="email"></label>
      ${state.forgotSent ? '<p class="notice">If this email is registered, a reset link has been sent. The link expires in 30 minutes.</p>' : ''}
      <button type="button" class="btn pri full" data-action="sendReset">Send reset link</button>
      <button type="button" class="link" data-action="auth" data-arg="signin">Back to sign in</button>`;
  } else {
    const su = state.su;
    form = `
      <div><h2>Create account</h2><p class="muted">For authorized police and healthcare personnel.</p></div>
      <label class="lbl">Full name<input id="su-name" class="inp" placeholder="Enter full name" value="${esc(su.name)}" data-bind="su.name"></label>
      <label class="lbl">Email address<input id="su-email" class="inp" type="email" placeholder="Enter your email" value="${esc(su.email)}" data-bind="su.email"></label>
      <label class="lbl">Organization<input id="su-org" class="inp" placeholder="e.g. Riyadh Police" value="${esc(su.org)}" data-bind="su.org"></label>
      <label class="lbl">Role<select class="inp" data-bind="su.role">${options([['police', 'Police Officer'], ['health', 'Healthcare User']], su.role)}</select></label>
      <label class="lbl">Password<input id="su-pw" class="inp" type="password" placeholder="At least 8 characters" value="${esc(su.pw)}" data-bind="su.pw"></label>
      ${err}
      <button type="button" class="btn pri full" data-action="createAccount">Create account</button>
      <button type="button" class="link" data-action="auth" data-arg="signin">Back to sign in</button>`;
  }

  return `
  <main class="login">
    <section class="intro">
      <span class="eyebrow">MISSING &amp; UNIDENTIFIED PERSONS</span>
      <h1>Missing &amp; unidentified person cases.</h1>
      <p>Register cases, compare information and review potential matches in one place.</p>
      <div class="steps">
        ${step('01', 'Register cases', 'Missing and unidentified persons')}
        ${step('02', 'Compare information', 'Photos and physical characteristics')}
        ${step('03', 'Review potential matches', 'Similarity scores and matching factors')}
      </div>
    </section>
    <section class="card auth-card">${form}</section>
  </main>
  <p class="footnote">For authorized police and healthcare personnel</p>`;
}

function sidebarView() {
  const items = [['dash', 'Dashboard'], ['cases', 'Cases']];
  if (isPolice()) items.push(['match', 'Matching']);
  items.push(['add', registerLabel()]);
  return `
  <nav class="sidebar" aria-label="Main">
    ${items.map(([key, label]) => `<button type="button" class="nav ${state.screen === key && !(key === 'add' && state.editId) ? 'on' : ''}" data-action="go" data-arg="${key}">${label}</button>`).join('')}
    <div class="spacer"></div>
    <button type="button" class="nav out" data-action="signOut">Sign out</button>
  </nav>`;
}

function dashboardView() {
  const cases = visibleCases();
  const missing = cases.filter(c => c.type === 'missing');
  const unid = cases.filter(c => c.type === 'unidentified');
  const pairs = allPairs();
  const potential = pairs.filter(p => p.score >= 60 && !state.decisions[p.key]);
  const notes = pairs.filter(p => p.score >= 60 && !state.decisions[p.key]);

  const markers = REGIONS.map(r => {
    const m = missing.filter(c => c.region === r).length;
    const u = unid.filter(c => c.region === r).length;
    const on = state.region === r;
    return `
      <button type="button" class="marker ${on ? 'on' : ''}" style="left:${POS[r][0]}%;top:${POS[r][1]}%" data-action="pickRegion" data-arg="${r}" aria-label="${r}: ${isPolice() ? m + ' missing, ' : ''}${u} unidentified">
        <span class="pins">${m ? `<span class="pin m">${m}</span>` : ''}${u ? `<span class="pin u">${u}</span>` : ''}</span>
        <span class="marker-name">${r}</span>
      </button>`;
  }).join('');

  const regionList = state.region === 'All' ? cases : cases.filter(c => c.region === state.region);
  const regionCases = regionList.map(c => `
      <button type="button" class="case-link" data-action="openCase" data-arg="${esc(c.id)}">
        <span class="dot ${c.type === 'missing' ? 'm' : 'u'}"></span><b>${esc(c.id)}</b><span>${typeLabel(c.type)}</span>
      </button>`).join('');

  let sidePanel;
  if (isPolice()) {
    sidePanel = `
    <section class="card stack-sm" style="gap:12px">
      <h2>Notifications</h2>
      ${notes.length === 0 ? '<p class="muted">No new notifications.</p>' : ''}
      ${notes.map(p => `
        <div class="note">
          <div class="note-title">New potential match</div>
          <div class="small">${p.mp} and ${p.up} · similarity ${p.score}%</div>
          <button type="button" class="btn full" data-action="review" data-arg="${p.mp}|${p.idx}">Review match</button>
        </div>`).join('')}
    </section>`;
  } else {
    sidePanel = `
    <section class="card stack-sm">
      <h2>Case status updates</h2>
      <p class="small">Track the status of unidentified-person cases.</p>
      ${unid.map(c => `<div class="row" style="gap:10px"><span style="font-size:14px;font-weight:600">${esc(c.id)}</span><span class="small">${esc(c.region)}</span><span style="margin-left:auto">${badge(c.status)}</span></div>`).join('')}
    </section>`;
  }

  return `
  <div class="stack">
    <div><h1>Dashboard</h1><p class="muted">${isPolice() ? 'An overview of cases and potential matches.' : 'An overview of registered cases and their status.'}</p></div>
    <div class="stats">
      ${isPolice()
        ? `<div class="card"><div class="stat-label">Missing persons</div><div class="stat-value">${missing.length}</div></div>
      <div class="card"><div class="stat-label">Unidentified persons</div><div class="stat-value">${unid.length}</div></div>
      <div class="card"><div class="stat-label">Potential matches</div><div class="stat-value">${potential.length}</div></div>`
        : `<div class="card"><div class="stat-label">Unidentified persons</div><div class="stat-value">${unid.length}</div></div>
      <div class="card"><div class="stat-label">Open cases</div><div class="stat-value">${unid.filter(c => c.status === 'Open').length}</div></div>
      <div class="card"><div class="stat-label">Matched cases</div><div class="stat-value">${unid.filter(c => c.status === 'Matched').length}</div></div>`}
    </div>
    <div class="dash-grid">
      <section class="card map-card">
        <div class="row between" style="align-items:flex-end">
          <div><h2>Cases by region</h2><div class="small">Saudi Arabia · select a region on the map</div></div>
          <label class="lbl" style="width:220px">Region<select class="inp" data-bind="region">${options([['All', 'All regions'], ...REGIONS], state.region)}</select></label>
        </div>
        <div class="map">
          <svg viewBox="0 0 600 340" aria-hidden="true"><path d="M160 32 L218 24 L300 70 L372 76 L396 116 L418 150 L438 182 L452 204 L512 204 L522 216 L472 256 L382 280 L302 300 L258 320 L240 296 L216 250 L190 202 L150 142 L118 96 L96 76 L126 60 Z" fill="#dcebe6" stroke="#7fa79c" stroke-width="2" stroke-linejoin="round"></path></svg>
          ${markers}
        </div>
        <div class="legend">${isPolice() ? '<span><i class="dot m"></i>Missing person</span>' : ''}<span><i class="dot u"></i>Unidentified person</span></div>
      </section>
      <div class="side-col">
        <section class="card stack-sm">
          <h2>${state.region === 'All' ? 'All regions' : state.region + ' cases'}</h2>
          <div class="small">${regionList.length} registered case${regionList.length === 1 ? '' : 's'}</div>
          ${regionCases}
        </section>
        ${sidePanel}
      </div>
    </div>
  </div>`;
}

function detailsView() {
  const v = byId(state.viewId);
  if (!v || !visibleCases().includes(v)) return '';
  const isM = v.type === 'missing';
  const fields = [
    ['Type', typeLabel(v.type)],
    ['Full name', v.name || 'Unknown'],
    ['Gender', v.gender || '—'],
    [isM ? 'Age' : 'Estimated age', v.age || '—'],
    ['Height (cm)', v.height || '—'],
    ['Clothing', v.clothing || '—'],
    ['Distinctive marks', v.marks || '—'],
    [isM ? 'Last-seen region' : 'Region found', v.region],
    [isM ? 'Last-seen date' : 'Date found', v.date || '—']
  ];
  if (!isM) fields.push(['Healthcare facility', v.facility || '—']);

  const statusControl = isPolice()
    ? `<div class="row" style="align-items:flex-end">
         <label class="lbl" style="width:220px">Case status<select class="inp" data-bind="newStatus">${options(STATUSES, state.newStatus)}</select></label>
         <button type="button" class="btn pri" data-action="updateStatus">Update status</button>
       </div>`
    : `<div class="stack-sm" style="gap:6px">
         <span style="font-size:14px;font-weight:500">Case status: ${badge(v.status)}</span>
         <span style="font-size:12px;color:var(--muted)">Only police officers can change the case status.</span>
       </div>`;

  return `
  <section class="card details">
    <div class="row between">
      <h2>Case details: ${esc(v.id)}</h2>
      <div class="row">
        ${canEdit(v) ? `<button type="button" class="btn" data-action="editCase" data-arg="${esc(v.id)}">Edit case</button>` : ''}
        <button type="button" class="btn" data-action="closeView">Close</button>
      </div>
    </div>
    <div class="details-body">
      <div class="photo">${personIcon(34)}${v.photo ? 'Case photo' : 'No photo'}</div>
      <div class="fields">
        ${fields.map(([k, val]) => `<div><div class="field-k">${k}</div><div class="field-v">${esc(val)}</div></div>`).join('')}
      </div>
    </div>
    <div class="details-foot">${statusControl}</div>
    ${canEdit(v) ? '' : `<span style="font-size:12px;color:var(--muted)">${isM ? 'Missing-person cases are registered and edited by police officers.' : 'Unidentified-person cases are registered and edited by healthcare users.'}</span>`}
  </section>`;
}

function casesView() {
  const q = state.q.trim().toLowerCase();
  const cases = visibleCases();
  const rows = cases.filter(c => {
    if (isPolice() && state.typeF !== 'All' && c.type !== state.typeF) return false;
    if (state.statusF !== 'All' && c.status !== state.statusF) return false;
    if (q && !c.id.toLowerCase().includes(q) && !c.name.toLowerCase().includes(q)) return false;
    return true;
  });

  return `
  <div class="stack">
    <div><h1>Cases</h1><p class="muted">${isPolice() ? 'Search, review and update registered cases.' : 'Search, review and update unidentified-person cases.'}</p></div>
    <div class="card filters">
      <label class="lbl">Search cases<input id="q" class="inp" placeholder="Case ID or person name" value="${esc(state.q)}" data-bind="q"></label>
      ${isPolice() ? `<label class="lbl">Case type<select class="inp" data-bind="typeF">${options([['All', 'All types'], ['missing', 'Missing person'], ['unidentified', 'Unidentified person']], state.typeF)}</select></label>` : ''}
      <label class="lbl">Status<select class="inp" data-bind="statusF">${options([['All', 'All statuses'], ...STATUSES], state.statusF)}</select></label>
    </div>
    ${detailsView()}
    <div class="row between">
      <h2 style="font-size:19px">Registered cases</h2>
      <button type="button" class="btn pri" data-action="go" data-arg="add">${registerLabel()}</button>
    </div>
    <div class="card table-card">
      <table>
        <thead><tr><th>Case ID</th><th>Type</th><th>Region</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${rows.map(c => `<tr><td>${esc(c.id)}</td><td>${typeLabel(c.type)}</td><td>${esc(c.region)}</td><td>${badge(c.status)}</td><td><button type="button" class="btn sm" data-action="openCase" data-arg="${esc(c.id)}">View</button></td></tr>`).join('')}
        </tbody>
      </table>
      ${rows.length === 0 ? '<p class="muted" style="margin:12px">No cases match your search.</p>' : ''}
    </div>
    <div class="small">Showing ${rows.length} of ${cases.length} cases</div>
  </div>`;
}

function addView() {
  const f = state.form;
  const editing = state.editId ? byId(state.editId) : null;
  // The form follows the case type: missing person (police) or unidentified person (healthcare)
  const police = editing ? editing.type === 'missing' : isPolice();
  const title = editing ? 'Edit Case: ' + esc(editing.id) : registerLabel();
  const sub = editing ? 'Update the case information. Matching runs again automatically after saving.' : 'Enter the available details and add a case photo.';
  return `
  <div class="stack">
    <div><h1>${title}</h1><p class="muted">${sub}</p></div>
    <section class="card form-card">
      <h2>Case information</h2>
      <div class="form-grid">
        ${police ? `<label class="lbl">Full name<input id="f-name" class="inp" placeholder="Enter full name" value="${esc(f.name)}" data-bind="form.name"></label>` : ''}
        <label class="lbl">${police ? 'Age' : 'Estimated age'}<input id="f-age" class="inp" type="number" placeholder="Enter age" value="${esc(f.age)}" data-bind="form.age"></label>
        <label class="lbl">Gender<select class="inp" data-bind="form.gender">${options(['Male', 'Female'], f.gender, 'Select gender')}</select></label>
        <label class="lbl">Height (cm)<input id="f-height" class="inp" type="number" placeholder="Enter height" value="${esc(f.height)}" data-bind="form.height"></label>
        <label class="lbl">Clothing<select class="inp" data-bind="form.clothing">${options(CLOTHING, f.clothing, 'Select clothing')}</select></label>
        <label class="lbl">Distinctive marks<select class="inp" data-bind="form.marks">${options(MARKS, f.marks, 'Select marks')}</select></label>
        <label class="lbl">${police ? 'Last-seen region' : 'Region found'}<select class="inp" data-bind="form.region">${options(REGIONS, f.region, 'Select region')}</select></label>
        <label class="lbl">${police ? 'Last-seen date' : 'Date found'}<input id="f-date" class="inp" type="date" value="${esc(f.date)}" data-bind="form.date"></label>
        ${!police ? `<label class="lbl">Healthcare facility<input class="inp" value="${esc((editing && f.facility) || state.facility)}" readonly tabindex="-1"><span class="hint">Taken automatically from your account</span></label>` : ''}
      </div>
      <div class="form-foot">
        <div class="upload">
          <span class="upload-title">Case photo</span>
          <div class="row">
            <button type="button" class="btn" data-action="togglePhoto">${state.photo ? 'Remove photo' : 'Upload photo'}</button>
            ${state.photo ? '<span class="upload-ok">case_photo.jpg added</span>' : ''}
          </div>
        </div>
        <div class="form-actions">
          ${state.formErr ? `<p class="error">${esc(state.formErr)}</p>` : ''}
          <div class="row">
            <button type="button" class="btn" style="width:120px" data-action="cancelAdd">Cancel</button>
            <button type="button" class="btn pri" style="width:140px" data-action="saveCase">${editing ? 'Save changes' : 'Save case'}</button>
          </div>
        </div>
      </div>
    </section>
  </div>`;
}

function matchView() {
  const missing = state.cases.filter(c => c.type === 'missing');
  const list = sortedMatches();
  const pickIdx = Math.min(state.pick, Math.max(list.length - 1, 0));
  const cur = list[pickIdx];
  const mp = byId(state.matchCase) || {};
  const up = cur ? (byId(cur.up) || {}) : {};
  const curDec = cur ? (state.decisions[state.matchCase + '|' + cur.up] || '') : '';

  let body = '';
  if (state.searched && list.length === 0) {
    body = `<section class="card"><p class="muted">No similar cases found for ${esc(state.matchCase)}. The case stays open and will be compared again when new cases are registered.</p></section>`;
  } else if (state.searched) {
    const results = list.map((m, i) => {
      const dec = state.decisions[state.matchCase + '|' + m.up] || '';
      const region = byId(m.up) ? byId(m.up).region : '';
      return `
        <button type="button" class="result ${i === pickIdx ? 'on' : ''}" data-action="pickResult" data-arg="${i}">
          <span class="rank">#${i + 1}</span>
          <span class="result-id">${esc(m.up)}</span>
          <span class="small">${esc(region)}</span>
          <span class="result-end">
            ${dec ? `<span class="decision ${dec.toLowerCase()}">${dec}</span>` : ''}
            <span class="score">Similarity: ${m.score}%</span>
          </span>
        </button>`;
    }).join('');

    body = `
    <div class="stack" style="gap:16px">
      <section class="card stack-sm" style="gap:8px">
        <h2 style="font-size:17px;margin-bottom:4px">Potential matches (ranked by similarity)</h2>
        ${results}
      </section>
      <div class="pair">
        <section class="card person">
          <h2>Missing person</h2>
          <div class="person-body">
            <div class="photo sm">${personIcon(30)}Case photo</div>
            <div class="person-info"><strong>${esc(mp.id)}</strong><span>${esc(mp.name)}</span><span>Gender: ${esc(mp.gender)}</span><span>Age: ${esc(mp.age)}</span><span>Height: ${esc(mp.height)} cm</span><span>Region: ${esc(mp.region)}</span></div>
          </div>
          <button type="button" class="link" style="align-self:flex-start" data-action="openCase" data-arg="${esc(mp.id)}">View case details</button>
        </section>
        <section class="card person">
          <h2>Unidentified person</h2>
          <div class="person-body">
            <div class="photo sm">${personIcon(30)}Case photo</div>
            <div class="person-info"><strong>${esc(up.id)}</strong><span>${esc(up.facility)}</span><span>Gender: ${esc(up.gender)}</span><span>Estimated age: ${esc(up.age)}</span><span>Height: ${esc(up.height)} cm</span><span>Region: ${esc(up.region)}</span></div>
          </div>
          <button type="button" class="link" style="align-self:flex-start" data-action="openCase" data-arg="${esc(up.id)}">View case details</button>
        </section>
      </div>
      <section class="card factors">
        <span class="factors-title">Main matching factors</span>
        ${(cur ? cur.factors : []).map(x => `<span class="chip">${esc(x)}</span>`).join('')}
      </section>
      <div class="row" style="justify-content:flex-end">
        ${curDec
          ? `<span class="decided">This match was ${curDec.toLowerCase()}.</span>`
          : `<button type="button" class="btn" style="width:150px" data-action="rejectMatch">Reject match</button>
             <button type="button" class="btn pri" style="width:160px" data-action="confirmMatch">Confirm match</button>`}
      </div>
    </div>`;
  }

  return `
  <div class="stack" style="gap:16px">
    <div><h1>Matching Results</h1><p class="muted">Review potential matches and the main matching factors.</p></div>
    <section class="card match-bar">
      <div class="stack-sm" style="gap:8px">
        <label class="lbl" style="width:260px">Selected case<select class="inp" data-bind="matchCase">${options(missing.map(c => [c.id, c.id + ' · ' + c.name]), state.matchCase)}</select></label>
        <span class="small">${mp.id ? 'Missing person · ' + esc(mp.region) + ' · ' + esc(mp.status) : ''}</span>
      </div>
      <button type="button" class="btn pri" style="width:160px" data-action="findMatches">Find matches</button>
    </section>
    ${body}
  </div>`;
}

function appView() {
  const screens = { dash: dashboardView, cases: casesView, add: addView, match: matchView };
  const back = state.hist.length
    ? `<button type="button" class="btn back-btn" data-action="back"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"></path></svg>Back</button>`
    : '';
  return `
  <div class="shell">
    ${sidebarView()}
    <main class="main">${back}${(screens[state.screen] || dashboardView)()}</main>
  </div>`;
}

// ---------- Render ----------
function render() {
  // Remember which text box had focus so typing is not interrupted by the redraw
  const active = document.activeElement;
  const focusId = active && active.id ? active.id : null;
  let caret = null;
  try { caret = focusId ? active.selectionStart : null; } catch (e) { caret = null; }

  app.innerHTML = `
    <div class="page">
      ${headerView()}
      ${state.screen === 'login' ? loginView() : appView()}
    </div>
    ${state.toast ? `<div class="toast" role="status">${esc(state.toast)}</div>` : ''}`;

  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) {
      el.focus();
      try { if (caret !== null) el.setSelectionRange(caret, caret); } catch (e) { /* not a text input */ }
    }
  }
}

// ---------- Button actions ----------
const actions = {
  role: r => set({ role: r }),
  auth: mode => set({ auth: mode, loginErr: '', forgotSent: false }),

  signIn() {
    if (!state.email.trim() || !state.pw) return set({ loginErr: 'Enter your email and password.' });
    set({ screen: 'dash', loginErr: '', pw: '', hist: [] });
  },

  sendReset() {
    if (state.email.trim()) set({ forgotSent: true });
  },

  createAccount() {
    const u = state.su;
    if (!u.name.trim() || !u.email.trim() || !u.org.trim()) return set({ loginErr: 'Fill in all fields.' });
    if (u.pw.length < 8) return set({ loginErr: 'Password must be at least 8 characters.' });
    set({ role: u.role, facility: u.role === 'health' ? u.org.trim() : state.facility, screen: 'dash', auth: 'signin', loginErr: '', hist: [] });
    flash('Account created. Welcome to ID Link, ' + u.name.trim() + '.');
  },

  signOut: () => set({ screen: 'login', auth: 'signin', email: '', pw: '', viewId: null, hist: [] }),
  go(screen) {
    // Opening the register screen from the menu always starts a new, empty case
    if (screen === 'add') return nav('add', { editId: null, form: { ...EMPTY_FORM }, photo: false, formErr: '' });
    nav(screen, { formErr: '', editId: null });
  },

  editCase(id) {
    const c = byId(id);
    if (!canEdit(c)) return flash('You can only edit ' + (isPolice() ? 'missing-person' : 'unidentified-person') + ' cases.');
    const form = {};
    Object.keys(EMPTY_FORM).forEach(k => { form[k] = c[k] == null ? '' : String(c[k]); });
    nav('add', { editId: id, form, photo: !!c.photo, formErr: '' });
  },

  back() {
    const h = state.hist.slice();
    const prev = h.pop();
    set({ hist: h, screen: prev, viewId: prev === 'cases' ? state.viewId : null, formErr: '' });
  },

  pickRegion: r => set({ region: state.region === r ? 'All' : r }),
  openCase: id => openCase(id),
  closeView: () => set({ viewId: null }),

  review(arg) {
    const [mp, idx] = arg.split('|');
    nav('match', { matchCase: mp, searched: true, pick: Number(idx) });
  },

  updateStatus() {
    const id = state.viewId;
    state.cases = state.cases.map(c => (c.id === id ? { ...c, status: state.newStatus } : c));
    flash(id + ' status updated to ' + state.newStatus + '.');
  },

  togglePhoto: () => set({ photo: !state.photo, formErr: '' }),
  cancelAdd() {
    const id = state.editId;
    if (id) return nav('cases', { editId: null, viewId: id, form: { ...EMPTY_FORM }, photo: false, formErr: '' });
    nav('dash', { form: { ...EMPTY_FORM }, photo: false, formErr: '' });
  },

  saveCase() {
    const f = state.form;
    const editing = state.editId ? byId(state.editId) : null;
    const police = editing ? editing.type === 'missing' : isPolice();
    const need = police
      ? [['name', 'full name'], ['gender', 'gender'], ['region', 'last-seen region'], ['date', 'last-seen date']]
      : [['gender', 'gender'], ['region', 'region found'], ['date', 'date found']];
    const missingFields = need.filter(([k]) => !String(f[k] || '').trim()).map(([, label]) => label);
    if (missingFields.length) return set({ formErr: 'Please enter: ' + missingFields.join(', ') + '.' });
    if (!state.photo) return set({ formErr: 'Please upload a case photo.' });

    if (editing) {
      const id = editing.id;
      state.cases = state.cases.map(c => (c.id === id ? {
        ...c, name: police ? f.name.trim() : 'Unknown',
        gender: f.gender, age: f.age, height: f.height, clothing: f.clothing, marks: f.marks,
        region: f.region, date: f.date, facility: police ? '' : (editing.facility || state.facility)
      } : c));
      nav('cases', { editId: null, form: { ...EMPTY_FORM }, photo: false, formErr: '', viewId: id, newStatus: byId(id).status });
      return flash(id + ' updated. Matching has restarted in the background.');
    }

    const prefix = police ? 'MP' : 'UP';
    const n = state.cases.filter(c => c.id.startsWith(prefix)).length + 1;
    const id = prefix + '-' + String(n).padStart(3, '0');
    const newCase = {
      id, type: police ? 'missing' : 'unidentified',
      name: police ? f.name.trim() : 'Unknown',
      gender: f.gender, age: f.age, height: f.height, clothing: f.clothing, marks: f.marks,
      region: f.region, date: f.date, status: 'Open', facility: police ? '' : state.facility, photo: true
    };
    state.cases = state.cases.concat([newCase]);
    nav('cases', { editId: null, form: { ...EMPTY_FORM }, photo: false, formErr: '', viewId: id, newStatus: 'Open' });
    flash(id + ' registered. Automatic matching has started.');
  },

  findMatches: () => set({ searched: true, pick: 0 }),
  pickResult: i => set({ pick: Number(i) }),

  confirmMatch() {
    const cur = sortedMatches()[Math.min(state.pick, sortedMatches().length - 1)];
    const ids = [state.matchCase, cur.up];
    state.decisions = { ...state.decisions, [state.matchCase + '|' + cur.up]: 'Confirmed' };
    state.cases = state.cases.map(c => (ids.includes(c.id) ? { ...c, status: 'Matched' } : c));
    flash('Match confirmed: ' + state.matchCase + ' and ' + cur.up + ' are now marked as Matched.');
  },

  rejectMatch() {
    const cur = sortedMatches()[Math.min(state.pick, sortedMatches().length - 1)];
    state.decisions = { ...state.decisions, [state.matchCase + '|' + cur.up]: 'Rejected' };
    flash('Match rejected: ' + state.matchCase + ' and ' + cur.up + ' stay open.');
  }
};

// ---------- Event wiring (one listener for the whole page) ----------
app.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el.dataset.arg);
});

function bindValue(e) {
  const el = e.target;
  const path = el.dataset && el.dataset.bind;
  if (!path) return;
  const [key, sub] = path.split('.');
  if (sub) state[key] = { ...state[key], [sub]: el.value };
  else state[key] = el.value;

  // Clear old error messages while the user fixes the form
  if (key === 'form') state.formErr = '';
  if (key === 'su' || key === 'email' || key === 'pw') state.loginErr = '';
  if (key === 'matchCase') { state.searched = false; state.pick = 0; }

  // Text boxes: keep typing smooth - only redraw the live search, and just hide old errors
  if (el.tagName === 'INPUT' && key !== 'q') {
    app.querySelectorAll('.error').forEach(n => n.remove());
    return;
  }
  render();
}
app.addEventListener('input', bindValue);
app.addEventListener('change', e => { if (e.target.tagName === 'SELECT') bindValue(e); });

// Press Enter in the sign-in form to sign in
app.addEventListener('keydown', e => {
  if (e.key === 'Enter' && state.screen === 'login' && state.auth === 'signin' && e.target.tagName === 'INPUT') actions.signIn();
});

render();

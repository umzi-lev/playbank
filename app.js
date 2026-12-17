'use strict';

/* ---------- Bank styles ---------- */
// Original fictional banks. l = hero layout, d = dark
const T = {
  fern: {n:'Fernhill', s:'Calm, classic', bg:'#f3f5f0', card:'#fff', ink:'#17231c', mute:'#5d6a62', line:'#e0e6de', accent:'#14694a', r:18, l:'solid', font:'system-ui,"Segoe UI",sans-serif'},
  volt: {n:'Voltline', s:'Dark, neon', d:1, bg:'#0e1012', card:'#191c20', ink:'#f2f5f3', mute:'#9ba5a1', line:'#2a2f34', accent:'#c6f24e', r:24, l:'center', font:'"Trebuchet MS",system-ui,sans-serif'},
  marlow: {n:'Marlow & Pike', s:'Private bank', bg:'#f5f3f4', card:'#fff', ink:'#2a1520', mute:'#75616b', line:'#e7dfe3', accent:'#641f3d', r:4, l:'plain', font:'system-ui,"Segoe UI",sans-serif', head:'Georgia,serif'},
  pebble: {n:'Pebble', s:'Soft, friendly', bg:'#fdeee8', card:'#fff', ink:'#3b1d16', mute:'#80605a', line:'#f5dcd3', accent:'#c8402a', r:28, l:'center', font:'"Trebuchet MS",system-ui,sans-serif'},
  orbit: {n:'Orbit One', s:'Midnight, glossy', d:1, bg:'#10142b', card:'#1b2142', ink:'#f1f3ff', mute:'#a6add0', line:'#2d3560', accent:'#8fa2ff', r:16, l:'solid', font:'system-ui,"Segoe UI",sans-serif'},
  ledger: {n:'Ledgerly', s:'Dense, data-first', bg:'#fff', card:'#fff', ink:'#111', mute:'#5c5c5c', line:'#d9d9d9', accent:'#1f4fd8', r:6, l:'plain', font:'Verdana,system-ui,sans-serif'}
};

/* ---------- Small helpers ---------- */
const KEY = 'playbank.v1';
const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const icon = k => (k && globalThis.ICONS?.[k]) || '';
const css = u => u ? `background-image:url(${u})` : '';
const sum = (list, f) => list.reduce((t, x) => t + f(x), 0);
const r2 = n => Math.round(n * 100) / 100 || 0;
const initials = n => esc(String(n || '?').trim().split(/\s+/).map(w => [...w][0] || '').join('').slice(0, 2).toUpperCase());
// Local date, n days ago, as YYYY-MM-DD
const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
function dayLabel(d) {
  if (d === day(0)) return 'Today';
  if (d === day(1)) return 'Yesterday';
  const o = {weekday:'short', month:'short', day:'numeric'};
  if (d.slice(0, 4) !== day(0).slice(0, 4)) o.year = 'numeric';
  return new Date(d + 'T12:00').toLocaleDateString('en-US', o);
}

/* ---------- Color ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = h => { const c = rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const hex6 = h => h.length === 4 ? h.replace(/\w/g, c => c + c) : h;
// Text color for on top of the accent
const on = h => contrast(h, '#ffffff') >= 4.5 ? '#fff' : contrast(h, '#111111') >= 4.5 ? '#111' : '#000';
// The color, nudged toward the ink color until it reaches the ratio against every given surface
function readable(color, ink, surfaces, ratio) {
  const a = rgb(color), b = rgb(hex6(ink));
  for (let k = 0; k <= 1.001; k += .05) {
    const c = '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
    if (surfaces.every(s => contrast(c, hex6(s)) >= ratio)) return c;
  }
  return ink;
}

/* ---------- Data ---------- */
function seed() {
  const a = uid(), b = uid(), c = uid();
  const t = (acc, name, amt, n) => ({id:uid(), acc, name, amt, date:day(n), img:''});
  return {
    theme:'fern', bank:'', user:'Alex Morgan', accent:'', avatar:'', cardArt:'', bg:'', hide:false, digits:'4821', exp:'09/30',
    accounts: [{id:a, name:'Everyday checking', bal:12480.55}, {id:b, name:'Rainy day savings', bal:48200}, {id:c, name:'Travel fund', bal:3650.2}],
    tx: [t(a, 'Corner Bakery', -14.8, 0), t(a, 'Paycheck', 4200, 1), t(a, 'City Transit', -32.5, 2), t(a, 'Green Grocer', -96.14, 3), t(b, 'Interest', 41.07, 5), t(a, 'Cinema night', -28, 6)],
    hold: [{id:uid(), name:'Northwind Robotics', sym:'NWR', qty:40, price:182.4, chg:2.3}, {id:uid(), name:'Solstice Energy', sym:'SLST', qty:120, price:36.75, chg:-1.1}, {id:uid(), name:'Mooncoin', sym:'MOON', qty:2500, price:1.18, chg:8.6}]
  };
}
const num = v => Number.isFinite(+v) ? +v : 0;
const str = (v, d = '') => typeof v === 'string' ? v.slice(0, 80) : d;
const img = v => typeof v === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : '';
const capped = v => Math.max(-1e15, Math.min(1e15, num(v)));
// A real calendar date: 2026-02-30 does not survive the round trip
const isDate = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v + 'T00:00Z')) && new Date(v + 'T00:00Z').toISOString().slice(0, 10) === v;
// Validates saved data and imported backups. Throws when the shape is wrong.
function clean(o) {
  if (!o || !Array.isArray(o.accounts) || !Array.isArray(o.tx) || !Array.isArray(o.hold)) throw Error('bad');
  const ids = new Set();
  const accounts = o.accounts.map(a => {
    const id = typeof a?.id === 'string' && /^\w+$/.test(a.id) && !ids.has(a.id) ? a.id : uid();
    ids.add(id);
    return {id, name:str(a?.name, 'Account'), bal:capped(a?.bal)};
  });
  return {
    theme: Object.hasOwn(T, o.theme) ? o.theme : 'fern', bank:str(o.bank), user:str(o.user),
    accent: /^#[0-9a-f]{6}$/i.test(o.accent) ? o.accent : '',
    avatar:img(o.avatar), cardArt:img(o.cardArt), bg:img(o.bg), hide:!!o.hide, digits:str(o.digits, '0000'), exp:str(o.exp), accounts,
    tx: o.tx.filter(t => t && typeof t === 'object').map(t => ({id:uid(), acc:ids.has(t.acc) ? t.acc : accounts[0]?.id || '', name:str(t.name), amt:capped(t.amt), date:isDate(t.date) ? t.date : day(0), img:img(t.img)})),
    hold: o.hold.filter(h => h && typeof h === 'object').map(h => ({id:uid(), name:str(h.name), sym:str(h.sym), qty:capped(h.qty), price:capped(h.price), chg:Math.max(-99.99, num(h.chg))}))
  };
}
// First run means nothing was ever saved; broken saved data falls back to the sample without the welcome.
function load() {
  let saved;
  try { saved = localStorage.getItem(KEY); } catch { return {data:seed(), firstRun:false}; }
  if (saved === null) return {data:seed(), firstRun:true};
  try { return {data:clean(JSON.parse(saved)), firstRun:false}; } catch { return {data:seed(), firstRun:false}; }
}

/* ---------- App state ---------- */
const {data, firstRun} = load();
let S = data;
let tab = 'Home';
let openId = null;       // account shown in the detail view, if any
let homeScroll = 0;      // where to return to when leaving the detail view
let range = '1D';
const filters = {home:{q:'', dir:'all'}, account:{q:'', dir:'all'}};
const filter = () => openId ? filters.account : filters.home;
const acct = id => S.accounts.find(a => a.id === id);
const total = () => sum(S.accounts, a => a.bal);
const bankName = () => S.bank || T[S.theme].n;

const FULL = 'Storage is full, so this change will not survive a reload. Remove an image.';
let toastTimer;
function toast(m) {
  $('#toast').textContent = m;
  $('#toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 2800);
}
function save() {
  let ok = true;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { ok = false; toast(FULL); }
  render();
  return ok;
}

/* ---------- Money ---------- */
// Every amount on screen goes through money() or signed(), so hiding balances covers all of them.
const usd = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
const money = n => S.hide ? '$••••' : usd.format(r2(n));
const signed = n => (!S.hide && r2(n) > 0 ? '+' : '') + money(n);
const pct = n => (r2(n) > 0 ? '+' : '') + r2(n) + '%';

// Amount fields show "$1,234.50" while typing. max = whole digits allowed; neg allows a minus sign.
function formatAmount(raw, {max = 9, neg = false} = {}) {
  raw = String(raw);
  const s = raw.replace(/[^\d.]/g, ''), dot = s.indexOf('.'), minus = neg && raw.includes('-') ? '-' : '';
  const whole = (dot < 0 ? s : s.slice(0, dot)).replace(/^0+(?=\d)/, '').slice(0, max);
  const cents = dot < 0 ? '' : '.' + s.slice(dot + 1).replace(/\./g, '').slice(0, 2);
  return whole || cents ? minus + '$' + (whole || '0').replace(/\B(?=(\d{3})+$)/g, ',') + cents : minus;
}
const parseAmount = s => (String(s).includes('-') ? -1 : 1) * num(String(s).replace(/[^\d.]/g, '')) || 0;
const amountRules = input => ({max:+input.dataset?.max || 9, neg:input.dataset?.neg !== undefined});
// Reformat in place, keeping the caret next to the same digit
function tidyAmount(input) {
  const typed = s => s.replace(/[^\d.]/g, '').length;
  let after = typed(input.value.slice(input.selectionStart ?? input.value.length)), at;
  input.value = formatAmount(input.value, amountRules(input));
  for (at = input.value.length; at > 0 && after > 0; at--) if (/[\d.]/.test(input.value[at - 1])) after--;
  input.setSelectionRange(at, at);
  input.style?.setProperty('--len', Math.max(input.value.length, 2)); // lets the stylesheet shrink long amounts
}
// Where the phone's region writes 1,5 for one and a half, its keypad's comma is the decimal point.
// Elsewhere (US and similar) a typed comma is a thousands separator, which formatting adds anyway.
const DECIMAL_COMMA = (() => {
  try { return new Intl.NumberFormat(navigator.language).formatToParts(1.5).find(p => p.type === 'decimal')?.value === ','; }
  catch { return false; }
})();
// Keys the browser would get wrong in a formatted amount (runs on beforeinput)
function amountKeys(e) {
  const input = e.target, {value, selectionStart:at, selectionEnd:end} = input;
  if (DECIMAL_COMMA && e.inputType === 'insertText' && e.data === ',') {
    // With a point already there, a second decimal comma is ignored.
    e.preventDefault();
    if (!value.includes('.')) { input.setRangeText('.', at, end, 'end'); tidyAmount(input); }
  } else if (at === end && e.inputType === 'deleteContentBackward' && at > 1 && value[at - 1] === ',') {
    // Backspace just after a thousands comma deletes the digit before it.
    e.preventDefault();
    input.setRangeText('', at - 2, at - 1, 'end');
    tidyAmount(input);
  } else if (at === end && e.inputType === 'deleteContentForward' && value[at] === ',') {
    e.preventDefault();
    input.setRangeText('', at + 1, at + 2, 'start');
    tidyAmount(input);
  }
}
function amountField(input) {
  input.addEventListener('beforeinput', amountKeys);
  input.addEventListener('input', () => tidyAmount(input));
}

/* ---------- Activity ---------- */
const TX_ICONS = [
  ['transfer', /^transfer /i], ['paycheck', /pay ?check|payroll|salary|wages/i], ['piggy', /interest|saving/i],
  ['food', /baker|grocer|coffee|caf[eé]|lunch|dinner|breakfast|restaurant|pizza|burger|food/i],
  ['car', /transit|taxi|\bgas\b|fuel|parking|\bride\b|train|\bbus\b|\bcar\b/i],
  ['plane', /flight|travel|hotel|trip|holiday|vacation/i], ['bag', /shop|store|mall|cloth|gift/i],
  ['send', /^payment$/i], ['deposit', /^deposit$/i]
];
const txIcon = name => icon(TX_ICONS.find(([, re]) => re.test(name))?.[0]);
const acctIcon = name => icon(/sav|rainy|nest/i.test(name) ? 'piggy' : /travel|trip|holiday|vacation/i.test(name) ? 'plane' : 'bank');

// Newest day first; within a day, the most recently added first.
function findTx({acc, q, dir}) {
  const find = q.trim().toLowerCase();
  if (S.hide) dir = 'all'; // money in vs out stays private while hidden
  const matches = x => !find || x.name.toLowerCase().includes(find) || dayLabel(x.date).toLowerCase().includes(find)
    || (!S.hide && usd.format(Math.abs(x.amt)).includes(find)); // never searchable by amount while hidden
  return S.tx.filter(x => (!acc || x.acc === acc) && (dir === 'all' || (dir === 'in' ? x.amt > 0 : x.amt < 0)) && matches(x))
    .reverse().sort((a, b) => b.date.localeCompare(a.date));
}
function byDay(list) {
  const days = new Map();
  for (const x of list) days.has(x.date) ? days.get(x.date).push(x) : days.set(x.date, [x]);
  return [...days];
}

/* ---------- Portfolio chart (simulated) ---------- */
const RANGES = {
  '1D': {n:48, swing:0, rough:.012, label:'today'},
  '1W': {n:42, swing:.05, rough:.03, label:'past week'},
  '1M': {n:60, swing:.1, rough:.06, label:'past month'},
  '1Y': {n:72, swing:.32, rough:.16, label:'past year'}
};
// Repeatable random numbers from a text seed
function randomFrom(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => {
    h = h + 0x6D2B79F5 | 0;
    let t = Math.imul(h ^ h >>> 15, 1 | h);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const portfolio = () => ({
  value: sum(S.hold, h => h.qty * h.price),
  today: sum(S.hold, h => h.qty * (h.price - h.price / (1 + h.chg / 100)))
});
// The same holdings always give the same shape. It ends at the current value; 1D starts at yesterday's value.
function series(key) {
  const {value, today} = portfolio(), {n, swing, rough} = RANGES[key];
  const rand = randomFrom(key + '|' + S.hold.map(h => h.name + '/' + h.sym).sort().join('|'));
  const change = key === '1D' ? today : value - value / (1 + swing * (rand() * 1.6 - .6));
  const walk = [0];
  for (let i = 1; i <= n; i++) walk.push(walk[i - 1] + rand() - .5);
  const noise = Math.abs(value) * rough / Math.sqrt(n);
  return walk.map((w, i) => i === n ? value : value - change * (1 - i / n) + (w - walk[n] * i / n) * noise);
}
function chart(points) {
  const W = 320, H = 120, pad = 8, lo = Math.min(...points), span = Math.max(...points) - lo;
  const xy = points.map((p, i) => [i / (points.length - 1) * W, span ? H - pad - (p - lo) / span * (H - 2 * pad) : H / 2].map(v => v.toFixed(1)).join(' '));
  const line = 'M' + xy.join('L');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">`
    + `<path class="area" d="${line}L${W} ${H}L0 ${H}Z" fill="currentColor" fill-opacity=".14"/>`
    + `<path class="line" d="${line}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}

/* ---------- Shared markup ---------- */
const chev = () => `<span class="chev">${icon('chevron')}</span>`;
const act = (a, ic, label, id, k) => `<button data-a="${a}"${id ? ` data-id="${id}"` : ''}${k ? ` data-k="${k}"` : ''}><span class="ai">${icon(ic)}</span><span>${label}</span></button>`;
// Big amounts tell the stylesheet their length so long numbers can shrink to fit
const big = text => `class="big" style="--len:${text.length}">${text}`;
const amt = (text, cls = '') => `<span class="amt${cls ? ' ' + cls : ''}" style="--len:${text.length}">${text}`;
const empty = (ic, title, text) => `<div class="empty">${icon(ic)}<b>${title}</b><p class="mute">${text}</p></div>`;
const themeGrid = () => `<div class="themes">${Object.entries(T).map(([k, t]) => `<button type="button" data-a="theme" data-k="${k}" aria-pressed="${S.theme === k}" style="background:${t.bg};color:${t.ink};border-color:${t.accent};font-family:${esc(t.head || t.font)}"><b>${esc(t.n)}</b><small>${t.s}</small></button>`).join('')}</div>`;

function txRow(x) {
  return `<button class="row" data-a="tx" data-id="${x.id}"><span class="ic" style="${css(x.img)}">${x.img ? '' : txIcon(x.name) || initials(x.name)}</span>`
    + `<span class="g"><b>${esc(x.name)}</b>${openId ? '' : `<span class="mute">${esc(acct(x.acc)?.name)}</span>`}</span>`
    + `${amt(signed(x.amt), x.amt > 0 && !S.hide ? 'up' : '')}</span>${chev()}</button>`;
}
function txList() {
  const list = findTx({acc:openId, ...filter()});
  if (!list.length) return empty('search', 'No matches', 'Try another search or filter.');
  return byDay(list).map(([d, rows]) => `<h3 class="day">${dayLabel(d)}</h3>${rows.map(txRow).join('')}`).join('');
}
const DIRS = {all:'All', in:'Money in', out:'Money out'};
function activity() {
  const f = filter(), any = S.tx.some(x => !openId || x.acc === openId);
  return `<section class="panel"><div class="hd"><h2>Activity</h2><button class="lk" data-a="tx" aria-label="Add transaction">Add</button></div>
    ${any ? `<label class="search">${icon('search')}<input type="search" id="q" value="${esc(f.q)}" placeholder="Search activity" aria-label="Search activity" autocomplete="off" enterkeyhint="search"></label>
    ${S.hide ? '' : `<div class="chips" role="group" aria-label="Filter activity">${Object.entries(DIRS).map(([k, n]) => `<button data-a="dir" data-k="${k}" aria-pressed="${f.dir === k}">${n}</button>`).join('')}</div>`}
    <div id="list">${txList()}</div>` : empty('transfer', 'No activity yet', 'Add a transaction, or try a deposit.')}</section>`;
}
// Search and filters replace only the list, so the search box keeps its focus and caret.
function updateList() {
  $('#list').innerHTML = txList();
  for (const b of document.querySelectorAll('.chips [data-a="dir"]')) b.setAttribute('aria-pressed', b.dataset.k === filter().dir);
}

/* ---------- Screens ---------- */
const NAV = {Home:'home', Card:'card', Invest:'chart', Customize:'sliders'};
const V = {
  Home() {
    return `<section class="panel hero ${T[S.theme].l}"><span class="mute">Total balance</span>
      <button data-a="total" aria-label="Total balance ${S.hide ? 'hidden' : money(total())}. Edit" ${big(money(total()))}</button>
      <span class="mute">Tap the balance to change it</span></section>
    <div class="acts">${act('move', 'transfer', 'Transfer')}${act('pay', 'send', 'Pay')}${act('dep', 'deposit', 'Deposit')}${S.hide ? act('hide', 'eye', 'Show') : act('hide', 'eyeoff', 'Hide')}</div>
    <section class="panel"><div class="hd"><h2>Accounts</h2><button class="lk" data-a="acc" aria-label="Add account">Add</button></div>
      ${S.accounts.map(a => `<button class="row" data-a="open" data-id="${a.id}"><span class="ic">${acctIcon(a.name) || initials(a.name)}</span><span class="g"><b>${esc(a.name)}</b></span>${amt(money(a.bal))}</span>${chev()}</button>`).join('') || empty('bank', 'No accounts yet', 'Add one to get started.')}</section>
    ${activity()}`;
  },
  Account() {
    const a = acct(openId);
    return `<button class="back lk" data-a="back">${icon('back') || icon('chevron')}<span>Home</span></button>
    <section class="panel hero ${T[S.theme].l}"><span class="mute">${esc(a.name)}</span>
      <button data-a="acc" data-id="${a.id}" aria-label="${esc(a.name)} balance ${S.hide ? 'hidden' : money(a.bal)}. Edit" ${big(money(a.bal))}</button>
      <span class="mute">Tap the balance to change it</span></section>
    <div class="acts">${act('move', 'transfer', 'Transfer')}${act('pay', 'send', 'Pay')}${act('dep', 'deposit', 'Deposit')}${act('acc', 'sliders', 'Edit', a.id, 'edit')}</div>
    ${activity()}`;
  },
  Card() {
    return `<div class="plastic ${S.cardArt ? 'art' : ''}" style="${css(S.cardArt)}"><div><b>${esc(bankName())}</b><span class="sim">Simulated</span></div><span class="num">•••• •••• •••• ${esc(S.digits)}</span><div><span>${esc(S.user)}</span><span>${esc(S.exp)}</span></div></div>
    <section class="panel"><h2>Card details</h2><div class="bar"><button class="btn" data-a="pick" data-k="cardArt">${S.cardArt ? 'Replace art' : 'Upload art'}</button><button class="btn alt" data-a="card">Edit details</button>${S.cardArt ? '<button class="btn del" data-a="clr" data-k="cardArt">Remove art</button>' : ''}</div></section>`;
  },
  Invest() {
    const {value} = portfolio(), {label} = RANGES[range];
    const points = series(range), change = value - points[0], rate = points[0] ? change / Math.abs(points[0]) * 100 : 0;
    // While hidden, the chart is a flat line with no data behind it.
    const spark = S.hide
      ? `<div class="spark" role="img" aria-label="Chart hidden">${chart([0, 0])}</div>`
      : `<div class="spark ${change < 0 ? 'down' : 'up'}" role="img" aria-label="Simulated portfolio value, ${label}: from ${money(points[0])} to ${money(value)}">${chart(points)}</div>`;
    const seg = `<div class="seg" role="group" aria-label="Chart range">${Object.entries(RANGES).map(([k, r]) => `<button data-a="range" data-k="${k}" aria-pressed="${range === k}" aria-label="${r.label}">${k}</button>`).join('')}</div>`;
    return `<section class="panel hero ${T[S.theme].l}"><span class="mute">Portfolio value</span><span ${big(money(value))}</span><span>${S.hide ? 'Change hidden' : `${signed(change)} (${pct(rate)}) ${label}`}</span></section>
    ${S.hold.length ? `<section class="panel">${spark}${seg}</section>` : ''}
    <section class="panel"><div class="hd"><h2>Holdings</h2><button class="lk" data-a="hold" aria-label="Add holding">Add</button></div>
      ${S.hold.map(h => `<button class="row" data-a="hold" data-id="${h.id}"><span class="ic">${initials(h.sym || h.name)}</span><span class="g"><b>${esc(h.name)}</b><span class="mute">${S.hide ? '••••' : h.qty.toLocaleString('en-US')} ${esc(h.sym)}</span></span>${amt(money(h.qty * h.price))}<br><span class="${h.chg < 0 ? 'down' : 'up'}">${pct(h.chg)}</span></span>${chev()}</button>`).join('') || empty('chart', 'No holdings yet', 'Add one to see your chart.')}</section>`;
  },
  Customize() {
    const images = [['avatar', 'Profile photo'], ['cardArt', 'Card art'], ['bg', 'App background']];
    return `<section class="panel"><h2>Bank style</h2>${themeGrid()}</section>
    <section class="panel"><div class="hd"><h2>Names and color</h2><button class="lk" data-a="prof" aria-label="Edit names and color">Edit</button></div><p class="mute">${esc(S.user)} at ${esc(bankName())}</p></section>
    <section class="panel"><h2>Your images</h2>${images.map(([k, n]) => `<div class="up-row"><span>${n}</span>${S[k] ? `<button class="lk" data-a="clr" data-k="${k}" aria-label="Remove ${n}">Remove</button>` : ''}<button class="lk" data-a="pick" data-k="${k}" aria-label="${S[k] ? 'Replace' : 'Upload'} ${n}">${S[k] ? 'Replace' : 'Upload'}</button></div>`).join('')}<p class="mute">Tap any transaction to give it an image too.</p></section>
    <section class="panel"><h2>Your data</h2><p class="mute">Everything stays in this browser. No real money or accounts are involved.</p><div class="bar"><button class="btn alt" data-a="export">Back up</button><button class="btn alt" data-a="import">Restore</button><button class="btn del" data-a="reset">Reset</button></div></section>`;
  }
};

/* ---------- Rendering ---------- */
// A selector that finds the same control again after its markup is replaced
function handle(el) {
  if (!el || !el.dataset || !$('#app').contains(el)) return '';
  if (el.id) return '#' + el.id;
  const {a, id, k, tab} = el.dataset;
  if (tab) return `[data-tab="${tab}"]`;
  return a ? `#app [data-a="${a}"]${id ? `[data-id="${id}"]` : ':not([data-id])'}${k ? `[data-k="${k}"]` : ''}` : '';
}
const refocus = sel => { if (sel) $(sel)?.focus({preventScroll:true}); };

function applyTheme() {
  const t = T[S.theme], ac = S.accent || t.accent, root = document.documentElement.style;
  const fill = readable(ac, t.ink, [t.card, t.bg], 3); // accent for buttons and fills, visible on every surface
  const vars = {bg:t.bg, card:t.card, ink:t.ink, mute:t.mute, line:t.line, accent:ac, 'accent-fill':fill, on:on(fill), 'accent-text':readable(ac, t.ink, [t.card, t.bg], 4.5),
    r:t.r + 'px', font:t.font, head:t.head || t.font, pos:t.d ? '#6fdc9c' : '#177245', neg:t.d ? '#ff9a8d' : '#b3382c'};
  for (const [k, v] of Object.entries(vars)) root.setProperty('--' + k, v);
  root.colorScheme = t.d ? 'dark' : 'light'; // native pickers and scrollbars
  document.documentElement.toggleAttribute('data-dark', !!t.d);
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = t.bg;
}
function render() {
  const active = document.activeElement, focus = handle(active), caret = active?.id === 'q' ? active.selectionStart : null;
  if (!acct(openId)) openId = null;
  applyTheme();
  $('#app').style.backgroundImage = S.bg ? `url(${S.bg})` : '';
  $('#bank').textContent = bankName();
  $('#av').style.backgroundImage = S.avatar ? `url(${S.avatar})` : '';
  $('#av').innerHTML = S.avatar ? '' : initials(S.user);
  $('#main').innerHTML = V[openId ? 'Account' : tab]();
  $('#nav').innerHTML = Object.entries(NAV).map(([k, ic]) => `<button data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(ic)}<span>${k}</span></button>`).join('');
  refocus(focus);
  if (caret !== null) $('#q')?.setSelectionRange(caret, caret);
}

/* ---------- Sheets ---------- */
// left and right are optional header buttons beside the centered title
function openSheet(title, body, onClose, {left = '', right = ''} = {}) {
  const d = $('#dlg'), opener = handle(document.activeElement);
  d.innerHTML = `<div class="grab" aria-hidden="true"></div><div class="sheet-hd">${left}<h2 id="dlg-title">${esc(title)}</h2>${right}</div>${body}`;
  for (const input of d.querySelectorAll('input[data-money]')) amountField(input);
  d.onclose = () => { if (!$('#app').contains(document.activeElement)) refocus(opener); onClose?.(); };
  d.showModal();
  d.scrollTop = 0;
  return d;
}
const closeSheet = () => $('#dlg').close();

// A tap that starts and ends on the dimmed area closes the sheet.
const outside = e => { const b = $('#dlg').getBoundingClientRect(); return e.target === $('#dlg') && (e.clientY < b.top || e.clientY > b.bottom || e.clientX < b.left || e.clientX > b.right); };
let pressedOutside = false;
$('#dlg').onpointerdown = e => { pressedOutside = outside(e); };
$('#dlg').onclick = e => { if (pressedOutside && outside(e)) closeSheet(); };

function formError(m) {
  let p = $('#err');
  if (!p) {
    p = document.createElement('p');
    p.id = 'err';
    p.className = 'down';
    p.setAttribute('role', 'alert');
    const form = $('#dlg form'), next = form.querySelector(':scope > .bar, :scope > #del');
    if (next) next.before(p); else form.append(p);
  }
  p.textContent = m;
}

// Field: [key, label, type, value, options]. Types: text, number, qty, money, smoney (money that can go
// below zero), digits (four digits), date, color, select, check.
// money, smoney and qty are left blank while balances are hidden; leaving them blank keeps the value.
const NUMERIC = ['number', 'qty', 'money', 'smoney'], MONEY = ['money', 'smoney'];
const masked = ([, , type, value]) => S.hide && value !== '' && ['qty', ...MONEY].includes(type);
// The text a field starts with, so an untouched field can keep its exact value
const shown = ([, , type, value]) => value === '' ? '' : MONEY.includes(type) ? usd.format(value) : String(value);
function field(f) {
  const [k, label, type, value, options] = f, hidden = masked(f), start = hidden ? '' : esc(shown(f));
  const hint = hidden ? ' placeholder="Hidden. Leave blank to keep it."' : '';
  let input;
  if (type === 'check') return `<label class="chk"><input type="checkbox" name="${k}" ${value ? 'checked' : ''}>${esc(label)}</label>`;
  if (type === 'select') input = `<select name="${k}">${options.map(x => `<option value="${x.id}" ${x.id === value ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`;
  else if (MONEY.includes(type)) input = `<input name="${k}" type="text" inputmode="decimal" autocomplete="off" data-money data-max="13"${type === 'smoney' ? ' data-neg' : ''} value="${start}"${hint || ' placeholder="$0"'}>`;
  else if (type === 'number' || type === 'qty') input = `<input name="${k}" type="number" step="any" value="${start}"${hidden ? hint : ' required'}>`;
  else if (type === 'digits') input = `<input name="${k}" type="text" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off" value="${start}">`;
  else input = `<input name="${k}" type="${type}" maxlength="60" value="${start}"${type === 'date' ? ' required' : ''}>`;
  return `<label class="f">${esc(label)}${input}</label>`;
}
// Returns the form's values, or an error message
function readFields(form, fields) {
  const o = {};
  for (const f of fields) {
    const [k, , type, value] = f, input = form.elements[k];
    if (type === 'check') o[k] = input.checked;
    else if (!NUMERIC.includes(type)) o[k] = input.value.trim();
    else if (masked(f) ? input.value === '' : input.value === shown(f)) o[k] = value === '' ? 0 : value; // untouched
    else {
      o[k] = MONEY.includes(type) ? parseAmount(input.value) : num(input.value);
      if (Math.abs(o[k]) > 1e13) return 'That number is too large.'; // only checked on fields the user changed
    }
  }
  return o;
}

// One edit form for everything. done(values) may return an error message, which keeps the sheet open.
// Options: note, saveLabel, del (delete handler), extra ([label, handler] buttons)
// Cancel sits left of the title and Save right; Enter in a field also saves. del receives the form's values.
function sheet(title, fields, done, {note, saveLabel = 'Save', del, extra = []} = {}) {
  const d = openSheet(title, `<form id="sheet-form">${note ? `<p class="mute">${esc(note)}</p>` : ''}${fields.map(field).join('')}`
    + (extra.length ? `<div class="bar">${extra.map(([label], i) => `<button type="button" class="btn alt" data-x="${i}">${esc(label)}</button>`).join('')}</div>` : '')
    + `${del ? '<button type="button" class="btn del" id="del">Delete</button>' : ''}</form>`, null, {
    left: '<button type="button" class="lk" id="cancel">Cancel</button>',
    right: `<button class="lk" form="sheet-form"><b>${esc(saveLabel)}</b></button>`
  });
  const form = d.querySelector('form');
  form.onsubmit = e => {
    e.preventDefault();
    const o = readFields(e.target, fields), err = typeof o === 'string' ? o : done(o);
    if (err) return formError(err);
    closeSheet();
    save();
  };
  for (const b of d.querySelectorAll('[data-x]')) b.onclick = () => { closeSheet(); extra[b.dataset.x][1](); };
  $('#cancel').onclick = closeSheet;
  if (del) $('#del').onclick = () => { const o = readFields(form, fields); del(typeof o === 'string' ? {} : o); closeSheet(); save(); };
}

/* ---------- Transfer, pay, deposit ---------- */
const CHECK = '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const acctOptions = () => S.accounts.map(a => ({id:a.id, name:`${a.name} (${money(a.bal)})`}));
const addTx = (acc, name, amt) => S.tx.push({id:uid(), acc, name, amt, date:day(0), img:''});

// apply(values) moves the pretend money and returns an error message or the confirmation {title, text}
function moneySheet(title, fields, apply) {
  const d = openSheet(title, `<form><input class="amount" name="amt" type="text" inputmode="decimal" autocomplete="off" data-money data-max="9" style="--len:2" placeholder="$0" aria-label="Amount in dollars" autofocus>`
    + `${fields.map(field).join('')}<div class="bar"><button class="btn">${esc(title)}</button></div></form>`, null, {left:'<button type="button" class="lk" id="cancel">Cancel</button>'});
  const form = d.querySelector('form');
  $('#cancel').onclick = closeSheet;
  form.onsubmit = e => {
    e.preventDefault();
    const amt = parseAmount(form.elements.amt.value);
    if (amt <= 0) { formError('Enter an amount above zero.'); return form.elements.amt.focus(); }
    const values = readFields(form, fields), result = typeof values === 'string' ? values : apply({...values, amt});
    if (typeof result === 'string') return formError(result);
    const saved = save();
    d.innerHTML = `<div class="grab" aria-hidden="true"></div><div class="done"><span class="check">${icon('check') || CHECK}</span><h2 id="dlg-title">${esc(result.title)}</h2><span ${big(money(amt))}</span>`
      + `<p class="mute">${esc(result.text)}</p><span class="sim">Simulated</span>${saved ? '' : `<p class="down">${FULL}</p>`}<button type="button" class="btn" id="finish">Done</button></div>`;
    $('#finish').onclick = closeSheet;
    $('#finish').focus();
  };
  return form;
}
function quick(title, sign) {
  if (!S.accounts.length) return toast('Add an account first.');
  const pay = sign < 0;
  moneySheet(title, [['name', pay ? 'Pay to' : 'From', 'text', ''], ['acc', pay ? 'Pay from' : 'Deposit to', 'select', openId || S.accounts[0].id, acctOptions()]], o => {
    const a = acct(o.acc);
    a.bal = r2(a.bal + sign * o.amt);
    addTx(o.acc, o.name || (pay ? 'Payment' : 'Deposit'), sign * o.amt);
    return pay
      ? {title:'Payment sent', text:o.name ? `To ${o.name}, from ${a.name}` : `From ${a.name}`}
      : {title:'Deposit added', text:o.name ? `From ${o.name}, to ${a.name}` : `To ${a.name}`};
  });
}
function transfer() {
  if (S.accounts.length < 2) return toast('Add a second account to transfer between.');
  const from = openId || S.accounts[0].id, to = S.accounts.find(a => a.id !== from).id;
  const form = moneySheet('Transfer', [['f', 'From', 'select', from, acctOptions()], ['t', 'To', 'select', to, acctOptions()]], o => {
    if (o.f === o.t) return 'Choose two different accounts.';
    const a = acct(o.f), b = acct(o.t);
    a.bal = r2(a.bal - o.amt);
    b.bal = r2(b.bal + o.amt);
    addTx(o.f, 'Transfer to ' + b.name, -o.amt);
    addTx(o.t, 'Transfer from ' + a.name, o.amt);
    return {title:'Transfer complete', text:`From ${a.name} to ${b.name}`};
  });
  // Choosing the same account on both sides swaps them instead of causing an error.
  const {f, t} = form.elements;
  let was = [f.value, t.value];
  f.onchange = t.onchange = e => {
    if (f.value === t.value) { if (e.target === f) t.value = was[0]; else f.value = was[1]; }
    was = [f.value, t.value];
  };
}

/* ---------- First run ---------- */
function setup() {
  const start = r2(total()), fields = [['user', 'Your name', 'text', ''], ['bal', 'Starting balance', 'smoney', start]];
  // Closing the sheet in any way (Skip, Escape, tapping outside) saves, so it only ever appears once.
  const d = openSheet('Welcome to Playbank', `<form class="setup"><p class="mute">A pretend bank that is all yours. Nothing here is real money, and you can change everything later.</p>`
    + `${fields.map(field).join('').replace('name="user"', 'name="user" placeholder="Alex Morgan" autocomplete="off"')}`
    + `<h3 class="day">Pick a style</h3>${themeGrid()}<div class="bar"><button type="button" class="btn alt" id="cancel">Skip</button><button class="btn">Get started</button></div></form>`, save);
  // Focus the title, not the first field, so a phone keyboard does not cover the welcome.
  const title = $('#dlg-title');
  title.tabIndex = -1;
  title.focus();
  for (const b of d.querySelectorAll('.themes button')) b.onclick = () => {
    S.theme = b.dataset.k;
    S.accent = '';
    render();
    for (const x of d.querySelectorAll('.themes button')) x.setAttribute('aria-pressed', x === b);
  };
  $('#cancel').onclick = closeSheet;
  d.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const o = readFields(e.target, fields);
    if (typeof o === 'string') return formError(o);
    if (o.user) S.user = o.user;
    if (o.bal !== start) startWith(o.bal);
    closeSheet();
  };
}
// The whole starting balance goes in checking, with an empty savings account to transfer to.
function startWith(bal) {
  const [checking, savings] = S.accounts;
  if (!checking) return;
  checking.bal = r2(bal);
  if (savings) savings.bal = 0;
  S.accounts = [checking, savings].filter(Boolean);
  S.tx = S.tx.filter(x => x.acc === checking.id);
}

/* ---------- Images ---------- */
let pickFor = null;
function pick(o, k) { pickFor = [o, k]; $('#file').click(); }
async function useImage(file, o, k) {
  try {
    const b = await createImageBitmap(file), max = k === 'img' || k === 'avatar' ? 240 : 1000, s = Math.min(1, max / Math.max(b.width, b.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, b.width * s);
    c.height = Math.max(1, b.height * s);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(b, 0, 0, c.width, c.height);
    o[k] = c.toDataURL('image/jpeg', .82);
    if (save()) toast('Image added.');
  } catch { toast('That file could not be opened as an image. Try a PNG or JPG.'); }
}

/* ---------- Actions (data-a on a button) ---------- */
const A = {
  open(d) {
    homeScroll = $('#main').scrollTop;
    openId = d.id;
    filters.account = {q:'', dir:'all'};
    render();
    $('#main').scrollTop = 0;
    refocus('[data-a="back"]');
  },
  back() {
    const id = openId;
    openId = null;
    render();
    $('#main').scrollTop = homeScroll;
    refocus(`[data-a="open"][data-id="${id}"]`);
  },
  dir(d) { filter().dir = d.k; updateList(); },
  range(d) { range = d.k; render(); },
  hide() { S.hide = !S.hide; save(); },
  move: transfer,
  pay() { quick('Pay', -1); },
  dep() { quick('Deposit', 1); },
  total() {
    if (!S.accounts.length) return A.acc();
    const cur = r2(total());
    sheet('Change total balance', [['v', 'Total balance', 'smoney', cur]], o => { S.accounts[0].bal = r2(S.accounts[0].bal + o.v - cur); },
      {note:`The difference goes to ${S.accounts[0].name}.`});
  },
  acc(d) {
    const a = acct(d?.id);
    sheet(a ? 'Edit account' : 'Add account', [['name', 'Account name', 'text', a?.name || ''], ['bal', 'Balance', 'smoney', a?.bal ?? '']], o => {
      if (!o.name) return 'Give the account a name.';
      if (a) Object.assign(a, o); else S.accounts.push({id:uid(), ...o});
    }, {del: a && (() => { S.accounts = S.accounts.filter(x => x !== a); S.tx = S.tx.filter(x => x.acc !== a.id); })});
  },
  tx(d) {
    if (!S.accounts.length) return toast('Add an account first.');
    const x = S.tx.find(t => t.id === d?.id), kinds = [{id:'out', name:'Money out'}, {id:'in', name:'Money in'}];
    // While hidden, an existing transaction's type is not shown, so its direction stays private.
    const askKind = !(S.hide && x);
    sheet(x ? 'Edit transaction' : 'Add transaction', [
      ['name', 'Name', 'text', x?.name || ''], ...(askKind ? [['kind', 'Type', 'select', x?.amt > 0 ? 'in' : 'out', kinds]] : []), ['amt', 'Amount', 'money', x ? Math.abs(x.amt) : ''],
      ['date', 'Date', 'date', x?.date || day(0)], ['acc', 'Account', 'select', x?.acc || openId || S.accounts[0].id, S.accounts], ['adj', 'Update the account balance too', 'check', true]
    ], ({kind, adj, ...o}) => {
      if (!o.name) return 'Give the transaction a name.';
      if (!(Math.abs(o.amt) > 0)) return 'Enter an amount above zero.';
      if (!isDate(o.date)) return 'Choose a valid date.';
      o.amt = Math.abs(o.amt) * (kind ? (kind === 'in' ? 1 : -1) : Math.sign(x.amt) || -1);
      if (adj) {
        if (x && acct(x.acc)) acct(x.acc).bal = r2(acct(x.acc).bal - x.amt);
        acct(o.acc).bal = r2(acct(o.acc).bal + o.amt);
      }
      if (x) Object.assign(x, o); else S.tx.push({id:uid(), img:'', ...o});
    }, x && {
      del({adj}) {
        if (adj && acct(x.acc)) acct(x.acc).bal = r2(acct(x.acc).bal - x.amt); // undo its effect on the balance
        S.tx = S.tx.filter(t => t !== x);
      },
      extra: [[x.img ? 'Replace image' : 'Upload image', () => pick(x, 'img')], ...(x.img ? [['Remove image', () => { x.img = ''; save(); }]] : [])]
    });
  },
  hold(d) {
    const h = S.hold.find(x => x.id === d?.id);
    sheet(h ? 'Edit holding' : 'Add holding', [['name', 'Name', 'text', h?.name || ''], ['sym', 'Symbol', 'text', h?.sym || ''], ['qty', 'Quantity', 'qty', h?.qty ?? ''],
      ['price', 'Price', 'money', h?.price ?? ''], ['chg', 'Change today (%)', 'number', h?.chg ?? 0]], o => {
      if (!o.name) return 'Give the holding a name.';
      if (o.chg <= -100) return 'Change must be above -100%.';
      if (h) Object.assign(h, o); else S.hold.push({id:uid(), ...o});
    }, {del: h && (() => { S.hold = S.hold.filter(x => x !== h); })});
  },
  card() {
    sheet('Card details', [['user', 'Name on card', 'text', S.user], ['digits', 'Last four digits', 'digits', S.digits], ['exp', 'Expires', 'text', S.exp]], o => {
      if (!/^\d{4}$/.test(o.digits)) return 'Enter exactly four digits.';
      Object.assign(S, o);
    });
  },
  prof() {
    const t = T[S.theme];
    sheet('Names and color', [['user', 'Your name', 'text', S.user], ['bank', 'Bank name', 'text', bankName()], ['accent', 'Accent color', 'color', S.accent || t.accent]], o => {
      S.user = o.user;
      S.bank = o.bank === t.n ? '' : o.bank;
      S.accent = o.accent === t.accent ? '' : o.accent;
    });
  },
  theme(d) { S.theme = d.k; S.accent = ''; save(); },
  pick(d) { pick(S, d.k); },
  clr(d) { S[d.k] = ''; save(); },
  export() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], {type:'application/json'}));
    a.download = 'playbank-backup.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  import() { $('#restore').click(); },
  reset() { sheet('Reset everything?', [], () => { S = seed(); }, {note:'This clears your accounts, activity and images. It cannot be undone.', saveLabel:'Reset'}); }
};

/* ---------- Events ---------- */
$('#app').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'av') return A.prof();
  if (b.dataset.tab) { tab = b.dataset.tab; openId = null; render(); $('#main').scrollTop = 0; }
  else if (b.dataset.a) A[b.dataset.a](b.dataset);
};
$('#main').oninput = e => { if (e.target.id === 'q') { filter().q = e.target.value; updateList(); } };
document.addEventListener('touchstart', () => {}, {passive:true}); // lets :active show on iOS Safari
$('#main').onkeydown = e => { if (e.target.id === 'q' && e.key === 'Enter') e.target.blur(); }; // puts the phone keyboard away
$('#file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f && pickFor) useImage(f, ...pickFor); };
$('#restore').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try { S = clean(JSON.parse(await f.text())); if (save()) toast('Backup restored.'); } catch { toast('That is not a Playbank backup file.'); }
};

render();
if (firstRun) setup();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

{
const API_URL = 'https://script.google.com/macros/s/AKfycbyifXT1yyeeWiNAcRs6T1AXWcj8VUXUwd6TPSVlIhDhIxTot8PUjrXD_lEfsvxp0H4Z/exec';
const BOOT = (() => { const q = new URLSearchParams(location.search); const k = q.get('k') || '', u = q.get('u') || '';
  return { mode: /^[a-f0-9]{32,80}$/.test(k) ? 'decide' : q.get('admin') === '1' ? 'admin' : 'app', unit: /^[a-z0-9]{1,12}$/.test(u) ? u : '', key: k }; })();
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k){ try { return localStorage.getItem(k) || ''; } catch(e){ return store.m[k] || ''; } },
  set(k,v){ try { v ? localStorage.setItem(k,v) : localStorage.removeItem(k); } catch(e){ store.m[k] = v; } },
  m:{}
};
const OFFLINE = 'OFFLINE';
// الكلام مع الشيت من غير حسابات Google (credentials: omit) — عشان يشتغل على أي موبايل وأي متصفح
const call = async (a, p) => {
  let r;
  try { r = await fetch(API_URL, { method: 'POST', credentials: 'omit', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ a, p: p || {} }) }); }
  catch (e) { throw OFFLINE; }
  let j; try { j = await r.json(); } catch (e) { throw OFFLINE; }
  if (!j.ok) throw String(j.err || 'حصل خطأ').replace(/^Error:\s*/, '');
  return j.data;
};
const jget = k => { try { return JSON.parse(store.get(k) || 'null'); } catch (e) { return null; } };
const jset = (k, v) => store.set(k, v == null ? '' : JSON.stringify(v));
const pad = n => String(n).padStart(2, '0');
const nowStr = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const todayLocal = () => nowStr().slice(0, 10);
const rid = () => (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).toLowerCase();
const toast = t => { const el = $('#toast'); el.textContent = t; el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => el.style.display = 'none', 2600); };
const modal = html => { const was = $('#modal').classList.contains('on'); $('#sheet').innerHTML = String(html).split('<button class="x" aria-label="إغلاق">×</button>').join('<button class="x xb" aria-label="رجوع">→ رجوع</button>'); $('#modal').classList.add('on'); $('#modal').classList.remove('secure'); if (!was) hpush('m'); };
/* حماية الريسبيهات: منع النسخ والحفظ، علامة مائية باسم الشيف، وتضبيب الشاشة لما البرنامج يسيب الواجهة */
function secureRecipes(rec) {
  const m = $('#modal'); m.classList.add('secure'); SECREC = rec || 'قايمة الريسبيهات'; flushSec();
  const who = 'Omar Abd El-Aziz – Executive Chef';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='170'><text x='150' y='95' text-anchor='middle' transform='rotate(-25 150 85)' font-family='Arial' font-size='15' fill='rgba(46,59,42,0.13)'>${esc(who)}</text></svg>`;
  $('#sheet').style.setProperty('--wm', `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`);
}
const isSec = () => $('#modal') && $('#modal').classList.contains('secure') && $('#modal').classList.contains('on');
let SECREC = '';
function logSec(ev) { if (!S.tok) return; const p = { token: S.tok, ev, recipe: SECREC, at: nowStr(), ua: navigator.userAgent.slice(0, 120) };
  call('secLog', p).catch(() => { try { const q = JSON.parse(store.get('bn_secq') || '[]'); q.push(p); store.set('bn_secq', JSON.stringify(q.slice(-30))); } catch (x) { } }); }
function flushSec() { try { const q = JSON.parse(store.get('bn_secq') || '[]'); if (!q.length || !S.tok || !navigator.onLine) return; store.set('bn_secq', '[]'); q.forEach(p => call('secLog', Object.assign(p, { token: S.tok })).catch(() => { })); } catch (x) { } }
['copy', 'cut', 'contextmenu', 'dragstart', 'selectstart'].forEach(ev => document.addEventListener(ev, e => { if (isSec() && e.target.closest && e.target.closest('#modal') && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); if (ev === 'copy' || ev === 'cut') logSec('copy'); if (ev === 'contextmenu') logSec('longpress'); } }, true));
const hidePriv = on => document.body.classList.toggle('hidepriv', on);
const touchDev = matchMedia('(pointer:coarse)').matches;
document.addEventListener('visibilitychange', () => hidePriv(document.hidden));
window.addEventListener('blur', () => { hidePriv(true); if (isSec() && !touchDev) logSec('snip'); }); window.addEventListener('focus', () => hidePriv(false));
document.addEventListener('keyup', e => { if (e.key === 'PrintScreen' && isSec()) { try { navigator.clipboard.writeText('').catch(() => { }); } catch (x) { } hidePriv(true); toast('السكرين شوت ممنوع على الريسبيهات — اتسجّلت المحاولة'); logSec('printscreen'); setTimeout(() => hidePriv(false), 1500); } });
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && /^[cpsu]$/i.test(e.key) && isSec()) { e.preventDefault(); toast('ممنوع'); logSec('shortcut'); } });
/* زرار الرجوع (بتاع الموبايل أو اللي في الشاشة) يرجّع خطوة واحدة بدل ما يقفل البرنامج */
let HSKIP = 0, HEXIT = 0;
const hpush = k => { try { history.pushState({ bn: k }, ''); } catch (e) { } };
const hst = () => (history.state && history.state.bn) || '';
const closeM = () => { if (!$('#modal').classList.contains('on')) return; $('#modal').classList.remove('on'); if (hst() === 'm') { HSKIP = 1; history.back(); } };
function goBack() {
  const m = $('#modal');
  if (m && m.classList.contains('on')) { const ib = $('#sheet').querySelector('#rbk,#lbk,#bbk,[data-back]'); if (ib) { ib.click(); if (m.classList.contains('on')) hpush('m'); } else m.classList.remove('on'); return; }
  if (BOOT.mode === 'app' && typeof S !== 'undefined' && S.unit) { S.unit = ''; homeView(); window.scrollTo(0, 0); return; }
  if (BOOT.mode === 'admin' && typeof A !== 'undefined' && A.tab && A.tab !== 'dash') { if (A.tab === 'lay' && A.edit && !confirmLeave()) { hpush('t'); return; } A.tab = 'dash'; adminView(); window.scrollTo(0, 0); return; }
  if (!HEXIT) { HEXIT = 1; hpush('h'); toast('دوس رجوع كمان مرة عشان تقفل البرنامج'); setTimeout(() => HEXIT = 0, 2500); } else history.back();
}
window.addEventListener('popstate', () => { if (HSKIP) { HSKIP = 0; return; } goBack(); });
if (!hst()) { try { history.replaceState({ bn: 'base' }, ''); } catch (e) { } hpush('h'); }
const stepBack = (k, fn) => { if (hst() === k) history.back(); else fn(); };
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('.x')) closeM(); });
const dmy = s => s ? s.slice(8,10) + '/' + s.slice(5,7) : '';
const dayDiff = (a, b) => Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 864e5);
const busy = (btn, on) => { if (btn) { btn.disabled = on; if (on) { btn.dataset.t = btn.textContent; btn.textContent = '…'; } else if (btn.dataset.t) btn.textContent = btn.dataset.t; } };
const errBox = (id, m) => { const el = document.getElementById(id); if (el) { el.className = 'msg e'; el.textContent = m; el.hidden = false; } };
const okBox = (id, m) => { const el = document.getElementById(id); if (el) { el.className = 'msg k'; el.textContent = m; el.hidden = false; } };
const h12 = s => String(s == null ? '' : s).replace(/\b([01]\d|2[0-3]):([0-5]\d)\b/g, (m, h, mi) => { h = +h; return (h % 12 || 12) + ':' + mi + (h < 12 ? ' ص' : ' م'); });
const tv = v => `<bdi dir="ltr">${esc(v)}°</bdi>`;
const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); };
const status = (b, today) => { const d = dayDiff(b.exp, today); return d < 0 ? 'r' : d <= 1 ? 'o' : ''; };
const leftTxt = (b, today) => { const d = dayDiff(b.exp, today); return d < 0 ? 'منتهي من ' + (-d) + ' يوم' : d === 0 ? 'ينتهي النهارده' : d === 1 ? 'ينتهي بكره' : 'باقي ' + d + ' يوم'; };
const EMPTY = 'خانة فاضية';
const norm = s => String(s || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
const boxItems = l => l === EMPTY ? [] : String(l).split(/\s+\+\s+/).map(norm).filter(Boolean);
// الخانات اللي الصنف مكانه فيها، لو هو مش في خانته
const homeOf = (slots, item, slotId) => {
  const n = norm(item), here = slots.find(s => s.id === slotId);
  if (here && here.items.indexOf(n) >= 0) return [];
  return slots.filter(s => s.id !== slotId && s.items.indexOf(n) >= 0);
};
const fridgeHTML = (u, boxFn) => `<div class="fridge">${u.cols.map(c => `<div class="col">${c.label ? `<h4>${esc(c.label)}</h4>` : ''}${c.shelves.map((sh, s) => `<div class="shelf"><span class="num">${s + 1}</span><div class="boxes">${sh.map(boxFn).join('')}</div></div>`).join('')}</div>`).join('')}</div>`;

/* ===================== شاشة الشيف ===================== */
const S = { tok: store.get('bn_tok'), name: store.get('bn_name'), user: store.get('bn_user'), unit: BOOT.unit, d: null, pub: jget('bn_pub') };

async function loadPub() { try { S.pub = await call('pub'); jset('bn_pub', S.pub); } catch (e) { S.pub = S.pub || { branches: [], units: {} }; } return S.pub; }

async function authView(tab, msg) {
  $('#out').hidden = true; document.body.classList.add('glassbg');
  tab = tab || 'login';
  const pub = await loadPub();
  const qb = BOOT.unit && pub.units[BOOT.unit] ? pub.units[BOOT.unit].b : '';
  const f = {
    login: `<label for="lu">اسم المستخدم</label><input id="lu" autocomplete="username" autocapitalize="none" dir="ltr">
      <label for="lp">الباسوورد</label><input id="lp" type="password" autocomplete="current-password" dir="ltr">
      <div id="am" hidden></div><div style="height:16px"></div><button class="btn w" id="go">دخول</button>`,
    register: `<label for="rn">اسمك الكامل (بالعربي)</label><input id="rn" autocomplete="name">
      <label for="rb">الفرع</label><select id="rb">${pub.branches.map(b => `<option value="${esc(b.id)}" ${b.id === qb ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>
      <label for="ru">اسم المستخدم (إنجليزي صغير وأرقام)</label><input id="ru" autocapitalize="none" dir="ltr" placeholder="ahmed.magdy">
      <label for="rp">الباسوورد (4 على الأقل)</label><input id="rp" type="password" autocomplete="new-password" dir="ltr">
      <label for="rp2">أكد الباسوورد</label><input id="rp2" type="password" autocomplete="new-password" dir="ltr">
      <div id="am" hidden></div><div style="height:16px"></div><button class="btn w" id="go">ابعت طلب التسجيل</button>
      <p class="hint">الطلب بيروح للشيف التنفيذي، ومش هتقدر تدخل غير بعد موافقته.</p>`,
    forgot: `<label for="fu">اسم المستخدم</label><input id="fu" autocapitalize="none" dir="ltr">
      <label for="fn">اسمك الكامل زي ما سجلته</label><input id="fn">
      <label for="fp">الباسوورد الجديد</label><input id="fp" type="password" autocomplete="new-password" dir="ltr">
      <div id="am" hidden></div><div style="height:16px"></div><button class="btn w" id="go">ابعت طلب تغيير الباسوورد</button>
      <p class="hint">الباسوورد الجديد بيشتغل بعد موافقة الشيف التنفيذي.</p>`
  };
  app.innerHTML = `<img class="glogo" src="logo.png" alt="Brown Nose"><h1>أهلاً يا شيف</h1><p class="m">${qb ? esc(pub.units[BOOT.unit].n) + ' · ' + esc((pub.branches.find(b => b.id === qb) || {}).name) + ' — ' : ''}كل حاجة بتسجلها بتتسجل باسمك وبالوقت.</p>
    <div class="tabs"><button data-t="login" class="${tab==='login'?'on':''}">دخول</button><button data-t="register" class="${tab==='register'?'on':''}">تسجيل جديد</button><button data-t="forgot" class="${tab==='forgot'?'on':''}">نسيت الباسوورد</button></div>
    <div class="card">${f[tab]}</div>
    <button class="btn o w" id="toadmin" style="margin-top:14px">👨‍🍳 دخول الشيف التنفيذي (الأدمن)</button>`;
  $('#toadmin').onclick = () => { location.href = './?admin=1'; };
  if (msg) errBox('am', msg);
  app.querySelectorAll('.tabs button').forEach(b => b.onclick = () => authView(b.dataset.t));
  $('#go').onclick = async e => {
    const btn = e.currentTarget; busy(btn, true);
    try {
      if (tab === 'login') {
        const r = await call('login', { username: $('#lu').value, pass: $('#lp').value });
        const user = $('#lu').value.trim().toLowerCase();
        if (S.user !== user) { S.d = null; jset('bn_state', null); }
        S.tok = r.token; S.name = r.name; S.user = user; store.set('bn_tok', r.token); store.set('bn_name', r.name); store.set('bn_user', user);
        return load();
      }
      if (tab === 'register') {
        if ($('#rp').value !== $('#rp2').value) throw 'الباسوورد مش متطابق';
        const r = await call('register', { name: $('#rn').value, branch: $('#rb').value, username: $('#ru').value, pass: $('#rp').value });
        okBox('am', r.msg); btn.hidden = true; return;
      }
      const r = await call('forgot', { username: $('#fu').value, name: $('#fn').value, pass: $('#fp').value });
      okBox('am', r.msg); btn.hidden = true;
    } catch (m) { errBox('am', m === OFFLINE ? 'مفيش نت دلوقتي. الدخول والتسجيل محتاجين نت.' : m); }
    busy(btn, false);
  };
}

async function load() {
  if (!S.tok) return authView();
  const cached = jget('bn_state');
  if (cached && cached.me && cached.me.user === S.user) S.d = cached;
  if (!S.d) {
    try { S.d = await call('state', { token: S.tok }); S.d.me.user = S.user; }
    catch (m) {
      if (m === OFFLINE) { app.innerHTML = '<h1>مفيش نت</h1><p class="m">أول مرة بس محتاج نت عشان التلاجات تتحمل على موبايلك. بعد كده هيشتغل من غير نت.</p>'; return; }
      S.tok = ''; store.set('bn_tok', ''); return authView('login', m);
    }
  }
  S.d.slots.forEach(s => s.items = s.items || boxItems(s.label));
  getQ().filter(o => o.user === S.user && !cached).forEach(o => applyLocal(o, S.d));
  S.d.me.user = S.user; saveState();
  $('#out').hidden = false;
  $('#hs').textContent = S.d.me.branchName + ' · ' + S.d.me.name;
  if (S.unit && !S.d.units.some(u => u.id === S.unit)) {
    const pub = await loadPub(), x = pub.units[S.unit];
    S.unit = '';
    S.note = x ? `التلاجة اللي عملتلها Scan (${x.n}) تبع فرع ${(pub.branches.find(b => b.id === x.b) || {}).name || ''}، وانت مسجل على فرع ${S.d.me.branchName}.` : '';
  }
  render();
  syncNow();
  loadRecipes(); loadItems();
}
/* مود الكريسماس: أوتوماتيك من 15 ديسمبر لحد 7 يناير، وزرار 🎄 يقفله أو يشغّله لكل واحد على موبايله */
const XMAS = (() => { const d = new Date(), m = d.getMonth() + 1, day = d.getDate(); return (m === 12 && day >= 15) || (m === 1 && day <= 7); })();
function setXmas(on, snow) {
  const H = document.documentElement, b = $('#xms'), g = $('#xgreet');
  if (b) { b.hidden = !XMAS; b.textContent = on ? '🎄' : '🎁'; b.setAttribute('aria-label', on ? 'اقفل مود الكريسماس' : 'شغّل مود الكريسماس'); }
  document.querySelectorAll('.xlights,#snow,.xhat').forEach(x => x.remove());
  if (!on) { H.removeAttribute('data-xmas'); if (g) g.hidden = true; return; }
  H.setAttribute('data-xmas', '1'); if (g) g.hidden = false;
  const l = document.createElement('div'); l.className = 'xlights'; l.innerHTML = '<b></b>'.repeat(18); document.body.appendChild(l);
  const lg = document.querySelector('header .logo'); if (lg) lg.insertAdjacentHTML('beforeend', '<span class="xhat">🎅</span>');
  if (snow) { const s = document.createElement('div'); s.id = 'snow';
    for (let i = 0; i < 40; i++) { const f = document.createElement('i'); f.textContent = i % 3 ? '❄' : '•'; f.style.left = Math.random() * 100 + '%'; f.style.fontSize = (8 + Math.random() * 12) + 'px'; f.style.animationDuration = (5 + Math.random() * 6) + 's'; f.style.animationDelay = (-Math.random() * 6) + 's'; s.appendChild(f); }
    document.body.appendChild(s); setTimeout(() => { s.style.opacity = '0'; setTimeout(() => s.remove(), 1300); }, 10000); }
}
let xOn = false; try { xOn = XMAS && localStorage.getItem('bn_xmas') !== 'off'; } catch (e) { xOn = XMAS; }
setXmas(xOn, true);
if ($('#xms')) $('#xms').onclick = () => { xOn = !xOn; try { localStorage.setItem('bn_xmas', xOn ? 'on' : 'off'); } catch (e) {} setXmas(xOn, xOn); };
/* الوضع الليلي: اختيار كل واحد على موبايله */
function setTheme(t) { const d = t === 'dark'; if (d) document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme');
  try { localStorage.setItem('bn_theme', d ? 'dark' : 'light'); } catch (e) {} const b = $('#thm'); if (b) { b.textContent = d ? '☀️' : '🌙'; b.setAttribute('aria-label', d ? 'الوضع العادي' : 'الوضع الليلي'); }
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = d ? '#0f130e' : '#2E3B2A'; }
setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
if ($('#thm')) $('#thm').onclick = () => setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
$('#out').onclick = async () => {
  if (BOOT.mode === 'app') {
    const n = getQ().filter(o => o.user === S.user).length;
    if (n && !navigator.onLine) return toast('عندك ' + n + ' عملية لسه متزامنتش. استنى النت يرجع قبل ما تخرج');
    call('logout', { token: S.tok }).catch(() => {}); REC.list = []; jset('bn_rec', null); store.set('bn_rec_at', ''); try { caches.delete('bn-rec-img'); } catch (e) {} S.tok = ''; store.set('bn_tok', ''); netBadge(); authView();
  }
  else { store.set('bn_atok', ''); A.tok = ''; REC.list = []; jset('bn_rec', null); store.set('bn_rec_at', ''); try { caches.delete('bn-rec-img'); } catch (e) {} adminLogin(); }
};

const orphansOf = d => d.batches.filter(b => !d.slots.some(s => s.id === b.slot));

function unitStats(u) {
  const d = S.d, bs = d.batches.filter(b => b.unit === u.id);
  return { n: bs.length, r: bs.filter(b => status(b, d.today) === 'r').length, o: bs.filter(b => status(b, d.today) === 'o').length,
    w: bs.filter(b => homeOf(d.slots, b.item, b.slot).length).length,
    t: d.settings.checks.filter(c => d.temps.some(t => t.unit === u.id && t.check === c && (!t.date || t.date === d.today))).length };
}

/* أيقونات الشاشة الرئيسية بستايل الآيفون */
const IC = {
  box: '<path d="M12 2.8l8 4.4v9.6l-8 4.4-8-4.4V7.2z"/><path d="M4 7.2l8 4.4 8-4.4M12 11.6v9.6"/>',
  book: '<path d="M12 6.5C10.3 5 7.8 4.5 4 4.5V18c3.8 0 6.3.5 8 2 1.7-1.5 4.2-2 8-2V4.5c-3.8 0-6.3.5-8 2z"/><path d="M12 6.5V20"/>',
  cap: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.4M21.5 9.5v5"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-15 0 10-6 15-14 15z"/><path d="M5 19c3-5 6-8 10-10"/>',
  cam: '<path d="M3.5 8.5a2 2 0 012-2h2l1.5-2.2h6l1.5 2.2h2a2 2 0 012 2V18a2 2 0 01-2 2h-13a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.6"/>',
  trash: '<path d="M4 6.5h16M9.5 6.5v-2h5v2M6 6.5l1 13.5h10l1-13.5"/><path d="M10 10.5v6M14 10.5v6"/>',
  dash: '<path d="M4 20h16M7 20v-6M12 20V5M17 20v-9"/>',
  fridge: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M6 10h12M9 5.5v2M9 12.5v3.5"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12l2.4 2.4 4.6-4.8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5"/><path d="M16 4.8a3.3 3.3 0 010 6.4M18 14.8c2 .7 3.3 2.5 3.6 5.2"/>',
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  sheet: '<path d="M3 7.5v-3A1.5 1.5 0 014.5 3h3M16.5 3h3A1.5 1.5 0 0121 4.5v3M21 16.5v3a1.5 1.5 0 01-1.5 1.5h-3M7.5 21h-3A1.5 1.5 0 013 19.5v-3"/><path d="M8 6.5h5.5l2.5 2.5v8.5H8z"/><path d="M10.5 12h3M10.5 14.8h3"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/><path d="M4 20L20 4"/>',
  can: '<ellipse cx="12" cy="5.5" rx="6" ry="2.5"/><path d="M6 5.5v13c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-13"/><path d="M6 10.5c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15.2l2 2 4-4"/>',
  pot: '<path d="M4 10h16v6a4 4 0 01-4 4H8a4 4 0 01-4-4z"/><path d="M2 10h20M9 6.5c0-1 .8-1.5.8-2.5M12.5 6.5c0-1 .8-1.5.8-2.5"/>',
  swap: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 13.5h7M8.5 17h4"/>'
};
const weekQuizDone = d => (d.quizWeek || []).length > 0;
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
function homeApps(d) {
  const secMiss = SECTIONS.filter(x => !(d.photos || []).some(p => p.unit === x.id)).length;
  const ordPend = (d.orders || []).some(o => o.status === 'مستني موافقة');
  const qz = weekQuizDone(d) ? 0 : 1;
  const apN = d.approver ? new Set((d.orders || []).filter(o => o.status === 'مستني موافقة').map(o => o.id)).size : 0;
  const dryN = dryNear(d).length;
  const A = [['rcvb', 'box', 'استلام', 'c1', 0], ['ordb', 'leaf', 'طلبية خضار', 'c2', apN || (ordPend ? '⏳' : 0)], ['shtb', 'sheet', 'تصوير الشيتات', 'c8', (d.gq || []).filter(j => j.status === 'اتقرا').length], ['dryb', 'can', 'المعلبات والدراي', 'c5', dryN], ['secb', 'cam', 'صور الأقسام', 'c3', secMiss], ['qzb', 'cap', 'اختبار الأسبوع', 'c4', qz], ['recb', 'book', 'الريسبيهات', 'c7', 0], ['schb', 'cal', 'جدول الأسبوع', 'c3', 0], ['lcb', 'ok', 'Line Check', 'c6', lcPend(d).length]].concat(d.approver ? [['layb', 'grid', 'رصة التلاجات', 'c2', 0], ['opsb', 'dash', 'داشبورد العمليات', 'c1', 0]] : []).concat(d.canInv && (d.invi || []).length ? [['invb', 'clip', 'الجرد', 'c1', (d.inv || []).some(x => x.date === d.today) ? 0 : '!']] : []);
  return A.map(([id, ic, t, c, b]) => `<button class="app" id="${id}"><span class="ai ${c}">${ico(ic)}${b ? `<b class="badge">${b}</b>` : ''}</span><span class="at">${t}</span></button>`).join('');
}
/* مدير المطبخ: كل الأصناف اللي في غير مكانها في التلاجات، ومكانها الصح */
function misplacedHTML(d) {
  const L = d.batches.map(b => ({ b, h: homeOf(d.slots, b.item, b.slot) })).filter(x => x.h.length); if (!L.length) return '';
  const where = b => { const s = d.slots.find(x => x.id === b.slot); return s ? s.full : (b.unitName || '') + ' · ' + (b.slotName || ''); };
  return `<details class="warn mis"><summary><b>📍 أصناف في غير مكانها (${L.length})</b> — دوس عشان تشوفهم</summary>${L.map(({ b, h }) => `<div class="batch" style="margin-top:8px"><div class="top"><b>${esc(b.item)}</b><span class="q">${esc(b.qty)} ${esc(b.uom)}</span></div>
    <div class="meta">❌ موجود في: ${esc(where(b))}<br>✅ مكانه الصح: ${esc(h.map(s => s.full).join(' أو '))}${b.by ? '<br>حطه: ' + esc(b.by) : ''}</div><div class="acts"><button class="btn" data-mv="${esc(b.id)}">نقل لمكانه</button></div></div>`).join('')}</details>`;
}
/* أعياد ميلاد الفريق (يوم/شهر) — البرنامج يحتفل بكل واحد أول ما يفتح في يومه */
const BDAYS = [
  ['gc', 'بيومي', 18, 8], ['gc', 'مسعد', 5, 8], ['gc', 'عمار', 6, 6], ['gc', 'كريم', 2, 7], ['gc', 'محمد مصطفى', 25, 3], ['gc', 'محمود محمد', 19, 1, 'mahmood.mohamed'],
  ['d5', 'احمد حنفي', 29, 10], ['d5', 'محمد حامد', 10, 4], ['d5', 'حسام مجدي', 20, 6], ['d5', 'فيلوباتير اسامة', 11, 3], ['d5', 'احمد مجدي', 7, 3], ['d5', 'حمزة محمد', 17, 2],
  ['d5', 'مصطفي عماد', 3, 7], ['d5', 'محمد صبري', 1, 8], ['d5', 'محمد سواح', 18, 7], ['d5', 'حسين عبد الرحيم', 19, 12]];
const nAr = x => String(x || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase();
function bdayOf(name, branch, user) {
  const tk = nAr(name).split(' ');
  return BDAYS.find(([br, n, , , un]) => { if (branch && br !== branch) return false; if (un && user && String(user).toLowerCase() === un) return true; const q = nAr(n).split(' ');
    return q.length === 1 ? tk.slice(0, 2).includes(q[0]) : q.every((w, i) => tk[i] === w); }) || null;
}
const isBday = (name, branch, today, user) => { const b = bdayOf(name, branch, user); return !!b && +String(today).slice(8, 10) === b[2] && +String(today).slice(5, 7) === b[3]; };
function bdayParty(d) {
  try { if (!d || !d.me || !isBday(d.me.name, d.me.branch, d.today, d.me.user || S.user)) return; const k = 'bn_bday_' + (d.me.user || S.user); if (localStorage.getItem(k) === d.today) return; localStorage.setItem(k, d.today); } catch (e) { return; }
  const first = String(d.me.name).trim().split(/\s+/)[0], o = document.createElement('div'); o.id = 'bday';
  let conf = ''; const C = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff', '#e2b23c'];
  for (let i = 0; i < 70; i++) conf += `<i style="left:${Math.random() * 100}%;background:${C[i % C.length]};animation-duration:${2.5 + Math.random() * 3}s;animation-delay:${-Math.random() * 3}s;transform:rotate(${Math.random() * 360}deg)"></i>`;
  o.innerHTML = `<div class="bconf">${conf}</div><div class="bcard"><div class="bcake">🎂</div><h2>Happy Birthday</h2><h3>كل سنة وإنت طيب يا ${esc(first)} 🎉</h3><p>من الشيف عمر وكل فريق Brown Nose<br>سنة حلوة مليانة نجاح 🎈</p><button class="btn" id="bdok">شكرًا ❤️</button></div>`;
  document.body.appendChild(o); o.querySelector('#bdok').onclick = () => { o.classList.add('out'); setTimeout(() => o.remove(), 500); };
}
function homeView(note) {
  document.body.classList.remove('glassbg');
  const d = S.d, orph = orphansOf(d);
  setTimeout(() => bdayParty(d), 600);
  app.innerHTML = `${alertsHTML(d)}<h1>اختار التلاجة</h1><p class="m">${esc(d.me.branchName)} · أو امسح الـ QR اللي على باب التلاجة.</p>
    <div class="springboard">${homeApps(d)}</div>
    ${note ? `<div class="warn">${esc(note)}</div>` : ''}
    ${d.approver ? misplacedHTML(d) : ''}
    ${d.approver ? `<details class="tevw"><summary class="warn" style="cursor:pointer;background:var(--card)!important;color:inherit"><b>🌡 تقييم الحرارة النهارده</b> — دوس عشان تشوف كل تلاجة في المواعيد التلاتة</summary>${tempEvalHTML(d.units, d.temps || [], d.settings.checks, d.today, d.today, d.settings, '')}</details>` : ''}
    ${orph.length ? `<div class="warn"><b>أصناف من غير مكان (${orph.length})</b><br>الخانات بتاعتها اتشالت من التقسيمة. انقلها لمكانها الجديد.${orph.map(b => `<div class="batch" style="margin-top:8px"><div class="top"><b>${esc(b.item)}</b><span class="q">${esc(b.qty)} ${esc(b.uom)}</span></div><div class="meta">كانت في: ${esc(b.slotName)}</div><div class="acts"><button class="btn" data-mv="${esc(b.id)}">نقل</button><button class="btn r" data-out="${esc(b.id)}">هالك</button></div></div>`).join('')}</div>` : ''}
    <div class="units">${d.units.map(u => { const s = unitStats(u); return `<button class="unit" data-u="${esc(u.id)}"><b>${esc(u.name)}</b><span class="en">${esc(u.en)}</span>
      <div class="pills"><span class="pill">${s.n} صنف</span>${s.r ? `<span class="pill r">${s.r} منتهي</span>` : ''}${s.o ? `<span class="pill o">${s.o} قرب ينتهي</span>` : ''}${s.w ? `<span class="pill w">${s.w} في غير مكانه</span>` : ''}
      <span class="pill ${s.t === d.settings.checks.length ? 'k' : ''}">الحرارة ${s.t}/${d.settings.checks.length}</span></div></button>`; }).join('')}</div>`;
  $('#recb').onclick = () => recipesList(); $('#rcvb').onclick = recvStart; $('#qzb').onclick = quizStart; $('#secb').onclick = photosDay; $('#ordb').onclick = () => { if (S.d.approver && (S.d.orders || []).some(o => o.status === 'مستني موافقة')) { orderStart().then(() => orderView('appr')); } else orderStart(); }; $('#shtb').onclick = sheetsMenu; $('#schb').onclick = schedChef; $('#dryb').onclick = dryStart; $('#lcb').onclick = lcStart; if ($('#layb')) $('#layb').onclick = layChef; if ($('#opsb')) $('#opsb').onclick = () => { modal(`<div class="hd"><h3>📊 داشبورد العمليات · ${esc(S.d.me.branchName)}</h3><button class="x" aria-label="إغلاق">×</button></div><div id="opsr"></div>`); opsDash($('#opsr'), { token: S.tok }); }; if ($('#invb')) $('#invb').onclick = invStart; pushCard();
  bindAlerts(d);
  app.querySelectorAll('.unit').forEach(b => b.onclick = () => { S.unit = b.dataset.u; S.note = ''; hpush('u'); unitView(); window.scrollTo(0, 0); });
  app.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => moveForm(d.batches.find(x => x.id === b.dataset.mv)));
  app.querySelectorAll('[data-out]').forEach(b => b.onclick = () => outForm(d.batches.find(x => x.id === b.dataset.out), 'هالك'));
}

function unitView() {
  const d = S.d, u = d.units.find(x => x.id === S.unit);
  if (!u) { S.unit = ''; return homeView(); }
  const lim = u.kind === 'freezer' ? `الرينج: ${d.settings.freezer_max}°م أو أقل` : `الرينج: من ${d.settings.fridge_min} لـ ${d.settings.fridge_max}°م`;
  const tc = d.settings.checks.map(c => {
    const rs = d.temps.filter(t => t.unit === u.id && t.check === c && (!t.date || t.date === d.today)); const t = rs[rs.length - 1];
    return `<div class="tc ${t ? (t.ok === 'نعم' ? 'k' : 'r') : ''}">${esc(h12(c))}<b>${t ? tv(t.value) : '—'}</b></div>`;
  }).join('');
  const map = fridgeHTML(u, bx => {
    const bs = d.batches.filter(b => b.slot === bx.id);
    const st = bs.some(b => status(b, d.today) === 'r') ? 'r' : bs.some(b => homeOf(d.slots, b.item, b.slot).length) ? 'w' : bs.some(b => status(b, d.today) === 'o') ? 'o' : bs.length ? 'has' : '';
    const sub = st === 'r' ? 'فيه منتهي' : st === 'w' ? 'فيه صنف غلط' : st === 'o' ? 'قرب ينتهي' : bs.length ? bs.length + ' صنف' : 'فاضي';
    return `<button class="box ${st}" data-s="${esc(bx.id)}">${esc(bx.label)}<small>${sub}</small></button>`;
  });
  app.innerHTML = `${alertsHTML(d)}<button class="back" id="bk">→ رجوع</button>
    <h1>${esc(u.name)}</h1><p class="m">${esc(u.en)} · ${lim}</p>
    <div class="temps">${tc}<button class="btn" id="tb">سجّل الحرارة</button></div>
    <button class="btn w o" id="uph" style="margin:8px 0">📷 صوّر ${esc(u.kind === 'freezer' ? 'الفريزر' : 'التلاجة')} من جوه ${(d.photos || []).some(x => x.unit === u.id) ? '<span class="pill k">✓ اتصوّرت النهارده</span>' : '<span class="pill r">لسه النهارده</span>'}</button>${camInput('uphin')}
    ${map}
    <div class="legend"><span><i style="background:var(--g)"></i>فيه أصناف</span><span><i style="background:var(--or)"></i>ينتهي النهارده/بكره</span><span><i style="background:var(--red)"></i>فيه منتهي</span><span><i style="background:#7b4fb3"></i>صنف في غير مكانه</span></div>
    <p class="m">دوس على أي خانة عشان تشوف اللي فيها أو تدخّل/تطلّع/تنقل صنف.</p>
    <button class="btn w rc" id="recb">📖 الريسبيهات</button>`;
  if ($('#bk')) $('#bk').onclick = () => stepBack('u', () => { S.unit = ''; homeView(); });
  $('#tb').onclick = () => tempForm(u);
  bindAlerts(d);
  $('#uph').onclick = () => { if (!inFWin(d.settings)) return toast('تصوير التلاجات ' + fwinTxt(d.settings)); $('#uphin').click(); };
  $('#uphin').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const b64 = await shrinkImg(f, 1100, 0.6), m = await photoMeta(b64, f); doOp('photo', Object.assign({ id: 'P' + rid(), unit: u.id, b64 }, m), 'الصورة اتبعتت ✔'); } catch (m) { toast(String(m)); } };
  $('#recb').onclick = () => recipesList();
  app.querySelectorAll('.box').forEach(b => b.onclick = () => slotView(b.dataset.s));
}

function slotView(id) {
  const d = S.d, sl = d.slots.find(s => s.id === id);
  const bs = d.batches.filter(b => b.slot === id).sort((a, b) => a.exp < b.exp ? -1 : a.exp > b.exp ? 1 : a.prep < b.prep ? -1 : 1);
  modal(`<div class="hd"><h3>${esc(sl.full)}</h3><button class="x" aria-label="إغلاق">×</button></div>
    ${bs.length ? bs.map((b, i) => { const h = homeOf(d.slots, b.item, b.slot); return `<div class="batch ${h.length ? 'w' : status(b, d.today)}"><div class="top"><b ${recFor(b.item) ? `class="rlink" data-rc="${esc(recFor(b.item).id)}"` : ''}>${esc(b.item)}${recFor(b.item) ? ' 📖' : ''}</b>${i === 0 && bs.length > 1 ? '<span class="fifo">استخدم الأول</span>' : ''}<span class="q">${esc(b.qty)} ${esc(b.uom)}</span>${b.pending ? '<span class="pill o">مستني مزامنة</span>' : ''}</div>
      ${h.length ? `<div class="hint" style="color:#6a3fa3;font-weight:700">⚠ مكانه الصح: ${esc(h[0].full)}</div>` : ''}
      <div class="meta">${esc(b.cat)} · تحضير/استلام ${dmy(b.prep)} · انتهاء ${dmy(b.exp)} · <b>${leftTxt(b, d.today)}</b><br>سجّله: ${esc(b.by)} · ${esc(h12(b.at))}</div>
      <div class="acts"><button class="btn" data-a="سحب" data-b="${esc(b.id)}">سحب</button><button class="btn r" data-a="هالك" data-b="${esc(b.id)}">هالك</button><button class="btn o" data-a="mv" data-b="${esc(b.id)}">نقل</button><button class="btn o" data-a="fix" data-b="${esc(b.id)}">تصحيح</button>${recFor(b.item) ? `<button class="btn rc" data-rc="${esc(recFor(b.item).id)}">📖 الريسبي</button>` : ''}</div></div>`; }).join('')
      : '<div class="empty">الخانة دي فاضية</div>'}
    <br><button class="btn w" id="addb">+ دخول صنف في الخانة دي</button>`);
  $('#addb').onclick = () => addForm(sl);
  $('#sheet').querySelectorAll('.batch .meta').forEach((m, i) => { m.style.cursor = 'pointer'; m.insertAdjacentHTML('beforeend', ' <b class="tk">· التفاصيل ›</b>'); m.onclick = () => batchDetail(bs[i], { today: d.today, slots: d.slots, moves: d.moves || [], back: () => slotView(id) }); });
  $('#sheet').querySelectorAll('[data-rc]').forEach(x => x.onclick = () => recipeView(x.dataset.rc, () => slotView(id)));
  $('#sheet').querySelectorAll('[data-a]').forEach(x => x.onclick = () => {
    const b = d.batches.find(y => y.id === x.dataset.b);
    x.dataset.a === 'fix' ? fixForm(b) : x.dataset.a === 'mv' ? moveForm(b) : outForm(b, x.dataset.a);
  });
}

/* ===================== الريسبيهات ===================== */
const REC = { list: jget('bn_rec') || [] };
const recFor = item => { const n = norm(item); return REC.list.find(r => (r.items || []).some(x => norm(x) === n) || norm(r.name) === n); };
const recAuth = () => BOOT.mode === 'admin' ? { atoken: A.tok } : { token: S.tok };
async function loadRecipes(force) {
  const tok = BOOT.mode === 'admin' ? A.tok : S.tok, at = Number(store.get('bn_rec_at') || 0);
  if (!tok || (!force && REC.list.length && Date.now() - at < 3600e3)) return;
  try { REC.list = await call('recipes', recAuth()); jset('bn_rec', REC.list); store.set('bn_rec_at', String(Date.now())); } catch (e) {}
}
async function recImg(f) {
  const key = new Request(location.origin + '/__rec_img__/' + encodeURIComponent(f));
  try { const c = await caches.open('bn-rec-img'); const h = await c.match(key); if (h) return await h.text(); } catch (e) {}
  const r = await call('recImg', Object.assign(recAuth(), { f })); const url = 'data:image/jpeg;base64,' + r.b64;
  try { const c = await caches.open('bn-rec-img'); await c.put(key, new Response(url)); } catch (e) {}
  return url;
}
const fmtQ = v => { const n = Number(v); return isNaN(n) || v === '' || v == null ? esc(v) : String(Math.round(n * 1000) / 1000); };
function recipeView(id, back) {
  let r = REC.list.find(x => x.id === id); if (!r) return toast('الريسبي مش متاح لسه، افتح الأبلكيشن وانت على النت');
  r = Object.assign({}, r); if (!r.main && (r.steps || []).length) { r.main = r.steps[0]; r.steps = r.steps.slice(1); }
  const chip = (k, v) => v && v !== '-' && v !== 'None' ? `<span class="pill">${k}: <b><bdi>${esc(String(v).replace(/\s*Mins?\b/i, ' دقيقة').replace(/One\s*Pat[cs]?h?n?\b/i, 'باتش واحد').replace(/One\s*Item/i, 'طبق واحد'))}</bdi></b></span>` : '';
  const life = r.life != null && r.life !== '' ? r.life + ' ' + (String(r.lifeUnit).replace(/Days?/i, 'يوم')) : '';
  const dish = r.kind === 'dish';
  modal(`<div class="hd"><h3>${dish ? '🍽' : '📖'} ${esc(r.name)}${dish && r.cat ? `<br><small style="font-weight:400;color:var(--mut)">${esc(CATS[r.cat] || r.cat)}</small>` : ''}${r.items && r.items[0] ? `<br><small style="font-weight:400;color:var(--mut)">${esc(r.items[0])}</small>` : ''}</h3><button class="x" aria-label="إغلاق">×</button></div>
    ${back ? '<button class="back" id="rbk">→ رجوع</button>' : ''}
    ${r.main ? `<img class="rimg main" data-f="${esc(r.main)}" alt="">` : ''}
    <div class="pills" style="margin:10px 0">${chip('وقت التحضير', r.prep)}${chip(dish ? 'الكمية' : 'الباتش', r.batch)}${chip('اليلد', r.yld == null ? '' : fmtQ(r.yld) + ' كيلو')}${chip('الصلاحية', life)}${chip('الستيشن', r.station)}${chip('التخزين', r.container)}</div>
    ${(r.allergy || []).length ? `<div class="warn"><b>⚠ حساسية:</b> ${r.allergy.map(esc).join(' · ')}</div>` : ''}
    <h4 class="rh">المكونات</h4>
    <div class="scl"><b>📏 درّج الريسبي</b><span class="hint">دوس على أي مكوّن واكتب الكمية اللي عندك منه، أو اختار مضاعف أو يلد.</span>
      <div class="row"><button class="mini" data-mul="0.5">×½</button><button class="mini" data-mul="2">×2</button><button class="mini" data-mul="3">×3</button>${Number(r.yld) > 0 ? '<button class="mini" id="byld">على اليلد</button>' : ''}<button class="mini" id="sreset" hidden>↺ الأصلي</button></div>
      <div id="sedit"></div><div id="sinfo"></div></div>
    <div id="ingbox"></div>
    ${dish && Object.keys(r.links || {}).length ? `<h4 class="rh">التجهيزات اللي داخلة في الطبق</h4><div class="pills">${[...new Set(Object.values(r.links))].map(id => { const x = REC.list.find(y => y.id === id); return x ? `<button class="pill lk" data-lk="${esc(id)}">📖 ${esc(rn(x))}</button>` : ''; }).join('')}</div>` : ''}
    ${(r.tools || []).length ? `<h4 class="rh">الأدوات</h4><p class="m">${r.tools.map(esc).join(' · ')}</p>` : ''}
    <h4 class="rh">طريقة التحضير</h4><ol class="rs">${(r.method || []).map(t => `<li>${esc(t)}</li>`).join('')}</ol>
    ${(r.steps || []).length ? `<h4 class="rh">صور الخطوات</h4>${r.steps.map(f => `<img class="rimg" data-f="${esc(f)}" alt="">`).join('')}` : ''}`);
  secureRecipes(r.name);
  if ($('#rbk')) $('#rbk').onclick = back;
  const again = () => recipeView(id, back);
  $('#sheet').querySelectorAll('[data-lk]').forEach(b => b.onclick = e => { e.stopPropagation(); recipeView(b.dataset.lk, again); });
  scaleUI(r, again);
  $('#sheet').querySelectorAll('img.rimg').forEach(async im => {
    try { im.src = await recImg(im.dataset.f); } catch (e) { im.replaceWith(Object.assign(document.createElement('div'), { className: 'hint', textContent: e === OFFLINE ? '📷 الصورة هتظهر لما النت يرجع' : '📷 الصورة مش متاحة' })); }
  });
}
const rq = v => { if (!isFinite(v)) return ''; const a = Math.abs(v); return a === 0 ? '0' : String(a >= 100 ? Math.round(v) : a >= 10 ? Math.round(v * 10) / 10 : a >= 1 ? Math.round(v * 100) / 100 : Number(v.toPrecision(3))); };
const gHint = (v, u) => /كيلو|kg/i.test(u || '') && v > 0 && v < 1 ? ` <small class="og" style="text-decoration:none">= ${rq(v * 1000)} جرام</small>` : '';
const SC = { get(id) { const o = jget('bn_scale'); return o && o.d === todayLocal() && o.r && o.r[id] ? o.r[id] : null; },
  set(id, v) { let o = jget('bn_scale'); if (!o || o.d !== todayLocal()) o = { d: todayLocal(), r: {} }; if (v) o.r[id] = v; else delete o.r[id]; jset('bn_scale', o); } };
function scaleUI(r, again) {
  const ings = r.ings || [], sv = SC.get(r.id); let f = sv ? sv.f : 1, why = sv ? sv.why : '';
  const draw = () => {
    SC.set(r.id, f !== 1 ? { f, why } : null);
    $('#ingbox').innerHTML = `<table class="rt ing">${ings.map((i, k) => { const q = Number(i[1]), ok = i[1] !== '' && i[1] != null && !isNaN(q);
      const lk = (r.links || {})[i[0]];
      return `<tr data-k="${k}" class="${ok ? 'tap' : ''}"><td>${esc(i[0])}${lk ? ` <button class="lkb" data-lk="${esc(lk)}" aria-label="افتح ريسبي التجهيزة">📖</button>` : ''}</td><td dir="ltr">${ok ? `<b class="${f !== 1 ? 'sc' : ''}">${rq(q * f)}</b>${gHint(q * f, i[2])}${f !== 1 ? `<small class="og">${rq(q)}</small>` : ''}` : esc(i[1] == null ? '' : i[1])}</td><td>${esc(i[2])}</td></tr>`; }).join('')}</table>`;
    $('#sinfo').innerHTML = f !== 1 ? `<div class="msg k">متدرّج ${esc(why)} — كل الكميات <b>×${rq(f)}</b>${Number(r.yld) > 0 ? ` · اليلد بقى <b>${rq(Number(r.yld) * f)} كيلو</b>` : ''}<br><small>التدريج ده على موبايلك بس، وبيرجع للريسبي الأصلي لوحده الساعة 12 بالليل.</small></div>` : '';
    $('#sreset').hidden = f === 1;
    $('#ingbox').querySelectorAll('tr.tap').forEach(tr => tr.onclick = () => ask(+tr.dataset.k));
    $('#ingbox').querySelectorAll('[data-lk]').forEach(b => b.onclick = e => { e.stopPropagation(); recipeView(b.dataset.lk, again); });
  };
  const ask = k => {
    const i = ings[k], q = Number(i[1]);
    $('#sedit').innerHTML = `<label for="sq">عندك قد إيه من «${esc(i[0])}»؟ اكتبها بالـ <b>${esc(i[2] || 'وحدة')}</b> — الأصلي ${rq(q)} ${esc(i[2] || '')}${/كيلو/.test(i[2] || '') ? ' (مثلاً 750 جرام = 0.75)' : ''}</label><div class="row"><input id="sq" inputmode="decimal" dir="ltr" value=""><button class="btn" id="sgo">درّج</button></div>`;
    $('#sq').focus();
    const go = () => { const v = num($('#sq').value); if (!(v > 0) || !(q > 0)) return toast('اكتب كمية صحيحة'); f = v / q; why = `على ${i[0]} = ${rq(v)} ${i[2] || ''}`; $('#sedit').innerHTML = ''; draw(); };
    $('#sgo').onclick = go; $('#sq').onkeydown = e => { if (e.key === 'Enter') go(); };
  };
  $('#sheet').querySelectorAll('[data-mul]').forEach(b => b.onclick = () => { f = Number(b.dataset.mul); why = 'بمضاعف'; $('#sedit').innerHTML = ''; draw(); });
  if ($('#byld')) $('#byld').onclick = () => {
    $('#sedit').innerHTML = `<label for="sy">عاوز يلد قد إيه؟ (كيلو) — الأصلي ${rq(Number(r.yld))}</label><div class="row"><input id="sy" inputmode="decimal" dir="ltr"><button class="btn" id="sygo">درّج</button></div>`;
    $('#sy').focus(); $('#sygo').onclick = () => { const v = num($('#sy').value); if (!(v > 0)) return toast('اكتب كمية صحيحة'); f = v / Number(r.yld); why = `على يلد ${rq(v)} كيلو`; $('#sedit').innerHTML = ''; draw(); };
  };
  $('#sreset').onclick = () => { f = 1; why = ''; $('#sedit').innerHTML = ''; draw(); };
  draw();
}
const CATS = { Breakfast: 'بريكفاست', Sandwich: 'ساندوتشات', Salad: 'سلطات', Toastie: 'توستيز' };
function recipesList(q, tab) {
  if (!REC.list.length) { loadRecipes(true).then(() => REC.list.length ? recipesList(q, tab) : toast(navigator.onLine ? 'مفيش ريسبيهات لسه' : 'افتح الأبلكيشن وانت على النت مرة عشان الريسبيهات تتحمل')); return; }
  q = q || ''; const hasD = REC.list.some(r => r.kind === 'dish'); tab = hasD ? (tab || 'd') : 'p';
  const show = () => { const n = norm($('#rq').value).toLowerCase();
    const L = REC.list.filter(r => (n || (tab === 'd') === (r.kind === 'dish')) && (!n || norm(r.name).toLowerCase().includes(n) || (r.items || []).some(x => norm(x).includes(n))));
    let last = null;
    $('#rl').innerHTML = L.sort((a, b) => (a.kind === 'dish') === (b.kind === 'dish') ? 0 : a.kind === 'dish' ? -1 : 1).map(r => {
      const g = r.kind === 'dish' ? (CATS[r.cat] || r.cat || 'أطباق') : 'تجهيزات', h = g !== last ? `<div class="rgh">${esc(g)}</div>` : ''; last = g;
      return h + (r.kind === 'dish' ? `<button class="rli dsh" data-r="${esc(r.id)}">${r.main ? `<img class="rth" data-f="${esc(r.main)}" alt="">` : ''}<span><b>${esc(r.name)}</b><small>${esc((r.ings || []).length + ' مكون')}${(r.allergy || []).length ? ' · ⚠ ' + esc(algKeys(r).slice(0, 3).join('، ')) : ''}</small></span></button>`
        : `<button class="rli" data-r="${esc(r.id)}"><b>${esc((r.items || [])[0] || r.name)}</b><small>${esc(r.name)}</small></button>`); }).join('') || '<div class="empty">مفيش نتيجة</div>';
    $('#rl').querySelectorAll('[data-r]').forEach(b => b.onclick = () => recipeView(b.dataset.r, () => recipesList($('#rq') ? $('#rq').value : n, tab)));
    $('#rl').querySelectorAll('img.rth').forEach(async im => { try { im.src = await recImg(im.dataset.f); } catch (e) { im.remove(); } }); };
  modal(`<div class="hd"><h3>📖 الريسبيهات</h3><button class="x" aria-label="إغلاق">×</button></div>
    ${hasD ? `<div class="tabs" style="margin:0 0 10px"><button data-tb="d" class="${tab === 'd' ? 'on' : ''}">🍽 الأطباق</button><button data-tb="p" class="${tab === 'p' ? 'on' : ''}">🥣 التجهيزات</button></div>` : ''}
    <input id="rq" placeholder="دوّر بالاسم عربي أو إنجليزي" value="${esc(q)}" autocomplete="off"><div id="rl" style="margin-top:10px"></div>`);
  secureRecipes();
  $('#sheet').querySelectorAll('[data-tb]').forEach(b => b.onclick = () => recipesList($('#rq').value, b.dataset.tb));
  $('#rq').addEventListener('input', show); show();
}

/* ===================== تنبيهات المواعيد (حرارة + صور) ===================== */
const addMin = (hm, m) => { const [h, mi] = hm.split(':').map(Number), t = h * 60 + mi + m; return String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const SECTIONS = [{ id: 'sec_hot', name: 'قسم السخن', ic: '🔥' }, { id: 'sec_gm', name: 'قسم الجارد مانجيه', ic: '🥗' }, { id: 'sec_prep', name: 'قسم التجهيزات', ic: '🔪' }, { id: 'sec_shelf', name: 'الشيلف', ic: '🗄' }];
const PHOTO_UNITS = d => SECTIONS.concat(d.units.map(u => ({ id: u.id, name: u.name })));
const FWIN = s => ({ from: (s && s.fridge_from) || '21:00', to: (s && s.fridge_to) || '23:59' });
const inFWin = s => { const w = FWIN(s), n = nowHMlocal(); return n >= w.from && n <= w.to; };
const nowHMlocal = () => { const x = new Date(); return ('0' + x.getHours()).slice(-2) + ':' + ('0' + x.getMinutes()).slice(-2); };
const fwinTxt = s => { const t = hm => hm >= '23:55' ? '12 بالليل' : h12(hm); return 'من ' + t(FWIN(s).from) + ' لـ ' + t(FWIN(s).to); };
function dueAlerts(d) {
  const now = nowHM(), out = [];
  { const dw = new Date().getDay(); if (!weekQuizDone(d) && (dw === 3 || dw === 4)) out.push({ quiz: 1, k: 'quizw', txt: `🎓 اختبار الأسبوع لسه ماتعملش — آخر ميعاد ${dw === 4 ? 'النهارده' : 'بكره'} (الخميس)` }); }
  d.settings.checks.forEach(c => {
    if (addMin(c, 15) > now) return;
    const miss = d.units.filter(u => !d.temps.some(t => t.unit === u.id && t.check === c && (!t.date || t.date === d.today)));
    if (miss.length) out.push({ k: 't' + c, unit: miss[0].id, txt: `⏰ قراءة الحرارة بتاعة ${h12(c)} ناقصة في: ${miss.map(u => u.name).join('، ')}` });
  });
  const pb = d.settings.photo_by || '12:00';
  if (now >= pb) {
    const miss = SECTIONS.filter(u => !(d.photos || []).some(x => x.unit === u.id));
    if (miss.length) out.push({ k: 'p', photo: 1, unit: miss[0].id, txt: `📷 صور الأقسام ناقصة (الميعاد ${h12(pb)}): ${miss.map(u => u.name).join('، ')}` });
  }
  if (now >= FWIN(d.settings).from && now <= FWIN(d.settings).to) {
    const miss = d.units.filter(u => !(d.photos || []).some(x => x.unit === u.id));
    if (miss.length) out.push({ k: 'pf', photo: 1, unit: miss[0].id, txt: `📷 وقت تصوير التلاجات (${fwinTxt(d.settings)}): ${miss.map(u => u.name).join('، ')}` });
  }
  return out;
}
function alertsHTML(d) {
  const a = dueAlerts(d); if (!a.length) return '';
  return `<div class="alerts">${a.map((x, i) => `<button class="alert" data-al="${i}">${esc(x.txt)}<small>دوس هنا وسجّلها دلوقتي</small></button>`).join('')}</div>`;
}
function bindAlerts(d) {
  const a = dueAlerts(d);
  app.querySelectorAll('[data-al]').forEach(b => b.onclick = () => { const x = a[+b.dataset.al]; if (x.quiz) { quizStart(); } else if (x.photo && /^sec_/.test(x.unit)) { photosDay(); } else if (x.photo) { S.unit = x.unit; hpush('u'); unitView(); window.scrollTo(0, 0); if ($('#uphin')) $('#uphin').click(); } else { S.unit = x.unit; hpush('u'); unitView(); window.scrollTo(0, 0); const u = d.units.find(y => y.id === x.unit); if (u) tempForm(u); } });
  let seen = []; try { seen = JSON.parse(sessionStorage.getItem('bn_beeped') || '[]'); } catch (e) {}
  const fresh = a.filter(x => seen.indexOf(d.today + x.k) < 0);
  if (fresh.length) { beep(); try { sessionStorage.setItem('bn_beeped', JSON.stringify(seen.concat(fresh.map(x => d.today + x.k)))); } catch (e) {} if (navigator.vibrate) try { navigator.vibrate([300, 150, 300]); } catch (e) {} }
}
let AC = null;
function beep() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    [0, 0.35].forEach(t0 => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = 880; o.connect(g); g.connect(AC.destination); const t = AC.currentTime + t0; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); o.start(t); o.stop(t + 0.3); });
  } catch (e) {}
}
document.addEventListener('click', () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }, { once: true, capture: true });
setInterval(() => { if (BOOT.mode === 'app' && S.d && !$('#modal').classList.contains('on')) render(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && BOOT.mode === 'app' && S.d && !$('#modal').classList.contains('on')) render(); });

/* ===================== الصور (ضغط) ===================== */
function shrinkImg(file, max, q) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, (max || 1100) / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q || 0.6).split(',')[1]); };
    im.onerror = () => { URL.revokeObjectURL(url); rej('الصورة مش مقروءة'); };
    im.src = url;
  });
}
/* بصمة الصورة (dHash) + وقت التصوير: عشان نكشف الصورة المتكررة أو القديمة */
function photoMeta(b64, file) {
  return new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 9; c.height = 8; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 9, 8);
    const d = x.getImageData(0, 0, 9, 8).data, g = i => d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; let bits = '';
    for (let y = 0; y < 8; y++) for (let k = 0; k < 8; k++) bits += g(y * 9 + k) > g(y * 9 + k + 1) ? '1' : '0';
    let h = ''; for (let i = 0; i < 64; i += 4) h += parseInt(bits.slice(i, i + 4), 2).toString(16);
    const t = file && file.lastModified ? new Date(file.lastModified) : null;
    res({ hash: h, taken: t ? t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()) + ' ' + pad(t.getHours()) + ':' + pad(t.getMinutes()) : '' }); };
    im.onerror = () => res({ hash: '', taken: '' }); im.src = 'data:image/jpeg;base64,' + b64; });
}
const camInput = id => `<input type="file" id="${id}" accept="image/*" capture="environment" hidden>`;
/* كاميرا جوه البرنامج: كاميرا الموبايل الخارجية كانت بتقفل البرنامج على بعض الموبايلات، فبنصوّر من جوه */
const CAM = { s: null };
function camStop() { try { CAM.s && CAM.s.getTracks().forEach(t => t.stop()); } catch (e) { } CAM.s = null; const o = $('#camov'); if (o) o.remove(); }
async function camOpen(inp) {
  const give = f => { camStop(); if (!f) return; try { const dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { toast('مش قادر أستخدم الصورة'); } };
  const gal = () => { const g = document.createElement('input'); g.type = 'file'; g.accept = 'image/*'; g.onchange = () => give(g.files[0]); g.click(); };
  const ov = document.createElement('div'); ov.id = 'camov';
  ov.innerHTML = `<video id="camv" autoplay playsinline muted></video><div class="camhint" id="camh">بيفتح الكاميرا…</div>
    <div class="cambar"><button class="cbx" id="camx" aria-label="إلغاء">✖</button><button class="cshot" id="cams" aria-label="صوّر" disabled></button><button class="cbx" id="camg" aria-label="من الصور">🖼</button></div>`;
  document.body.appendChild(ov);
  $('#camx').onclick = () => camStop(); $('#camg').onclick = () => { camStop(); gal(); };
  try {
    CAM.s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
    const v = $('#camv'); if (!v) return camStop(); v.srcObject = CAM.s; await v.play().catch(() => { });
    $('#camh').textContent = 'وجّه الكاميرا على الورقة ودوس الزرار'; $('#cams').disabled = false;
    $('#cams').onclick = () => { const w = v.videoWidth, h = v.videoHeight; if (!w) return; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(v, 0, 0, w, h);
      c.toBlob(b => give(b ? new File([b], 'cam_' + Date.now() + '.jpg', { type: 'image/jpeg' }) : null), 'image/jpeg', .92); };
  } catch (e) { camStop(); toast('الكاميرا مش متاحة — اختار الصورة'); gal(); }
}
document.addEventListener('click', e => { const t = e.target; if (t && t.tagName === 'INPUT' && t.type === 'file' && t.hasAttribute('capture') && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.DataTransfer) { e.preventDefault(); camOpen(t); } }, true);
async function showImg(f, title, back) {
  modal(`<div class="hd"><h3>${esc(title || 'صورة')}</h3><button class="x" aria-label="إغلاق">×</button></div>${back ? '<button class="back" id="ivb">→ رجوع</button>' : ''}<div id="iv" class="hint">بيحمّل…</div>`);
  if (back) { $('#ivb').onclick = back; $('#sheet').querySelector('.x').onclick = back; }
  try { const u = await recImg(f); $('#iv').outerHTML = `<img class="rimg" src="${u}" alt="">`; } catch (e) { $('#iv').textContent = e === OFFLINE ? 'محتاج نت عشان الصورة تظهر' : 'الصورة مش متاحة'; }
}
function lazyImgs(root) { (root || document).querySelectorAll('img[data-f]:not([src])').forEach(async im => { try { im.src = await recImg(im.dataset.f); } catch (e) { im.classList.add('noimg'); } }); }

/* ===================== صور اليوم ===================== */
function photosDay() {
  const d = S.d, ph = d.photos || [];
  modal(`<div class="hd"><h3>📷 صور اليوم</h3><button class="x" aria-label="إغلاق">×</button></div>
    <p class="hint">صوّر <b>كل قسم</b> (السخن، الجارد مانجيه، التجهيزات، الشيلف)، وكل تلاجة وفريزر <b>من جوه وبابها مفتوح</b>. آخر ميعاد للأقسام ${esc(h12(d.settings.photo_by || '12:00'))}، والتلاجات والفريزرات بتتصوّر <b>${esc(fwinTxt(d.settings))}</b>.</p>
    <div class="list">${PHOTO_UNITS(d).map((u, i) => { const mine = ph.filter(x => x.unit === u.id); return `${i === 0 ? '<div class="rgh">أقسام المطبخ</div>' : i === SECTIONS.length ? '<div class="rgh">التلاجات والفريزرات</div>' : ''}<div class="li"><b class="grow">${u.ic ? u.ic + ' ' : ''}${esc(u.name)}</b>${mine.length ? `<span class="pill k">✓ ${mine.length} صورة · ${esc(mine[mine.length - 1].by)}</span>` : '<span class="pill r">لسه</span>'}<button class="btn" data-ph="${esc(u.id)}">📷 صوّر</button></div>`; }).join('')}</div>
    ${d.approver ? phHistHtml(d) : ''}
    ${camInput('phin')}<div id="am" hidden></div>`);
  $('#sheet').querySelectorAll('[data-phv]').forEach(b => b.onclick = () => showImg(b.dataset.phv, b.dataset.t, photosDay));
  let cur = '';
  $('#sheet').querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { if (!/^sec_/.test(b.dataset.ph) && !inFWin(d.settings)) return toast('تصوير التلاجات ' + fwinTxt(d.settings)); cur = b.dataset.ph; $('#phin').click(); });
  $('#phin').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const b64 = await shrinkImg(f, 1100, 0.6), m = await photoMeta(b64, f); doOp('photo', Object.assign({ id: 'P' + rid(), unit: cur, b64 }, m), 'الصورة اتبعتت ✔'); setTimeout(photosDay, 50); }
    catch (m) { errBox('am', m); }
  };
}

/* صور التقفيل لمدير المطبخ: امبارح بالليل + النهارده */
function phHistHtml(d) {
  const L = (d.phHist || []).slice().sort((a, b) => a.at < b.at ? 1 : -1); if (!L.length) return '<h4 class="rh">🌙 صور التقفيل</h4><div class="empty">مفيش صور في آخر يومين</div>';
  const g = {}; L.forEach(x => (g[x.date] = g[x.date] || []).push(x));
  return '<h4 class="rh">🌙 صور التقفيل (آخر يومين) — دوس على أي صورة تفتحها</h4>' + Object.keys(g).sort().reverse().map(k => `<div class="rgh">${esc(dmy(k))}${k === d.today ? ' · النهارده' : ''}</div><div class="list">${g[k].map(x => `<div class="li"><span class="grow" style="text-align:start"><b>${esc(x.unitName || x.unit)}</b><small>${esc(x.by)} · ${esc(h12(String(x.at).slice(11)))}</small></span>${x.file ? `<button class="mini" data-phv="${esc(x.file)}" data-t="${esc((x.unitName || x.unit) + ' · ' + dmy(x.date))}">📷 افتح</button>` : ''}</div>`).join('')}</div>`).join('');
}

/* ===================== طلبية الخضار ===================== */
const VEG = () => RV.items.filter(i => /HERB|FRUIT|VEG/i.test(i.section || ''));
const OST = { 'مستني موافقة': ['w', '⏳ مستنية الموافقة'], 'اتوافق': ['k', '✔ اتوافق عليها'], 'اترفض': ['r', '✖ اترفضت'], 'اتشال': ['r', 'اتشال'] };
function groupOrders(L) { const g = {}; L.forEach(o => (g[o.id] = g[o.id] || []).push(o)); return Object.keys(g).map(k => g[k]).sort((a, b) => a[0].at < b[0].at ? 1 : -1); }
let OQ = null;
async function orderStart() {
  if (!VEG().length) { toast('بيحمّل الأصناف…'); await loadItems(true); }
  if (!VEG().length) return toast(navigator.onLine ? 'مفيش أصناف خضار في ليستة الاستلام' : 'افتح الطلبية مرة وانت على النت عشان الأصناف تتحمل');
  OQ = OQ || { q: {}, note: '' }; orderView();
}
const OXU = ['كيلو', 'جرام', 'عدد', 'ربطة', 'كرتونة', 'علبة', 'شوال'];
const oxRow = x => `<div class="oli ox ${x.name && num(x.qty) > 0 ? 'on' : ''}" data-ox="${esc(x.id)}"><div class="oxg"><input data-k="name" value="${esc(x.name)}" placeholder="اسم الصنف (مثلاً: كرنب أحمر)" maxlength="60"><div class="row" style="gap:6px"><input type="number" inputmode="decimal" min="0" step="0.1" data-k="qty" value="${esc(x.qty)}" placeholder="الكمية"><select data-k="unit">${OXU.map(u => `<option ${u === x.unit ? 'selected' : ''}>${u}</option>`).join('')}</select><button class="mini oxd" aria-label="شيل">✖</button></div><input data-k="comment" value="${esc(x.comment)}" placeholder="💬 كومنت (اختياري)" maxlength="100"></div></div>`;
function orderView(tab) {
  const d = S.d, mine = groupOrders((d.orders || []));
  tab = tab || 'new';
  const secs = { VEGETABLES: '🥕 خضار', HERBS: '🌿 أعشاب', FRUIT: '🍋 فاكهة' };
  const its = VEG(), n = Object.values(OQ.q).filter(v => num(v) > 0).length, pendN = new Set((d.orders || []).filter(o => o.status === 'مستني موافقة').map(o => o.id)).size;
  modal(`<div class="hd"><h3>🥬 طلبية خضار</h3><button class="x" aria-label="إغلاق">×</button></div>
    <div class="tabs" style="margin:0 0 10px"><button data-ot="new" class="${tab === 'new' ? 'on' : ''}">طلبية جديدة</button><button data-ot="mine" class="${tab === 'mine' ? 'on' : ''}">طلبياتي${mine.length ? ' (' + mine.length + ')' : ''}</button>${d.approver ? `<button data-ot="appr" class="${tab === 'appr' ? 'on' : ''}">موافقات الفرع${pendN ? ' ⏳' + pendN : ''}</button>` : ''}</div>
    ${tab === 'new' ? `<p class="hint">اكتب الكمية اللي محتاجها قدام كل صنف وسيب الباقي فاضي. الطلبية بتروح لمدير المطبخ أو الشيف عمر يوافق عليها ويبعتها للمورد.</p>
    <input id="oqs" placeholder="دوّر على صنف" autocomplete="off">
    <div id="oql">${Object.keys(secs).map(sc => { const L = its.filter(i => String(i.section).toUpperCase().includes(sc.slice(0, 4))); return L.length ? `<div class="rgh">${secs[sc]}</div>` + L.map(i => `<div class="oli" data-nm="${esc(norm((i.ar || '') + ' ' + i.name).toLowerCase())}">${i.img ? `<img data-f="${esc(i.img)}" alt="">` : '<span class="noimg"></span>'}<span class="grow"><b>${esc(i.ar || i.name)}</b><small>${esc(i.name)}</small></span><input type="number" inputmode="decimal" min="0" step="0.1" data-oq="${esc(i.id)}" value="${esc(OQ.q[i.id] || '')}" placeholder="—" aria-label="الكمية"><select class="ou ous" data-ou="${esc(i.id)}" aria-label="الوحدة">${[...new Set([i.unit || 'KG'].concat(OXU))].map(u => `<option ${u === ((OQ.u || {})[i.id] || i.unit || 'KG') ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select><input class="ocm" data-oc="${esc(i.id)}" value="${esc((OQ.c || {})[i.id] || '')}" maxlength="100" placeholder="💬 كومنت على الصنف ده (اختياري) — مثلاً: حجم صغير"></div>`).join('') : ''; }).join('')}</div>
    <div class="rgh">➕ صنف مش في الليستة</div><div id="oxl">${(OQ.x || []).map(x => oxRow(x)).join('')}</div><button class="btn ghost w" id="oxa" style="margin:6px 0 4px">+ ضيف صنف مش موجود</button>
    <label>تاريخ الطلبية</label><input type="date" id="odt" value="${esc(OQ.date || d.today)}" max="${esc(addD(d.today, 7))}">
    <label>ملاحظة للطلبية (اختياري)</label><input id="onote" value="${esc(OQ.note)}" maxlength="200" placeholder="مثلاً: محتاجين الطلبية بدري بكره">
    <div id="am" hidden></div>
    <button class="btn w" id="ogo" style="margin-top:12px">ابعت الطلبية للموافقة <span id="ocnt">${n ? '(' + n + ' صنف)' : ''}</span></button>`
    : tab === 'appr' ? '<div id="oap"></div>' : `<div class="list">${mine.map(L => { const h = L[0], st = OST[h.status] || ['w', h.status]; const sent = L.some(o => o.sentAt);
      return `<div class="card"><div class="top"><b>${dmy(h.date)} · ${esc(h12(h.at.slice(11)))}</b><span class="pill ${st[0]}">${esc(st[1])}</span>${sent ? '<span class="pill k">📲 اتبعتت للمورد</span>' : ''}${h.pending ? '<span class="pill w">لسه متبعتتش (أوفلاين)</span>' : ''}</div><div class="s">${esc(h.by)}</div>
        <table class="rt">${L.map(o => `<tr class="${o.status === 'اتشال' ? 'bad' : ''}"><td>${esc(o.itemName)}${o.comment ? `<br><small class="tro">💬 ${esc(o.comment)}</small>` : ''}</td><td dir="ltr">${esc(o.qty)} ${esc(o.unit || '')}</td><td>${o.qtyOk !== '' && o.qtyOk != null && String(o.qtyOk) !== String(o.qty) ? `<small class="tro">اتعدّلت لـ ${esc(o.qtyOk)}</small>` : ''}</td></tr>`).join('')}</table>${h.pending ? '' : dateBtn('order', h.id, h.date)}${!h.pending && L.some(o => o.status === 'اتوافق') ? (() => { fillSup(L); const sps = [...new Set(L.filter(o => o.status === 'اتوافق').map(o => o.supplier))]; return `<div class="osend" data-oid="${esc(h.id)}">${sps.map(sp => `<div class="row" style="gap:6px;margin-top:8px"><b class="grow" style="align-self:center">${esc(sp)}</b><button class="mini" data-cwa="${esc(sp)}">📲 ابعت للمورد</button><button class="mini" data-cpdf="${esc(sp)}">📄 PDF</button></div>`).join('')}</div>`; })() : h.status === 'مستني موافقة' && !h.pending ? '<p class="hint" style="margin:6px 0 0">⏳ مستنية موافقة مدير المطبخ أو الشيف عمر — بعد الموافقة هتقدر تبعتها للمورد أو تنزلها PDF.</p>' : ''}</div>`; }).join('') || '<div class="empty">مفيش طلبيات في آخر أسبوع</div>'}</div>`}`);
  $('#sheet').querySelectorAll('[data-ot]').forEach(b => b.onclick = () => orderView(b.dataset.ot));
  if (tab === 'mine') bindDates($('#sheet'), { token: S.tok }, async () => { await syncNow(); orderView('mine'); });
  if (tab === 'mine') { const X = { br: { name: d.me.branchName } }, all = (d.orders || []).slice(); fillSup(all);
    $('#sheet').querySelectorAll('[data-cpdf]').forEach(b => b.onclick = async () => { const id = b.closest('[data-oid]').dataset.oid; b.disabled = true; try { const r = await orderFile(id, b.dataset.cpdf, X, all); if (r) { if (navigator.canShare && navigator.canShare({ files: [r.file] })) { try { await navigator.share({ files: [r.file], title: r.name }); } catch (e) { saveBlob(r.blob, r.name); } } else saveBlob(r.blob, r.name); toast('ملف الطلبية جاهز ✔'); } } catch (m) { toast(String(m)); } b.disabled = false; });
    $('#sheet').querySelectorAll('[data-cwa]').forEach(b => b.onclick = async () => { const id = b.closest('[data-oid]').dataset.oid, sp = b.dataset.cwa, L = all.filter(o => o.id === id && o.supplier === sp && o.status === 'اتوافق'); if (!L.length) return;
      const msg = `طلبية Brown Nose – ${X.br.name}\nالتاريخ: ${dmy(L[0].date)}\n\n` + L.map((o, i) => `${i + 1}- ${o.itemName}: ${o.qtyOk || o.qty} ${o.unit || ''}${o.comment ? ' (' + o.comment + ')' : ''}`).join('\n') + `\n\n${approverLine(L[0].decidedBy)}`;
      const ph = waNum(((d.sups || []).find(s => s.name === sp) || {}).phone || '');
      window.open('https://wa.me/' + (ph || '') + '?text=' + encodeURIComponent(msg), '_blank');
      try { await call('orderSent', { token: S.tok, id, supplier: sp }); } catch (e) { } });
  }
  if ($('#odt')) $('#odt').onchange = e => OQ.date = e.target.value;
  lazyImgs($('#sheet'));
  if (tab === 'appr') { ordersPanel($('#oap'), { orders: d.orders || [], sups: d.sups, today: d.today, brName: d.me.branchName, auth: { token: S.tok }, reload: async () => { await syncNow(); orderView('appr'); } }); return; }
  if (tab !== 'new') return;
  const cnt = () => { const k = Object.values(OQ.q).filter(v => num(v) > 0).length + (OQ.x || []).filter(x => x.name && num(x.qty) > 0).length; $('#ocnt').textContent = k ? '(' + k + ' صنف)' : ''; };
  const bindX = () => { $('#oxl').querySelectorAll('[data-ox]').forEach(el => { const x = OQ.x.find(y => y.id === el.dataset.ox); if (!x) return;
      el.querySelectorAll('[data-k]').forEach(inp => inp.oninput = inp.onchange = () => { x[inp.dataset.k] = inp.value; el.classList.toggle('on', !!(x.name && num(x.qty) > 0)); cnt(); });
      el.querySelector('.oxd').onclick = () => { OQ.x = OQ.x.filter(y => y !== x); el.remove(); cnt(); }; }); };
  $('#oxa').onclick = () => { OQ.x = OQ.x || []; const x = { id: rid().toLowerCase().replace(/[^0-9a-z]/g, '').slice(0, 12) || String(Date.now()), name: '', qty: '', unit: 'كيلو', comment: '' }; OQ.x.push(x); $('#oxl').insertAdjacentHTML('beforeend', oxRow(x)); bindX(); $('#oxl').lastElementChild.querySelector('[data-k=name]').focus(); };
  bindX();
  $('#sheet').querySelectorAll('[data-oq]').forEach(inp => inp.oninput = () => { OQ.q[inp.dataset.oq] = inp.value; inp.closest('.oli').classList.toggle('on', num(inp.value) > 0); cnt(); });
  $('#sheet').querySelectorAll('[data-oq]').forEach(inp => inp.closest('.oli').classList.toggle('on', num(inp.value) > 0));
  $('#sheet').querySelectorAll('[data-oc]').forEach(inp => inp.oninput = () => { OQ.c = OQ.c || {}; OQ.c[inp.dataset.oc] = inp.value; });
  $('#sheet').querySelectorAll('[data-ou]').forEach(s => s.onchange = () => { OQ.u = OQ.u || {}; OQ.u[s.dataset.ou] = s.value; });
  $('#onote').oninput = e => OQ.note = e.target.value;
  $('#oqs').oninput = e => { const q = norm(e.target.value).toLowerCase(); $('#oql').querySelectorAll('.oli').forEach(r => r.hidden = q && !r.dataset.nm.includes(q)); };
  $('#ogo').onclick = () => {
    const lines = Object.keys(OQ.q).filter(k => num(OQ.q[k]) > 0).map(k => { const i = its.find(x => x.id === k); return i ? { item: k, qty: num(OQ.q[k]), name: i.name + (i.ar ? ' – ' + i.ar : ''), unit: (OQ.u || {})[k] || i.unit, comment: ((OQ.c || {})[k] || '').trim() } : null; }).filter(Boolean);
    (OQ.x || []).filter(x => String(x.name || '').trim() && num(x.qty) > 0).forEach(x => lines.push({ item: 'X' + x.id, qty: num(x.qty), name: String(x.name).trim(), unit: x.unit || 'كيلو', comment: String(x.comment || '').trim(), custom: 1 }));
    if ((OQ.x || []).some(x => String(x.name || '').trim() && !(num(x.qty) > 0))) return errBox('am', 'اكتب الكمية للصنف الجديد');
    if (!lines.length) return errBox('am', 'اكتب كمية لصنف واحد على الأقل');
    try { doOp('order', { id: 'O' + rid(), lines, note: OQ.note, date: $('#odt') ? $('#odt').value : '' }, 'الطلبية اتبعتت للموافقة ✔'); OQ = null; } catch (m) { errBox('am', m); }
  };
}
/* ملف PDF للطلبية: بيترسم على canvas (عشان العربي يطلع مظبوط) وبعدين يتحط في PDF */
function loadJs(src) { return new Promise((ok, no) => { if ([...document.scripts].some(x => x.src === src)) return ok(); const t = document.createElement('script'); t.src = src; t.onload = ok; t.onerror = () => no('مش قادر أحمّل مكتبة الـ PDF — اتأكد من النت'); document.head.appendChild(t); }); }
function loadImgEl(src) { return new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }
async function orderPDF(o) {
  await loadJs('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  const W = 1240, need = 430 + 64 + o.lines.reduce((s, l) => s + 62 + (l.comment ? 34 : 0), 0) + 120 + (o.note ? 50 : 0) + 380, H = Math.max(1754, need), G = '#2E3B2A', F = getComputedStyle(document.body).fontFamily || 'Arial';
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const [logo, sig, mark] = await Promise.all([loadImgEl('logo.png'), loadImgEl('sig.png'), loadImgEl('mark.png')]);
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  const T = (t, px, py, sz, col, wt, al, dir) => { x.font = `${wt || 400} ${sz}px ${F}`; x.fillStyle = col || G; x.textAlign = al || 'right'; x.direction = dir || 'rtl'; x.fillText(String(t), px, py); };
  // علامة مائية: لوجو براون نوز
  if (mark) { x.save(); x.globalAlpha = .07; const mh = 620, mw = mark.width * mh / mark.height; x.drawImage(mark, (W - mw) / 2, (H - mh) / 2 + 40, mw, mh); x.restore(); }
  if (logo) { x.save(); x.globalAlpha = .06; const lw2 = 560, lh2 = logo.height * lw2 / logo.width; x.drawImage(logo, (W - lw2) / 2, H / 2 + 400, lw2, lh2); x.restore(); }
  // الهيدر
  x.fillStyle = G; x.fillRect(0, 0, W, 210);
  if (logo) { const lh = 110, lw = logo.width * lh / logo.height; x.fillStyle = '#F6F4EE'; x.beginPath(); x.roundRect(60, 50, lw + 40, lh, 18); x.fill(); x.drawImage(logo, 80, 50, lw, lh); }
  T('طلبية خضار', W - 70, 105, 54, '#fff', 800); T('Vegetable Order', W - 70, 160, 30, '#C9D4C3', 600, 'right', 'ltr');
  // بيانات
  const info = [['المورد', o.supplier || '—'], ['الفرع', o.branch], ['التاريخ', o.date], ['رقم الطلبية', o.id]];
  info.forEach(([k, v], i) => { const col = i % 2, row = (i / 2) | 0, px = col ? W / 2 - 30 : W - 70, py = 290 + row * 70; T(k + ':', px, py, 26, '#6b7568', 600); T(v, px - 170, py, 30, G, 700); });
  // الجدول
  let y = 430; const cols = [[W - 70, '#'], [W - 140, 'الصنف'], [600, 'Item'], [330, 'الكمية'], [190, 'الوحدة']];
  x.fillStyle = G; x.beginPath(); x.roundRect(60, y, W - 120, 64, 12); x.fill();
  cols.forEach(([px, t]) => T(t, px, y + 43, 26, '#fff', 700, 'right', /[a-z]/i.test(t) ? 'ltr' : 'rtl'));
  y += 64;
  o.lines.forEach((l, i) => {
    if (i % 2) { x.fillStyle = '#F1F4EF'; x.fillRect(60, y, W - 120, 62); }
    x.strokeStyle = '#DDE3D9'; x.lineWidth = 1; x.beginPath(); x.moveTo(60, y + 62); x.lineTo(W - 60, y + 62); x.stroke();
    const [en, ar] = String(l.itemName).split(' – ');
    T(i + 1, W - 70, y + 41, 26, '#6b7568', 600); T(ar || en, W - 140, y + 41, 28, G, 700); T(ar ? en : '', 600, y + 41, 24, '#4a5546', 500, 'right', 'ltr');
    T(l.qty, 330, y + 41, 30, G, 800, 'right', 'ltr'); T(l.unit || '', 190, y + 41, 24, '#4a5546', 600, 'right', 'ltr');
    if (l.comment) { T('💬 ' + l.comment, W - 140, y + 78, 22, '#a85d16', 600); y += 34; x.strokeStyle = '#DDE3D9'; x.beginPath(); x.moveTo(60, y + 62); x.lineTo(W - 60, y + 62); x.stroke(); }
    y += 62;
  });
  y += 30; T(`عدد الأصناف: ${o.lines.length}`, W - 70, y + 20, 26, G, 700);
  if (o.note) { y += 50; T('ملاحظة: ' + o.note, W - 70, y + 20, 24, '#4a5546', 500); }
  // الاعتماد
  const ay = Math.max(y + 120, H - 330);
  T('اعتماد:', W - 70, ay, 26, G, 700); { x.font = `700 26px ${F}`; const aw = x.measureText('اعتماد:').width; T('Approved by /', W - 80 - aw, ay, 26, G, 700, 'right', 'ltr'); }
  const omar = !o.who || /Omar Abd El-Aziz/.test(o.who);
  if (omar && sig) { const sh = 110, sw = sig.width * sh / sig.height; x.drawImage(sig, W - 70 - sw, ay + 20, sw, sh); }
  if (omar) T('Omar Abd El-Aziz – Executive Chef', W - 70, ay + 175, 24, G, 600, 'right', 'ltr');
  else { T(o.who, W - 70, ay + 80, 32, G, 700); T('مدير المطبخ – Kitchen Manager', W - 70, ay + 130, 24, '#4a5546', 600); }
  x.fillStyle = G; x.fillRect(0, H - 50, W, 50); T("Omar's Kitchens BN · Brown Nose Coffee", W / 2, H - 17, 20, '#C9D4C3', 500, 'center', 'ltr');
  const ph = 595.28 * H / W, pdf = new window.jspdf.jsPDF({ unit: 'pt', format: [595.28, ph] });
  pdf.addImage(c.toDataURL('image/jpeg', .92), 'JPEG', 0, 0, 595.28, ph);
  return pdf.output('blob');
}
async function orderFile(id, sp, X, all) {
  const L = (all || []).filter(o => o.id === id && o.supplier === sp && o.status === 'اتوافق');
  const h = L[0]; if (!h) return toast('مفيش أصناف متوافق عليها');
  toast('بيجهّز ملف الطلبية…');
  const blob = await orderPDF({ id: '#' + String(id).slice(-6).toUpperCase(), supplier: sp, branch: 'Brown Nose – ' + X.br.name, date: h.date.split('-').reverse().join('/'), note: h.note, who: h.decidedBy, lines: L.map(o => ({ comment: o.comment, itemName: o.itemName, qty: o.qtyOk !== '' && o.qtyOk != null ? o.qtyOk : o.qty, unit: o.unit })) });
  const name = `طلبية خضار ${X.br.name} ${h.date}.pdf`, file = new File([blob], name, { type: 'application/pdf' });
  return { blob, file, name };
}
document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('#bkgo'); if (!b) return; if (!navigator.onLine) return toast('محتاج نت');
  b.disabled = true; b.textContent = '⏳ بيجهّز الملف… (ممكن دقيقة)';
  try { const r = await call('backupXlsx', { atoken: A.tok }); const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    saveBlob(new Blob([u8], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), r.name); toast('نزل الباك أب ✔ — هتلاقيه في Downloads'); A.d.lastBackup = new Date().toISOString().slice(0, 10); b.textContent = '✔ نزل'; }
  catch (m) { b.disabled = false; b.textContent = '⬇ نزّل باك أب'; toast(String(m.message || m)); } });
function saveBlob(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }

/* الأدمن: موافقة + واتساب للمورد */
function waNum(ph) { ph = String(ph || '').replace(/\D/g, ''); if (/^01\d{9}$/.test(ph)) ph = '2' + ph; return ph; }
/* الأصناف اللي ملهاش مورد متسجّل تروح مع المورد الأساسي بتاع الطلبية (عشان ماتقعش من الواتساب والـ PDF) */
function fillSup(orders) {
  const main = {}; orders.forEach(o => { if (o.supplier) { const m = main[o.id] = main[o.id] || {}; m[o.supplier] = (m[o.supplier] || 0) + 1; } });
  orders.forEach(o => { if (!o.supplier) { const m = main[o.id] || {}; o.supplier = Object.keys(m).sort((a, b) => m[b] - m[a])[0] || 'المورد'; } });
  return orders;
}
function ordersPanel(el, O) {
  fillSup(O.orders || []);
  const X = { br: { name: O.brName } }, G = groupOrders(O.orders), sups = O.sups || [];
  el.innerHTML = G.length ? G.map(L => { const h = L[0], st = OST[h.status] || ['w', h.status], pend = h.status === 'مستني موافقة', ok = h.status === 'اتوافق' || L.some(o => o.status === 'اتوافق');
    const bySup = {}; L.filter(o => o.status === 'اتوافق').forEach(o => (bySup[o.supplier || 'من غير مورد'] = bySup[o.supplier || 'من غير مورد'] || []).push(o));
    return `<div class="card rcv" data-oid="${esc(h.id)}"><div class="top"><b>طلبية ${esc(h.by)}</b><span class="pill ${st[0]}">${esc(st[1])}</span></div>
      <div class="s">${dmy(h.date)} · ${esc(h12(h.at.slice(11)))}${h.note ? ' · ' + esc(h.note) : ''}${h.decidedBy ? ' · القرار: ' + esc(h.decidedBy) : ''}</div>
      <table class="rt">${L.map(o => `<tr class="${o.status === 'اتشال' ? 'bad' : ''}"><td>${esc(o.itemName)}<br><small>${esc(o.supplier || '')}</small>${o.comment ? `<br><small class="tro">💬 ${esc(o.comment)}</small>` : ''}</td><td dir="ltr">${pend || O.editing === h.id ? `<input type="number" inputmode="decimal" min="0" step="0.1" class="oqa" data-it="${esc(o.item)}" value="${esc(pend ? o.qty : (o.qtyOk !== '' ? o.qtyOk : o.qty))}" aria-label="الكمية">` : esc(o.qtyOk !== '' ? o.qtyOk : o.qty)} ${esc(o.unit || '')}</td><td>${!pend && o.qtyOk !== '' && String(o.qtyOk) !== String(o.qty) ? `<small class="tro">الشيف طلب ${esc(o.qty)}</small>` : ''}</td></tr>`).join('')}</table><div class="row" style="gap:6px;margin-top:6px">${dateBtn('order', h.id, h.date)}${h.status !== 'اترفض' ? lineAdd('order', h.id) : ''}</div>
      ${pend ? `<p class="hint" style="margin:6px 0">عدّل أي كمية لو محتاج (اكتب 0 عشان تشيل الصنف)، وبعدين وافق.</p><div class="row"><button class="btn" data-ok="1">✔ وافق</button><button class="btn r" data-ok="0">✖ ارفض</button></div>` : ''}
      ${(() => { const e = L.filter(o => o.edits).map(o => String(o.edits).split(' | ').slice(-1)[0].replace(/: /, ' — ' + o.itemName.split(' – ').pop() + ': ')); return e.length ? `<p class="hint" style="margin:6px 0;color:#a85d16">✏️ اتعدّلت بعد الموافقة: ${esc(e.join(' · '))}</p>` : ''; })()}
      ${ok && O.editing === h.id ? `<div class="row" style="margin-top:8px"><button class="btn" data-esave="1">💾 احفظ الكميات</button><button class="btn o" data-ecancel="1">إلغاء</button></div>` : ok ? `<button class="btn o w" data-edit="1" style="margin-top:8px">✏️ عدّل الكميات</button>` : ''}
      ${ok && O.editing !== h.id ? Object.keys(bySup).map(sp => { const sent = bySup[sp].some(o => o.sentAt); const ph = (sups.find(x => x.supplier === sp) || {}).phone || '';
        return `<div class="row" style="margin-top:8px;gap:8px"><button class="btn" data-pdf="${esc(sp)}">📄 ملف PDF</button>${navigator.canShare ? `<button class="btn" data-shr="${esc(sp)}">📤 شارك الملف</button>` : ''}</div><button class="btn w ${sent ? 'o' : ''}" data-wa="${esc(sp)}" data-ph="${esc(ph)}" style="margin-top:8px">📲 ابعت لـ ${esc(sp)} على واتساب ${sent ? '(اتبعتت ✓ — ابعت تاني)' : ''}</button>`; }).join('') : ''}</div>`; }).join('') : '<div class="list"><div class="empty">مفيش طلبيات خضار في آخر 14 يوم</div></div>';
  el.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => {
    const c = b.closest('[data-oid]'), id = c.dataset.oid, ok = b.dataset.ok === '1';
    const lines = [...c.querySelectorAll('.oqa')].map(i => ({ item: i.dataset.it, qty: i.value === '' ? 0 : num(i.value) }));
    if (ok && !lines.some(l => l.qty > 0)) return toast('كل الكميات صفر — ارفض الطلبية بدل كده');
    b.disabled = true; try { await call('orderDecide', Object.assign({ id, ok, lines }, O.auth)); toast(ok ? 'اتوافق عليها ✔ — ابعتها للمورد' : 'اترفضت'); await O.reload(); } catch (m) { b.disabled = false; toast(String(m)); }
  });
  bindDates(el, O.auth, O.reload); bindLines(el, O.auth, O.reload);
  el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => { O.editing = b.closest('[data-oid]').dataset.oid; ordersPanel(el, O); });
  el.querySelectorAll('[data-ecancel]').forEach(b => b.onclick = () => { O.editing = null; ordersPanel(el, O); });
  el.querySelectorAll('[data-esave]').forEach(b => b.onclick = async () => {
    const c = b.closest('[data-oid]'), id = c.dataset.oid, lines = [...c.querySelectorAll('.oqa')].map(i => ({ item: i.dataset.it, qty: i.value === '' ? 0 : num(i.value) }));
    b.disabled = true; try { const r = await call('orderEdit', Object.assign({ id, lines }, O.auth)); O.editing = null; toast(r.n ? `اتعدّل ${r.n} صنف ✔ — ابعت الملف الجديد للمورد` : 'مفيش تغيير'); await O.reload(); } catch (m) { b.disabled = false; toast(String(m)); }
  });
  el.querySelectorAll('[data-pdf]').forEach(b => b.onclick = async () => { const id = b.closest('[data-oid]').dataset.oid; b.disabled = true; try { const r = await orderFile(id, b.dataset.pdf, X, O.orders); if (r) { saveBlob(r.blob, r.name); toast('الملف نزل ✔ — ابعته للمورد على واتساب'); } } catch (m) { toast(String(m)); } b.disabled = false; });
  el.querySelectorAll('[data-shr]').forEach(b => b.onclick = async () => { const id = b.closest('[data-oid]').dataset.oid, sp = b.dataset.shr; b.disabled = true; try { const r = await orderFile(id, sp, X, O.orders); if (!r) return; if (navigator.canShare({ files: [r.file] })) { await navigator.share({ files: [r.file], title: r.name, text: 'طلبية Brown Nose – ' + X.br.name }); try { await call('orderSent', Object.assign({ id, supplier: sp }, O.auth)); } catch (e) {} } else { saveBlob(r.blob, r.name); } } catch (m) { if (String(m).indexOf('AbortError') < 0) toast(String(m)); } b.disabled = false; });
  el.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => {
    const c = b.closest('[data-oid]'), id = c.dataset.oid, sp = b.dataset.wa;
    const L = O.orders.filter(o => o.id === id && o.supplier === sp && o.status === 'اتوافق');
    const msg = `طلبية Brown Nose – ${X.br.name}\nالتاريخ: ${dmy(O.today)}\n\n` + L.map((o, i) => `${i + 1}- ${o.itemName}: ${o.qtyOk || o.qty} ${o.unit || ''}${o.comment ? ' (' + o.comment + ')' : ''}`).join('\n') + `\n\n${approverLine(L[0] && L[0].decidedBy)}`;
    modal(`<div class="hd"><h3>📲 واتساب ${esc(sp)}</h3><button class="x" aria-label="إغلاق">×</button></div>
      <label>رقم الواتساب بتاع المورد</label><input id="wph" inputmode="tel" dir="ltr" value="${esc(b.dataset.ph)}" placeholder="01xxxxxxxxx">
      <p class="hint">الرقم بيتحفظ للمرات الجاية. لو سبته فاضي، واتساب هيفتح وتختار الشات بنفسك.</p>
      <label>الرسالة</label><textarea id="wmsg" rows="9">${esc(msg)}</textarea><div id="am" hidden></div>
      <button class="btn w" id="wgo" style="margin-top:10px">افتح واتساب وابعت</button>`);
    $('#wgo').onclick = async () => {
      const ph = waNum($('#wph').value), text = $('#wmsg').value;
      if (ph && !/^\d{10,15}$/.test(ph)) return errBox('am', 'الرقم مش صح');
      window.open('https://wa.me/' + (ph || '') + '?text=' + encodeURIComponent(text), '_blank');
      try { if (ph !== waNum(b.dataset.ph)) await call('supPhone', Object.assign({ supplier: sp, phone: ph }, O.auth)); await call('orderSent', Object.assign({ id, supplier: sp }, O.auth)); } catch (m) {}
      closeM(); O.reload();
    };
  });
}

const approverLine = who => !who || /Omar Abd El-Aziz/.test(who) ? 'Chef Omar Abd El-Aziz – Executive Chef' : who + ' – Kitchen Manager';
function warnsHTML() {
  const W = (A.d.warns || []).filter(w => w.branch === A.br).sort((a, b) => a.at < b.at ? 1 : -1);
  return W.length ? `<h2 style="color:#b3261e">⚠ إنذارات الصور (آخر 30 يوم)</h2><div class="list">${W.map(w => `<div class="card" style="border:1.5px solid #f3b8b3"><div class="top"><b>${esc(w.name)}</b><span class="pill r">${esc(w.kind)}</span></div><div class="s">${dmy(w.date)} · ${esc(h12(String(w.at).slice(11)))} · ${esc(w.unit)}</div><p style="margin:6px 0">${esc(w.detail)}</p><div class="row" style="gap:6px">${w.file ? `<button class="mini" data-img="${esc(w.file)}" data-t="الصورة اللي اتبعتت">📷 اللي اتبعتت</button>` : ''}${w.match ? `<button class="mini" data-img="${esc(w.match)}" data-t="الصورة القديمة">🕘 الصورة القديمة</button>` : ''}</div></div>`).join('')}</div>` : '';
}
function wasteTab() {
  const G = groupBy((A.d.waste || []).filter(w => w.branch === A.br), 'sheet');
  const agg = {}; (A.d.waste || []).filter(w => w.branch === A.br && Number(w.qty) > 0).forEach(w => { const k = w.itemName + '|' + w.unit; agg[k] = (agg[k] || 0) + Number(w.qty); });
  const top = Object.keys(agg).sort((a, b) => agg[b] - agg[a]).slice(0, 10);
  $('#tab').innerHTML = (top.length ? `<h2>أكتر ويست في آخر 30 يوم</h2><div class="list">${top.map(k => { const [n, u] = k.split('|'); return `<div class="li"><b class="grow">${esc(n)}</b><span class="pill o" dir="ltr">${Math.round(agg[k] * 100) / 100} ${esc(u)}</span></div>`; }).join('')}</div>` : '') +
    `<h2>شيتات الويست</h2>` + (G.length ? G.map(L => { const h = L[0], ed = L.filter(w => w.edited === 'نعم').length;
    return `<div class="card rcv"><div class="top"><b>ويست ${shRange(L)}</b>${ed ? `<span class="pill w">🤖 ${ed} تعديل على القراءة</span>` : ''}</div><div class="s">${esc(h.by)} · اتسجل ${dmy(String(h.at).slice(0, 10))} ${esc(h12(String(h.at).slice(11)))}</div>
      <table class="rt">${L.map(w => `<tr class="${Number(w.qty) ? '' : 'bad'}"><td>${esc(w.itemName)}<br><small>📅 ${dmy(w.date)} · ${esc(w.reason || '')}</small>${w.edited === 'نعم' && w.ocr ? `<small class="tro">🤖 الشيت: ${esc(w.ocr)}</small>` : w.edited === 'اتضاف بإيد الشيف' ? '<small class="tro">اتضاف بإيد الشيف</small>' : ''}</td>${qtyTd('waste', w.id, w.qty, w.unit, true)}<td>${dateBtn('waste', w.sheet, w.date, w.id)}</td></tr>`).join('')}</table>
      ${h.photo ? `<button class="mini" data-img="${esc(h.photo)}">🧾 صورة الشيت</button>` : ''}</div>`; }).join('') : '<div class="list"><div class="empty">مفيش ويست في آخر 30 يوم</div></div>');
  bindDates($('#tab'), { atoken: A.tok }, adminLoad); bindQty($('#tab'), { atoken: A.tok }, adminLoad);
  $('#tab').querySelectorAll('[data-img]').forEach(b => b.onclick = () => showImg(b.dataset.img, 'شيت الويست'));
}
function ordersTab() { ordersPanel($('#tab'), { orders: (A.d.orders || []).filter(o => o.branch === A.br), sups: A.d.sups, today: A.d.today, brName: AB().br.name, auth: { atoken: A.tok }, reload: adminLoad }); }

/* ===================== الويست: صوّر الشيت ← اتقرا ← راجع ← اتسجل ===================== */
let WS = null;
const WUNITS = ['جرام', 'كجم', 'عدد', 'أوردر', 'لتر', 'مل', 'باكو'];
function wasteStart() { WS = WS || { b64: '', lines: [], removed: [], date: S.d.today, read: false }; wasteView(); }
function wsApply(r) {
  WS.lines = r.lines.map(l => ({ date: l.date || r.date || WS.date, name: l.text, qty: l.qty, unit: l.unit, reason: l.reason, item: l.item, sure: l.sure, ocrText: l.text, ocrQty: l.qty, ocrUnit: l.unit, ocrItem: l.item }));
  if (r.date) WS.date = r.date; WS.read = true; wasteView(); toast(`اتقرا ${WS.lines.length} صنف — راجعهم`);
}
/* القراية في الخلفية: لو Google زحمة الصورة بتتحفظ وتتقري لوحدها */
const GQK = { prep: 'التجهيزات', trans: 'التحويل', recv: 'الاستلام', waste: 'الويست' };
function gqCard(pred) {
  const L = (S.d.gq || []).filter(pred); if (!L.length) return '';
  return `<div class="warn gqc" style="background:#fdf2e6;color:#7a4510"><b>📥 شيتات بتتقري في الخلفية (${L.length})</b>${L.map(j => `<div class="li" style="margin-top:6px;background:#fff"><span class="grow" style="text-align:start"><b>${esc(GQK[j.action === 'readWaste' ? 'waste' : j.kind] || '')}</b><small style="display:block">اتصوّر ${esc(h12(String(j.at).slice(11)))} ${dmy(String(j.at).slice(0, 10))}</small></span>${j.status === 'اتقرا' ? `<button class="mini" data-gqo="${esc(j.id)}">✓ اتقرا — افتح وراجع</button>` : j.status === 'فشل' ? `<span class="pill r">ماتقراش</span><button class="mini" data-gqh="${esc(j.id)}">شيل</button>` : `<span class="pill o">⏳ بيتقري${Number(j.tries) ? ' (محاولة ' + esc(j.tries) + ')' : ''}</span>`}</div>`).join('')}</div>`;
}
function gqBind(pred, apply) {
  const box = $('#am'); if (!box) return;
  const c = gqCard(pred); if (c && !$('#sheet .gqc')) box.insertAdjacentHTML('beforebegin', c);
  $('#sheet').querySelectorAll('[data-gqo]').forEach(b => b.onclick = async () => { if (!navigator.onLine) return toast('محتاج نت'); b.disabled = true; b.textContent = '⏳ بيفتح…';
    try { const j = await call('gqOpen', { token: S.tok, id: b.dataset.gqo }); S.d.gq = (S.d.gq || []).filter(x => x.id !== b.dataset.gqo); await apply(j); } catch (m) { b.disabled = false; errBox('am', m); } });
  $('#sheet').querySelectorAll('[data-gqh]').forEach(b => b.onclick = async () => { b.disabled = true; try { await call('gqOpen', { token: S.tok, id: b.dataset.gqh, op: 'hide' }); S.d.gq = (S.d.gq || []).filter(x => x.id !== b.dataset.gqh); b.closest('.li').remove(); } catch (m) { b.disabled = false; errBox('am', m); } });
}
function gqQueuedMsg() { errBox('am', 'سيرفر Google زحمة دلوقتي — الصورة اتحفظت وهتتقري لوحدها في الخلفية. هيوصلك إشعار أول ما تخلص، وتلاقيها هنا فوق «اتقرا — افتح وراجع». تقدر تقفل وتكمّل شغلك.'); }
function wasteView(tab) {
  const d = S.d; tab = tab || 'new';
  const hist = groupBy(d.waste || [], 'sheet'); setTimeout(() => { if (tab === 'hist' && d.approver && $('#sheet .tabs') && !$('#sheet .odb')) { const w = document.createElement('div'); $('#sheet .tabs').after(w); odooBox(w, ['waste'], { token: S.tok }, d.me.branch, d.today); } }, 0);
  modal(`<div class="hd"><h3>🗑 الويست</h3><button class="x" aria-label="إغلاق">×</button></div>
    <div class="tabs" style="margin:0 0 10px"><button data-wt="new" class="${tab === 'new' ? 'on' : ''}">شيت جديد</button><button data-wt="hist" class="${tab === 'hist' ? 'on' : ''}">اللي اتسجل${hist.length ? ' (' + hist.length + ')' : ''}</button></div>
    ${tab === 'new' ? `<p class="hint">صوّر شيت الويست الورق كله واضح، والسيستم هيقرا الأصناف والكميات والسبب. راجع كل سطر وعدّل اللي غلط قبل ما تحفظ.</p>
    <div class="row"><button class="btn o" id="wcam">📷 ${WS.b64 ? 'صوّر تاني' : 'صوّر شيت الويست'}</button>${WS.b64 ? '<span class="pill k">✓ الصورة جاهزة</span>' : ''}</div>${camInput('wcin')}
    ${WS.b64 ? `<button class="btn w" id="wrd" style="margin-top:10px;background:#fdf2e6;color:#a85d16">🤖 ${WS.read ? 'اقرا الشيت تاني' : 'اقرا الشيت واملا الأصناف'}</button>` : ''}
    <label>تاريخ الشيت (للسطور اللي ملهاش تاريخ)</label><input type="date" id="wdt" value="${esc(WS.date)}">
    <h4 class="rh">الأصناف (${WS.lines.length})</h4>
    <div class="list">${WS.lines.map((l, i) => { const miss = !(num(l.qty) > 0) || !l.name; const ed = l.ocrText != null && (String(num(l.qty)) !== String(l.ocrQty) || l.name !== l.ocrText);
      return `<button class="li wl" data-wl="${i}"><span class="grow" style="text-align:start"><b>${esc(l.name || '—')}</b><small>📅 ${dmy(l.date || WS.date)} · ${esc(l.reason || 'من غير سبب')}</small>${l.ocrText != null ? `<small class="tro">🤖 الشيت: ${esc(l.ocrText)} = ${esc(l.ocrQty === '' ? '?' : l.ocrQty)} ${esc(l.ocrUnit || '')}</small>` : ''}</span><span dir="ltr"><b>${esc(l.qty === '' ? '?' : l.qty)}</b> ${esc(l.unit || '')}</span>${ed ? '<span class="pill w">اتعدّل</span>' : ''}${l.sure === false ? '<span class="pill o">راجعه</span>' : ''}${miss ? '<span class="pill r">ناقص</span>' : ''}</button>`; }).join('') || '<div class="empty">لسه مفيش أصناف — صوّر الشيت واقراه، أو ضيف بإيدك</div>'}</div>
    <button class="btn o w" id="wadd" style="margin-top:8px">+ ضيف صنف بإيدك</button>
    <div id="am" hidden></div>
    <button class="btn w" id="wgo" style="margin-top:12px">حفظ الويست (${WS.lines.length} صنف)</button>`
    : `<div class="list">${hist.map(L => `<div class="card"><div class="top"><b>${shRange(L)}</b><span class="s">${esc(L[0].by)} · ${esc(h12(String(L[0].at).slice(11)))}</span></div><table class="rt">${L.map(w => `<tr class="${Number(w.qty) ? '' : 'bad'}"><td>${esc(w.itemName)}<br><small>📅 ${dmy(w.date)} · ${esc(w.reason || '')}</small></td>${qtyTd('waste', w.id, w.qty, w.unit, !!S.d.approver)}<td>${w.edited === 'نعم' && w.ocr ? `<small class="tro">🤖 ${esc(w.ocr)}</small>` : ''}${dateBtn('waste', w.sheet, w.date, w.id)}${S.d.approver ? lineDel('waste', w.id) : ''}</td></tr>`).join('')}</table>${S.d.approver ? `<div class="row" style="margin-top:6px">${lineAdd('waste', L[0].sheet)}</div>` : ''}</div>`).join('') || '<div class="empty">مفيش ويست في آخر أسبوع</div>'}</div>`}`);
  $('#sheet').querySelectorAll('[data-wt]').forEach(b => b.onclick = () => wasteView(b.dataset.wt));
  if (tab !== 'new') { bindQty($('#sheet'), { token: S.tok }, async () => { await syncNow(); wasteView('hist'); }); bindLines($('#sheet'), { token: S.tok }, async () => { await syncNow(); wasteView('hist'); }); return bindDates($('#sheet'), { token: S.tok }, async () => { await syncNow(); wasteView('hist'); }); }
  $('#wdt').onchange = e => WS.date = e.target.value;
  $('#wcam').onclick = () => $('#wcin').click();
  $('#wcin').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { WS.b64 = await shrinkImg(f, 1800, 0.8); WS.read = false; wasteView(); } catch (m) { errBox('am', m); } };
  if ($('#wrd')) $('#wrd').onclick = async () => {
    if (!navigator.onLine) return toast('قراءة الشيت محتاجة نت');
    const b = $('#wrd'); b.disabled = true; b.textContent = '⏳ بيقرا الشيت…';
    try { const r = await call('readWaste', { token: S.tok, b64: WS.b64 });
      if (r.queued) { await syncNow(); wasteView(); return gqQueuedMsg(); }
      wsApply(r);
    } catch (m) { b.disabled = false; b.textContent = '🤖 اقرا الشيت واملا الأصناف'; errBox('am', m); }
  };
  gqBind(x => x.action === 'readWaste', async j => { WS.b64 = j.b64; wsApply(j.result); });
  $('#sheet').querySelectorAll('[data-wl]').forEach(b => b.onclick = () => wasteLine(+b.dataset.wl));
  $('#wadd').onclick = () => { WS.lines.push({ date: WS.date, name: '', qty: '', unit: 'جرام', reason: '' }); wasteLine(WS.lines.length - 1); };
  $('#wgo').onclick = async () => {
    if (!WS.lines.length) return errBox('am', 'مفيش أصناف');
    const bad = WS.lines.findIndex(l => !l.name || !(num(l.qty) > 0)); if (bad >= 0) return errBox('am', 'كمّل الكمية والاسم في: ' + (WS.lines[bad].name || 'سطر ' + (bad + 1)));
    if (!navigator.onLine) return errBox('am', 'حفظ الويست محتاج نت (عشان صورة الشيت)');
    const b = $('#wgo'); b.disabled = true; b.textContent = '⏳ بيحفظ…';
    try { await call('waste', { token: S.tok, id: 'W' + rid(), date: WS.date, b64: WS.b64, at: nowStr(), lines: WS.lines.map(l => ({ date: l.date || WS.date, name: l.name, qty: num(l.qty), unit: l.unit, reason: l.reason, item: l.item || '', ocrText: l.ocrText, ocrQty: l.ocrQty, ocrUnit: l.ocrUnit, ocrItem: l.ocrItem })), removed: WS.removed });
      WS = null; toast('الويست اتسجل ✔'); await syncNow(); wasteView('hist');
    } catch (m) { b.disabled = false; b.textContent = 'حفظ الويست'; errBox('am', m); }
  };
}
function wasteLine(i) {
  const l = WS.lines[i];
  modal(`<div class="hd"><h3>صنف ويست</h3><button class="x" aria-label="إغلاق">×</button></div>
    ${l.ocrText != null ? `<div class="warn" style="background:#fdf2e6;color:#a85d16">🤖 في الشيت: <b>${esc(l.ocrText)}</b> = ${esc(l.ocrQty === '' ? '?' : l.ocrQty)} ${esc(l.ocrUnit || '')}<br><small>لو عدّلت، الشيف التنفيذي هيشوف القراءة الأصلية وتعديلك.</small></div>` : ''}
    <label>التاريخ</label><input type="date" id="wd" value="${esc(l.date || WS.date)}" max="${esc(S.d.today)}">
    <label>الصنف</label><input id="wn" value="${esc(l.name)}" maxlength="80">
    <div class="row"><div class="grow"><label>الكمية</label><input id="wq" type="number" inputmode="decimal" min="0" step="any" value="${esc(l.qty)}"></div>
    <div class="grow"><label>الوحدة</label><select id="wu">${[...new Set(WUNITS.concat(l.unit ? [l.unit] : []))].map(u => `<option ${u === l.unit ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></div></div>
    <label>السبب</label><input id="wr" value="${esc(l.reason || '')}" maxlength="120" placeholder="مثلاً: انتهت صلاحيته، اتحرق، رجع من الزبون">
    <div id="am" hidden></div>
    <div class="row" style="margin-top:12px"><button class="btn" id="wok">تمام</button><button class="btn r" id="wdel">شيل</button></div>`);
  const back = () => wasteView();
  $('#sheet').querySelector('.x').onclick = () => { if (!WS.lines[i].name && !WS.lines[i].ocrText) WS.lines.splice(i, 1); back(); };
  $('#wok').onclick = () => { const n = $('#wn').value.trim(), q = $('#wq').value; if (!n || !(num(q) > 0)) return errBox('am', 'اكتب الصنف والكمية'); Object.assign(l, { date: $('#wd').value || WS.date, name: n, qty: num(q), unit: $('#wu').value, reason: $('#wr').value.trim(), sure: true }); back(); };
  $('#wdel').onclick = () => { if (l.ocrText != null) WS.removed.push({ ocrText: l.ocrText, ocrQty: l.ocrQty }); WS.lines.splice(i, 1); back(); };
}

/* ===================== تصوير الشيتات: التجهيزات / التحويل / الاستلام (+ الويست) ===================== */
const SHK = { prep: ['🍳', 'شيت التجهيزات', 'التجهيزات بتتسجل وتدخل التلاجة بتاريخ التجهيز، والصلاحية بتتحسب لوحدها.'], trans: ['🔁', 'شيت التحويل', 'التحويل من المطبخ للبار أو لفرع تاني.'], recv: ['📦', 'شيت الاستلام', 'البضاعة اللي وصلت من الموردين، من الشيت الورق.'] };
let SH = null;
function sheetsMenu() {
  const A2 = [['prep', 'pot', 'التجهيزات', 'c1'], ['trans', 'swap', 'التحويل', 'c3'], ['recv', 'box', 'الاستلام', 'c2'], ['waste', 'trash', 'الويست (الهالك)', 'c6']];
  modal(`<div class="hd"><h3>📄 تصوير الشيتات</h3><button class="x" aria-label="إغلاق">×</button></div>
    <p class="hint">اختار الشيت وصوّره، والسيستم هيقراه ويقسّمه على التواريخ اللي فيه. راجع كل سطر قبل ما تحفظ.</p>
    <div class="springboard sb4">${A2.map(([k, ic, t, c]) => `<button class="app" data-sk="${k}"><span class="ai ${c}">${ico(ic)}${(n => n ? `<b class="badge">${n}</b>` : '')((S.d.gq || []).filter(j => j.status === 'اتقرا' && (k === 'waste' ? j.action === 'readWaste' : j.action === 'readSheet' && j.kind === k)).length)}</span><span class="at">${t}</span></button>`).join('')}</div>${S.d.canExport ? '<div id="xbox" style="margin-top:12px"></div>' : ''}`);
  $('#sheet').querySelectorAll('[data-sk]').forEach(b => b.onclick = () => b.dataset.sk === 'waste' ? wasteStart() : sheetStart(b.dataset.sk));
  if (S.d.canExport) exportBox($('#xbox'), { token: S.tok }, S.d.me.branch, S.d.today);
}
function sheetStart(kind) { if (!SH || SH.kind !== kind) SH = { kind, b64: '', lines: [], date: S.d.today, read: false }; sheetView(); }
const shHist = kind => groupBy(kind === 'prep' ? S.d.prep || [] : kind === 'trans' ? S.d.trans || [] : (S.d.rsheet || []).map(r => Object.assign({ sheet: r.rcpt }, r)), 'sheet');
const shName = l => l.name || l.itemName || l.item || '—';
function shLineTxt(kind, l) {
  if (kind === 'prep') { const s = S.d.slots.find(x => x.id === l.slot); return s ? '📍 ' + s.full : '📍 اختار المكان'; }
  if (kind === 'trans') return (l.from || 'المطبخ') + ' ← ' + (l.to || 'البار') + (l.note ? ' · ' + l.note : '');
  return (SRC[l.source] ? SRC[l.source] + (l.source === 'purchase' && l.shop ? ' (' + l.shop + ')' : '') : '⚠ اختار المصدر') + (l.expiry ? ' · صلاحية ' + dmy(l.expiry) : '') + (l.rejected ? ' · مرفوض' : '');
}
const shMissing = (kind, l) => !l.name || !(num(l.qty) > 0) || (kind === 'prep' && (!l.slot || !l.uom)) || (kind === 'recv' && !SRC[l.source]);
const SRC = { store: '🏬 المخزن', veg: '🥬 الخضار', purchase: '🛒 مشتريات' };
const trOpts = sel => { const L = ['المطبخ', 'البار'].concat(((S.d && S.d.branches) || []).filter(b => b.id !== S.d.me.branch).map(b => b.name)); if (sel && L.indexOf(sel) < 0) L.push(sel); return L.map(x => `<option ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join(''); };
/* الشيت فيه كذا يوم: الشيف يختار اليوم اللي عاوز يسجله */
function shDayPick(days) {
  const all = SH.lines.slice(), box = document.createElement('div'); box.className = 'pick';
  box.innerHTML = `<div class="pk"><b>📅 الصورة فيها ${days.length} أيام</b><p class="hint" style="margin:6px 0 10px">عاوز تسجّل أنهي يوم؟</p>
    ${days.map(d => `<button class="btn w" data-dp="${d}" style="margin-bottom:8px">${esc(['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'][new Date(d + 'T12:00:00').getDay()])} ${dmy(d)} <small>(${all.filter(l => l.date === d).length} صنف)</small></button>`).join('')}
    <button class="btn o w" data-dp="*">كل الأيام (${all.length} صنف)</button></div>`;
  document.body.appendChild(box);
  box.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { const d = b.dataset.dp; if (d !== '*') { SH.lines = all.filter(l => l.date === d); SH.date = d; } box.remove(); sheetView(); toast(`${SH.lines.length} صنف — راجعهم`); });
}
function shApply(k, r) {
  SH.lines = r.lines.map(l => { const o = { date: l.date || r.date || SH.date, name: k === 'prep' ? (l.item || l.text) : l.text, qty: l.qty, unit: l.unit, item: k === 'prep' ? '' : l.item, from: l.from, to: l.to, note: l.note, source: l.source, shop: l.shop, expiry: l.expiry, rejected: l.rejected, sure: l.sure, ocrText: k === 'prep' ? (l.item || l.text) : l.text, ocrQty: l.qty, ocrUnit: l.unit };
    if (k === 'prep') { o.uom = guessUom(l.unit); o.slot = prepHome(o.name); } return o; });
  if (r.date) SH.date = r.date; SH.read = true;
  const days = [...new Set(SH.lines.map(l => l.date).filter(Boolean))].sort();
  if (k !== 'recv' && days.length > 1) { sheetView(); shDayPick(days); } else { sheetView(); toast(`اتقرا ${SH.lines.length} صنف — راجعهم`); }
}
function sheetView(tab) {
  const k = SH.kind, K = SHK[k]; tab = tab || 'new';
  const hist = shHist(k); setTimeout(() => { if (tab === 'hist' && S.d.approver && $('#sheet .tabs') && !$('#sheet .odb')) { const w = document.createElement('div'); $('#sheet .tabs').after(w); odooBox(w, [k], { token: S.tok }, S.d.me.branch, S.d.today); } }, 0);
  modal(`<div class="hd"><h3>${K[0]} ${K[1]}</h3><button class="x" aria-label="إغلاق">×</button></div>
    <div class="tabs" style="margin:0 0 10px"><button data-st="new" class="${tab === 'new' ? 'on' : ''}">شيت جديد</button><button data-st="hist" class="${tab === 'hist' ? 'on' : ''}">اللي اتسجل${hist.length ? ' (' + hist.length + ')' : ''}</button></div>
    ${tab === 'new' ? `<p class="hint">${esc(K[2])} صوّر الشيت كله واضح، وراجع كل سطر وعدّل اللي غلط قبل ما تحفظ.</p>
    <div class="row"><button class="btn o" id="scam">📷 ${SH.b64 ? 'صوّر تاني' : 'صوّر الشيت'}</button>${SH.b64 ? '<span class="pill k">✓ الصورة جاهزة</span>' : ''}</div>${camInput('scin')}
    ${SH.b64 ? `<button class="btn w" id="srd" style="margin-top:10px;background:#fdf2e6;color:#a85d16">🤖 ${SH.read ? 'اقرا الشيت تاني' : 'اقرا الشيت واملا الأصناف'}</button>` : ''}
    <label>تاريخ الشيت (للسطور اللي ملهاش تاريخ)</label><input type="date" id="sdt" value="${esc(SH.date)}" max="${esc(S.d.today)}">
    <h4 class="rh">الأصناف (${SH.lines.length})</h4>
    <div class="list">${SH.lines.map((l, i) => { const ed = l.ocrText != null && (String(num(l.qty)) !== String(l.ocrQty) || l.name !== l.ocrText);
      return `<button class="li wl" data-sl="${i}"><span class="grow" style="text-align:start"><b>${esc(l.name || '—')}</b><small>📅 ${dmy(l.date || SH.date)} · ${esc(shLineTxt(k, l))}</small>${l.ocrText != null ? `<small class="tro">🤖 الشيت: ${esc(l.ocrText)} = ${esc(l.ocrQty === '' ? '?' : l.ocrQty)} ${esc(l.ocrUnit || '')}</small>` : ''}</span><span dir="ltr"><b>${esc(l.qty === '' ? '?' : l.qty)}</b> ${esc(k === 'prep' ? l.uom || '' : l.unit || '')}</span>${ed ? '<span class="pill w">اتعدّل</span>' : ''}${l.sure === false ? '<span class="pill o">راجعه</span>' : ''}${shMissing(k, l) ? '<span class="pill r">ناقص</span>' : ''}</button>`; }).join('') || '<div class="empty">لسه مفيش أصناف — صوّر الشيت واقراه، أو ضيف بإيدك</div>'}</div>
    <button class="btn o w" id="sadd" style="margin-top:8px">+ ضيف صنف بإيدك</button>
    <div id="am" hidden></div>
    <button class="btn w" id="sgo" style="margin-top:12px">حفظ الشيت (${SH.lines.length} صنف)</button>`
    : `<div class="list">${hist.map(L => `<div class="card"><div class="top"><b>${shRange(L)}</b><span class="s">${esc(L[0].by)} · ${esc(h12(String(L[0].at).slice(11)))}</span></div><table class="rt">${L.map(w => `<tr class="${w.result === 'مرفوض' ? 'bad' : ''}"><td>${k === 'prep' && S.d.approver ? `<button class="lnk" data-pv="${esc(w.id)}">${esc(shName(w))} ›</button>` : esc(shName(w))}<br><small>📅 ${dmy(w.date)} · ${esc(k === 'prep' ? w.place + ' · ينتهي ' + dmy(w.exp) : k === 'trans' ? w.from + ' ← ' + w.to : (w.supplier || '') + (w.result === 'مرفوض' ? ' · مرفوض' : ''))}</small></td>${qtyTd(k, w.id, w.qty, w.unit, !!S.d.approver)}<td>${w.edited === 'نعم' && w.ocr ? `<small class="tro">🤖 ${esc(w.ocr)}</small>` : ''}${dateBtn(k, w.sheet, w.date, w.id)}</td></tr>`).join('')}</table></div>`).join('') || '<div class="empty">مفيش حاجة اتسجلت في آخر أسبوع</div>'}</div>`}`);
  $('#sheet').querySelectorAll('[data-st]').forEach(b => b.onclick = () => sheetView(b.dataset.st));
  if (tab !== 'new') { $('#sheet').querySelectorAll('[data-pv]').forEach(b => b.onclick = () => prepDetail(b.dataset.pv)); bindQty($('#sheet'), { token: S.tok }, async () => { await syncNow(); sheetView('hist'); }); return bindDates($('#sheet'), { token: S.tok }, async () => { await syncNow(); sheetView('hist'); }); }
  $('#sdt').onchange = e => SH.date = e.target.value;
  $('#scam').onclick = () => $('#scin').click();
  $('#scin').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { SH.b64 = await shrinkImg(f, 1800, 0.8); SH.read = false; sheetView(); } catch (m) { errBox('am', m); } };
  if ($('#srd')) $('#srd').onclick = async () => {
    if (!navigator.onLine) return toast('قراءة الشيت محتاجة نت');
    const b = $('#srd'); b.disabled = true; b.textContent = '⏳ بيقرا الشيت…';
    try { const r = await call('readSheet', { token: S.tok, kind: k, b64: SH.b64 });
      if (r.queued) { await syncNow(); sheetView(); return gqQueuedMsg(); }
      shApply(k, r);
    } catch (m) { b.disabled = false; b.textContent = '🤖 اقرا الشيت واملا الأصناف'; errBox('am', m); }
  };
  gqBind(x => x.action === 'readSheet' && x.kind === k, async j => { SH.b64 = j.b64; shApply(k, j.result); });
  $('#sheet').querySelectorAll('[data-sl]').forEach(b => b.onclick = () => sheetLine(+b.dataset.sl));
  $('#sadd').onclick = () => { SH.lines.push({ date: SH.date, name: '', qty: '', unit: '', uom: k === 'prep' ? 'كجم' : '' }); sheetLine(SH.lines.length - 1, true); };
  $('#sgo').onclick = async () => {
    if (!SH.lines.length) return errBox('am', 'مفيش أصناف');
    const bad = SH.lines.findIndex(l => shMissing(k, l)); if (bad >= 0) return errBox('am', 'كمّل البيانات في: ' + (SH.lines[bad].name || 'سطر ' + (bad + 1)));
    if (!navigator.onLine) return errBox('am', 'حفظ الشيت محتاج نت (عشان صورة الشيت)');
    const b = $('#sgo'); b.disabled = true; b.textContent = '⏳ بيحفظ…';
    try { await call('saveSheet', { token: S.tok, kind: k, id: { prep: 'P', trans: 'T', recv: 'R' }[k] + rid(), date: SH.date, b64: SH.b64, at: nowStr(), lines: SH.lines.map(l => ({ date: l.date || SH.date, name: l.name, qty: num(l.qty), unit: l.unit, uom: l.uom, slot: l.slot, item: l.item || '', from: l.from, to: l.to, note: l.note, source: l.source, shop: l.shop, expiry: l.expiry, rejected: !!l.rejected, ocrText: l.ocrText, ocrQty: l.ocrQty, ocrUnit: l.ocrUnit })) });
      SH = null; toast('الشيت اتسجل ✔'); await syncNow(); SH = { kind: k, b64: '', lines: [], date: S.d.today }; sheetView('hist');
    } catch (m) { b.disabled = false; b.textContent = 'حفظ الشيت'; errBox('am', m); }
  };
}
function guessUom(u) { const s = String(u || ''); const U = S.d.uoms || []; if (U.indexOf(s) >= 0) return s; if (/كيلو|كجم|kg/i.test(s)) return 'كجم'; if (/جرام|جم|gm|g\b/i.test(s)) return 'جرام'; if (/لتر|lt|l\b/i.test(s)) return 'لتر'; if (/علب/.test(s)) return 'علبة'; if (/كيس/.test(s)) return 'كيس'; if (/فاكيوم|vac/i.test(s)) return 'فاكيوم'; if (/عدد|قطع|pcs/i.test(s)) return 'قطعة'; return 'كجم'; }
function prepHome(name) { const d = S.d, n = String(name || ''); const s = d.slots.find(x => (x.items || []).indexOf(normA(n)) >= 0) || d.slots.find(x => (x.items || []).some(i => i && normA(n).indexOf(i) >= 0)); return s ? s.id : ''; }
function sheetLine(i, isNew) {
  const k = SH.kind, l = SH.lines[i], d = S.d;
  const fld = k === 'prep' ? `<label>التجهيزة</label><input id="ln" list="lifel" value="${esc(l.name)}" maxlength="60"><datalist id="lifel">${[...new Set(d.life.map(x => x.n))].map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="row"><div class="grow"><label>الكمية</label><input id="lq" type="number" inputmode="decimal" min="0" step="any" value="${esc(l.qty)}"></div><div class="grow"><label>الوحدة</label><select id="lu">${(d.uoms || []).map(u => `<option ${u === l.uom ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></div></div>
      <label>هتتحط فين؟</label><select id="lsl"><option value="">— اختار التلاجة والخانة —</option>${slotOptions(d, l.slot)}</select>`
    : `<label>الصنف</label><input id="ln" value="${esc(l.name)}" maxlength="80">
      <div class="row"><div class="grow"><label>الكمية</label><input id="lq" type="number" inputmode="decimal" min="0" step="any" value="${esc(l.qty)}"></div><div class="grow"><label>الوحدة</label><input id="lu" value="${esc(l.unit || '')}" maxlength="12" placeholder="كجم / عدد / علبة"></div></div>` +
      (k === 'trans' ? `<div class="row"><div class="grow"><label>من</label><select id="lf">${trOpts(l.from || 'المطبخ')}</select></div><div class="grow"><label>إلى</label><select id="lt">${trOpts(l.to || 'البار')}</select></div></div><label>ملاحظة</label><input id="lo" value="${esc(l.note || '')}" maxlength="120">`
        : `<label>مصدر الاستلام</label><div class="seg" id="lsrc">${Object.entries(SRC).map(([v, t]) => `<button type="button" data-src="${v}" class="${l.source === v ? 'on' : ''}">${t}</button>`).join('')}</div><div id="lshw" ${l.source === 'purchase' ? '' : 'hidden'}><label>اشتريت منين؟</label><input id="lsh" value="${esc(l.shop || '')}" maxlength="40" placeholder="مثلاً: سعودي ماركت"></div><label>تاريخ الصلاحية (لو مكتوب)</label><input type="date" id="lx" value="${esc(l.expiry || '')}"><label class="chk"><input type="checkbox" id="lr" ${l.rejected ? 'checked' : ''}> الصنف ده اترفض</label><label>ملاحظة</label><input id="lo" value="${esc(l.note || '')}" maxlength="120">`);
  modal(`<div class="hd"><h3>${SHK[k][0]} صنف</h3><button class="x" aria-label="إغلاق">×</button></div>
    ${l.ocrText != null ? `<div class="warn" style="background:#fdf2e6;color:#a85d16">🤖 في الشيت: <b>${esc(l.ocrText)}</b> = ${esc(l.ocrQty === '' ? '?' : l.ocrQty)} ${esc(l.ocrUnit || '')}<br><small>لو عدّلت، الشيف التنفيذي هيشوف القراءة الأصلية وتعديلك.</small></div>` : ''}
    <label>التاريخ</label><input type="date" id="ldt" value="${esc(l.date || SH.date)}" max="${esc(S.d.today)}">
    ${fld}<div id="am" hidden></div>
    <div class="row" style="margin-top:12px"><button class="btn" id="lok">تمام</button><button class="btn r" id="ldel">شيل</button></div>`);
  if (k === 'recv') $('#sheet').querySelectorAll('[data-src]').forEach(b => b.onclick = () => { l._src = b.dataset.src; $('#sheet').querySelectorAll('[data-src]').forEach(x => x.classList.toggle('on', x === b)); $('#lshw').hidden = b.dataset.src !== 'purchase'; });
  if (k === 'prep') $('#ln').onchange = () => { const h = prepHome($('#ln').value); if (h && !$('#lsl').value) $('#lsl').value = h; };
  $('#sheet').querySelector('.x').onclick = () => { if (isNew && !l.name) SH.lines.splice(i, 1); sheetView(); };
  $('#lok').onclick = () => { const n = $('#ln').value.trim(), q = $('#lq').value; if (!n || !(num(q) > 0)) return errBox('am', 'اكتب الصنف والكمية');
    const o = { date: $('#ldt').value || SH.date, name: n, qty: num(q), sure: true };
    if (k === 'prep') { if (!$('#lsl').value) return errBox('am', 'اختار هتتحط فين'); Object.assign(o, { uom: $('#lu').value, slot: $('#lsl').value }); }
    else { o.unit = $('#lu').value.trim(); o.note = $('#lo').value.trim(); if (k === 'trans') Object.assign(o, { from: $('#lf').value.trim(), to: $('#lt').value.trim() }); else { const s = l._src || l.source; if (!s) return errBox('am', 'اختار مصدر الاستلام'); Object.assign(o, { source: s, shop: s === 'purchase' ? $('#lsh').value.trim() : '', expiry: $('#lx').value, rejected: $('#lr').checked }); } }
    Object.assign(l, o); sheetView(); };
  $('#ldel').onclick = () => { SH.lines.splice(i, 1); sheetView(); };
}
const normA = s => String(s || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();

/* ===================== المعلبات والدراي: صورة التاريخ ← إشعار قبل الانتهاء ===================== */
const dryLim = (d, days) => { const t = new Date(d.today + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + (days || 7)); return t.toISOString().slice(0, 10); };
const dryNear = d => (d.dry || []).filter(x => x.status === 'active' && x.exp <= dryLim(d, d.dryDays));
const dryNearA = () => (A.d && A.d.dry || []).filter(x => x.branch === A.br && x.status === 'active' && x.exp <= dryLim(A.d, A.d.dryDays));
const dryPill = (x, d) => x.exp < d.today ? '<span class="pill r">انتهى</span>' : x.exp <= dryLim(d, d.dryDays) ? `<span class="pill o">ينتهي ${dmy(x.exp)}</span>` : `<span class="pill k">ينتهي ${dmy(x.exp)}</span>`;
let DR = null;
function dryStart() {
  const d = S.d, L = (d.dry || []).slice().sort((a, b) => a.exp < b.exp ? -1 : 1);
  modal(`<div class="hd"><h3>🥫 المعلبات والدراي</h3><button class="x" aria-label="إغلاق">×</button></div>
    <p class="hint">صوّر الجزء اللي عليه تاريخ الإنتاج والانتهاء، والسيستم هيقراه وينبّهك قبل الانتهاء بـ ${d.dryDays || 7} أيام. استخدم الأقدم انتهاءً الأول.</p>
    <button class="btn w" id="dnew">📷 + صنف جديد</button>
    <h4 class="rh">في المخزن (${L.length})</h4>
    <div class="list">${L.map((x, i) => `<div class="li"><span class="grow" style="text-align:start"><b>${esc(x.item)}</b><small>${esc(x.qty)} ${esc(x.unit || '')}${x.prod ? ' · إنتاج ' + dmy(x.prod) : ''} · ${esc(x.by)}</small></span>${i === 0 ? '<span class="fifo">استخدم الأول</span>' : ''}${dryPill(x, d)}<div class="row" style="gap:6px;width:100%;margin-top:6px">${x.photo ? `<button class="mini" data-img="${esc(x.photo)}">📷</button>` : ''}<button class="mini" data-de="${esc(x.id)}">✏ التواريخ</button><button class="mini" data-dd="${esc(x.id)}" data-op="done">خلص ✔</button><button class="mini" data-dd="${esc(x.id)}" data-op="waste">اتشال هالك</button></div></div>`).join('') || '<div class="empty">لسه مفيش أصناف متسجلة</div>'}</div><div id="am" hidden></div>`);
  $('#dnew').onclick = () => { DR = { b64: '', item: '', qty: '', unit: 'علبة', prod: '', exp: '' }; dryForm(); };
  $('#sheet').querySelectorAll('[data-img]').forEach(b => b.onclick = () => showImg(b.dataset.img, 'تاريخ الصنف'));
  $('#sheet').querySelectorAll('[data-de]').forEach(b => b.onclick = () => dryEditForm(L.find(x => x.id === b.dataset.de)));
  $('#sheet').querySelectorAll('[data-dd]').forEach(b => b.onclick = async () => { if (!navigator.onLine) return toast('محتاج نت');
    b.disabled = true; try { await call('dryDone', { token: S.tok, id: b.dataset.dd, op: b.dataset.op }); await syncNow(); dryStart(); } catch (m) { b.disabled = false; errBox('am', m); } });
}
function dryEditForm(x) {
  modal(`<div class="hd"><h3>✏ ${esc(x.item)}</h3><button class="x" aria-label="إغلاق">×</button></div>
    <p class="hint">عدّل التاريخ لو القراية غلطت أو اتكتب غلط. التعديل بيتسجل باسمك.</p>
    ${x.photo ? `<button class="mini" id="dei">📷 شوف صورة التاريخ</button>` : ''}
    <div class="row"><div class="grow"><label>تاريخ الإنتاج</label><input type="date" id="ep" value="${esc(x.prod || '')}"></div><div class="grow"><label>تاريخ الانتهاء</label><input type="date" id="ee" value="${esc(x.exp)}"></div></div>
    <label>الكمية (${esc(x.unit || '')})</label><input id="eq" type="number" inputmode="decimal" min="0" step="any" value="${esc(x.qty)}">
    ${x.edits ? `<p class="hint">تعديلات قبل كده: ${esc(x.edits)}</p>` : ''}<div id="am" hidden></div><button class="btn w" id="ego" style="margin-top:12px">حفظ التعديل</button>`);
  $('#sheet').querySelector('.x').onclick = dryStart;
  if ($('#dei')) $('#dei').onclick = () => showImg(x.photo, 'تاريخ الصنف');
  $('#ego').onclick = async () => { const p = $('#ep').value, e = $('#ee').value, q = $('#eq').value;
    if (!e) return errBox('am', 'اكتب تاريخ الانتهاء'); if (p && p > e) return errBox('am', 'تاريخ الإنتاج بعد الانتهاء!'); if (q !== '' && !(num(q) >= 0)) return errBox('am', 'الكمية لازم تكون رقم');
    if (!navigator.onLine) return errBox('am', 'محتاج نت'); const b = $('#ego'); b.disabled = true;
    try { const r = await call('dryEdit', { token: S.tok, id: x.id, prod: p, exp: e, qty: q }); toast(r.same ? 'مفيش تغيير' : 'اتعدّل ✔'); await syncNow(); dryStart(); } catch (m) { b.disabled = false; errBox('am', m); } };
}
async function dryForm() {
  if (typeof RV !== 'undefined' && !RV.items.length && navigator.onLine) { try { await loadItems(true); } catch (e) { } }
  const names = [...new Set(((typeof RV !== 'undefined' && RV.items) || []).map(i => i.ar || i.name).filter(Boolean))];
  modal(`<div class="hd"><h3>🥫 صنف جديد</h3><button class="x" aria-label="إغلاق">×</button></div>
    <div class="row"><button class="btn o" id="dcam">📷 ${DR.b64 ? 'صوّر تاني' : 'صوّر التاريخ اللي على العبوة'}</button>${DR.b64 ? '<span class="pill k">✓ الصورة جاهزة</span>' : ''}</div>${camInput('dcin')}
    ${DR.b64 ? `<button class="btn w" id="drd" style="margin-top:10px;background:#fdf2e6;color:#a85d16">🤖 ${DR.ocrExp != null ? 'اقرا التاريخ تاني' : 'اقرا التاريخ'}</button>` : ''}
    ${DR.ocrExp != null ? `<div class="warn" style="background:#fdf2e6;color:#a85d16;margin-top:8px">🤖 اتقرا: إنتاج <b>${esc(DR.prodText || DR.ocrProd || '—')}</b> · انتهاء <b>${esc(DR.expText || DR.ocrExp || '—')}</b><br><small>راجعهم وصلّح لو غلط.</small></div>` : ''}
    <label>الصنف</label><input id="di" list="dryl" value="${esc(DR.item)}" maxlength="60" placeholder="مثلاً: تونة، ذرة، مكرونة"><datalist id="dryl">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <div class="row"><div class="grow"><label>الكمية</label><input id="dq" type="number" inputmode="decimal" min="0" step="any" value="${esc(DR.qty)}"></div><div class="grow"><label>الوحدة</label><select id="du">${['علبة', 'كيس', 'باكو', 'برطمان', 'كرتونة', 'كجم', 'قطعة'].map(u => `<option ${u === DR.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></div></div>
    <div class="row"><div class="grow"><label>تاريخ الإنتاج</label><input type="date" id="dp" value="${esc(DR.prod)}"></div><div class="grow"><label>تاريخ الانتهاء</label><input type="date" id="de" value="${esc(DR.exp)}"></div></div>
    <div id="am" hidden></div><button class="btn w" id="dgo" style="margin-top:12px">حفظ</button>`);
  const keep = () => Object.assign(DR, { item: $('#di').value.trim(), qty: $('#dq').value, unit: $('#du').value, prod: $('#dp').value, exp: $('#de').value });
  $('#sheet').querySelector('.x').onclick = () => { DR = null; dryStart(); };
  $('#dcam').onclick = () => $('#dcin').click();
  $('#dcin').onchange = async e => { const f = e.target.files[0]; if (!f) return; keep(); try { DR.b64 = await shrinkImg(f, 1400, 0.85); dryForm(); } catch (m) { errBox('am', m); } };
  if ($('#drd')) $('#drd').onclick = async () => { if (!navigator.onLine) return toast('قراءة التاريخ محتاجة نت'); keep();
    const b = $('#drd'); b.disabled = true; b.textContent = '⏳ بيقرا التاريخ…';
    try { const r = await call('readDates', { token: S.tok, b64: DR.b64 }); Object.assign(DR, { ocrProd: r.prod, ocrExp: r.exp, prodText: r.prodText, expText: r.expText, prod: r.prod || DR.prod, exp: r.exp || DR.exp, item: DR.item || r.name || '' });
      dryForm(); if (!r.exp) errBox('am', 'مقدرتش أقرا تاريخ الانتهاء — اكتبه بإيدك أو صوّر أقرب'); } catch (m) { b.disabled = false; b.textContent = '🤖 اقرا التاريخ'; errBox('am', m); } };
  $('#dgo').onclick = async () => { keep();
    if (!DR.item || !(num(DR.qty) > 0) || !DR.exp) return errBox('am', 'اكتب الصنف والكمية وتاريخ الانتهاء');
    if (DR.prod && DR.prod > DR.exp) return errBox('am', 'تاريخ الإنتاج بعد الانتهاء؟ راجعهم');
    if (!navigator.onLine) return errBox('am', 'الحفظ محتاج نت');
    const b = $('#dgo'); b.disabled = true; b.textContent = '⏳ بيحفظ…';
    try { await call('dryAdd', { token: S.tok, id: 'D' + rid(), item: DR.item, qty: num(DR.qty), unit: DR.unit, prod: DR.prod, exp: DR.exp, b64: DR.b64, at: nowStr(), ocrProd: DR.ocrProd, ocrExp: DR.ocrExp });
      DR = null; toast('اتسجل ✔'); await syncNow(); dryStart(); } catch (m) { b.disabled = false; b.textContent = 'حفظ'; errBox('am', m); } };
}

/* ===================== الأدمن: التجهيزات والتحويل / المعلبات / الجدول ===================== */
function sheetsTab() {
  const d = A.d, P = groupBy((d.prep || []).filter(x => x.branch === A.br), 'sheet'), Tr = groupBy((d.trans || []).filter(x => x.branch === A.br), 'sheet');
  const card = (L, t, sub) => { const h = L[0], ed = L.filter(w => w.edited === 'نعم').length; return `<div class="card rcv"><div class="top"><b>${t} ${shRange(L)}</b>${ed ? `<span class="pill w">🤖 ${ed} تعديل على القراءة</span>` : ''}</div><div class="s">${esc(h.by)} · اتسجل ${dmy(String(h.at).slice(0, 10))} ${esc(h12(String(h.at).slice(11)))}</div>
    <table class="rt">${L.map(w => `<tr><td>${esc(w.itemName || w.item)}<br><small>📅 ${dmy(w.date)} · ${esc(sub(w))}</small>${w.edited === 'نعم' && w.ocr ? `<small class="tro">🤖 الشيت: ${esc(w.ocr)}</small>` : w.edited === 'اتضاف بإيد الشيف' ? '<small class="tro">اتضاف بإيد الشيف</small>' : ''}</td>${qtyTd((h.sheet[0] === 'P' ? 'prep' : 'trans'), w.id, w.qty, w.unit, true)}<td>${dateBtn(h.sheet[0] === 'P' ? 'prep' : 'trans', w.sheet, w.date, w.id)}</td></tr>`).join('')}</table>${h.photo ? `<button class="mini" data-img="${esc(h.photo)}">🧾 صورة الشيت</button>` : ''}</div>`; };
  const mNow = d.today.slice(0, 7), mPrev = (() => { const t = new Date(mNow + '-15T12:00:00Z'); t.setUTCMonth(t.getUTCMonth() - 1); return t.toISOString().slice(0, 7); })();
  A.pm = A.pm || mNow; const agg = {}; (d.prep || []).filter(x => x.branch === A.br && String(x.date).slice(0, 7) === A.pm).forEach(x => { const k = x.item + '|' + x.unit; agg[k] = (agg[k] || 0) + Number(x.qty || 0); });
  const tot = Object.keys(agg).sort((a, b) => a.localeCompare(b, 'ar'));
  $('#tab').innerHTML = `<div id="xbox"></div><h2>🍳 إجمالي التجهيز في الشهر</h2><div class="seg" style="margin-bottom:8px"><button data-pm="${mNow}" class="${A.pm === mNow ? 'on' : ''}">الشهر ده</button><button data-pm="${mPrev}" class="${A.pm === mPrev ? 'on' : ''}">الشهر اللي فات</button></div>
    <div class="list">${tot.map(k => { const [n, u] = k.split('|'); return `<div class="li"><b class="grow">${esc(n)}</b><span class="pill k" dir="ltr">${Math.round(agg[k] * 1000) / 1000} ${esc(u)}</span></div>`; }).join('') || '<div class="empty">مفيش تجهيزات متسجلة في الشهر ده</div>'}</div>
    <h2>🍳 شيتات التجهيزات</h2>${P.map(L => card(L, 'تجهيزات', w => w.place + ' · ينتهي ' + dmy(w.exp))).join('') || '<div class="list"><div class="empty">مفيش</div></div>'}
    <h2>🔁 شيتات التحويل</h2>${Tr.map(L => card(L, 'تحويل', w => w.from + ' ← ' + w.to + (w.note ? ' · ' + w.note : ''))).join('') || '<div class="list"><div class="empty">مفيش</div></div>'}`;
  $('#tab').querySelectorAll('[data-img]').forEach(b => b.onclick = () => showImg(b.dataset.img, 'الشيت'));
  bindDates($('#tab'), { atoken: A.tok }, adminLoad); bindQty($('#tab'), { atoken: A.tok }, adminLoad);
  $('#tab').querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { A.pm = b.dataset.pm; sheetsTab(); });
  exportBox($('#xbox'), { atoken: A.tok }, A.br, d.today);
  const ex = (d.exports || []).filter(x => x.branch === A.br).slice().reverse();
  if (ex.length) { const box = document.createElement('div'); box.innerHTML = `<h2>⬇ التنزيلات ومسح السجلات</h2><p class="hint">لما مدير المطبخ ينزّل السجلات بيوصلك إشعار. اتأكد إن الملف وصلك، وبعدين امسح الفترة دي عشان مساحة البرنامج. المسح نهائي ومينفعش يرجع.</p><div class="list">${ex.map(x => `<div class="li"><span class="grow" style="text-align:start"><b>${dmy(x.from)} ← ${dmy(x.to)}</b><small>${esc(x.user)} · ${esc(x.at)} · ${esc(x.counts)}</small></span>${x.purged ? `<span class="pill k">اتمسح ${esc(x.purged)}</span>` : x.to >= d.today ? '<span class="pill o">الفترة لسه ماخلصتش</span>' : `<button class="mini" data-pg="${esc(x.id)}" style="color:#b3261e">🗑 امسح الفترة دي</button>`}</div>`).join('')}</div><div id="pgm" hidden></div>`;
    $('#xbox').after(box);
    box.querySelectorAll('[data-pg]').forEach(b => b.onclick = async () => { const x = ex.find(y => y.id === b.dataset.pg);
      if (!confirm(`هيتمسح نهائي: الاستلام والويست والتحويلات والتجهيزات وصورهم من ${dmy(x.from)} لـ ${dmy(x.to)} في الفرع ده. متأكد إن الملف اتنزل واتحفظ؟`)) return;
      b.disabled = true; try { const r = await call('purgeData', { atoken: A.tok, id: x.id }); toast(`اتمسح ${r.n} سطر و ${r.imgs} صورة ✔`); await adminLoad(); } catch (m) { b.disabled = false; errBox('pgm', m); } }); }
}
function dryTab() {
  const d = A.d, L = (d.dry || []).filter(x => x.branch === A.br && x.status === 'active').sort((a, b) => a.exp < b.exp ? -1 : 1), done = (d.dry || []).filter(x => x.branch === A.br && x.status !== 'active');
  $('#tab').innerHTML = `<p class="hint">الإشعار بينزل للفرع قبل الانتهاء بـ ${d.dryDays || 7} أيام (تقدر تغيّرها من الإعدادات: dry_days).</p><h2>في المخزن (${L.length})</h2><div class="list">${L.map(x => `<div class="li"><span class="grow" style="text-align:start"><b>${esc(x.item)}</b><small>${esc(x.qty)} ${esc(x.unit || '')}${x.prod ? ' · إنتاج ' + dmy(x.prod) : ''} · ${esc(x.by)}${x.edited === 'نعم' ? ' · 🤖 الشيف عدّل القراءة (' + esc(x.ocr) + ')' : ''}</small></span>${dryPill(x, d)}${x.photo ? `<button class="mini" data-img="${esc(x.photo)}">📷</button>` : ''}</div>`).join('') || '<div class="empty">مفيش</div>'}</div>
    ${done.length ? `<h2>خلص / اتشال (آخر 30 يوم)</h2><div class="list">${done.map(x => `<div class="li"><b class="grow">${esc(x.item)}</b><span>${esc(x.qty)} ${esc(x.unit || '')}</span><span class="pill ${x.status === 'خلص' ? 'k' : 'r'}">${esc(x.status)}</span><div class="s">${esc(x.doneAt)}</div></div>`).join('')}</div>` : ''}`;
  $('#tab').querySelectorAll('[data-img]').forEach(b => b.onclick = () => showImg(b.dataset.img, 'تاريخ الصنف'));
}
/* ===================== Line Check (شيف القسم أول كل شيفت) + الجرد اليومي ===================== */
const LCS = { sec: '', shift: '', tab: 'chk', v: {} };
const lcSecName = (d, k) => ((d.lcSecs || []).find(x => x[0] === k) || [k, k])[1];
const shName0 = s => String(s).split(/\s+/)[0];
function lcShifts(d) { const L = ((d.settings || {}).shifts || []).map(shName0).filter(x => x && x !== 'دبل'); return L.length ? L : ['صباحي', 'مسائي', 'سهر']; }
function lcDefShift(d) { const L = lcShifts(d), h = new Date().getHours(); return L[h >= 7 && h < 15 ? 0 : h >= 15 && h < 23 ? 1 : Math.min(2, L.length - 1)] || L[0]; }
const lcPend = d => (d.lc || []).filter(x => x.date === d.today && Number(x.order) > 0 && !x.prep);
const fmtN = v => String(Math.round(Number(v) * 1000) / 1000);
function lcStart() { const d = S.d; LCS.sec = LCS.sec || ((d.lcSecs || [])[0] || [''])[0]; LCS.shift = LCS.shift || lcDefShift(d); LCS.tab = 'chk'; LCS.v = {}; lcView(); }
function lcView() {
  const d = S.d, secs = d.lcSecs || [], pend = lcPend(d);
  const items = (d.lci || []).filter(x => x.section === LCS.sec);
  const saved = (d.lc || []).filter(x => x.date === d.today && x.section === LCS.sec && x.shift === LCS.shift);
  const sv = it => LCS.v[it.item] != null ? LCS.v[it.item] : ((saved.find(x => x.item === it.item) || {}).soh || '');
  const ord = it => { const v = sv(it); if (v === '' || it.par === '') return ''; return fmtN(Math.max(0, num(it.par) - num(v))); };
  const head = `<div class="hd"><h3>✅ Line Check</h3><button class="x" aria-label="إغلاق">×</button></div>
    <div class="seg"><button data-lt="chk" class="${LCS.tab === 'chk' ? 'on' : ''}">اللاين تشيك</button><button data-lt="prep" class="${LCS.tab === 'prep' ? 'on' : ''}">طلبات التجهيز${pend.length ? ` (${pend.length})` : ''}</button></div>`;
  if (LCS.tab === 'prep') {
    const by = {}; pend.forEach(x => (by[x.section] = by[x.section] || []).push(x));
    const done = (d.lc || []).filter(x => x.date === d.today && Number(x.order) > 0 && x.prep);
    modal(head + `<p class="hint">ده المطلوب يتجهز ويتنزل للاين من اللاين تشيك النهارده. أول ما تجهّز صنف دوس ✓.</p>
      ${Object.keys(by).map(k => `<h4 class="rh">${esc(lcSecName(d, k))}</h4><div class="list">${by[k].map(x => `<div class="li"><span class="grow" style="text-align:start"><b>${esc(x.item)}</b><small>${esc(x.shift)} · ${esc(x.by)} · ${esc(h12(String(x.at).slice(11)))}</small></span><b class="q">${esc(fmtN(x.order))} ${esc(x.unit)}</b><button class="mini" data-pd="${esc(x.id)}">✓ اتجهز</button></div>`).join('')}</div>`).join('') || '<div class="empty">مفيش طلبات تجهيز دلوقتي ✔</div>'}
      ${done.length ? `<h4 class="rh">اتجهز النهارده (${done.length})</h4><div class="list">${done.map(x => `<div class="li"><b class="grow">${esc(x.item)}</b><span>${esc(fmtN(x.order))} ${esc(x.unit)}</span><small class="s">${esc(x.prep)}</small></div>`).join('')}</div>` : ''}<div id="am" hidden></div>`);
    lcBindHead();
    $('#sheet').querySelectorAll('[data-pd]').forEach(b => b.onclick = async () => { if (!navigator.onLine) return toast('محتاج نت'); b.disabled = true;
      try { await call('lcPrep', { token: S.tok, ids: [b.dataset.pd] }); await syncNow(); lcView(); } catch (m) { b.disabled = false; errBox('am', m); } });
    return;
  }
  const appr = !!d.approver, filled = items.filter(it => sv(it) !== '').length;
  modal(head + `<div class="seg">${secs.map(([k, n]) => `<button data-ls="${esc(k)}" class="${k === LCS.sec ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>
    <div class="row"><div class="grow"><label>الشيفت</label><select id="lsh">${lcShifts(d).map(x => `<option ${x === LCS.shift ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div><div class="grow"><label>التاريخ</label><input value="${esc(dmy(d.today))}" disabled></div></div>
    ${saved.length ? `<p class="hint">✔ اتسجل قبل كده الشيفت ده (${esc(saved[0].by)} · ${esc(h12(String(saved[0].at).slice(11)))}) — لو عدّلت وحفظت هيتسجل مكانه.</p>` : ''}
    ${appr ? `<button class="btn o" id="lpall" style="margin:6px 0">✏ اكتب الـ Par لكل أصناف ${esc(lcSecName(d, LCS.sec))}</button><p class="hint">الـ Par بيتكتب من الزرار ده بس. خانة «الموجود دلوقتي» للعدّ اللي على اللاين كل شيفت.</p>` : ''}
    <table class="rt lct"><tr><th>الصنف</th><th>Par</th><th>الموجود دلوقتي</th><th>Order</th></tr>
    ${items.map(it => { const o = ord(it); return `<tr><td>${esc(it.item)}<br><small>${esc(it.unit)}</small></td>
      <td>${appr ? `<button class="mini" data-par="${esc(it.id)}">${it.par === '' ? '+ Par' : esc(fmtN(it.par))}</button>` : esc(it.par === '' ? '—' : fmtN(it.par))}</td>
      <td><input class="lci" data-li="${esc(it.item)}" type="number" inputmode="decimal" min="0" step="any" value="${esc(sv(it))}"></td>
      <td class="lco ${o !== '' && Number(o) > 0 ? 'need' : ''}">${o === '' ? '—' : esc(o)}</td></tr>`; }).join('')}</table>
    ${appr ? '' : (items.some(it => it.par === '') ? '<p class="hint">الأصناف اللي الـ Par بتاعها «—» مدير المطبخ لسه محددهوش، فالـ Order مش هيتحسب ليها.</p>' : '')}
    <p class="hint">اتملى ${filled} من ${items.length} صنف</p><div id="am" hidden></div>
    <button class="btn w" id="lgo" style="margin-top:10px">حفظ وابعت الـ Order للتجهيزات</button>`);
  lcBindHead();
  $('#sheet').querySelectorAll('[data-ls]').forEach(b => b.onclick = () => { lcKeep(); LCS.sec = b.dataset.ls; LCS.v = {}; lcView(); });
  $('#lsh').onchange = e => { LCS.shift = e.target.value; LCS.v = {}; lcView(); };
  $('#sheet').querySelectorAll('.lci').forEach(inp => inp.oninput = () => { LCS.v[inp.dataset.li] = inp.value; const it = items.find(x => x.item === inp.dataset.li), td = inp.closest('tr').querySelector('.lco'), o = ord(it); td.textContent = o === '' ? '—' : o; td.classList.toggle('need', o !== '' && Number(o) > 0); });
  $('#sheet').querySelectorAll('[data-par]').forEach(b => b.onclick = () => { lcKeep(); const it = items.find(x => x.id === b.dataset.par); lcParForm(it, { token: S.tok }, async () => { await syncNow(); lcView(); }, () => lcView()); });
  if ($('#lpall')) $('#lpall').onclick = () => { lcKeep(); lcParAll(); };
  $('#lgo').onclick = async () => { lcKeep(); const lines = items.map(it => ({ item: it.item, soh: sv(it) })).filter(l => l.soh !== '');
    if (!lines.length) return errBox('am', 'اكتب الموجود لصنف واحد على الأقل');
    if (lines.some(l => !(num(l.soh) >= 0))) return errBox('am', 'فيه رقم مش مظبوط');
    if (!navigator.onLine) return errBox('am', 'الحفظ محتاج نت');
    const b = $('#lgo'); b.disabled = true; b.textContent = '⏳ بيحفظ…';
    try { const r = await call('lcSave', { token: S.tok, section: LCS.sec, shift: LCS.shift, lines }); LCS.v = {}; toast(r.need ? `اتحفظ ✔ واتبعت ${r.need} صنف للتجهيزات` : 'اتحفظ ✔ — مفيش حاجة ناقصة'); await syncNow(); lcView(); }
    catch (m) { b.disabled = false; b.textContent = 'حفظ وابعت الـ Order للتجهيزات'; errBox('am', m); } };
}
function lcKeep() { $('#sheet').querySelectorAll('.lci').forEach(inp => LCS.v[inp.dataset.li] = inp.value); }
function lcBindHead() { $('#sheet').querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { lcKeep(); LCS.tab = b.dataset.lt; lcView(); }); }
function lcParAll() {
  const d = S.d, items = (d.lci || []).filter(x => x.section === LCS.sec);
  modal(`<div class="hd"><h3>✏ Par — ${esc(lcSecName(d, LCS.sec))}</h3><button class="x" aria-label="إغلاق">×</button></div><button class="back" id="lpb">→ رجوع للاين تشيك</button>
    <p class="hint">الـ Par = الكمية اللي لازم تكون على اللاين أول كل شيفت. بعد الحفظ بيظهر عند كل شيفات الفرع، والـ Order بيتحسب لوحده (Par ناقص الموجود).</p>
    <table class="rt lct"><tr><th>الصنف</th><th>Par</th></tr>${items.map(it => `<tr><td>${esc(it.item)}<br><small>${esc(it.unit)}</small></td><td><input class="lpi" data-id="${esc(it.id)}" data-o="${esc(it.par)}" type="number" inputmode="decimal" min="0" step="any" value="${esc(it.par)}"></td></tr>`).join('')}</table>
    <div id="am" hidden></div><button class="btn w" id="lpgo" style="margin-top:10px">حفظ الـ Par</button>`);
  $('#lpb').onclick = lcView; $('#sheet').querySelector('.x').onclick = lcView;
  $('#lpgo').onclick = async () => { const list = [...$('#sheet').querySelectorAll('.lpi')].filter(i => i.value.trim() !== i.dataset.o).map(i => ({ id: i.dataset.id, par: i.value.trim() }));
    if (list.some(x => x.par !== '' && !(num(x.par) >= 0))) return errBox('am', 'اكتب أرقام بس'); if (!list.length) return lcView();
    if (!navigator.onLine) return errBox('am', 'حفظ الـ Par محتاج نت'); const b = $('#lpgo'); b.disabled = true; b.textContent = '⏳ بيحفظ…';
    try { await call('lcPar', { token: S.tok, list }); toast('الـ Par اتحفظ ✔'); await syncNow(); lcView(); } catch (m) { b.disabled = false; b.textContent = 'حفظ الـ Par'; errBox('am', m); } };
}
function lcParForm(it, auth, done, back) {
  modal(`<div class="hd"><h3>Par — ${esc(it.item)}</h3><button class="x" aria-label="إغلاق">×</button></div>
    <p class="hint">الـ Par = الكمية اللي لازم تكون على اللاين أول الشيفت. الـ Order = الـ Par ناقص الموجود.</p>
    <label>Par (${esc(it.unit)})</label><input id="pv" type="number" inputmode="decimal" min="0" step="any" value="${esc(it.par)}"><div id="am" hidden></div>
    <button class="btn w" id="pgo" style="margin-top:12px">حفظ</button>`);
  $('#sheet').querySelector('.x').onclick = back;
  $('#pgo').onclick = async () => { const v = $('#pv').value.trim(); if (v !== '' && !(num(v) >= 0)) return errBox('am', 'اكتب رقم');
    const b = $('#pgo'); b.disabled = true; try { await call('lcPar', Object.assign({ id: it.id, par: v }, auth)); toast('اتحفظ ✔'); await done(); } catch (m) { b.disabled = false; errBox('am', m); } };
}

/* الجرد اليومي: مدير المطبخ والشيف عمر */
const INV = { date: '', v: {}, u: {}, tab: 'cnt' };
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const monTxt = ym => MON[Number(ym.slice(5, 7)) - 1] + ' ' + ym.slice(0, 4);
function invPanel(o) {
  // o: { el|modal, items, inv, today, units, auth, reload, title }
  const M = INV.tab === 'mon'; INV.date = M ? o.today : (INV.date || o.today);
  const IT = M ? (o.itemsM || []) : o.items, units = it => o.units.indexOf(it.unit) >= 0 || !it.unit ? o.units : [it.unit].concat(o.units);
  const rows = o.inv.filter(x => (x.kind === 'شهري') === M).sort((a, b) => a.date < b.date ? -1 : 1), ym = o.today.slice(0, 7);
  const prevOf = it => { const L = rows.filter(x => x.item === it.item && (M ? x.date.slice(0, 7) < ym : x.date < INV.date)); return L[L.length - 1]; };
  const curOf = it => { const L = rows.filter(x => x.item === it.item && (M ? x.date.slice(0, 7) === ym : x.date === INV.date)); return L[L.length - 1]; };
  const q = it => INV.v[it.item] != null ? INV.v[it.item] : ((curOf(it) || {}).qty || '');
  const un = it => INV.u[it.item] || (curOf(it) || {}).unit || it.unit;
  const diff = it => { const p = prevOf(it), v = q(it); if (!p || v === '' || p.unit !== un(it)) return ''; return Math.round((num(v) - num(p.qty)) * 1000) / 1000; };
  const days = [...new Set(o.inv.filter(x => x.kind !== 'شهري').map(x => x.date))].sort().slice(-7);
  const seg = `<div class="seg"><button data-it="cnt" class="${INV.tab === 'cnt' ? 'on' : ''}">الجرد اليومي</button>${o.noMonthly ? '' : `<button data-it="mon" class="${M ? 'on' : ''}">الجرد الشهري</button>`}<button data-it="his" class="${INV.tab === 'his' ? 'on' : ''}">آخر 7 أيام</button></div>`;
  const body = INV.tab === 'his' ? seg + (days.length ? `<div class="hscroll"><table class="rt invh"><tr><th>الصنف</th>${days.map(x => `<th>${esc(dmy(x))}</th>`).join('')}</tr>${o.items.map(it => `<tr><td>${esc(it.item)}</td>${days.map((x, i) => { const DR = o.inv.filter(y => y.kind !== 'شهري'), r = DR.find(y => y.item === it.item && y.date === x), p = i ? DR.find(y => y.item === it.item && y.date === days[i - 1]) : null, dd = r && p && r.unit === p.unit ? num(r.qty) - num(p.qty) : null;
      return `<td>${r ? esc(fmtN(r.qty)) + `<small>${esc(r.unit)}</small>` + (dd != null ? `<small class="${dd < 0 ? 'neg' : ''}">${dd > 0 ? '+' : ''}${esc(fmtN(dd))}</small>` : '') : '—'}</td>`; }).join('')}</tr>`).join('')}</table></div>` : '<div class="empty">لسه مفيش جرد متسجل</div>')
    : seg + (M ? `<p class="hint">جرد شهر <b>${esc(monTxt(ym))}</b> — كل خامات المطبخ بكود أودو، وبيتقارن بجرد الشهر اللي فات. لو حفظت تاني في نفس الشهر هيتسجل مكانه.</p><input id="ivf" type="search" placeholder="🔍 دوّر باسم الصنف أو الكود" autocomplete="off" style="margin-bottom:8px">` : `<div class="row"><div class="grow"><label>تاريخ الجرد</label><input type="date" id="ivd" value="${esc(INV.date)}" max="${esc(o.today)}"></div></div>`) + `
    ${(() => { const L = rows.filter(x => M ? x.date.slice(0, 7) === ym : x.date === INV.date); if (!L.length) return `<p class="hint">لسه محدش عمل الجرد ده.</p>`; const last = L.reduce((a, b) => a.at > b.at ? a : b); return `<div class="warn" style="background:#eef3ea;color:var(--g)">✔ اتعمل: ${esc(last.by)} · ${esc(dmy(last.date))} ${esc(h12(String(last.at).slice(11)))} · ${L.length} صنف</div>`; })()}
    <table class="rt lct"><tr><th>الصنف</th><th>${M ? 'الشهر اللي فات' : 'آخر جرد'}</th><th>دلوقتي</th><th>الفرق</th></tr>
    ${IT.map((it, i) => { const p = prevOf(it), dd = diff(it); return `${M && (i === 0 || IT[i - 1].section !== it.section) ? `<tr class="ivs"><td colspan="4">${esc(it.section)}</td></tr>` : ''}<tr data-nm="${esc(norm(it.item + ' ' + (it.en || '') + ' ' + (it.code || '')).toLowerCase())}"><td>${esc(it.item)}${M && it.code ? `<br><small>كود ${esc(it.code)}</small>` : ''}</td><td>${p ? esc(fmtN(p.qty)) + `<br><small>${esc(p.unit)} · ${esc(M ? monTxt(p.date.slice(0, 7)) : dmy(p.date))}</small>` : '—'}</td>
      <td><input class="ivq" data-iv="${esc(it.item)}" type="number" inputmode="decimal" min="0" step="any" value="${esc(q(it))}"><select class="ivu" data-iu="${esc(it.item)}">${units(it).map(x => `<option ${x === un(it) ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></td>
      <td class="ivd ${dd !== '' && dd < 0 ? 'neg' : ''}">${dd === '' ? '—' : (dd > 0 ? '+' : '') + esc(fmtN(dd))}</td></tr>`; }).join('')}</table>
    <div id="am" hidden></div><button class="btn w" id="ivgo" style="margin-top:10px">حفظ الجرد ${M ? 'الشهري' : 'اليومي'} (${IT.length} صنف)</button>`;
  if (o.el) o.el.innerHTML = body; else modal(`<div class="hd"><h3>📋 ${esc(o.title)}</h3><button class="x" aria-label="إغلاق">×</button></div>` + body);
  const R = o.el || $('#sheet'), keep = () => { R.querySelectorAll('.ivq').forEach(i => INV.v[i.dataset.iv] = i.value); R.querySelectorAll('.ivu').forEach(s => INV.u[s.dataset.iu] = s.value); };
  R.querySelectorAll('[data-it]').forEach(b => b.onclick = () => { if (b.dataset.it === INV.tab) return; INV.v = {}; INV.u = {}; INV.tab = b.dataset.it; if (INV.tab === 'cnt') INV.date = ''; invPanel(o); });
  if (INV.tab === 'his') return;
  const dEl = R.querySelector('#ivd'); if (dEl) dEl.onchange = () => { INV.date = dEl.value || o.today; INV.v = {}; INV.u = {}; invPanel(o); };
  const f = R.querySelector('#ivf'); if (f) f.oninput = () => { const q = norm(f.value).toLowerCase(); R.querySelectorAll('tr[data-nm]').forEach(tr => tr.hidden = !!q && tr.dataset.nm.indexOf(q) < 0); R.querySelectorAll('tr.ivs').forEach(tr => tr.hidden = !!q); };
  const upd = it => { const tr = R.querySelector(`[data-iv="${CSS.escape(it.item)}"]`).closest('tr'), td = tr.querySelector('.ivd'), dd = diff(it); td.textContent = dd === '' ? '—' : (dd > 0 ? '+' : '') + fmtN(dd); td.classList.toggle('neg', dd !== '' && dd < 0); };
  R.querySelectorAll('.ivq').forEach(i => i.oninput = () => { INV.v[i.dataset.iv] = i.value; upd(IT.find(x => x.item === i.dataset.iv)); });
  R.querySelectorAll('.ivu').forEach(s => s.onchange = () => { INV.u[s.dataset.iu] = s.value; upd(IT.find(x => x.item === s.dataset.iu)); });
  R.querySelector('#ivgo').onclick = async () => { keep(); const lines = IT.map(it => ({ item: it.item, qty: q(it), unit: un(it) })).filter(l => l.qty !== '');
    if (!lines.length) return errBox('am', 'اكتب كمية صنف واحد على الأقل');
    if (lines.some(l => !(num(l.qty) >= 0))) return errBox('am', 'فيه رقم مش مظبوط');
    if (!navigator.onLine) return errBox('am', 'الحفظ محتاج نت');
    const b = R.querySelector('#ivgo'); b.disabled = true; b.textContent = '⏳ بيحفظ…';
    try { const r = await call('invSave', Object.assign({ date: INV.date, lines, kind: M ? 'm' : 'd' }, o.auth)); INV.v = {}; INV.u = {}; toast('اتحفظ الجرد ✔' + (r.alerts && r.alerts.length ? ' — فيه ' + r.alerts.length + ' صنف نقصه أكتر من المعتاد' : '')); await o.reload(); }
    catch (m) { b.disabled = false; b.textContent = 'حفظ الجرد'; errBox('am', m); } };
}
function invStart() { INV.date = ''; INV.v = {}; INV.u = {}; INV.tab = 'cnt'; invChef(); }
function invChef() { const d = S.d; invPanel({ noMonthly: !d.invMonthly, items: d.invi || [], itemsM: d.invm || [], inv: d.inv || [], today: d.today, units: d.lcUnits || [], auth: { token: S.tok }, title: 'الجرد · ' + d.me.branchName, reload: async () => { await syncNow(); invChef(); } }); }

/* الأدمن */
function lcTab() {
  const d = A.d, items = (d.lci || {})[A.br] || [], L = (d.lc || []).filter(x => x.branch === A.br);
  A.lcd = A.lcd || d.today; A.lcs = A.lcs || ((d.lcSecs || [])[0] || [''])[0];
  const day = L.filter(x => x.date === A.lcd), shifts = [...new Set(day.map(x => x.shift))];
  const it = items.filter(x => x.section === A.lcs);
  $('#tab').innerHTML = `<p class="hint">شيف كل قسم بيملا الموجود أول كل شيفت، والـ Order بيتبعت طلب تجهيز. دوس على الـ Par عشان تغيّره للفرع ده.</p>
    <div class="row"><div class="grow"><label>اليوم</label><input type="date" id="lcd" value="${esc(A.lcd)}" max="${esc(d.today)}"></div></div>
    <div class="seg">${(d.lcSecs || []).map(([k, n]) => `<button data-ls="${esc(k)}" class="${k === A.lcs ? 'on' : ''}">${esc(n)} ${day.some(x => x.section === k) ? '✔' : ''}</button>`).join('')}</div>
    <div class="hscroll"><table class="rt lct"><tr><th>الصنف</th><th>Par</th>${shifts.map(s => `<th>${esc(s)}<br><small>الموجود / Order</small></th>`).join('') || '<th>—</th>'}</tr>
    ${it.map(x => `<tr><td>${esc(x.item)}<br><small>${esc(x.unit)}</small></td><td><button class="mini" data-par="${esc(x.id)}">${x.par === '' ? '+ Par' : esc(fmtN(x.par))}</button></td>${shifts.map(s => { const r = day.find(y => y.section === A.lcs && y.shift === s && y.item === x.item); return `<td>${r ? esc(fmtN(r.soh)) + (r.order !== '' ? ` / <b class="${Number(r.order) > 0 ? 'need' : ''}">${esc(fmtN(r.order))}</b>` : '') + (r.prep ? '<br><small>✓ اتجهز</small>' : Number(r.order) > 0 ? '<br><small class="neg">لسه</small>' : '') : '—'}</td>`; }).join('') || '<td class="s">محدش ملاه</td>'}</tr>`).join('')}</table></div>
    ${shifts.map(s => { const r = day.find(y => y.section === A.lcs && y.shift === s); return r ? `<p class="hint">${esc(s)}: ${esc(r.by)} · ${esc(h12(String(r.at).slice(11)))}</p>` : ''; }).join('')}`;
  $('#lcd').onchange = e => { A.lcd = e.target.value || d.today; lcTab(); };
  $('#tab').querySelectorAll('[data-ls]').forEach(b => b.onclick = () => { A.lcs = b.dataset.ls; lcTab(); });
  $('#tab').querySelectorAll('[data-par]').forEach(b => b.onclick = () => { const x = it.find(y => y.id === b.dataset.par); lcParForm(x, { atoken: A.tok, branch: A.br }, async () => { closeM(); await adminLoad(); }, () => closeM()); });
}
function invTab() {
  if (A.invBr !== A.br) { A.invBr = A.br; INV.date = ''; INV.v = {}; INV.u = {}; INV.tab = 'cnt'; }
  const d = A.d; invPanel({ el: $('#tab'), items: d.invi || [], itemsM: d.invm || [], inv: (d.inv || []).filter(x => x.branch === A.br), today: d.today, units: d.lcUnits || [], auth: { atoken: A.tok, branch: A.br }, title: 'الجرد اليومي', reload: adminLoad });
}

const DAYS = ['السبت', 'الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'];
function pushAdminCard() { const ps = pushState(); if (!A.d.push || ps === 'no' || store.get('bn_apush') === '1' && ps === 'granted') return ''; return `<div class="warn pushc" id="apc">🔔 <b>فعّل الإشعارات على جهازك</b> عشان يوصلك طلبات نقل الشيفات وتنزيلات السجلات.<button class="btn" id="apon" style="margin-top:8px;width:100%">فعّل الإشعارات</button></div>`; }
function pushAdminBind() { const b = $('#apon'); if (!b) return; b.onclick = async () => { b.disabled = true; try {
  const c = A.d.push; const p = await Notification.requestPermission(); if (p !== 'granted') throw 'لازم توافق على الإشعارات';
  await loadJs('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js'); await loadJs('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  const fb = window.firebase; if (!fb.apps.length) fb.initializeApp(c.cfg); const reg = await navigator.serviceWorker.ready;
  const tok = await fb.messaging().getToken({ vapidKey: c.vapid, serviceWorkerRegistration: reg }); if (!tok) throw 'مقدرتش أسجّل الجهاز';
  await call('pushRegAdmin', { atoken: A.tok, fcm: tok, ua: navigator.userAgent.slice(0, 120) }); store.set('bn_apush', '1'); toast('الإشعارات اتفعلت ✔'); $('#apc').remove();
} catch (m) { b.disabled = false; toast(String(m)); } }; }
/* ===================== الجدول الأسبوعي (جوه البرنامج) ===================== */
let SJ = null;
const shortSh = s => String(s || '').split(' ')[0];
const shCls = s => /مسا/.test(s) ? 'ev' : /سهر|ليل/.test(s) ? 'nt' : /دبل/.test(s) ? 'db' : 'mo';
const posLbl = k => { const p = (SJ.positions || []).find(x => x[0] === k); return p ? p[1] + ' · ' + p[2] : ''; };
const posAr = k => { const p = (SJ.positions || []).find(x => x[0] === k); return p ? p[1] : ''; };
const posEn = k => { const p = (SJ.positions || []).find(x => x[0] === k); return p ? p[2] : ''; };
const posRank = k => { const i = (SJ.positions || []).findIndex(x => x[0] === k); return i < 0 ? 99 : i; };
const posCls = k => ({ km: 'p1', sous: 'p2', cdp: 'p3', commis: 'p4', steward: 'p5' })[k] || 'p0';
function schedCell(c, me) {
  if (!c) return '<span class="sd e">—</span>';
  if (c.off === 'إجازة') return '<span class="sd off">إجازة</span>';
  if (c.off === 'نقل') return `<span class="sd mv ${c.move === 'مستني موافقة' ? 'pend' : c.move === 'اترفض' ? 'rej' : ''}">↪ ${esc(SJ.bn[c.atBranch] || c.atBranch)}${c.move === 'مستني موافقة' ? ' ⏳' : c.move === 'اترفض' ? ' ✖' : ''}<small>${esc(shortSh(c.shift))}</small></span>`;
  return `<span class="sd ${shCls(c.shift)}">${esc(shortSh(c.shift) || 'شغال')}</span>`;
}
async function schedOpen(el, auth, branch, onBack) {
  el.innerHTML = '<div class="empty">⏳ بيحمّل الجدول…</div>';
  try { const r = await call('sched', Object.assign({ branch }, auth)); SJ = Object.assign(r, { auth, el, onBack, week: SJ && SJ.branch === r.branch && SJ.week ? SJ.week : r.weekStart, edit: null, bn: {} }); r.branches.forEach(b => SJ.bn[b.id] = b.name); schedDraw(); }
  catch (m) { el.innerHTML = `<div class="msg e">${esc(m)}</div>`; }
}
function schedCells(w) {
  const dd = [0, 1, 2, 3, 4, 5, 6].map(i => addD(w, i)), M = {};
  SJ.rows.filter(r => r.week === w && r.branch === SJ.branch).forEach(r => (M[r.user] = M[r.user] || {})[r.date] = r);
  return { dd, M };
}
function schedDraw() {
  const el = SJ.el, w = SJ.week, { dd, M } = SJ.edit && SJ.edit.week === w ? { dd: [0, 1, 2, 3, 4, 5, 6].map(i => addD(w, i)), M: SJ.edit.M } : schedCells(w);
  const inn = SJ.rows.filter(r => r.atBranch === SJ.branch && r.branch !== SJ.branch && r.off === 'نقل' && r.move === 'اتوافق' && dd.indexOf(r.date) >= 0);
  const pend = SJ.admin ? SJ.rows.filter(r => r.off === 'نقل' && r.move === 'مستني موافقة' && r.branch === SJ.branch) : [];
  const editing = !!SJ.edit, t = (SJ.admin ? A.d.today : S.d.today);
  el.innerHTML = `<div class="row" style="align-items:end;gap:6px"><div class="grow"><label>الأسبوع</label><select id="sjw" ${editing ? 'disabled' : ''}>${[-7, 0, 7, 14].map(n => addD(SJ.weekStart, n)).map(x => `<option value="${x}" ${x === w ? 'selected' : ''}>${dmy(x).slice(0, 5)} ← ${dmy(addD(x, 6)).slice(0, 5)}${x === SJ.weekStart ? ' (الأسبوع ده)' : ''}</option>`).join('')}</select></div>
    ${SJ.canEdit && !editing && w >= addD(SJ.weekStart, -7) ? '<button class="btn" id="sje" style="flex:0 0 auto">✏️ عدّل</button>' : ''}</div>
    ${pend.length ? `<h4 class="rh">🔁 طلبات نقل مستنية موافقتك</h4><div class="list">${pend.map(r => `<div class="li"><b class="grow">${esc(r.name)} ← ${esc(SJ.bn[r.atBranch])}</b><span>${DAYS[(new Date(r.date + 'T12:00:00Z').getUTCDay() + 1) % 7]} ${dmy(r.date).slice(0, 5)}</span><div class="row" style="gap:6px;width:100%;margin-top:6px"><button class="mini" data-mv="${esc(r.user)}|${r.date}|1">✔ موافق</button><button class="mini" data-mv="${esc(r.user)}|${r.date}|0">✖ رفض</button></div></div>`).join('')}</div>` : ''}
    ${SJ.admin && (SJ.rmPend || []).length ? `<h4 class="rh">🗑 طلبات شيل من الجدول مستنية موافقتك</h4><div class="list">${SJ.rmPend.map(r => `<div class="li"><b class="grow">${esc(r.name)}</b><span>طلبه ${esc(r.by)}</span><div class="row" style="gap:6px;width:100%;margin-top:6px"><button class="mini" data-rm="${esc(r.id)}|ok">✔ شيله</button><button class="mini" data-rm="${esc(r.id)}|no">✖ ارفض</button></div></div>`).join('')}</div>` : ''}
    <div class="shl">${[...new Set(SJ.shifts)].map(s => `<span class="sd ${shCls(s)}">${esc(s)}</span>`).join('')}<span class="sd off">إجازة</span></div>
    ${editing ? '<p class="hint">دوس على اسم أي حد تحدد البوزيشن بتاعه، وعلى أي خانة تختار: شيفت، إجازة، أو نقل لفرع تاني (النقل بيروح للشيف التنفيذي يوافق).</p><button class="btn o w" id="sjadd" style="margin-bottom:8px">+ ضيف حد من غير حساب (زي الاستيوارد)</button>' : ''}
    <div class="scroll"><table class="sch"><tr><th>الشيف</th><th>البوزيشن</th>${dd.map((x, i) => `<th class="${x === t ? 'td' : ''}">${DAYS[i]}<br><small>${dmy(x).slice(0, 5)}</small></th>`).join('')}</tr>
    ${(editing ? SJ.edit.users : SJ.users).filter(u => !u.remove).slice().sort((x, y) => posRank(x.pos) - posRank(y.pos)).map(u => `<tr><td>${editing ? `<button class="nmb" data-nm="${esc(u.user)}">` : ''}${esc(u.name)}${u.staff ? '<small class="ns">من غير حساب</small>' : ''}${u.rmReq || (SJ.rmPend || []).some(r => r.user === u.user) ? '<small class="rmq">⏳ مستني موافقة الشيف عمر على الشيل</small>' : ''}${editing ? '</button>' : ''}</td><td class="pc">${editing ? `<button class="nmb" data-nm="${esc(u.user)}">` : ''}${u.pos ? `<span class="pos ${posCls(u.pos)}">${esc(posAr(u.pos))}<small>${esc(posEn(u.pos))}</small></span>` : `<span class="pos p0">${editing ? '+ حدد' : '—'}</span>`}${editing ? '</button>' : ''}</td>${dd.map(x => `<td class="${x === t ? 'td' : ''}">${editing ? `<button class="sdb" data-u="${esc(u.user)}" data-d="${x}">${schedCell((M[u.user] || {})[x])}</button>` : schedCell((M[u.user] || {})[x])}</td>`).join('')}</tr>`).join('') || '<tr><td colspan="9">مفيش شيفات</td></tr>'}
    ${inn.length ? `<tr><th colspan="9" style="text-align:start">جايين من فرع تاني</th></tr>` + [...new Set(inn.map(r => r.user))].map(us => { const R = inn.filter(r => r.user === us); return `<tr><td>${esc(R[0].name)}<br><small>${esc(SJ.bn[R[0].branch])}</small></td><td></td>${dd.map(x => { const c = R.find(r => r.date === x); return `<td>${c ? `<span class="sd in ${shCls(c.shift)}">${esc(shortSh(c.shift) || 'شغال')}</span>` : ''}</td>`; }).join('')}</tr>`; }).join('') : ''}</table></div>
    ${SJ.admin && (SJ.removed || []).length && !editing ? `<details class="rmd"><summary>اللي اتشالوا من الجدول (${SJ.removed.length})</summary><div class="list">${SJ.removed.map(r => `<div class="li"><b class="grow">${esc(r.name)}</b><small>${esc(r.by)} · ${esc(dmy(String(r.decidedAt).slice(0, 10)))}</small><button class="mini" data-rm="${esc(r.id)}|back">↩ رجّعه</button></div>`).join('')}</div></details>` : ''}
    <div id="sjm" hidden></div>
    ${editing ? `<div class="row" style="margin-top:10px"><button class="btn" id="sjs">حفظ الجدول</button><button class="btn o" id="sjc">إلغاء</button></div>` : ''}`;
  const q = s => el.querySelector(s);
  q('#sjw').onchange = e => { SJ.week = e.target.value; schedDraw(); };
  if (q('#sje')) q('#sje').onclick = () => { const { M } = schedCells(w), C = {}; Object.keys(M).forEach(u => { C[u] = {}; Object.keys(M[u]).forEach(d => C[u][d] = Object.assign({}, M[u][d])); });
    SJ.users.forEach(u => { C[u.user] = C[u.user] || {}; dd.forEach(x => { if (!C[u.user][x]) C[u.user][x] = { off: 'شغال', shift: SJ.shifts[0] || '' }; }); }); SJ.edit = { week: w, M: C, users: SJ.users.map(u => Object.assign({}, u)), n: 0 }; schedDraw(); };
  el.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { const [id, op] = b.dataset.rm.split('|'); b.disabled = true;
    try { await call('schedRm', { atoken: A.tok, id, op }); toast(op === 'ok' ? 'اتشال من الجدول ✔' : op === 'no' ? 'اترفض' : 'رجع للجدول ✔'); schedOpen(el, SJ.auth, SJ.branch, SJ.onBack); } catch (m) { b.disabled = false; errBox('sjm', m); } });
  el.querySelectorAll('[data-mv]').forEach(b => b.onclick = async () => { const [u, d, ok] = b.dataset.mv.split('|'); b.disabled = true;
    try { await call('schedMove', { atoken: A.tok, user: u, date: d, ok: ok === '1' }); toast(ok === '1' ? 'اتوافق ✔' : 'اترفض'); schedOpen(el, SJ.auth, SJ.branch, SJ.onBack); } catch (m) { b.disabled = false; errBox('sjm', m); } });
  if (!editing) return;
  el.querySelectorAll('.sdb').forEach(b => b.onclick = () => schedPick(b.dataset.u, b.dataset.d));
  el.querySelectorAll('[data-nm]').forEach(b => b.onclick = () => posPick(SJ.edit.users.find(u => u.user === b.dataset.nm)));
  q('#sjadd').onclick = () => { const u = { user: 'new_' + (++SJ.edit.n), name: '', pos: 'steward', staff: true, isNew: true }; posPick(u, true); };
  q('#sjc').onclick = () => { SJ.edit = null; schedDraw(); };
  q('#sjs').onclick = async () => { const b = q('#sjs'); b.disabled = true; b.textContent = '⏳ بيحفظ…';
    const people = SJ.edit.users.map(u => ({ user: u.user, name: u.name, pos: u.pos, remove: !!(u.remove || u.rmReq) }));
    const rows = SJ.edit.users.filter(u => !u.remove).map(u => ({ user: u.user, days: Object.fromEntries(Object.entries(SJ.edit.M[u.user] || {}).map(([d, c]) => [d, { t: c.off === 'إجازة' ? 'off' : c.off === 'نقل' ? 'move' : 'work', shift: c.shift, to: c.atBranch }])) }));
    try { const r = await call('schedSet', Object.assign({ branch: SJ.branch, week: w, rows, people }, SJ.auth)); toast(r.moves || r.rmReq ? 'الجدول اتحفظ ✔ — ' + (r.rmReq ? 'الشيل' : 'النقل') + ' مستني موافقة الشيف عمر' : 'الجدول اتحفظ ✔'); SJ.edit = null; schedOpen(el, SJ.auth, SJ.branch, SJ.onBack); }
    catch (m) { b.disabled = false; b.textContent = 'حفظ الجدول'; errBox('sjm', m); } };
}
function posPick(u, isNew) {
  const box = document.createElement('div'); box.className = 'pick';
  box.innerHTML = `<div class="pk"><b>${isNew ? 'حد جديد من غير حساب' : esc(u.name)}</b>
    ${u.staff ? `<label>الاسم</label><input id="pkn" value="${esc(u.name)}" maxlength="40" placeholder="اسمه">` : ''}
    <label>البوزيشن</label><div class="posl">${SJ.positions.map(p => `<button data-p="${p[0]}" class="${posCls(p[0])} ${u.pos === p[0] ? 'on' : ''}"><b>${p[1]}</b><small>${p[2]}</small></button>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn" id="pkok">تمام</button>${!isNew && !u.rmReq && !(SJ.rmPend || []).some(r => r.user === u.user) ? `<button class="btn r" id="pkrm">${SJ.admin ? 'شيله من الجدول' : 'اطلب شيله من الجدول'}</button>` : ''}</div>${!isNew && !SJ.admin ? '<p class="hint" style="margin:6px 0 0">الشيل من الجدول بيروح للشيف عمر يوافق عليه.</p>' : ''}<div></div></div>`;
  document.body.appendChild(box); let pos = u.pos;
  box.querySelectorAll('[data-p]').forEach(x => x.onclick = () => { pos = x.dataset.p; box.querySelectorAll('[data-p]').forEach(y => y.classList.toggle('on', y === x)); });
  box.onclick = e => { if (e.target === box) box.remove(); };
  box.querySelector('#pkok').onclick = () => { if (u.staff) { const n = box.querySelector('#pkn').value.trim(); if (n.length < 2) return toast('اكتب الاسم'); u.name = n; }
    u.pos = pos; if (isNew) { SJ.edit.users.push(u); const w = SJ.edit.week; SJ.edit.M[u.user] = {}; [0, 1, 2, 3, 4, 5, 6].forEach(i => SJ.edit.M[u.user][addD(w, i)] = { off: 'شغال', shift: SJ.shifts[0] || '' }); } box.remove(); schedDraw(); };
  const rm = box.querySelector('#pkrm'); if (rm) rm.onclick = () => { if (!confirm('متأكد إنك عاوز تشيل ' + u.name + ' من الجدول؟')) return; if (SJ.admin) u.remove = true; else u.rmReq = true; box.remove(); schedDraw(); };
}
function schedPick(u, d) {
  const c = SJ.edit.M[u][d], nm = (SJ.edit.users.find(x => x.user === u) || {}).name, others = Object.keys(SJ.bn).filter(b => b !== SJ.branch);
  const box = document.createElement('div'); box.className = 'pick';
  box.innerHTML = `<div class="pk"><b>${esc(nm)} · ${DAYS[(new Date(d + 'T12:00:00Z').getUTCDay() + 1) % 7]} ${dmy(d).slice(0, 5)}</b>
    <label>الحالة</label><div class="seg">${[['شغال', 'شغال'], ['إجازة', 'إجازة'], ['نقل', 'نقل لفرع تاني']].map(([v, t]) => `<button data-o="${v}" class="${c.off === v ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div id="pks"><label>الشيفت</label><select id="pksh">${[...new Set(SJ.shifts.concat(c.shift ? [c.shift] : []))].map(s => `<option ${s === c.shift ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
    <div id="pkb"><label>الفرع</label><select id="pkbr">${others.map(b => `<option value="${b}" ${b === c.atBranch ? 'selected' : ''}>${esc(SJ.bn[b])}</option>`).join('')}</select><small class="hint">النقل بيروح للشيف التنفيذي يوافق الأول.</small></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="pkok">تمام</button><button class="btn o" id="pkall">نفس الاختيار لكل الأسبوع</button></div></div>`;
  document.body.appendChild(box);
  let st = c.off; const upd = () => { box.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x.dataset.o === st)); box.querySelector('#pks').hidden = st === 'إجازة'; box.querySelector('#pkb').hidden = st !== 'نقل' || !others.length; };
  upd(); box.querySelectorAll('[data-o]').forEach(x => x.onclick = () => { st = x.dataset.o; upd(); });
  const val = () => ({ off: st, shift: st === 'إجازة' ? '' : box.querySelector('#pksh').value, atBranch: st === 'نقل' ? box.querySelector('#pkbr').value : SJ.branch, move: st === 'نقل' ? (c.off === 'نقل' && c.atBranch === box.querySelector('#pkbr').value ? c.move : 'مستني موافقة') : '' });
  const done = () => { box.remove(); schedDraw(); };
  box.onclick = e => { if (e.target === box) box.remove(); };
  box.querySelector('#pkok').onclick = () => { if (st === 'نقل' && !others.length) return; Object.assign(c, val()); done(); };
  box.querySelector('#pkall').onclick = () => { if (st === 'نقل' && !others.length) return; const v = val(); Object.keys(SJ.edit.M[u]).forEach(x => Object.assign(SJ.edit.M[u][x], v)); done(); };
}
function schedChef() {
  modal(`<div class="hd"><h3>📅 جدول الأسبوع</h3><button class="x" aria-label="إغلاق">×</button></div><div id="sjbox"></div>`);
  if (!navigator.onLine) { $('#sjbox').innerHTML = '<div class="empty">الجدول محتاج نت</div>'; return; }
  schedOpen($('#sjbox'), { token: S.tok }, S.d.me.branch);
}
function schedTab() {
  const d = A.d, ex = (d.exports || []).filter(x => x.branch === A.br).slice().reverse();
  $('#tab').innerHTML = `${pushAdminCard()}<div id="sjbox"></div>`;
  pushAdminBind(); schedOpen($('#sjbox'), { atoken: A.tok }, A.br);
}

/* ===================== تنزيل السجلات Excel (للعجز والزيادة) ===================== */
/* تنزيل لـ Odoo: ملف Excel بأسماء حقول Odoo، الكود والكمية والوحدة والتاريخ والمخزن */
const ODK = { waste: ['الهالك', 'Scrap (stock.scrap)', 'Inventory ← Operations ← Scrap'], trans: ['التحويلات', 'Internal Transfers (stock.picking)', 'Inventory ← Operations ← Transfers'], recv: ['الاستلام', 'Receipts (stock.picking)', 'Inventory ← Operations ← Receipts'], prep: ['التجهيزات', 'Manufacturing Orders (mrp.production)', 'Manufacturing ← Operations ← Manufacturing Orders'] };
function odooBox(host, kinds, auth, branch, today) {
  const R = expRanges(today), el = document.createElement('div'); el.className = 'card odb';
  el.innerHTML = `<h3 style="margin:0 0 4px">⬇ ملف لـ Odoo</h3><p class="hint" style="margin:0 0 8px">بينزل ${kinds.map(k => ODK[k][0]).join(' و')} بالكود والكمية والوحدة والتاريخ، جاهز للـ Import في Odoo.</p>
    <div class="row" style="flex-wrap:wrap;gap:6px">${R.map((r, i) => `<button class="mini ${i === 1 ? 'on' : ''}" data-or="${i}">${r[0]}</button>`).join('')}</div>
    <p class="hint" data-ot style="margin:6px 0">${dmy(R[1][1])} ← ${dmy(R[1][2])}</p>
    <div class="row" style="gap:6px;flex-wrap:wrap">${kinds.map(k => `<button class="btn w" data-ok="${k}" style="flex:1">⬇ ${ODK[k][0]} لـ Odoo</button>`).join('')}</div><div class="warn" data-om hidden></div>
    <div style="border-top:1px solid #e3e6df;margin-top:10px;padding-top:10px"><b>🧹 فضّي الفترة دي من البرنامج</b><p class="hint" data-os style="margin:4px 0">…</p>
    <button class="btn o w" data-oc>🧹 فضّي الفترة دي</button><div class="warn" data-ocm hidden></div></div>`;
  host.prepend(el); let cur = R[1], armed = false;
  const ALL = ['waste', 'trans', 'prep', 'recv'];
  const showSt = done => { const left = ALL.filter(k => !done[k]), cb = el.querySelector('[data-oc]'), ended = cur[2] < today;
    el.querySelector('[data-os]').innerHTML = ALL.map(k => (done[k] ? '✅ ' : '⬜ ') + ODK[k][0]).join(' · ') + '<br>' + (!ended ? 'الفترة لسه ماخلصتش — التفضية بتبقى بعد ما تخلص.' : left.length ? 'نزّل الأقسام الناقصة لـ Odoo الأول، وبعدين تقدر تفضّي.' : 'كله اتنزل ✔ — السجلات هتتنقل لملف الأرشيف على الـ Drive وتطلع من البرنامج.');
    cb.disabled = !ended || !!left.length; armed = false; cb.textContent = '🧹 فضّي الفترة دي'; };
  const loadSt = async () => { if (!navigator.onLine) return; try { const r = await call('odooStatus', Object.assign({ branch, from: cur[1], to: cur[2] }, auth)); showSt(r.done || {}); } catch (e) { } };
  el.querySelectorAll('[data-or]').forEach(b => b.onclick = () => { cur = R[+b.dataset.or]; el.querySelectorAll('[data-or]').forEach(x => x.classList.toggle('on', x === b)); el.querySelector('[data-ot]').textContent = dmy(cur[1]) + ' ← ' + dmy(cur[2]); loadSt(); });
  loadSt();
  el.querySelector('[data-oc]').onclick = async () => { const cb = el.querySelector('[data-oc]'), cm = el.querySelector('[data-ocm]'); cm.hidden = true;
    if (!armed) { armed = true; cb.textContent = '⚠ متأكد؟ دوس تاني عشان تفضّي ' + dmy(cur[1]) + ' ← ' + dmy(cur[2]); return; }
    if (!navigator.onLine) { cm.hidden = false; cm.textContent = 'محتاج نت'; return; }
    cb.disabled = true; cb.textContent = '⏳ بيفضّي… (ممكن دقيقة)';
    try { const r = await call('odooClear', Object.assign({ branch, from: cur[1], to: cur[2] }, auth)); cm.hidden = false; cm.style.background = '#eef3ea'; cm.style.color = 'var(--g)'; cm.textContent = '✔ اتفضّى: ' + (r.report.join(' · ') || 'مفيش سجلات'); toast('اتفضّى ✔');
      if (typeof syncNow === 'function' && S && S.tok && !auth.atoken) try { await syncNow(); } catch (e) { } }
    catch (e) { cm.hidden = false; cm.textContent = String(e.message || e); }
    cb.textContent = '🧹 فضّي الفترة دي'; armed = false; cb.disabled = false; loadSt(); };
  el.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => { const m = el.querySelector('[data-om]'); m.hidden = true; if (!navigator.onLine) { m.hidden = false; m.textContent = 'محتاج نت'; return; }
    const t0 = b.textContent; b.disabled = true; b.textContent = '⏳ بيجهّز…';
    try { const r = await call('odooExport', Object.assign({ kind: b.dataset.ok, branch, from: cur[1], to: cur[2] }, auth));
      if (r.done) showSt(r.done);
      if (!r.rows.length) { m.hidden = false; m.textContent = 'مفيش سجلات في الفترة دي'; }
      else { await loadJs('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'); const X = window.XLSX, wb = X.utils.book_new(), K = ODK[r.kind];
        const ws = X.utils.aoa_to_sheet([r.head].concat(r.rows)); ws['!cols'] = r.head.map((h, i) => ({ wch: i === 0 ? 34 : Math.max(12, Math.min(30, h.length + 2)) })); X.utils.book_append_sheet(wb, ws, 'Import');
        const info = [['Omar\'s Kitchens BN → Odoo'], ['الفرع', r.branch], ['الفترة', r.from + ' → ' + r.to], ['العملية في Odoo', K[1]], ['تروح فين', K[2] + ' ← Favorites ← Import records ← Upload'], ['عدد السطور', r.rows.length], ['أصناف من غير كود أودو', r.missing], [], ['ملاحظات'], ['- ارفع شيت «Import» بس. الأعمدة الإنجليزي هي أسماء الحقول في Odoo وبتتربط لوحدها.'], ['- الأعمدة العربي للمراجعة: في شاشة الـ Import اختار لها «Don\'t import».'], ['- عمود product_id فيه كود أودو (Internal Reference).'], ['- لو صنف ملوش كود أودو، ضيف الكود في شيت «أصناف الاستلام» في البرنامج.'], ['- المخازن والعمليات مكتوبة بأرقامها في Odoo (الأعمدة اللي آخرها /.id)، وبتتظبط من إعدادات البرنامج: odoo_map و odoo_uom.'], [], ['Approved by / اعتماد:'], ['Omar Abd El-Aziz – Executive Chef']];
        const wi = X.utils.aoa_to_sheet(info); wi['!cols'] = [{ wch: 26 }, { wch: 70 }]; wi['!views'] = [{ RTL: true }]; X.utils.book_append_sheet(wb, wi, 'اقرأني');
        const name = `Odoo - ${r.kind === 'waste' ? 'Scrap' : r.kind === 'trans' ? 'Transfers' : r.kind === 'recv' ? 'Receipts' : 'Manufacturing'} - ${r.branch} - ${r.from} to ${r.to}.xlsx`.replace(/[^\w .-]/g, '');
        X.writeFile(wb, name); toast('نزل ' + r.rows.length + ' سطر ✔' + (r.missing ? ' — ' + r.missing + ' صنف من غير كود' : ''));
        if (r.missing) { m.hidden = false; m.textContent = '⚠ ' + r.missing + ' سطر الصنف بتاعه ملوش كود أودو — Odoo هيدوّر عليه بالاسم، ولو مالقاهوش هيطلب تربطه. ضيف الكود في «أصناف الاستلام».'; } }
    } catch (e) { m.hidden = false; m.textContent = String(e.message || e); }
    b.disabled = false; b.textContent = t0; });
}
function expRanges(today) {
  const d = s => new Date(s + 'T12:00:00Z'), f = x => x.toISOString().slice(0, 10), t = d(today);
  const ws = new Date(t); ws.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 1) % 7)); // السبت
  const lwS = new Date(ws); lwS.setUTCDate(ws.getUTCDate() - 7); const lwE = new Date(ws); lwE.setUTCDate(ws.getUTCDate() - 1);
  const mS = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 1)), pmS = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() - 1, 1)), pmE = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 0));
  return [['الأسبوع اللي فات', f(lwS), f(lwE)], ['الأسبوع ده', f(ws), today], ['الشهر اللي فات', f(pmS), f(pmE)], ['الشهر ده', f(mS), today]];
}
const XK = [['waste', 'trash', 'الهالك', 'c6'], ['trans', 'swap', 'التحويلات', 'c3'], ['prep', 'pot', 'التجهيزات', 'c1'], ['orders', 'leaf', 'الطلبيات', 'c2'], ['recv', 'box', 'الاستلام', 'c5']];
function exportBox(el, auth, branch, today) {
  const R = expRanges(today);
  el.innerHTML = `<div class="card"><h3 style="margin:0 0 4px">⬇ تنزيل السجلات (Excel)</h3><p class="hint" style="margin:0 0 8px">الهالك والتحويلات والتجهيزات والطلبيات والاستلام — كل ملف فيه ملخص لكل صنف، عشان شيت العجز والزيادة.</p>
    <div class="row" style="flex-wrap:wrap;gap:6px">${R.map((r, i) => `<button class="mini" data-xr="${i}">${r[0]}</button>`).join('')}</div>
    <div class="row"><div class="grow"><label>من</label><input type="date" id="xf" value="${R[0][1]}" max="${today}"></div><div class="grow"><label>إلى</label><input type="date" id="xt" value="${R[0][2]}" max="${today}"></div></div>
    <p class="hint" style="margin:10px 0 6px">اختار تنزّل إيه — كل واحدة في ملف لوحدها:</p>
    <div class="springboard sb4 xk">${XK.map(([k, ic, t, c]) => `<button class="app" data-xk="${k}"><span class="ai ${c}">${ico(ic)}</span><span class="at">${t}</span></button>`).join('')}</div>
    <div id="xm" hidden></div><button class="btn o w" data-xk="all" style="margin-top:8px">⬇ الكل في ملف واحد (مع الملخص)</button></div>`;
  el.querySelectorAll('[data-xr]').forEach(b => b.onclick = () => { const r = R[+b.dataset.xr]; el.querySelector('#xf').value = r[1]; el.querySelector('#xt').value = r[2]; });
  el.querySelectorAll('[data-xk]').forEach(b => b.onclick = async () => {
    const kind = b.dataset.xk, from = el.querySelector('#xf').value, to = el.querySelector('#xt').value;
    if (!navigator.onLine) return errBox('xm', 'التنزيل محتاج نت');
    if (el.dataset.busy) return; el.dataset.busy = 1; b.classList.add('on'); const t0 = b.querySelector('.at') || b, old = t0.textContent; t0.textContent = '⏳ بيجهّز…';
    try { const r = await call('exportData', Object.assign({ branch, from, to, kind }, auth)); await loadJs('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'); const name = xlsxBuild(r, kind); toast('اتنزل ' + name); }
    catch (m) { errBox('xm', m); } delete el.dataset.busy; b.classList.remove('on'); t0.textContent = old;
  });
}
function xlsxBuild(r, kind) {
  kind = kind || 'all';
  const X = window.XLSX, wb = X.utils.book_new(), title = `${r.branch} · من ${dmy(r.from)} إلى ${dmy(r.to)}`;
  const sign = [[], ['Approved by / اعتماد:'], ['Omar Abd El-Aziz – Executive Chef']];
  const nz = v => typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v;
  const add = (name, head, rows, widths) => { const ws = X.utils.aoa_to_sheet([[name + ' — ' + title], [], head].concat(rows.length ? rows.map(r => r.map(nz)) : [['مفيش']]).concat(sign)); ws['!cols'] = widths.map(w => ({ wch: w })); ws['!views'] = [{ RTL: true }]; wb.Workbook = wb.Workbook || { Views: [{ RTL: true }] }; X.utils.book_append_sheet(wb, ws, name); };
  const key = (code, name, unit) => (code || name) + '|' + unit, S = {};
  const put = (code, name, unit, col, q) => { const k = key(code, name, unit); S[k] = S[k] || { code: code || '', name, unit, recv: 0, waste: 0, trans: 0, prep: 0, rej: 0 }; S[k][col] += Number(q) || 0; };
  r.recv.forEach(x => put(x[3], x[4], x[6], x[7] === 'مرفوض' ? 'rej' : 'recv', x[5]));
  r.waste.forEach(x => put(x[1], x[2], x[4], 'waste', x[3]));
  r.trans.forEach(x => put(x[1], x[2], x[4], 'trans', x[3]));
  r.prep.forEach(x => put('', x[1], x[3], 'prep', x[2]));
  const rd = n => Math.round(n * 1000) / 1000;
  const sum = Object.values(S).sort((a, b) => a.name.localeCompare(b.name, 'ar')).map(s => [s.code, s.name, s.unit, rd(s.recv), rd(s.rej), rd(s.waste), rd(s.trans), rd(s.prep)]);
  const SH = {
    recv: () => add('الاستلام', ['التاريخ', 'المورد', 'الفاتورة', 'كود', 'الصنف', 'الكمية', 'الوحدة', 'النتيجة', 'الصلاحية', 'ملاحظة', 'الشيف', 'اتعدّل من القراءة؟'], r.recv, [11, 18, 12, 8, 26, 8, 8, 9, 11, 20, 14, 12]),
    waste: () => add('الهالك', ['التاريخ', 'كود', 'الصنف', 'الكمية', 'الوحدة', 'السبب', 'الشيف', 'اتعدّل من القراءة؟'], r.waste, [11, 8, 26, 8, 8, 24, 14, 12]),
    trans: () => add('التحويلات', ['التاريخ', 'كود', 'الصنف', 'الكمية', 'الوحدة', 'من', 'إلى', 'ملاحظة', 'الشيف', 'اتعدّل من القراءة؟'], r.trans, [11, 8, 26, 8, 8, 12, 12, 20, 14, 12]),
    prep: () => add('التجهيزات', ['التاريخ', 'التجهيزة', 'الكمية', 'الوحدة', 'المكان', 'تاريخ الانتهاء', 'الشيف', 'اتعدّل من القراءة؟'], r.prep, [11, 26, 8, 8, 32, 12, 14, 12]),
    orders: () => add('الطلبيات', ['التاريخ', 'رقم الطلبية', 'المورد', 'كود', 'الصنف', 'الوحدة', 'الكمية المطلوبة', 'بعد الموافقة', 'الحالة', 'الشيف', 'وافق عليها', 'تعديلات'], r.orders || [], [11, 14, 18, 8, 26, 8, 10, 10, 12, 14, 14, 30]) };
  const LBL = { recv: 'Receiving', waste: 'Waste', trans: 'Transfers', prep: 'Prep', orders: 'Orders' };
  if (kind !== 'all') {
    const T = {}, rowsK = { recv: (r.recv || []).filter(x => x[7] !== 'مرفوض').map(x => [x[3], x[4], x[6], x[5]]), waste: (r.waste || []).map(x => [x[1], x[2], x[4], x[3]]), trans: (r.trans || []).map(x => [x[1], x[2], x[4], x[3]]), prep: (r.prep || []).map(x => ['', x[1], x[3], x[2]]), orders: (r.orders || []).filter(x => x[8] !== 'اترفض' && x[8] !== 'اتشال').map(x => [x[3], x[4], x[5], x[7] !== '' ? x[7] : x[6]]) }[kind];
    rowsK.forEach(([c, n, u, q]) => { const k = key(c, n, u); T[k] = T[k] || [c || '', n, u, 0, 0]; T[k][3] += Number(q) || 0; T[k][4]++; });
    add('الملخص', ['كود', 'الصنف', 'الوحدة', 'إجمالي الكمية', 'عدد المرات'], Object.values(T).sort((a, b) => String(a[1]).localeCompare(String(b[1]), 'ar')).map(x => [x[0], x[1], x[2], rd(x[3]), x[4]]), [8, 30, 8, 14, 10]);
    SH[kind]();
    const nm = `Brown Nose ${r.branch} ${LBL[kind]} ${r.from} to ${r.to}.xlsx`; X.writeFile(wb, nm); return nm;
  }
  add('الملخص', ['كود', 'الصنف', 'الوحدة', 'استلام (مقبول)', 'مرفوض', 'ويست/هالك', 'تحويل', 'تجهيز'], sum, [8, 30, 8, 14, 10, 12, 10, 10]);
  SH.orders();
  add('الاستلام', ['التاريخ', 'المورد', 'الفاتورة', 'كود', 'الصنف', 'الكمية', 'الوحدة', 'النتيجة', 'الصلاحية', 'ملاحظة', 'الشيف', 'اتعدّل من القراءة؟'], r.recv, [11, 18, 12, 8, 26, 8, 8, 9, 11, 20, 14, 12]);
  add('الويست', ['التاريخ', 'كود', 'الصنف', 'الكمية', 'الوحدة', 'السبب', 'الشيف', 'اتعدّل من القراءة؟'], r.waste, [11, 8, 26, 8, 8, 24, 14, 12]);
  add('التحويلات', ['التاريخ', 'كود', 'الصنف', 'الكمية', 'الوحدة', 'من', 'إلى', 'ملاحظة', 'الشيف', 'اتعدّل من القراءة؟'], r.trans, [11, 8, 26, 8, 8, 12, 12, 20, 14, 12]);
  add('التجهيزات', ['التاريخ', 'التجهيزة', 'الكمية', 'الوحدة', 'المكان', 'تاريخ الانتهاء', 'الشيف', 'اتعدّل من القراءة؟'], r.prep, [11, 26, 8, 8, 32, 12, 14, 12]);
  const name = `Brown Nose ${r.branch} records ${r.from} to ${r.to}.xlsx`;
  X.writeFile(wb, name); return name;
}

/* تغيير تاريخ حاجة اتسجلت (الشيف اللي سجلها أو مدير المطبخ أو الأدمن) */
const dateBtn = (kind, id, cur, row) => `<button class="mini" data-cd="${kind}|${esc(id)}|${esc(cur || '')}|${esc(row || '')}">📅 ${row ? '' : 'غيّر التاريخ'}</button>`;
/* تعديل الكمية بعد التسجيل: مدير المطبخ والشيف عمر بس */
const qtyTd = (kind, id, qty, unit, can) => can && id ? `<td dir="ltr"><button class="qe" data-qe="${kind}|${esc(id)}|${esc(qty)}|${esc(unit || '')}">${esc(qty)} ${esc(unit || '')} ✏️</button></td>` : `<td dir="ltr">${esc(qty)} ${esc(unit || '')}</td>`;
/* مدير المطبخ: تفاصيل أي تجهيزة وتعديلها */
function prepDetail(id) {
  const w = (S.d.prep || []).find(x => x.id === id); if (!w) return toast('مش لاقيها');
  const b = (S.d.batches || []).find(x => x.id === w.batch), row = (t, v) => v !== '' && v != null ? `<div class="spr"><small>${t}</small><span>${esc(v)}</span></div>` : '';
  modal(`<div class="hd"><h3>🍳 ${esc(w.item)}</h3><button class="x" aria-label="إغلاق">×</button></div><button class="back" id="pdb">→ رجوع للتجهيزات</button>
    <div class="spec" style="padding:8px 12px">${row('سجّلها', w.by)}${row('وقت التسجيل', h12(String(w.at).slice(11)) + ' · ' + dmy(String(w.at).slice(0, 10)))}${row('اتحطت في', w.place)}${row('في المخزون دلوقتي', b ? fmtN(b.qty) + ' ' + (b.uom || '') + ' · ' + (b.slotName || '') : 'خلصت أو اتشالت')}${row('رقم الشيت', w.sheet)}${row('قراءة الشيت', w.ocr)}${row('التعديلات', String(w.qtyEdits || '').split(' | ').join('\n'))}</div>
    <h4 class="rh">✏️ تعديل</h4>
    <label>اسم التجهيزة</label><input id="pdi" value="${esc(w.item)}">
    <div class="row"><div class="grow"><label>الكمية</label><input id="pdq" type="number" inputmode="decimal" min="0" step="any" value="${esc(w.qty)}"></div><div class="grow"><label>الوحدة</label><input id="pdu" value="${esc(w.unit)}"></div></div>
    <div class="row"><div class="grow"><label>تاريخ التجهيز</label><input id="pdd" type="date" value="${esc(w.date)}" max="${esc(S.d.today)}"></div><div class="grow"><label>تاريخ الانتهاء</label><input id="pde" type="date" value="${esc(w.exp)}"></div></div>
    <p class="hint">التعديل بيتسجل باسمك، والمخزون في التلاجة بيتعدّل معاه، والشيف عمر بيوصله إشعار.</p><div id="am" hidden></div>
    <button class="btn w" id="pdgo" style="margin-top:10px">حفظ التعديل</button>`);
  $('#pdb').onclick = () => sheetView('hist');
  $('#pdgo').onclick = async () => { if (!navigator.onLine) return errBox('am', 'محتاج نت'); const bt = $('#pdgo'); bt.disabled = true;
    try { const r = await call('prepEdit', { token: S.tok, id, item: $('#pdi').value.trim(), qty: $('#pdq').value, unit: $('#pdu').value.trim(), date: $('#pdd').value, exp: $('#pde').value });
      toast(r.same ? 'مفيش تغيير' : 'اتعدّلت ✔'); await syncNow(); sheetView('hist'); } catch (m) { bt.disabled = false; errBox('am', m); } };
}
function bindQty(root, auth, after) {
  root.querySelectorAll('[data-qe]').forEach(b => b.onclick = e => { e.stopPropagation(); const [kind, id, cur, unit] = b.dataset.qe.split('|');
    const box = document.createElement('div'); box.className = 'pick';
    box.innerHTML = `<div class="pk"><b>✏️ عدّل الكمية</b><label>الكمية الصح (${esc(unit)})</label><input type="number" inputmode="decimal" min="0" step="0.01" id="qen" value="${esc(cur)}"><p class="hint" style="margin:6px 0 0">الكمية القديمة ${esc(cur)} — التعديل بيتسجّل باسمك والشيف عمر بيشوفه.</p><div id="qem" hidden></div><div class="row" style="margin-top:10px"><button class="btn" id="qeok">حفظ</button><button class="btn o" id="qex">إلغاء</button></div></div>`;
    document.body.appendChild(box); box.onclick = ev => { if (ev.target === box) box.remove(); }; box.querySelector('#qex').onclick = () => box.remove(); box.querySelector('#qen').select();
    box.querySelector('#qeok').onclick = async () => { if (!navigator.onLine) return errBox('qem', 'محتاج نت'); const v = box.querySelector('#qen').value; if (v === '' || !(num(v) >= 0)) return errBox('qem', 'اكتب الكمية'); const btn = box.querySelector('#qeok'); btn.disabled = true;
      try { await call('recQty', Object.assign({ kind, id, qty: num(v) }, auth)); box.remove(); toast('الكمية اتعدّلت ✔'); await after(); } catch (m) { btn.disabled = false; errBox('qem', m); } }; });
}
/* إضافة/شيل صنف بعد التسجيل — مدير المطبخ والشيف عمر */
const lineDel = (kind, id, item) => `<button class="mini r" data-ld="${kind}|${esc(id)}|${esc(item || '')}" aria-label="شيل الصنف">🗑</button>`;
const lineAdd = (kind, ref) => `<button class="mini" data-la="${kind}|${esc(ref)}">+ ضيف صنف</button>`;
function bindLines(root, auth, after) {
  root.querySelectorAll('[data-ld]').forEach(b => b.onclick = async e => { e.stopPropagation(); const [kind, id, item] = b.dataset.ld.split('|');
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'متأكد؟ 🗑'; return setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '🗑'; } }, 4000); }
    if (!navigator.onLine) return toast('محتاج نت'); b.disabled = true;
    try { await call('recLine', Object.assign(kind === 'order' ? { kind, op: 'del', ref: id, item } : { kind, op: 'del', id }, auth)); toast('الصنف اتشال ✔'); await after(); } catch (m) { b.disabled = false; toast(String(m)); } });
  root.querySelectorAll('[data-la]').forEach(b => b.onclick = async e => { e.stopPropagation(); const [kind, ref] = b.dataset.la.split('|');
    if (!RV.items.length) { toast('بيحمّل الأصناف…'); await loadItems(true); }
    const box = document.createElement('div'); box.className = 'pick'; let pick = null;
    box.innerHTML = `<div class="pk"><b>➕ ضيف صنف</b><label>الصنف</label><input id="lan" placeholder="دوّر بالاسم" autocomplete="off"><div id="lal" class="ril"></div>
      <div class="row"><div class="grow"><label>الكمية</label><input id="laq" type="number" inputmode="decimal" min="0" step="any"></div><div class="grow"><label>الوحدة</label><input id="lau"></div></div>
      ${kind === 'waste' ? '<label>السبب</label><input id="lar">' : ''}${kind === 'recv' ? '<label>تاريخ الصلاحية (اختياري)</label><input id="lae" type="date">' : ''}
      <div id="lam" hidden></div><div class="row" style="margin-top:10px"><button class="btn" id="laok">ضيف</button><button class="btn o" id="lax">إلغاء</button></div></div>`;
    document.body.appendChild(box); box.onclick = ev => { if (ev.target === box) box.remove(); }; box.querySelector('#lax').onclick = () => box.remove();
    const n = box.querySelector('#lan'), L = box.querySelector('#lal');
    n.oninput = () => { pick = null; const q = norm(n.value).toLowerCase(); L.innerHTML = RV.items.filter(x => q && norm(x.ar + ' ' + x.name).toLowerCase().includes(q)).slice(0, 8).map(x => `<button class="rii" data-m="${esc(x.id)}"><span><b>${esc(x.ar || x.name)}</b><small>${esc(x.name)}</small></span></button>`).join('');
      L.querySelectorAll('[data-m]').forEach(c => c.onclick = () => { pick = itemOf(c.dataset.m); n.value = pick.ar || pick.name; box.querySelector('#lau').value = pick.unit || ''; L.innerHTML = ''; box.querySelector('#laq').focus(); }); };
    box.querySelector('#laok').onclick = async () => { const nm = n.value.trim(), q = box.querySelector('#laq').value; if (nm.length < 2) return errBox('lam', 'اكتب أو اختار الصنف'); if (!(num(q) > 0)) return errBox('lam', 'اكتب الكمية');
      if (!navigator.onLine) return errBox('lam', 'محتاج نت'); const btn = box.querySelector('#laok'); btn.disabled = true;
      try { await call('recLine', Object.assign({ kind, op: 'add', ref, item: pick ? pick.code || pick.id : '', itemName: nm, qty: num(q), unit: box.querySelector('#lau').value.trim(), reason: box.querySelector('#lar') ? box.querySelector('#lar').value.trim() : '', expiry: box.querySelector('#lae') ? box.querySelector('#lae').value : '' }, auth)); box.remove(); toast('الصنف اتضاف ✔'); await after(); }
      catch (m) { btn.disabled = false; errBox('lam', m); } };
    n.focus(); });
}
function bindDates(root, auth, after) {
  root.querySelectorAll('[data-cd]').forEach(b => b.onclick = e => { e.stopPropagation(); const [kind, id, cur, row] = b.dataset.cd.split('|');
    const box = document.createElement('div'); box.className = 'pick';
    box.innerHTML = `<div class="pk"><b>📅 غيّر التاريخ</b><label>التاريخ الصح</label><input type="date" id="cdd" value="${esc(cur)}"><div id="cdm" hidden></div><div class="row" style="margin-top:10px"><button class="btn" id="cdok">حفظ</button><button class="btn o" id="cdx">إلغاء</button></div></div>`;
    document.body.appendChild(box); box.onclick = ev => { if (ev.target === box) box.remove(); }; box.querySelector('#cdx').onclick = () => box.remove();
    box.querySelector('#cdok').onclick = async () => { if (!navigator.onLine) return errBox('cdm', 'محتاج نت'); const btn = box.querySelector('#cdok'); btn.disabled = true;
      try { await call('setDate', Object.assign({ kind, id, row, date: box.querySelector('#cdd').value }, auth)); box.remove(); toast('التاريخ اتغيّر ✔'); await after(); } catch (m) { btn.disabled = false; errBox('cdm', m); } }; });
}
const shRange = L => { const D = L.map(x => x.date).filter(Boolean).sort(); return !D.length ? '' : D[0] === D[D.length - 1] ? dmy(D[0]) : dmy(D[0]).slice(0, 5) + ' ← ' + dmy(D[D.length - 1]); };
function secTab() {
  const d = A.d, L = (d.seclog || []).filter(x => x.branch === A.br).slice().reverse();
  const by = {}; L.forEach(x => by[x.name] = (by[x.name] || 0) + 1);
  $('#tab').innerHTML = `<p class="hint">أي حد يحاول ياخد سكرين شوت للريسبيهات أو ينسخها بيتسجّل هنا (آخر 60 يوم)، وبيوصلك إشعار. الريسبيهات عليها علامة مائية باسم الشيف، فلو صورة اتسرّبت هتعرف صاحبها.</p>
    ${Object.keys(by).length ? `<div class="list">${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([n, c]) => `<div class="li"><b class="grow">${esc(n)}</b><span class="pill r">${c} محاولة</span></div>`).join('')}</div>` : ''}
    <h2>كل المحاولات</h2><div class="list">${L.map(x => `<div class="li"><span class="grow" style="text-align:start"><b>${esc(x.name)}</b><small>${esc(x.event)}${x.recipe ? ' · ' + esc(x.recipe) : ''}</small><small>${esc(x.at)} · ${esc(/iPhone|iPad/.test(x.ua) ? 'آيفون' : /Android/.test(x.ua) ? 'أندرويد' : /Windows/.test(x.ua) ? 'ويندوز' : /Mac/.test(x.ua) ? 'ماك' : 'جهاز')}</small></span></div>`).join('') || '<div class="empty">مفيش محاولات ✔</div>'}</div>
    <p class="hint">ملحوظة: الموبايل نفسه مش بيبلّغ عن زرار السكرين شوت، فاللي بيتسجّل هو اللي البرنامج يقدر يحسّه (Print Screen وأدوات القص على اللاب، والنسخ، والضغطة الطويلة).</p>`;
}
function groupBy(L, k) { const g = {}; L.forEach(x => (g[x[k]] = g[x[k]] || []).push(x)); return Object.keys(g).map(x => g[x]).sort((a, b) => a[0].at < b[0].at ? 1 : -1); }

/* ===================== إشعارات الموبايل (Firebase) ===================== */
function pushState() { if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return 'no'; return Notification.permission; }
function pushCard() {
  const d = S.d, ps = pushState(); if (!d.push || BOOT.mode !== 'app') return;
  const done = store.get('bn_push_ok') === S.user && ps === 'granted';
  if (done) { if (!S.pushChecked) { S.pushChecked = 1; pushEnable(true).catch(() => {}); } return; }
  const box = document.createElement('div'); box.className = 'warn pushc';
  box.innerHTML = ps === 'no' ? (/iPhone|iPad/.test(navigator.userAgent) ? '🔔 عشان توصلك الإشعارات على الآيفون: ضيف البرنامج للشاشة الرئيسية الأول (زرار المشاركة ⬆️ ← Add to Home Screen) وافتحه من الأيقونة.' : '🔔 الموبايل ده مش بيدعم الإشعارات من المتصفح ده — جرّب Chrome.')
    : ps === 'denied' ? '🔕 الإشعارات مقفولة للبرنامج ده — افتحها من إعدادات الموبايل (الإشعارات ← Omar\'s Kitchens).'
    : '🔔 <b>فعّل الإشعارات</b> عشان يوصلك تنبيه على الموبايل لما يبقى في حرارة أو صور أو اختبار ناقص.<button class="btn" id="pon" style="margin-top:8px;width:100%">فعّل الإشعارات</button>';
  const sb = app.querySelector('.springboard'); if (sb) sb.after(box);
  const b = box.querySelector('#pon'); if (b) b.onclick = async () => { b.disabled = true; try { await pushEnable(); toast('الإشعارات اتفعلت ✔'); box.remove(); } catch (m) { b.disabled = false; toast(String(m)); } };
}
async function pushEnable(silent) {
  const c = S.d.push; if (!c) throw 'الإشعارات مش متفعلة لسه';
  if (!silent) { const p = await Notification.requestPermission(); if (p !== 'granted') throw 'لازم توافق على الإشعارات'; }
  await loadJs('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
  await loadJs('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  const fb = window.firebase; if (!fb.apps.length) fb.initializeApp(c.cfg);
  const reg = await navigator.serviceWorker.ready;
  const tok = await fb.messaging().getToken({ vapidKey: c.vapid, serviceWorkerRegistration: reg });
  if (!tok) throw 'مقدرتش أسجّل الجهاز';
  if (store.get('bn_push_tok') !== tok || store.get('bn_push_ok') !== S.user) { await call('pushReg', { token: S.tok, fcm: tok, ua: navigator.userAgent.slice(0, 120) }); store.set('bn_push_tok', tok); store.set('bn_push_ok', S.user); }
  fb.messaging().onMessage(m => { const x = m.data || {}; toast((x.title || '') + ' — ' + (x.body || '')); beep(); });
}

/* ===================== الاستلام ===================== */
const RV = { items: jget('bn_items') || [] };
async function loadItems(force) {
  if (!force && RV.items.length && Date.now() - Number(store.get('bn_items_at') || 0) < 6 * 3600e3) return;
  try { RV.items = await call('recvData', recAuth()); jset('bn_items', RV.items); store.set('bn_items_at', String(Date.now())); } catch (e) {}
}
let R = null;
async function recvStart() {
  if (!RV.items.length) { toast('بيحمّل الأصناف…'); await loadItems(true); }
  if (!RV.items.length) return toast(navigator.onLine ? 'لسه مفيش أصناف استلام في السيستم' : 'افتح الاستلام مرة وانت على النت عشان الأصناف تتحمل');
  R = { id: 'R' + rid(), supplier: '', invoice: '', photos: [], lines: [], removed: [] };
  recvView();
}
/* الاستلامات اللي اتعملت (آخر 7 أيام) — لمدير المطبخ */
function recvHist() {
  const rs = (S.d.rsheet || []).filter(r => r.invoice !== 'شيت ورق'), g = {}; rs.forEach(r => (g[r.rcpt] = g[r.rcpt] || []).push(r));
  const keys = Object.keys(g).sort((a, b) => g[a][0].at < g[b][0].at ? 1 : -1);
  modal(`<div class="hd"><h3>📋 الاستلامات اللي اتعملت</h3><button class="x" aria-label="إغلاق">×</button></div><button class="back" id="rhb">→ رجوع للاستلام</button><p class="hint">آخر 7 أيام في فرعك.</p>
    ${keys.length ? keys.map(k => { const L = g[k], h = L[0], rej = L.filter(l => l.result === 'مرفوض').length, bb = L.filter(l => l.brandOk === 'لا').length, ph = String(h.photos || '').split('|').map(x => x.trim()).filter(Boolean);
      return `<div class="card rcv"><div class="top"><b>${esc(h.supplier)}</b>${rej ? `<span class="pill r">${rej} مرفوض</span>` : ''}${bb ? `<span class="pill o">${bb} براند مختلف</span>` : ''}${!rej && !bb ? '<span class="pill k">سليم</span>' : ''}</div>
        <div class="s">${dmy(h.date)} · ${esc(h12(String(h.at).slice(11)))} · ${esc(h.by)}${h.invoice ? ' · فاتورة ' + esc(h.invoice) : ''}</div>
        <table class="rt">${L.map(l => `<tr class="${l.result === 'مرفوض' ? 'bad' : ''}"><td>${esc(l.itemName)}${l.note ? `<br><small>${esc(l.note)}</small>` : ''}</td>${qtyTd('recv', l.id, l.qty, l.unit, true)}<td>${l.temp !== '' ? `<bdi dir="ltr" class="${l.tempOk === 'لا' ? 'tr' : ''}">${esc(l.temp)}°</bdi>` : ''}${l.expiry ? '<br><small>' + dmy(l.expiry) + '</small>' : ''}</td><td>${lineDel('recv', l.id)}</td></tr>`).join('')}</table>
        <div class="row" style="gap:6px;margin-top:6px">${dateBtn('recv', h.rcpt, h.date)}${lineAdd('recv', h.rcpt)}</div>
        ${ph.length ? `<div class="row">${ph.map((f, i) => `<button class="mini" data-img="${esc(f)}">${/_g\.jpg$/.test(f) ? '📦 بضاعة' : '🧾 فاتورة'} ${i + 1}</button>`).join('')}</div>` : ''}</div>`; }).join('') : '<div class="empty">مفيش استلام في آخر 7 أيام</div>'}`);
  $('#rhb').onclick = recvView;
  $('#sheet').querySelectorAll('[data-img]').forEach(b => b.onclick = () => showImg(b.dataset.img, 'صورة الاستلام', recvHist));
  const again = async () => { await syncNow(); recvHist(); }, au = { token: S.tok };
  bindQty($('#sheet'), au, again); bindDates($('#sheet'), au, again); bindLines($('#sheet'), au, again);
}
const sups = () => [...new Set(RV.items.map(i => i.supplier).filter(Boolean))].sort();
const tRule = i => String(i && i.temp || '-');
const isVeg = i => !i || /HERBS|FRUIT|VEG/i.test(String(i.section || ''));
const itemOf = id => RV.items.find(x => x.id === id);
function lineMissing(l) {
  const i = itemOf(l.item), m = [];
  if (!(num(l.qty) > 0)) m.push('الكمية');
  if (i && (tRule(i) === 'frozen' || tRule(i) === 'chilled') && (l.temp === '' || l.temp == null)) m.push('الحرارة');
  if (!l.expiry && !isVeg(i)) m.push('الصلاحية');
  if (l.reject && String(l.note || '').trim().length < 3) m.push('سبب الرفض');
  return m;
}
async function readInv() {
  const ph = R.photos.find(x => x.kind === 'inv'); if (!ph) return toast('صوّر الفاتورة الأول');
  if (!navigator.onLine) return toast('قراءة الفاتورة محتاجة نت');
  const btn = $('#rdinv'); btn.disabled = true; btn.textContent = '⏳ بيقرا الفاتورة…';
  try {
    const r = await call('readInvoice', { token: S.tok, b64: ph.b64, supplier: R.supplier });
    if (!R.invoice && r.invoice) R.invoice = r.invoice;
    if (!R.supplier && r.supplier) { const tk = x => norm(x).toLowerCase().replace(/[()\-–.,]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !/^(لل|ال)?(توريدات|تجارة|شركة|للتوريدات|العمومية)$/.test(w)); const rt = tk(r.supplier); const m = sups().map(x => [x, tk(x).filter(w => rt.includes(w)).length]).sort((a, b) => b[1] - a[1]).filter(x => x[1] >= 1)[0]?.[0]; R.supplier = m || r.supplier; if (!m) R.other = true; }
    R.lines = R.lines.filter(l => !l.fromOcr);
    r.lines.forEach(x => { const i = itemOf(x.item);
      R.lines.push({ item: i ? i.id : '', name: x.text, label: i ? (i.ar || i.name) : x.text, unit: i ? i.unit : x.unit, qty: x.qty === '' ? '' : String(x.qty), temp: '', expiry: '', brand: i ? (i.brand || '') : '', reject: false, note: '', fromOcr: 1, ocrQty: x.qty, ocrItem: x.item || '', ocrText: x.text, sure: x.sure }); });
    toast(`اتقرا ${r.lines.length} صنف — راجعهم وكمّل الناقص`);
  } catch (e) { toast(e === OFFLINE ? 'مفيش نت' : String(e)); }
  recvView();
}
function recvView() {
  const it = R.supplier || R.other ? (sups().includes(R.supplier) ? RV.items.filter(i => i.supplier === R.supplier) : RV.items) : [];
  const hasInv = R.photos.some(p => p.kind === 'inv');
  modal(`<div class="hd"><h3>📦 استلام بضاعة</h3><button class="x" aria-label="إغلاق">×</button></div>
    ${S.d.approver ? '<button class="btn o" id="rhist" style="margin-bottom:8px">📋 الاستلامات اللي اتعملت</button>' : ''}
    <label>تاريخ الاستلام</label><input type="date" id="rdt" value="${esc(R.date || S.d.today)}" max="${esc(S.d.today)}">
    <label for="rsup">المورد</label><select id="rsup"><option value="">— اختار المورد —</option>${sups().map(s => `<option ${s === R.supplier ? 'selected' : ''}>${esc(s)}</option>`).join('')}<option value="*" ${R.supplier && !sups().includes(R.supplier) || R.other ? 'selected' : ''}>مورد تاني…</option></select>
    ${R.supplier && !sups().includes(R.supplier) || R.other ? `<input id="rsupo" placeholder="اسم المورد" value="${esc(R.supplier)}">` : ''}
    <label for="rinv">رقم الفاتورة</label><input id="rinv" value="${esc(R.invoice)}" inputmode="numeric" dir="ltr">
    <label>الصور (الفاتورة إجباري)</label>
    <div class="phs">${R.photos.map((p, i) => `<div class="ph"><img src="data:image/jpeg;base64,${p.b64}" alt=""><small>${p.kind === 'inv' ? 'فاتورة' : 'بضاعة'}</small><button class="x" data-rp="${i}" aria-label="شيل">×</button></div>`).join('')}</div>
    <div class="row"><button class="btn o" id="pinv">🧾 صوّر الفاتورة</button><button class="btn o" id="pgd">📦 صوّر البضاعة</button></div>${camInput('rcam')}
    ${hasInv ? `<button class="btn w rc" id="rdinv" style="margin-top:10px">🤖 اقرا الفاتورة واملا الأصناف</button><p class="hint">السيستم بيقرا الأصناف والكميات من الصورة، وإنت تراجعهم وتعدّل اللي غلط.</p>` : ''}
    <h4 class="rh">الأصناف المستلمة (${R.lines.length})</h4>
    <div class="list">${R.lines.length ? R.lines.map((l, i) => { const miss = lineMissing(l), ed = l.fromOcr && (String(num(l.qty)) !== String(num(l.ocrQty)) || (l.item || '') !== (l.ocrItem || ''));
      return `<button class="li kli" data-el="${i}"><b class="grow">${esc(l.label)}</b><span dir="ltr">${esc(l.qty || '?')} ${esc(l.unit || '')}</span>${l.fromOcr ? '<span class="pill">🤖</span>' : ''}${ed ? '<span class="pill o">اتعدّل</span>' : ''}${!l.item ? '<span class="pill w">مش في الليستة</span>' : ''}${l.reject || l.tBad ? '<span class="pill r">مرفوض</span>' : ''}${l.bBad ? '<span class="pill o">براند مختلف</span>' : ''}${miss.length ? `<div class="s" style="color:#b3261e">ناقص: ${miss.join('، ')} — دوس هنا وكمّل</div>` : (l.fromOcr ? `<div class="s">الفاتورة: ${esc(l.ocrText)} = ${esc(l.ocrQty === '' ? '?' : l.ocrQty)}</div>` : '')}</button>`; }).join('') : '<div class="empty">لسه ماضفتش أصناف</div>'}</div>
    ${R.supplier || R.other ? `<label for="rq2">ضيف صنف${sups().includes(R.supplier) ? ' من ' + esc(R.supplier) : ''}</label><input id="rq2" placeholder="دوّر بالاسم" autocomplete="off"><div id="ril" class="ril"></div>` : '<p class="hint">اختار المورد الأول عشان تظهر أصنافه.</p>'}
    <div id="am" hidden></div><div style="height:12px"></div><button class="btn w" id="go">حفظ الاستلام</button>`);
  const keep = () => { R.invoice = $('#rinv').value; if ($('#rsupo')) R.supplier = $('#rsupo').value.trim(); };
  $('#rdt').onchange = e => R.date = e.target.value;
  if ($("#rhist")) $("#rhist").onclick = () => { keep(); recvHist(); };
  $('#rsup').onchange = e => { keep(); R.other = e.target.value === '*'; R.supplier = R.other ? '' : e.target.value; recvView(); };
  let kind = 'inv';
  $('#pinv').onclick = () => { keep(); kind = 'inv'; $('#rcam').click(); };
  $('#pgd').onclick = () => { keep(); kind = 'goods'; $('#rcam').click(); };
  $('#rcam').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { if (R.photos.length >= 6) throw 'أقصى حاجة 6 صور'; R.photos.push({ kind, b64: await shrinkImg(f, kind === 'inv' ? 1600 : 1100, kind === 'inv' ? 0.75 : 0.6) }); recvView(); } catch (m) { errBox('am', m); } };
  if ($('#rdinv')) $('#rdinv').onclick = () => { keep(); readInv(); };
  $('#sheet').querySelectorAll('[data-rp]').forEach(b => b.onclick = () => { keep(); R.photos.splice(+b.dataset.rp, 1); recvView(); });
  $('#sheet').querySelectorAll('[data-el]').forEach(b => b.onclick = () => { keep(); lineForm(+b.dataset.el); });
  if ($('#rq2')) {
    const show = () => { const n = norm($('#rq2').value).toLowerCase();
      $('#ril').innerHTML = it.filter(i => !n || norm(i.ar + ' ' + i.name).toLowerCase().includes(n)).slice(0, 40).map(i => `<button class="rii" data-it="${esc(i.id)}">${i.img ? `<img data-f="${esc(i.img)}" alt="">` : '<span class="noimg"></span>'}<span><b>${esc(i.ar || i.name)}</b><small>${esc(i.name)}${i.brand ? ' · ' + esc(i.brand) : ''}</small></span></button>`).join('') || '<div class="empty">مفيش</div>';
      lazyImgs($('#ril'));
      $('#ril').querySelectorAll('[data-it]').forEach(b => b.onclick = () => { keep(); const i = itemOf(b.dataset.it); R.lines.push({ item: i.id, label: i.ar || i.name, unit: i.unit, qty: '', temp: '', expiry: '', brand: i.brand || '', reject: false, note: '' }); lineForm(R.lines.length - 1); }); };
    $('#rq2').addEventListener('input', show); show();
  }
  $('#go').onclick = () => { keep();
    const bad = R.lines.map((l, i) => [l, lineMissing(l)]).filter(x => x[1].length);
    if (bad.length) return errBox('am', `فيه ${bad.length} صنف ناقص بيانات: ${bad.slice(0, 3).map(x => x[0].label + ' (' + x[1].join('، ') + ')').join(' · ')}`);
    try { doOp('recv', { id: R.id, date: R.date || S.d.today, supplier: R.supplier, invoice: R.invoice, photos: R.photos, removed: R.removed, lines: R.lines.map(l => ({ item: l.item, name: l.name || l.label, unit: l.unit, qty: l.qty, temp: l.temp, expiry: l.expiry, brand: l.brand, reject: l.reject, note: l.note, ocrQty: l.fromOcr ? l.ocrQty : '', ocrItem: l.fromOcr ? l.ocrItem : '', ocrText: l.fromOcr ? l.ocrText : '' })) }, 'الاستلام اتسجل ✔'); R = null; } catch (m) { errBox('am', m); } };
}
/* المواصفات (Standard Specification) للصنف وقت الاستلام */
function specBox(sp) {
  const row = (t, v, c) => v ? `<div class="spr${c ? ' ' + c : ''}"><small>${t}</small><span>${esc(v)}</span></div>` : '';
  return `<details class="spec"><summary>📋 مواصفات الاستلام (Spec)${sp.temp ? ' · 🌡 ' + esc(sp.temp) : ''}</summary>
    ${row('التخزين', sp.store)}${row('حرارة الاستلام', sp.temp)}${row('الشكل واللون', sp.look)}${row('القوام', sp.tex)}${row('الريحة والطعم', sp.smell)}
    ${row('مواصفة خاصة', sp.note)}${row('التغليف والليبل', sp.pack)}${row('أقل صلاحية باقية', sp.life)}${row('بعد الاستلام', sp.after)}${row('🧊 في التلاجة', sp.fridge)}${row('❄ في الفريزر', sp.frz)}
    ${row('❌ يترفض لو', sp.rej, 'rej')}${sp.alg && sp.alg !== '—' ? row('⚠ حساسية', sp.alg, 'alg') : ''}</details>`;
}
function lineForm(idx) {
  const l = R.lines[idx], i = itemOf(l.item), rule = tRule(i), st = S.d.settings, fr = rule === 'frozen';
  const tv0 = String(l.temp || ''), neg = tv0.startsWith('-') || (fr && !tv0);
  modal(`<div class="hd"><h3>${esc(l.label)}</h3><button class="x" aria-label="إغلاق">×</button></div>
    <button class="back" id="lbk">→ رجوع للاستلام</button>
    ${i && i.img ? `<img class="rimg main" data-f="${esc(i.img)}" alt="" style="max-height:200px;object-fit:contain">` : ''}
    ${i && i.spec ? specBox(i.spec) : ''}
    ${l.fromOcr ? `<div class="msg k">🤖 في الفاتورة: <b>${esc(l.ocrText)}</b> = <b dir="ltr">${esc(l.ocrQty === '' ? '?' : l.ocrQty)}</b>${l.sure === false ? ' · مش متأكد، راجعه' : ''}<br><small>لو عدّلت، الشيف التنفيذي هيشوف القراءة وتعديلك.</small></div>` : ''}
    ${i ? `<p class="m">${esc(i.name)}${i.code ? ' · كود ' + esc(i.code) : ''}${i.brand ? `<br>البراند المعتمد: <b>${esc(i.brand)}</b>` : ''}</p>` : `<div class="warn">الصنف ده مش في ليستة الاستلام. اربطه بصنف من الليستة لو هو نفسه:</div><input id="lmq" placeholder="دوّر في الليستة" autocomplete="off"><div id="lml" class="ril"></div>`}
    <label for="lq">الكمية المستلمة${l.unit ? ' (' + esc(l.unit) + ')' : ''}</label><input id="lq" inputmode="decimal" dir="ltr" value="${esc(l.qty)}">
    ${rule === 'frozen' || rule === 'chilled' ? `<label for="lt">حرارة الشحنة °م</label><div class="row"><select id="lts" style="flex:0 0 76px" aria-label="الإشارة"><option value="-" ${neg ? 'selected' : ''}>−</option><option value="+" ${neg ? '' : 'selected'}>+</option></select><input id="lt" inputmode="decimal" dir="ltr" value="${esc(tv0.replace('-', ''))}"></div><div class="hint">${fr ? `لازم ${st.freezer_max}°م أو أبرد` : `لازم ${st.fridge_max}°م أو أقل`} — لو برا كده الصنف بيترفض</div>` : ''}
    <label for="le">تاريخ الصلاحية${isVeg(i) ? ' (اختياري)' : ''}</label><input id="le" type="date" value="${esc(l.expiry || '')}">
    ${i ? `<label for="lb">البراند اللي وصل</label><input id="lb" value="${esc(l.brand || '')}">` : ''}
    <label class="chk"><input type="checkbox" id="lr" ${l.reject ? 'checked' : ''}> رفض الصنف</label>
    <label for="ln">ملاحظة / سبب الرفض</label><input id="ln" value="${esc(l.note || '')}">
    <div id="am" hidden></div><div style="height:12px"></div>
    <div class="row"><button class="btn w" id="lgo">حفظ الصنف</button><button class="btn r" id="ldel">شيل</button></div>`);
  lazyImgs($('#sheet'));
  $('#lbk').onclick = recvView;
  if ($('#lmq')) { const sh = () => { const n = norm($('#lmq').value).toLowerCase(); $('#lml').innerHTML = RV.items.filter(x => n && norm(x.ar + ' ' + x.name).toLowerCase().includes(n)).slice(0, 12).map(x => `<button class="rii" data-m="${esc(x.id)}"><span><b>${esc(x.ar || x.name)}</b><small>${esc(x.name)}</small></span></button>`).join(''); $('#lml').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const x = itemOf(b.dataset.m); Object.assign(l, { item: x.id, label: x.ar || x.name, unit: x.unit, brand: x.brand || '' }); lineForm(idx); }); }; $('#lmq').addEventListener('input', sh); }
  $('#ldel').onclick = () => { if (l.fromOcr) R.removed.push({ ocrText: l.ocrText, ocrQty: l.ocrQty, ocrItem: l.ocrItem }); R.lines.splice(idx, 1); recvView(); };
  $('#lgo').onclick = () => {
    try {
      const qty = num($('#lq').value); if (!(qty > 0)) throw 'اكتب الكمية';
      let temp = '', tBad = false;
      if ($('#lt')) { const raw = $('#lt').value.replace('-', '').trim(); if (raw === '' || isNaN(num(raw))) throw 'اكتب حرارة الشحنة'; temp = ($('#lts').value === '-' ? '-' : '') + raw; const v = num(temp); tBad = rule === 'frozen' ? v > st.freezer_max : v > st.fridge_max; }
      const expiry = $('#le').value; if (!expiry && !isVeg(i)) throw 'اكتب تاريخ الصلاحية';
      if (expiry && expiry < todayLocal()) throw 'تاريخ الصلاحية فات! ارفض الصنف أو صحّح التاريخ';
      const brand = $('#lb') ? $('#lb').value.trim() : '', nb = x => norm(x).toLowerCase().replace(/[\s\-_.()]/g, '');
      const bBad = !!(i && i.brand) && !(brand && (nb(brand).includes(nb(i.brand)) || nb(i.brand).includes(nb(brand))));
      const reject = $('#lr').checked, note = $('#ln').value.trim();
      if ((reject || tBad) && note.length < 3) throw tBad ? 'الحرارة برا الرينج والصنف هيترفض — اكتب السبب/الإجراء' : 'اكتب سبب الرفض';
      Object.assign(l, { qty: String(qty), temp, expiry, brand, reject, note, tBad, bBad });
      recvView();
    } catch (m) { errBox('am', m); }
  };
}

/* ===================== الاختبار ===================== */
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const rn = r => (r.items && r.items[0]) || r.name;
const algKeys = r => [...new Set((r.allergy || []).map(x => String(x).split('(')[0].replace(/[:\-–].*$/, '').trim()).filter(x => x.length > 1))];
const lifeTxt = r => r.life != null && r.life !== '' && !isNaN(Number(r.life)) ? Number(r.life) + ' ' + (/hour/i.test(r.lifeUnit) ? 'ساعة' : 'يوم') : '';
function makeQuiz(n) {
  const L = REC.list.filter(r => (r.ings || []).length);
  const allAlg = [...new Set(L.flatMap(algKeys))], allIng = [...new Set(L.flatMap(r => r.ings.map(i => String(i[0]).trim())))], allLife = [...new Set(L.map(lifeTxt).filter(Boolean))];
  const gens = [
    () => { const r = pick(L.filter(r => algKeys(r).length)); if (!r) return; const mine = algKeys(r), c = pick(mine), w = shuf(allAlg.filter(x => !mine.includes(x))).slice(0, 3); if (w.length < 3) return;
      return { q: `أنهي حساسية موجودة في «${rn(r)}»؟`, c, o: shuf([c, ...w]), tag: rn(r) + ' (حساسية)' }; },
    () => { const r = pick(L.filter(lifeTxt)); if (!r) return; const c = lifeTxt(r), w = shuf(allLife.filter(x => x !== c)).slice(0, 3); if (w.length < 3) return;
      return { q: `صلاحية «${rn(r)}» قد إيه؟`, c, o: shuf([c, ...w]), tag: rn(r) + ' (صلاحية)' }; },
    () => { const r = pick(L), mine = r.ings.map(i => String(i[0]).trim()), c = pick(mine), w = shuf(allIng.filter(x => !mine.includes(x))).slice(0, 3); if (w.length < 3) return;
      return { q: `أنهي مكوّن من دول بيدخل في «${rn(r)}»؟`, c, o: shuf([c, ...w]), tag: rn(r) + ' (مكونات)' }; },
    () => { const r = pick(L), g = pick(r.ings.filter(i => Number(i[1]) > 0)); if (!g) return; const v = Number(g[1]), u = g[2] || '', f = x => String(Math.round(x * 1000) / 1000) + ' ' + u;
      const c = f(v), w = [...new Set([v * 0.5, v * 1.5, v * 2, v * 0.25].map(f))].filter(x => x !== c).slice(0, 3); if (w.length < 3) return;
      return { q: `كمية «${g[0]}» في ${r.kind === 'dish' ? 'طبق' : 'باتش'} «${rn(r)}» قد إيه؟`, c, o: shuf([c, ...w]), tag: rn(r) + ' (كميات)', ltr: 1 }; },
    () => { const r = pick(L), mine = r.ings.map(i => String(i[0]).trim()); if (mine.length < 3) return; const wrong = pick(allIng.filter(x => !mine.includes(x))); if (!wrong) return;
      return { q: `أنهي مكوّن من دول <u>مش</u> بيدخل في «${rn(r)}»؟`, c: wrong, o: shuf([wrong, ...shuf(mine).slice(0, 3)]), tag: rn(r) + ' (مكونات)', html: 1 }; }
  ];
  const out = [], seen = new Set(); let tries = 0;
  while (out.length < n && tries++ < 300) { const q = gens[tries % gens.length](); if (q && !seen.has(q.q)) { seen.add(q.q); out.push(q); } }
  return out;
}
async function quizStart() {
  if (!REC.list.length) { await loadRecipes(true); }
  if (!REC.list.length) return toast('افتح الأبلكيشن وانت على النت مرة عشان الريسبيهات تتحمل');
  const Q = makeQuiz(10); if (!Q.length) return toast('مش قادر أعمل أسئلة دلوقتي');
  const st = { i: 0, score: 0, wrong: [] };
  const hist = jget('bn_quiz_hist') || [];
  const step = () => {
    if (st.i >= Q.length) {
      const pct = Math.round(st.score / Q.length * 100);
      hist.push({ at: nowStr(), score: st.score, total: Q.length }); jset('bn_quiz_hist', hist.slice(-20));
      try { doOp('quiz', { score: st.score, total: Q.length, wrong: st.wrong }, 'النتيجة اتسجلت ✔'); } catch (e) {}
      modal(`<div class="hd"><h3>🎓 النتيجة</h3><button class="x" aria-label="إغلاق">×</button></div>
        <div class="score ${pct >= 80 ? 'k' : pct >= 50 ? 'o' : 'r'}">${st.score} / ${Q.length}<small>${pct}%</small></div>
        <p class="m" style="text-align:center">${pct >= 80 ? 'ممتاز يا شيف 👏' : pct >= 50 ? 'كويس، راجع الريسبيهات اللي غلطت فيها' : 'محتاج تراجع الريسبيهات تاني'}</p>
        ${st.wrong.length ? `<h4 class="rh">راجع دول</h4><p class="m">${st.wrong.map(esc).join('<br>')}</p>` : ''}
        <button class="btn w" id="again">اختبار جديد</button>`);
      $('#again').onclick = quizStart; return;
    }
    const q = Q[st.i];
    modal(`<div class="hd"><h3>🎓 سؤال ${st.i + 1} من ${Q.length}</h3><button class="x" aria-label="إغلاق">×</button></div>
      <div class="qbar"><span style="width:${st.i / Q.length * 100}%"></span></div>
      <p class="qq">${q.html ? q.q.replace(/«([^»]*)»/g, (m, x) => '«' + esc(x) + '»') : esc(q.q)}</p>
      <div class="qo">${q.o.map((o, k) => `<button class="qa" data-k="${k}" ${q.ltr ? 'dir="ltr"' : ''}>${esc(o)}</button>`).join('')}</div><div id="qn"></div>`);
    $('#sheet').querySelectorAll('.qa').forEach(b => b.onclick = () => {
      const ok = q.o[+b.dataset.k] === q.c; if (ok) st.score++; else st.wrong.push(q.tag);
      $('#sheet').querySelectorAll('.qa').forEach(x => { x.disabled = true; if (q.o[+x.dataset.k] === q.c) x.classList.add('k'); });
      if (!ok) b.classList.add('r');
      $('#qn').innerHTML = `<div class="msg ${ok ? 'k' : 'e'}">${ok ? 'صح ✔' : 'غلط — الإجابة الصح متعلّمة بالأخضر'}</div><button class="btn w" id="nx">${st.i + 1 < Q.length ? 'السؤال اللي بعده' : 'النتيجة'}</button>`;
      $('#nx').onclick = () => { st.i++; step(); };
    });
  };
  step();
}

/* ===================== الأدمن: الاستلام والصور والتدريب ===================== */
function recvTab() {
  const X = AB(), rs = (A.d.recv || []).filter(r => r.branch === A.br);
  const g = {}; rs.forEach(r => { (g[r.rcpt] = g[r.rcpt] || []).push(r); });
  const keys = Object.keys(g).sort((a, b) => g[a][0].at < g[b][0].at ? 1 : -1);
  $('#tab').innerHTML = keys.length ? keys.map(k => { const L = g[k], h = L[0], rej = L.filter(l => l.result === 'مرفوض').length, bb = L.filter(l => l.brandOk === 'لا').length, edc = L.filter(l => l.edited === 'نعم').length, ph = String(h.photos || '').split('|').map(x => x.trim()).filter(Boolean);
    return `<div class="card rcv"><div class="top"><b>${esc(h.supplier)}</b>${rej ? `<span class="pill r">${rej} مرفوض</span>` : ''}${bb ? `<span class="pill o">${bb} براند مختلف</span>` : ''}${edc ? `<span class="pill w">🤖 ${edc} تعديل على القراءة</span>` : ''}${!rej && !bb ? '<span class="pill k">سليم</span>' : ''}</div>
      <div class="s">${dmy(h.date)} · ${esc(h12(h.at.slice(11)))} · ${esc(h.by)}${h.invoice ? ' · فاتورة ' + esc(h.invoice) : ''}</div>
      <table class="rt">${L.map(l => `<tr class="${l.result === 'مرفوض' ? 'bad' : ''}"><td>${esc(l.itemName)}${l.note ? `<br><small>${esc(l.note)}</small>` : ''}${l.edited === 'نعم' ? `<br><small class="tro">🤖 الفاتورة: ${esc(l.ocr)}${l.result === 'شاله الشيف' ? ' · الشيف شاله' : ' · الشيف عدّل'}</small>` : ''}</td>${qtyTd('recv', l.id, l.qty, l.unit, true)}<td>${l.temp !== '' ? `<bdi dir="ltr" class="${l.tempOk === 'لا' ? 'tr' : ''}">${esc(l.temp)}°</bdi>` : ''}</td><td>${l.expiry ? dmy(l.expiry) : ''}${l.brandOk === 'لا' ? `<br><small class="tr">${esc(l.brand || 'من غير براند')}</small>` : ''}</td></tr>`).join('')}</table>
      ${ph.length ? `<div class="row">${ph.map((f, i) => `<button class="mini" data-img="${esc(f)}">${/_g\.jpg$/.test(f) ? '📦 بضاعة' : '🧾 فاتورة'} ${i + 1}</button>`).join('')}</div>` : ''}</div>`; }).join('') : '<div class="list"><div class="empty">مفيش استلام في آخر 30 يوم</div></div>';
  $('#tab').querySelectorAll('[data-img]').forEach(b => b.onclick = () => showImg(b.dataset.img, 'صورة الاستلام'));
  bindQty($('#tab'), { atoken: A.tok }, adminLoad);
}
function photosTab() {
  const X = AB(), all = (A.d.photos || []).filter(p => p.branch === A.br), t = A.d.today;
  const days = [...new Set([t].concat(all.map(p => p.date)))].sort().reverse().slice(0, 8); A.pd = A.pd && days.includes(A.pd) ? A.pd : t;
  const day = all.filter(p => p.date === A.pd), units = SECTIONS.concat(X.units.map(u => ({ id: u.id, name: u.name })));
  const lateS = A.pd < t || A.d.nowHM >= (A.d.settings.photo_by || '12:00'), lateF = A.pd < t || A.d.nowHM > FWIN(A.d.settings).to;
  $('#tab').innerHTML = warnsHTML() + `<div class="brs">${days.map(d => `<button data-pd="${d}" class="${d === A.pd ? 'on' : ''}">${d === t ? 'النهارده' : dmy(d)}</button>`).join('')}</div>
    <div class="grid">${units.map(u => { const ps = day.filter(p => p.unit === u.id);
      return `<div class="gcell ${ps.length ? '' : (/^sec_/.test(u.id) ? lateS : lateF) ? 'miss' : ''}"><b>${esc(u.name)}</b>${ps.length ? ps.map(p => `<button class="gimg" data-img="${esc(p.file)}" data-t="${esc(u.name + ' · ' + p.by + ' · ' + h12(p.at.slice(11)))}"><img data-f="${esc(p.file)}" alt=""><small>${esc(p.by)} · ${esc(h12(p.at.slice(11)))}</small></button>`).join('') : `<div class="empty">${(/^sec_/.test(u.id) ? lateS : lateF) ? '⚠ ماتصوّرتش' : 'لسه'}</div>`}</div>`; }).join('')}</div>`;
  $('#tab').querySelectorAll('[data-pd]').forEach(b => b.onclick = () => { A.pd = b.dataset.pd; photosTab(); });
  $('#tab').querySelectorAll('[data-img]').forEach(b => b.onclick = () => showImg(b.dataset.img, b.dataset.t));
  lazyImgs($('#tab'));
}
function quizTab() {
  const qs = (A.d.quiz || []).filter(q => q.branch === A.br), by = {};
  qs.forEach(q => { (by[q.name] = by[q.name] || []).push(q); });
  const rows = Object.keys(by).map(n => { const L = by[n], p = L.map(x => Number(x.pct)); return { n, cnt: L.length, last: L[L.length - 1], avg: Math.round(p.reduce((a, b) => a + b, 0) / p.length), best: Math.max(...p) }; }).sort((a, b) => b.avg - a.avg);
  const miss = {}; qs.forEach(q => String(q.wrong || '').split('|').map(x => x.trim()).filter(Boolean).forEach(w => miss[w] = (miss[w] || 0) + 1));
  const top = Object.keys(miss).sort((a, b) => miss[b] - miss[a]).slice(0, 10);
  const ws = A.d.weekStart || '', act = (A.d.users || []).filter(u => u.status === 'active' && (u.branch || 'd5') === A.br);
  const wk = act.map(u => { const L = qs.filter(q => q.user === u.username && String(q.at).slice(0, 10) >= ws); const b = L.length ? L.reduce((x, q) => Number(q.pct) > Number(x.pct) ? q : x) : null; return { n: u.name, b }; });
  const wkHTML = `<h2>اختبار الأسبوع <small style="font-weight:400;color:var(--mut)">من ${dmy(ws)} · آخر ميعاد الخميس</small></h2><div class="list">${wk.map(w => `<div class="li"><b class="grow">${esc(w.n)}</b>${w.b ? `<span class="pill ${w.b.pct >= 80 ? 'k' : w.b.pct >= 50 ? 'o' : 'r'}">✔ ${esc(w.b.score)}/${esc(w.b.total)} · ${esc(w.b.pct)}%</span>` : '<span class="pill r">لسه ماعملوش</span>'}</div>`).join('') || '<div class="empty">مفيش شيفات متفعلين</div>'}</div>`;
  $('#tab').innerHTML = wkHTML + `<h2>درجات الشيفات</h2>${rows.length ? `<div class="scroll"><table><tr><th>الشيف</th><th>اختبارات</th><th>آخر درجة</th><th>المتوسط</th><th>أعلى</th></tr>${rows.map(r => `<tr><td>${esc(r.n)}</td><td>${r.cnt}</td><td>${esc(r.last.score)}/${esc(r.last.total)}<br><small>${dmy(r.last.at.slice(0, 10))}</small></td><td><span class="pill ${r.avg >= 80 ? 'k' : r.avg >= 50 ? 'o' : 'r'}">${r.avg}%</span></td><td>${r.best}%</td></tr>`).join('')}</table></div>` : '<div class="list"><div class="empty">لسه محدش عمل اختبار</div></div>'}
    ${top.length ? `<h2>أكتر حاجات الشيفات بيغلطوا فيها</h2><div class="list">${top.map(w => `<div class="li"><b class="grow">${esc(w)}</b><span class="pill r">${miss[w]} مرة</span></div>`).join('')}</div>` : ''}`;
}
function adminAlerts() {
  const X = AB(), d = A.d, t = d.today, pb = d.settings.photo_by || '12:00', out = [];
  if (d.nowHM >= pb) { const ph = (d.photos || []).filter(p => p.branch === A.br && p.date === t); const miss = SECTIONS.filter(u => !ph.some(p => p.unit === u.id)); if (miss.length) out.push(['photos', `📷 صور الأقسام النهارده ناقصة: ${miss.map(u => u.name).join('، ')}`]); }
  { const y = addD(t, -1), ph = (d.photos || []).filter(p => p.branch === A.br && p.date === y); const miss = X.units.filter(u => !ph.some(p => p.unit === u.id)); if (miss.length && (d.photos || []).some(p => p.date <= y)) out.push(['photos', `📷 تلاجات ماتصوّرتش امبارح بالليل: ${miss.map(u => u.name).join('، ')}`]); }
  { const wt = (d.warns || []).filter(w => w.branch === A.br && w.date === t); if (wt.length) out.push(['photos', `⚠ ${wt.length} إنذار صور النهارده: ${[...new Set(wt.map(w => w.name))].join('، ')}`]); }
  const po = new Set((d.orders || []).filter(o => o.branch === A.br && o.status === 'مستني موافقة').map(o => o.id)).size; if (po) out.push(['ord', `🥬 ${po} طلبية خضار مستنية موافقتك`]);
  const rj = (d.recv || []).filter(r => r.branch === A.br && r.date === t && (r.result === 'مرفوض' || r.brandOk === 'لا'));
  if (rj.length) out.push(['recv', `📦 استلام النهارده فيه ${rj.length} صنف مرفوض أو براند مش معتمد`]);
  const pm = (d.sched || []).filter(r => r.branch === A.br && r.off === 'نقل' && r.move === 'مستني موافقة').length; if (pm) out.push(['sched', `🔁 ${pm} يوم نقل شيفات مستني موافقتك`]);
  const dn = dryNearA(); if (dn.length) out.push(['dry', `🥫 ${dn.length} صنف معلبات/دراي قرب ينتهي أو انتهى`]);
  return out;
}

function slotOptions(d, sel, exclude) {
  return d.units.map(u => `<optgroup label="${esc(u.name)}">${d.slots.filter(s => s.unit === u.id && s.id !== exclude).map(s => `<option value="${esc(s.id)}" ${s.id === sel ? 'selected' : ''}>${esc((s.side ? s.side + ' · ' : '') + 'رف ' + s.shelf + ' · ' + s.label)}</option>`).join('')}</optgroup>`).join('');
}

function addForm(sl, keep) {
  const d = S.d, u = d.units.find(x => x.id === sl.unit), want = u.kind === 'freezer' ? 'فريزر' : 'تلاجة';
  const opts = [...new Set(sl.label.split(/\s+\+\s+/).filter(x => x !== EMPTY).concat(d.life.map(l => l.n)))];
  keep = keep || {};
  modal(`<div class="hd"><h3>دخول صنف<br><small style="font-weight:400;color:var(--mut)">${esc(sl.full)}</small></h3><button class="x" aria-label="إغلاق">×</button></div>
    <label for="ai">الصنف</label><input id="ai" list="al" autocomplete="off" placeholder="اختار أو اكتب الصنف" value="${esc(keep.item || '')}"><datalist id="al">${opts.map(o => `<option value="${esc(o)}">`).join('')}</datalist>
    <div class="row"><div><label for="aq">الكمية</label><input id="aq" inputmode="decimal" dir="ltr" value="${esc(keep.qty || '')}"></div>
      <div><label for="au">القياس</label><select id="au">${d.uoms.map(x => `<option ${x === keep.uom ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div></div>
    <label for="ap">تاريخ التحضير / الاستلام</label><input id="ap" type="date" value="${esc(keep.prep || d.today)}" max="${d.today}">
    <div id="ew"><label for="ae">تاريخ الانتهاء</label><input id="ae" type="date" value="${esc(keep.exp || '')}"><div class="hint">من على العبوة أو ستاندرد المطبخ.</div></div>
    <div class="hint k" id="ah" hidden></div>
    <label for="an">ملاحظات (اختياري)</label><input id="an" value="${esc(keep.note || '')}">
    <div id="mp"></div><div id="am" hidden></div><div style="height:16px"></div><button class="btn w" id="go">تسجيل الدخول</button>`);
  const upd = () => {
    const l = d.life.find(x => x.n === $('#ai').value.trim() && x.s === want), p = $('#ap').value;
    $('#ew').hidden = !!l; $('#ah').hidden = !l;
    if (l && p) { const t = new Date(p + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + l.d); $('#ah').textContent = `الصلاحية من شيت الصلاحية: ${l.d} يوم ← تنتهي ${t.toISOString().slice(0, 10)}`; }
  };
  ['input', 'change'].forEach(ev => { $('#ai').addEventListener(ev, upd); $('#ap').addEventListener(ev, upd); });
  upd();
  const vals = () => ({ unit: sl.unit, slot: sl.id, item: $('#ai').value, qty: $('#aq').value, uom: $('#au').value, prep: $('#ap').value, exp: $('#ae').value, note: $('#an').value });
  const send = async (btn, force) => {
    const p = vals();
    try {
      const hs0 = homeOf(d.slots, p.item, sl.id);
      if (hs0.length && !force) throw 'MISPLACED|' + hs0.map(s => s.full).join('|');
      p.id = 'B' + rid(); doOp('addBatch', p, 'اتسجل ✔');
    }
    catch (m) {
      if (/^MISPLACED\|/.test(m)) {
        const homes = m.split('|').slice(1), hs = d.slots.filter(s => homes.indexOf(s.full) >= 0);
        $('#mp').innerHTML = `<div class="warn"><b>الصنف ده مكانه مش هنا.</b><br>مكانه الصح: ${homes.map(esc).join(' أو ')}
          <div class="acts" style="margin-top:10px">${hs.length ? `<button class="btn" id="gohome">حطه في مكانه الصح</button>` : ''}<button class="btn o" id="force">حطه هنا برضه</button></div>
          <div class="hint">لو حطيته هنا هيتسجل باسمك إنه في غير مكانه.</div></div>`;
        if ($('#gohome')) $('#gohome').onclick = () => { const k = vals(); addForm(hs[0], k); };
        $('#force').onclick = e => send(e.currentTarget, true);
        busy(btn, false); return;
      }
      errBox('am', m); busy(btn, false);
    }
  };
  $('#go').onclick = e => send(e.currentTarget, false);
}

function outForm(b, type) {
  modal(`<div class="hd"><h3>${type === 'هالك' ? 'تسجيل هالك (Waste)' : 'سحب من التلاجة'}<br><small style="font-weight:400;color:var(--mut)">${esc(b.item)} · الموجود ${esc(b.qty)} ${esc(b.uom)}</small></h3><button class="x" aria-label="إغلاق">×</button></div>
    <label for="oq">الكمية (${esc(b.uom)})</label><input id="oq" inputmode="decimal" dir="ltr">
    <button class="btn o w" id="all" style="margin-top:8px">الكمية كلها (${esc(b.qty)})</button>
    <label for="on">${type === 'هالك' ? 'سبب الهالك (إجباري)' : 'ملاحظات (اختياري)'}</label><input id="on">
    <div id="am" hidden></div><div style="height:16px"></div><button class="btn w ${type === 'هالك' ? 'r' : ''}" id="go">تأكيد</button>`);
  $('#all').onclick = () => $('#oq').value = b.qty;
  $('#go').onclick = e => submit(e.currentTarget, 'takeOut', { batch: b.id, type, qty: $('#oq').value, note: $('#on').value }, 'اتسجل ✔');
}

function moveForm(b) {
  const d = S.d, h = homeOf(d.slots, b.item, b.slot);
  modal(`<div class="hd"><h3>نقل صنف<br><small style="font-weight:400;color:var(--mut)">${esc(b.item)} · ${esc(b.qty)} ${esc(b.uom)}</small></h3><button class="x" aria-label="إغلاق">×</button></div>
    <label for="ms">الخانة الجديدة</label><select id="ms">${slotOptions(d, h.length ? h[0].id : '', b.slot)}</select>
    ${h.length ? `<div class="hint k">اخترنالك مكانه الصح: ${esc(h[0].full)}</div>` : ''}
    <div id="am" hidden></div><div style="height:16px"></div><button class="btn w" id="go">نقل</button>`);
  $('#go').onclick = e => submit(e.currentTarget, 'relocate', { batch: b.id, slot: $('#ms').value }, 'اتنقل ✔');
}

function fixForm(b) {
  modal(`<div class="hd"><h3>تصحيح<br><small style="font-weight:400;color:var(--mut)">${esc(b.item)} · المسجل ${esc(b.qty)} ${esc(b.uom)} · ينتهي ${esc(b.exp)}</small></h3><button class="x" aria-label="إغلاق">×</button></div>
    <p class="hint">التصحيح مش بيمسح القديم. بيتسجل كحركة جديدة باسمك والسبب.</p>
    <label for="fq">الكمية الموجودة فعلاً</label><input id="fq" inputmode="decimal" dir="ltr" value="${esc(b.qty)}">
    <label for="fe">تاريخ الانتهاء الصح (لو غلط)</label><input id="fe" type="date" value="${esc(b.exp)}">
    <label for="fr">سبب التصحيح (إجباري)</label><input id="fr">
    <div id="am" hidden></div><div style="height:16px"></div><button class="btn w" id="go">حفظ التصحيح</button>`);
  $('#go').onclick = e => submit(e.currentTarget, 'correct', { batch: b.id, qty: $('#fq').value, exp: $('#fe').value, note: $('#fr').value }, 'اتسجل التصحيح ✔');
}

function tempForm(u) {
  const d = S.d, now = nowHM(), past = d.settings.checks.filter(c => c <= now);
  const def = past.length ? past[past.length - 1] : d.settings.checks[0];
  const fr = u.kind === 'freezer';
  modal(`<div class="hd"><h3>تسجيل الحرارة · ${esc(u.name)}</h3><button class="x" aria-label="إغلاق">×</button></div>
    <label for="tk">ميعاد القراءة</label><select id="tk">${d.settings.checks.map(c => `<option value="${esc(c)}" ${c === def ? 'selected' : ''}>${esc(h12(c))}</option>`).join('')}</select>
    <label for="tv">درجة الحرارة °م</label>
    <div class="row"><select id="ts" style="flex:0 0 76px" aria-label="الإشارة"><option value="-" ${fr ? 'selected' : ''}>−</option><option value="+" ${fr ? '' : 'selected'}>+</option></select><input id="tv" inputmode="decimal" dir="ltr"></div>
    <div class="hint">${fr ? `لازم تكون ${d.settings.freezer_max}°م أو أقل` : `لازم تكون من ${d.settings.fridge_min} لـ ${d.settings.fridge_max}°م`}</div>
    <label for="ta">الإجراء التصحيحي (إجباري لو برا الرينج أو تصحيح قراءة)</label><input id="ta">
    <div id="am" hidden></div><div style="height:16px"></div><button class="btn w" id="go">حفظ القراءة</button>`);
  $('#go').onclick = e => {
    const raw = $('#tv').value.replace('-', '').trim();
    submit(e.currentTarget, 'temp', { unit: u.id, check: $('#tk').value, value: raw === '' ? '' : ($('#ts').value === '-' ? '-' : '') + raw, action: $('#ta').value }, 'اتسجلت ✔');
  };
}

function submit(btn, action, p, done) {
  try { doOp(action, p, done); } catch (m) { errBox('am', m); }
}

/* ===================== الأوفلاين والمزامنة ===================== */
// كل عملية بتتسجل على الموبايل الأول وتتحط في طابور، وتتبعت للشيت أول ما يبقى فيه نت
const getQ = () => jget('bn_q') || [], setQ = q => jset('bn_q', q);
const lifeOf = (d, item, u) => d.life.find(x => x.n === item && x.s === (u.kind === 'freezer' ? 'فريزر' : 'تلاجة'));
const addD = (s, n) => { const t = new Date(s + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const num = v => Number(String(v == null ? '' : v).replace(',', '.'));

function checkOp(a, p, d) {
  if (a === 'recv') {
    if (String(p.supplier || '').trim().length < 2) throw 'اختار المورد';
    if (!(p.photos || []).some(x => x.kind === 'inv')) throw 'صوّر الفاتورة الأول';
    if (!(p.lines || []).length) throw 'ضيف صنف واحد على الأقل';
    return true;
  }
  if (a === 'photo') { if (!p.b64) throw 'مفيش صورة'; return true; }
  if (a === 'quiz') return true;
  if (a === 'order') { if (!(p.lines || []).some(l => num(l.qty) > 0)) throw 'اكتب كمية لصنف واحد على الأقل'; return true; }
  const b = p.batch && d.batches.find(x => x.id === p.batch);
  if (a === 'addBatch') {
    const u = d.units.find(x => x.id === p.unit);
    if (String(p.item || '').trim().length < 2) throw 'اكتب اسم الصنف';
    if (!(num(p.qty) > 0)) throw 'الكمية لازم تكون أكبر من صفر';
    if (!p.prep || p.prep > todayLocal()) throw 'تاريخ التحضير/الاستلام مش صح';
    if (!lifeOf(d, p.item.trim(), u) && (!p.exp || p.exp < p.prep)) throw 'اكتب تاريخ الانتهاء (من على العبوة أو ستاندرد المطبخ)';
  }
  if (a === 'takeOut') {
    if (!b) throw 'الصنف ده مش موجود';
    if (!(num(p.qty) > 0)) throw 'الكمية لازم تكون أكبر من صفر';
    if (num(p.qty) > num(b.qty) + 1e-9) throw 'الكمية أكبر من الموجود (' + b.qty + ' ' + b.uom + ')';
    if (p.type === 'هالك' && String(p.note || '').trim().length < 3) throw 'اكتب سبب الهالك';
  }
  if (a === 'correct') {
    if (!b) throw 'الصنف ده مش موجود';
    if (!(num(p.qty) >= 0) || String(p.qty).trim() === '') throw 'اكتب الكمية الصح الموجودة فعلاً';
    if (String(p.note || '').trim().length < 3) throw 'اكتب سبب التصحيح';
    if (num(p.qty) === num(b.qty) && (!p.exp || p.exp === b.exp)) throw 'مفيش حاجة اتغيرت';
  }
  if (a === 'relocate') { if (!b) throw 'الصنف ده مش موجود'; if (b.slot === p.slot) throw 'الصنف موجود في الخانة دي أصلاً'; }
  if (a === 'temp') {
    const u = d.units.find(x => x.id === p.unit), v = num(p.value), s = d.settings;
    if (String(p.value).trim() === '' || isNaN(v) || v < -40 || v > 40) throw 'اكتب درجة حرارة صحيحة';
    const ok = u.kind === 'freezer' ? v <= s.freezer_max : (v >= s.fridge_min && v <= s.fridge_max);
    const act = String(p.action || '').trim();
    if (!ok && act.length < 3) throw 'الحرارة برا الرينج — اكتب الإجراء التصحيحي اللي عملته';
    if (d.temps.some(t => t.date === todayLocal() && t.unit === u.id && t.check === p.check) && act.length < 3) throw 'القراءة دي متسجلة قبل كده. لو بتصححها اكتب السبب';
    return ok;
  }
}

function applyLocal(op, d) {
  const p = op.p, i = p.batch ? d.batches.findIndex(x => x.id === p.batch) : -1, b = i >= 0 ? Object.assign({}, d.batches[i]) : null;
  if (op.a === 'addBatch') {
    const u = d.units.find(x => x.id === p.unit), sl = d.slots.find(x => x.id === p.slot); if (!u || !sl) return;
    const l = lifeOf(d, p.item.trim(), u);
    d.batches.push({ id: p.id, unit: u.id, unitName: u.name, slot: sl.id, slotName: sl.full, item: p.item.trim(), cat: d.life.some(x => x.n === p.item.trim()) ? 'تصنيع' : u.cat, qty: String(num(p.qty)), uom: p.uom, prep: p.prep, exp: l ? addD(p.prep, l.d) : p.exp, status: 'active', by: d.me.name, at: op.at, pending: 1 });
  } else if (op.a === 'takeOut' && b) {
    b.qty = String(Math.round((num(b.qty) - num(p.qty)) * 1000) / 1000); b.pending = 1;
    if (num(b.qty) <= 0) d.batches.splice(i, 1); else d.batches[i] = b;
  } else if (op.a === 'correct' && b) {
    b.qty = String(num(p.qty)); if (p.exp) b.exp = p.exp; b.pending = 1;
    if (num(b.qty) <= 0) d.batches.splice(i, 1); else d.batches[i] = b;
  } else if (op.a === 'relocate' && b) {
    const sl = d.slots.find(x => x.id === p.slot); if (!sl) return;
    Object.assign(b, { slot: sl.id, unit: sl.unit, unitName: sl.unitName, slotName: sl.full, pending: 1 }); d.batches[i] = b;
  } else if (op.a === 'quiz') {
    (d.quizWeek = d.quizWeek || []).push({ at: op.at, score: p.score, total: p.total, pct: Math.round(p.score / p.total * 100) });
  } else if (op.a === 'order') {
    (p.lines || []).forEach(l => (d.orders = d.orders || []).push({ id: p.id, date: op.at.slice(0, 10), at: op.at, item: l.item, itemName: l.name, unit: l.unit, qty: String(l.qty), status: 'مستني موافقة', by: d.me.name, pending: 1 }));
  } else if (op.a === 'photo') {
    (d.photos = d.photos || []).push({ unit: p.unit, at: op.at, date: op.at.slice(0, 10), by: d.me.name, pending: 1 });
  } else if (op.a === 'temp') {
    const u = d.units.find(x => x.id === p.unit), v = num(p.value), s = d.settings; if (!u) return;
    const ok = u.kind === 'freezer' ? v <= s.freezer_max : (v >= s.fridge_min && v <= s.fridge_max);
    d.temps.push({ date: op.at.slice(0, 10), check: p.check, unit: u.id, unitName: u.name, value: String(v), ok: ok ? 'نعم' : 'لا', action: p.action || '', by: d.me.name, at: op.at, pending: 1 });
  }
}

function doOp(a, p, done) {
  const d = S.d, inRange = checkOp(a, p, d);
  const op = { cid: rid(), a, p, at: nowStr(), user: S.user };
  const q = getQ(); q.push(op); setQ(q);
  if (/^(recv|photo)$/.test(a)) { let ok = false; try { ok = localStorage.getItem('bn_q') === JSON.stringify(q); } catch (e) {} if (!ok) toast('⚠ ذاكرة الأوفلاين مليانة — متقفلش الأبلكيشن لحد ما الصورة تتبعت'); }
  applyLocal(op, d); saveState();
  closeM(); toast((a === 'temp' && inRange === false ? 'اتسجلت — الحرارة برا الرينج' : done) + (navigator.onLine ? '' : ' · هتتزامن لما النت يرجع'));
  render(); syncNow();
}

const saveState = () => { if (S.d) jset('bn_state', S.d); };
function render() {
  if (BOOT.mode !== 'app' || !S.d) return;
  S.d.today = todayLocal();
  if ($('#modal').classList.contains('on')) { netBadge(); return; }
  S.unit ? unitView() : homeView(S.note); netBadge();
}

function netBadge() {
  const el = $('#net'); if (!el) return;
  const q = getQ().filter(o => o.user === S.user).length, rej = (jget('bn_rej') || []).length;
  const on = navigator.onLine;
  el.hidden = BOOT.mode !== 'app' || !S.tok;
  el.className = 'net ' + (!on ? 'off' : q ? 'wait' : 'on');
  el.textContent = !on ? (q ? 'أوفلاين · ' + q + ' مستنية' : 'أوفلاين') : S.syncing ? 'بيزامن…' : q ? q + ' مستنية مزامنة' : 'متزامن ✓';
  const rb = $('#rejbar');
  if (rb) { rb.hidden = !rej; rb.innerHTML = rej ? `⚠ ${rej} عملية الشيت رفضها وقت المزامنة <button class="mini" id="rejv">عرض</button>` : ''; if (rej) $('#rejv').onclick = rejView; }
}

function rejView() {
  const r = jget('bn_rej') || [];
  modal(`<div class="hd"><h3>عمليات اترفضت وقت المزامنة</h3><button class="x" aria-label="إغلاق">×</button></div>
    <p class="hint">العمليات دي اتعملت وانت أوفلاين، والشيت رفضها (مثلاً الصنف كان اتسحب من شيف تاني). مااتسجلتش، فلو لسه محتاجها اعملها تاني.</p>
    ${r.map(o => `<div class="batch r"><div class="top"><b>${esc(({ addBatch: 'دخول', takeOut: o.p.type || 'سحب', relocate: 'نقل', correct: 'تصحيح', temp: 'حرارة', recv: 'استلام', photo: 'صورة', quiz: 'اختبار' })[o.a] || o.a)}</b><span class="q">${esc(o.p.item || o.p.value || o.p.supplier || '')}</span></div><div class="meta">${esc(h12(o.at))} · السبب: ${esc(o.err)}</div></div>`).join('')}
    <button class="btn w" id="rejok">تمام، فهمت</button>`);
  $('#rejok').onclick = () => { jset('bn_rej', []); closeM(); netBadge(); };
}

async function syncNow() {
  if (S.syncing || !S.tok || BOOT.mode !== 'app') return;
  S.syncing = true; netBadge();
  try {
    const mine = getQ().filter(o => o.user === S.user);
    let st;
    if (mine.length) {
      const r = await call('sync', { token: S.tok, ops: mine.map(o => ({ cid: o.cid, a: o.a, p: o.p, at: o.at })) });
      const done = new Set(r.results.map(x => x.cid));
      const rej = r.results.filter(x => !x.ok).map(x => Object.assign({}, mine.find(o => o.cid === x.cid), { err: x.err }));
      setQ(getQ().filter(o => !done.has(o.cid)));
      if (rej.length) jset('bn_rej', (jget('bn_rej') || []).concat(rej));
      const wr = rej.find(x => /إنذار/.test(x.err || '')); if (wr) setTimeout(() => modal(`<div class="hd"><h3>⚠ إنذار</h3><button class="x" aria-label="إغلاق">×</button></div><div class="warn" style="font-size:16px">${esc(wr.err)}</div><p class="hint">الإنذار اتسجل باسمك ووصل للشيف التنفيذي ومدير المطبخ. صوّر صورة جديدة دلوقتي من الكاميرا.</p><button class="btn w" onclick="closeM()">تمام</button>`), 300);
      st = r.state;
    } else st = await call('state', { token: S.tok });
    st.slots.forEach(s => s.items = s.items || boxItems(s.label));
    st.me.user = S.user;
    getQ().filter(o => o.user === S.user).forEach(o => applyLocal(o, st));
    S.d = st; saveState();
    $('#hs').textContent = S.d.me.branchName + ' · ' + S.d.me.name;
  } catch (m) {
    if (m !== OFFLINE && /سجّل دخول|انتهت الجلسة|موافقة/.test(m)) {
      S.tok = ''; store.set('bn_tok', ''); S.syncing = false;
      const n = getQ().filter(o => o.user === S.user).length;
      return authView('login', m + (n ? ' — عندك ' + n + ' عملية مستنية، هتتبعت أول ما تدخل' : ''));
    }
  }
  S.syncing = false; render(); loadRecipes(); loadItems();
}
addEventListener('online', () => { netBadge(); syncNow(); });
addEventListener('offline', netBadge);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });
setInterval(() => { if (navigator.onLine && getQ().length) syncNow(); }, 60000);

/* ===================== الأدمن ===================== */
const A = { tok: store.get('bn_atok'), d: null, tab: 'dash', br: store.get('bn_abr') || '', fc: '', ft: '', edit: null, editBr: '' };
const ST = { pending: 'مستني موافقة', active: 'شغال', renewal: 'مستني التجديد الشهري', rejected: 'مرفوض', disabled: 'موقوف' };

function adminLogin(msg, after) {
  $('#out').hidden = true; document.body.classList.add('glassbg');
  app.innerHTML = `<img class="glogo" src="logo.png" alt="Brown Nose"><h1>دخول الشيف التنفيذي</h1><p class="m">الداشبورد والموافقات والتقسيمة بباسوورد الأدمن بس.</p>
    <div class="card"><label for="xp">باسوورد الأدمن</label><input id="xp" type="password" autocomplete="current-password" dir="ltr"><div id="am" hidden></div><div style="height:16px"></div><button class="btn w" id="go">دخول</button></div>
    <button class="btn o w" id="tochef" style="margin-top:14px">← رجوع لشاشة الشيفات</button>`;
  $('#tochef').onclick = () => { location.href = './'; };
  if (msg) errBox('am', msg);
  $('#go').onclick = async e => {
    busy(e.currentTarget, true);
    try { const r = await call('adminLogin', { pass: $('#xp').value }); A.tok = r.atoken; store.set('bn_atok', r.atoken); (after || adminLoad)(); }
    catch (m) { errBox('am', m === OFFLINE ? 'مفيش نت دلوقتي.' : m); busy(e.currentTarget, false); }
  };
}

async function adminLoad() {
  if (!A.tok) return adminLogin();
  try {
    try { A.d = await call('admin', { atoken: A.tok }); jset('bn_admin', A.d); A.off = false; }
    catch (m) { if (m !== OFFLINE || !jget('bn_admin')) throw m; A.d = jget('bn_admin'); A.off = true; }
    A.d.slots.forEach(s => s.items = s.items || boxItems(s.label));
    if (!A.d.layout.some(b => b.id === A.br)) A.br = A.d.layout[0].id;
    $('#out').hidden = false; $('#hs').textContent = 'داشبورد · Executive Chef';
    adminView();
  } catch (m) { if (m === OFFLINE) { app.innerHTML = '<h1>مفيش نت</h1><p class="m">الداشبورد محتاج نت أول مرة.</p>'; return; } A.tok = ''; store.set('bn_atok', ''); adminLogin(m === 'ADMIN_LOGIN' ? '' : m); }
}

const AB = () => {
  const d = A.d, br = d.layout.find(b => b.id === A.br), slots = d.slots.filter(s => s.branch === A.br);
  return { br, units: br.units, slots, batches: d.batches.filter(b => b.branch === A.br), temps: d.temps.filter(t => t.branch === A.br),
    moves: d.moves.filter(m => m.branch === A.br), users: d.users.filter(u => u.branch === A.br) };
};

function adminView() {
  document.body.classList.remove('glassbg');
  const d = A.d, reqs = d.users.filter(u => u.request || u.status === 'pending' || u.status === 'renewal');
  const ordP = (d.orders || []).some(o => o.branch === A.br && o.status === 'مستني موافقة');
  const tabs = [['dash', 'الداشبورد', 'dash', 'c4', 0], ['ops', 'داشبورد العمليات', 'dash', 'c1', 0], ['map', 'التلاجات', 'fridge', 'c7', 0], ['req', 'الموافقات', 'ok', 'c2', reqs.length], ['users', 'الشيفات', 'users', 'c3', 0], ['recv', 'الاستلام', 'box', 'c1', 0], ['ord', 'الطلبيات', 'leaf', 'c2', ordP ? '⏳' : 0], ['wst', 'الويست', 'trash', 'c6', 0], ['sht', 'التجهيزات والتحويل', 'sheet', 'c8', 0], ['dry', 'المعلبات والدراي', 'can', 'c5', dryNearA().length], ['lc', 'Line Check', 'ok', 'c6', 0], ['inv', 'الجرد', 'clip', 'c1', (d.inv || []).some(x => x.branch === A.br && x.date === d.today) ? 0 : '!'], ['sched', 'الجدول الأسبوعي', 'cal', 'c3', 0], ['sec', 'محاولات التصوير', 'eye', 'c5', (d.seclog || []).filter(x => x.branch === A.br && String(x.at).slice(0, 10) === d.today).length], ['photos', 'الصور', 'cam', 'c8', 0], ['quiz', 'التدريب', 'cap', 'c4', 0], ['rec', 'الريسبيهات', 'book', 'c5', 0], ['lay', 'التقسيمة', 'grid', 'c7', 0], ['log', 'السجل', 'clock', 'c6', 0]];
  app.innerHTML = `<div class="brs">${d.layout.map(b => `<button data-b="${esc(b.id)}" class="${b.id === A.br ? 'on' : ''}">${esc(b.name)}</button>`).join('')}</div>
    ${A.off ? '<div class="warn">أوفلاين — دي آخر بيانات اتحملت. الموافقات والتقسيمة محتاجين نت.</div>' : ''}
    <h1>داشبورد التلاجات</h1><p class="m">${esc(AB().br.name)} · ${dmy(d.today)} · آخر تحديث ${esc(h12(d.nowHM))} <button class="back" id="rf" style="padding:0 8px;margin:0">تحديث ↻</button></p>
    <div class="srch"><input id="aq" type="search" placeholder="🔍 دوّر على صنف، ريسبي، شيف… أو اسأل أي سؤال" autocomplete="off" value="${esc(A.q || '')}"><button id="aqa" class="btn">✨ اسأل</button></div><div id="aqr"></div>
    ${adminAlerts().map(a => `<button class="alert" data-gt="${a[0]}">${esc(a[1])}</button>`).join('')}
    ${A.tab === 'dash' ? pushAdminCard() : ''}<div class="springboard adm">${tabs.map(([k, t, ic, c, b]) => `<button class="app ${A.tab === k ? 'on' : ''}" data-t="${k}"><span class="ai ${c}">${ico(ic)}${b ? `<b class="badge">${b}</b>` : ''}</span><span class="at">${esc(t)}</span></button>`).join('')}</div><div id="tab"></div>`;
  app.querySelectorAll('.brs button').forEach(b => b.onclick = () => { if (A.edit && !confirmLeave()) return; A.br = b.dataset.b; store.set('bn_abr', A.br); A.edit = null; A.fc = ''; adminView(); });
  app.querySelectorAll('.adm .app').forEach(b => b.onclick = () => { if (b.dataset.t === 'rec') return recipesList(); if (A.tab === 'lay' && b.dataset.t !== 'lay' && A.edit && !confirmLeave()) return; if (b.dataset.t === A.tab) return; const from = A.tab; A.tab = b.dataset.t; if (A.tab === 'dash') { if (hst() === 't') { HSKIP = 1; history.back(); } } else if (from === 'dash') hpush('t'); adminView(); });
  $('#rf').onclick = adminLoad; bindSearch();
  app.querySelectorAll('[data-gt]').forEach(b => b.onclick = () => { if (A.tab === 'dash') hpush('t'); A.tab = b.dataset.gt; adminView(); });
  if (A.tab !== 'dash') { const bb = document.createElement('button'); bb.className = 'back'; bb.id = 'tbk'; bb.textContent = '→ رجوع للداشبورد'; $('#tab').before(bb); bb.onclick = () => stepBack('t', () => { A.tab = 'dash'; adminView(); }); }
  if (A.tab === 'dash') pushAdminBind();
  ({ sec: secTab, recv: recvTab, wst: wasteTab, sht: sheetsTab, dry: dryTab, lc: lcTab, inv: invTab, sched: schedTab, ord: ordersTab, photos: photosTab, quiz: quizTab, dash: dashTab, ops: () => opsDash($('#tab'), { atoken: A.tok, branch: A.br }), map: mapTab, req: () => reqTab(reqs), users: usersTab, lay: layTab, log: logTab })[A.tab]();
  const OK = { wst: ['waste'], recv: ['recv'], sht: ['prep', 'trans'] }[A.tab]; if (OK) odooBox($('#tab'), OK, { atoken: A.tok }, A.br, A.d.today);
}
const confirmLeave = () => { if (!A.dirty) return true; toast('احفظ التقسيمة أو دوس «إلغاء التعديلات» الأول'); return false; };

function bdayBanner(d) {
  const L = (d.users || []).filter(u => u.status === 'active' && isBday(u.name, u.branch || 'd5', d.today, u.username));
  const seen = {}; const names = L.filter(u => { const k = (u.branch || 'd5') + nAr(u.name).split(' ').slice(0, 2).join(' '); if (seen[k]) return false; return seen[k] = 1; });
  return names.length ? `<div class="bdb">🎂 النهارده عيد ميلاد: <b>${names.map(u => esc(u.name.split(' ').slice(0, 2).join(' ')) + ' (' + esc((d.layout.find(b => b.id === (u.branch || 'd5')) || {}).name || u.branch) + ')').join('، ')}</b> — البرنامج هيقوله Happy Birthday أول ما يفتح 🎉</div>` : '';
}
function dashTab() {
  const X = AB(), d = A.d, t = d.today;
  const exp = X.batches.filter(b => status(b, t) === 'r').sort((a, b) => a.exp < b.exp ? -1 : 1);
  const soon = X.batches.filter(b => status(b, t) === 'o').sort((a, b) => a.exp < b.exp ? -1 : 1);
  const wrong = X.batches.filter(b => homeOf(X.slots, b.item, b.slot).length);
  const orph = X.batches.filter(b => !X.slots.some(s => s.id === b.slot));
  const tt = X.temps.filter(x => x.date === t);
  const missing = []; X.units.forEach(u => d.settings.checks.forEach(c => { if (c <= d.nowHM && !tt.some(x => x.unit === u.id && x.check === c)) missing.push(u.name + ' · ' + h12(c)); }));
  const outR = X.temps.filter(x => x.ok === 'لا');
  const place = b => { const s = X.slots.find(x => x.id === b.slot); return s ? s.full : b.slotName + ' (اتشالت)'; };
  const bl = (arr, empty, extra) => arr.length ? `<div class="list">${arr.map(b => `<button class="li kli" data-bid="${esc(b.id)}"><b class="grow">${esc(b.item)}</b><span>${esc(b.qty)} ${esc(b.uom)}</span>${extra ? extra(b) : `<span class="pill ${status(b, t)}">${leftTxt(b, t)}</span>`}<div class="s">${esc(place(b))} · سجّله ${esc(b.by)}</div></button>`).join('')}</div>` : `<div class="list"><div class="empty">${empty}</div></div>`;
  const ph = (d.photos || []).filter(p => p.branch === A.br && p.date === t), noPh = d.nowHM >= (d.settings.photo_by || '12:00') ? SECTIONS.filter(u => !ph.some(p => p.unit === u.id)) : [];
  const rcv = (d.recv || []).filter(r => r.branch === A.br && r.date === t), rcvBad = rcv.filter(r => r.result === 'مرفوض' || r.brandOk === 'لا');
  const outT = tt.filter(x => x.ok === 'لا');
  const bRow = b => ({ t: b.item, v: b.qty + ' ' + b.uom, s: place(b) + ' · ' + b.by, pill: homeOf(X.slots, b.item, b.slot).length ? ['w', 'غير مكانه'] : [status(b, t), leftTxt(b, t)], b });
  K = {
    all: ['كل الأصناف المتخزنة', X.batches.slice().sort((a, b) => a.exp < b.exp ? -1 : 1).map(bRow)],
    exp: ['منتهي — لازم يطلع هالك', exp.map(bRow)],
    soon: ['بينتهي النهارده أو بكره', soon.map(bRow)],
    wrong: ['أصناف في غير مكانها', wrong.map(b => Object.assign(bRow(b), { s: 'دلوقتي: ' + place(b) + ' · مكانه: ' + homeOf(X.slots, b.item, b.slot)[0].full }))],
    miss: ['قراءات حرارة ناقصة النهارده', missing.map(m => ({ t: m, pill: ['r', 'ناقصة'] }))],
    out: ['قراءات برا الرينج النهارده', outT.map(x => ({ t: x.unitName + ' · ' + h12(x.check), v: x.value + '°', s: x.by + ' · ' + x.action, pill: ['r', 'برا الرينج'] }))],
    ph: ['أقسام وتلاجات ماتصوّرتش النهارده', noPh.map(u => ({ t: u.name, pill: ['r', 'ماتصوّرتش'], tab: 'photos' }))],
    rcv: ['استلام النهارده فيه مشكلة', rcvBad.map(r => ({ t: r.itemName, v: r.qty + ' ' + r.unit, s: r.supplier + ' · ' + r.by + (r.note ? ' · ' + r.note : ''), pill: r.result === 'مرفوض' ? ['r', 'مرفوض'] : ['o', 'براند: ' + (r.brand || '—')], tab: 'recv' }))]
  };
  const kp = (k, n, txt, cls) => `<button class="kpi ${n ? cls : ''}" data-k="${k}"><b>${n}</b><span>${txt}</span></button>`;
  const bkDays = d.lastBackup ? Math.floor((new Date(t) - new Date(String(d.lastBackup).slice(0, 10))) / 864e5) : null;
  $('#tab').innerHTML = bdayBanner(d) + `<div class="warn" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:${bkDays == null || bkDays >= 7 ? '#fdf2e6' : '#eef3ea'};color:${bkDays == null || bkDays >= 7 ? '#7a4510' : 'var(--g)'}"><span class="grow">💾 ${bkDays == null ? 'لسه مانزلتش باك أب على اللاب' : 'آخر باك أب ' + (bkDays === 0 ? 'النهارده' : 'من ' + bkDays + ' يوم')}${bkDays != null && bkDays >= 7 ? ' — نزّل واحد جديد' : ''}</span><button class="mini" id="bkgo">⬇ نزّل باك أب</button></div><div class="kpis">
      ${kp('all', X.batches.length, 'صنف متخزن', '')}
      ${kp('exp', exp.length, 'صنف منتهي جوه التلاجات', 'r')}
      ${kp('soon', soon.length, 'بينتهي النهارده/بكره', 'o')}
      ${kp('wrong', wrong.length, 'صنف في غير مكانه', 'w')}
      ${kp('miss', missing.length, 'قراءة حرارة ناقصة النهارده', 'r')}
      ${kp('out', outT.length, 'قراءة برا الرينج النهارده', 'r')}
      ${kp('ph', noPh.length, 'قسم/تلاجة ماتصوّرتش', 'r')}
      ${kp('rcv', rcvBad.length, 'صنف استلام فيه مشكلة', 'o')}</div>
    <h2>منتهي — لازم يطلع هالك</h2>${bl(exp, 'مفيش أصناف منتهية ✔')}
    <h2>بينتهي النهارده أو بكره — يستخدم الأول</h2>${bl(soon, 'مفيش ✔')}
    <h2>في غير مكانه</h2>${bl(wrong, 'كل الأصناف في أماكنها ✔', b => `<span class="pill w">مكانه: ${esc(homeOf(X.slots, b.item, b.slot)[0].full)}</span>`)}
    ${orph.length ? `<h2>أصناف من غير مكان (خانتها اتشالت)</h2>${bl(orph, '', b => '<span class="pill w">محتاج يتنقل</span>')}` : ''}
    <h2>حرارة النهارده</h2><div class="scroll"><table><tr><th>الوحدة</th>${d.settings.checks.map(c => `<th>${esc(h12(c))}</th>`).join('')}</tr>
      ${X.units.map(u => `<tr><td>${esc(u.name)}</td>${d.settings.checks.map(c => { const rs = tt.filter(x => x.unit === u.id && x.check === c), x = rs[rs.length - 1];
        return x ? `<td class="${x.ok === 'نعم' ? 'k' : 'r'}">${tv(x.value)}<br><small>${esc(x.by)}</small></td>` : `<td class="${c <= d.nowHM ? 'r' : 'm'}">${c <= d.nowHM ? 'ناقصة' : '—'}</td>`; }).join('')}</tr>`).join('')}</table></div>
    ${outR.length ? `<h2>قراءات برا الرينج (7 أيام)</h2><div class="list">${outR.slice().reverse().map(x => `<div class="li"><b class="grow">${esc(x.unitName)} · ${tv(x.value)}م</b><span>${dmy(x.date)} ${esc(h12(x.check))}</span><div class="s">${esc(x.by)} · الإجراء: ${esc(x.action)}</div></div>`).join('')}</div>` : ''}`;
  $('#tab').querySelectorAll('[data-k]').forEach(b => b.onclick = () => kpiList(b.dataset.k));
  $('#tab').querySelectorAll('[data-bid]').forEach(el => el.onclick = () => { const b = X.batches.find(x => x.id === el.dataset.bid); if (b) batchInfo(b, closeM); });
}
let K = {};
function kpiList(k) {
  const [title, rows] = K[k] || ['', []];
  modal(`<div class="hd"><h3>${esc(title)} (${rows.length})</h3><button class="x" aria-label="إغلاق">×</button></div>
    ${rows.length > 6 ? '<input id="kq" placeholder="دوّر…" autocomplete="off" style="margin-bottom:10px">' : ''}
    <div class="list" id="kl">${rows.length ? rows.map((r, i) => `<button class="li kli" data-i="${i}"><b class="grow">${esc(r.t)}</b>${r.v ? `<span><bdi dir="ltr">${esc(r.v)}</bdi></span>` : ''}${r.pill ? `<span class="pill ${r.pill[0]}">${esc(r.pill[1])}</span>` : ''}${r.s ? `<div class="s">${esc(r.s)}</div>` : ''}</button>`).join('') : '<div class="empty">مفيش حاجة هنا ✔</div>'}</div>`);
  if ($('#kq')) $('#kq').addEventListener('input', e => { const n = norm(e.target.value); $('#kl').querySelectorAll('.kli').forEach(el => el.hidden = n && !norm(el.textContent).includes(n)); });
  $('#kl').querySelectorAll('.kli').forEach(el => el.onclick = () => { const r = rows[+el.dataset.i]; if (r.b) batchInfo(r.b, () => kpiList(k)); else if (r.tab) { closeM(); A.tab = r.tab; adminView(); } else { closeM(); A.tab = 'dash'; } });
}
/* ===== البحث + المساعد (للشيف التنفيذي بس) ===== */
function searchAll(q) {
  const d = A.d, n = norm(q).toLowerCase(), has = s => norm(s).toLowerCase().includes(n), out = [], bnm = id => ((d.layout || []).find(b => b.id === id) || {}).name || id;
  (d.batches || []).filter(b => has(b.item)).slice(0, 12).forEach(b => out.push({ g: '📦 في التلاجات', t: b.item, s: `${b.qty} ${b.uom} · ${b.unitName || ''} · ${bnm(b.branch)} · ينتهي ${dmy(b.exp)}`, go: () => { A.br = b.branch; store.set('bn_abr', A.br); batchInfo(b, closeM); } }));
  (REC.list || []).filter(r => has(r.name) || (r.items || []).some(has)).slice(0, 8).forEach(r => out.push({ g: '📖 الوصفات', t: r.name, s: (r.items || []).slice(0, 4).join('، '), go: () => recipeView(r.id) }));
  (d.users || []).filter(u => has(u.name) || has(u.username)).slice(0, 6).forEach(u => out.push({ g: '👨‍🍳 الشيفات', t: u.name, s: `${u.username} · ${bnm(u.branch || 'd5')} · ${u.status === 'active' ? 'شغال' : u.status}`, go: () => { A.br = u.branch || A.br; A.tab = 'users'; hpush('t'); adminView(); } }));
  const last = (L, k) => { const m = {}; L.forEach(x => { if (has(x[k])) m[norm(x[k])] = x; }); return Object.values(m); };
  last(d.waste || [], 'itemName').slice(0, 5).forEach(x => out.push({ g: '🗑 الويست (آخر 30 يوم)', t: x.itemName, s: `آخر مرة ${dmy(String(x.date || x.at).slice(0, 10))} · ${x.qty} ${x.unit} · ${x.reason || ''}`, go: () => { A.br = x.branch; A.tab = 'wst'; hpush('t'); adminView(); } }));
  last(d.recv || [], 'itemName').slice(0, 5).forEach(x => out.push({ g: '🚚 الاستلام (آخر 30 يوم)', t: x.itemName, s: `آخر استلام ${dmy(x.date)} · ${x.qty} ${x.unit} · ${x.supplier || ''}`, go: () => { A.br = x.branch; A.tab = 'recv'; hpush('t'); adminView(); } }));
  last(d.orders || [], 'itemName').slice(0, 5).forEach(x => out.push({ g: '🥬 طلبيات الخضار', t: x.itemName, s: `${dmy(x.date)} · ${x.qty} ${x.unit} · ${x.status}`, go: () => { A.br = x.branch; A.tab = 'ord'; hpush('t'); adminView(); } }));
  (d.dry || []).filter(x => x.status === 'active' && has(x.item)).slice(0, 5).forEach(x => out.push({ g: '🥫 المعلبات والدراي', t: x.item, s: `${x.qty || ''} ${x.unit || ''} · ينتهي ${dmy(x.exp)}`, go: () => { A.br = x.branch; A.tab = 'dry'; hpush('t'); adminView(); } }));
  return out;
}
function bindSearch() {
  const inp = $('#aq'), box = $('#aqr'); if (!inp) return; loadRecipes();
  const draw = () => { const q = inp.value.trim(); A.q = q; if (q.length < 2) { box.innerHTML = ''; return; }
    const R = searchAll(q); let g = '';
    box.innerHTML = `<div class="list sres">${R.map((r, i) => (r.g !== g ? `<div class="rgh">${esc(g = r.g)}</div>` : '') + `<button class="li" data-sr="${i}"><span class="grow" style="text-align:start"><b>${esc(r.t)}</b><small>${esc(r.s)}</small></span></button>`).join('') || '<div class="empty">مفيش نتايج — دوس «✨ اسأل» والمساعد يدوّرلك</div>'}</div>`;
    box.querySelectorAll('[data-sr]').forEach(b => b.onclick = () => { const r = R[+b.dataset.sr]; inp.value = ''; A.q = ''; box.innerHTML = ''; r.go(); }); };
  inp.oninput = draw; draw();
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); askOpen(inp.value.trim()); } };
  $('#aqa').onclick = () => askOpen(inp.value.trim());
}
A.chat = A.chat || [];
function askOpen(q) {
  modal(`<div class="hd"><h3>✨ المساعد</h3><button class="x" aria-label="إغلاق">×</button></div>
    <p class="hint">اسأل عن أي حاجة في البرنامج: المخزون، الويست، الاستلام، الطلبيات، الحرارة، الجدول، الشيفات، الامتحانات… والإجابة من بيانات البرنامج بس.</p>
    <div id="chl" class="chl"></div>
    <div class="row chin"><textarea id="chq" rows="2" placeholder="مثلًا: كام كيلو طماطم اتهلك الشهر ده؟"></textarea><button class="btn" id="chs">إرسال</button></div>
    ${A.chat.length ? '<button class="mini" id="chc" style="margin-top:6px">🗑 محادثة جديدة</button>' : ''}`);
  const drawC = () => { $('#chl').innerHTML = A.chat.map(m => `<div class="msg ${m.r}">${esc(m.t).replace(/\n/g, '<br>')}</div>`).join('') || '<div class="empty">ابدأ بسؤال 👇</div>'; $('#chl').scrollTop = 1e6; };
  const send = async q => { q = String(q || '').trim(); if (!q || A.chatBusy) return; if (!navigator.onLine) return toast('المساعد محتاج نت');
    const hist = A.chat.slice(-6); A.chat.push({ r: 'u', t: q }); A.chatBusy = 1; drawC(); $('#chq').value = '';
    $('#chl').insertAdjacentHTML('beforeend', '<div class="msg a wait" id="chw">بيدوّر في البيانات…</div>'); $('#chl').scrollTop = 1e6;
    try { const r = await call('adminAsk', { atoken: A.tok, q, br: A.br, hist }); A.chat.push({ r: 'a', t: r.a }); }
    catch (e) { A.chat.push({ r: 'a', t: '⚠ ' + (e === OFFLINE ? 'مفيش نت' : e) }); }
    A.chatBusy = 0; if ($('#chl')) drawC(); };
  drawC(); $('#chs').onclick = () => send($('#chq').value);
  $('#chq').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send($('#chq').value); } };
  if ($('#chc')) $('#chc').onclick = () => { A.chat = []; askOpen(''); };
  if (q) { if ($('#aq')) { $('#aq').value = ''; A.q = ''; $('#aqr').innerHTML = ''; } send(q); }
}
function batchInfo(b, back) {
  const X = AB(), t = A.d.today, sl = X.slots.find(x => x.id === b.slot), home = homeOf(X.slots, b.item, b.slot), r = recFor(b.item);
  const mv = X.moves.filter(m => m.item === b.item && m.slotName === b.slotName).slice(0, 8);
  modal(`<div class="hd"><h3>${esc(b.item)}</h3><button class="x" aria-label="إغلاق">×</button></div>
    <button class="back" id="bbk">→ رجوع</button>
    <div class="pills" style="margin:8px 0"><span class="pill ${status(b, t)}">${leftTxt(b, t)}</span>${home.length ? '<span class="pill w">في غير مكانه</span>' : ''}<span class="pill">${esc(b.cat || '')}</span></div>
    <table class="rt"><tr><td>الكمية</td><td dir="ltr">${esc(b.qty)} ${esc(b.uom)}</td></tr><tr><td>المكان</td><td>${esc(sl ? sl.full : b.slotName + ' (اتشالت)')}</td></tr>${home.length ? `<tr><td>مكانه الصح</td><td>${esc(home[0].full)}</td></tr>` : ''}
    <tr><td>تحضير/استلام</td><td>${dmy(b.prep)}</td></tr><tr><td>ينتهي</td><td>${dmy(b.exp)}</td></tr><tr><td>سجّله</td><td>${esc(b.by)} · ${esc(h12(b.at))}</td></tr></table>
    ${mv.length ? `<h4 class="rh">آخر حركات</h4><div class="list">${mv.map(m => `<div class="li"><span class="pill">${esc(m.type)}</span><b class="grow">${esc(m.qty)} ${esc(m.uom)}</b><div class="s">${esc(m.by)} · ${esc(h12(m.at))}</div></div>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:12px"><button class="btn o" id="bmap">🗺 افتحه في التلاجات</button>${r ? '<button class="btn rc" id="brec">📖 الريسبي</button>' : ''}</div>`);
  $('#bbk').onclick = back;
  $('#bmap').onclick = () => { closeM(); A.tab = 'map'; adminView(); setTimeout(() => { const el = document.querySelector(`[data-unit="${b.unit}"]`); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('flash'); } }, 80); };
  if (r) $('#brec').onclick = () => recipeView(r.id, () => batchInfo(b, back));
}

/* تقييم الحرارة: كل تلاجة × المواعيد التلاتة — أخضر سليم، أحمر برا الرينج، أصفر ناقص */
function tempEvalHTML(units, temps, checks, day, today, set, sel) {
  const now = nowHM(), ok = t => t.ok === 'نعم';
  let good = 0, bad = 0, miss = 0;
  const rows = units.map(u => { const cells = checks.map(c => { const rs = temps.filter(t => t.unit === u.id && t.check === c && (t.date || today) === day), t = rs[rs.length - 1];
      if (t) { ok(t) ? good++ : bad++; return `<td class="${ok(t) ? 'k' : 'r'}" title="${esc(t.by || '')}${t.action ? ' · ' + esc(t.action) : ''}">${tv(t.value)}${ok(t) ? '' : ' ⚠'}<small>${esc(t.by ? String(t.by).split(' ')[0] : '')}</small></td>`; }
      if (day < today || c <= now) { miss++; return '<td class="m tmiss">ناقص</td>'; } return '<td class="m">لسه</td>'; });
    const n = cells.filter(x => /class="k"/.test(x)).length, rr = cells.some(x => /class="r"/.test(x)), mm = cells.some(x => /tmiss/.test(x));
    return `<tr><td><b>${esc(u.name)}</b><br><small>${u.kind === 'freezer' ? '≤ ' + set.freezer_max : set.fridge_min + ' → ' + set.fridge_max}°م</small></td>${cells.join('')}<td>${rr ? '<span class="pill r">فيه مشكلة</span>' : mm ? '<span class="pill o">ناقص</span>' : n === checks.length ? '<span class="pill k">ممتاز</span>' : '<span class="pill">لسه</span>'}</td></tr>`; }).join('');
  const tot = good + bad + miss, pct = tot ? Math.round(good / tot * 100) : 0;
  return `<div class="card tev"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0;flex:1">🌡 تقييم الحرارة</h3>${sel || ''}</div>
    <div class="okps" style="margin:8px 0"><div class="okp ${pct < 80 ? 'o' : ''}"><b>${pct}%</b><span>قراءات سليمة</span></div><div class="okp ${bad ? 'r' : ''}"><b>${bad}</b><span>برا الرينج</span></div><div class="okp ${miss ? 'o' : ''}"><b>${miss}</b><span>قراءة ناقصة</span></div></div>
    <div class="scroll"><table class="rt"><tr><th>التلاجة</th>${checks.map(c => `<th>${esc(h12(c))}</th>`).join('')}<th>التقييم</th></tr>${rows}</table></div>
    <p class="hint" style="margin:6px 0 0">⚠ = برا الرينج · «ناقص» = الميعاد عدّى ومحدش سجّل.</p></div>`;
}
/* تفاصيل أي صنف متخزن */
function batchDetail(b, ctx) {
  const t = ctx.today, h = homeOf(ctx.slots, b.item, b.slot), st = h.length ? 'w' : status(b, t), age = dayDiff(t, b.prep);
  const row = (k, v) => v !== '' && v != null ? `<div class="spr"><small>${k}</small><span>${v}</span></div>` : '';
  const mv = (ctx.moves || []).filter(m => m.batch === b.id).slice(0, 12);
  modal(`<div class="hd"><h3>${esc(b.item)}</h3><button class="x" aria-label="إغلاق">×</button></div>${ctx.back ? '<button class="back" id="bdb">→ رجوع</button>' : ''}
    <div class="batch ${st}" style="margin-bottom:10px"><div class="top"><b>${esc(b.qty)} ${esc(b.uom)}</b><span class="pill ${st === 'r' ? 'r' : st === 'o' ? 'o' : st === 'w' ? 'w' : 'k'}">${esc(leftTxt(b, t))}</span></div></div>
    <div class="spec" style="padding:8px 12px">${row('📍 المكان', esc((b.unitName || '') + ' · ' + (b.slotName || '')))}${h.length ? row('✅ مكانه الصح', esc(h.map(x => x.full).join(' أو '))) : ''}
      ${row('🏷 النوع', esc(b.cat))}${row('🍳 الإنتاج / الاستلام', dmy(b.prep) + (age >= 0 ? ` <small>(من ${age} يوم)</small>` : ''))}${row('⏳ الانتهاء', dmy(b.exp))}
      ${row('📐 الصلاحية اتحسبت من', esc(b.expSrc))}${row('👨‍🍳 سجّله', esc(b.by))}${row('🕒 وقت التسجيل', esc(h12(b.at)))}</div>
    ${mv.length ? `<h4 class="rh">🔁 حركة الصنف</h4><div class="list">${mv.map(m => `<div class="li"><span class="grow" style="text-align:start"><b>${esc(m.type)}</b> ${m.qty !== '' ? esc(m.qty) + ' ' + esc(m.uom || '') : ''}<br><small>${esc(m.by)} · ${esc(h12(m.at))}${m.note ? ' · ' + esc(m.note) : ''}</small></span></div>`).join('')}</div>` : ''}
    ${recFor(b.item) ? `<button class="btn w rc" id="bdr" style="margin-top:10px">📖 الريسبي</button>` : ''}`);
  if (ctx.back) { $('#bdb').onclick = ctx.back; $('#sheet').querySelector('.x').onclick = ctx.back; }
  if ($('#bdr')) $('#bdr').onclick = () => recipeView(recFor(b.item).id, () => batchDetail(b, ctx));
}
const TEV = { day: '' };
function mapTab() {
  const X = AB(), t = A.d.today;
  const days = [...new Set((A.d.temps || []).filter(x => x.branch === A.br).map(x => x.date))].concat([t]).filter(Boolean).sort().reverse().filter((x, i, a) => a.indexOf(x) === i).slice(0, 7);
  if (!TEV.day || days.indexOf(TEV.day) < 0) TEV.day = t;
  const sel = `<select id="tevd" style="width:auto;margin:0">${days.map(x => `<option value="${x}" ${x === TEV.day ? 'selected' : ''}>${x === t ? 'النهارده' : dmy(x)}</option>`).join('')}</select>`;
  $('#tab').innerHTML = tempEvalHTML(X.units, (A.d.temps || []).filter(x => x.branch === A.br), A.d.settings.checks, TEV.day, t, A.d.settings, sel) + `<p class="m">اللي متخزن فعلاً جوه كل خانة — دوس على أي صنف تشوف كل تفاصيله. البنفسجي = صنف في غير مكانه.</p>
    <div class="legend" style="margin-top:0"><span><i style="background:var(--g)"></i>فيه أصناف</span><span><i style="background:var(--or)"></i>ينتهي النهارده/بكره</span><span><i style="background:var(--red)"></i>منتهي</span><span><i style="background:#7b4fb3"></i>في غير مكانه</span></div>` +
    X.units.map(u => `<div class="ucard amap" data-unit="${esc(u.id)}"><h3>${esc(u.name)} <span class="pill">${X.batches.filter(b => b.unit === u.id).length} صنف</span></h3>${fridgeHTML(u, bx => {
      const bs = X.batches.filter(b => b.slot === bx.id).sort((a, b) => a.exp < b.exp ? -1 : 1);
      const cl = b => homeOf(X.slots, b.item, b.slot).length ? 'w' : status(b, t);
      const st = bs.some(b => cl(b) === 'r') ? 'r' : bs.some(b => cl(b) === 'w') ? 'w' : bs.some(b => cl(b) === 'o') ? 'o' : bs.length ? 'has' : '';
      return `<div class="box ${st}"><b>${esc(bx.label)}</b>${bs.length ? bs.map(b => `<button class="it ${cl(b)}" data-bd="${esc(b.id)}">${esc(b.item)} <i>${esc(b.qty)} ${esc(b.uom)} · إنتاج ${dmy(b.prep)} · انتهاء ${dmy(b.exp)}${cl(b) === 'w' ? ' · غلط' : ''}</i></button>`).join('') : '<div class="it"><i>فاضي</i></div>'}</div>`;
    })}</div>`).join('');
  $('#tevd').onchange = e => { TEV.day = e.target.value; mapTab(); };
  $('#tab').querySelectorAll('[data-bd]').forEach(x => x.onclick = () => { const b = X.batches.find(y => y.id === x.dataset.bd); if (b) batchDetail(b, { today: t, slots: X.slots, moves: A.d.moves || [] }); });
}

function reqTab(reqs) {
  const lst = reqs.slice().sort((a, b) => (a.branch === A.br ? 0 : 1) - (b.branch === A.br ? 0 : 1));
  const ren = lst.filter(u => u.status === 'renewal').length;
  const bn = id => (A.d.layout.find(b => b.id === id) || {}).name || id;
  $('#tab').innerHTML = (ren > 1 ? `<button class="btn w" id="all">موافقة على كل التجديدات (${ren})</button><br><br>` : '') +
    (lst.length ? `<div class="list">${lst.map(u => `<div class="li"><b class="grow">${esc(u.name)}</b><span class="pill">${esc(bn(u.branch))}</span><span class="pill o">${esc(u.request || ST[u.status])}</span>
      <div class="s">${esc(u.username)} · سجّل ${esc(h12(u.createdAt))}</div>
      <div class="acts" style="width:100%"><button class="btn" data-op="approve" data-id="${esc(u.id)}">موافقة</button><button class="btn r" data-op="reject" data-id="${esc(u.id)}">رفض</button></div></div>`).join('')}</div>`
      : '<div class="list"><div class="empty">مفيش طلبات مستنية ✔</div></div>') +
    `<p class="hint">الطلبات هنا للفرعين. الموافقة صالحة لحد آخر الشهر، ويوم 1 في كل شهر الكل بيتوقف لحد ما توافق على التجديد.</p>`;
  if ($('#all')) $('#all').onclick = e => userOp(e.currentTarget, '*renewals', 'approve');
  $('#tab').querySelectorAll('[data-op]').forEach(b => b.onclick = () => userOp(b, b.dataset.id, b.dataset.op));
}

function usersTab() {
  const X = AB();
  $('#tab').innerHTML = X.users.length ? `<div class="list">${X.users.map(u => `<div class="li"><b class="grow">${esc(u.name)}</b>
    <span class="pill ${u.status === 'active' ? 'k' : u.status === 'disabled' || u.status === 'rejected' ? 'r' : 'o'}">${esc(ST[u.status] || u.status)}</span>
    <div class="s">${esc(u.username)}${u.validUntil ? ' · صالح لحد ' + esc(u.validUntil) : ''}${u.decidedAt ? ' · آخر قرار ' + esc(h12(u.decidedAt)) : ''}</div>
    <div class="acts" style="width:100%">${u.status === 'active' || u.status === 'renewal' ? `<button class="btn r" data-op="disable" data-id="${esc(u.id)}">إيقاف</button>` : ''}
      ${u.status === 'disabled' || u.status === 'rejected' ? `<button class="btn" data-op="approve" data-id="${esc(u.id)}">تفعيل للشهر ده</button>` : ''}
      <button class="btn o" data-log="${esc(u.name)}">سجله</button></div></div>`).join('')}</div>` : `<div class="list"><div class="empty">لسه مفيش شيفات مسجلين في ${esc(X.br.name)}</div></div>`;
  $('#tab').querySelectorAll('[data-op]').forEach(b => b.onclick = () => userOp(b, b.dataset.id, b.dataset.op));
  $('#tab').querySelectorAll('[data-log]').forEach(b => b.onclick = () => { A.fc = b.dataset.log; A.tab = 'log'; adminView(); });
}

async function userOp(btn, id, op) {
  busy(btn, true);
  try { await call('adminUser', { atoken: A.tok, id, op }); toast('تم ✔'); await adminLoad(); }
  catch (m) { if (m === 'ADMIN_LOGIN') return adminLogin('', adminLoad); toast(m === OFFLINE ? 'محتاج نت' : m); busy(btn, false); }
}

/* ----- محرر التقسيمة ----- */
function layTab() { layEdit({ X: AB(), st: A, root: () => $('#tab'), br: A.br, auth: { atoken: A.tok, branch: A.br }, again: layTab, done: adminLoad, qr: true }); }
function layEdit(C) {
  const X = C.X, A = C.st;
  if (!A.edit || A.editBr !== C.br) { A.edit = JSON.parse(JSON.stringify(X.units)); A.editBr = C.br; A.dirty = false; A.open = {}; }
  const E = A.edit, inUse = id => X.batches.filter(b => b.slot === id).length;
  const kindSel = (u, ui) => `<select data-f="kind" data-u="${ui}"><option value="fridge" ${u.kind !== 'freezer' ? 'selected' : ''}>تلاجة</option><option value="freezer" ${u.kind === 'freezer' ? 'selected' : ''}>فريزر</option></select>`;
  C.root().innerHTML = `<div class="ed"><p class="m">دوس على أي تلاجة عشان تفتحها. عدّل أسماء الخانات، أو زوّد/شيل رفوف وخانات وتلاجات. الشيفات بيشوفوا التعديل أول ما تحفظ. الأصناف المتخزنة بتفضل مربوطة بخانتها حتى لو غيرت اسمها.</p>
    ${E.map((u, ui) => !A.open[ui] ? `<button class="unit" data-act="open" data-u="${ui}" style="margin-bottom:10px"><b>${esc(u.name)}</b><span class="en">${esc(u.en || '')}</span><div class="pills"><span class="pill">${u.cols.reduce((n, c) => n + c.shelves.length, 0)} رف</span><span class="pill">${u.cols.reduce((n, c) => n + c.shelves.reduce((m, sh) => m + sh.length, 0), 0)} خانة</span><span class="pill k">دوس للتعديل</span></div></button>` : `<div class="card"><div class="grid2">
        <div><label>اسم التلاجة</label><input data-f="name" data-u="${ui}" value="${esc(u.name)}"></div>
        <div><label>الاسم بالإنجليزي</label><input data-f="en" data-u="${ui}" value="${esc(u.en || '')}" dir="ltr"></div>
        <div><label>النوع</label>${kindSel(u, ui)}</div>
        <div><label>نوع الأصناف (لو مش تصنيع)</label><input data-f="cat" data-u="${ui}" value="${esc(u.cat || '')}"></div></div>
      ${u.cols.map((c, ci) => `<div class="side">${u.cols.length > 1 || c.label ? `<div class="row" style="align-items:center"><input data-f="label" data-u="${ui}" data-c="${ci}" value="${esc(c.label)}" placeholder="الجانب (يمين/شمال)" style="max-width:200px"><span></span>${u.cols.length > 1 ? `<button class="mini r" data-act="delcol" data-u="${ui}" data-c="${ci}" style="flex:0 0 auto">حذف الجانب</button>` : ''}</div>` : ''}
        ${c.shelves.map((sh, si) => `<div class="shrow"><span class="num">${si + 1}</span>${sh.map((bx, bi) => `<span class="bx"><input data-f="box" data-u="${ui}" data-c="${ci}" data-s="${si}" data-b="${bi}" value="${esc(bx.label)}" aria-label="اسم الخانة">${inUse(bx.id) ? `<span class="pill" title="أصناف متخزنة">${inUse(bx.id)}</span>` : ''}<button class="x2" data-act="delbox" data-u="${ui}" data-c="${ci}" data-s="${si}" data-b="${bi}" aria-label="حذف الخانة">×</button></span>`).join('')}
          <button class="mini" data-act="addbox" data-u="${ui}" data-c="${ci}" data-s="${si}">+ خانة</button><button class="mini r" data-act="delshelf" data-u="${ui}" data-c="${ci}" data-s="${si}">حذف الرف</button></div>`).join('')}
        <div style="padding-top:8px"><button class="mini" data-act="addshelf" data-u="${ui}" data-c="${ci}">+ رف</button></div></div>`).join('')}
      <div class="acts" style="margin-top:12px">${u.cols.length < 3 ? `<button class="mini" data-act="addcol" data-u="${ui}">+ جانب (يمين/شمال)</button>` : ''}${u.id && C.qr ? `<button class="mini" data-act="qr" data-u="${ui}">QR التلاجة</button>` : ''}<button class="mini r" data-act="delunit" data-u="${ui}">حذف التلاجة</button></div></div>`).join('')}
    <button class="btn o w" data-act="addunit">+ تلاجة / فريزر جديد</button><div style="height:14px"></div>
    <div id="lw"></div>
    <div class="savebar"><button class="btn" id="lsave">حفظ التقسيمة</button><button class="btn o" id="lreset">إلغاء التعديلات</button></div></div>`;
  const tab = C.root();
  tab.querySelectorAll('[data-f]').forEach(el => el.addEventListener('input', () => {
    const u = E[+el.dataset.u], f = el.dataset.f; A.dirty = true;
    if (f === 'box') u.cols[+el.dataset.c].shelves[+el.dataset.s][+el.dataset.b].label = el.value;
    else if (f === 'label') u.cols[+el.dataset.c].label = el.value;
    else u[f] = el.value;
  }));
  tab.querySelectorAll('select[data-f]').forEach(el => el.addEventListener('change', () => { E[+el.dataset.u].kind = el.value; A.dirty = true; }));
  tab.querySelectorAll('[data-act]').forEach(el => el.onclick = () => {
    const a = el.dataset.act, u = E[+el.dataset.u], c = u && u.cols[+el.dataset.c];
    if (a === 'qr') return qrView(u);
    if (a === 'open') { A.open[+el.dataset.u] = 1; return C.again(); }
    A.dirty = true;
    if (a === 'addbox') c.shelves[+el.dataset.s].push({ id: '', label: '' });
    if (a === 'delbox') { const sh = c.shelves[+el.dataset.s]; sh.splice(+el.dataset.b, 1); if (!sh.length) c.shelves.splice(+el.dataset.s, 1); }
    if (a === 'addshelf') c.shelves.push([{ id: '', label: '' }]);
    if (a === 'delshelf') c.shelves.splice(+el.dataset.s, 1);
    if (a === 'addcol') { if (u.cols.length === 1 && !u.cols[0].label) u.cols[0].label = 'يمين'; u.cols.push({ label: u.cols.length ? 'شمال' : '', shelves: [[{ id: '', label: '' }]] }); }
    if (a === 'delcol') u.cols.splice(+el.dataset.c, 1);
    if (a === 'delunit') { E.splice(+el.dataset.u, 1); A.open = {}; }
    if (a === 'addunit') A.open[E.length] = 1;
    if (a === 'addunit') E.push({ id: '', name: 'تلاجة جديدة', en: '', kind: 'fridge', cat: 'خامات مبردة', cols: [{ label: '', shelves: [[{ id: '', label: '' }]] }] });
    const y = window.scrollY; C.again(); window.scrollTo(0, y);
  });
  $('#lreset').onclick = () => { A.edit = null; A.dirty = false; C.again(); };
  $('#lsave').onclick = async e => {
    const keep = new Set(); E.forEach(u => u.cols.forEach(c => c.shelves.forEach(sh => sh.forEach(bx => bx.id && keep.add(bx.id)))));
    const lost = X.batches.filter(b => X.slots.some(s => s.id === b.slot) && !keep.has(b.slot));
    if (lost.length && !A.lostOk) {
      $('#lw').innerHTML = `<div class="warn"><b>فيه ${lost.length} صنف متخزن في خانات هتتشال:</b><br>${lost.map(b => esc(b.item) + ' (' + esc(b.slotName) + ')').join('، ')}<br>مش هيتمسحوا، هيظهروا تحت «أصناف من غير مكان» لحد ما الشيف ينقلهم. دوس «حفظ التقسيمة» تاني للتأكيد.</div>`;
      A.lostOk = true; return;
    }
    busy(e.currentTarget, true);
    try {
      await call('saveLayout', Object.assign({}, C.auth, { units: E.map(u => Object.assign({}, u, { cols: u.cols.map(c => ({ label: c.label, shelves: c.shelves.map(sh => sh.map(bx => ({ id: bx.id, label: bx.label.trim() || EMPTY }))) })) })) }));
      A.edit = null; A.dirty = false; A.lostOk = false; toast('اتحفظت التقسيمة ✔'); await C.done();
    } catch (m) { if (m === 'ADMIN_LOGIN') return adminLogin('', C.done); toast(m === OFFLINE ? 'محتاج نت عشان تحفظ التقسيمة' : m); busy(e.currentTarget, false); }
  };
}

/* مدير المطبخ: تعديل رصة تلاجات فرعه (نفس محرر الشيف عمر) */
const LST = {};
function layChef() {
  const d = S.d; LST.edit = null;
  modal(`<div class="hd"><h3>🧊 رصة التلاجات · ${esc(d.me.branchName)}</h3><button class="x" aria-label="إغلاق">×</button></div><div id="layroot"></div>`);
  const C = { X: { units: d.units, batches: d.batches || [], slots: d.slots || [] }, st: LST, root: () => $('#layroot'), br: d.me.branch || 'x', auth: { token: S.tok },
    again: () => { const sc = $('#sheet').scrollTop; layEdit(C); $('#sheet').scrollTop = sc; }, done: async () => { closeM(); toast('الشيف عمر هيوصله إشعار بالتعديل'); await syncNow(); homeView(); }, qr: false };
  layEdit(C);
}

/* داشبورد العمليات: الاستلام والهالك والطلبيات — للشيف عمر ومديرين المطابخ */
const OPS = { days: 7 };
async function opsDash(el, auth) {
  el.innerHTML = '<div class="hint" style="padding:16px">بيحمّل الأرقام…</div>';
  let D; try { D = await call('opsDash', Object.assign({ days: OPS.days }, auth)); } catch (m) { el.innerHTML = `<div class="warn">${esc(m === OFFLINE ? 'الداشبورد محتاج نت' : m)}</div>`; return; }
  const kp = (n, t, cls, sub) => `<div class="okp ${n ? cls || '' : ''}"><b>${n}</b><span>${t}</span>${sub ? `<small class="ks">${sub}</small>` : ''}</div>`;
  const vs = (now, prev, goodDown) => { if (!prev && !now) return ''; const d = now - prev; if (!d) return 'زي الفترة اللي فاتت'; const up = d > 0; return `<span class="${up === !!goodDown ? 'tr' : 'tk'}">${up ? '▲' : '▼'} ${Math.abs(d)} عن الفترة اللي فاتت</span>`; };
  const bars = (L, val, lbl, cls) => { if (!L.length) return '<div class="empty">مفيش</div>'; const mx = Math.max(...L.map(val)) || 1;
    return `<div class="obars">${L.map(x => `<div class="ob"><span class="obl">${esc(x.k)}</span><span class="obt"><i class="${cls || ''}" style="width:${Math.max(4, Math.round(val(x) / mx * 100))}%"></i></span><b>${lbl(x)}</b></div>`).join('')}</div>`; };
  const mxD = Math.max(1, ...D.day.map(x => x.r + x.w + x.o));
  const chart = `<div class="ochart">${D.day.map(x => `<div class="oc" title="${dmy(x.d)}"><div class="ocs"><i class="r" style="height:${x.r / mxD * 100}%"></i><i class="w" style="height:${x.w / mxD * 100}%"></i><i class="o" style="height:${x.o / mxD * 100}%"></i></div>${D.days <= 7 || x.d.slice(8) % 5 === 0 ? `<small>${x.d.slice(8)}/${x.d.slice(5, 7)}</small>` : '<small>&nbsp;</small>'}</div>`).join('')}</div>
    <div class="oleg"><span><i class="r"></i>أصناف استلام</span><span><i class="w"></i>أصناف هالك</span><span><i class="o"></i>طلبيات</span></div>`;
  const rj = D.recv.lines ? Math.round(D.recv.rejected / D.recv.lines * 100) : 0;
  el.innerHTML = `<div class="seg" style="margin:4px 0 10px">${[7, 30, 90].map(n => `<button data-od="${n}" class="${OPS.days === n ? 'on' : ''}">آخر ${n} يوم</button>`).join('')}</div>
    <p class="hint">${dmy(D.from)} ← ${dmy(D.to)} · المقارنة بنفس المدة اللي قبلها</p>
    <div class="card"><h3 class="oh">📈 الحركة اليومية</h3>${chart}</div>
    <h2>📦 الاستلام</h2><div class="okps">${kp(D.recv.receipts, 'استلام')}${kp(D.recv.lines, 'صنف اتستلم')}${kp(D.recv.rejected, 'صنف مرفوض', 'r', rj + '% · ' + vs(D.recv.rejected, D.recv.prevRejected, true))}${kp(D.recv.brandBad, 'براند مختلف', 'o')}${kp(D.recv.tempBad, 'حرارة غلط', 'r')}</div>
    <div class="card"><h3 class="oh">الموردين (أصناف · مرفوض)</h3>${bars(D.recv.bySup, x => x.n, x => x.n + (x.rej ? ` · <span class="tr">${x.rej}✖</span>` : ''))}</div>
    ${D.recv.topRej.length ? `<div class="card"><h3 class="oh">أكتر أصناف اترفضت</h3>${bars(D.recv.topRej, x => x.n, x => x.n + ' مرة', 'r')}</div>` : ''}
    <h2>🗑 الهالك</h2><div class="okps">${kp(D.waste.lines, 'صنف هالك', 'r', vs(D.waste.lines, D.waste.prevLines, true))}${kp(D.waste.sheets, 'شيت هالك')}</div>
    <div class="card"><h3 class="oh">أكتر أصناف بتتهلك (الكمية)</h3>${bars(D.waste.top, x => x.n, x => `${fmtN(x.q)} ${esc(x.unit)} <small>(${x.n} مرة)</small>`, 'r')}</div>
    <div class="card"><h3 class="oh">أسباب الهالك</h3>${bars(D.waste.reasons, x => x.n, x => x.n + ' مرة', 'o')}</div>
    <h2>🥬 الطلبيات</h2><div class="okps">${kp(D.orders.orders, 'طلبية', '', vs(D.orders.orders, D.orders.prev))}${kp(D.orders.pending, 'مستنية موافقة', 'o')}${kp(D.orders.approved, 'اتوافق عليها')}${kp(D.orders.rejected, 'اترفضت', 'r')}${kp(D.orders.edited, 'صنف اتعدّل بعد الموافقة', 'w')}</div>
    <div class="card"><h3 class="oh">أكتر أصناف بتتطلب</h3>${bars(D.orders.top, x => x.q, x => `${fmtN(x.q)} ${esc(x.unit)}`)}</div>
    <div class="card"><h3 class="oh">الموردين</h3>${bars(D.orders.bySup, x => x.n, x => x.n + ' صنف')}</div>`;
  el.querySelectorAll('[data-od]').forEach(b => b.onclick = () => { OPS.days = +b.dataset.od; opsDash(el, auth); });
}

function qrView(u) {
  const link = A.d.url + '?u=' + u.id;
  modal(`<div class="hd"><h3>QR · ${esc(u.name)}<br><small style="font-weight:400;color:var(--mut)">${esc(AB().br.name)}</small></h3><button class="x" aria-label="إغلاق">×</button></div>
    <div class="qrbox"><div id="qrc"></div><code>${esc(link)}</code><button class="btn o" id="cp">نسخ اللينك</button>
    <p class="hint">اعمل Screenshot للكود ده واطبعه، أو اطلب من Claude يعمله ليبل بتوقيعك.</p></div>`);
  try { new QRCode($('#qrc'), { text: link, width: 220, height: 220, colorDark: '#2E3B2A', colorLight: '#ffffff' }); } catch (e) { $('#qrc').textContent = 'مش قادر أرسم الكود دلوقتي. انسخ اللينك.'; }
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(link); toast('اتنسخ ✔'); } catch (e) { toast('انسخه يدوي من فوق'); } };
}

function logTab() {
  const X = AB(), chefs = [...new Set(X.moves.map(m => m.by).concat(X.temps.map(t => t.by)))].filter(Boolean);
  const types = ['دخول', 'سحب', 'هالك', 'نقل', 'تصحيح', 'حرارة'];
  const draw = () => {
    let rows = X.moves.map(m => ({ at: m.at, by: m.by, type: m.type, main: `${m.item} · ${m.qty} ${m.uom}`, sub: m.slotName + (m.note ? ' · ' + m.note : ''), bad: /غير مكانه/.test(m.note) }))
      .concat(X.temps.map(t => ({ at: t.at, by: t.by, type: 'حرارة', main: `${t.unitName} · \u2066${t.value}°\u2069م (${h12(t.check)})${t.kind === 'تصحيح' ? ' · تصحيح' : ''}`, sub: t.ok === 'لا' ? 'برا الرينج · ' + t.action : (t.action || ''), bad: t.ok === 'لا' })));
    if (A.fc) rows = rows.filter(r => r.by === A.fc);
    if (A.ft) rows = rows.filter(r => r.type === A.ft);
    rows.sort((a, b) => a.at < b.at ? 1 : -1);
    $('#lg').innerHTML = rows.length ? rows.slice(0, 300).map(r => `<div class="li"><span class="pill ${r.type === 'هالك' || r.bad ? 'r' : r.type === 'تصحيح' || r.type === 'نقل' ? 'o' : r.type === 'دخول' ? 'k' : ''}">${esc(r.type)}</span><b class="grow">${esc(r.main)}</b><span style="font-size:12px;color:var(--mut)">${esc(h12(r.at))}</span><div class="s">${esc(r.by)}${r.sub ? ' · ' + esc(r.sub) : ''}</div></div>`).join('') : '<div class="empty">مفيش حركات بالفلتر ده</div>';
  };
  $('#tab').innerHTML = `<div class="row"><div><label for="fc">الشيف</label><select id="fc"><option value="">الكل</option>${chefs.map(c => `<option ${c === A.fc ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
    <div><label for="ft">نوع الحركة</label><select id="ft"><option value="">الكل</option>${types.map(c => `<option ${c === A.ft ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div><br>
    <div class="list" id="lg"></div><p class="hint">آخر 500 حركة + قراءات الحرارة لآخر 7 أيام. السجل الكامل في الشيت.</p>`;
  $('#fc').onchange = e => { A.fc = e.target.value; draw(); };
  $('#ft').onchange = e => { A.ft = e.target.value; draw(); };
  draw();
}

/* ===================== صفحة الموافقة من الإيميل ===================== */
async function decideView() {
  $('#hs').textContent = 'مراجعة طلب';
  let info;
  try { info = await call('decideInfo', { key: BOOT.key }); } catch (m) { app.innerHTML = `<div class="msg e">${esc(m === OFFLINE ? 'مفيش نت دلوقتي. الموافقة محتاجة نت.' : m)}</div>`; return; }
  if (info.gone) { app.innerHTML = `<h1>الطلب ده اتنفذ قبل كده</h1><p class="m">افتح الداشبورد عشان تشوف حالة الشيفات.</p>`; return; }
  const draw = () => {
    app.innerHTML = `<h1>${esc(info.request || 'طلب')}</h1><div class="card"><b style="font-size:20px">${esc(info.name)}</b><p class="m">${esc(info.branch)} · اسم المستخدم: ${esc(info.username)} · ${esc(info.createdAt)}</p>
      ${A.tok ? '' : '<label for="xp">باسوورد الأدمن</label><input id="xp" type="password" dir="ltr">'}
      <div id="am" hidden></div><div style="height:16px"></div><div class="acts"><button class="btn" id="ok">موافقة</button><button class="btn r" id="no">رفض</button></div></div>`;
    const go = async (btn, ok) => {
      busy(btn, true);
      try {
        if (!A.tok) { const r = await call('adminLogin', { pass: $('#xp').value }); A.tok = r.atoken; store.set('bn_atok', r.atoken); }
        const r = await call('decide', { atoken: A.tok, key: BOOT.key, ok });
        app.innerHTML = `<h1>${ok ? 'تمت الموافقة ✔' : 'تم الرفض'}</h1><p class="m">${esc(r.name)}</p>`;
      } catch (m) { if (m === 'ADMIN_LOGIN') { A.tok = ''; store.set('bn_atok', ''); return draw(); } errBox('am', m); busy(btn, false); }
    };
    $('#ok').onclick = e => go(e.currentTarget, true);
    $('#no').onclick = e => go(e.currentTarget, false);
  };
  draw();
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // أي تحديث جديد يوصل لكل الأجهزة (موبايل ولاب) بنفس الشكل من غير ما حد يمسح حاجة
  const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update().catch(() => {}); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); }); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!hadCtrl || reloaded) return; if (($('#modal') && $('#modal').classList.contains('on')) || $('#camov')) { toast('في تحديث جديد للبرنامج — اقفله وافتحه'); return; } reloaded = true; location.reload(); });
}
// زرار تسطيب الأبلكيشن: بيظهر دايماً لحد ما الأبلكيشن يتسطب
let deferredInstall = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const ua = navigator.userAgent;
const howTo = () => /iphone|ipad|ipod/i.test(ua) ? 'في Safari: دوس زرار المشاركة ⬆️ تحت، وبعدين <b>Add to Home Screen</b> (إضافة إلى الشاشة الرئيسية).'
  : /EdgA|Edg\//.test(ua) ? (/Android/i.test(ua) ? 'في Edge: دوس <b>⋯</b> تحت، وبعدين <b>Add to phone</b> (إضافة إلى الهاتف).' : 'في Edge: دوس <b>⋯</b> فوق، وبعدين <b>Apps</b> ثم <b>Install this site as an app</b>.')
  : /SamsungBrowser/.test(ua) ? 'في متصفح سامسونج: دوس <b>☰</b> تحت، وبعدين <b>Add page to</b> ثم <b>Home screen</b>.'
  : /Android/i.test(ua) ? 'في Chrome: دوس <b>⋮</b> فوق، وبعدين <b>Install app</b> أو <b>Add to Home screen</b>.'
  : 'في Chrome: دوس أيقونة التسطيب ⬇ في آخر خانة اللينك فوق، أو <b>⋮</b> ثم <b>Cast, save and share</b> ثم <b>Install page as app</b>.';
function showInstall() {
  if (standalone) return;
  const el = $('#inst'); el.hidden = false;
  el.innerHTML = '<button class="btn w" id="instb">⬇ نزّل الأبلكيشن على الجهاز</button><div class="warn" id="insth" hidden></div>';
  $('#instb').onclick = async () => {
    if (deferredInstall) { deferredInstall.prompt(); try { const c = await deferredInstall.userChoice; if (c.outcome === 'accepted') el.hidden = true; } catch (x) { } deferredInstall = null; return; }
    const h = $('#insth'); h.hidden = false; h.innerHTML = howTo();
  };
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; showInstall(); });
showInstall();
addEventListener('appinstalled', () => { $('#inst').hidden = true; });
if (BOOT.mode === 'admin') { $('#hs').textContent = 'داشبورد الشيف التنفيذي'; adminLoad(); }
else if (BOOT.mode === 'decide') decideView();
else load();
}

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
const modal = html => { $('#sheet').innerHTML = html; $('#modal').classList.add('on'); };
const closeM = () => $('#modal').classList.remove('on');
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
  $('#out').hidden = true;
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
  app.innerHTML = `<h1>أهلاً يا شيف</h1><p class="m">${qb ? esc(pub.units[BOOT.unit].n) + ' · ' + esc((pub.branches.find(b => b.id === qb) || {}).name) + ' — ' : ''}كل حاجة بتسجلها بتتسجل باسمك وبالوقت.</p>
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
  loadRecipes();
}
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

function homeView(note) {
  const d = S.d, orph = orphansOf(d);
  app.innerHTML = `<h1>اختار التلاجة</h1><p class="m">${esc(d.me.branchName)} · أو امسح الـ QR اللي على باب التلاجة.</p>
    <button class="btn w rc" id="recb" style="margin-bottom:12px">📖 الريسبيهات</button>
    ${note ? `<div class="warn">${esc(note)}</div>` : ''}
    ${orph.length ? `<div class="warn"><b>أصناف من غير مكان (${orph.length})</b><br>الخانات بتاعتها اتشالت من التقسيمة. انقلها لمكانها الجديد.${orph.map(b => `<div class="batch" style="margin-top:8px"><div class="top"><b>${esc(b.item)}</b><span class="q">${esc(b.qty)} ${esc(b.uom)}</span></div><div class="meta">كانت في: ${esc(b.slotName)}</div><div class="acts"><button class="btn" data-mv="${esc(b.id)}">نقل</button><button class="btn r" data-out="${esc(b.id)}">هالك</button></div></div>`).join('')}</div>` : ''}
    <div class="units">${d.units.map(u => { const s = unitStats(u); return `<button class="unit" data-u="${esc(u.id)}"><b>${esc(u.name)}</b><span class="en">${esc(u.en)}</span>
      <div class="pills"><span class="pill">${s.n} صنف</span>${s.r ? `<span class="pill r">${s.r} منتهي</span>` : ''}${s.o ? `<span class="pill o">${s.o} قرب ينتهي</span>` : ''}${s.w ? `<span class="pill w">${s.w} في غير مكانه</span>` : ''}
      <span class="pill ${s.t === d.settings.checks.length ? 'k' : ''}">الحرارة ${s.t}/${d.settings.checks.length}</span></div></button>`; }).join('')}</div>`;
  $('#recb').onclick = () => recipesList();
  app.querySelectorAll('.unit').forEach(b => b.onclick = () => { S.unit = b.dataset.u; S.note = ''; unitView(); window.scrollTo(0, 0); });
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
  app.innerHTML = `${d.units.length > 1 ? '<button class="back" id="bk">→ كل التلاجات</button>' : ''}
    <h1>${esc(u.name)}</h1><p class="m">${esc(u.en)} · ${lim}</p>
    <div class="temps">${tc}<button class="btn" id="tb">سجّل الحرارة</button></div>
    ${map}
    <div class="legend"><span><i style="background:var(--g)"></i>فيه أصناف</span><span><i style="background:var(--or)"></i>ينتهي النهارده/بكره</span><span><i style="background:var(--red)"></i>فيه منتهي</span><span><i style="background:#7b4fb3"></i>صنف في غير مكانه</span></div>
    <p class="m">دوس على أي خانة عشان تشوف اللي فيها أو تدخّل/تطلّع/تنقل صنف.</p>
    <button class="btn w rc" id="recb">📖 الريسبيهات</button>`;
  if ($('#bk')) $('#bk').onclick = () => { S.unit = ''; homeView(); };
  $('#tb').onclick = () => tempForm(u);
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
  const chip = (k, v) => v && v !== '-' && v !== 'None' ? `<span class="pill">${k}: <b><bdi>${esc(String(v).replace(/\s*Mins?\b/i, ' دقيقة').replace(/One\s*Pat[cs]?h?n?\b/i, 'باتش واحد'))}</bdi></b></span>` : '';
  const life = r.life != null && r.life !== '' ? r.life + ' ' + (String(r.lifeUnit).replace(/Days?/i, 'يوم')) : '';
  modal(`<div class="hd"><h3>📖 ${esc(r.name)}${r.items && r.items[0] ? `<br><small style="font-weight:400;color:var(--mut)">${esc(r.items[0])}</small>` : ''}</h3><button class="x" aria-label="إغلاق">×</button></div>
    ${back ? '<button class="back" id="rbk">→ رجوع</button>' : ''}
    ${r.main ? `<img class="rimg main" data-f="${esc(r.main)}" alt="">` : ''}
    <div class="pills" style="margin:10px 0">${chip('وقت التحضير', r.prep)}${chip('الباتش', r.batch)}${chip('اليلد', r.yld == null ? '' : fmtQ(r.yld) + ' كيلو')}${chip('الصلاحية', life)}${chip('الستيشن', r.station)}${chip('التخزين', r.container)}</div>
    ${(r.allergy || []).length ? `<div class="warn"><b>⚠ حساسية:</b> ${r.allergy.map(esc).join(' · ')}</div>` : ''}
    <h4 class="rh">المكونات</h4><table class="rt">${(r.ings || []).map(i => `<tr><td>${esc(i[0])}</td><td dir="ltr">${fmtQ(i[1])}</td><td>${esc(i[2])}</td></tr>`).join('')}</table>
    ${(r.tools || []).length ? `<h4 class="rh">الأدوات</h4><p class="m">${r.tools.map(esc).join(' · ')}</p>` : ''}
    <h4 class="rh">طريقة التحضير</h4><ol class="rs">${(r.method || []).map(t => `<li>${esc(t)}</li>`).join('')}</ol>
    ${(r.steps || []).length ? `<h4 class="rh">صور الخطوات</h4>${r.steps.map(f => `<img class="rimg" data-f="${esc(f)}" alt="">`).join('')}` : ''}`);
  if ($('#rbk')) $('#rbk').onclick = back;
  $('#sheet').querySelectorAll('img.rimg').forEach(async im => {
    try { im.src = await recImg(im.dataset.f); } catch (e) { im.replaceWith(Object.assign(document.createElement('div'), { className: 'hint', textContent: e === OFFLINE ? '📷 الصورة هتظهر لما النت يرجع' : '📷 الصورة مش متاحة' })); }
  });
}
function recipesList(q) {
  if (!REC.list.length) { loadRecipes(true).then(() => REC.list.length ? recipesList() : toast(navigator.onLine ? 'مفيش ريسبيهات لسه' : 'افتح الأبلكيشن وانت على النت مرة عشان الريسبيهات تتحمل')); return; }
  q = q || '';
  const show = () => { const n = norm($('#rq').value).toLowerCase();
    $('#rl').innerHTML = REC.list.filter(r => !n || norm(r.name).toLowerCase().includes(n) || (r.items || []).some(x => norm(x).includes(n)))
      .map(r => `<button class="rli" data-r="${esc(r.id)}"><b>${esc((r.items || [])[0] || r.name)}</b><small>${esc(r.name)}</small></button>`).join('') || '<div class="empty">مفيش نتيجة</div>';
    $('#rl').querySelectorAll('[data-r]').forEach(b => b.onclick = () => recipeView(b.dataset.r, () => recipesList($('#rq') ? $('#rq').value : n))); };
  modal(`<div class="hd"><h3>📖 الريسبيهات</h3><button class="x" aria-label="إغلاق">×</button></div>
    <input id="rq" placeholder="دوّر بالاسم عربي أو إنجليزي" value="${esc(q)}" autocomplete="off"><div id="rl" style="margin-top:10px"></div>`);
  $('#rq').addEventListener('input', show); show();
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
  } else if (op.a === 'temp') {
    const u = d.units.find(x => x.id === p.unit), v = num(p.value), s = d.settings; if (!u) return;
    const ok = u.kind === 'freezer' ? v <= s.freezer_max : (v >= s.fridge_min && v <= s.fridge_max);
    d.temps.push({ date: op.at.slice(0, 10), check: p.check, unit: u.id, unitName: u.name, value: String(v), ok: ok ? 'نعم' : 'لا', action: p.action || '', by: d.me.name, at: op.at, pending: 1 });
  }
}

function doOp(a, p, done) {
  const d = S.d, inRange = checkOp(a, p, d);
  const op = { cid: rid(), a, p, at: nowStr(), user: S.user };
  applyLocal(op, d); const q = getQ(); q.push(op); setQ(q); saveState();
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
    ${r.map(o => `<div class="batch r"><div class="top"><b>${esc(({ addBatch: 'دخول', takeOut: o.p.type || 'سحب', relocate: 'نقل', correct: 'تصحيح', temp: 'حرارة' })[o.a] || o.a)}</b><span class="q">${esc(o.p.item || o.p.value || '')}</span></div><div class="meta">${esc(h12(o.at))} · السبب: ${esc(o.err)}</div></div>`).join('')}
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
  S.syncing = false; render(); loadRecipes();
}
addEventListener('online', () => { netBadge(); syncNow(); });
addEventListener('offline', netBadge);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });
setInterval(() => { if (navigator.onLine && getQ().length) syncNow(); }, 60000);

/* ===================== الأدمن ===================== */
const A = { tok: store.get('bn_atok'), d: null, tab: 'dash', br: store.get('bn_abr') || '', fc: '', ft: '', edit: null, editBr: '' };
const ST = { pending: 'مستني موافقة', active: 'شغال', renewal: 'مستني التجديد الشهري', rejected: 'مرفوض', disabled: 'موقوف' };

function adminLogin(msg, after) {
  $('#out').hidden = true;
  app.innerHTML = `<h1>دخول الشيف التنفيذي</h1><p class="m">الداشبورد والموافقات والتقسيمة بباسوورد الأدمن بس.</p>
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
  const d = A.d, reqs = d.users.filter(u => u.request || u.status === 'pending' || u.status === 'renewal');
  const tabs = [['dash', 'الداشبورد'], ['map', 'التلاجات'], ['req', 'الموافقات' + (reqs.length ? ' (' + reqs.length + ')' : '')], ['users', 'الشيفات'], ['lay', 'التقسيمة'], ['log', 'السجل']];
  app.innerHTML = `<div class="brs">${d.layout.map(b => `<button data-b="${esc(b.id)}" class="${b.id === A.br ? 'on' : ''}">${esc(b.name)}</button>`).join('')}</div>
    ${A.off ? '<div class="warn">أوفلاين — دي آخر بيانات اتحملت. الموافقات والتقسيمة محتاجين نت.</div>' : ''}
    <h1>داشبورد التلاجات</h1><p class="m">${esc(AB().br.name)} · ${dmy(d.today)} · آخر تحديث ${esc(h12(d.nowHM))} <button class="back" id="rf" style="padding:0 8px;margin:0">تحديث ↻</button></p>
    <button class="btn w rc" id="recb" style="margin-bottom:12px">📖 الريسبيهات</button>
    <div class="tabs">${tabs.map(t => `<button data-t="${t[0]}" class="${A.tab === t[0] ? 'on' : ''}">${esc(t[1])}</button>`).join('')}</div><div id="tab"></div>`;
  app.querySelectorAll('.brs button').forEach(b => b.onclick = () => { if (A.edit && !confirmLeave()) return; A.br = b.dataset.b; store.set('bn_abr', A.br); A.edit = null; A.fc = ''; adminView(); });
  app.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { if (A.tab === 'lay' && b.dataset.t !== 'lay' && A.edit && !confirmLeave()) return; A.tab = b.dataset.t; adminView(); });
  $('#rf').onclick = adminLoad;
  $('#recb').onclick = () => recipesList();
  ({ dash: dashTab, map: mapTab, req: () => reqTab(reqs), users: usersTab, lay: layTab, log: logTab })[A.tab]();
}
const confirmLeave = () => { if (!A.dirty) return true; toast('احفظ التقسيمة أو دوس «إلغاء التعديلات» الأول'); return false; };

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
  const bl = (arr, empty, extra) => arr.length ? `<div class="list">${arr.map(b => `<div class="li"><b class="grow">${esc(b.item)}</b><span>${esc(b.qty)} ${esc(b.uom)}</span>${extra ? extra(b) : `<span class="pill ${status(b, t)}">${leftTxt(b, t)}</span>`}<div class="s">${esc(place(b))} · سجّله ${esc(b.by)}</div></div>`).join('')}</div>` : `<div class="list"><div class="empty">${empty}</div></div>`;
  $('#tab').innerHTML = `<div class="kpis">
      <div class="kpi ${exp.length ? 'r' : ''}"><b>${exp.length}</b><span>صنف منتهي جوه التلاجات</span></div>
      <div class="kpi ${soon.length ? 'o' : ''}"><b>${soon.length}</b><span>بينتهي النهارده/بكره</span></div>
      <div class="kpi ${wrong.length ? 'w' : ''}"><b>${wrong.length}</b><span>صنف في غير مكانه</span></div>
      <div class="kpi ${missing.length ? 'r' : ''}"><b>${missing.length}</b><span>قراءة حرارة ناقصة النهارده</span></div></div>
    <h2>منتهي — لازم يطلع هالك</h2>${bl(exp, 'مفيش أصناف منتهية ✔')}
    <h2>بينتهي النهارده أو بكره — يستخدم الأول</h2>${bl(soon, 'مفيش ✔')}
    <h2>في غير مكانه</h2>${bl(wrong, 'كل الأصناف في أماكنها ✔', b => `<span class="pill w">مكانه: ${esc(homeOf(X.slots, b.item, b.slot)[0].full)}</span>`)}
    ${orph.length ? `<h2>أصناف من غير مكان (خانتها اتشالت)</h2>${bl(orph, '', b => '<span class="pill w">محتاج يتنقل</span>')}` : ''}
    <h2>حرارة النهارده</h2><div class="scroll"><table><tr><th>الوحدة</th>${d.settings.checks.map(c => `<th>${esc(h12(c))}</th>`).join('')}</tr>
      ${X.units.map(u => `<tr><td>${esc(u.name)}</td>${d.settings.checks.map(c => { const rs = tt.filter(x => x.unit === u.id && x.check === c), x = rs[rs.length - 1];
        return x ? `<td class="${x.ok === 'نعم' ? 'k' : 'r'}">${tv(x.value)}<br><small>${esc(x.by)}</small></td>` : `<td class="${c <= d.nowHM ? 'r' : 'm'}">${c <= d.nowHM ? 'ناقصة' : '—'}</td>`; }).join('')}</tr>`).join('')}</table></div>
    ${outR.length ? `<h2>قراءات برا الرينج (7 أيام)</h2><div class="list">${outR.slice().reverse().map(x => `<div class="li"><b class="grow">${esc(x.unitName)} · ${tv(x.value)}م</b><span>${dmy(x.date)} ${esc(h12(x.check))}</span><div class="s">${esc(x.by)} · الإجراء: ${esc(x.action)}</div></div>`).join('')}</div>` : ''}`;
}

function mapTab() {
  const X = AB(), t = A.d.today;
  $('#tab').innerHTML = `<p class="m">اللي متخزن فعلاً جوه كل خانة. البنفسجي = صنف في غير مكانه.</p>
    <div class="legend" style="margin-top:0"><span><i style="background:var(--g)"></i>فيه أصناف</span><span><i style="background:var(--or)"></i>ينتهي النهارده/بكره</span><span><i style="background:var(--red)"></i>منتهي</span><span><i style="background:#7b4fb3"></i>في غير مكانه</span></div>` +
    X.units.map(u => `<div class="ucard amap"><h3>${esc(u.name)} <span class="pill">${X.batches.filter(b => b.unit === u.id).length} صنف</span></h3>${fridgeHTML(u, bx => {
      const bs = X.batches.filter(b => b.slot === bx.id).sort((a, b) => a.exp < b.exp ? -1 : 1);
      const cl = b => homeOf(X.slots, b.item, b.slot).length ? 'w' : status(b, t);
      const st = bs.some(b => cl(b) === 'r') ? 'r' : bs.some(b => cl(b) === 'w') ? 'w' : bs.some(b => cl(b) === 'o') ? 'o' : bs.length ? 'has' : '';
      return `<div class="box ${st}"><b>${esc(bx.label)}</b>${bs.length ? bs.map(b => `<div class="it ${cl(b)}">${esc(b.item)} <i>${esc(b.qty)} ${esc(b.uom)} · ${dmy(b.exp)}${cl(b) === 'w' ? ' · غلط' : ''}</i></div>`).join('') : '<div class="it"><i>فاضي</i></div>'}</div>`;
    })}</div>`).join('');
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
function layTab() {
  const X = AB();
  if (!A.edit || A.editBr !== A.br) { A.edit = JSON.parse(JSON.stringify(X.units)); A.editBr = A.br; A.dirty = false; A.open = {}; }
  const E = A.edit, inUse = id => X.batches.filter(b => b.slot === id).length;
  const kindSel = (u, ui) => `<select data-f="kind" data-u="${ui}"><option value="fridge" ${u.kind !== 'freezer' ? 'selected' : ''}>تلاجة</option><option value="freezer" ${u.kind === 'freezer' ? 'selected' : ''}>فريزر</option></select>`;
  $('#tab').innerHTML = `<div class="ed"><p class="m">دوس على أي تلاجة عشان تفتحها. عدّل أسماء الخانات، أو زوّد/شيل رفوف وخانات وتلاجات. الشيفات بيشوفوا التعديل أول ما تحفظ. الأصناف المتخزنة بتفضل مربوطة بخانتها حتى لو غيرت اسمها.</p>
    ${E.map((u, ui) => !A.open[ui] ? `<button class="unit" data-act="open" data-u="${ui}" style="margin-bottom:10px"><b>${esc(u.name)}</b><span class="en">${esc(u.en || '')}</span><div class="pills"><span class="pill">${u.cols.reduce((n, c) => n + c.shelves.length, 0)} رف</span><span class="pill">${u.cols.reduce((n, c) => n + c.shelves.reduce((m, sh) => m + sh.length, 0), 0)} خانة</span><span class="pill k">دوس للتعديل</span></div></button>` : `<div class="card"><div class="grid2">
        <div><label>اسم التلاجة</label><input data-f="name" data-u="${ui}" value="${esc(u.name)}"></div>
        <div><label>الاسم بالإنجليزي</label><input data-f="en" data-u="${ui}" value="${esc(u.en || '')}" dir="ltr"></div>
        <div><label>النوع</label>${kindSel(u, ui)}</div>
        <div><label>نوع الأصناف (لو مش تصنيع)</label><input data-f="cat" data-u="${ui}" value="${esc(u.cat || '')}"></div></div>
      ${u.cols.map((c, ci) => `<div class="side">${u.cols.length > 1 || c.label ? `<div class="row" style="align-items:center"><input data-f="label" data-u="${ui}" data-c="${ci}" value="${esc(c.label)}" placeholder="الجانب (يمين/شمال)" style="max-width:200px"><span></span>${u.cols.length > 1 ? `<button class="mini r" data-act="delcol" data-u="${ui}" data-c="${ci}" style="flex:0 0 auto">حذف الجانب</button>` : ''}</div>` : ''}
        ${c.shelves.map((sh, si) => `<div class="shrow"><span class="num">${si + 1}</span>${sh.map((bx, bi) => `<span class="bx"><input data-f="box" data-u="${ui}" data-c="${ci}" data-s="${si}" data-b="${bi}" value="${esc(bx.label)}" aria-label="اسم الخانة">${inUse(bx.id) ? `<span class="pill" title="أصناف متخزنة">${inUse(bx.id)}</span>` : ''}<button class="x2" data-act="delbox" data-u="${ui}" data-c="${ci}" data-s="${si}" data-b="${bi}" aria-label="حذف الخانة">×</button></span>`).join('')}
          <button class="mini" data-act="addbox" data-u="${ui}" data-c="${ci}" data-s="${si}">+ خانة</button><button class="mini r" data-act="delshelf" data-u="${ui}" data-c="${ci}" data-s="${si}">حذف الرف</button></div>`).join('')}
        <div style="padding-top:8px"><button class="mini" data-act="addshelf" data-u="${ui}" data-c="${ci}">+ رف</button></div></div>`).join('')}
      <div class="acts" style="margin-top:12px">${u.cols.length < 3 ? `<button class="mini" data-act="addcol" data-u="${ui}">+ جانب (يمين/شمال)</button>` : ''}${u.id ? `<button class="mini" data-act="qr" data-u="${ui}">QR التلاجة</button>` : ''}<button class="mini r" data-act="delunit" data-u="${ui}">حذف التلاجة</button></div></div>`).join('')}
    <button class="btn o w" data-act="addunit">+ تلاجة / فريزر جديد</button><div style="height:14px"></div>
    <div id="lw"></div>
    <div class="savebar"><button class="btn" id="lsave">حفظ التقسيمة</button><button class="btn o" id="lreset">إلغاء التعديلات</button></div></div>`;
  const tab = $('#tab');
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
    if (a === 'open') { A.open[+el.dataset.u] = 1; return layTab(); }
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
    const y = window.scrollY; layTab(); window.scrollTo(0, y);
  });
  $('#lreset').onclick = () => { A.edit = null; A.dirty = false; layTab(); };
  $('#lsave').onclick = async e => {
    const keep = new Set(); E.forEach(u => u.cols.forEach(c => c.shelves.forEach(sh => sh.forEach(bx => bx.id && keep.add(bx.id)))));
    const lost = X.batches.filter(b => X.slots.some(s => s.id === b.slot) && !keep.has(b.slot));
    if (lost.length && !A.lostOk) {
      $('#lw').innerHTML = `<div class="warn"><b>فيه ${lost.length} صنف متخزن في خانات هتتشال:</b><br>${lost.map(b => esc(b.item) + ' (' + esc(b.slotName) + ')').join('، ')}<br>مش هيتمسحوا، هيظهروا تحت «أصناف من غير مكان» لحد ما الشيف ينقلهم. دوس «حفظ التقسيمة» تاني للتأكيد.</div>`;
      A.lostOk = true; return;
    }
    busy(e.currentTarget, true);
    try {
      await call('saveLayout', { atoken: A.tok, branch: A.br, units: E.map(u => Object.assign({}, u, { cols: u.cols.map(c => ({ label: c.label, shelves: c.shelves.map(sh => sh.map(bx => ({ id: bx.id, label: bx.label.trim() || EMPTY }))) })) })) });
      A.edit = null; A.dirty = false; A.lostOk = false; toast('اتحفظت التقسيمة ✔'); await adminLoad();
    } catch (m) { if (m === 'ADMIN_LOGIN') return adminLogin('', adminLoad); toast(m === OFFLINE ? 'محتاج نت عشان تحفظ التقسيمة' : m); busy(e.currentTarget, false); }
  };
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

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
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

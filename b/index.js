const API = 'https://idtacademy.pages.dev/api/bincike';
const KEY = 'idt_dauda_v3';
const $ = function (id) { return document.getElementById(id); };
const TOPICS = [
  ['Kasafin kudi', 'budget'], ['FAAC da haraji', 'FAAC OR revenue OR IGR'], ['Bashi', 'loan OR debt'],
  ['Tallafi', 'grant OR donor OR "World Bank" OR UNICEF'], ['Kwangila', 'contract awarded'], ['Ayyuka', 'project billion'],
  ['Albashi da fansho', 'salary OR pension OR gratuity'], ['Tafiye-tafiye', 'foreign trip OR visit abroad'],
  ['Tsaro', 'security funds'], ['Rabon tallafi', 'empowerment OR donates OR distributes'], ['Zarge-zarge', 'fraud OR audit OR corruption OR misappropriation']
];
const CAREER = 'Mukami da shari\'a';
const RELEVANT = /zamfara|dauda lawal|governor lawal|gov\.? lawal/i;
const CHUNK = 8;

function plan() {
  const jobs = ['First Bank director', 'resign OR removed bank', 'EFCC money', 'court acquitted OR discharged', 'Supreme Court EFCC', 'assets OR appointment'].map(function (x) { return { cat: CAREER, q: '"Dauda Lawal" ' + x }; });
  for (let y = 2023; y <= new Date().getFullYear(); y++) {
    TOPICS.forEach(function (t) { jobs.push({ cat: t[0], q: '("Dauda Lawal" OR Zamfara) (' + t[1] + ') ' + y }); });
  }
  return jobs;
}

let state = { queue: plan(), total: 0, items: [], seen: {} };
try { state = JSON.parse(localStorage.getItem(KEY)) || state; } catch (e) {}
if (!state.total) state.total = state.queue.length;
let shown = 10;
let running = false;
let stop = false;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { $('matsayi').textContent = 'Ma\'ajiyar naurar ta cika. Sauke PDF.'; }
}

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

function filtered() {
  const r = $('rukuni').value;
  const w = $('nema').value.toLowerCase();
  return state.items.filter(function (x) { return (!r || x.cat === r) && (!w || (x.taken + ' ' + x.bayani).toLowerCase().includes(w)); })
    .sort(function (a, b) { return (Date.parse(b.kwanan) || 0) - (Date.parse(a.kwanan) || 0); });
}

function render() {
  const list = filtered();
  $('jeri').textContent = '';
  list.slice(0, shown).forEach(function (x, i) {
    const d = el('article', '', 'kati');
    d.append(el('small', (i + 1) + '. ' + x.cat + ' · ' + (x.kwanan || 'ba a san rana ba') + ' · ' + x.kafa), el('h3', x.taken));
    if (x.bayani) d.append(el('p', x.bayani));
    if (x.raw) d.append(el('p', 'Ba a fassara ba tukuna', 'gargadi'));
    if (x.kudi) d.append(el('p', 'Kudi: ' + x.kudi, 'sakamako'));
    if (/^https:\/\//.test(x.url)) {
      const a = el('a', 'Bude labarin');
      a.href = x.url;
      a.target = '_blank';
      a.rel = 'noopener';
      d.append(a);
    }
    $('jeri').append(d);
  });
  const done = state.total - state.queue.length;
  $('bar').max = state.total;
  $('bar').value = done;
  if (!running) $('matsayi').textContent = 'An gama ' + done + ' cikin ' + state.total + ' na bincike. An samu ' + state.items.length + ', ana nuna ' + Math.min(shown, list.length) + ' cikin ' + list.length + '.';
}

function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function call(body) {
  const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ jiha: 'Zamfara' }, body)) });
  const data = await res.json().catch(function () { return {}; });
  if (!res.ok) throw new Error(data.error || 'Kuskure ' + res.status);
  return data;
}

async function structure(heads) {
  try {
    return (await call({ aiki: 'tsara', jerin: heads })).jerin;
  } catch (e) {
    await wait(15000);
    return (await call({ aiki: 'tsara', jerin: heads })).jerin;
  }
}

function addItems(cat, heads, out) {
  heads.forEach(function (h, i) {
    const o = out && out.find(function (x) { return x.n === i + 1; });
    if (o && o.alaka === false) return;
    state.items.push({ cat: cat, kwanan: h.date, kafa: h.source, url: h.url, taken: o ? o.taken : h.title, bayani: o ? o.bayani : '', kudi: o ? o.kudi : '', raw: !o, orig: h.title });
  });
}

async function step() {
  const job = state.queue[0];
  if (!job.pool) {
    $('lodarubutu').textContent = 'Ana neman labarai: ' + job.cat;
    const data = await call({ aiki: 'tushe', q: job.q });
    job.pool = data.items.filter(function (n) {
      if (!RELEVANT.test(n.title) || state.seen[n.url]) return false;
      state.seen[n.url] = 1;
      return true;
    });
    job.pos = 0;
    save();
    await wait(1500);
  }
  if (job.pos < job.pool.length) {
    const heads = job.pool.slice(job.pos, job.pos + CHUNK);
    $('lodarubutu').textContent = job.cat + ': ana shirya ' + (job.pos + 1) + ' zuwa ' + (job.pos + heads.length) + ' cikin ' + job.pool.length;
    let out = null;
    try { out = await structure(heads); } catch (e) { $('matsayi').textContent = 'An ajiye kanun asali, AI ya kasa: ' + e.message.slice(0, 120); }
    addItems(job.cat, heads, out);
    job.pos += CHUNK;
  }
  if (job.pos >= job.pool.length) state.queue.shift();
  save();
  render();
}

async function collect(count) {
  if (running || !state.queue.length) return;
  running = true;
  stop = false;
  let error = '';
  $('loda').hidden = false;
  while (count-- > 0 && state.queue.length && !stop) {
    try {
      await step();
      await wait(2500);
    } catch (e) {
      error = e.message + '. Danna Ci gaba, zai ci gaba daga inda ya tsaya.';
      break;
    }
  }
  running = false;
  $('loda').hidden = true;
  render();
  if (error) $('matsayi').textContent = error;
}

async function translateLeft() {
  if (running) return;
  const left = state.items.filter(function (x) { return x.raw; }).slice(0, CHUNK);
  if (!left.length) { $('matsayi').textContent = 'Babu wanda ya rage'; return; }
  running = true;
  $('loda').hidden = false;
  $('lodarubutu').textContent = 'Ana fassara';
  try {
    const out = await structure(left.map(function (x) { return { title: x.orig, source: x.kafa, date: x.kwanan }; }));
    left.forEach(function (x, i) {
      const o = out.find(function (y) { return y.n === i + 1; });
      if (!o) return;
      x.taken = o.taken;
      x.bayani = o.bayani;
      x.kudi = o.kudi;
      x.raw = false;
      if (o.alaka === false) x.cat = '';
    });
    state.items = state.items.filter(function (x) { return x.cat; });
    save();
  } catch (e) { $('matsayi').textContent = e.message.slice(0, 200); }
  running = false;
  $('loda').hidden = true;
  render();
}

[''].concat(CAREER, TOPICS.map(function (t) { return t[0]; })).forEach(function (c) {
  const o = el('option', c || 'Duka');
  o.value = c;
  $('rukuni').append(o);
});
$('ci').onclick = function () { collect(3); };
$('duka').onclick = function () { collect(Infinity); };
$('tsaya').onclick = $('boye').onclick = function () { stop = true; };
$('fassara').onclick = translateLeft;
$('rukuni').onchange = $('nema').oninput = function () { shown = 10; render(); };
$('kara').onclick = function () {
  shown += 10;
  if (shown > filtered().length) collect(2);
  render();
};
$('pdf').onclick = function () { shown = filtered().length; render(); window.print(); };
$('kwafi').onclick = function () {
  const text = filtered().map(function (x) { return (x.kwanan || '') + ' | ' + x.kafa + ' | ' + x.taken + ' | ' + x.bayani + ' | ' + (x.kudi || '') + ' | ' + x.url; }).join('\n');
  navigator.clipboard.writeText(text).then(function () { $('matsayi').textContent = 'An kwafa'; }, function () { $('matsayi').textContent = 'An kasa kwafa'; });
};
$('goge').onclick = function () {
  if (!this.dataset.ok) { this.dataset.ok = '1'; this.textContent = 'Danna a sake don gogewa'; return; }
  stop = true;
  try { localStorage.removeItem(KEY); } catch (e) {}
  location.reload();
};
render();

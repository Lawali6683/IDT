const API = 'https://idtacademy.pages.dev/api/bincike';
const KEY = 'idt_dauda_v1';
const $ = function (id) { return document.getElementById(id); };
const CAREER = 'Mukami da shari\'a';
const TOPICS = [
  ['Kasafin kudi', 'budget'], ['FAAC da haraji', 'FAAC OR revenue OR IGR'], ['Bashi', 'loan OR debt'],
  ['Tallafi', 'grant OR donor OR "World Bank" OR UNICEF'], ['Kwangila', 'contract awarded'], ['Ayyuka', 'project billion'],
  ['Albashi da fansho', 'salary OR pension OR gratuity'], ['Tafiye-tafiye', 'foreign trip OR visit abroad'],
  ['Tsaro', 'security funds'], ['Rabon tallafi', 'empowerment OR donates OR distributes'], ['Zarge-zarge', 'fraud OR audit OR corruption OR misappropriation']
];
const HISTORY = ['"Dauda Lawal" First Bank director', '"Dauda Lawal" resign OR removed bank', '"Dauda Lawal" EFCC money', '"Dauda Lawal" court acquitted OR discharged', '"Dauda Lawal" Appeal Court OR Supreme Court EFCC', '"Dauda Lawal" assets OR adviser OR appointment'];

function plan() {
  const out = HISTORY.map(function (q) { return [CAREER, q]; });
  const end = new Date(Date.now() + 86400000);
  let from = new Date('2023-05-29');
  while (from < end) {
    const to = new Date(from);
    to.setMonth(to.getMonth() + 6);
    const range = ' after:' + from.toISOString().slice(0, 10) + ' before:' + (to < end ? to : end).toISOString().slice(0, 10);
    TOPICS.forEach(function (t) { out.push([t[0], '("Dauda Lawal" OR Zamfara) (' + t[1] + ')' + range]); });
    from = to;
  }
  return out;
}

let state = { queue: plan(), total: 0, items: [] };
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

function amounts(t) {
  return (t.match(/(₦|\$|\bN)\s?\d[\d,.]*\s?(trillion|billion|million|trn|bn|m\b)?|\b\d[\d,.]*\s?(billion|million)\s(naira|dollars?)/gi) || []).join(', ');
}

function filtered() {
  const r = $('rukuni').value;
  const w = $('nema').value.toLowerCase();
  return state.items.filter(function (x) { return (!r || x.cat === r) && (!w || (x.title + ' ' + (x.ha || '')).toLowerCase().includes(w)); })
    .sort(function (a, b) { return (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0); });
}

function render() {
  const list = filtered();
  $('jeri').textContent = '';
  list.slice(0, shown).forEach(function (x, i) {
    const d = el('article', '', 'kati');
    const a = el('a', 'Bude labarin');
    if (/^https:\/\//.test(x.url)) a.href = x.url;
    a.target = '_blank';
    a.rel = 'noopener';
    const money = amounts(x.title);
    d.append(el('small', (i + 1) + '. ' + x.cat + ' · ' + x.date + ' · ' + x.source), el('h3', x.ha || x.title));
    if (x.ha) d.append(el('p', x.title));
    if (money) d.append(el('p', 'Kudin da aka ambata: ' + money, 'sakamako'));
    d.append(a);
    $('jeri').append(d);
  });
  const done = state.total - state.queue.length;
  $('bar').max = state.total;
  $('bar').value = done;
  if (!running) $('matsayi').textContent = 'An bincika ' + done + ' cikin ' + state.total + '. An samu ' + state.items.length + ', ana nuna ' + Math.min(shown, list.length) + ' cikin ' + list.length + '.';
}

async function call(body) {
  const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ jiha: 'Zamfara' }, body)) });
  const data = await res.json().catch(function () { return {}; });
  if (!res.ok) throw new Error(data.error || 'Kuskure ' + res.status);
  return data;
}

async function collect(count) {
  if (running) return;
  running = true;
  stop = false;
  let error = '';
  while (count-- > 0 && state.queue.length && !stop) {
    const job = state.queue[0];
    $('matsayi').textContent = 'Ana tattarawa: ' + job[0] + ' (saura ' + state.queue.length + ')';
    try {
      const data = await call({ aiki: 'labarai', tambaya: job[1] });
      data.items.forEach(function (n) {
        if (!/zamfara|dauda lawal|governor lawal|gov\.? lawal/i.test(n.title)) return;
        if (state.items.some(function (x) { return x.title === n.title; })) return;
        state.items.push({ cat: job[0], title: n.title, url: n.url, date: n.date, source: n.source });
      });
      if (state.queue[0] === job) state.queue.shift();
      save();
      render();
    } catch (e) {
      error = e.message + '. Danna Ci gaba.';
      break;
    }
  }
  running = false;
  render();
  if (error) $('matsayi').textContent = error;
}

[''].concat(CAREER, TOPICS.map(function (t) { return t[0]; })).forEach(function (c) {
  const o = el('option', c || 'Duka');
  o.value = c;
  $('rukuni').append(o);
});
$('ci').onclick = function () { collect(6); };
$('duka').onclick = function () { collect(Infinity); };
$('tsaya').onclick = function () { stop = true; };
$('rukuni').onchange = $('nema').oninput = function () { shown = 10; render(); };
$('kara').onclick = function () {
  shown += 10;
  if (shown > filtered().length) collect(6);
  render();
};
$('fassara').onclick = async function () {
  const need = filtered().slice(0, shown).filter(function (x) { return !x.ha; }).slice(0, 10);
  if (!need.length) return;
  this.disabled = true;
  $('matsayi').textContent = 'Ana fassara...';
  try {
    const data = await call({ aiki: 'fassara', jerin: need.map(function (x) { return x.title; }) });
    need.forEach(function (x, i) { x.ha = data.jerin[i] || ''; });
    save();
    render();
  } catch (e) { $('matsayi').textContent = e.message; }
  this.disabled = false;
};
$('pdf').onclick = function () { shown = filtered().length; render(); window.print(); };
$('kwafi').onclick = function () {
  const text = filtered().map(function (x) { return x.date + ' | ' + x.source + ' | ' + (x.ha || x.title) + ' | ' + x.url; }).join('\n');
  navigator.clipboard.writeText(text).then(function () { $('matsayi').textContent = 'An kwafa'; }, function () { $('matsayi').textContent = 'An kasa kwafa'; });
};
$('goge').onclick = function () {
  if (!this.dataset.ok) { this.dataset.ok = '1'; this.textContent = 'Danna a sake don gogewa'; return; }
  stop = true;
  try { localStorage.removeItem(KEY); } catch (e) {}
  location.reload();
};
render();
if (!state.items.length) collect(6);

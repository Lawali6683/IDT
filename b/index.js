const API = 'https://idtacademy.pages.dev/api/bincike';
const KEY = 'idt_dauda_v2';
const $ = function (id) { return document.getElementById(id); };
const TOPICS = [
  ['Mukami da shari\'a', 'tarihin aikinsa na banki, dalilin barin aiki, shari\'o\'in EFCC da sakamakon kotu'],
  ['Kasafin kudi', 'kasafin kudin Zamfara, kudin da aka ware da wanda aka kashe'],
  ['FAAC da haraji', 'kudin FAAC da harajin cikin gida (IGR) na Zamfara'],
  ['Bashi', 'bashin da Zamfara ta karba ko ta dauka'],
  ['Tallafi', 'tallafi daga kasashen waje, Bankin Duniya, UNICEF, kungiyoyi da gwamnatin tarayya'],
  ['Kwangila', 'kwangilolin da aka bayar: kamfani, kudi, wuri, ranar gamawa'],
  ['Ayyuka', 'ayyukan da aka yi a kananan hukumomi da kudinsu'],
  ['Albashi da fansho', 'albashi, fansho, giratuti da biyan ma\'aikata'],
  ['Tafiye-tafiye', 'tafiye-tafiyen gwamna zuwa kasashen waje da kudinsu'],
  ['Tsaro', 'kudin tsaro da yadda aka kashe su'],
  ['Rabon tallafi', 'rabon kayan tallafi, karfafawa da kudin da aka ba mutane'],
  ['Zarge-zarge', 'zargin almundahana, rahoton bincike ko binciken kudi da martanin gwamna']
];
const MAX_ROUNDS = 4;

let state = { stage: 0, rounds: 0, items: [] };
try { state = JSON.parse(localStorage.getItem(KEY)) || state; } catch (e) {}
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
    d.append(el('small', (i + 1) + '. ' + x.cat + ' · ' + (x.kwanan || 'ba a san rana ba') + ' · ' + x.kafa), el('h3', x.taken), el('p', x.bayani));
    if (x.kudi) d.append(el('p', 'Kudi: ' + x.kudi, 'sakamako'));
    if (/^https:\/\//.test(x.url)) {
      const a = el('a', 'Bude hujja');
      a.href = x.url;
      a.target = '_blank';
      a.rel = 'noopener';
      d.append(a);
    } else {
      d.append(el('p', 'Ba a tabbatar da tushe ba: a nemo shi da hannu.', 'gargadi'));
    }
    $('jeri').append(d);
  });
  $('bar').max = TOPICS.length;
  $('bar').value = state.stage;
  if (!running) $('matsayi').textContent = state.stage >= TOPICS.length ? 'An kammala dukkan rukunai ' + TOPICS.length + '. An samu ' + state.items.length + '.' : 'Rukuni ' + (state.stage + 1) + ' cikin ' + TOPICS.length + '. An samu ' + state.items.length + ', ana nuna ' + Math.min(shown, list.length) + ' cikin ' + list.length + '.';
}

async function call(body) {
  const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ jiha: 'Zamfara' }, body)) });
  const data = await res.json().catch(function () { return {}; });
  if (!res.ok) throw new Error(data.error || 'Kuskure ' + res.status);
  return data;
}

function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function collect(count) {
  if (running) return;
  running = true;
  stop = false;
  let error = '';
  $('loda').hidden = false;
  while (count-- > 0 && state.stage < TOPICS.length && !stop) {
    const t = TOPICS[state.stage];
    $('matsayi').textContent = 'Ana bincike: ' + t[0] + ' (zagaye ' + (state.rounds + 1) + ')';
    $('lodarubutu').textContent = $('matsayi').textContent;
    try {
      const mine = state.items.filter(function (x) { return x.cat === t[0]; });
      const data = await call({ aiki: 'tattara', rukuni: t[0], bayani: t[1], daga: '2023-05-29', an_samu: mine.map(function (x) { return x.taken; }) });
      let added = 0;
      data.jerin.forEach(function (n) {
        if (!n.taken || mine.some(function (x) { return x.taken === n.taken; })) return;
        state.items.push(Object.assign({ cat: t[0] }, n));
        added++;
      });
      state.rounds++;
      if (data.kammala || !added || state.rounds >= MAX_ROUNDS) { state.stage++; state.rounds = 0; }
      save();
      render();
      await wait(3000);
    } catch (e) {
      error = e.message + '. Danna Ci gaba.';
      break;
    }
  }
  running = false;
  $('loda').hidden = true;
  render();
  if (error) $('matsayi').textContent = error;
}

[''].concat(TOPICS.map(function (t) { return t[0]; })).forEach(function (c) {
  const o = el('option', c || 'Duka');
  o.value = c;
  $('rukuni').append(o);
});
$('ci').onclick = function () { collect(1); };
$('duka').onclick = function () { collect(Infinity); };
$('tsaya').onclick = function () { stop = true; };
$('boye').onclick = function () { stop = true; };
$('rukuni').onchange = $('nema').oninput = function () { shown = 10; render(); };
$('kara').onclick = function () {
  shown += 10;
  if (shown > filtered().length) collect(1);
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

const API = 'https://idtacademy.pages.dev/api/bincike';
const JIHOHI = 'Abia,Adamawa,Akwa Ibom,Anambra,Bauchi,Bayelsa,Benue,Borno,Cross River,Delta,Ebonyi,Edo,Ekiti,Enugu,Gombe,Imo,Jigawa,Kaduna,Kano,Katsina,Kebbi,Kogi,Kwara,Lagos,Nasarawa,Niger,Ogun,Ondo,Osun,Oyo,Plateau,Rivers,Sokoto,Taraba,Yobe,Zamfara,FCT'.split(',');
let KEY = 'idt_Zamfara';
const SASSA = [
  ['kudaden','Kudaden shiga: FAAC, haraji (IGR) na wata da shekara'],
  ['tallafi','Tallafin kasashen waje da sauran tallafi'],
  ['kasafi','Kasafin kudi, yadda aka raba su da abin da ya rage'],
  ['lg','Ayyuka da kudin kowace karamar hukuma'],
  ['kwangila','Kwangiloli: kamfani, kudi, wuri, ranar gamawa, yarjejeniya da halin aikin'],
  ['tafiya','Tafiye-tafiyen gwamna zuwa waje da kudinsu'],
  ['tarihi','Mukaman da gwamna ya rike, barin aiki, shari\'o\'i da zarge-zarge'],
  ['mizani','Mizani: abin da aka yi da kyau da wanda ake suka, da hujjojin kowanne']
];
const $ = function (id) { return document.getElementById(id); };
const FIELDS = ['daga','gwamna','links','kudi','mutane','kaso'];
function blank() { return { fields: {}, parts: {}, photo: '', items: [], sources: [] }; }
let state = blank();
let ctrl = null;

function load() {
  state = blank();
  FIELDS.forEach(function (f) { $(f).value = f === 'kaso' ? '100' : ''; });
  try { state = Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  FIELDS.forEach(function (f) { if (state.fields[f] !== undefined) $(f).value = state.fields[f]; });
}

function save() {
  FIELDS.forEach(function (f) { state.fields[f] = $(f).value; });
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { $('matsayi').textContent = 'An kasa ajiyewa a naurar'; }
}

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

function links(list) {
  const ol = el('ol');
  (list || []).forEach(function (x) {
    if (!/^https?:\/\//i.test(x.url)) return;
    const a = el('a', x.title || x.url);
    a.href = x.url;
    a.target = '_blank';
    a.rel = 'noopener';
    const li = el('li');
    li.append(a);
    ol.append(li);
  });
  return ol;
}

function send(options) {
  return fetch(API, options).catch(function (e) {
    if (e.name === 'AbortError') throw e;
    throw new Error('An kasa isa ga API. Duba intanet, deploy, da adireshin shafin');
  });
}

function loading(text) {
  $('loda').hidden = !text;
  $('loda').lastElementChild.textContent = text || '';
}

async function ask(extra) {
  const res = await send({
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(Object.assign({ jiha: $('jiha').value, daga: $('daga').value, gwamna: $('gwamna').value, links: $('links').value }, extra))
  });
  const data = await res.json().catch(function () { return {}; });
  if (!res.ok) throw new Error(data.error || 'Kuskure ' + res.status);
  return data;
}

function money(n, c) {
  return n.toLocaleString('en-NG') + ' (' + (c === 'USD' ? 'Dala ' : 'Naira ') + kalma(Math.floor(n)) + ')';
}

function cards() {
  const box = $('kudade');
  box.textContent = '';
  state.items.forEach(function (it) {
    const k = Number(it.kudi);
    if (!(k > 0)) return;
    const d = el('div', '', 'kati');
    const price = el('input');
    price.type = 'number';
    price.value = it.farashi || '';
    const lab = el('label', 'Farashin abu daya ko kason mutum daya');
    lab.append(price);
    const btn = el('button', 'Nawa za su amfana?');
    const out = el('p', '', 'sakamako');
    btn.onclick = function () {
      const p = Number(price.value);
      if (!(p > 0)) { out.textContent = 'Saka farashin abu daya'; return; }
      const n = Math.floor(k / p);
      const c = Number(it.an_ce);
      out.textContent = 'Mutum ' + n.toLocaleString('en-NG') + ' (' + kalma(n) + ') za su iya amfana.' + (c > 0 ? ' An ce: ' + c.toLocaleString('en-NG') + '. Bambanci: ' + Math.abs(n - c).toLocaleString('en-NG') + '.' : '');
    };
    d.append(el('h3', it.manufa), el('p', (it.mai_bayarwa || '') + ': ' + money(k, it.kudin)), el('p', 'Wuri: ' + (it.wuri || 'ba a sani ba')), el('p', 'Tabbaci: ' + (it.tabbaci || 'Ba a tabbatar ba')), lab, btn, out);
    box.append(d);
  });
  if (state.items.length) box.append(el('strong', 'Hujjoji'), links(state.sources));
}

async function busy(btn, msg, job) {
  btn.disabled = true;
  if (btn.nextElementSibling && btn.nextElementSibling.className === 'gargadi') btn.nextElementSibling.remove();
  loading(msg);
  $('matsayi').textContent = msg;
  try { await job(); $('matsayi').textContent = 'An gama'; }
  catch (e) { $('matsayi').textContent = e.message; alertBox(btn, e.message); }
  btn.disabled = false;
  loading('');
}

function alertBox(node, text) {
  if (node.nextElementSibling && node.nextElementSibling.className === 'gargadi') node.nextElementSibling.remove();
  node.after(el('p', text, 'gargadi'));
}

function fill() {
  const j = $('jiha').value;
  busy($('cika'), 'Ana neman bayanan ' + j, async function () {
    const r = await ask({ aiki: 'bayani' });
    if (j !== $('jiha').value) return;
    ['daga', 'gwamna', 'mutane'].forEach(function (f) { if (r.json[f]) $(f).value = r.json[f]; });
    $('tushe').textContent = '';
    $('tushe').append(el('strong', 'Tushen bayanai (a tabbatar)'), links(r.sources));
    save();
    rabo();
    render();
  });
}

function shrink(file, max) {
  return createImageBitmap(file).then(function (img) {
    const c = document.createElement('canvas');
    const s = Math.min(1, max / Math.max(img.width, img.height));
    c.width = img.width * s;
    c.height = img.height * s;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  });
}

function render() {
  const box = $('sassa');
  box.textContent = '';
  let done = 0;
  SASSA.concat([['takarda', 'Bayanan takardu da link']]).forEach(function (s) {
    const p = state.parts[s[0]];
    if (!p) return;
    if (s[0] !== 'takarda') done++;
    const d = el('div', '', 'sashe');
    d.append(el('h3', s[1]), el('div', p.text, 'rubutu'));
    const ol = el('ol');
    p.sources.forEach(function (x) {
      if (!/^https?:\/\//i.test(x.url)) return;
      const a = el('a', x.title || x.url);
      a.href = x.url;
      a.target = '_blank';
      a.rel = 'noopener';
      const li = el('li');
      li.append(a);
      ol.append(li);
    });
    d.append(el('strong', 'Hujjoji'), ol);
    box.append(d);
  });
  $('bar').value = done;
  $('take').textContent = 'Rahoton bincike: Jihar ' + $('jiha').value;
  $('kwanan').textContent = 'Daga ' + $('daga').value + ' zuwa ' + new Date().toISOString().slice(0, 10) + ($('gwamna').value ? '. Gwamna: ' + $('gwamna').value : '');
  $('fuska').hidden = !state.photo;
  if (state.photo) $('fuska').src = state.photo;
}

async function run() {
  if (ctrl) return;
  if (!$('daga').value) { $('matsayi').textContent = 'Cika ranar farawa tukuna'; return; }
  ctrl = new AbortController();
  $('fara').disabled = $('ci').disabled = true;
  save();
  try {
    for (const s of SASSA) {
      if (state.parts[s[0]]) continue;
      $('matsayi').textContent = 'Ana binciken: ' + s[1];
      loading('Ana binciken: ' + s[1]);
      const res = await send({
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ jiha: $('jiha').value, daga: $('daga').value, gwamna: $('gwamna').value, links: $('links').value, sashe: s[1] }),
        signal: ctrl.signal
      });
      const data = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(data.error || 'Kuskure ' + res.status);
      state.parts[s[0]] = { text: data.text, sources: data.sources };
      save();
      render();
    }
    $('matsayi').textContent = 'An kammala bincike';
  } catch (e) {
    $('matsayi').textContent = (e.name === 'AbortError' ? 'An tsayar' : e.message) + '. Danna Ci gaba.';
  }
  ctrl = null;
  loading('');
  $('fara').disabled = $('ci').disabled = false;
}

const D = ['','ɗaya','biyu','uku','huɗu','biyar','shida','bakwai','takwas','tara'];
const G = ['','goma','ashirin','talatin','arba\'in','hamsin','sittin','saba\'in','tamanin','casa\'in'];

function kalma(n) {
  if (n === 0) return 'sifili';
  const big = [[1e12,'tiriliyan'],[1e9,'biliyan'],[1e6,'miliyan'],[1e3,'dubu'],[100,'ɗari']];
  for (const b of big) {
    if (n >= b[0]) {
      const q = Math.floor(n / b[0]);
      const r = n % b[0];
      const head = b[1] + (q === 1 && b[0] === 100 ? '' : ' ' + kalma(q));
      return head + (r ? ' da ' + kalma(r) : '');
    }
  }
  if (n < 10) return D[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return G[t] + (u ? (t === 1 ? ' sha ' : ' da ') + D[u] : '');
}

function rabo() {
  const k = Number($('kudi').value);
  const m = Number($('mutane').value);
  const p = Number($('kaso').value);
  if (!(k > 0 && m >= 1 && p >= 0 && p <= 100)) { $('rabo').textContent = ''; return; }
  const v = Math.floor(k * p / 100 / m);
  $('rabo').textContent = 'Kowa zai samu ' + v.toLocaleString('en-NG') + ' (Naira ' + kalma(v) + ')';
}

$('fara').onclick = function () {
  if (Object.keys(state.parts).length && !this.dataset.ok) { this.dataset.ok = '1'; this.textContent = 'Danna a sake: a fara sabo'; return; }
  delete this.dataset.ok;
  this.textContent = 'Fara bincike';
  state.parts = {};
  render();
  run();
};
$('ci').onclick = run;
$('tsaya').onclick = function () { if (ctrl) ctrl.abort(); };
$('pdf').onclick = function () { window.print(); };
$('kwafi').onclick = function () {
  navigator.clipboard.writeText($('rahoto').innerText).then(function () { $('matsayi').textContent = 'An kwafa'; }, function () { $('matsayi').textContent = 'An kasa kwafa'; });
};
$('goge').onclick = function () {
  if (!this.dataset.ok) { this.dataset.ok = '1'; this.textContent = 'Danna a sake don gogewa'; return; }
  if (ctrl) ctrl.abort();
  try { localStorage.removeItem(KEY); } catch (e) {}
  location.reload();
};
$('hoto').onchange = function () {
  const f = this.files[0];
  if (!f) return;
  createImageBitmap(f).then(function (img) {
    const c = document.createElement('canvas');
    const s = Math.min(1, 400 / Math.max(img.width, img.height));
    c.width = img.width * s;
    c.height = img.height * s;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    state.photo = c.toDataURL('image/jpeg', 0.8);
    save();
    render();
  });
};
FIELDS.forEach(function (f) { $(f).addEventListener('input', function () { save(); rabo(); render(); }); });
JIHOHI.forEach(function (j) { $('jiha').append(el('option', j)); });
try { $('jiha').value = localStorage.getItem('idt_jiha') || 'Zamfara'; } catch (e) { $('jiha').value = 'Zamfara'; }
function open_state() {
  KEY = 'idt_' + $('jiha').value;
  try { localStorage.setItem('idt_jiha', $('jiha').value); } catch (e) {}
  load();
  if (!$('daga').value && $('jiha').value === 'Zamfara') $('daga').value = '2023-05-29';
  $('tushe').textContent = '';
  $('hukunci').textContent = '';
  cards();
  render();
  rabo();
}
$('jiha').onchange = function () {
  if (ctrl) ctrl.abort();
  open_state();
  if (!$('gwamna').value) fill();
};
$('cika').onclick = fill;
$('nemo').onclick = function () {
  const j = $('jiha').value;
  busy(this, 'Ana neman kudade', async function () {
    const r = await ask({ aiki: 'kudi' });
    if (j !== $('jiha').value) return;
    state.items = r.json.jerin || [];
    state.sources = r.sources;
    save();
    cards();
  });
};
$('shaida').onchange = function () {
  const f = this.files[0];
  if (!f) return;
  const input = this;
  busy(input, 'Ana duba hoton', async function () {
    const img = await shrink(f, 1200);
    const r = await ask({ aiki: 'hoto', hoto: img.split(',')[1] });
    $('hukunci').textContent = r.text;
    $('hukunci').append(links(r.sources));
  });
};
open_state();
$('karanta').onclick = function () {
  const btn = this;
  const f = $('takarda').files[0];
  const j = $('jiha').value;
  busy(btn, 'Ana karanta takarda', async function () {
    if (!f && !$('links').value.trim()) throw new Error('Saka link ko zabi PDF tukuna');
    if (f && f.size > 10485760) throw new Error('PDF ya wuce 10MB');
    const data = f ? await new Promise(function (ok, no) {
      const r = new FileReader();
      r.onload = function () { ok(r.result.split(',')[1]); };
      r.onerror = function () { no(new Error('An kasa karanta fayil')); };
      r.readAsDataURL(f);
    }) : '';
    const r = await ask({ aiki: 'karanta', fayil: data });
    if (j !== $('jiha').value) return;
    state.parts.takarda = { text: r.text, sources: r.sources };
    save();
    render();
    $('rahoto').scrollIntoView();
  });
};

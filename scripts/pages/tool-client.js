// Net hesaplayıcı davranışı (tarayıcı). Derlemede src/lib/netCalc.js (export'suz) ile birleştirilip tek dosya olur: /arac/net.<özet>.js
// Bu dosyada netCalc.js içindeki EXAMS, calcExam, calcGeneric, formatNet doğrudan kullanılır (aynı kapsam). Dış bağımlılık yok.
const STORE_KEY = 'core_netcalc_v1';

function loadAll() {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch (e) {
    return {};
  }
}
function saveAll(all) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(all));
  } catch (e) {}
}
const cleanVal = (v) => (typeof v === 'string' && /^\d{0,4}$/.test(v) ? v : '');

const errText = (code, count) => (code === 'over' ? `Doğru ve yanlış toplamı en fazla ${count} olabilir.` : code === 'invalid' ? 'Yalnızca 0 ya da pozitif bir tam sayı yaz.' : '');

function setErr(el, text) {
  if (!el) return;
  if (el.textContent !== text) el.textContent = text;
  el.hidden = !text;
}
function setText(el, text) {
  if (el && el.textContent !== text) el.textContent = text;
}
function markInvalid(inputs, on) {
  inputs.forEach((i) => (on ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')));
}

function readExam(form) {
  const vals = {};
  form.querySelectorAll('fieldset[data-sec]').forEach((fs) => {
    vals[fs.getAttribute('data-sec')] = { c: fs.querySelector('[data-f="c"]').value, w: fs.querySelector('[data-f="w"]').value };
  });
  return vals;
}

function renderExam(form) {
  const exam = EXAMS[form.getAttribute('data-exam')];
  const r = calcExam(exam, readExam(form));
  r.sections.forEach((s) => {
    const fs = form.querySelector(`fieldset[data-sec="${s.id}"]`);
    if (!fs) return;
    setErr(fs.querySelector('.nc-err'), errText(s.error, s.count));
    markInvalid(fs.querySelectorAll('input'), Boolean(s.error));
    const ok = s.used && !s.error;
    setText(fs.querySelector('[data-out="blank"]'), ok ? String(s.blank) : '–');
    setText(fs.querySelector('[data-out="net"]'), ok ? formatNet(s.net) : '–');
  });
  setText(form.querySelector('[data-out="total"]'), formatNet(r.net));
  let sum = r.anyUsed ? `Doğru ${r.correct} · Yanlış ${r.wrong} · Boş ${r.blank}` : 'Henüz bir şey girmedin.';
  if (!r.ok) sum += ' (Hatalı satırlar toplama katılmadı)';
  setText(form.querySelector('[data-out="summary"]'), sum);
  return r;
}

function renderGeneric(form) {
  const f = (n) => form.querySelector(`[data-f="${n}"]`);
  const r = calcGeneric({ total: f('total').value, c: f('c').value, w: f('w').value, denom: f('denom').value });
  const ok = r.used && !r.error;
  setErr(form.querySelector('.nc-err'), r.error === 'over' ? `Doğru ve yanlış toplamı en fazla ${r.total} olabilir.` : r.error ? errText('invalid') : '');
  markInvalid(form.querySelectorAll('input[data-f]'), Boolean(r.error));
  setText(form.querySelector('[data-out="blank"]'), ok ? String(r.blank) : '–');
  setText(form.querySelector('[data-out="percent"]'), ok ? `%${formatNet(r.percent)}` : '–');
  setText(form.querySelector('[data-out="total"]'), ok ? formatNet(r.net) : '0');
  setText(form.querySelector('[data-out="summary"]'), ok ? `${r.total} soruda doğru ${r.c} · yanlış ${r.w} · boş ${r.blank}` : 'Henüz bir şey girmedin.');
  return r;
}

function snapshot(form) {
  if (form.getAttribute('data-exam') === 'generic') {
    const o = {};
    form.querySelectorAll('[data-f]').forEach((el) => (o[el.getAttribute('data-f')] = el.value));
    return o;
  }
  return readExam(form);
}

function restore(form, saved) {
  if (!saved || typeof saved !== 'object') return;
  if (form.getAttribute('data-exam') === 'generic') {
    form.querySelectorAll('[data-f]').forEach((el) => {
      const k = el.getAttribute('data-f');
      if (k === 'denom') {
        if (['0', '2', '3', '4', '5'].includes(saved.denom)) el.value = saved.denom;
      } else el.value = cleanVal(saved[k]);
    });
    return;
  }
  form.querySelectorAll('fieldset[data-sec]').forEach((fs) => {
    const v = saved[fs.getAttribute('data-sec')];
    if (!v) return;
    fs.querySelector('[data-f="c"]').value = cleanVal(v.c);
    fs.querySelector('[data-f="w"]').value = cleanVal(v.w);
  });
}

function init(form) {
  const id = form.getAttribute('data-exam');
  const render = () => (id === 'generic' ? renderGeneric(form) : renderExam(form));
  restore(form, loadAll()[id]);
  render();
  const onChange = () => {
    render();
    const all = loadAll();
    all[id] = snapshot(form);
    saveAll(all);
  };
  form.addEventListener('input', onChange);
  form.addEventListener('change', onChange);
  const clear = form.querySelector('[data-act="clear"]');
  if (clear) {
    clear.addEventListener('click', () => {
      form.querySelectorAll('input').forEach((i) => (i.value = ''));
      const sel = form.querySelector('select');
      if (sel) sel.value = '4';
      const all = loadAll();
      delete all[id];
      saveAll(all);
      render();
      const first = form.querySelector('input');
      if (first) first.focus();
    });
  }
  form.setAttribute('data-ready', '1');
}

document.querySelectorAll('form.nc[data-exam]').forEach(init);

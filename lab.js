'use strict';
const variants = ['desktop-css', 'adaptive-css', 'desktop-less', 'adaptive-less'];
const labels = { 'desktop-css': 'Десктоп + CSS', 'adaptive-css': 'Адаптив + CSS', 'desktop-less': 'Десктоп + Less', 'adaptive-less': 'Адаптив + Less' };
const median = values => { const a = [...values].sort((a, b) => a - b); const i = Math.floor(a.length / 2); return a.length ? (a.length % 2 ? a[i] : (a[i - 1] + a[i]) / 2) : null; };
const fmt = n => n == null ? '—' : n.toFixed(2);
let dataset = { samples: [] };
let busy = false;
let stop = false;
try { const stored = JSON.parse(localStorage.getItem('task6-results') || 'null'); if (stored) dataset = stored; } catch {}
function render() {
  document.querySelector('#raw-results').textContent = JSON.stringify(dataset, null, 2);
  const rows = [];
  for (const width of [1440, 390]) for (const variant of variants) {
    const own = dataset.samples.filter(s => !s.warmup && s.width === width && s.result.variant === variant && s.result.status === 'ok');
    if (!own.length) continue;
    const data = own.map(s => s.result);
    rows.push('<tr><td>' + width + '</td><td>' + labels[variant] + '</td><td>' + data.length + '</td><td>' + fmt(median(data.map(r => r.domContentLoaded))) + '</td><td>' + fmt(median(data.map(r => r.load))) + '</td><td>' + fmt(median(data.map(r => r.stylesReady))) + '</td><td>' + fmt(median(data.map(r => r.rendered))) + '</td><td>' + fmt(Math.min(...data.map(r => r.rendered))) + '–' + fmt(Math.max(...data.map(r => r.rendered))) + '</td></tr>');
  }
  if (rows.length) document.querySelector('#summary').innerHTML = rows.join('');
  const contrasts = [];
  for (const width of [1440, 390]) for (const layout of ['desktop', 'adaptive']) {
    const css = dataset.samples.filter(s => !s.warmup && s.width === width && s.result.variant === layout + '-css' && s.result.status === 'ok').map(s => s.result.rendered);
    const less = dataset.samples.filter(s => !s.warmup && s.width === width && s.result.variant === layout + '-less' && s.result.status === 'ok').map(s => s.result.rendered);
    if (css.length && less.length) contrasts.push(width + 'px, ' + (layout === 'desktop' ? 'десктоп' : 'адаптив') + ': Less − CSS = ' + fmt(median(less) - median(css)) + ' мс');
  }
  if (contrasts.length) document.querySelector('#conclusion').textContent = contrasts.join('. ') + '. Это разницы медиан текущей серии, без утверждения о статистической значимости. Полные выводы — в отчёте.';
}
function save() { try { localStorage.setItem('task6-results', JSON.stringify(dataset)); } catch {} render(); }
function sample(variant, width, pass) {
  const run = dataset.session + '-' + width + '-' + pass + '-' + variant;
  const label = (pass ? 'Повтор ' + pass + '/5' : 'Прогрев') + ': ' + width + 'px, ' + labels[variant];
  document.querySelector('#current').textContent = label;
  document.querySelector('#status').textContent = label;
  document.querySelector('#monitor').scrollIntoView({ block: 'start' });
  const frame = document.createElement('iframe'); frame.width = width; frame.height = 900; frame.style.width = width + 'px'; frame.title = label;
  return new Promise(resolve => {
    const timer = setTimeout(() => { window.removeEventListener('message', receive); frame.remove(); resolve({ variant, status: 'error', error: 'Нет результата за 60 секунд' }); }, 60000);
    function receive(event) {
      if (event.origin !== location.origin || event.source !== frame.contentWindow || event.data?.source !== 'task6-timing' || event.data.result.run !== run) return;
      clearTimeout(timer); window.removeEventListener('message', receive); resolve(event.data.result);
    }
    window.addEventListener('message', receive);
    frame.src = variant + '.html?run=' + encodeURIComponent(run);
    document.querySelector('#frame-slot').replaceChildren(frame);
  });
}
document.querySelector('#run').addEventListener('click', async () => {
  if (busy) return;
  busy = true; stop = false;
  document.querySelector('#run').disabled = true; document.querySelector('#stop').disabled = false;
  dataset = { session: 'task6-' + Date.now(), startedAt: new Date().toISOString(), origin: location.origin, baseUrl: new URL('./', location.href).href, userAgent: navigator.userAgent, hardwareConcurrency: navigator.hardwareConcurrency, deviceMemory: navigator.deviceMemory || null, dpr: devicePixelRatio, repeats: 5, warmups: 1, widths: [1440, 390], frameHeight: 900, lessVersion: '4.2.2', lessCompiledCache: false, httpCache: 'normal warmed cache; not cleared', samples: [] };
  try {
    dataset.build = await fetch('build-manifest.json').then(r => r.json());
    for (const width of [1440, 390]) {
      for (let pass = 0; pass <= 5 && !stop; pass++) {
        const order = variants.slice(pass % 4).concat(variants.slice(0, pass % 4));
        for (const variant of order) {
          if (stop) break;
          const result = await sample(variant, width, pass);
          dataset.samples.push({ width, pass, warmup: pass === 0, order: order.indexOf(variant), result }); save();
        }
      }
      if (stop) break;
    }
    dataset.finishedAt = new Date().toISOString(); dataset.stopped = stop; save();
    document.querySelector('#status').textContent = stop ? 'Серия остановлена; результаты сохранены.' : 'Серия завершена; результаты сохранены.';
  } catch (error) { dataset.error = error.message; save(); document.querySelector('#status').textContent = error.message; }
  finally { busy = false; document.querySelector('#run').disabled = false; document.querySelector('#stop').disabled = true; document.querySelector('#frame-slot').replaceChildren(); }
});
document.querySelector('#stop').addEventListener('click', () => { stop = true; document.querySelector('#status').textContent = 'Остановка после текущего опыта…'; });
document.querySelector('#export').addEventListener('click', () => {
  const link = document.createElement('a'); const url = URL.createObjectURL(new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' }));
  link.href = url; link.download = 'task-6-results.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
});
render();

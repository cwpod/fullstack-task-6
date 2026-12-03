(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  const variant = location.pathname.split('/').pop().replace('.html', '') || 'adaptive-css';
  let styleResolved = false;
  let themeDetails = null;
  let styleError = null;
  let resolveStyle;
  const themeReady = new Promise(resolve => { resolveStyle = resolve; });
  window.markThemeReady = details => {
    if (styleResolved) return;
    styleResolved = true;
    themeDetails = { at: performance.now(), ...details };
    resolveStyle();
  };
  window.markThemeFailed = error => {
    styleError = error; window.markThemeReady({ failed: true });
  };
  document.addEventListener('load', event => {
    if (event.target.id === 'theme' && event.target.rel === 'stylesheet') window.markThemeReady({});
  }, true);
  document.addEventListener('error', event => {
    if (event.target.id === 'theme') window.markThemeFailed('Таблица стилей не загрузилась');
  }, true);
  let domObserved = null;
  document.addEventListener('DOMContentLoaded', () => { domObserved = performance.now(); }, { once: true });
  window.addEventListener('load', () => {
    const loadObserved = performance.now();
    setTimeout(async () => {
      const theme = document.querySelector('#theme');
      if (!styleResolved && theme?.rel === 'stylesheet' && theme.sheet) window.markThemeReady({});
      const timeout = setTimeout(() => window.markThemeFailed('Стили не готовы за 45 секунд'), 45000);
      await themeReady;
      clearTimeout(timeout);
      // Less может добавить CSS уже после load. Дожидаемся его ресурсов.
      document.documentElement.getBoundingClientRect();
      const backgroundUrls = new Set();
      document.querySelectorAll('body *').forEach(element => {
        const image = getComputedStyle(element).backgroundImage;
        for (const match of image.matchAll(/url\(["']?(.*?)["']?\)/g)) backgroundUrls.add(match[1]);
      });
      const decode = image => image.decode ? image.decode().catch(() => {}) : Promise.resolve();
      const backgrounds = [...backgroundUrls].map(url => { const image = new Image(); image.src = url; return decode(image); });
      await Promise.all([document.fonts.ready, ...Array.from(document.images, decode), ...backgrounds]);
      const resourcesReady = performance.now();
      const layoutStart = performance.now();
      document.documentElement.getBoundingClientRect();
      const layoutEnd = performance.now();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const rendered = performance.now();
        const nav = performance.getEntriesByType('navigation')[0];
        const resources = performance.getEntriesByType('resource').map(r => ({ path: new URL(r.name).pathname, type: r.initiatorType, start: r.startTime, end: r.responseEnd, duration: r.duration, transferSize: r.transferSize, encodedBodySize: r.encodedBodySize }));
        const result = {
          run: query.get('run'), variant, origin: location.origin, baseUrl: new URL('./', location.href).href, path: location.pathname,
          domContentLoaded: nav?.domContentLoadedEventStart ?? domObserved,
          domContentLoadedEnd: nav?.domContentLoadedEventEnd,
          load: nav?.loadEventStart ?? loadObserved, loadEnd: nav?.loadEventEnd,
          domObserved, loadObserved, stylesReady: themeDetails.at,
          compilerReady: themeDetails.compilerReady ?? null,
          lessRuntimeAndSource: window.lessRuntimeStarted ? themeDetails.at - window.lessRuntimeStarted : null,
          resourcesReady, finalLayout: layoutEnd - layoutStart, rendered,
          firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
          viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
          visible: document.visibilityState, mediaMobile: matchMedia('(max-width: 600px)').matches,
          bodyMinWidth: getComputedStyle(document.body).minWidth,
          contentWidth: document.documentElement.scrollWidth,
          heroHeight: document.querySelector('.hero').getBoundingClientRect().height,
          compositionsDirection: getComputedStyle(document.querySelector('.composition')).flexDirection,
          backgroundCount: backgroundUrls.size, resources,
          status: styleError ? 'error' : 'ok', error: styleError
        };
        window.pageMeasurement = result;
        parent.postMessage({ source: 'task6-timing', result }, location.origin);
      }));
    }, 0);
  }, { once: true });
})();

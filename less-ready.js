if (window.less && window.less.pageLoadFinished) {
  window.less.pageLoadFinished.then(() => {
    window.markThemeReady({ compilerReady: performance.now(), lessVersion: window.less.version.join('.') });
  }).catch(error => window.markThemeFailed(String(error.message || error)));
} else {
  window.markThemeFailed('Less.js не загрузился');
}

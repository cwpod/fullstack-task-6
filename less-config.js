// Кэш готового CSS выключен: в каждом опыте выполняется реальная компиляция.
window.less = {
  env: 'production', async: false, math: 'always', logLevel: 0,
  useFileCache: false,
  cache: { getCSS() { return null; }, setCSS() {} }
};
window.lessRuntimeStarted = performance.now();

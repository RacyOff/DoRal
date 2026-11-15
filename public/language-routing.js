(() => {
  const STORAGE_KEY = 'doral-language';
  document.querySelectorAll('[data-language-choice]').forEach((link) => {
    link.addEventListener('click', () => localStorage.setItem(STORAGE_KEY, link.dataset.languageChoice));
  });

  const currentPath = window.location.pathname;
  if (currentPath !== '/' || new URLSearchParams(window.location.search).has('no-redirect')) return;
  const stored = localStorage.getItem(STORAGE_KEY);
  const preferred = stored || (navigator.languages || [navigator.language || 'en'])[0].toLowerCase();
  const target = preferred.startsWith('sl') ? '/' : preferred.startsWith('hr') || preferred.startsWith('bs') || preferred.startsWith('sr') ? '/hr/' : '/en/';
  if (target !== currentPath) window.location.replace(target);
})();

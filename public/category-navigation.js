(() => {
  if (!(document.documentElement.lang || '').toLowerCase().startsWith('hr')) return;

  const directSubmenu = (item) => [...item.children].find((child) => child.matches?.('ul.sub-menu'));
  const isVisible = (element) => element && getComputedStyle(element).display !== 'none';

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('.elementor-location-header .menu-item-has-children > a');
    if (!anchor) return;
    const item = anchor.parentElement;
    const submenu = directSubmenu(item);
    if (!submenu) return;

    const dropdownMenu = anchor.closest('nav.elementor-nav-menu--dropdown');
    const rootPlaceholder = anchor.getAttribute('href') === '#';
    const arrowClick = Boolean(event.target.closest('.sub-arrow'));
    if (!dropdownMenu && !rootPlaceholder) return;

    const fallbackOpen = submenu.classList.contains('doral-submenu-open');
    // On the first tap, expose the branch. A second tap on a real category
    // link follows that link; tapping its arrow only toggles the branch.
    if (!fallbackOpen && !isVisible(submenu)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      for (const sibling of item.parentElement.children) {
        if (sibling === item) continue;
        const siblingSubmenu = directSubmenu(sibling);
        siblingSubmenu?.classList.remove('doral-submenu-open');
        siblingSubmenu?.setAttribute('aria-hidden', 'true');
        siblingSubmenu?.setAttribute('aria-expanded', 'false');
        sibling.querySelector(':scope > a')?.setAttribute('aria-expanded', 'false');
      }
      submenu.classList.add('doral-submenu-open');
      submenu.setAttribute('aria-hidden', 'false');
      submenu.setAttribute('aria-expanded', 'true');
      anchor.setAttribute('aria-expanded', 'true');
      return;
    }

    if (rootPlaceholder || arrowClick) {
      event.preventDefault();
      event.stopImmediatePropagation();
      submenu.classList.toggle('doral-submenu-open');
      const open = submenu.classList.contains('doral-submenu-open');
      submenu.setAttribute('aria-hidden', String(!open));
      submenu.setAttribute('aria-expanded', String(open));
      anchor.setAttribute('aria-expanded', String(open));
    }
  }, true);
})();

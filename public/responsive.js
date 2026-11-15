/* Recalculate the menu's available space when the window or phone rotates. */
(function () {
  // Elementor creates an inert copy to reserve the sticky header's space.
  const liveElements = selector => [...document.querySelectorAll(selector)].filter(el => !el.closest('.elementor-sticky__spacer'));
  const toggles = () => liveElements('.elementor-location-header .elementor-menu-toggle');
  const menus = () => liveElements('.elementor-location-header .elementor-nav-menu--dropdown.elementor-nav-menu__container');
  const cookieBar = document.getElementById('moove_gdpr_cookie_info_bar');
  let frame;
  function fitMenus() {
    frame = undefined;
    const cookieBox = cookieBar?.getBoundingClientRect();
    const bottom = cookieBox?.height && getComputedStyle(cookieBar).visibility !== 'hidden'
      ? Math.max(0, innerHeight - cookieBox.top) : 0;
    for (const menu of menus()) {
      if (menu.getClientRects().length) {
        menu.style.setProperty('--doral-menu-top', Math.max(0, menu.getBoundingClientRect().top) + 'px');
        menu.style.setProperty('--doral-menu-bottom', bottom + 'px');
      }
    }
    for (const toggle of toggles()) {
      if (!toggle.getClientRects().length && toggle.classList.contains('elementor-active')) toggle.click();
    }
  }
  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(fitMenus);
  }
  window.addEventListener('resize', schedule, { passive: true });
  window.visualViewport?.addEventListener('resize', schedule, { passive: true });
  document.addEventListener('click', function (event) {
    if (event.target.closest('.elementor-location-header, #moove_gdpr_cookie_info_bar')) schedule();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    const toggle = toggles().find(el => el.getClientRects().length && el.classList.contains('elementor-active'));
    if (toggle) { toggle.click(); toggle.focus(); }
  });
  if (cookieBar && window.ResizeObserver) new ResizeObserver(schedule).observe(cookieBar);
  schedule();
})();

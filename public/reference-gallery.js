(() => {
  const initialise = () => {
    document.querySelectorAll('[data-reference-gallery]').forEach((gallery) => {
      if (gallery.dataset.referenceGalleryReady === 'true') return;
      const viewport = gallery.querySelector('[data-reference-gallery-viewport]');
      const slides = Array.from(gallery.querySelectorAll('[data-reference-gallery-slide]'));
      const previous = gallery.querySelector('[data-reference-gallery-previous]');
      const next = gallery.querySelector('[data-reference-gallery-next]');
      const status = gallery.querySelector('[data-reference-gallery-status]');
      if (!viewport || slides.length < 2 || !previous || !next || !status) return;

      gallery.dataset.referenceGalleryReady = 'true';
      let activeIndex = 0;
      let touchStartX = 0;

      const show = (index) => {
        activeIndex = Math.max(0, Math.min(slides.length - 1, index));
        slides.forEach((slide, slideIndex) => {
          const active = slideIndex === activeIndex;
          slide.hidden = !active;
          slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        });
        status.textContent = `${activeIndex + 1} / ${slides.length}`;
        previous.disabled = activeIndex === 0;
        next.disabled = activeIndex === slides.length - 1;
        slides[activeIndex + 1]?.querySelector('img')?.setAttribute('loading', 'eager');
      };

      previous.addEventListener('click', () => show(activeIndex - 1));
      next.addEventListener('click', () => show(activeIndex + 1));
      viewport.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        show(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
      });
      viewport.addEventListener('touchstart', (event) => {
        touchStartX = event.changedTouches[0].clientX;
      }, { passive: true });
      viewport.addEventListener('touchend', (event) => {
        const distance = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(distance) < 40) return;
        show(activeIndex + (distance < 0 ? 1 : -1));
      }, { passive: true });
      show(0);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => requestAnimationFrame(initialise)), { once: true });
  } else {
    requestAnimationFrame(() => requestAnimationFrame(initialise));
  }
})();

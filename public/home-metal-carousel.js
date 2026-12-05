(() => {
  const init = () => {
    const carousel = document.querySelector('.elementor-element-9f3e36d');
    if (!carousel || carousel.dataset.doralCarouselReady === 'true') return;

    const rows = [
      carousel.querySelector('.elementor-element-547dbfa > .elementor-container > .elementor-row'),
      carousel.querySelector('.elementor-element-34074ac > .elementor-container > .elementor-row'),
    ].filter(Boolean);
    if (rows.length < 2) return;

    const viewport = rows[0].closest('.elementor-inner-section');
    const discardedRow = rows[1].closest('.elementor-inner-section');
    const track = rows[0];
    const slides = [...rows[0].children, ...rows[1].children];
    if (!viewport || !discardedRow || slides.length < 2) return;

    const language = (document.documentElement.lang || 'sl').toLowerCase();
    const copy = language.startsWith('hr')
      ? { label: 'Ponuda premaza za metal', previous: 'Prethodna kartica', next: 'Sljedeća kartica', of: 'od' }
      : language.startsWith('en')
        ? { label: 'Range of coatings for metal', previous: 'Previous card', next: 'Next card', of: 'of' }
        : { label: 'Ponudba premazov za kovino', previous: 'Prejšnja kartica', next: 'Naslednja kartica', of: 'od' };

    carousel.dataset.doralCarouselReady = 'true';
    carousel.classList.add('doral-metal-carousel');
    viewport.classList.add('doral-metal-carousel__viewport');
    track.classList.add('doral-metal-carousel__track');
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-roledescription', 'carousel');
    viewport.setAttribute('aria-label', copy.label);
    viewport.setAttribute('tabindex', '0');

    slides.forEach((slide, index) => {
      track.append(slide);
      slide.classList.add('doral-metal-carousel__slide');
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${index + 1} ${copy.of} ${slides.length}`);
    });
    discardedRow.remove();

    const controls = document.createElement('div');
    controls.className = 'doral-metal-carousel__controls';
    controls.innerHTML = `
      <span class="doral-metal-carousel__status" aria-live="polite"></span>
      <div class="doral-metal-carousel__buttons">
        <button class="doral-metal-carousel__button doral-metal-carousel__button--previous" type="button" aria-label="${copy.previous}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button class="doral-metal-carousel__button doral-metal-carousel__button--next" type="button" aria-label="${copy.next}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>`;
    viewport.before(controls);

    const previous = controls.querySelector('.doral-metal-carousel__button--previous');
    const next = controls.querySelector('.doral-metal-carousel__button--next');
    const status = controls.querySelector('.doral-metal-carousel__status');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const geometry = () => {
      const first = slides[0];
      const second = slides[1];
      const step = Math.max(1, second.offsetLeft - first.offsetLeft);
      const visible = Math.max(1, Math.round(track.clientWidth / step));
      const index = Math.min(slides.length - 1, Math.max(0, Math.round(track.scrollLeft / step)));
      return { step, visible, index };
    };

    const update = () => {
      const { visible, index } = geometry();
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      previous.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= maxScroll - 2;
      const firstVisible = Math.min(index + 1, slides.length);
      const lastVisible = Math.min(index + visible, slides.length);
      status.textContent = `${firstVisible}–${lastVisible} / ${slides.length}`;
    };

    const move = (direction) => {
      const { step, index } = geometry();
      const targetIndex = Math.min(slides.length - 1, Math.max(0, index + direction));
      track.scrollTo({ left: targetIndex * step, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    };

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    viewport.addEventListener('keydown', (event) => {
      if (event.target !== viewport || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    });

    let animationFrame = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(update);
    }, { passive: true });
    new ResizeObserver(update).observe(track);
    update();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

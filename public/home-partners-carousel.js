(function () {
  const selector = '.elementor-element-8b5be4d .steps-slider.owl-carousel';

  function stopPartnerAutoplay() {
    const slider = document.querySelector(selector);
    if (!slider) return;

    const options = slider.getAttribute('data-slider-options');
    if (options) {
      try {
        const settings = JSON.parse(options);
        settings.autoplay = false;
        slider.setAttribute('data-slider-options', JSON.stringify(settings));
      } catch (_) {
        // The carousel is still stopped below if a legacy options string is used.
      }
    }

    const $ = window.jQuery;
    if (!$) return;
    const $slider = $(slider);
    const carousel = $slider.data('owl.carousel');
    if (carousel?.settings) carousel.settings.autoplay = false;
    if (carousel?.options) carousel.options.autoplay = false;
    $slider.trigger('stop.owl.autoplay');
  }

  stopPartnerAutoplay();
  document.addEventListener('DOMContentLoaded', stopPartnerAutoplay, { once: true });
  window.addEventListener('load', stopPartnerAutoplay, { once: true });
  if (window.jQuery) {
    window.jQuery(document).on('initialized.owl.carousel', selector, stopPartnerAutoplay);
  }
})();

/* Supply the existing FiboSearch interface with the mirrored product catalog. */
(function ($) {
  if (!$) return;
  let catalog;
  const normalize = text => text.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  $.ajaxTransport('+*', function (options) {
    const request = new URL(options.url, location.href);
    if (request.searchParams.get('wc-ajax') !== 'dgwt_wcas_ajax_search') return;
    let aborted = false;
    return {
      send: function (_, complete) {
        const params = new URLSearchParams(options.data || '');
        const query = params.get('s') || request.searchParams.get('s') || '';
        const words = normalize(query).trim().split(/\s+/).filter(Boolean);
        const lang = document.documentElement.lang.startsWith('en') ? 'en' : 'sl';
        catalog ||= fetch('/search-index.json').then(response => { if (!response.ok) throw new Error('Search index unavailable'); return response.json(); }).catch(error => { catalog = undefined; throw error; });
        catalog.then(products => {
          if (aborted) return;
          const matches = words.length && query.trim().length >= 3 ? products.filter(product => product.lang === lang && words.every(word => normalize(product.value).includes(word))).sort((a,b) => a.value.length-b.value.length || b.post_id-a.post_id) : [];
          const suggestions = matches.slice(0, 10).map(({ lang, ...product }) => product);
          complete(200, 'success', { text: JSON.stringify({ suggestions, total: matches.length, engine: 'free', v: '1.24.0' }) }, 'Content-Type: application/json');
        }).catch(() => { if (!aborted) complete(503, 'Search unavailable'); });
      },
      abort: function () { aborted = true; }
    };
  });
})(window.jQuery);

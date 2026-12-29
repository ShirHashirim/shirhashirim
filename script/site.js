// Language switch. Loaded in <head> without defer, so the right language shows on first paint.
(function () {
  var LANGS = ['en', 'he', 'fr'];
  var root = document.documentElement;

  function valid(code) {
    code = String(code || '').toLowerCase().split('-')[0];
    if (code === 'iw') code = 'he'; // old code for Hebrew
    return LANGS.indexOf(code) >= 0 ? code : null;
  }
  function stored() {
    try { return valid(localStorage.getItem('lang')); } catch (e) { return null; }
  }
  function store(lang) {
    try { localStorage.setItem('lang', lang); } catch (e) { /* storage blocked */ }
  }
  function fromBrowser() {
    var list = navigator.languages || [navigator.language];
    for (var i = 0; i < list.length; i++) {
      if (valid(list[i])) return valid(list[i]);
    }
    return null;
  }
  function apply(lang) {
    root.lang = lang;
    root.dir = lang === 'he' ? 'rtl' : 'ltr';
    root.setAttribute('data-lang', lang);
    var title = document.querySelector('title');
    if (title && title.getAttribute('data-' + lang)) document.title = title.getAttribute('data-' + lang);
    document.querySelectorAll('.langs button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.value === lang));
    });
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }

  var asked = valid(new URLSearchParams(location.search).get('lang'));
  if (asked) store(asked);
  // The introductions exist once per language, so each keeps its own.
  var pageLang = root.getAttribute('data-page-lang');
  var current = pageLang || asked || stored() || fromBrowser() || 'en';
  apply(current);

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.langs button').forEach(function (b) {
      b.addEventListener('click', function () {
        store(b.value);
        var other = pageLang && document.querySelector('link[hreflang="' + b.value + '"]');
        if (other) location.href = other.href;
        else apply(b.value);
      });
    });
    // Books start closed on phones, open on wider screens.
    if (window.matchMedia('(min-width: 640px)').matches) {
      document.querySelectorAll('details.book').forEach(function (d) { d.open = true; });
    }
    apply(root.getAttribute('data-lang'));
  });
})();

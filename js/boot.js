(function () {
  var r = document.documentElement;
  r.classList.add('booting');
  try {
    if (localStorage.getItem('dnd.lang') === 'en') { r.lang = 'en'; r.classList.add('tr-pending'); }
    var o = JSON.parse(localStorage.getItem('dnd.settings') || '{}');
    if (o.animations === false) r.classList.add('no-anim');
    var s = JSON.parse(localStorage.getItem('dnd.themeSnap') || 'null');
    if (s) {
      r.style.cssText = s.css; r.dataset.mode = s.mode; r.dataset.overlay = s.overlay;
      document.querySelector('meta[name="theme-color"]').setAttribute('content', s.tc);
    }
  } catch (e) {}
})();

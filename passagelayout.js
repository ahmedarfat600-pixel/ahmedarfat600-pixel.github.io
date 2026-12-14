/* فصلنا passage layout: on a unit screen that shows a reading passage and its
   questions, keep the passage first and put its questions directly beneath it,
   with the supplementary passage library and book notes after them.
   CSS order only: no nodes are moved, so React re-renders are unaffected. */
(function () {
  if (window.__fdPassage) return;
  window.__fdPassage = 1;

  var css = document.createElement('style');
  css.textContent =
    '.fgroup.fd-pl{display:flex;flex-direction:column}' +
    '.fgroup.fd-pl>*{order:3}' +
    '.fgroup.fd-pl>h2,.fgroup.fd-pl>.hub-chips,.fgroup.fd-pl>.fgroup-label{order:0}' +
    '.fgroup.fd-pl>.hub-unit{order:1}' +
    '.fgroup.fd-pl>.hub-passage{order:2}' +
    '.fgroup.fd-pl>.hub-writing.fd-lib{order:5}';
  document.head.appendChild(css);

  function apply() {
    var groups = document.querySelectorAll('.fgroup');
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      if (!g.querySelector('.hub-passage')) continue;
      if (!g.querySelector('.hub-q')) continue;
      g.classList.add('fd-pl');
      var kids = g.children;
      for (var j = 0; j < kids.length; j++) {
        var k = kids[j];
        if (k.classList && k.classList.contains('hub-writing') && k.querySelector('.ps-card')) {
          k.classList.add('fd-lib');
        }
      }
    }
  }

  apply();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  }
  try {
    new MutationObserver(apply).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();

/* A drawn exam session keeps its own copy of the questions, their shuffled options and the answer
   index it computed at draw time. So a session drawn before a question-data correction keeps
   marking the old key forever, whatever bundle the page loads - the bundle is not what a resumed
   session reads. This stamps the question data with a version and drops sessions drawn under an
   older one, so the exam is redrawn from the current data. Bump VER whenever the data changes. */
(function () {
  var VER = 'prim4-2026-12-31-keys1';
  try {
    if (localStorage.getItem('fd:dataver') === VER) return;
    var kill = [], i, k;
    for (i = 0; i < localStorage.length; i++) {
      k = localStorage.key(i);
      if (k && (k.indexOf('fd:exam2:') === 0 || k.indexOf('fd:exam:') === 0)) kill.push(k);
    }
    for (i = 0; i < kill.length; i++) localStorage.removeItem(kill[i]);
    localStorage.setItem('fd:dataver', VER);
    window.__fdDataVer = { ver: VER, dropped: kill.length };
  } catch (e) {}
})();

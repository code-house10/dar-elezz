/* عرض التقييمات من reviews-data.js */
(function () {
  'use strict';
  var box = document.getElementById('reviews'), all = (window.LP_REVIEWS || []).filter(function (r) { return r && r.name && r.text; });
  if (!box || !all.length) return;
  var norm = function (s) { return (s || '').replace(/[أإآ]/g, 'ا').trim(); }, area = norm(box.dataset.area);
  var el = function (tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; return n; };
  var mine = all.filter(function (r) { return area && norm(r.area) === area; });
  var list = box.querySelector('.lp-rev-list');
  mine.concat(all.filter(function (r) { return mine.indexOf(r) < 0; })).slice(0, 9).forEach(function (r) {
    var c = el('figure', 'lp-rev-card'), top = el('figcaption', 'lp-rev-top'), who = el('div');
    var initial = function () { return el('span', 'lp-rev-av', r.name.trim().charAt(0)); };
    if (r.photo) {
      var im = el('img', 'lp-rev-av'); im.alt = 'صورة مع تقييم ' + r.name; im.loading = 'lazy'; im.width = im.height = 64;
      im.onerror = function () { im.replaceWith(initial()); }; im.src = r.photo; top.appendChild(im);
    } else top.appendChild(initial());
    who.appendChild(el('b', '', r.name));
    who.appendChild(el('small', '', [r.area, r.date, r.source].filter(Boolean).join(' · ')));
    top.appendChild(who); c.appendChild(top);
    var n = Math.max(0, Math.min(5, Math.round(+r.stars || 0)));
    if (n) { var s = el('div', 'lp-rev-stars', '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', n + ' من 5 نجوم'); c.appendChild(s); }
    c.appendChild(el('blockquote', '', r.text)); list.appendChild(c);
  });
  if (/^https:\/\//.test(window.LP_REVIEWS_LINK || '')) { var p = box.querySelector('.lp-rev-all'); p.querySelector('a').href = window.LP_REVIEWS_LINK; p.hidden = false; }
  box.hidden = false;
})();

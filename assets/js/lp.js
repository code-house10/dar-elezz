/* صفحات الهبوط: الزر العائم + نموذج واتساب. أحداث call_click تُرسل من ملف القالب نفسه. */
(function () {
  'use strict';
  var dl = window.dataLayer = window.dataLayer || [];
  var dock = document.querySelector('.lp-dock');
  var bubble = document.getElementById('lpBubble');
  var store = { get: function () { try { return sessionStorage.getItem('lpBubble'); } catch (e) { return null; } }, set: function () { try { sessionStorage.setItem('lpBubble', '1'); } catch (e) {} } };

  // تبديل الجملة أعلى رقم الهاتف
  var lines = document.querySelectorAll('.lp-rot em'), i = 0;
  setInterval(function () { lines[i].classList.remove('on'); i = (i + 1) % lines.length; lines[i].classList.add('on'); }, 2600);

  // فقاعة تظهر مرة واحدة في الجلسة
  if (!store.get()) {
    setTimeout(function () { bubble.classList.add('show'); store.set(); }, 6000);
    setTimeout(function () { bubble.classList.remove('show'); }, 15000);
  }
  bubble.querySelector('.lp-bubble-x').addEventListener('click', function () { bubble.classList.remove('show'); store.set(); });

  document.querySelector('.lp-wa').addEventListener('click', function () { dl.push({ event: 'whatsapp_click', call_location: 'float' }); });

  // نموذج السعر يفتح واتساب برسالة جاهزة
  var form = document.getElementById('lpQuote');
  var $ = function (id) { return document.getElementById(id); };
  var now = new Date();
  $('qDate').min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.addEventListener('focusin', function (e) { if (window.innerWidth < 992 && e.target.matches('input,textarea')) dock.classList.add('hide'); });
  form.addEventListener('focusout', function () { dock.classList.remove('hide'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var digits = $('qPhone').value.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\D/g, '');
    var badName = !$('qName').value.trim(), badPhone = digits.length < 10;
    $('qName').classList.toggle('is-invalid', badName);
    $('qPhone').classList.toggle('is-invalid', badPhone);
    form.querySelector('.lp-form-err').hidden = !(badName || badPhone);
    if (badName || badPhone) { (badName ? $('qName') : $('qPhone')).focus(); return; }
    var kw = (dl.filter(function (x) { return x && x.lp_keyword; })[0] || {}).lp_keyword || 'نقل عفش';
    var rows = [['الاسم', $('qName').value], ['الموبايل', digits], ['من', $('qFrom').value], ['إلى', $('qTo').value], ['الموعد', $('qDate').value], ['التفاصيل', $('qMsg').value]];
    var msg = 'طلب سعر: ' + kw + '\n' + rows.filter(function (r) { return r[1].trim(); }).map(function (r) { return r[0] + ': ' + r[1].trim(); }).join('\n');
    dl.push({ event: 'quote_submit', quote_channel: 'whatsapp' });
    window.location.href = form.action + '?text=' + encodeURIComponent(msg);
  });
})();

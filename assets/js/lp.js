/* صفحات الهبوط: الزر العائم + نموذج واتساب. أحداث call_click تُرسل من ملف القالب نفسه. */
(function () {
  'use strict';
  var dl = window.dataLayer = window.dataLayer || [];
  var dock = document.querySelector('.lp-dock');
  var bubble = document.getElementById('lpBubble');

  // تبديل الجملة أعلى رقم الهاتف
  document.querySelectorAll('.lp-rot').forEach(function (rot, n) {
    var lines = rot.querySelectorAll('em'), i = 0;
    setTimeout(function () {
      setInterval(function () { lines[i].classList.remove('on'); i = (i + 1) % lines.length; lines[i].classList.add('on'); }, 2600);
    }, n * 1300);
  });

  // إشعار المنطقة فوق زر الاتصال: يظهر في كل صفحة، ويعود مرة واحدة إذا لم يغلقه الزائر
  var closed = false;
  var show = function () { if (!closed) { bubble.classList.add('show'); setTimeout(function () { bubble.classList.remove('show'); }, 12000); } };
  setTimeout(show, 1500);
  setTimeout(show, 40000);
  bubble.querySelector('.lp-bubble-x').addEventListener('click', function () { closed = true; bubble.classList.remove('show'); });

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

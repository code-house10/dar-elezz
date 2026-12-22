/* =====================================================================
   إضافات الموقع الديناميكي: أزرار الاتصال المباشر، النماذج (AJAX)،
   فقاعة الدعوة للاتصال، فيديو مرفوع، وأحداث dataLayer للتتبع.
   ===================================================================== */
(function () {
  'use strict';

  const dl = (obj) => { try { (window.dataLayer = window.dataLayer || []).push(obj); } catch (e) { /* ignore */ } };

  /* ---------- خلفيات مؤجلة التحميل (data-bg) لتسريع الصفحة ---------- */
  const small = window.matchMedia('(max-width: 767px)').matches;
  const setBg = (el) => {
    const u = (small && el.dataset.bgSm) || el.dataset.bg;
    if (u) el.style.backgroundImage = "url('" + u.replace(/'/g, '%27') + "')";
    el.removeAttribute('data-bg');
  };
  const lateBgs = [...document.querySelectorAll('[data-bg][data-bg-load="late"]')];
  const lazyBgs = [...document.querySelectorAll('[data-bg]:not([data-bg-load="late"])')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { setBg(en.target); io.unobserve(en.target); }
    }), { rootMargin: '400px 0px' });
    lazyBgs.forEach((el) => io.observe(el));
  } else {
    lazyBgs.forEach(setBg);
  }
  // باقي شرائح السلايدر بعد اكتمال تحميل الصفحة
  const loadLate = () => setTimeout(() => lateBgs.forEach(setBg), 300);
  if (document.readyState === 'complete') loadLate(); else window.addEventListener('load', loadLate);

  /* ---------- أسماء مفهومة لأزرار السلايدرات (إمكانية الوصول) ---------- */
  document.querySelectorAll('.owl-carousel').forEach((c) => {
    c.querySelectorAll('.owl-prev, .owl-next, .owl-dot').forEach((b) => b.removeAttribute('role'));
    c.querySelectorAll('.owl-prev').forEach((b) => b.setAttribute('aria-label', 'السابق'));
    c.querySelectorAll('.owl-next').forEach((b) => b.setAttribute('aria-label', 'التالي'));
    c.querySelectorAll('.owl-dot').forEach((b, i) => b.setAttribute('aria-label', 'الشريحة ' + (i + 1)));
  });

  /* ---------- أزرار الاتصال: اتصال مباشر (tel:) + حدث تتبع ---------- */
  const phoneOf = (el) => el.dataset.phone || (el.getAttribute('href') || '').replace(/^tel:/, '').replace(/^\+20/, '0').replace(/\D/g, '');
  document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
    a.classList.add('js-call-btn');
    a.addEventListener('click', () => {
      dl({ event: 'call_click', call_location: a.dataset.callLocation || 'page', call_phone: phoneOf(a) });
    });
  });

  document.querySelectorAll('.float-whatsapp').forEach((a) =>
    a.addEventListener('click', () => dl({ event: 'whatsapp_click', call_location: a.dataset.callLocation || 'whatsapp' })));

  /* ---------- Call bubble (يظهر بعد 4 ثوانٍ مرة واحدة في الجلسة) ---------- */
  const bubble = document.getElementById('floatBubble');
  if (bubble) {
    let seen = false;
    try { seen = sessionStorage.getItem('callBubble') === '1'; } catch (e) { /* ignore */ }
    if (!seen) {
      setTimeout(() => bubble.classList.add('show'), 4000);
      setTimeout(() => bubble.classList.remove('show'), 16000);
    }
    bubble.querySelector('.float-bubble-close')?.addEventListener('click', (e) => {
      e.stopPropagation();
      bubble.classList.remove('show');
      try { sessionStorage.setItem('callBubble', '1'); } catch (er) { /* ignore */ }
    });
  }

  /* ---------- Forms (AJAX → قاعدة البيانات) ---------- */
  document.querySelectorAll('form.js-ajax-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const label = btn ? (btn.querySelector('span') || btn) : null;
      const original = label ? label.innerHTML : '';
      const setLabel = (txt, ms) => {
        if (!label || label === btn) { if (txt) alertInline(form, txt); return; }
        label.textContent = txt;
        if (ms) setTimeout(() => (label.innerHTML = original), ms);
      };

      const required = [...form.querySelectorAll('[required]')];
      const firstEmpty = required.find((el) => !el.value.trim());
      if (firstEmpty) {
        firstEmpty.focus();
        firstEmpty.classList.add('is-invalid');
        setTimeout(() => firstEmpty.classList.remove('is-invalid'), 2500);
        return;
      }

      if (btn) btn.disabled = true;
      fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form), headers: { 'X-Requested-With': 'fetch' } })
        .then((r) => r.json().catch(() => ({ ok: false, message: 'حدث خطأ، حاول مرة أخرى' })))
        .then((res) => {
          if (res.ok) {
            setLabel(form.dataset.success || 'تم الإرسال ✓', 3500);
            dl({ event: form.classList.contains('quote-form') ? 'quote_submit' : 'newsletter_submit' });
            const csrf = form.querySelector('input[name="_csrf"]');
            const csrfVal = csrf ? csrf.value : '';
            form.reset();
            if (csrf) csrf.value = csrfVal;
          } else {
            setLabel(res.message || 'تعذّر الإرسال', 3500);
          }
        })
        .catch(() => setLabel('تعذّر الاتصال، حاول مرة أخرى', 3500))
        .finally(() => { if (btn) btn.disabled = false; });
    });
  });

  function alertInline(form, msg) {
    let n = form.parentElement.querySelector('.form-inline-msg');
    if (!n) { n = document.createElement('small'); n.className = 'form-inline-msg'; form.after(n); }
    n.textContent = msg;
    setTimeout(() => n.remove(), 4000);
  }

  /* ---------- فيديو مرفوع على الموقع (mp4/webm) ---------- */
  document.querySelectorAll('.popup-video-file').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const box = document.createElement('div');
      box.className = 'video-lightbox';
      box.innerHTML = '<div class="video-lightbox-inner"><button type="button" class="video-lightbox-close" aria-label="إغلاق"><i class="far fa-times"></i></button><video controls autoplay playsinline></video></div>';
      box.querySelector('video').src = btn.getAttribute('href');
      const close = () => { box.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
      const onKey = (ev) => { if (ev.key === 'Escape') close(); };
      box.addEventListener('click', (ev) => { if (ev.target === box || ev.target.closest('.video-lightbox-close')) close(); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(box);
      document.body.style.overflow = 'hidden';
    });
  });

  /* ---------- القوائم المنسدلة: الضغط على عنصر أب في الكمبيوتر يفتح الرابط ---------- */
  document.querySelectorAll('.navbar .nav-item.dropdown > .nav-link').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href') || '#';
      if (window.innerWidth >= 992 && href !== '#' && !href.startsWith('javascript')) {
        e.stopPropagation();
        window.location.href = href;
      }
    });
  });

  /* ---------- إغلاق قائمة الموبايل بعد اختيار رابط داخلي (#) ---------- */
  document.querySelectorAll('#main_nav a[href*="#"]:not(.dropdown-toggle)').forEach((a) => {
    a.addEventListener('click', () => {
      const nav = document.getElementById('main_nav');
      if (nav && nav.classList.contains('show') && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(nav).hide();
    });
  });
})();

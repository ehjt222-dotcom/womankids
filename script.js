/* 국공립 여성의광장어린이집 · yeogwang-now · v2 (시네마틱 2분할 아트북) */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     Chapter index (side panel + drawer)
     --------------------------------------------------------- */
  var CHAPS = [
    { id: 'begin',      num: '01', en: 'Beginning',         line: '다름이 어우러져<br>함께 자라는 곳' },
    { id: 'philosophy', num: '02', en: 'Philosophy',        line: '바라보고, 존중하고,<br>기다립니다.' },
    { id: 'space',      num: '03', en: 'Space & Moments',   line: '아이가 머무는 곳마다<br>배움이 있습니다.' },
    { id: 'letter',     num: '04', en: 'From the Director', line: '여광이라<br>든든합니다.' },
    { id: 'experience', num: '05', en: 'Experience',        line: '매일의 놀이가<br>쌓여 경험이 됩니다.' },
    { id: 'day',        num: '06', en: 'A Day at Yeogwang', line: '놀이와 쉼이<br>이어지는 하루.' },
    { id: 'faq',        num: '07', en: 'Frequently Asked',  line: '궁금한 것을<br>눌러 보세요.' },
    { id: 'visit',      num: '08', en: 'Admission & Visit', line: '여광을 직접<br>만나보세요.' }
  ];

  var sideNum = document.getElementById('sideNum');
  var sideEn = document.getElementById('sideEn');
  var sideLine = document.getElementById('sideLine');
  var chapterLinks = Array.prototype.slice.call(
    document.querySelectorAll('.side-nav a[data-chap], .drawer-nav a[data-chap]')
  );
  var current = 0;

  function setActive(idx) {
    if (idx === current || idx < 0 || idx >= CHAPS.length) return;
    current = idx;
    var c = CHAPS[idx];
    if (sideNum) sideNum.textContent = c.num;
    if (sideEn) sideEn.textContent = c.en;
    if (sideLine) {
      sideLine.innerHTML = c.line;
      sideLine.classList.remove('swap');
      void sideLine.offsetWidth;
      sideLine.classList.add('swap');
    }
    chapterLinks.forEach(function (a) {
      var on = parseInt(a.getAttribute('data-chap'), 10) === idx;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  /* Clicking a chapter link marks it active right away */
  chapterLinks.forEach(function (a) {
    a.addEventListener('click', function () {
      setActive(parseInt(a.getAttribute('data-chap'), 10));
    });
  });

  /* Scroll spy : band around the vertical middle of the viewport */
  var sections = CHAPS.map(function (c) { return document.getElementById(c.id); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        for (var i = 0; i < CHAPS.length; i++) {
          if (CHAPS[i].id === entry.target.id) { setActive(i); break; }
        }
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------- */
  var reveals = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     FAQ accordion
     --------------------------------------------------------- */
  var faqButtons = document.querySelectorAll('.faq-q');
  Array.prototype.forEach.call(faqButtons, function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var isOpen = btn.getAttribute('aria-expanded') === 'true';

      Array.prototype.forEach.call(faqButtons, function (other) {
        if (other !== btn && other.getAttribute('aria-expanded') === 'true') {
          other.setAttribute('aria-expanded', 'false');
          var oi = other.closest('.faq-item');
          if (oi) oi.classList.remove('open');
        }
      });

      btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      if (item) item.classList.toggle('open', !isOpen);
    });
  });

  /* ---------------------------------------------------------
     Mobile slim bar + drawer
     --------------------------------------------------------- */
  var mbar = document.getElementById('mbar');
  var intro = document.getElementById('intro');
  var menuBtn = document.getElementById('menuBtn');
  var drawer = document.getElementById('drawer');

  function drawerOpen() {
    return !!(drawer && drawer.classList.contains('open'));
  }
  function updateBar() {
    if (!mbar || !intro) return;
    var onHero = window.scrollY < intro.offsetHeight - 70;
    /* 슬림 바는 인트로 위에서 숨고, 인트로를 지나거나 목차가 열리면 나타난다 */
    mbar.classList.toggle('show', !onHero || drawerOpen());
  }
  function setDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? '목차 닫기' : '목차 열기');
    document.body.classList.toggle('no-scroll', open);
    updateBar();
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () { setDrawer(!drawerOpen()); });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setDrawer(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawerOpen()) {
        setDrawer(false);
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && drawerOpen()) setDrawer(false);
    });
  }

  /* Bar state on scroll (rAF-throttled) */
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateBar();
      ticking = false;
    });
  }, { passive: true });
  updateBar();

  /* ---------------------------------------------------------
     Background music · 「우리 여광 친구들」
     --------------------------------------------------------- */
  var bgm = document.getElementById('bgm');
  var musicBtn = document.getElementById('musicBtn');
  var musicLabel = document.getElementById('musicLabel');

  function paintMusic(on) {
    if (!musicBtn) return;
    musicBtn.classList.toggle('playing', on);
    musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    musicBtn.setAttribute('aria-label', on ? '원가 멈추기' : '원가 재생');
    if (musicLabel) musicLabel.textContent = on ? '원가 멈추기' : '원가 재생';
  }
  if (bgm) bgm.volume = 0.85;

  if (bgm && musicBtn) {
    musicBtn.addEventListener('click', function () {
      if (bgm.paused) {
        musicBtn.classList.add('loading');
        var p;
        try { p = bgm.play(); } catch (err) { p = null; }
        if (p && typeof p.then === 'function') {
          p.then(function () {
            musicBtn.classList.remove('loading');
            paintMusic(true);
          }).catch(function () {
            musicBtn.classList.remove('loading');
            paintMusic(false);
          });
        } else {
          musicBtn.classList.remove('loading');
          paintMusic(!bgm.paused);
        }
      } else {
        bgm.pause();
        paintMusic(false);
      }
    });
    bgm.addEventListener('play', function () { paintMusic(true); });
    bgm.addEventListener('pause', function () { paintMusic(false); });
    bgm.addEventListener('error', function () { musicBtn.classList.remove('loading'); paintMusic(false); });
  }

  /* ---------------------------------------------------------
     Floating consult button gentle pulse on click
     --------------------------------------------------------- */
  var consult = document.querySelector('.fab-consult');
  if (consult) {
    consult.addEventListener('click', function () {
      consult.classList.remove('is-pulse');
      void consult.offsetWidth;
      consult.classList.add('is-pulse');
    });
  }
})();

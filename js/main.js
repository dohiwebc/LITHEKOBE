/**
 * LITHE KOBE — メインスクリプト
 * 各機能は要素の存在確認後に初期化する
 */

(function () {
  'use strict';

  /* --- ローディング（index.html 初回訪問時のみ） --- */
  function initLoader() {
    var loader = document.getElementById('loader');
    if (!loader) return;

    var isHome = document.body.getAttribute('data-page') === 'home';
    var storageKey = 'lithe_kobe_loader_shown';

    /* トップ以外、または2回目以降の訪問では即非表示 */
    if (!isHome || localStorage.getItem(storageKey)) {
      loader.classList.add('is-hidden');
      return;
    }

    localStorage.setItem(storageKey, '1');

    var hideLoader = function () {
      loader.classList.add('is-hidden');
    };

    if (document.readyState === 'complete') {
      setTimeout(hideLoader, 800);
    } else {
      window.addEventListener('load', function () {
        setTimeout(hideLoader, 800);
      });
    }

    // 最大2秒で強制非表示
    setTimeout(hideLoader, 2000);
  }

  /* --- ヘッダースクロール --- */
  function initHeader() {
    var header = document.getElementById('header');
    if (!header) return;

    var onScroll = function () {
      if (window.scrollY > 50) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --- ハンバーガーメニュー --- */
  function initMobileNav() {
    var hamburger = document.getElementById('hamburger');
    var mobileNav = document.getElementById('mobile-nav');
    if (!hamburger || !mobileNav) return;

    var toggle = function () {
      var isOpen = hamburger.classList.toggle('is-active');
      mobileNav.classList.toggle('is-open', isOpen);
      document.body.classList.toggle('is-menu-open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    };

    hamburger.addEventListener('click', toggle);

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('is-active');
        mobileNav.classList.remove('is-open');
        document.body.classList.remove('is-menu-open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* --- スクロールアニメーション --- */
  function initScrollAnimation() {
    var targets = document.querySelectorAll('.fade-in, .fade-in-img, .fade-in-text');
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* --- モーダル共通 --- */
  function createModalController(modalId) {
    var modal = document.getElementById(modalId);
    if (!modal) return null;

    var overlay = modal.querySelector('.modal__overlay');
    var closeBtn = modal.querySelector('.modal__close');
    var lastFocus = null;

    var getFocusables = function () {
      return Array.prototype.slice.call(
        modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      ).filter(function (el) {
        return !el.disabled && el.offsetParent !== null;
      });
    };

    var close = function () {
      modal.classList.remove('is-open');
      document.body.classList.remove('is-modal-open');
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
      lastFocus = null;
    };

    var open = function (trigger) {
      lastFocus = trigger || document.activeElement;
      modal.classList.add('is-open');
      document.body.classList.add('is-modal-open');
      if (closeBtn) {
        closeBtn.focus();
      }
    };

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (overlay) overlay.addEventListener('click', close);

    modal.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('is-open')) return;

      if (e.key === 'Escape') {
        close();
        return;
      }

      if (e.key !== 'Tab') return;

      var focusables = getFocusables();
      if (!focusables.length) return;

      var first = focusables[0];
      var last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    return { open: open, close: close, el: modal };
  }

  /* --- 画像最適化属性 --- */
  function initImages() {
    var dims = window.IMAGE_DIMS || {};
    var images = document.querySelectorAll('img[src*="assets/images/"]');

    images.forEach(function (img) {
      if (!img.hasAttribute('decoding')) {
        img.decoding = 'async';
      }

      var isPriority = img.closest('.home-hero__media') ||
        img.classList.contains('loader__logo') ||
        img.hasAttribute('data-priority');

      if (!img.hasAttribute('loading')) {
        img.loading = isPriority ? 'eager' : 'lazy';
      }

      if (isPriority && !img.hasAttribute('fetchpriority')) {
        img.setAttribute('fetchpriority', 'high');
      }

      var src = img.getAttribute('src') || '';
      var name = src.split('/').pop().split('?')[0];
      if (dims[name] && !img.hasAttribute('width')) {
        img.width = dims[name][0];
        img.height = dims[name][1];
      }
    });
  }

  /* --- Style データ --- */
  var styleData = [
    {
      id: 1,
      name: 'シアーベージュレイヤー',
      categories: ['long', 'color'],
      staff: '神崎 澪',
      image: 'style-01-sheer-beige-layer.webp',
      price: '¥10,500〜',
      time: '120分',
      menu: 'カット＋透明感カラー'
    },
    {
      id: 2,
      name: '韓国風フェイスレイヤー',
      categories: ['medium', 'color'],
      staff: '神崎 澪',
      image: 'style-02-korean-face-layer.webp',
      price: '¥10,500〜',
      time: '120分',
      menu: 'カット＋透明感カラー'
    },
    {
      id: 3,
      name: 'グレージュロング',
      categories: ['long', 'color'],
      staff: '白石 由奈',
      image: 'style-03-greige-long.webp',
      price: '¥8,800〜',
      time: '90分',
      menu: 'カラー'
    },
    {
      id: 4,
      name: '暗髪ブルーブラック',
      categories: ['long', 'color'],
      staff: '白石 由奈',
      image: 'style-04-blue-black.webp',
      price: '¥7,700〜',
      time: '90分',
      menu: '透明感カラー'
    },
    {
      id: 5,
      name: 'ミルクティーベージュ',
      categories: ['bleach', 'color'],
      staff: '瀬戸 蓮',
      image: 'style-05-milk-tea-beige.webp',
      price: '¥13,200〜',
      time: '180分',
      menu: 'ダブルカラー'
    },
    {
      id: 6,
      name: 'オリーブグレージュボブ',
      categories: ['bob', 'color'],
      staff: '佐伯 莉子',
      image: 'style-06-olive-greige-bob.webp',
      price: '¥10,500〜',
      time: '120分',
      menu: 'カット＋透明感カラー'
    },
    {
      id: 7,
      name: '艶感ストレートボブ',
      categories: ['bob'],
      staff: '佐伯 莉子',
      image: 'style-07-straight-bob.webp',
      price: '¥8,800〜',
      time: '90分',
      menu: 'カット＋髪質改善トリートメント'
    },
    {
      id: 8,
      name: '顔まわりくびれミディ',
      categories: ['medium', 'color'],
      staff: '神崎 澪',
      image: 'style-08-kubire-medium.webp',
      price: '¥8,800〜',
      time: '90分',
      menu: '顔まわりカット＋カラー'
    },
    {
      id: 9,
      name: 'ペールベージュカラー',
      categories: ['bleach', 'color'],
      staff: '瀬戸 蓮',
      image: 'style-09-pale-beige.webp',
      price: '¥15,400〜',
      time: '180分',
      menu: 'ケアブリーチカラー'
    },
    {
      id: 10,
      name: 'ナチュラルウルフ',
      categories: ['short', 'color'],
      staff: '白石 由奈',
      image: 'style-10-natural-wolf.webp',
      price: '¥8,800〜',
      time: '90分',
      menu: 'カット＋カラー'
    },
    {
      id: 11,
      name: '韓国風ロングウェーブ',
      categories: ['long', 'arrange'],
      staff: '神崎 澪',
      image: 'style-11-long-wave.webp',
      price: '¥4,500〜',
      time: '60分',
      menu: 'カット'
    },
    {
      id: 12,
      name: 'メンズニュアンスショート',
      categories: ['mens', 'cut'],
      staff: '瀬戸 蓮',
      image: 'style-12-mens-short.webp',
      price: '¥9,900〜',
      time: '120分',
      menu: 'メンズニュアンスパーマ'
    }
  ];

  /* --- Staff データ --- */
  var RESERVE_URL = 'https://beauty.hotpepper.jp/';

  var staffData = [
    {
      id: 'mio',
      name: '神崎 澪',
      role: 'Top Stylist',
      image: 'staff-mio-kanzaki.webp',
      instagram: '@mio_lithe',
      skills: '顔まわりカット、透明感カラー、似合わせ提案',
      bio: '顔まわりのバランスと、肌になじむ透明感カラーが得意。初めての方でも相談しやすい丁寧なカウンセリングで、日常に馴染む上品なヘアを提案します。',
      styles: ['シアーベージュレイヤー', '韓国風フェイスレイヤー', '顔まわりくびれミディ', '韓国風ロングウェーブ'],
      schedule: '火・水・金・土・日',
      scheduleNote: '月・木 休'
    },
    {
      id: 'yuna',
      name: '白石 由奈',
      role: 'Stylist',
      image: 'staff-yuna-shiraishi.webp',
      instagram: '@yuna_lithe',
      skills: '韓国風レイヤー、暗髪カラー、ナチュラルヘア',
      bio: '作り込みすぎない韓国風レイヤーや、暗髪でも重く見えないカラーが得意。柔らかい雰囲気で、初めての来店でも話しやすいスタイリストです。',
      styles: ['グレージュロング', '暗髪ブルーブラック', 'ナチュラルウルフ'],
      schedule: '水・木・土・日',
      scheduleNote: '月・火・金 休'
    },
    {
      id: 'riko',
      name: '佐伯 莉子',
      role: 'Stylist',
      image: 'staff-riko-saeki.webp',
      instagram: '@riko_lithe',
      skills: 'ボブ、ミディアム、髪質改善カラー',
      bio: '艶感のあるボブや、髪質改善カラーを組み合わせた上品なスタイルが得意。髪の扱いやすさと、きれいに見えるシルエットを大切にしています。',
      styles: ['オリーブグレージュボブ', '艶感ストレートボブ'],
      schedule: '火・木・金・土',
      scheduleNote: '月・水・日 休'
    },
    {
      id: 'ren',
      name: '瀬戸 蓮',
      role: 'Colorist',
      image: 'staff-ren-seto.webp',
      instagram: '@ren_lithe',
      skills: 'ハイトーン、ダブルカラー、ブリーチカラー',
      bio: '派手すぎない上品なブリーチカラーや、透明感のあるハイトーンが得意。学生でも挑戦しやすいカラー提案から、しっかり雰囲気を変えるデザインまで対応します。',
      styles: ['ミルクティーベージュ', 'ペールベージュカラー', 'メンズニュアンスショート'],
      schedule: '火・水・木・金・土',
      scheduleNote: '月・日 休'
    }
  ];

  /* --- 画像パス解決 --- */
  function getAssetPath(filename) {
    var base = document.body.getAttribute('data-base') || '';
    return base + 'assets/images/' + filename;
  }

  /* --- Style フィルター & モーダル --- */
  function initStyle() {
    var filterBtns = document.querySelectorAll('.style-filter__btn');
    var styleCards = document.querySelectorAll('.style-card');
    var modal = createModalController('style-modal');

    if (filterBtns.length) {
      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var filter = btn.getAttribute('data-filter');

          filterBtns.forEach(function (b) {
            b.classList.remove('is-active');
          });
          btn.classList.add('is-active');

          styleCards.forEach(function (card) {
            var cats = (card.getAttribute('data-categories') || '').split(',');
            if (filter === 'all' || cats.indexOf(filter) !== -1) {
              card.classList.remove('is-hidden');
            } else {
              card.classList.add('is-hidden');
            }
          });
        });
      });
    }

    if (modal && styleCards.length) {
      styleCards.forEach(function (card) {
        var openStyleModal = function () {
          var id = parseInt(card.getAttribute('data-style-id'), 10);
          var data = styleData.find(function (s) {
            return s.id === id;
          });
          if (!data) return;

          var imgEl = modal.el.querySelector('.modal__img img');
          var titleEl = modal.el.querySelector('#style-modal-title');
          var staffEl = modal.el.querySelector('[data-modal-staff]');
          var priceEl = modal.el.querySelector('[data-modal-price]');
          var timeEl = modal.el.querySelector('[data-modal-time]');
          var menuEl = modal.el.querySelector('[data-modal-menu]');

          if (imgEl) {
            imgEl.src = getAssetPath(data.image);
            imgEl.alt = data.name;
          }
          if (titleEl) titleEl.textContent = data.name;
          if (staffEl) staffEl.textContent = data.staff;
          if (priceEl) priceEl.textContent = data.price;
          if (timeEl) timeEl.textContent = data.time;
          if (menuEl) menuEl.textContent = data.menu;

          modal.open(card);
        };

        card.addEventListener('click', openStyleModal);
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openStyleModal();
          }
        });
      });
    }
  }

  /* --- Staff モーダル --- */
  function initStaff() {
    var staffCards = document.querySelectorAll('.staff-card[data-staff-id]');
    var modal = createModalController('staff-modal');
    if (!modal || !staffCards.length) return;

    staffCards.forEach(function (card) {
      card.addEventListener('click', function () {
        openStaffModal(card);
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openStaffModal(card);
        }
      });
    });

    function openStaffModal(card) {
        var id = card.getAttribute('data-staff-id');
        var data = staffData.find(function (s) {
          return s.id === id;
        });
        if (!data) return;

        var imgEl = modal.el.querySelector('.modal__img img');
        var nameEl = modal.el.querySelector('#staff-modal-title');
        var roleEl = modal.el.querySelector('[data-modal-role]');
        var bioEl = modal.el.querySelector('[data-modal-bio]');
        var instaEl = modal.el.querySelector('[data-modal-instagram]');
        var skillsListEl = modal.el.querySelector('.modal__skills-list');
        var stylesEl = modal.el.querySelector('.modal__styles-list');
        var scheduleEl = modal.el.querySelector('[data-modal-schedule]');
        var scheduleNoteEl = modal.el.querySelector('[data-modal-schedule-note]');
        var reserveEl = modal.el.querySelector('[data-modal-reserve]');

        if (imgEl) {
          imgEl.src = getAssetPath(data.image);
          imgEl.alt = data.name;
        }
        if (nameEl) nameEl.textContent = data.name;
        if (roleEl) roleEl.textContent = data.role;
        if (bioEl) bioEl.textContent = data.bio;
        if (instaEl) instaEl.textContent = data.instagram;
        if (scheduleEl) scheduleEl.textContent = data.schedule || '';
        if (scheduleNoteEl) {
          scheduleNoteEl.textContent = data.scheduleNote ? '※' + data.scheduleNote : '';
        }
        if (reserveEl) {
          reserveEl.href = RESERVE_URL;
          reserveEl.setAttribute('aria-label', data.name + 'を指名して予約する');
        }

        renderModalTags(skillsListEl, data.skills.split(/[、,]/));
        renderModalTags(stylesEl, data.styles);

        modal.open(card);
    }

    function renderModalTags(container, items) {
      if (!container) return;
      container.innerHTML = '';
      items.forEach(function (item) {
        var text = String(item).trim();
        if (!text) return;
        var tag = document.createElement('span');
        tag.className = 'modal__tag';
        tag.textContent = text;
        container.appendChild(tag);
      });
    }
  }

  /* --- FAQ アコーディオン --- */
  function initFaq() {
    var items = document.querySelectorAll('.faq-item');
    if (!items.length) return;

    items.forEach(function (item) {
      var question = item.querySelector('.faq-item__question');
      var answer = item.querySelector('.faq-item__answer');
      if (!question || !answer) return;

      answer.style.maxHeight = '0px';

      answer.addEventListener('transitionend', function (e) {
        if (e.propertyName !== 'max-height') return;
        if (item.classList.contains('is-open')) {
          answer.style.maxHeight = 'none';
        }
      });

      question.addEventListener('click', function () {
        var isOpen = item.classList.contains('is-open');

        items.forEach(function (other) {
          if (other !== item && other.classList.contains('is-open')) {
            closeFaqItem(other);
          }
        });

        if (isOpen) {
          closeFaqItem(item);
        } else {
          openFaqItem(item);
        }
      });
    });

    window.addEventListener('resize', function () {
      items.forEach(function (item) {
        if (!item.classList.contains('is-open')) return;
        var answer = item.querySelector('.faq-item__answer');
        if (!answer) return;
        answer.style.maxHeight = answer.scrollHeight + 'px';
      });
    });

    function openFaqItem(item) {
      var question = item.querySelector('.faq-item__question');
      var answer = item.querySelector('.faq-item__answer');
      if (!question || !answer) return;

      item.classList.add('is-open');
      question.setAttribute('aria-expanded', 'true');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }

    function closeFaqItem(item) {
      var question = item.querySelector('.faq-item__question');
      var answer = item.querySelector('.faq-item__answer');
      if (!question || !answer) return;

      if (answer.style.maxHeight === 'none' || answer.style.maxHeight === '') {
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }

      requestAnimationFrame(function () {
        answer.style.maxHeight = '0px';
      });

      item.classList.remove('is-open');
      question.setAttribute('aria-expanded', 'false');
    }
  }

  /* --- Recruit フォーム（デモ） --- */
  function initRecruitForm() {
    var form = document.getElementById('recruit-form');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      alert('このフォームはデモ用です。実際の送信は行われません。');
    });
  }

  /* --- 初期化 --- */
  document.addEventListener('DOMContentLoaded', function () {
    initLoader();
    initHeader();
    initMobileNav();
    initScrollAnimation();
    initImages();
    initStyle();
    initStaff();
    initFaq();
    initRecruitForm();
  });
})();

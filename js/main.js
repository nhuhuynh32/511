/* ==========================================================================
   ITZY CHAERYEONG (李彩領) — Lightweight Interactive Controller
   No external dependencies.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- Utilities ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  let toastTimer;
  function showToast(msg) {
    let toast = $('#site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  /* ---------- Sticky Header & Back to Top ---------- */
  const header = $('.site-header');
  const backToTop = $('#back-to-top');

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (backToTop) backToTop.classList.toggle('is-visible', y > 480);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Mobile Nav Toggle ---------- */
  const navToggle = $('#nav-toggle');
  const navMenu = $('#nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
    });

    $$('.nav-link[href^="#"], .nav-dropdown__item', navMenu).forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('is-open') && !navMenu.contains(e.target) && !navToggle.contains(e.target)) {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Live Search ---------- */
  const SEARCH_INDEX = [
    { cat: '首頁區塊', title: '個人簡介與基本資料', keywords: '簡介 生日 2001 論山 JYP 舞者 Serena', url: 'index.html#a1' },
    { cat: '音樂作品', title: 'Solo 迷你專輯《Lovesick》曲目表', keywords: 'Lovesick Moonlit Club Scent Favorite Reason 專輯 2026 solo', url: 'index.html#discography' },
    { cat: '舞台影像', title: 'CHAERYEONG "Lovesick" Official M/V', keywords: 'MV Lovesick 影片 youtube 官方', url: 'index.html#a2' },
    { cat: '舞台影像', title: 'CHAERYEONG "Lovesick" Performance Video 4K', keywords: 'performance 舞蹈 4k 舞台', url: 'index.html#a2' },
    { cat: '舞台影像', title: 'ITZY "WANNABE" & "Motto" 官方 MV', keywords: 'WANNABE Motto ITZY 團體 MV', url: 'index.html#a2' },
    { cat: '舞台影像', title: 'Studio Choom Artist Of The Month 獨舞', keywords: '直拍 focus studio choom dance 跳舞', url: 'index.html#a2' },
    { cat: '精選寫真', title: '彩領寫真藝廊（6 張高畫質照片）', keywords: '照片 圖片 寫真 gallery 相簿', url: 'index.html#gallery' },
    { cat: '活動資訊', title: '粉絲簽名會：旗山車站故事館（2026/10/01）', keywords: '簽名會 旗山 地圖 交通 活動 時間', url: 'index.html#event' },
    { cat: '周邊商品', title: '《Lovesick》專輯、寫真與應援周邊', keywords: '商品 購買 專輯 小卡 海報 shop', url: 'shop.html' },
    { cat: '聯絡資訊', title: '粉絲俱樂部聯絡方式與留言表單', keywords: '聯絡 地址 電話 信箱 內門 實踐 大學', url: 'contact.html' }
  ];

  const searchForm = $('#nav-search-form');
  const searchInput = $('#nav-search-input');
  const searchResults = $('#search-results');

  if (searchForm && searchInput && searchResults) {
    const renderResults = (query) => {
      const q = query.trim().toLowerCase();
      if (!q) {
        searchResults.classList.remove('is-visible');
        searchResults.innerHTML = '';
        return;
      }

      const matches = SEARCH_INDEX.filter((item) =>
        (item.title + ' ' + item.cat + ' ' + item.keywords).toLowerCase().includes(q)
      );

      if (matches.length === 0) {
        searchResults.innerHTML = '<div class="search-result-empty">找不到符合的內容，試試「Lovesick」、「直拍」或「旗山」</div>';
      } else {
        searchResults.innerHTML = matches
          .map(
            (m) => `
              <a class="search-result-item" href="${m.url}">
                <span class="search-result-item__cat">${m.cat}</span>
                <span class="search-result-item__title">${m.title}</span>
              </a>`
          )
          .join('');
      }
      searchResults.classList.add('is-visible');
    };

    searchInput.addEventListener('input', (e) => renderResults(e.target.value));
    searchInput.addEventListener('focus', (e) => {
      if (e.target.value.trim()) renderResults(e.target.value);
    });

    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const first = $('.search-result-item', searchResults);
      if (first) {
        window.location.href = first.getAttribute('href');
        searchResults.classList.remove('is-visible');
        if (navMenu) navMenu.classList.remove('is-open');
      } else {
        renderResults(searchInput.value);
      }
    });

    document.addEventListener('click', (e) => {
      if (!searchForm.contains(e.target)) {
        searchResults.classList.remove('is-visible');
      }
    });
  }

  /* ---------- Hero Carousel ---------- */
  const hero = $('#hero-carousel');
  if (hero) {
    const slides = $$('.hero__slide', hero);
    const dots = $$('.hero__dot', hero);
    const prevBtn = $('#hero-prev', hero);
    const nextBtn = $('#hero-next', hero);
    const counter = $('#hero-counter', hero);
    let current = 0;
    let timer = null;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const showSlide = (idx) => {
      current = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const active = i === current;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === current);
        d.setAttribute('aria-selected', String(i === current));
      });
      if (counter) {
        counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      }
    };

    const stopAuto = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const startAuto = () => {
      if (prefersReduced) return;
      stopAuto();
      timer = setInterval(() => showSlide(current + 1), 6500);
    };

    if (prevBtn) prevBtn.addEventListener('click', () => { showSlide(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { showSlide(current + 1); startAuto(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); startAuto(); }));

    hero.addEventListener('mouseenter', stopAuto);
    hero.addEventListener('mouseleave', startAuto);

    let touchStartX = 0;
    hero.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 48) {
        showSlide(dx < 0 ? current + 1 : current - 1);
        startAuto();
      }
    }, { passive: true });

    showSlide(0);
    startAuto();
  }

  /* ---------- Interactive Video Switcher (Click-to-load YouTube) ---------- */
  const videoStage = $('#video-stage');
  const videoCaption = $('#video-caption');
  const videoExtLink = $('#video-ext-link');
  const playlistItems = $$('.playlist__item');

  if (videoStage && playlistItems.length) {
    const loadPoster = (item) => {
      const id = item.dataset.yt;
      const title = item.dataset.title;
      const badge = item.dataset.badge;
      const poster = item.dataset.poster || 'xx/1793347996290.jpg';
      const watchUrl = `https://www.youtube.com/watch?v=${id}`;

      videoStage.innerHTML = `
        <button type="button" class="video-poster" id="video-play-btn" aria-label="播放 ${title}">
          <img class="video-poster__img" src="${poster}" alt="${title}" loading="lazy">
          <span class="video-poster__scrim" aria-hidden="true"></span>
          <span class="video-poster__play" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>
          </span>
          <span class="video-poster__info">
            <span class="video-poster__badge">${badge}</span>
            <span class="video-poster__title">${title}</span>
          </span>
        </button>`;

      if (videoCaption) videoCaption.textContent = title;
      if (videoExtLink) videoExtLink.href = watchUrl;

      const playBtn = $('#video-play-btn', videoStage);
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          videoStage.innerHTML = `
            <iframe
              src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0"
              title="${title}"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen>
            </iframe>`;
        });
      }
    };

    playlistItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        if (e.target.closest('.playlist__ext')) return;
        playlistItems.forEach((el) => el.classList.remove('is-active'));
        item.classList.add('is-active');
        loadPoster(item);
      });
    });

    loadPoster(playlistItems[0]);
  }

  /* ---------- Gallery Lightbox ---------- */
  const galleryCards = $$('.gallery-card');
  const lightbox = $('#lightbox');

  if (galleryCards.length && lightbox) {
    const lbImg = $('#lightbox-img', lightbox);
    const lbCap = $('#lightbox-caption', lightbox);
    const lbClose = $('#lightbox-close', lightbox);
    const lbPrev = $('#lightbox-prev', lightbox);
    const lbNext = $('#lightbox-next', lightbox);
    let lbIndex = 0;

    const showLightbox = (idx) => {
      lbIndex = (idx + galleryCards.length) % galleryCards.length;
      const card = galleryCards[lbIndex];
      const img = $('img', card);
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = card.dataset.caption || img.alt;
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    galleryCards.forEach((card, i) => {
      card.addEventListener('click', () => showLightbox(i));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showLightbox(i);
        }
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => showLightbox(lbIndex - 1));
    lbNext.addEventListener('click', () => showLightbox(lbIndex + 1));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
      if (e.key === 'ArrowRight') showLightbox(lbIndex + 1);
    });
  }

  /* ---------- Scroll Reveal ---------- */
  const reveals = $$('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Shop Filter & Demo Cart ---------- */
  const filterPills = $$('.filter-pill');
  const productCards = $$('.product-card');

  if (filterPills.length && productCards.length) {
    filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const cat = pill.dataset.filter;
        filterPills.forEach((p) => p.classList.toggle('is-active', p === pill));
        productCards.forEach((card) => {
          card.style.display = cat === 'all' || card.dataset.category === cat ? '' : 'none';
        });
      });
    });
  }

  const cartTrigger = $('#cart-trigger');
  const cartDrawer = $('#cart-drawer');
  const cartBackdrop = $('#cart-backdrop');
  const cartClose = $('#cart-close');
  const cartItemsEl = $('#cart-items');
  const cartTotalEl = $('#cart-total');
  const cartCountEl = $('#cart-count');
  const cartCheckout = $('#cart-checkout');

  if (cartDrawer && cartItemsEl) {
    const STORAGE_KEY = 'chaeryeong_demo_cart';
    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      cart = [];
    }

    const saveCart = () => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch {}
    };

    const renderCart = () => {
      const totalQty = cart.reduce((s, item) => s + item.qty, 0);
      const totalPrice = cart.reduce((s, item) => s + item.qty * item.price, 0);
      if (cartCountEl) cartCountEl.textContent = totalQty;
      if (cartTotalEl) cartTotalEl.textContent = `NT$ ${totalPrice.toLocaleString()}`;

      if (!cart.length) {
        cartItemsEl.innerHTML = '<p class="empty-state">購物車目前是空的，挑選喜歡的作品吧。</p>';
        return;
      }

      cartItemsEl.innerHTML = cart
        .map(
          (item) => `
            <div class="cart-item" data-id="${item.id}">
              <img src="${item.img}" alt="${item.name}">
              <div>
                <div class="cart-item__name">${item.name}</div>
                <div class="cart-item__price">NT$ ${item.price.toLocaleString()}</div>
                <div class="cart-qty">
                  <button type="button" data-action="dec" aria-label="減少數量">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-action="inc" aria-label="增加數量">+</button>
                </div>
              </div>
              <button type="button" class="icon-btn" data-action="remove" aria-label="移除 ${item.name}" style="width:30px;height:30px;">×</button>
            </div>`
        )
        .join('');
    };

    const openCart = () => {
      cartDrawer.classList.add('is-open');
      cartBackdrop.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };

    const closeCart = () => {
      cartDrawer.classList.remove('is-open');
      cartBackdrop.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    if (cartTrigger) cartTrigger.addEventListener('click', openCart);
    if (cartClose) cartClose.addEventListener('click', closeCart);
    if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);

    $$('.add-to-cart').forEach((btn) => {
      btn.addEventListener('click', () => {
        const { id, name, price, img } = btn.dataset;
        const existing = cart.find((i) => i.id === id);
        if (existing) {
          existing.qty += 1;
        } else {
          cart.push({ id, name, price: Number(price), img, qty: 1 });
        }
        saveCart();
        renderCart();
        showToast(`已加入購物車：${name}`);
      });
    });

    cartItemsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const row = btn.closest('.cart-item');
      const id = row.dataset.id;
      const idx = cart.findIndex((i) => i.id === id);
      if (idx === -1) return;

      if (btn.dataset.action === 'inc') cart[idx].qty += 1;
      if (btn.dataset.action === 'dec') {
        cart[idx].qty -= 1;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
      }
      if (btn.dataset.action === 'remove') cart.splice(idx, 1);
      saveCart();
      renderCart();
    });

    if (cartCheckout) {
      cartCheckout.addEventListener('click', () => {
        if (!cart.length) {
          showToast('購物車目前是空的');
          return;
        }
        showToast('此為靜態展示頁面，未進行實際結帳扣款');
      });
    }

    renderCart();
  }

  /* ---------- Contact Form & Copy ---------- */
  const contactForm = $('#contact-form');
  const formFeedback = $('#form-feedback');

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#c-name').value.trim();
      const email = $('#c-email').value.trim();
      const msg = $('#c-message').value.trim();

      if (!name || !email || !msg) {
        formFeedback.className = 'form-feedback is-error';
        formFeedback.textContent = '請完整填寫姓名、電子信箱與留言內容。';
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formFeedback.className = 'form-feedback is-error';
        formFeedback.textContent = '請輸入正確的電子信箱格式。';
        return;
      }

      formFeedback.className = 'form-feedback is-success';
      formFeedback.textContent = `感謝 ${name}！留言已通過表單驗證（此頁面為 GitHub Pages 靜態展示，不會實際寄出信件）。`;
      contactForm.reset();
    });
  }

  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`已複製：${value}`);
      } catch {
        showToast(`請手動複製：${value}`);
      }
    });
  });
})();

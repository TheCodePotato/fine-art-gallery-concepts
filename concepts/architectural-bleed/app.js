(function () {
  'use strict';

  var HERO_CYCLE_MS = 5500;

  function padIndex(idx) {
    var num = idx + 1;
    return num < 10 ? '0' + num : String(num);
  }

  function formatMeta(item) {
    return [item.medium, item.dimensions, item.year]
      .filter(function (part) {
        return part && String(part).trim() !== '';
      })
      .join(' · ');
  }

  function resolveImage(src) {
    return window.SamiGallery ? window.SamiGallery.resolveAsset(src) : src;
  }

  function toCssUrl(src) {
    var safe = String(src || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return 'url("' + safe + '")';
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function initNavigation() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var menu = document.querySelector('[data-nav-menu]');
    if (!toggle || !menu) return;

    function setOpen(isOpen) {
      menu.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    toggle.addEventListener('click', function () {
      var currentlyOpen = menu.classList.contains('is-open');
      setOpen(!currentlyOpen);
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setOpen(false);
      }
    });

    document.addEventListener('click', function (event) {
      if (!menu.classList.contains('is-open')) return;
      if (!menu.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 820 && menu.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  function openLightboxAt(items, index) {
    if (window.SamiLightbox && typeof window.SamiLightbox.open === 'function') {
      window.SamiLightbox.open(items, index);
    }
  }

  function bindAspectRatio(imgEl, targetEl, cssVarName) {
    function syncRatio() {
      if (imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
        var ratio = imgEl.naturalWidth / imgEl.naturalHeight;
        targetEl.style.setProperty(cssVarName, ratio.toFixed(4));
      }
    }

    imgEl.addEventListener('load', syncRatio);
    if (imgEl.complete) {
      syncRatio();
    }
  }

  function createBleedPlate(item, index, allItems) {
    var article = document.createElement('article');
    article.className = 'bleed-plate';
    article.setAttribute('data-artwork-id', item.id);

    // Primary painting button (first <button> inside <article>)
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'bleed-plate__trigger';
    trigger.setAttribute('aria-label', 'View ' + item.title + ' in full screen');
    trigger.addEventListener('click', function () {
      openLightboxAt(allItems, index);
    });

    var img = document.createElement('img');
    img.className = 'bleed-plate__img';
    img.src = resolveImage(item.image);
    img.alt = item.title;
    img.loading = index < 6 ? 'eager' : 'lazy';
    img.decoding = index < 6 ? 'sync' : 'async';
    bindAspectRatio(img, trigger, '--img-ratio');

    // Frosted-glass caption overlay layered directly on top of the painting
    var glass = document.createElement('span');
    glass.className = 'bleed-plate__glass';

    var headRow = document.createElement('span');
    headRow.className = 'bleed-plate__head';

    var titleEl = document.createElement('span');
    titleEl.className = 'bleed-plate__title';
    titleEl.textContent = item.title;

    var cueEl = document.createElement('span');
    cueEl.className = 'bleed-plate__cue';
    cueEl.setAttribute('aria-hidden', 'true');
    cueEl.textContent = '↗';

    headRow.appendChild(titleEl);
    headRow.appendChild(cueEl);
    glass.appendChild(headRow);

    var noteText = item.note !== undefined && item.note !== null ? String(item.note).trim() : '';
    if (noteText) {
      var noteEl = document.createElement('span');
      noteEl.className = 'bleed-plate__note';
      noteEl.setAttribute('data-artwork-note', '');
      noteEl.textContent = noteText;
      glass.appendChild(noteEl);
    }

    var metaText = formatMeta(item);
    if (metaText) {
      var metaEl = document.createElement('span');
      metaEl.className = 'bleed-plate__meta';
      metaEl.textContent = metaText;
      glass.appendChild(metaEl);
    }

    trigger.appendChild(img);
    trigger.appendChild(glass);
    article.appendChild(trigger);

    return article;
  }

  function renderPlates(container, items) {
    if (!container) return;
    container.textContent = '';

    if (!Array.isArray(items) || items.length === 0) {
      var empty = document.createElement('p');
      empty.className = 'plate-empty';
      empty.textContent = 'No paintings are currently listed in the gallery.';
      container.appendChild(empty);
      return;
    }

    var frag = document.createDocumentFragment();
    items.forEach(function (item, idx) {
      frag.appendChild(createBleedPlate(item, idx, items));
    });
    container.appendChild(frag);
  }

  function initHeroShowcase() {
    var showcase = document.querySelector('[data-hero-showcase]');
    if (!showcase || !window.SamiGallery) return null;

    var ambientA = showcase.querySelector('[data-hero-ambient-a]');
    var ambientB = showcase.querySelector('[data-hero-ambient-b]');
    var inspectBtn = showcase.querySelector('[data-hero-inspect]');
    var imgEl = showcase.querySelector('[data-hero-img]');
    var counterEl = showcase.querySelector('[data-hero-counter]');
    var titleEl = showcase.querySelector('[data-hero-title]');
    var noteEl = showcase.querySelector('[data-hero-note]');
    var metaEl = showcase.querySelector('[data-hero-meta]');
    var openBtn = showcase.querySelector('[data-hero-open]');
    var pagerEl = showcase.querySelector('[data-hero-pager]');
    var prevBtn = showcase.querySelector('[data-hero-prev]');
    var nextBtn = showcase.querySelector('[data-hero-next]');
    var dotsEl = showcase.querySelector('[data-hero-dots]');

    var heroItems = [];
    var currentIndex = 0;
    var activeAmbient = 'a';
    var timerId = null;
    var isPaused = false;

    if (imgEl) {
      bindAspectRatio(imgEl, showcase, '--hero-ratio');
    }

    function stopTimer() {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    }

    function startTimer() {
      stopTimer();
      if (heroItems.length <= 1 || isPaused || prefersReducedMotion() || document.hidden) {
        return;
      }
      timerId = window.setInterval(function () {
        if (document.hidden || isPaused) return;
        if (document.querySelector('[data-lightbox]:not([hidden])')) return;
        showSlide((currentIndex + 1) % heroItems.length, true);
      }, HERO_CYCLE_MS);
    }

    function updateDots() {
      if (!dotsEl) return;
      var buttons = dotsEl.querySelectorAll('.hero-showcase__dot');
      buttons.forEach(function (btn, idx) {
        var isCurrent = idx === currentIndex;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
    }

    function renderDots() {
      if (!dotsEl) return;
      dotsEl.textContent = '';

      if (pagerEl) {
        pagerEl.hidden = heroItems.length <= 1;
      }
      if (heroItems.length <= 1) return;

      var frag = document.createDocumentFragment();
      heroItems.forEach(function (item, idx) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'hero-showcase__dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute(
          'aria-label',
          'Show painting ' + (idx + 1) + ' of ' + heroItems.length + ': ' + item.title
        );
        dot.setAttribute('aria-selected', idx === currentIndex ? 'true' : 'false');
        if (idx === currentIndex) {
          dot.classList.add('is-active');
        }
        dot.addEventListener('click', function () {
          showSlide(idx, true);
          startTimer();
        });
        frag.appendChild(dot);
      });
      dotsEl.appendChild(frag);
    }

    function updateAmbient(resolvedSrc, animate) {
      if (!ambientA || !ambientB) return;
      var cssBg = toCssUrl(resolvedSrc);

      if (!animate || prefersReducedMotion()) {
        ambientA.style.backgroundImage = cssBg;
        ambientA.classList.add('is-visible');
        ambientB.classList.remove('is-visible');
        activeAmbient = 'a';
        return;
      }

      if (activeAmbient === 'a') {
        ambientB.style.backgroundImage = cssBg;
        ambientB.classList.add('is-visible');
        ambientA.classList.remove('is-visible');
        activeAmbient = 'b';
      } else {
        ambientA.style.backgroundImage = cssBg;
        ambientA.classList.add('is-visible');
        ambientB.classList.remove('is-visible');
        activeAmbient = 'a';
      }
    }

    function showSlide(index, animate) {
      if (!heroItems.length) return;
      currentIndex = ((index % heroItems.length) + heroItems.length) % heroItems.length;
      var item = heroItems[currentIndex];
      var resolvedSrc = resolveImage(item.image);

      updateAmbient(resolvedSrc, animate);

      if (imgEl) {
        if (animate && !prefersReducedMotion()) {
          imgEl.classList.remove('is-entering');
          void imgEl.offsetWidth;
          imgEl.classList.add('is-entering');
        }
        imgEl.src = resolvedSrc;
        imgEl.alt = item.title + ', oil and acrylic painting on canvas by Sami Baaklini';
      }

      if (inspectBtn) {
        inspectBtn.setAttribute('aria-label', 'View ' + item.title + ' in full screen');
      }

      if (openBtn) {
        openBtn.setAttribute('aria-label', 'View work: ' + item.title);
      }

      if (counterEl) {
        counterEl.textContent = padIndex(currentIndex) + ' / ' + padIndex(heroItems.length - 1);
      }

      if (titleEl) {
        titleEl.textContent = item.title;
      }

      if (noteEl) {
        var noteText = item.note !== undefined && item.note !== null ? String(item.note).trim() : '';
        if (noteText) {
          noteEl.textContent = noteText;
          noteEl.hidden = false;
        } else {
          noteEl.textContent = '';
          noteEl.hidden = true;
        }
      }

      if (metaEl) {
        var metaText = formatMeta(item);
        metaEl.textContent = metaText;
        metaEl.hidden = !metaText;
      }

      updateDots();
    }

    function openCurrentInLightbox() {
      var list = heroItems.length ? heroItems : window.SamiGallery.getAll();
      if (!list.length) return;
      openLightboxAt(list, Math.min(currentIndex, list.length - 1));
    }

    if (inspectBtn) {
      inspectBtn.addEventListener('click', openCurrentInLightbox);
    }

    if (openBtn) {
      openBtn.addEventListener('click', openCurrentInLightbox);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (heroItems.length <= 1) return;
        showSlide(currentIndex - 1, true);
        startTimer();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (heroItems.length <= 1) return;
        showSlide(currentIndex + 1, true);
        startTimer();
      });
    }

    showcase.addEventListener('mouseenter', function () {
      isPaused = true;
      stopTimer();
    });

    showcase.addEventListener('mouseleave', function () {
      isPaused = false;
      startTimer();
    });

    showcase.addEventListener('focusin', function () {
      isPaused = true;
      stopTimer();
    });

    showcase.addEventListener('focusout', function (event) {
      if (!showcase.contains(event.relatedTarget)) {
        isPaused = false;
        startTimer();
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopTimer();
      } else {
        startTimer();
      }
    });

    return {
      sync: function (items) {
        heroItems = Array.isArray(items) ? items : [];
        if (currentIndex >= heroItems.length) {
          currentIndex = 0;
        }
        renderDots();
        showSlide(currentIndex, false);
        startTimer();
      }
    };
  }

  function initHomeView() {
    var featuredGrid = document.querySelector('[data-featured-grid]');
    var heroShowcase = initHeroShowcase();
    if (!featuredGrid && !heroShowcase) return;
    if (!window.SamiGallery) return;

    function syncHome(items) {
      var all = Array.isArray(items) ? items : window.SamiGallery.getAll();
      if (heroShowcase) {
        heroShowcase.sync(all);
      }
      if (featuredGrid) {
        var featured = window.SamiGallery.getFeatured();
        var nonOpening = all.slice(1);
        var pool = featured.filter(function (item) {
          return all.length > 2 ? item.id !== all[0].id : true;
        });
        var selection = pool.length >= 2 ? pool.slice(0, 2) : (nonOpening.length >= 2 ? nonOpening.slice(0, 2) : all.slice(0, 2));
        renderPlates(featuredGrid, selection);
      }
    }

    window.SamiGallery.load().then(function (items) {
      syncHome(items);
    });

    window.SamiGallery.subscribe(function (items) {
      syncHome(items);
    });
  }

  function initGalleryView() {
    var galleryGrid = document.querySelector('[data-gallery-grid]');
    if (!galleryGrid || !window.SamiGallery) return;

    var countEl = document.querySelector('[data-gallery-count]');

    function syncGallery(items) {
      var list = Array.isArray(items) ? items : window.SamiGallery.getAll();
      if (countEl) {
        countEl.textContent = list.length + (list.length === 1 ? ' work' : ' works');
      }
      renderPlates(galleryGrid, list);
    }

    window.SamiGallery.load().then(function (items) {
      syncGallery(items);
    });

    window.SamiGallery.subscribe(function (items) {
      syncGallery(items);
    });
  }

  function initAdminView() {
    var adminForm = document.querySelector('[data-admin-form]');
    if (!adminForm || !window.SamiAdmin) return;
    window.SamiAdmin.init();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavigation();
    initHomeView();
    initGalleryView();
    initAdminView();
  });
})();

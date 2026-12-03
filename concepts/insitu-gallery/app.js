(function (global) {
  'use strict';

  var WALL_MODE_STORAGE_KEY = 'sami_insitu_wall_mode';

  function initNavigation() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var menu = document.querySelector('[data-nav-menu]');
    if (!toggle || !menu) return;

    function setOpen(nextOpen) {
      menu.classList.toggle('is-open', nextOpen);
      toggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    }

    toggle.addEventListener('click', function () {
      var isOpen = menu.classList.contains('is-open');
      setOpen(!isOpen);
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!menu.classList.contains('is-open')) return;
      if (menu.contains(event.target) || toggle.contains(event.target)) return;
      setOpen(false);
    });

    global.addEventListener('resize', function () {
      if (global.innerWidth > 780 && menu.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  function formatMeta(item) {
    return [item.medium, item.dimensions, item.year]
      .filter(function (part) {
        return typeof part === 'string' && part.trim() !== '';
      })
      .join(' · ');
  }

  function openLightbox(items, index) {
    if (global.SamiLightbox && typeof global.SamiLightbox.open === 'function') {
      global.SamiLightbox.open(items, index);
    }
  }

  function createWallArtwork(item, imgClassName) {
    var img = document.createElement('img');
    img.className = 'wall-artwork ' + imgClassName;
    img.src = global.SamiGallery.resolveAsset(item.image);
    img.alt = item.title || 'Painting by Sami Baaklini';
    return img;
  }

  function buildPlacard(item, options) {
    var opts = options || {};
    var placard = document.createElement('div');
    placard.className = opts.extraClass ? 'wall-placard ' + opts.extraClass : 'wall-placard';

    var titleEl = document.createElement(opts.headingTag || 'h2');
    titleEl.className = 'wall-placard__title';
    titleEl.textContent = item.title || 'Untitled Artwork';
    placard.appendChild(titleEl);

    var noteText = item.note !== undefined && item.note !== null ? String(item.note).trim() : '';
    if (noteText) {
      var noteEl = document.createElement('p');
      noteEl.className = 'wall-placard__note';
      noteEl.setAttribute('data-artwork-note', '');
      noteEl.textContent = noteText;
      placard.appendChild(noteEl);
    }

    var metaText = formatMeta(item);
    if (metaText) {
      var metaEl = document.createElement('p');
      metaEl.className = 'wall-placard__meta';
      metaEl.textContent = metaText;
      placard.appendChild(metaEl);
    }

    return placard;
  }

  function initEntranceHero() {
    var heroTrigger = document.querySelector('[data-hero-trigger]');
    if (!heroTrigger || !global.SamiGallery) return;

    heroTrigger.addEventListener('click', function () {
      var catalog = global.SamiGallery.getAll();
      if (!catalog || catalog.length === 0) return;
      var targetIdx = catalog.findIndex(function (entry) {
        return entry.id === 'sami-crimson-cadence' || entry.title === 'Crimson Cadence';
      });
      openLightbox(catalog, targetIdx >= 0 ? targetIdx : 0);
    });
  }

  function initFeaturedWall() {
    var container = document.querySelector('[data-featured-grid]');
    if (!container || !global.SamiGallery) return;

    function render() {
      var catalog = global.SamiGallery.getAll();
      var featured = global.SamiGallery.getFeatured();

      // Exclude Crimson Cadence from the 2-painting wall preview since it hangs in the entrance hero
      var nonHeroFeatured = featured.filter(function (item) {
        return item.id !== 'sami-crimson-cadence' && item.title !== 'Crimson Cadence';
      });
      var selected = (nonHeroFeatured.length >= 2 ? nonHeroFeatured : featured).slice(0, 2);

      container.textContent = '';

      selected.forEach(function (item) {
        var article = document.createElement('article');
        article.className = 'featured-hanging';

        var trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'featured-hanging__trigger';
        trigger.setAttribute('aria-label', 'Inspect ' + item.title + ' in full view');
        trigger.appendChild(createWallArtwork(item, 'featured-hanging__img'));
        trigger.addEventListener('click', function () {
          var fullIndex = catalog.findIndex(function (entry) {
            return entry.id === item.id;
          });
          if (fullIndex >= 0) {
            openLightbox(catalog, fullIndex);
          } else {
            openLightbox(selected, selected.indexOf(item));
          }
        });

        var placard = buildPlacard(item, {
          headingTag: 'h3'
        });

        article.appendChild(trigger);
        article.appendChild(placard);
        container.appendChild(article);
      });
    }

    global.SamiGallery.load().then(render);
    global.SamiGallery.subscribe(render);
  }

  function initWallModeSwitch() {
    var stage = document.querySelector('[data-gallery-stage]');
    var buttons = document.querySelectorAll('[data-wall-mode]');
    if (!stage || buttons.length === 0) return;

    function applyMode(mode) {
      var normalized = mode === 'canvas' ? 'canvas' : 'wall';
      stage.setAttribute('data-display-mode', normalized);

      buttons.forEach(function (btn) {
        var active = btn.getAttribute('data-wall-mode') === normalized;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      try {
        global.sessionStorage.setItem(WALL_MODE_STORAGE_KEY, normalized);
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    var saved = 'wall';
    try {
      var stored = global.sessionStorage.getItem(WALL_MODE_STORAGE_KEY);
      if (stored === 'canvas' || stored === 'wall') {
        saved = stored;
      }
    } catch (_) {
      // Ignore storage restrictions
    }
    applyMode(saved);

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyMode(btn.getAttribute('data-wall-mode'));
      });
    });
  }

  function initGalleryWall() {
    var grid = document.querySelector('[data-gallery-grid]');
    if (!grid || !global.SamiGallery) return;

    var countEl = document.querySelector('[data-gallery-count]');

    function render(items) {
      var catalog = Array.isArray(items) ? items : global.SamiGallery.getAll();
      grid.textContent = '';

      if (countEl) {
        countEl.textContent = catalog.length === 1 ? '1 work' : catalog.length + ' works';
      }

      catalog.forEach(function (item, index) {
        var article = document.createElement('article');
        article.className = 'wall-hanging';

        var trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'wall-hanging__trigger';
        trigger.setAttribute('aria-label', 'Inspect ' + item.title + ' in full view');
        trigger.appendChild(createWallArtwork(item, 'wall-hanging__img'));
        trigger.addEventListener('click', function () {
          openLightbox(catalog, index);
        });

        var placard = buildPlacard(item, {
          headingTag: 'h2',
          extraClass: 'wall-hanging__placard'
        });

        article.appendChild(trigger);
        article.appendChild(placard);
        grid.appendChild(article);
      });
    }

    global.SamiGallery.load().then(render);
    global.SamiGallery.subscribe(render);
  }

  function initStudioAdmin() {
    if (!global.SamiAdmin || !document.querySelector('[data-admin-form]')) return;
    global.SamiAdmin.init();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavigation();
    initEntranceHero();
    initWallModeSwitch();
    initFeaturedWall();
    initGalleryWall();
    initStudioAdmin();
  });
})(window);

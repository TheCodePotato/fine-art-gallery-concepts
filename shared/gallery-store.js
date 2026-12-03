(function (global) {
  'use strict';

  const STORAGE_KEY = 'sami_baaklini_gallery_v1';
  const EVENT_NAME = 'sami:gallery-updated';
  const DEFAULT_CATEGORIES = Object.freeze([
    'Oil & Acrylic',
    'Abstract',
    'Figurative',
    'Expressionist'
  ]);

  const BASELINE_CATALOG = [
    {
      id: 'sami-crimson-cadence',
      title: 'Crimson Cadence',
      note: 'Warm vermilion rhythms anchored by quiet charcoal geometry.',
      category: 'Expressionist',
      medium: 'Oil & Acrylic on Canvas',
      dimensions: '90 × 75 cm',
      year: '2017',
      image: 'assets/images/painting.png',
      featured: true
    },
    {
      id: 'sami-azure-convergence',
      title: 'Azure Convergence',
      note: 'Layered blues opening onto a stillness beneath movement.',
      category: 'Abstract',
      medium: 'Oil & Acrylic on Canvas',
      dimensions: '80 × 80 cm',
      year: '2016',
      image: 'assets/images/painting2.png',
      featured: true
    },
    {
      id: 'sami-chorus-in-light',
      title: 'Chorus in Light',
      note: 'Intersecting figures emerging slowly from luminous morning pigment.',
      category: 'Figurative',
      medium: 'Oil & Acrylic on Canvas',
      dimensions: '80 × 100 cm',
      year: '2016',
      image: 'assets/images/painting3.png',
      featured: true
    },
    {
      id: 'sami-reverie-in-cobalt',
      title: 'Reverie in Cobalt',
      note: '',
      category: 'Figurative',
      medium: 'Oil & Acrylic on Canvas',
      dimensions: '75 × 95 cm',
      year: '2015',
      image: 'assets/images/painting4.png',
      featured: false
    },
    {
      id: 'sami-ochre-procession',
      title: 'Ochre Procession',
      note: 'Earthy ochre planes balanced against crisp sculptural contours.',
      category: 'Oil & Acrylic',
      medium: 'Oil & Acrylic on Canvas',
      dimensions: '90 × 90 cm',
      year: '2017',
      image: 'assets/images/painting5.png',
      featured: false
    }
  ];

  function detectRootUrl() {
    const scriptEl =
      document.currentScript ||
      document.querySelector('script[src*="gallery-store.js"]');

    const explicitRoot =
      (scriptEl && scriptEl.getAttribute('data-root')) ||
      (document.documentElement && document.documentElement.getAttribute('data-root'));

    if (explicitRoot) {
      const normalized = explicitRoot.endsWith('/') ? explicitRoot : explicitRoot + '/';
      try {
        return new URL(normalized, global.location.href).href;
      } catch (_) {
        // Fall through to script src detection
      }
    }

    if (scriptEl && scriptEl.src) {
      try {
        // gallery-store.js sits inside <root>/shared/gallery-store.js
        return new URL('../', scriptEl.src).href;
      } catch (_) {
        // Fall through to location fallback
      }
    }

    return new URL('./', global.location.href).href;
  }

  const ROOT_URL = detectRootUrl();
  let itemsCache = null;
  let inFlightLoad = null;

  function normalizeItem(raw, index) {
    const item = raw && typeof raw === 'object' ? raw : {};
    const title = String(item.title || '').trim() || 'Untitled Artwork';
    const note = item.note !== undefined && item.note !== null ? String(item.note).trim() : '';
    const category = item.category !== undefined && item.category !== null ? String(item.category).trim() : '';
    const medium = String(item.medium || '').trim() || 'Oil & Acrylic on Canvas';
    const dimensions = String(item.dimensions || '').trim();
    const year = item.year !== undefined && item.year !== null ? String(item.year).trim() : '';
    const image = String(item.image || '').trim();
    const id =
      String(item.id || '').trim() ||
      'sami-' + Date.now().toString(36) + '-' + String(index || 0) + '-' + Math.random().toString(36).slice(2, 6);

    return {
      id: id,
      title: title,
      note: note,
      category: category,
      medium: medium,
      dimensions: dimensions,
      year: year,
      image: image,
      featured: Boolean(item.featured)
    };
  }

  function cloneList(list) {
    return (Array.isArray(list) ? list : []).map(function (item) {
      return Object.assign({}, item);
    });
  }

  function normalizeCatalog(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter(function (entry) {
        return entry && typeof entry === 'object' && typeof entry.image === 'string' && entry.image.trim() !== '';
      })
      .map(function (entry, idx) {
        return normalizeItem(entry, idx);
      });
  }

  function readStorage() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw === null) return null;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return normalizeCatalog(parsed);
      }
      if (parsed && Array.isArray(parsed.items)) {
        return normalizeCatalog(parsed.items);
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  function writeStorage(list) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (err) {
      const isQuota =
        err &&
        (err.name === 'QuotaExceededError' ||
          err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
          err.code === 22 ||
          err.code === 1014);
      const wrapped = new Error(
        isQuota
          ? 'Browser storage quota exceeded (~5 MB limit). Try a smaller image, remove older uploads, or export gallery.json.'
          : 'Unable to save gallery changes to browser localStorage.'
      );
      wrapped.code = isQuota ? 'QUOTA_EXCEEDED' : 'STORAGE_ERROR';
      wrapped.cause = err;
      throw wrapped;
    }
  }

  function emitUpdate() {
    try {
      const detail = { items: cloneList(itemsCache || readStorage() || BASELINE_CATALOG) };
      global.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: detail }));
    } catch (_) {
      // Ignore CustomEvent failure in restricted environments
    }
  }

  function resolveAsset(src) {
    if (!src || typeof src !== 'string') return '';
    const trimmed = src.trim();
    if (!trimmed) return '';
    if (/^(data:|blob:|https?:|\/\/)/i.test(trimmed)) {
      return trimmed;
    }
    const cleanRelative = trimmed.replace(/^\.?\//, '');
    try {
      return new URL(cleanRelative, ROOT_URL).href;
    } catch (_) {
      return trimmed;
    }
  }

  async function fetchBaselineCatalog() {
    const url = resolveAsset('data/gallery.json');
    try {
      const response = await fetch(url, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error('HTTP ' + response.status + ' while loading gallery.json');
      }
      const data = await response.json();
      const rawList = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
      const normalized = normalizeCatalog(rawList);
      if (normalized.length > 0) {
        return normalized;
      }
    } catch (_) {
      // Graceful fallback for file:// protocol or offline local previews
    }
    return normalizeCatalog(BASELINE_CATALOG);
  }

  function ensureCacheSync() {
    if (itemsCache !== null) return itemsCache;
    const stored = readStorage();
    if (stored !== null) {
      itemsCache = stored;
      return itemsCache;
    }
    itemsCache = normalizeCatalog(BASELINE_CATALOG);
    return itemsCache;
  }

  async function load(forceRefresh) {
    if (!forceRefresh && itemsCache !== null) {
      return cloneList(itemsCache);
    }

    const stored = readStorage();
    if (stored !== null) {
      itemsCache = stored;
      return cloneList(itemsCache);
    }

    if (inFlightLoad && !forceRefresh) {
      return inFlightLoad.then(cloneList);
    }

    inFlightLoad = fetchBaselineCatalog()
      .then(function (baseline) {
        const latestStored = readStorage();
        itemsCache = latestStored !== null ? latestStored : baseline;
        return itemsCache;
      })
      .finally(function () {
        inFlightLoad = null;
      });

    const loaded = await inFlightLoad;
    return cloneList(loaded);
  }

  function getAll() {
    return cloneList(itemsCache || readStorage() || BASELINE_CATALOG);
  }

  function getFeatured() {
    const all = itemsCache !== null ? itemsCache : (readStorage() || normalizeCatalog(BASELINE_CATALOG));
    const featured = all.filter(function (item) {
      return item.featured;
    });
    return cloneList(featured.length > 0 ? featured : all.slice(0, 3));
  }

  function getCategories() {
    const source = itemsCache !== null ? itemsCache : (readStorage() || normalizeCatalog(BASELINE_CATALOG));
    const seen = new Set();
    const extras = [];

    source.forEach(function (item) {
      if (item.category && !seen.has(item.category)) {
        seen.add(item.category);
        if (DEFAULT_CATEGORIES.indexOf(item.category) === -1) {
          extras.push(item.category);
        }
      }
    });

    const ordered = DEFAULT_CATEGORIES.filter(function (cat) {
      return seen.has(cat);
    });
    return ordered.concat(extras);
  }

  function add(item) {
    if (!item || typeof item !== 'object' || !String(item.image || '').trim()) {
      throw new Error('Artwork image is required.');
    }
    const current = ensureCacheSync();
    const created = normalizeItem(
      Object.assign({}, item, {
        id: item.id || ('sami-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6))
      }),
      0
    );
    const next = [created].concat(current);
    writeStorage(next);
    itemsCache = next;
    emitUpdate();
    return Object.assign({}, created);
  }

  function remove(id) {
    const targetId = String(id || '');
    const current = ensureCacheSync();
    const next = current.filter(function (item) {
      return item.id !== targetId;
    });
    writeStorage(next);
    itemsCache = next;
    emitUpdate();
    return cloneList(next);
  }

  function move(id, direction) {
    const targetId = String(id || '');
    const current = cloneList(ensureCacheSync());
    const idx = current.findIndex(function (item) {
      return item.id === targetId;
    });
    if (idx === -1) return current;

    let step = 0;
    if (direction === 'up' || (typeof direction === 'number' && direction < 0)) {
      step = -1;
    } else if (direction === 'down' || (typeof direction === 'number' && direction > 0)) {
      step = 1;
    }

    const swapIdx = idx + step;
    if (step === 0 || swapIdx < 0 || swapIdx >= current.length) {
      return current;
    }

    const temp = current[idx];
    current[idx] = current[swapIdx];
    current[swapIdx] = temp;

    writeStorage(current);
    itemsCache = current;
    emitUpdate();
    return cloneList(current);
  }

  async function reset() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // Ignore storage errors on clear
    }
    itemsCache = null;
    const fresh = await load(true);
    emitUpdate();
    return fresh;
  }

  function exportJson() {
    const list = itemsCache !== null ? itemsCache : (readStorage() || normalizeCatalog(BASELINE_CATALOG));
    return JSON.stringify(list, null, 2);
  }

  function encodeCanvas(canvas, mime, q) {
    try {
      const url = canvas.toDataURL(mime, q);
      if (url && url.startsWith('data:' + mime)) {
        return url;
      }
    } catch (_) {
      // Ignore unsupported mime
    }
    return null;
  }

  const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
  const EXTENSION_MIME_MAP = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    gif: 'image/gif',
    svg: 'image/svg+xml'
  };

  function getFileExtension(fileName) {
    const match = String(fileName || '').trim().toLowerCase().match(/\.([a-z0-9]+)$/);
    return match ? match[1] : '';
  }

  function normalizeDataUrlMime(dataUrl, fileType, ext) {
    const raw = String(dataUrl || '');
    const expectedMime = (fileType && fileType.startsWith('image/')) ? fileType : (EXTENSION_MIME_MAP[ext] || '');
    if (!expectedMime) return raw;
    if (/^data:(?:application\/octet-stream)?;base64,/i.test(raw) || /^data:[,;]/i.test(raw)) {
      return raw.replace(/^data:[^;,]*/i, 'data:' + expectedMime);
    }
    return raw;
  }

  function compressImageFile(file, maxEdge, quality) {
    const edgeLimit = typeof maxEdge === 'number' && maxEdge > 0 ? maxEdge : 1400;
    const targetQuality = typeof quality === 'number' && quality > 0 && quality <= 1 ? quality : 0.85;

    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error('No image file selected.'));
        return;
      }
      if (typeof file.size === 'number' && file.size === 0) {
        reject(new Error('The selected image file is empty.'));
        return;
      }
      if (typeof file.size === 'number' && file.size > MAX_IMAGE_BYTES) {
        reject(new Error('Image file exceeds 25 MB limit. Please select a smaller file.'));
        return;
      }

      const fileType = String(file.type || '').trim().toLowerCase();
      const ext = getFileExtension(file.name);
      const isImageMime = fileType.startsWith('image/');
      const isAllowedExt = Object.prototype.hasOwnProperty.call(EXTENSION_MIME_MAP, ext);

      if (!isImageMime && !isAllowedExt) {
        reject(new Error('Please select a valid image file (PNG, JPG, WEBP, GIF, or SVG).'));
        return;
      }

      const isSvg = fileType === 'image/svg+xml' || ext === 'svg';
      const isGif = fileType === 'image/gif' || ext === 'gif';

      const reader = new FileReader();
      reader.onerror = function () {
        reject(new Error('Unable to read the selected image file.'));
      };
      reader.onload = function () {
        const rawDataUrl = normalizeDataUrlMime(reader.result, fileType, ext);
        if (!rawDataUrl || !rawDataUrl.startsWith('data:')) {
          reject(new Error('Unable to read the selected image file.'));
          return;
        }
        if (isSvg || isGif) {
          resolve(rawDataUrl);
          return;
        }

        const img = new Image();
        img.onerror = function () {
          reject(new Error('The selected file could not be decoded as an image.'));
        };
        img.onload = function () {
          const naturalW = img.naturalWidth || img.width || 1;
          const naturalH = img.naturalHeight || img.height || 1;
          const longest = Math.max(naturalW, naturalH);
          const scale = longest > edgeLimit ? edgeLimit / longest : 1;
          const width = Math.max(1, Math.round(naturalW * scale));
          const height = Math.max(1, Math.round(naturalH * scale));

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);

          let out = encodeCanvas(canvas, 'image/webp', targetQuality);
          if (!out) {
            // Composite onto white before JPEG encoding so transparent PNGs stay clean
            ctx.save();
            ctx.globalCompositeOperation = 'destination-over';
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);
            ctx.restore();
            out = encodeCanvas(canvas, 'image/jpeg', targetQuality) || canvas.toDataURL();
          }

          // Extra guard so very noisy large uploads stay well inside ~5MB localStorage
          if (out.length > 2000000) {
            const tighter =
              encodeCanvas(canvas, 'image/webp', Math.min(targetQuality, 0.7)) ||
              encodeCanvas(canvas, 'image/jpeg', Math.min(targetQuality, 0.7));
            if (tighter && tighter.length < out.length) {
              out = tighter;
            }
          }

          if (scale === 1) {
            resolve(out.length < rawDataUrl.length ? out : rawDataUrl);
            return;
          }

          resolve(out);
        };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function subscribe(callback) {
    if (typeof callback !== 'function') {
      return function () {};
    }
    const handler = function (event) {
      callback(event && event.detail ? event.detail.items : getAll());
    };
    global.addEventListener(EVENT_NAME, handler);
    return function () {
      global.removeEventListener(EVENT_NAME, handler);
    };
  }

  global.addEventListener('storage', function (event) {
    if (!event || (event.key !== STORAGE_KEY && event.key !== null)) return;
    const stored = readStorage();
    itemsCache = stored !== null ? stored : cloneList(BASELINE_CATALOG);
    emitUpdate();
  });

  global.SamiGallery = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_CATEGORIES: DEFAULT_CATEGORIES,
    getRootUrl: function () {
      return ROOT_URL;
    },
    resolveAsset: resolveAsset,
    load: load,
    getAll: getAll,
    getFeatured: getFeatured,
    getCategories: getCategories,
    add: add,
    remove: remove,
    move: move,
    reset: reset,
    exportJson: exportJson,
    compressImageFile: compressImageFile,
    subscribe: subscribe
  };
})(window);

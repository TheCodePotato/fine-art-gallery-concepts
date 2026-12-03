(function (global) {
  'use strict';

  const STYLE_ID = 'sami-admin-styles';

  const BASE_CSS = `
:where(.sami-admin-list) {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
:where(.sami-admin-row) {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
  padding: 12px;
  border: 1px solid var(--admin-border, rgba(128, 128, 128, 0.25));
  border-radius: 6px;
  background: var(--admin-surface, transparent);
}
:where(.sami-admin-row__thumb) {
  width: 64px;
  height: 64px;
  object-fit: contain;
  border-radius: 4px;
  background: rgba(128, 128, 128, 0.08);
  display: block;
}
:where(.sami-admin-row__info) {
  min-width: 0;
}
:where(.sami-admin-row__title) {
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
:where(.sami-admin-row__meta) {
  font-size: 0.85rem;
  opacity: 0.78;
  margin-top: 3px;
  overflow-wrap: anywhere;
}
:where(.sami-admin-row__note) {
  font-size: 0.84rem;
  font-style: italic;
  opacity: 0.86;
  margin-top: 4px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
:where(.sami-admin-row__actions) {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;
}
:where(.sami-admin-btn) {
  font: inherit;
  font-size: 0.82rem;
  padding: 6px 10px;
  min-height: 34px;
  border-radius: 4px;
  border: 1px solid var(--admin-border, rgba(128, 128, 128, 0.35));
  background: transparent;
  color: inherit;
  cursor: pointer;
}
:where(.sami-admin-btn:disabled) {
  opacity: 0.35;
  cursor: default;
}
:where(.sami-admin-btn--danger) {
  border-color: rgba(185, 56, 44, 0.45);
  color: #b9382c;
}
:where(.sami-admin-preview__img) {
  display: block;
  max-width: 100%;
  max-height: 220px;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 4px;
  margin: 0 auto 8px;
}
:where(.sami-admin-preview__meta),
:where([data-admin-preview-info]) {
  display: block;
  font-size: 0.85rem;
  opacity: 0.8;
  overflow-wrap: anywhere;
}
:where([data-admin-dropzone].is-dragover) {
  outline: 2px dashed currentColor;
  outline-offset: -4px;
}
@media (max-width: 600px) {
  :where(.sami-admin-row) {
    grid-template-columns: 56px minmax(0, 1fr);
  }
  :where(.sami-admin-row__thumb) {
    width: 56px;
    height: 56px;
  }
  :where(.sami-admin-row__actions) {
    grid-column: 1 / -1;
    justify-content: flex-start;
  }
}
`;

  function injectBaseStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = BASE_CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function estimateDataUrlBytes(dataUrl) {
    const commaIdx = String(dataUrl || '').indexOf(',');
    if (commaIdx === -1) return 0;
    return Math.round((dataUrl.length - commaIdx - 1) * 0.75);
  }

  function ensureStore() {
    if (!global.SamiGallery) {
      throw new Error('SamiGallery must be loaded before SamiAdmin.');
    }
    return global.SamiGallery;
  }

  function init(options) {
    const store = ensureStore();
    injectBaseStyles();

    const opts = options && typeof options === 'object' ? options : {};
    const scope = opts.root || opts.container || document;
    const onChange = typeof opts.onChange === 'function' ? opts.onChange : null;

    if (scope !== document && scope.dataset && scope.dataset.samiAdminBound === 'true') {
      return;
    }
    if (scope === document && document.documentElement && document.documentElement.dataset.samiAdminBound === 'true') {
      return;
    }

    const dropzone = scope.querySelector('[data-admin-dropzone]');
    const fileInput = scope.querySelector('[data-admin-file]');
    const previewEl = scope.querySelector('[data-admin-preview]');
    const previewInfoEl = scope.querySelector('[data-admin-preview-info]');
    const form = scope.querySelector('[data-admin-form]');
    const statusEl = scope.querySelector('[data-admin-status]');
    const listEl = scope.querySelector('[data-admin-list]');
    const countEl = scope.querySelector('[data-admin-count]');
    const exportBtn = scope.querySelector('[data-admin-export]');
    const resetBtn = scope.querySelector('[data-admin-reset]');

    if (scope !== document && scope.dataset) {
      scope.dataset.samiAdminBound = 'true';
    } else if (scope === document && document.documentElement) {
      document.documentElement.dataset.samiAdminBound = 'true';
    }

    let pendingImageDataUrl = '';
    let pendingCompressionPromise = null;
    let uploadRequestId = 0;
    let isSubmitting = false;
    let renderVersion = 0;

    if (statusEl) {
      if (!statusEl.hasAttribute('role')) {
        statusEl.setAttribute('role', 'status');
      }
      if (!statusEl.hasAttribute('aria-live')) {
        statusEl.setAttribute('aria-live', 'polite');
      }
    }

    function setStatus(message, type) {
      if (!statusEl) return;
      statusEl.textContent = message || '';
      if (type) {
        statusEl.setAttribute('data-status-type', type);
      } else {
        statusEl.removeAttribute('data-status-type');
      }
    }

    function focusFileTrigger() {
      if (
        dropzone &&
        (dropzone.getAttribute('role') === 'button' || (fileInput && fileInput.getAttribute('tabindex') === '-1')) &&
        dropzone.tabIndex >= 0
      ) {
        dropzone.focus();
        return;
      }
      if (fileInput) {
        fileInput.focus();
        return;
      }
      if (dropzone && typeof dropzone.focus === 'function') {
        dropzone.focus();
      }
    }

    function getPreviewImageNode() {
      if (!previewEl) return null;
      if (previewEl.tagName === 'IMG') return previewEl;
      let img = previewEl.querySelector('img');
      if (!img) {
        img = document.createElement('img');
        img.className = 'sami-admin-preview__img';
        previewEl.prepend(img);
      }
      return img;
    }

    function getPreviewMetaNode() {
      if (previewInfoEl) return previewInfoEl;
      if (!previewEl || previewEl.tagName === 'IMG') return null;
      let meta = previewEl.querySelector('[data-admin-preview-meta], .sami-admin-preview__meta');
      if (!meta) {
        meta = document.createElement('span');
        meta.className = 'sami-admin-preview__meta';
        meta.setAttribute('data-admin-preview-meta', '');
        previewEl.appendChild(meta);
      }
      return meta;
    }

    function clearPreview() {
      uploadRequestId += 1;
      pendingImageDataUrl = '';
      if (fileInput) {
        fileInput.value = '';
      }
      if (previewEl) {
        previewEl.removeAttribute('data-has-image');
        const img = previewEl.tagName === 'IMG' ? previewEl : previewEl.querySelector('img');
        if (img) {
          img.removeAttribute('src');
          img.alt = '';
          img.hidden = true;
          img.style.display = 'none';
        }
        if (previewEl.tagName !== 'IMG') {
          const meta = previewEl.querySelector('[data-admin-preview-meta], .sami-admin-preview__meta');
          if (meta) meta.textContent = '';
        }
      }
      if (previewInfoEl) {
        previewInfoEl.textContent = '';
      }
    }

    function showPreview(dataUrl, file) {
      if (previewEl) {
        previewEl.setAttribute('data-has-image', 'true');
        const img = getPreviewImageNode();
        if (img) {
          img.src = dataUrl;
          img.alt = file && file.name ? file.name : 'Uploaded artwork preview';
          img.hidden = false;
          img.style.display = '';
        }
      }
      const metaNode = getPreviewMetaNode();
      if (metaNode) {
        const compressedSize = estimateDataUrlBytes(dataUrl);
        const origLabel = file && file.size ? formatBytes(file.size) : '';
        const nameLabel = file && file.name ? file.name : 'Selected image';
        metaNode.textContent = origLabel
          ? nameLabel + ' (' + origLabel + ' -> ' + formatBytes(compressedSize) + ' compressed)'
          : nameLabel + ' (' + formatBytes(compressedSize) + ')';
      }
    }

    function populateCategorySelect() {
      if (!form) return;
      const categorySelect = form.querySelector('select[name="category"]');
      if (!categorySelect || categorySelect.options.length > 0) return;
      store.DEFAULT_CATEGORIES.forEach(function (cat) {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        categorySelect.appendChild(opt);
      });
    }

    function handleFileSelect(file) {
      if (!file) return Promise.resolve('');
      const requestId = ++uploadRequestId;
      setStatus('Preparing artwork preview…', 'info');

      const compressionPromise = store
        .compressImageFile(file, 1400, 0.85)
        .then(function (dataUrl) {
          if (requestId !== uploadRequestId) {
            return '';
          }
          pendingImageDataUrl = dataUrl;
          showPreview(dataUrl, file);
          setStatus('Photo ready. Add a title and tap Publish Painting.', 'info');
          return dataUrl;
        })
        .catch(function (err) {
          if (requestId !== uploadRequestId) {
            return '';
          }
          clearPreview();
          setStatus(err && err.message ? err.message : 'Unable to process image file.', 'error');
          return '';
        })
        .finally(function () {
          if (pendingCompressionPromise === compressionPromise) {
            pendingCompressionPromise = null;
          }
        });

      pendingCompressionPromise = compressionPromise;
      return compressionPromise;
    }

    function renderList(items) {
      const catalog = Array.isArray(items) ? items : store.getAll();
      if (countEl) {
        countEl.textContent = String(catalog.length);
      }
      if (!listEl) return;

      listEl.classList.add('sami-admin-list');
      listEl.textContent = '';

      if (catalog.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'sami-admin-empty';
        empty.textContent = 'No artworks currently in catalog. Upload a painting or reset to defaults.';
        listEl.appendChild(empty);
        return;
      }

      catalog.forEach(function (item, index) {
        const row = document.createElement('div');
        row.className = 'sami-admin-row';
        row.setAttribute('data-id', item.id);

        const thumb = document.createElement('img');
        thumb.className = 'sami-admin-row__thumb';
        thumb.src = store.resolveAsset(item.image);
        thumb.alt = item.title;
        thumb.loading = 'lazy';

        const info = document.createElement('div');
        info.className = 'sami-admin-row__info';

        const titleEl = document.createElement('div');
        titleEl.className = 'sami-admin-row__title';
        titleEl.textContent = item.title;
        info.appendChild(titleEl);

        const metaText = [item.medium, item.dimensions, item.year]
          .filter(Boolean)
          .join(' · ');
        if (metaText) {
          const metaEl = document.createElement('div');
          metaEl.className = 'sami-admin-row__meta';
          metaEl.textContent = metaText;
          info.appendChild(metaEl);
        }

        const noteText = item.note !== undefined && item.note !== null ? String(item.note).trim() : '';
        if (noteText) {
          const noteEl = document.createElement('div');
          noteEl.className = 'sami-admin-row__note';
          noteEl.setAttribute('data-admin-row-note', '');
          noteEl.textContent = noteText;
          info.appendChild(noteEl);
        }

        const actions = document.createElement('div');
        actions.className = 'sami-admin-row__actions';

        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'sami-admin-btn';
        upBtn.setAttribute('data-admin-action', 'up');
        upBtn.setAttribute('data-id', item.id);
        upBtn.setAttribute('aria-label', 'Move ' + item.title + ' up');
        upBtn.textContent = 'Up';
        upBtn.disabled = index === 0;

        const downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'sami-admin-btn';
        downBtn.setAttribute('data-admin-action', 'down');
        downBtn.setAttribute('data-id', item.id);
        downBtn.setAttribute('aria-label', 'Move ' + item.title + ' down');
        downBtn.textContent = 'Down';
        downBtn.disabled = index === catalog.length - 1;

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'sami-admin-btn sami-admin-btn--danger';
        delBtn.setAttribute('data-admin-action', 'delete');
        delBtn.setAttribute('data-id', item.id);
        delBtn.setAttribute('aria-label', 'Delete ' + item.title);
        delBtn.textContent = 'Delete';

        actions.appendChild(upBtn);
        actions.appendChild(downBtn);
        actions.appendChild(delBtn);

        row.appendChild(thumb);
        row.appendChild(info);
        row.appendChild(actions);

        listEl.appendChild(row);
      });
    }

    function notifyChanged(items, prevRenderVersion) {
      if (typeof prevRenderVersion !== 'number' || renderVersion === prevRenderVersion) {
        renderList(items);
      }
      if (onChange) {
        onChange(items);
      }
    }

    function findRowById(targetId) {
      if (!listEl) return null;
      const rows = listEl.querySelectorAll('.sami-admin-row');
      for (let i = 0; i < rows.length; i += 1) {
        if (rows[i].getAttribute('data-id') === targetId) {
          return rows[i];
        }
      }
      return null;
    }

    function focusRowAction(row, preferredActions) {
      if (!row) return false;
      for (let i = 0; i < preferredActions.length; i += 1) {
        const actionBtn = row.querySelector('[data-admin-action="' + preferredActions[i] + '"]');
        if (actionBtn && !actionBtn.disabled) {
          actionBtn.focus();
          return true;
        }
      }
      const fallback = row.querySelector('[data-admin-action]:not(:disabled)');
      if (fallback) {
        fallback.focus();
        return true;
      }
      return false;
    }

    // Ensure no empty broken <img> is visible inside preview before an upload
    clearPreview();
    populateCategorySelect();

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        const file = fileInput.files && fileInput.files[0];
        if (file) {
          handleFileSelect(file);
        }
      });
    }

    if (dropzone) {
      dropzone.addEventListener('click', function (event) {
        if (!fileInput) return;
        if (event.target === fileInput) return;
        if (event.target.closest('label[for], button, a, input, select, textarea')) return;
        if (dropzone.tagName === 'LABEL') return;
        fileInput.click();
      });

      dropzone.addEventListener('keydown', function (event) {
        if (!fileInput) return;
        if (event.target !== dropzone) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          fileInput.click();
        }
      });

      ['dragenter', 'dragover'].forEach(function (evtName) {
        dropzone.addEventListener(evtName, function (event) {
          event.preventDefault();
          event.stopPropagation();
          dropzone.classList.add('is-dragover');
          dropzone.setAttribute('data-dragover', 'true');
        });
      });

      ['dragleave', 'dragend'].forEach(function (evtName) {
        dropzone.addEventListener(evtName, function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (
            evtName === 'dragleave' &&
            event.relatedTarget &&
            typeof event.relatedTarget.nodeType === 'number' &&
            dropzone.contains(event.relatedTarget)
          ) {
            return;
          }
          dropzone.classList.remove('is-dragover');
          dropzone.removeAttribute('data-dragover');
        });
      });

      dropzone.addEventListener('drop', function (event) {
        event.preventDefault();
        event.stopPropagation();
        dropzone.classList.remove('is-dragover');
        dropzone.removeAttribute('data-dragover');
        const files = event.dataTransfer && event.dataTransfer.files;
        if (!files || files.length === 0) {
          setStatus('No image file detected. Please drop a PNG, JPG, WEBP, GIF, or SVG file.', 'error');
          return;
        }
        const droppedFile = files[0];
        if (typeof droppedFile.size === 'number' && droppedFile.size === 0) {
          clearPreview();
          setStatus('The dropped file is empty (0 bytes). Please choose a valid image file.', 'error');
          return;
        }
        handleFileSelect(droppedFile);
      });
    }

    if (form) {
      form.addEventListener('submit', async function (event) {
        event.preventDefault();
        if (isSubmitting) return;
        isSubmitting = true;

        const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
        const wasDisabled = submitBtn ? submitBtn.disabled : false;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.setAttribute('aria-busy', 'true');
        }

        try {
          if (pendingCompressionPromise) {
            await pendingCompressionPromise;
          } else if (!pendingImageDataUrl && fileInput && fileInput.files && fileInput.files[0]) {
            await handleFileSelect(fileInput.files[0]);
          }

          if (!pendingImageDataUrl) {
            setStatus('Please select or drop a painting image before saving.', 'error');
            focusFileTrigger();
            return;
          }

          const titleInput = form.querySelector('[name="title"]');
          const noteInput = form.querySelector('[name="note"]');
          const categoryInput = form.querySelector('[name="category"]');
          const mediumInput = form.querySelector('[name="medium"]');
          const dimensionsInput = form.querySelector('[name="dimensions"]');
          const yearInput = form.querySelector('[name="year"]');
          const featuredInput = form.querySelector('[name="featured"]');

          const title = titleInput ? titleInput.value.trim() : '';
          if (!title) {
            setStatus('Please enter an artwork title.', 'error');
            if (titleInput) titleInput.focus();
            return;
          }

          const note = noteInput && typeof noteInput.value === 'string' ? noteInput.value.trim() : '';
          const category = categoryInput && typeof categoryInput.value === 'string' ? categoryInput.value.trim() : '';
          const medium = (mediumInput && mediumInput.value.trim()) || 'Oil & Acrylic on Canvas';
          const dimensions = dimensionsInput ? dimensionsInput.value.trim() : '';
          const year = (yearInput && yearInput.value.trim()) || String(new Date().getFullYear());
          const featured = Boolean(featuredInput && featuredInput.checked);

          const beforeRender = renderVersion;
          const added = store.add({
            title: title,
            note: note,
            category: category,
            medium: medium,
            dimensions: dimensions,
            year: year,
            image: pendingImageDataUrl,
            featured: featured
          });
          form.reset();
          if (noteInput) {
            noteInput.value = '';
          }
          clearPreview();
          const all = store.getAll();
          notifyChanged(all, beforeRender);
          setStatus('Published "' + added.title + '" to the gallery.', 'success');
        } catch (err) {
          setStatus(err && err.message ? err.message : 'Could not save artwork.', 'error');
        } finally {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = wasDisabled;
            submitBtn.removeAttribute('aria-busy');
          }
        }
      });
    }

    if (listEl) {
      listEl.addEventListener('click', function (event) {
        const btn = event.target.closest('[data-admin-action]');
        if (!btn || btn.disabled) return;
        const action = btn.getAttribute('data-admin-action');
        const id = btn.getAttribute('data-id');
        if (!id) return;

        try {
          const beforeRender = renderVersion;
          if (action === 'up') {
            const next = store.move(id, -1);
            notifyChanged(next, beforeRender);
            focusRowAction(findRowById(id), ['up', 'down', 'delete']);
            setStatus('Moved artwork up.', 'info');
          } else if (action === 'down') {
            const next = store.move(id, 1);
            notifyChanged(next, beforeRender);
            focusRowAction(findRowById(id), ['down', 'up', 'delete']);
            setStatus('Moved artwork down.', 'info');
          } else if (action === 'delete') {
            const rowsBefore = Array.prototype.slice.call(listEl.querySelectorAll('.sami-admin-row'));
            const deletedIndex = rowsBefore.findIndex(function (row) {
              return row.getAttribute('data-id') === id;
            });
            const next = store.remove(id);
            notifyChanged(next, beforeRender);
            const remainingRows = listEl.querySelectorAll('.sami-admin-row');
            if (remainingRows.length > 0) {
              const targetIdx = deletedIndex >= 0 ? Math.min(deletedIndex, remainingRows.length - 1) : 0;
              focusRowAction(remainingRows[targetIdx], ['delete', 'up', 'down']);
            } else if (resetBtn && !resetBtn.disabled) {
              resetBtn.focus();
            } else {
              focusFileTrigger();
            }
            setStatus('Removed artwork from gallery.', 'info');
          }
        } catch (err) {
          setStatus(err && err.message ? err.message : 'Unable to update gallery.', 'error');
        }
      });
    }

    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        try {
          const jsonText = store.exportJson();
          const blob = new Blob([jsonText], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'gallery.json';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(function () {
            URL.revokeObjectURL(url);
          }, 1000);
          setStatus('Exported gallery.json.', 'success');
        } catch (err) {
          setStatus(err && err.message ? err.message : 'Export failed.', 'error');
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', async function () {
        if (opts.confirmReset === true && typeof global.confirm === 'function') {
          const ok = global.confirm('Reset gallery back to the default paintings?');
          if (!ok) return;
        }
        const wasDisabled = resetBtn.disabled;
        resetBtn.disabled = true;
        try {
          const beforeRender = renderVersion;
          const baseline = await store.reset();
          notifyChanged(baseline, beforeRender);
          setStatus('Gallery reset to default catalog (' + baseline.length + ' artworks).', 'success');
        } catch (err) {
          setStatus(err && err.message ? err.message : 'Unable to reset gallery.', 'error');
        } finally {
          resetBtn.disabled = wasDisabled;
        }
      });
    }

    const unsubscribe = store.subscribe(function (items) {
      renderVersion += 1;
      renderList(items);
    });

    const readyPromise = store.load().then(function (items) {
      renderList(items);
      return items;
    });

    return {
      refresh: function () {
        renderList(store.getAll());
      },
      destroy: unsubscribe,
      ready: readyPromise
    };
  }

  global.SamiAdmin = {
    init: init
  };
})(window);

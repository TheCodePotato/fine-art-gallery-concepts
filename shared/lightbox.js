(function (global) {
  'use strict';

  const STYLE_ID = 'sami-lightbox-styles';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const INQUIRY_ACTION = '#demo-inquiry';

  const CSS_TEXT = `
.sami-lightbox[hidden],
.sami-lightbox [hidden] {
  display: none !important;
}
.sami-lightbox__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
.sami-lightbox {
  --slb-backdrop: rgba(11, 11, 10, 0.95);
  --slb-surface: rgba(24, 24, 22, 0.92);
  --slb-drawer-bg: #171715;
  --slb-input-bg: #10100f;
  --slb-ink: #f4f1ea;
  --slb-muted: #b5b0a4;
  --slb-border: rgba(255, 255, 255, 0.14);
  --slb-border-strong: rgba(255, 255, 255, 0.28);
  --slb-accent: #d8c7a9;
  --slb-accent-ink: #141412;
  --slb-font-sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif;
  --slb-font-display: Georgia, "Times New Roman", serif;
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  flex-direction: column;
  background: var(--slb-backdrop);
  color: var(--slb-ink);
  font-family: var(--slb-font-sans);
  box-sizing: border-box;
  overflow: hidden;
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}
.sami-lightbox *,
.sami-lightbox *::before,
.sami-lightbox *::after {
  box-sizing: border-box;
}
.sami-lightbox__shell {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.sami-lightbox__viewer {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px 20px;
  overflow-y: auto;
  transition: padding 240ms ease;
}
.sami-lightbox__topbar {
  position: relative;
  z-index: 3;
  width: 100%;
  max-width: 1320px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
}
.sami-lightbox__counter {
  font-size: 0.82rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--slb-muted);
  font-variant-numeric: tabular-nums;
}
.sami-lightbox__btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid var(--slb-border);
  background: var(--slb-surface);
  color: var(--slb-ink);
  cursor: pointer;
  transition: background-color 180ms ease, border-color 180ms ease, transform 180ms ease, opacity 180ms ease;
}
.sami-lightbox__btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.14);
  border-color: var(--slb-border-strong);
}
.sami-lightbox__btn:focus-visible {
  outline: 2px solid var(--slb-accent);
  outline-offset: 2px;
}
.sami-lightbox__btn:disabled {
  opacity: 0.3;
  cursor: default;
}
.sami-lightbox__stage {
  position: relative;
  width: 100%;
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 12px 0;
}
.sami-lightbox__figure {
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
}
.sami-lightbox__img {
  display: block;
  max-height: 74vh;
  max-width: 88vw;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 2px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.58);
  user-select: none;
  transition: max-width 240ms ease;
}
.sami-lightbox[data-drawer-open="true"] .sami-lightbox__img {
  max-width: 100%;
  max-height: 68vh;
}
.sami-lightbox__bottom {
  position: relative;
  z-index: 3;
  width: 100%;
  max-width: 920px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  flex-shrink: 0;
}
.sami-lightbox__meta-block {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.sami-lightbox__title {
  margin: 0;
  font-family: var(--slb-font-display);
  font-size: clamp(1.15rem, 2.1vw, 1.55rem);
  font-weight: 500;
  letter-spacing: 0.01em;
  color: var(--slb-ink);
}
.sami-lightbox__note {
  margin: 2px 0 0;
  max-width: 58ch;
  font-family: var(--slb-font-display);
  font-style: italic;
  font-size: clamp(0.92rem, 1.35vw, 1.04rem);
  line-height: 1.5;
  color: var(--slb-ink);
  opacity: 0.86;
}
.sami-lightbox__details {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.45;
  color: var(--slb-muted);
}
.sami-lightbox__category {
  display: inline-block;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--slb-accent);
}
.sami-lightbox__actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}
.sami-lightbox__inquire-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 8px 18px;
  border-radius: 999px;
  border: 1px solid rgba(216, 199, 169, 0.38);
  background: rgba(216, 199, 169, 0.08);
  color: var(--slb-ink);
  font: inherit;
  font-size: 0.84rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: background-color 180ms ease, border-color 180ms ease, color 180ms ease;
}
.sami-lightbox__inquire-btn:hover {
  background: var(--slb-accent);
  border-color: var(--slb-accent);
  color: var(--slb-accent-ink);
}
.sami-lightbox__inquire-btn[aria-expanded="true"] {
  background: rgba(216, 199, 169, 0.18);
  border-color: var(--slb-accent);
  color: var(--slb-ink);
}
.sami-lightbox__inquire-btn:focus-visible {
  outline: 2px solid var(--slb-accent);
  outline-offset: 2px;
}
.sami-lightbox__nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

/* Inline Collector Inquiry Drawer */
.sami-lightbox__drawer {
  position: relative;
  z-index: 4;
  flex: 0 0 400px;
  width: 400px;
  max-width: 100%;
  height: 100%;
  background: var(--slb-drawer-bg);
  border-left: 1px solid var(--slb-border);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding: 22px 24px 28px;
  color: var(--slb-ink);
  animation: slb-drawer-in 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes slb-drawer-in {
  from {
    opacity: 0;
    transform: translateX(24px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
.sami-lightbox__drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--slb-border);
}
.sami-lightbox__drawer-heading {
  margin: 0;
  font-family: var(--slb-font-display);
  font-size: 1.25rem;
  font-weight: 500;
  color: var(--slb-ink);
}
.sami-lightbox__drawer-close {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 38px;
  min-height: 38px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--slb-border);
  background: transparent;
  color: var(--slb-muted);
  font: inherit;
  font-size: 0.8rem;
  cursor: pointer;
  transition: border-color 160ms ease, color 160ms ease, background-color 160ms ease;
}
.sami-lightbox__drawer-close:hover {
  color: var(--slb-ink);
  border-color: var(--slb-border-strong);
  background: rgba(255, 255, 255, 0.06);
}
.sami-lightbox__drawer-close:focus-visible {
  outline: 2px solid var(--slb-accent);
  outline-offset: 2px;
}
.sami-lightbox__inquiry-work {
  display: grid;
  grid-template-columns: 60px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  margin-top: 18px;
  padding: 12px;
  border: 1px solid var(--slb-border);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.03);
}
.sami-lightbox__inquiry-thumb {
  width: 60px;
  height: 60px;
  object-fit: contain;
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.35);
  display: block;
}
.sami-lightbox__inquiry-work-title {
  margin: 0;
  font-family: var(--slb-font-display);
  font-size: 1rem;
  font-weight: 500;
  color: var(--slb-ink);
}
.sami-lightbox__inquiry-work-meta {
  margin: 3px 0 0;
  font-size: 0.8rem;
  color: var(--slb-muted);
  line-height: 1.4;
}
.sami-lightbox__drawer-lead {
  margin: 14px 0 0;
  font-size: 0.86rem;
  line-height: 1.55;
  color: var(--slb-muted);
}
.sami-lightbox__form {
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.sami-lightbox__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sami-lightbox__label {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--slb-ink);
  letter-spacing: 0.02em;
}
.sami-lightbox__input,
.sami-lightbox__textarea {
  width: 100%;
  font: inherit;
  font-size: 0.92rem;
  color: var(--slb-ink);
  background: var(--slb-input-bg);
  border: 1px solid var(--slb-border);
  border-radius: 6px;
  padding: 10px 12px;
  transition: border-color 160ms ease, background-color 160ms ease;
}
.sami-lightbox__textarea {
  min-height: 104px;
  resize: vertical;
  line-height: 1.5;
}
.sami-lightbox__input:focus,
.sami-lightbox__textarea:focus {
  outline: none;
  border-color: var(--slb-accent);
  background: #141412;
}
.sami-lightbox__submit {
  appearance: none;
  width: 100%;
  min-height: 44px;
  padding: 11px 16px;
  border-radius: 6px;
  border: 1px solid var(--slb-accent);
  background: var(--slb-accent);
  color: var(--slb-accent-ink);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: opacity 160ms ease, transform 160ms ease;
}
.sami-lightbox__submit:hover:not(:disabled) {
  opacity: 0.92;
}
.sami-lightbox__submit:disabled {
  opacity: 0.55;
  cursor: default;
}
.sami-lightbox__submit:focus-visible {
  outline: 2px solid var(--slb-ink);
  outline-offset: 2px;
}
.sami-lightbox__inquiry-status {
  margin: 4px 0 0;
  font-size: 0.84rem;
  line-height: 1.5;
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid var(--slb-border);
  background: rgba(255, 255, 255, 0.04);
  color: var(--slb-ink);
}
.sami-lightbox__inquiry-status:empty {
  display: none;
}
.sami-lightbox__inquiry-status[data-state="success"] {
  border-color: rgba(130, 198, 150, 0.4);
  background: rgba(58, 118, 76, 0.22);
  color: #e4f7e9;
}
.sami-lightbox__inquiry-status[data-state="error"] {
  border-color: rgba(224, 122, 110, 0.45);
  background: rgba(156, 52, 42, 0.24);
  color: #fce8e6;
}
.sami-lightbox__drawer-note {
  margin: 16px 0 0;
  padding-top: 14px;
  border-top: 1px solid var(--slb-border);
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--slb-muted);
}

@media (min-width: 768px) {
  .sami-lightbox__nav--floating {
    position: absolute;
    inset: 0;
    pointer-events: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    z-index: 2;
  }
  .sami-lightbox__nav--floating .sami-lightbox__btn {
    pointer-events: auto;
  }
  .sami-lightbox__img {
    max-width: min(86vw, calc(100% - 136px));
  }
  .sami-lightbox[data-drawer-open="true"] .sami-lightbox__img {
    max-width: calc(100% - 124px);
  }
}

@media (max-width: 860px) {
  .sami-lightbox__drawer {
    position: fixed;
    inset: auto 0 0 0;
    width: 100%;
    flex: none;
    height: min(88dvh, 680px);
    border-left: 0;
    border-top: 1px solid var(--slb-border-strong);
    border-radius: 16px 16px 0 0;
    box-shadow: 0 -18px 48px rgba(0, 0, 0, 0.65);
    animation: slb-drawer-up 240ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  @keyframes slb-drawer-up {
    from {
      opacity: 0;
      transform: translateY(24px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}

@media (max-width: 767px) {
  .sami-lightbox__viewer {
    padding: 12px 14px 16px;
  }
  .sami-lightbox__img {
    max-height: 60vh;
    max-width: 92vw;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sami-lightbox__drawer {
    animation: none;
  }
}
`;

  let elements = null;
  let activeItems = [];
  let currentIndex = 0;
  let isCurrentlyOpen = false;
  let isDrawerOpen = false;
  let lastFocusedElement = null;
  let prevBodyOverflow = '';
  let prevHtmlOverflow = '';

  function createSvgIcon(pathD) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', pathD);
    svg.appendChild(path);
    return svg;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS_TEXT;
    (document.head || document.documentElement).appendChild(style);
  }

  function resolveImageUrl(rawSrc) {
    const src = String(rawSrc || '').trim();
    if (!src) return '';
    if (/^(javascript|vbscript):/i.test(src)) return '';
    if (global.SamiGallery && typeof global.SamiGallery.resolveAsset === 'function') {
      return global.SamiGallery.resolveAsset(src);
    }
    return src;
  }

  function isEditableTarget(node) {
    if (!node || !node.tagName) return false;
    const tag = node.tagName.toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || node.isContentEditable;
  }

  function buildDom() {
    if (elements) return elements;
    injectStyles();

    const root = document.createElement('div');
    root.className = 'sami-lightbox';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'sami-lightbox-title');
    root.setAttribute('data-lightbox', '');
    root.setAttribute('data-drawer-open', 'false');
    root.hidden = true;
    root.setAttribute('aria-hidden', 'true');

    const shell = document.createElement('div');
    shell.className = 'sami-lightbox__shell';

    const viewer = document.createElement('div');
    viewer.className = 'sami-lightbox__viewer';

    const topbar = document.createElement('div');
    topbar.className = 'sami-lightbox__topbar';

    const counter = document.createElement('span');
    counter.className = 'sami-lightbox__counter';
    counter.setAttribute('data-lightbox-counter', '');

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sami-lightbox__btn';
    closeBtn.setAttribute('aria-label', 'Close lightbox');
    closeBtn.setAttribute('data-lightbox-close', '');
    closeBtn.appendChild(createSvgIcon('M18 6L6 18M6 6l12 12'));

    topbar.appendChild(counter);
    topbar.appendChild(closeBtn);

    const stage = document.createElement('div');
    stage.className = 'sami-lightbox__stage';

    const figure = document.createElement('figure');
    figure.className = 'sami-lightbox__figure';

    const img = document.createElement('img');
    img.className = 'sami-lightbox__img';
    img.setAttribute('data-lightbox-image', '');
    img.alt = '';
    figure.appendChild(img);
    stage.appendChild(figure);

    const bottom = document.createElement('div');
    bottom.className = 'sami-lightbox__bottom';

    const metaBlock = document.createElement('div');
    metaBlock.className = 'sami-lightbox__meta-block';

    const category = document.createElement('span');
    category.className = 'sami-lightbox__category';
    category.setAttribute('data-lightbox-category', '');

    const title = document.createElement('h2');
    title.id = 'sami-lightbox-title';
    title.className = 'sami-lightbox__title';
    title.setAttribute('data-lightbox-title', '');

    const note = document.createElement('p');
    note.className = 'sami-lightbox__note';
    note.setAttribute('data-lightbox-note', '');
    note.hidden = true;

    const details = document.createElement('p');
    details.className = 'sami-lightbox__details';
    details.setAttribute('data-lightbox-details', '');

    metaBlock.appendChild(category);
    metaBlock.appendChild(title);
    metaBlock.appendChild(note);
    metaBlock.appendChild(details);

    const actions = document.createElement('div');
    actions.className = 'sami-lightbox__actions';

    const inquireBtn = document.createElement('button');
    inquireBtn.type = 'button';
    inquireBtn.className = 'sami-lightbox__inquire-btn';
    inquireBtn.setAttribute('data-lightbox-inquire', '');
    inquireBtn.setAttribute('aria-expanded', 'false');
    inquireBtn.setAttribute('aria-controls', 'sami-lightbox-inquiry-drawer');
    inquireBtn.textContent = 'Inquire about this painting';

    actions.appendChild(inquireBtn);

    const nav = document.createElement('div');
    nav.className = 'sami-lightbox__nav sami-lightbox__nav--floating';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'sami-lightbox__btn';
    prevBtn.setAttribute('aria-label', 'Previous artwork');
    prevBtn.setAttribute('data-lightbox-prev', '');
    prevBtn.appendChild(createSvgIcon('M15 18l-6-6 6-6'));

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'sami-lightbox__btn';
    nextBtn.setAttribute('aria-label', 'Next artwork');
    nextBtn.setAttribute('data-lightbox-next', '');
    nextBtn.appendChild(createSvgIcon('M9 18l6-6-6-6'));

    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);

    bottom.appendChild(metaBlock);
    bottom.appendChild(actions);

    viewer.appendChild(topbar);
    viewer.appendChild(stage);
    viewer.appendChild(bottom);
    viewer.appendChild(nav);

    // Inline Collector Inquiry Drawer
    const drawer = document.createElement('aside');
    drawer.id = 'sami-lightbox-inquiry-drawer';
    drawer.className = 'sami-lightbox__drawer';
    drawer.setAttribute('data-lightbox-drawer', '');
    drawer.setAttribute('aria-label', 'Artwork acquisition inquiry');
    drawer.hidden = true;

    const drawerHead = document.createElement('div');
    drawerHead.className = 'sami-lightbox__drawer-head';

    const drawerHeading = document.createElement('h3');
    drawerHeading.className = 'sami-lightbox__drawer-heading';
    drawerHeading.textContent = 'Collector Inquiry';

    const drawerCloseBtn = document.createElement('button');
    drawerCloseBtn.type = 'button';
    drawerCloseBtn.className = 'sami-lightbox__drawer-close';
    drawerCloseBtn.setAttribute('data-lightbox-drawer-close', '');
    drawerCloseBtn.setAttribute('aria-label', 'Close inquiry drawer');
    drawerCloseBtn.textContent = 'Back';

    drawerHead.appendChild(drawerHeading);
    drawerHead.appendChild(drawerCloseBtn);

    const workCard = document.createElement('div');
    workCard.className = 'sami-lightbox__inquiry-work';

    const workThumb = document.createElement('img');
    workThumb.className = 'sami-lightbox__inquiry-thumb';
    workThumb.setAttribute('data-inquiry-thumb', '');
    workThumb.alt = '';

    const workInfo = document.createElement('div');

    const workTitle = document.createElement('p');
    workTitle.className = 'sami-lightbox__inquiry-work-title';
    workTitle.setAttribute('data-inquiry-title', '');

    const workMeta = document.createElement('p');
    workMeta.className = 'sami-lightbox__inquiry-work-meta';
    workMeta.setAttribute('data-inquiry-meta', '');

    workInfo.appendChild(workTitle);
    workInfo.appendChild(workMeta);
    workCard.appendChild(workThumb);
    workCard.appendChild(workInfo);

    const drawerLead = document.createElement('p');
    drawerLead.className = 'sami-lightbox__drawer-lead';
    drawerLead.textContent = 'Ask directly about availability, pricing, framing, or private viewing.';

    const form = document.createElement('form');
    form.className = 'sami-lightbox__form';
    form.setAttribute('data-inquiry-form', '');
    form.action = INQUIRY_ACTION;
    form.method = 'POST';

    const hiddenSubject = document.createElement('input');
    hiddenSubject.type = 'hidden';
    hiddenSubject.name = '_subject';

    const hiddenArtwork = document.createElement('input');
    hiddenArtwork.type = 'hidden';
    hiddenArtwork.name = 'artwork';

    const hiddenDetails = document.createElement('input');
    hiddenDetails.type = 'hidden';
    hiddenDetails.name = 'artwork_details';

    // Name field
    const nameField = document.createElement('div');
    nameField.className = 'sami-lightbox__field';
    const nameLabel = document.createElement('label');
    nameLabel.className = 'sami-lightbox__label';
    nameLabel.setAttribute('for', 'slb-inquiry-name');
    nameLabel.textContent = 'Name';
    const nameInput = document.createElement('input');
    nameInput.className = 'sami-lightbox__input';
    nameInput.id = 'slb-inquiry-name';
    nameInput.name = 'name';
    nameInput.type = 'text';
    nameInput.autocomplete = 'name';
    nameInput.required = true;
    nameInput.placeholder = 'Your full name';
    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);

    // Email field
    const emailField = document.createElement('div');
    emailField.className = 'sami-lightbox__field';
    const emailLabel = document.createElement('label');
    emailLabel.className = 'sami-lightbox__label';
    emailLabel.setAttribute('for', 'slb-inquiry-email');
    emailLabel.textContent = 'Email';
    const emailInput = document.createElement('input');
    emailInput.className = 'sami-lightbox__input';
    emailInput.id = 'slb-inquiry-email';
    emailInput.name = 'email';
    emailInput.type = 'email';
    emailInput.autocomplete = 'email';
    emailInput.required = true;
    emailInput.placeholder = 'you@example.com';
    emailField.appendChild(emailLabel);
    emailField.appendChild(emailInput);

    // Message field
    const msgField = document.createElement('div');
    msgField.className = 'sami-lightbox__field';
    const msgLabel = document.createElement('label');
    msgLabel.className = 'sami-lightbox__label';
    msgLabel.setAttribute('for', 'slb-inquiry-message');
    msgLabel.textContent = 'Message';
    const msgInput = document.createElement('textarea');
    msgInput.className = 'sami-lightbox__textarea';
    msgInput.id = 'slb-inquiry-message';
    msgInput.name = 'message';
    msgInput.required = true;
    msgField.appendChild(msgLabel);
    msgField.appendChild(msgInput);

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'sami-lightbox__submit';
    submitBtn.setAttribute('data-inquiry-submit', '');
    submitBtn.textContent = 'Send Inquiry';

    const inquiryStatus = document.createElement('div');
    inquiryStatus.className = 'sami-lightbox__inquiry-status';
    inquiryStatus.setAttribute('role', 'status');
    inquiryStatus.setAttribute('aria-live', 'polite');
    inquiryStatus.setAttribute('data-inquiry-status', '');

    form.appendChild(hiddenSubject);
    form.appendChild(hiddenArtwork);
    form.appendChild(hiddenDetails);
    form.appendChild(nameField);
    form.appendChild(emailField);
    form.appendChild(msgField);
    form.appendChild(submitBtn);
    form.appendChild(inquiryStatus);

    const drawerNote = document.createElement('p');
    drawerNote.className = 'sami-lightbox__drawer-note';
    drawerNote.textContent = 'Messages are sent directly to Sami Baaklini’s studio inbox.';

    drawer.appendChild(drawerHead);
    drawer.appendChild(workCard);
    drawer.appendChild(drawerLead);
    drawer.appendChild(form);
    drawer.appendChild(drawerNote);

    const status = document.createElement('div');
    status.className = 'sami-lightbox__sr-only';
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    status.setAttribute('data-lightbox-status', '');

    shell.appendChild(viewer);
    shell.appendChild(drawer);
    root.appendChild(status);
    root.appendChild(shell);

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);
    inquireBtn.addEventListener('click', function () {
      if (isDrawerOpen) {
        closeDrawer(true);
      } else {
        openDrawer();
      }
    });
    drawerCloseBtn.addEventListener('click', function () {
      closeDrawer(true);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (typeof form.reportValidity === 'function' && !form.reportValidity()) {
        return;
      }
      inquiryStatus.setAttribute('data-state', 'success');
      inquiryStatus.textContent =
        'Demo preview: your inquiry about "' +
        hiddenArtwork.value +
        '" is formatted and ready. In production, this sends directly to the studio inbox.';
      nameInput.value = '';
      emailInput.value = '';
    });

    viewer.addEventListener('click', function (event) {
      if (event.target === viewer || event.target === stage) {
        close();
      }
    });

    let touchStartX = 0;
    let touchStartY = 0;
    let trackingTouch = false;

    viewer.addEventListener(
      'touchstart',
      function (event) {
        if (!isCurrentlyOpen || isDrawerOpen) return;
        if (!event.touches || event.touches.length !== 1) {
          trackingTouch = false;
          return;
        }
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        trackingTouch = true;
      },
      { passive: true }
    );

    viewer.addEventListener(
      'touchcancel',
      function () {
        trackingTouch = false;
      },
      { passive: true }
    );

    viewer.addEventListener(
      'touchend',
      function (event) {
        if (!isCurrentlyOpen || isDrawerOpen || !trackingTouch) return;
        trackingTouch = false;
        if (!event.changedTouches || event.changedTouches.length === 0) return;
        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - touchStartX;
        const deltaY = touch.clientY - touchStartY;
        if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
          if (deltaX < 0) {
            next();
          } else {
            prev();
          }
        }
      },
      { passive: true }
    );

    document.body.appendChild(root);

    elements = {
      root: root,
      viewer: viewer,
      stage: stage,
      status: status,
      counter: counter,
      closeBtn: closeBtn,
      img: img,
      category: category,
      title: title,
      note: note,
      details: details,
      inquireBtn: inquireBtn,
      prevBtn: prevBtn,
      nextBtn: nextBtn,
      drawer: drawer,
      drawerCloseBtn: drawerCloseBtn,
      workThumb: workThumb,
      workTitle: workTitle,
      workMeta: workMeta,
      form: form,
      hiddenSubject: hiddenSubject,
      hiddenArtwork: hiddenArtwork,
      hiddenDetails: hiddenDetails,
      nameInput: nameInput,
      emailInput: emailInput,
      msgInput: msgInput,
      submitBtn: submitBtn,
      inquiryStatus: inquiryStatus
    };
    return elements;
  }

  function syncInquiryPanel(item, resolvedUrl, titleText, detailsText) {
    if (!elements) return;
    if (resolvedUrl) {
      elements.workThumb.src = resolvedUrl;
    } else {
      elements.workThumb.removeAttribute('src');
    }
    elements.workThumb.alt = titleText;
    elements.workTitle.textContent = titleText;
    elements.workMeta.textContent = detailsText || 'Original work by Sami Baaklini';
    elements.hiddenSubject.value = 'Artwork Inquiry: ' + titleText + ' — Sami Baaklini';
    elements.hiddenArtwork.value = titleText;
    elements.hiddenDetails.value = detailsText;

    const defaultMsg =
      'Hello Sami, I am interested in learning more about "' +
      titleText +
      '" (availability, pricing, and shipping).';
    if (!elements.msgInput.dataset.userEdited || elements.msgInput.value.trim() === '') {
      elements.msgInput.value = defaultMsg;
    }
    elements.inquiryStatus.textContent = '';
    elements.inquiryStatus.removeAttribute('data-state');
  }

  function renderCurrent() {
    if (!elements || activeItems.length === 0) return;
    const item = activeItems[currentIndex] || {};
    const titleText = String(item.title || '').trim() || 'Untitled Artwork';
    const noteText = item.note !== undefined && item.note !== null ? String(item.note).trim() : '';
    const categoryText = String(item.category || '').trim();
    const mediumText = item.medium !== undefined && item.medium !== null ? String(item.medium).trim() : '';
    const customAlt = item.alt !== undefined && item.alt !== null ? String(item.alt).trim() : '';
    const parts = [item.medium, item.dimensions, item.year]
      .map(function (v) {
        return v !== undefined && v !== null ? String(v).trim() : '';
      })
      .filter(Boolean);
    const detailsText = parts.join(' · ');

    const resolvedUrl = resolveImageUrl(item.image);
    if (resolvedUrl) {
      elements.img.src = resolvedUrl;
    } else {
      elements.img.removeAttribute('src');
    }
    elements.img.alt = customAlt || (mediumText ? titleText + ' — ' + mediumText : titleText);

    elements.title.textContent = titleText;
    elements.note.textContent = noteText;
    elements.note.hidden = !noteText;
    elements.category.textContent = '';
    elements.category.hidden = true;
    elements.details.textContent = detailsText;
    elements.details.hidden = parts.length === 0;
    elements.counter.textContent = String(currentIndex + 1) + ' / ' + String(activeItems.length);
    elements.status.textContent = titleText + ' — ' + String(currentIndex + 1) + ' of ' + String(activeItems.length);

    const single = activeItems.length <= 1;
    elements.prevBtn.disabled = single;
    elements.nextBtn.disabled = single;

    delete elements.msgInput.dataset.userEdited;
    syncInquiryPanel(item, resolvedUrl, titleText, detailsText);
  }

  function openDrawer() {
    if (!elements || !isCurrentlyOpen) return;
    isDrawerOpen = true;
    elements.drawer.hidden = false;
    elements.root.setAttribute('data-drawer-open', 'true');
    elements.inquireBtn.setAttribute('aria-expanded', 'true');
    elements.nameInput.focus();
  }

  function closeDrawer(restoreFocus) {
    if (!elements || !isDrawerOpen) return;
    isDrawerOpen = false;
    elements.drawer.hidden = true;
    elements.root.setAttribute('data-drawer-open', 'false');
    elements.inquireBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus && elements.inquireBtn) {
      elements.inquireBtn.focus();
    }
  }

  function getFocusableElements() {
    if (!elements) return [];
    const list = [
      elements.closeBtn,
      elements.prevBtn,
      elements.nextBtn,
      elements.inquireBtn
    ];
    if (isDrawerOpen) {
      list.push(
        elements.drawerCloseBtn,
        elements.nameInput,
        elements.emailInput,
        elements.msgInput,
        elements.submitBtn
      );
    }
    return list.filter(function (el) {
      return el && !el.disabled && !el.hidden && el.getClientRects().length > 0;
    });
  }

  function handleKeyDown(event) {
    if (!isCurrentlyOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (isDrawerOpen) {
        closeDrawer(true);
      } else {
        close();
      }
      return;
    }

    if (event.key === 'ArrowRight') {
      if (isEditableTarget(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      next();
      return;
    }

    if (event.key === 'ArrowLeft') {
      if (isEditableTarget(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      prev();
      return;
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      event.stopPropagation();
      const focusables = getFocusableElements();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (!elements.root.contains(active)) {
        (event.shiftKey ? last : first).focus();
        return;
      }
      const idx = focusables.indexOf(active);
      if (idx === -1) {
        (event.shiftKey ? last : first).focus();
        return;
      }
      const nextIdx = event.shiftKey
        ? (idx - 1 + focusables.length) % focusables.length
        : (idx + 1) % focusables.length;
      focusables[nextIdx].focus();
    }
  }

  function open(items, startIndex) {
    let list;
    if (Array.isArray(items)) {
      list = items;
    } else if (items && typeof items === 'object') {
      list = [items];
    } else if (global.SamiGallery && typeof global.SamiGallery.getAll === 'function') {
      list = global.SamiGallery.getAll();
    } else {
      list = [];
    }

    if (list.length === 0) return;

    const ui = buildDom();
    if (!ui.msgInput._samiEditListenerAttached) {
      ui.msgInput.addEventListener('input', function () {
        ui.msgInput.dataset.userEdited = 'true';
      });
      ui.msgInput._samiEditListenerAttached = true;
    }

    activeItems = list.slice();
    const numericIndex = Number(startIndex);
    if (Number.isFinite(numericIndex)) {
      currentIndex = Math.max(0, Math.min(activeItems.length - 1, Math.trunc(numericIndex)));
    } else {
      currentIndex = 0;
    }

    closeDrawer(false);

    if (!isCurrentlyOpen) {
      lastFocusedElement = document.activeElement;
      prevBodyOverflow = document.body.style.overflow;
      prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown, true);
    }

    isCurrentlyOpen = true;
    ui.root.hidden = false;
    ui.root.removeAttribute('aria-hidden');
    renderCurrent();
    ui.closeBtn.focus();
  }

  function close() {
    if (!isCurrentlyOpen || !elements) return;
    closeDrawer(false);
    isCurrentlyOpen = false;
    elements.root.hidden = true;
    elements.root.setAttribute('aria-hidden', 'true');
    elements.img.removeAttribute('src');
    elements.workThumb.removeAttribute('src');
    elements.status.textContent = '';

    document.body.style.overflow = prevBodyOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
    document.removeEventListener('keydown', handleKeyDown, true);

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function' && document.contains(lastFocusedElement)) {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
  }

  function next() {
    if (!isCurrentlyOpen || activeItems.length <= 1) return;
    currentIndex = (currentIndex + 1) % activeItems.length;
    renderCurrent();
  }

  function prev() {
    if (!isCurrentlyOpen || activeItems.length <= 1) return;
    currentIndex = (currentIndex - 1 + activeItems.length) % activeItems.length;
    renderCurrent();
  }

  global.SamiLightbox = {
    open: open,
    close: close,
    next: next,
    prev: prev,
    openInquiry: openDrawer,
    closeInquiry: function () {
      closeDrawer(false);
    },
    isOpen: function () {
      return isCurrentlyOpen;
    },
    isInquiryOpen: function () {
      return isDrawerOpen;
    }
  };
})(window);

// What runs in the page. Each function is sent to it whole, so it can't use anything outside itself.

/** Sets up what the others use: every visible element with text or an icon of its own, kept from theme to theme. */
export function prepare({ maxHeight }) {
  const all = [];
  const visit = (root) => {
    for (const element of root.querySelectorAll('*')) {
      all.push(element);
      if (element.shadowRoot) visit(element.shadowRoot);
    }
  };
  visit(document);
  const roots = [document, ...all.filter((element) => element.shadowRoot).map((element) => element.shadowRoot)];

  const still = new CSSStyleSheet();
  still.replaceSync('*, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; caret-color: transparent !important }');
  const bare = new CSSStyleSheet();
  bare.replaceSync(
    '*, *::before, *::after { -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; -webkit-text-stroke-color: transparent !important }' +
      ' ::placeholder { color: transparent !important } svg * { fill: transparent !important; stroke: transparent !important }',
  );
  for (const root of roots) root.adoptedStyleSheets = [...root.adoptedStyleSheets, still];

  const canvas = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  const color = (text) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = '#000';
    canvas.fillStyle = text;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const up = (element) => element.assignedSlot ?? element.parentElement ?? element.getRootNode().host ?? null;
  const path = (element) => {
    const parts = [];
    for (let at = element; at && parts.length < 5; at = up(at)) {
      const classes = [...at.classList].slice(0, 3).map((name) => `.${name}`).join('');
      parts.unshift(`${at.localName}${at.id ? `#${at.id}` : ''}${classes}`);
    }
    return parts.join(' > ');
  };

  /** The boxes of an element's own text, or of an icon. */
  const boxes = (element) => {
    if (element.localName === 'svg') return [element.getBoundingClientRect()];
    if (/^(?:input|textarea)$/.test(element.localName)) return [element.getBoundingClientRect()];
    return [...element.childNodes]
      .filter((node) => node.nodeType === 3 && node.textContent.trim())
      .flatMap((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return [...range.getClientRects()];
      });
  };
  const isOff = (element) => {
    for (let at = element; at; at = up(at)) {
      if (at.matches(':disabled, [aria-disabled="true"], [inert], [aria-hidden="true"] :not(svg)') || /(?:^|[-_ ])disabled(?:$|[-_ ])/i.test(at.getAttribute?.('class') ?? '')) return true;
      if (at.localName === 'script' || at.localName === 'style' || at.localName === 'noscript') return true;
    }
    return false;
  };
  const INTERACTIVE = 'a[href], button, [role="button"], [role="tab"], [role="menuitem"], [role="option"], [role="link"], [role="switch"], summary, label';
  const kept = [];
  const keys = new Map();
  for (const element of all) {
    const isIcon = element.localName === 'svg';
    const isField = /^(?:input|textarea|select)$/.test(element.localName) && element.type !== 'hidden';
    const isAction = element.matches(INTERACTIVE);
    // What's in a component's slot is styled as the slot is. With no slot, it isn't shown.
    const textNodes = [...element.childNodes].filter((node) => node.nodeType === 3 && node.textContent.trim());
    const slot = element.shadowRoot ? textNodes.map((node) => node.assignedSlot).find(Boolean) : undefined;
    const isShown = !element.shadowRoot || slot;
    const own = isField ? element.value || element.placeholder : isShown ? textNodes.map((node) => node.textContent).join(' ') : '';
    // Emoji have colors of their own.
    const text = (own ?? '').replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/\s+/g, ' ').trim();
    const filled = getComputedStyle(element);
    const isSurface = !isIcon && filled.backgroundImage === 'none' && color(filled.backgroundColor)[3] > 0.9;
    if (!text && !isIcon && !isAction && !isField && !isSurface) continue;
    if (element.closest('svg') && !isIcon) continue;
    if (isOff(element)) continue;
    const where = path(element);
    const same = `${where} | ${text}`;
    keys.set(same, (keys.get(same) ?? 0) + 1);
    kept.push({ element, styled: slot ?? element, text, isIcon, isField, isAction, isSurface, path: where, key: `${same} | ${keys.get(same)}` });
  }
  const state = (window.__offplumb = { kept, roots, bare, color, up, boxes });
  return { kept: kept.length, height: Math.min(maxHeight, document.documentElement.scrollHeight), hasShadow: state.roots.length > 1 };
}

/** Takes away what's laid over the whole page: a dialog, a backdrop, a welcome. */
export function clearOver() {
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close?.();
  for (const [x, y] of [[0.5, 0.5], [0.3, 0.4], [0.7, 0.6]]) {
    for (let turn = 0; turn < 6; turn++) {
      let at = document.elementFromPoint(innerWidth * x, innerHeight * y);
      while (at && at !== document.body && getComputedStyle(at).position !== 'fixed') at = at.parentElement ?? at.getRootNode().host ?? null;
      if (!at || at === document.body) break;
      const box = at.getBoundingClientRect();
      if (box.width * box.height < innerWidth * innerHeight * 0.5) break;
      at.style.setProperty('display', 'none', 'important');
    }
  }
}

/** Hides the text and icons, so a picture of the page is what's behind them. */
export function hideText(hide) {
  const { roots, bare } = window.__offplumb;
  for (const root of roots) {
    root.adoptedStyleSheets = hide ? [...root.adoptedStyleSheets, bare] : root.adoptedStyleSheets.filter((sheet) => sheet !== bare);
  }
}

/** Every kept element's look right now. */
export function measure({ height, width }) {
  const { kept, color, up, boxes } = window.__offplumb;
  return kept.map(({ element, styled, text, isIcon, isField, isAction, isSurface, path, key }, index) => {
    if (!element.isConnected || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) return null;
    const style = getComputedStyle(element);
    let opacity = 1;
    for (let at = element; at; at = up(at)) opacity *= Number(getComputedStyle(at).opacity);
    // What a scrolling part of the page shows of itself: the rest of it is scrolled away.
    const shown = { top: 0, left: 0, bottom: height, right: width };
    let position = style.position;
    for (let at = up(element); at && at !== document.body && at !== document.documentElement; at = up(at)) {
      const own = getComputedStyle(at);
      // What's fixed is cut off by nothing it's in, and what's absolute only by what it's placed in.
      if (position === 'fixed') break;
      if (position === 'absolute' && own.position === 'static') continue;
      position = own.position;
      if (own.display === 'contents' || (own.overflowX === 'visible' && own.overflowY === 'visible')) continue;
      const edge = at.getBoundingClientRect();
      if (own.overflowY !== 'visible') [shown.top, shown.bottom] = [Math.max(shown.top, edge.top - 1), Math.min(shown.bottom, edge.bottom + 1)];
      if (own.overflowX !== 'visible') [shown.left, shown.right] = [Math.max(shown.left, edge.left - 1), Math.min(shown.right, edge.right + 1)];
    }
    const inside = (box) =>
      box.width >= 2 && box.height >= 4 && box.top >= shown.top && box.left >= shown.left && box.bottom <= shown.bottom && box.right <= shown.right;
    const list = boxes(element).filter(inside).map(({ x, y, width, height }) => [x, y, width, height].map(Math.round));
    const box = element.getBoundingClientRect();
    if (!inside(box) && list.length === 0) return null;
    // Hidden from sight, for a screen reader.
    if (box.width <= 1 || box.height <= 1 || style.clip === 'rect(0px, 0px, 0px, 0px)' || style.clipPath === 'inset(50%)') return null;
    // Something else is on top of it.
    const [x, y, w, h] = list[0] ?? [box.x, box.y, box.width, box.height].map(Math.round);
    let top = document.elementFromPoint(x + w / 2, y + h / 2);
    while (top?.shadowRoot) {
      const inner = top.shadowRoot.elementFromPoint(x + w / 2, y + h / 2);
      if (!inner || inner === top) break;
      top = inner;
    }
    let isOnTop = false;
    for (let at = top; at && !isOnTop; at = up(at)) isOnTop = at === element;
    for (let at = element; at && !isOnTop; at = up(at)) isOnTop = at === top;

    let paint = getComputedStyle(styled).webkitTextFillColor;
    if (isIcon && (box.width > 48 || box.height > 48)) return null;
    if (isIcon) {
      const shape = element.querySelector('path, circle, rect, line, polyline, polygon, ellipse, use') ?? element;
      const drawn = getComputedStyle(shape);
      paint = drawn.fill !== 'none' && color(drawn.fill)[3] > 0 ? drawn.fill : drawn.stroke;
      if (!paint || /url\(/.test(paint) || paint === 'none') return null;
    } else if (isField && !element.value && element.placeholder) paint = getComputedStyle(element, '::placeholder').color;
    // Text painted with its background is whatever that is.
    const isClipped = /text/.test(style.backgroundClip) && style.backgroundImage !== 'none';
    return {
      index,
      key,
      path,
      text: text.slice(0, 60),
      isIcon,
      isField,
      isAction,
      // A plate behind a picture is often meant to stay light.
      isSurface: isSurface && !element.querySelector('img, picture, canvas, video, iframe'),
      isPlaceholder: isField && !element.value,
      isOnTop,
      isClipped,
      boxes: list.slice(0, 4),
      box: [box.x, box.y, box.width, box.height].map(Math.round),
      paint: color(paint),
      opacity,
      size: parseFloat(style.fontSize),
      weight: Number(style.fontWeight),
      look: {
        color: style.color,
        background: style.backgroundColor,
        image: style.backgroundImage,
        border: [style.borderTopColor, style.borderBottomColor, style.borderTopWidth, style.borderBottomWidth, style.borderTopStyle, style.borderBottomStyle].join(' '),
        outline: style.outlineStyle === 'none' ? 'none' : `${style.outlineColor} ${style.outlineWidth}`,
        shadow: style.boxShadow,
        decoration: style.textDecorationLine === 'none' ? 'none' : `${style.textDecorationLine} ${style.textDecorationColor}`,
        opacity: style.opacity,
        transform: style.transform,
        weight: style.fontWeight,
        filter: style.filter,
      },
      border: { color: color(style.borderTopColor), width: parseFloat(style.borderTopWidth) * (style.borderTopStyle === 'none' ? 0 : 1) },
      fill: color(style.backgroundColor),
    };
  });
}

/** The middle color of each box of a picture, and how much of the box is that color. */
export async function sample({ png, boxes }) {
  const bytes = Uint8Array.from(atob(png), (char) => char.charCodeAt(0));
  const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
  const canvas = new OffscreenCanvas(image.width, image.height).getContext('2d', { willReadFrequently: true });
  canvas.drawImage(image, 0, 0);
  return boxes.map((box) => {
    if (!box) return null;
    const [x, y, w, h] = box;
    if (x < 0 || y < 0 || x + w > image.width || y + h > image.height || w < 1 || h < 1) return null;
    const { data } = canvas.getImageData(x, y, w, h);
    const counts = new Map();
    const step = Math.max(1, Math.floor((w * h) / 4000)) * 4;
    let total = 0;
    for (let at = 0; at < data.length; at += step) {
      const key = (data[at] << 16) | (data[at + 1] << 8) | data[at + 2];
      counts.set(key, (counts.get(key) ?? 0) + 1);
      total++;
    }
    const [key] = [...counts].sort((a, b) => b[1] - a[1])[0];
    const main = [key >> 16, (key >> 8) & 255, key & 255];
    let near = 0;
    for (const [other, count] of counts) {
      const apart = Math.max(Math.abs((other >> 16) - main[0]), Math.abs(((other >> 8) & 255) - main[1]), Math.abs((other & 255) - main[2]));
      if (apart <= 10) near += count;
    }
    return { color: main, share: near / total };
  });
}

/** What's drawn in each box: the color, among the pixels two pictures differ in, that's furthest from what's behind. */
export async function drawn({ png, bare, boxes }) {
  const read = async (text) => {
    const bytes = Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = new OffscreenCanvas(image.width, image.height).getContext('2d', { willReadFrequently: true });
    canvas.drawImage(image, 0, 0);
    return { canvas, image };
  };
  const [one, two] = [await read(png), await read(bare)];
  return boxes.map((box) => {
    if (!box) return null;
    const [x, y, w, h] = box;
    if (x < 0 || y < 0 || x + w > one.image.width || y + h > one.image.height || w < 1 || h < 1) return null;
    const a = one.canvas.getImageData(x, y, w, h).data;
    const b = two.canvas.getImageData(x, y, w, h).data;
    const changed = [];
    for (let at = 0; at < a.length; at += 4) {
      const apart = Math.abs(a[at] - b[at]) + Math.abs(a[at + 1] - b[at + 1]) + Math.abs(a[at + 2] - b[at + 2]);
      if (apart > 0) changed.push([apart, [a[at], a[at + 1], a[at + 2]]]);
    }
    if (changed.length < w * h * 0.02) return { share: changed.length / (w * h), color: null };
    changed.sort((one, two) => two[0] - one[0]);
    return { share: changed.length / (w * h), color: changed[Math.floor(changed.length * 0.1)][1] };
  });
}

(() => {
  const { groups, pages, links } = prototypeBoard;
  const pageById = new Map(pages.map(page => [page.id, page]));
  const groupById = new Map(groups.map(group => [group.id, group]));
  const cards = new Map();
  const surfaces = new Map();
  const headings = new Map();
  const edgeViews = [];

  const viewport = document.querySelector('#viewport');
  const world = document.querySelector('#world');
  const minimap = document.querySelector('#minimap');
  const map = minimap.getContext('2d');
  const search = document.querySelector('#search');
  const results = document.querySelector('#search-results');
  const groupNav = document.querySelector('#group-nav');
  const details = document.querySelector('#details');
  const boardCount = document.querySelector('#board-count');
  const zoomValue = document.querySelector('#zoom-value');
  const showLines = document.querySelector('#toggle-lines');
  const size = {
    app: { width: 171, height: 397, baseWidth: 390 },
    web: { width: 312, height: 248, baseWidth: 1160 },
  };

  const camera = { x: 0, y: 0, scale: 1 };
  let scope = 'all';
  let selection = null;
  let focusedGroup = null;
  let fitMode = true;
  let refreshQueued = false;

  function element(tag, className, content) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (content) item.textContent = content;
    return item;
  }

  function place(item, box) {
    item.style.left = box.x + 'px';
    item.style.top = box.y + 'px';
    item.style.width = box.width + 'px';
    item.style.height = box.height + 'px';
  }

  function layout() {
    let top = 0;
    const bands = [
      ['a-core', 'a-scan', 'a-wifi'],
      ['a-settings', 'a-files', 'a-profile'],
      ['w-workspace', 'w-settings'],
      ['w-files', 'w-reserved'],
    ];

    bands.forEach(band => {
      let left = 0;
      let bandHeight = 0;
      band.forEach(id => {
        const group = groupById.get(id);
        const items = pages.filter(page => page.group === id);
        const { width, height } = size[group.platform];
        const gapX = 62;
        const gapY = 78;
        const headingHeight = 91;
        const padding = 33;
        const rows = Math.ceil(items.length / group.cols);
        group.box = {
          x: left, y: top,
          width: padding * 2 + group.cols * width + (group.cols - 1) * gapX,
          height: headingHeight + padding + rows * height + (rows - 1) * gapY,
        };
        items.forEach((page, index) => {
          page.box = {
            x: left + padding + (index % group.cols) * (width + gapX),
            y: top + headingHeight + Math.floor(index / group.cols) * (height + gapY),
            width, height,
          };
        });
        left += group.box.width + 101;
        bandHeight = Math.max(bandHeight, group.box.height);
      });
      top += bandHeight + 103;
    });
  }

  function matchesScope(item) {
    return scope === 'all' || item.platform === scope;
  }

  function bounds(boxes) {
    const x = Math.min(...boxes.map(box => box.x));
    const y = Math.min(...boxes.map(box => box.y));
    return {
      x, y,
      width: Math.max(...boxes.map(box => box.x + box.width)) - x,
      height: Math.max(...boxes.map(box => box.y + box.height)) - y,
    };
  }

  function midpoint(box) {
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }

  function fit(box) {
    const padX = viewport.clientWidth < 550 ? 28 : 70;
    const padY = viewport.clientHeight < 520 ? 55 : 94;
    camera.scale = Math.min(
      (viewport.clientWidth - padX) / box.width,
      (viewport.clientHeight - padY) / box.height,
      1.15,
    );
    centerOn(midpoint(box));
  }

  function fitScope() {
    fitMode = true;
    fit(bounds(groups.filter(matchesScope).map(group => group.box)));
  }

  function centerOn(point, screenX = viewport.clientWidth / 2, screenY = viewport.clientHeight / 2) {
    camera.x = screenX - point.x * camera.scale;
    camera.y = screenY - point.y * camera.scale;
    queuePaint();
  }

  function zoomAt(scale, x = viewport.clientWidth / 2, y = viewport.clientHeight / 2) {
    const next = Math.min(2.5, Math.max(.055, scale));
    const ratio = next / camera.scale;
    camera.x = x - (x - camera.x) * ratio;
    camera.y = y - (y - camera.y) * ratio;
    camera.scale = next;
    fitMode = false;
    queuePaint();
  }

  function queuePaint() {
    if (refreshQueued) return;
    refreshQueued = true;
    requestAnimationFrame(() => {
      refreshQueued = false;
      world.style.transform = `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`;
      world.style.setProperty('--heading-scale', Math.max(1, Math.min(3.4, .40 / camera.scale)));
      const dots = Math.max(14, 40 * camera.scale);
      viewport.style.backgroundSize = `${dots}px ${dots}px`;
      viewport.style.backgroundPosition = `${camera.x % dots}px ${camera.y % dots}px`;
      zoomValue.value = Math.round(camera.scale * 100) + '%';
      drawMap();
    });
  }

  function svgNode(name) {
    return document.createElementNS('http://www.w3.org/2000/svg', name);
  }

  function makeConnections() {
    const svg = svgNode('svg');
    const board = bounds(groups.map(group => group.box));
    svg.classList.add('connections');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', String(board.width));
    svg.setAttribute('height', String(board.height));
    const marker = svgNode('marker');
    marker.id = 'arrow';
    marker.setAttribute('viewBox', '0 0 8 8');
    marker.setAttribute('markerWidth', '6');
    marker.setAttribute('markerHeight', '6');
    marker.setAttribute('refX', '7');
    marker.setAttribute('refY', '4');
    marker.setAttribute('orient', 'auto');
    const tip = svgNode('path');
    tip.setAttribute('d', 'M0,0 L8,4 L0,8 Z');
    tip.setAttribute('fill', 'context-stroke');
    marker.append(tip);
    const defs = svgNode('defs');
    defs.append(marker);
    svg.append(defs);
    world.append(svg);

    const boxes = pages.map(page => page.box);
    const lanes = [...new Set(boxes.flatMap(box => [box.x - 21, box.x + box.width + 21]))];
    const priority = { nav: 0, return: 1, branch: 2, forward: 3 };
    const ordered = [...links].sort((a, b) => priority[a.kind] - priority[b.kind]);
    ordered.forEach((edge, index) => {
      const from = pageById.get(edge.from);
      const to = pageById.get(edge.to);
      const path = svgNode('path');
      path.setAttribute('class', `connection ${from.platform} ${edge.kind}`);
      path.setAttribute('marker-end', 'url(#arrow)');
      path.setAttribute('d', route(from.box, to.box, edge.kind, index, boxes, lanes));
      svg.append(path);
      edgeViews.push({ edge, path, platform: from.platform });
    });
    return svg;
  }

  // Run each line on a horizontal row gutter and connect the gutters via an
  // open column. Consider both card edges so a return line can take its own lane.
  function route(from, to, kind, index, boxes, lanes) {
    const fromMiddle = midpoint(from);
    const toMiddle = midpoint(to);
    const variation = (index % 7 - 3) * 5;
    let best = null;
    let shortest = Infinity;

    function clear(a, b) {
      return !boxes.some(box => (
        a.y === b.y
          ? a.y > box.y - 4 && a.y < box.y + box.height + 4 &&
            Math.max(a.x, b.x) > box.x - 4 && Math.min(a.x, b.x) < box.x + box.width + 4
          : a.x > box.x - 4 && a.x < box.x + box.width + 4 &&
            Math.max(a.y, b.y) > box.y - 4 && Math.min(a.y, b.y) < box.y + box.height + 4
      ));
    }

    function consider(points, cost) {
      if (cost < shortest) {
        shortest = cost;
        best = points;
      }
    }

    if (from.y === to.y && from.height === to.height) {
      const right = toMiddle.x > fromMiddle.x;
      const y = fromMiddle.y + variation * 2 + (kind === 'forward' ? 0 : 25);
      const a = { x: right ? from.x + from.width : from.x, y };
      const b = { x: right ? to.x : to.x + to.width, y };
      const aGutter = { x: a.x + (right ? 6 : -6), y };
      const bGutter = { x: b.x + (right ? -6 : 6), y };
      if (clear(aGutter, bGutter)) consider([a, b], Math.abs(a.x - b.x));
    }

    for (const fromSide of [-1, 1]) {
      for (const toSide of [-1, 1]) {
        const a = { x: fromMiddle.x + variation, y: fromSide < 0 ? from.y : from.y + from.height };
        const b = { x: toMiddle.x - variation, y: toSide < 0 ? to.y : to.y + to.height };
        const gutter = 15 + (index % 5) * 5;
        const start = { x: a.x, y: a.y + fromSide * gutter };
        const end = { x: b.x, y: b.y + toSide * gutter };
        if (a.x === b.x && fromSide !== toSide && clear(start, end)) {
          consider([a, b], Math.abs(a.y - b.y));
        }
        const cross = (a.x + b.x) / 2;
        for (const lane of [a.x, b.x, cross, ...lanes]) {
          const p = { x: lane, y: start.y };
          const q = { x: lane, y: end.y };
          const cost = Math.abs(a.x - lane) + Math.abs(b.x - lane) + Math.abs(start.y - end.y) +
            gutter * 2 + Math.abs(cross - lane) * .08;
          if (cost < shortest && clear(start, p) && clear(p, q) && clear(q, end)) {
            consider([a, start, p, q, end, b], cost);
          }
        }
      }
    }

    const points = best || [
      { x: fromMiddle.x, y: from.y + from.height },
      { x: fromMiddle.x, y: from.y + from.height + 20 },
      { x: toMiddle.x, y: from.y + from.height + 20 },
      { x: toMiddle.x, y: to.y },
    ];
    return points.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point.y}`).join(' ');
  }

  function pageURL(page, embedded = false) {
    return `index.html?board=${page.id}${embedded ? '&embed=1' : ''}`;
  }

  const pendingPreviews = new Set();
  let loadingPreviews = 0;
  const previewObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.firstChild && !entry.target.hasAttribute('data-error')) {
        pendingPreviews.add(entry.target);
      } else {
        pendingPreviews.delete(entry.target);
      }
    });
    loadPreviews();
  }, { root: viewport, rootMargin: '100px' });

  function loadPreviews() {
    for (const preview of pendingPreviews) {
      if (loadingPreviews >= 5) return;
      pendingPreviews.delete(preview);
      previewObserver.unobserve(preview);
      const page = pageById.get(preview.dataset.preview);
      const iframe = element('iframe');
      const { baseWidth } = size[page.platform];
      const factor = (page.box.width - 4) / baseWidth;
      iframe.title = page.title;
      iframe.tabIndex = -1;
      iframe.width = baseWidth;
      iframe.height = Math.ceil((page.box.height - 40) / factor);
      iframe.style.transform = `scale(${factor})`;
      iframe.src = pageURL(page, true);
      loadingPreviews += 1;
      iframe.addEventListener('load', () => {
        loadingPreviews -= 1;
        const root = iframe.contentDocument?.documentElement;
        if (root && root.dataset.boardReady !== page.id) {
          preview.setAttribute('data-error', '');
          iframe.remove();
        }
        loadPreviews();
      }, { once: true });
      preview.append(iframe);
    }
  }

  function renderWorld() {
    groups.forEach(group => {
      const surface = element('div', `group-surface ${group.platform}${group.id === 'w-reserved' ? ' reserved' : ''}`);
      place(surface, group.box);
      surfaces.set(group.id, surface);
      world.append(surface);
    });
    const svg = makeConnections();

    groups.forEach(group => {
      const heading = element('button', 'group-heading ' + group.platform, group.title);
      heading.type = 'button';
      heading.style.left = (group.box.x + 32) + 'px';
      heading.style.top = (group.box.y + 25) + 'px';
      heading.prepend(element('span', '', group.platform));
      heading.addEventListener('click', () => focusGroup(group));
      headings.set(group.id, heading);
      world.append(heading);
    });
    pages.forEach(page => {
      const card = element('button', 'page-card ' + page.platform);
      card.type = 'button';
      card.dataset.page = page.id;
      card.setAttribute('aria-pressed', 'false');
      card.title = page.title;
      const title = element('span', 'page-title', page.title);
      const preview = element('span', 'page-preview');
      preview.dataset.preview = page.id;
      preview.inert = true;
      preview.setAttribute('aria-hidden', 'true');
      card.append(title, preview);
      place(card, page.box);
      card.addEventListener('click', () => selectPage(page, true));
      cards.set(page.id, card);
      world.append(card);
      previewObserver.observe(preview);
    });
    return svg;
  }

  function navButton(title, meta, onClick) {
    const button = element('button', 'nav-button');
    button.type = 'button';
    button.append(element('span', '', title), element('small', '', meta));
    button.addEventListener('click', onClick);
    return button;
  }

  function renderNav() {
    groupNav.replaceChildren();
    for (const [platform, label] of [['app', 'App 原型'], ['web', 'Web 原型']]) {
      if (scope !== 'all' && platform !== scope) continue;
      groupNav.append(element('h2', '', label));
      groups.filter(group => group.platform === platform).forEach(group => {
        const count = pages.filter(page => page.group === group.id).length;
        const button = navButton(group.title, String(count), () => focusGroup(group));
        button.dataset.group = group.id;
        button.classList.toggle('is-current', focusedGroup === group.id);
        groupNav.append(button);
      });
    }
  }

  function renderSearch() {
    const query = search.value.trim().toLocaleLowerCase();
    groupNav.hidden = Boolean(query);
    results.hidden = !query;
    results.replaceChildren();
    if (!query) return;
    const matches = pages.filter(page => matchesScope(page) &&
      `${page.title} ${page.platform} ${groupById.get(page.group).title}`.toLocaleLowerCase().includes(query));
    if (!matches.length) results.append(element('p', 'no-results', '没有匹配的页面'));
    matches.forEach(page => results.append(navButton(page.title, page.platform.toUpperCase(), () => selectPage(page, true))));
  }

  function setScope(next) {
    scope = next;
    focusedGroup = null;
    selectPage(null);
    document.querySelectorAll('[data-scope]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.scope === scope));
    });
    groups.forEach(group => {
      surfaces.get(group.id).hidden = !matchesScope(group);
      headings.get(group.id).hidden = !matchesScope(group);
    });
    pages.forEach(page => { cards.get(page.id).hidden = !matchesScope(page); });
    edgeViews.forEach(view => { view.path.style.display = matchesScope(view) ? '' : 'none'; });
    boardCount.textContent = `${pages.filter(matchesScope).length} 个页面与状态 · ${edgeViews.filter(matchesScope).length} 条连线`;
    renderNav();
    renderSearch();
    fitScope();
  }

  function focusGroup(group) {
    selectPage(null);
    focusedGroup = group.id;
    renderNav();
    fitMode = false;
    fit(group.box);
  }

  function relationList(title, edges, key) {
    const fragment = document.createDocumentFragment();
    if (!edges.length) return fragment;
    fragment.append(element('h3', '', title));
    edges.forEach(edge => {
      const other = pageById.get(edge[key]);
      const button = element('button', 'relation');
      button.type = 'button';
      button.append(element('span', '', other.title), element('small', '', edge.label));
      button.addEventListener('click', () => selectPage(other, true));
      fragment.append(button);
    });
    return fragment;
  }

  function selectPage(page, move = false) {
    selection = page;
    const related = new Set();
    edgeViews.forEach(({ edge, path }) => {
      const active = page && (edge.from === page.id || edge.to === page.id);
      path.classList.toggle('is-related', Boolean(active));
      if (active) related.add(edge.from === page.id ? edge.to : edge.from);
    });
    connections.classList.toggle('has-selection', Boolean(page));
    cards.forEach((card, id) => {
      const selected = id === page?.id;
      card.setAttribute('aria-pressed', String(selected));
      card.classList.toggle('is-selected', selected);
      card.classList.toggle('is-related', related.has(id));
    });
    details.hidden = !page;
    details.replaceChildren();
    if (!page) return;

    const header = element('div', 'detail-top');
    const title = element('div');
    title.append(element('p', 'detail-kicker', groupById.get(page.group).title), element('h2', '', page.title));
    const close = element('button', 'detail-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', '关闭页面详情');
    close.addEventListener('click', () => selectPage(null));
    header.append(title, close);
    const open = element('a', 'open-page', '在原型中打开 ↗');
    open.href = pageURL(page);
    open.target = '_blank';
    open.rel = 'noopener';
    details.append(header, open);
    const outgoing = links.filter(edge => edge.from === page.id);
    const incoming = links.filter(edge => edge.to === page.id);
    details.append(relationList('可前往', outgoing, 'to'), relationList('可从这些页面到达', incoming, 'from'));
    if (!outgoing.length && !incoming.length) details.append(element('p', 'detail-kicker', '当前原型没有关联的导航入口'));

    if (move) {
      focusedGroup = page.group;
      renderNav();
      fitMode = false;
      const narrow = viewport.clientWidth <= 540;
      camera.scale = Math.max(camera.scale, narrow ? .57 : .81);
      const availableWidth = viewport.clientWidth - (viewport.clientWidth > 720 ? 285 : 0);
      centerOn(midpoint(page.box), availableWidth / 2, viewport.clientHeight * (narrow ? .36 : .49));
    }
  }

  function mapLayout() {
    const box = bounds(groups.filter(matchesScope).map(group => group.box));
    const scale = Math.min((minimap.width - 10) / box.width, (minimap.height - 10) / box.height);
    return {
      scale,
      x: (minimap.width - box.width * scale) / 2 - box.x * scale,
      y: (minimap.height - box.height * scale) / 2 - box.y * scale,
    };
  }

  function drawMap() {
    const { x, y, scale } = mapLayout();
    map.clearRect(0, 0, minimap.width, minimap.height);
    map.fillStyle = '#eff3ed';
    map.fillRect(0, 0, minimap.width, minimap.height);
    groups.filter(matchesScope).forEach(group => {
      map.fillStyle = group.platform === 'app' ? '#bccfb8' : '#afc9c4';
      const box = group.box;
      map.fillRect(x + box.x * scale, y + box.y * scale, box.width * scale, box.height * scale);
    });
    const field = [
      x - camera.x * scale / camera.scale, y - camera.y * scale / camera.scale,
      viewport.clientWidth * scale / camera.scale, viewport.clientHeight * scale / camera.scale,
    ];
    map.fillStyle = '#416b3b18';
    map.strokeStyle = '#416b3b';
    map.fillRect(...field);
    map.strokeRect(...field);
  }

  function mapSeek(event) {
    fitMode = false;
    const { x, y, scale } = mapLayout();
    const rect = minimap.getBoundingClientRect();
    centerOn({ x: (event.clientX - rect.left - x) / scale, y: (event.clientY - rect.top - y) / scale });
  }

  function localPoint(event) {
    const rect = viewport.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  layout();
  const connections = renderWorld();
  setScope('all');
  new ResizeObserver(() => {
    if (fitMode) fitScope();
    else queuePaint();
  }).observe(viewport);

  document.querySelectorAll('[data-scope]').forEach(button => {
    button.addEventListener('click', () => setScope(button.dataset.scope));
  });
  search.addEventListener('input', renderSearch);
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter') results.querySelector('button')?.click();
    if (event.key === 'Escape') {
      search.value = '';
      renderSearch();
    }
  });
  document.querySelector('#fit').addEventListener('click', () => {
    selectPage(null);
    focusedGroup = null;
    renderNav();
    fitScope();
  });
  document.querySelector('#zoom-in').addEventListener('click', () => zoomAt(camera.scale * 1.27));
  document.querySelector('#zoom-out').addEventListener('click', () => zoomAt(camera.scale / 1.27));
  showLines.addEventListener('click', () => {
    const visible = showLines.getAttribute('aria-pressed') !== 'true';
    showLines.setAttribute('aria-pressed', String(visible));
    connections.style.display = visible ? '' : 'none';
  });
  minimap.addEventListener('pointerdown', event => {
    minimap.setPointerCapture(event.pointerId);
    mapSeek(event);
  });
  minimap.addEventListener('pointermove', event => {
    if (minimap.hasPointerCapture(event.pointerId)) mapSeek(event);
  });
  viewport.addEventListener('wheel', event => {
    event.preventDefault();
    const point = localPoint(event);
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 160 : 1);
    zoomAt(camera.scale * Math.exp(-Math.max(-240, Math.min(240, delta)) * .0017), point.x, point.y);
  }, { passive: false });

  const pointers = new Map();
  let dragged = false;
  let suppressClick = false;

  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    if (!pointers.size) dragged = false;
    const point = localPoint(event);
    pointers.set(event.pointerId, point);
    if (pointers.size > 1) dragged = true;
  });
  viewport.addEventListener('pointermove', event => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const point = localPoint(event);
    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId);
    dragged = true;
    viewport.classList.add('is-dragging');
    fitMode = false;
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const before = Math.hypot(previous.x - other.x, previous.y - other.y);
      const after = Math.hypot(point.x - other.x, point.y - other.y);
      if (before > 0 && after > 0) zoomAt(camera.scale * after / before, (previous.x + other.x) / 2, (previous.y + other.y) / 2);
      camera.x += dx / 2;
      camera.y += dy / 2;
    } else {
      camera.x += dx;
      camera.y += dy;
    }
    pointers.set(event.pointerId, point);
    queuePaint();
  });

  function endPointer(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (!pointers.size) viewport.classList.remove('is-dragging');
    if (dragged) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
    }
  }
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);
  viewport.addEventListener('click', event => {
    if (suppressClick) {
      event.preventDefault();
      event.stopPropagation();
    } else if (!event.target.closest('button') && selection) {
      selectPage(null);
    }
  }, true);
  viewport.addEventListener('keydown', event => {
    const shifts = { ArrowLeft: [100, 0], ArrowRight: [-100, 0], ArrowUp: [0, 100], ArrowDown: [0, -100] };
    const shift = shifts[event.key];
    if (shift) {
      camera.x += shift[0];
      camera.y += shift[1];
      fitMode = false;
      queuePaint();
    } else if (event.key === '+' || event.key === '=') zoomAt(camera.scale * 1.27);
    else if (event.key === '-') zoomAt(camera.scale / 1.27);
    else if (event.key === '0') fitScope();
    else if (event.key === 'Escape') selectPage(null);
    else return;
    event.preventDefault();
  });
})();

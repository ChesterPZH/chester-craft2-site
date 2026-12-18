function onReady(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn, { once: true });
  } else {
    fn();
  }
}

function applyPublicationDualFilter() {
  const shell = document.querySelector(".filter-shell");
  if (!shell || !shell.querySelector("#pub-contrib-all")) return;
  const categoryRadios = shell.querySelectorAll('input[name="pub-category"]');
  const contributorRadios = shell.querySelectorAll('input[name="pub-contributor"]');
  const items = shell.querySelectorAll(".filter-panels .pub-item");
  const categoryMap = { "pub-all": null, "pub-xr": "xr", "pub-cv": "cv", "pub-robot": "robot", "pub-ai": "ai", "pub-haptics": "haptics", "pub-access": "access" };
  const contribMap = {
    "pub-contrib-all": null,
    "pub-contrib-craft2": "craft2",
    "pub-contrib-personal": "personal",
  };
  const getChecked = (radios) => Array.from(radios).find((r) => r.checked);
  const categoryId = getChecked(categoryRadios)?.id;
  const contribId = getChecked(contributorRadios)?.id;
  const categoryVal = categoryMap[categoryId];
  const contribVal = contribMap[contribId];
  items.forEach((el) => {
    const cat = el.getAttribute("data-category") || "";
    const contrib = el.getAttribute("data-contributor") || "";
    const categoryMatch = categoryVal == null || cat.split(/\s+/).includes(categoryVal);
    const contributorMatch = contribVal == null || contrib.split(/\s+/).includes(contribVal);
    el.style.display = categoryMatch && contributorMatch ? "grid" : "none";
  });
}

function applyMiscDualFilter() {
  const shell = document.querySelector(".filter-shell");
  if (!shell || !shell.querySelector("#misc-contrib-all")) return;
  const categoryRadios = shell.querySelectorAll('input[name="misc-category"]');
  const contributorRadios = shell.querySelectorAll('input[name="misc-contributor"]');
  const items = shell.querySelectorAll(".filter-panels .misc-card");
  const categoryMap = { "misc-all": null, "misc-research": "research", "misc-course": "course", "misc-advising": "advising" };
  const contribMap = { "misc-contrib-all": null, "misc-contrib-craft2": "craft2", "misc-contrib-personal": "personal" };
  const getChecked = (radios) => Array.from(radios).find((r) => r.checked);
  const categoryId = getChecked(categoryRadios)?.id;
  const contribId = getChecked(contributorRadios)?.id;
  const categoryVal = categoryMap[categoryId];
  const contribVal = contribMap[contribId];
  items.forEach((el) => {
    const cat = el.getAttribute("data-category") || "";
    const contrib = el.getAttribute("data-contributor") || "";
    const categoryMatch = categoryVal == null || cat.split(/\s+/).includes(categoryVal);
    const contributorMatch = contribVal == null || contrib.split(/\s+/).includes(contribVal);
    el.style.display = categoryMatch && contributorMatch ? "block" : "none";
  });
}

function applyGalleryDualFilter() {
  const shell = document.querySelector(".filter-shell");
  if (!shell || !shell.querySelector("#gal-contrib-all")) return;
  const categoryRadios = shell.querySelectorAll('input[name="gal-category"]');
  const contributorRadios = shell.querySelectorAll('input[name="gal-contributor"]');
  const items = shell.querySelectorAll(".filter-panels .gallery-item");
  const categoryMap = {
    "gal-all": null,
    "gal-visual": "visual",
    "gal-events": "events",
    "gal-photo": "photo",
  };
  const contribMap = { "gal-contrib-all": null, "gal-contrib-craft2": "craft2", "gal-contrib-personal": "personal" };
  const getChecked = (radios) => Array.from(radios).find((r) => r.checked);
  const categoryId = getChecked(categoryRadios)?.id;
  const contribId = getChecked(contributorRadios)?.id;
  const categoryVal = categoryMap[categoryId];
  const contribVal = contribMap[contribId];
  items.forEach((el) => {
    const cat = el.getAttribute("data-category") || "";
    const contrib = el.getAttribute("data-contributor") || "";
    const categoryMatch = categoryVal == null || cat.split(/\s+/).includes(categoryVal);
    const contributorMatch = contribVal == null || contrib.split(/\s+/).includes(contribVal);
    const show = categoryMatch && contributorMatch;
    el.style.display = show ? "block" : "none";
  });
  requestAnimationFrame(layoutGalleryMasonry);
}

function layoutGalleryMasonry() {
  const grid = document.querySelector(".gallery-grid");
  if (!grid) return;

  const style = window.getComputedStyle(grid);
  const gap = parseFloat(style.getPropertyValue("--gallery-gap")) || 0;
  const containerWidth = grid.clientWidth;
  if (containerWidth <= 0) return;
  const minRowHeight = parseFloat(style.getPropertyValue("--gallery-row-min-height")) || 120;
  const maxRowHeight = parseFloat(style.getPropertyValue("--gallery-row-max-height")) || 210;
  const rowMin = Math.min(minRowHeight, maxRowHeight);
  const rowMax = Math.max(minRowHeight, maxRowHeight);
  const randomRowHeight = () => rowMin + Math.random() * (rowMax - rowMin);

  const oldRows = Array.from(grid.querySelectorAll(".gallery-row"));
  oldRows.forEach((row) => {
    Array.from(row.querySelectorAll(".gallery-item")).forEach((item) => grid.appendChild(item));
    row.remove();
  });

  const items = Array.from(grid.querySelectorAll(".gallery-item"));
  items.forEach((item) => {
    item.style.width = "";
    item.style.height = "";
    const img = item.querySelector(".gallery-image");
    if (img) img.style.height = "";
    if (!item.dataset.rand) item.dataset.rand = Math.random().toFixed(6);
  });

  const visibleItems = items
    .filter((item) => window.getComputedStyle(item).display !== "none")
    .sort((a, b) => parseFloat(a.dataset.rand) - parseFloat(b.dataset.rand));
  if (!visibleItems.length) return;

  const rows = [];
  let currentRow = [];
  let sumRatios = 0;
  let currentTargetHeight = randomRowHeight();
  const targetFill = containerWidth;

  const pushRow = (isLast = false) => {
    if (!currentRow.length) return;
    const rowGapTotal = gap * Math.max(0, currentRow.length - 1);
    const rowHeight = isLast
      ? currentTargetHeight
      : (containerWidth - rowGapTotal) / Math.max(sumRatios, 0.01);
    rows.push({ items: currentRow, rowHeight, isLast });
    currentRow = [];
    sumRatios = 0;
    currentTargetHeight = randomRowHeight();
  };

  visibleItems.forEach((item) => {
    const img = item.querySelector("img");
    const ratio = img && img.naturalWidth > 0 && img.naturalHeight > 0
      ? img.naturalWidth / img.naturalHeight
      : 1.25;
    const nextRatioSum = sumRatios + ratio;
    const estimatedWidth = nextRatioSum * currentTargetHeight + gap * currentRow.length;

    if (currentRow.length > 0 && estimatedWidth >= targetFill) {
      pushRow(false);
    }
    currentRow.push({ item, ratio });
    sumRatios += ratio;
  });
  pushRow(true);

  const fragment = document.createDocumentFragment();
  rows.forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "gallery-row";

    const totalWidth = containerWidth - gap * Math.max(0, row.items.length - 1);
    let usedWidth = 0;
    row.items.forEach(({ item, ratio }, index) => {
      const width = row.isLast
        ? row.rowHeight * ratio
        : index === row.items.length - 1
        ? totalWidth - usedWidth
        : row.rowHeight * ratio;
      usedWidth += width;
      item.style.width = `${Math.max(1, width)}px`;
      const img = item.querySelector(".gallery-image");
      if (img) img.style.height = `${row.rowHeight}px`;
      item.style.display = "block";
      rowEl.appendChild(item);
    });
    fragment.appendChild(rowEl);
  });

  const hiddenItems = items.filter((item) => window.getComputedStyle(item).display === "none");
  grid.innerHTML = "";
  grid.appendChild(fragment);
  hiddenItems.forEach((item) => {
    item.style.display = "none";
    grid.appendChild(item);
  });
}

// Fold each filter row into a single-select dropdown: only the active tab shows,
// a chevron toggle reveals the rest; picking one collapses the row again.
function initFoldableFilterTabs(shell) {
  const rows = Array.from(shell.querySelectorAll(".filter-tabs"));
  const closeAll = () => rows.forEach((row) => row.foldClose && row.foldClose());

  rows.forEach((row) => {
    const labels = Array.from(row.querySelectorAll("label[for]"));
    const radios = labels.map((l) => document.getElementById(l.htmlFor)).filter(Boolean);
    if (!radios.length) return;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "filter-fold-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Show options");
    toggle.innerHTML = '<ion-icon name="chevron-forward-outline" aria-hidden="true"></ion-icon>';

    // Active tab sits next to the toggle; the rest wait in a pool on the row below.
    const slot = document.createElement("div");
    slot.className = "filter-fold-slot";
    const pool = document.createElement("div");
    pool.className = "filter-fold-pool";
    row.prepend(toggle, slot);
    row.append(pool);
    row.classList.add("filter-tabs--fold");

    const setOpen = (open) => {
      row.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    const syncActive = () => {
      labels.forEach((l) => {
        const r = document.getElementById(l.htmlFor);
        (r && r.checked ? slot : pool).appendChild(l);
      });
    };
    row.foldClose = () => setOpen(false);

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !row.classList.contains("is-open");
      closeAll();
      setOpen(open);
    });
    // Clicking the static tab when it isn't the first ("All") option resets the row to "All".
    slot.addEventListener("click", (e) => {
      const first = radios[0];
      if (!e.target.closest("label") || first.checked) return;
      e.preventDefault();
      first.checked = true;
      first.dispatchEvent(new Event("change", { bubbles: true }));
    });
    radios.forEach((r) =>
      r.addEventListener("change", () => {
        syncActive();
        setOpen(false);
      })
    );
    syncActive();
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".filter-tabs--fold")) closeAll();
  });
}

function initDualFilters() {
  const shell = document.querySelector(".filter-shell");
  if (!shell) return;
  initFoldableFilterTabs(shell);
  if (shell.querySelector("#pub-contrib-all")) {
    applyPublicationDualFilter();
    shell.querySelectorAll('input[name="pub-category"], input[name="pub-contributor"]').forEach((r) => {
      r.addEventListener("change", applyPublicationDualFilter);
    });
  }
  if (shell.querySelector("#misc-contrib-all")) {
    applyMiscDualFilter();
    shell.querySelectorAll('input[name="misc-category"], input[name="misc-contributor"]').forEach((r) => {
      r.addEventListener("change", applyMiscDualFilter);
    });
  }
  if (shell.querySelector("#gal-contrib-all")) {
    applyGalleryDualFilter();
    shell.querySelectorAll('input[name="gal-category"], input[name="gal-contributor"]').forEach((r) => {
      r.addEventListener("change", applyGalleryDualFilter);
    });
  }
}

function initTimelinePopupCards() {
  const timelines = document.querySelectorAll(".timeline");
  if (!timelines.length) return;

  timelines.forEach((timeline) => {
    const popupZone = timeline.querySelector(".timeline-popups");
    if (!popupZone) return;

    const triggers = Array.from(
      timeline.querySelectorAll(".timeline-card[data-popup-target]")
    );
    const cards = Array.from(popupZone.querySelectorAll(".pop-up-card[id]"));
    if (!triggers.length || !cards.length) return;

    let activeTrigger = null;

    const getCardByTrigger = (trigger) => {
      const targetId = trigger.getAttribute("data-popup-target");
      if (!targetId) return null;
      return document.getElementById(targetId);
    };

    const closeAll = () => {
      cards.forEach((card) => card.classList.remove("is-open"));
      triggers.forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
      // 关闭所有已高亮的 dot
      timeline
        .querySelectorAll(".timeline-dot--popup-open")
        .forEach((dot) => dot.classList.remove("timeline-dot--popup-open"));
      activeTrigger = null;
    };

    const placeCard = (trigger, card) => {
      if (window.innerWidth <= 1100) return;
      const anchor = trigger.closest(".timeline-item") || trigger;
      const zoneRect = popupZone.getBoundingClientRect();
      const anchorRect = anchor.getBoundingClientRect();
      const centerY = anchorRect.top + anchorRect.height / 2 - zoneRect.top;

      // 将卡片限制在 popup zone 的纵向范围内：
      // card 的 CSS 用 transform: translateY(-50%)，所以 top 指向卡片中心。
      // 确保卡片上边不超出 zone 顶部，下边不超出 zone 底部。
      const halfCard = card.offsetHeight / 2;
      const zoneHeight = popupZone.offsetHeight;
      const clampedTop = Math.max(halfCard, Math.min(centerY, zoneHeight - halfCard));
      card.style.top = `${clampedTop}px`;
    };

    // 窄屏：卡片直接盖在被点的那一行上（同 roadmap 卡片）；宽屏：放回右侧的 popup 区
    const isNarrow = () => window.innerWidth <= 1100;
    const mountCard = (trigger, card) => {
      if (isNarrow()) {
        if (card.parentElement !== timeline) timeline.appendChild(card);
        card.classList.add("pop-up-card--overlay");
        const box = timeline.getBoundingClientRect();
        const row = trigger.getBoundingClientRect();
        const width = Math.min(480, box.width);
        card.style.width = `${width}px`;
        card.style.left = `${Math.max(0, Math.min(row.left - box.left, box.width - width))}px`;
        card.style.top = `${row.top - box.top}px`;
      } else {
        if (card.parentElement !== popupZone) popupZone.appendChild(card);
        card.classList.remove("pop-up-card--overlay");
        card.style.width = "";
        card.style.left = "";
      }
    };

    // 点击打开（卡片保留 hover 动画）；再点同一个关闭，点另一个直接切换，点其他任意位置关闭
    const open = (trigger) => {
      const card = getCardByTrigger(trigger);
      if (!card) return;
      closeAll();
      mountCard(trigger, card);
      placeCard(trigger, card);
      card.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      activeTrigger = trigger;
      trigger.closest(".timeline-item")?.querySelector(".timeline-dot")?.classList.add("timeline-dot--popup-open");
    };

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        if (activeTrigger === trigger) closeAll();
        else open(trigger);
      });
    });

    document.addEventListener("click", (e) => {
      if (activeTrigger && !triggers.some((t) => t.contains(e.target))) closeAll();
    });

    window.addEventListener("resize", () => {
      if (!activeTrigger) return;
      const activeCard = getCardByTrigger(activeTrigger);
      if (!activeCard || !activeCard.classList.contains("is-open")) return;
      mountCard(activeTrigger, activeCard);
      placeCard(activeTrigger, activeCard);
    });
  });
}

// hgraph: turn the authored markup (hgraph-title + <p data-lane="a">…) into the graph nodes.
// Lane order comes from the Research column's buttons; a lane a paper doesn't mention becomes an empty cell.
function buildHGraph() {
  document.querySelectorAll(".hgraph").forEach((graph) => {
    const fixed = graph.querySelector(".hgraph-col--fixed");
    if (!fixed) return;
    const laneKeys = Array.from(fixed.querySelectorAll("[data-lane]")).map((el) => el.dataset.lane);
    const laneNames = Array.from(fixed.querySelectorAll("[data-lane]")).map((el) => el.textContent.trim());

    const makeNode = (termEl, main, tagText) => {
      const node = document.createElement("div");
      node.className = "hgraph-node" + (main ? " hgraph-node--main" : "");
      if (!termEl) {
        node.classList.add("is-empty");
        return node;
      }
      const dot = document.createElement("span");
      dot.className = "hgraph-dot";
      dot.setAttribute("aria-hidden", "true");
      termEl.classList.remove("hgraph-title");
      termEl.classList.add("hgraph-term");
      if (termEl.dataset.popupImage) node.classList.add("has-popup");
      if (main && termEl.querySelector("a[href]")) node.classList.add("has-link"); // linked title → solid dot
      node.append(dot, termEl);
      if (tagText) {
        // lane name above the text; only shown in the phone (vertical) layout
        const tag = document.createElement("span");
        tag.className = "hgraph-lane-tag";
        tag.textContent = tagText;
        node.appendChild(tag);
      }
      return node;
    };

    graph.querySelectorAll(".hgraph-col").forEach((col) => {
      const title = col.querySelector(".hgraph-title");
      const byLane = {};
      col.querySelectorAll("[data-lane]").forEach((el) => (byLane[el.dataset.lane] = el));
      // card text written separately as <p data-popup-for="x">; falls back to the lane text
      col.querySelectorAll("[data-popup-for]").forEach((el) => {
        const lane = byLane[el.dataset.popupFor];
        if (lane) lane.popupHTML = el.innerHTML.trim();
      });
      if (col === fixed) {
        Object.values(byLane).forEach((btn) => {
          btn.classList.add("hgraph-filter");
          btn.setAttribute("aria-pressed", "false");
        });
      }
      const nodes = [
        makeNode(title, true),
        ...laneKeys.map((k, i) => makeNode(byLane[k] || null, false, col === fixed ? null : laneNames[i])),
      ];
      col.replaceChildren(...nodes);
    });

    // all Research tabs share one width: the widest label on a single line
    const tabs = Array.from(fixed.querySelectorAll(".hgraph-filter"));
    const fitTabs = () => {
      tabs.forEach((t) => (t.style.width = "max-content"));
      const widest = Math.max(...tabs.map((t) => t.getBoundingClientRect().width));
      tabs.forEach((t) => (t.style.width = ""));
      if (widest > 0) graph.style.setProperty("--hgraph-tab-width", `${Math.ceil(widest)}px`);
    };
    fitTabs();
    document.fonts?.ready.then(fitTabs); // re-measure once web fonts have loaded
  });
}

// hgraph: within each column, connect the lane dots vertically (timeline style).
// A single lane dot stays a lone dot; with several, the line runs from the first to the last,
// passing through any empty lanes in between.
function initHGraphLanes() {
  document.querySelectorAll(".hgraph-col").forEach((col) => {
    const lanes = Array.from(col.querySelectorAll(".hgraph-node:not(.hgraph-node--main)"));
    const filled = lanes.map((n, i) => (n.classList.contains("is-empty") ? -1 : i)).filter((i) => i >= 0);
    if (filled.length) {
      // phone layout: the lane line starts at the first lane dot and ends at the last one
      lanes[filled[0]].classList.add("is-head");
      lanes[filled[filled.length - 1]].classList.add("is-tail");
    }
    if (filled.length < 2) return;
    const first = filled[0];
    const last = filled[filled.length - 1];
    lanes.forEach((n, i) => {
      n.classList.toggle("has-up", i > first && i <= last);
      n.classList.toggle("has-down", i >= first && i < last);
    });
  });
}

// hgraph: the Research lane buttons filter paper columns (multi-select toggles, intersection; none = show all).
// Also keeps the year labels and the end of the main axis in sync with the visible columns.
function initHGraphFilter() {
  document.querySelectorAll(".hgraph").forEach((graph) => {
    const fixed = graph.querySelector(".hgraph-col--fixed");
    const papers = Array.from(graph.querySelectorAll(".hgraph-col")).filter((c) => c !== fixed);
    const buttons = Array.from(graph.querySelectorAll(".hgraph-filter"));
    const filledLanes = (col) =>
      Array.from(col.querySelectorAll(".hgraph-node:not(.hgraph-node--main)"))
        .map((n, i) => (n.classList.contains("is-empty") ? -1 : i))
        .filter((i) => i >= 0);

    const apply = () => {
      const selected = buttons.map((b, i) => (b.getAttribute("aria-pressed") === "true" ? i : -1)).filter((i) => i >= 0);
      const visible = papers.filter((col) => !selected.length || selected.every((i) => filledLanes(col).includes(i)));
      papers.forEach((col) => {
        col.classList.toggle("is-hidden", !visible.includes(col));
        col.classList.remove("is-last", "is-first");
        col.querySelector(".hgraph-year")?.remove();
      });
      fixed.classList.remove("is-last");
      (visible[visible.length - 1] || fixed).classList.add("is-last");
      visible[0]?.classList.add("is-first");

      visible.forEach((col) => {
        const year = col.dataset.year;
        if (year) {
          const label = document.createElement("span");
          label.className = "hgraph-year";
          label.textContent = year;
          col.querySelector(".hgraph-node--main .hgraph-term")?.appendChild(label);
        }
      });

      // Fade the lanes that aren't selected. A vertical segment stays solid only when
      // nothing is selected or both lanes it connects are selected.
      const sel = new Set(selected);
      graph.querySelectorAll(".hgraph-col").forEach((col) => {
        const lanes = Array.from(col.querySelectorAll(".hgraph-node:not(.hgraph-node--main)"));
        lanes.forEach((n, i) => {
          n.classList.toggle("is-dim", sel.size > 0 && !sel.has(i));
          n.classList.remove("up-dim", "down-dim");
        });
        const filled = filledLanes(col);
        for (let k = 0; k < filled.length - 1; k++) {
          const a = filled[k];
          const b = filled[k + 1];
          if (!sel.size || (sel.has(a) && sel.has(b))) continue;
          for (let i = a; i <= b; i++) {
            if (i > a) lanes[i].classList.add("up-dim");
            if (i < b) lanes[i].classList.add("down-dim");
          }
        }
      });
    };

    buttons.forEach((btn) =>
      btn.addEventListener("click", () => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("aria-pressed") !== "true"));
        apply();
      })
    );
    apply();
  });
}

// hgraph: lanes with data-popup-image open a card (teaser + the lane text) over their own position.
// Click to open; click the same item or anywhere else to close; click another item to switch.
function initHGraphPopups() {
  document.querySelectorAll(".hgraph, .roadmap").forEach((graph) => {
    const triggers = Array.from(graph.querySelectorAll(".hgraph-node.has-popup > .hgraph-term, .roadmap-detail[data-popup-image]"));
    if (!triggers.length) return;

    const card = document.createElement("div");
    card.className = "hgraph-popup";
    const img = document.createElement("img");
    img.className = "hgraph-popup-image";
    img.alt = "";
    const text = document.createElement("p");
    text.className = "hgraph-popup-text";
    card.append(img, text);
    document.body.appendChild(card);

    let active = null;
    const close = () => {
      card.classList.remove("is-open");
      active?.closest(".hgraph-node")?.classList.remove("is-open");
      active?.setAttribute("aria-expanded", "false");
      active = null;
    };
    const open = (term) => {
      close();
      img.src = term.dataset.popupImage;
      const caption = term.nextElementSibling;
      const captionHTML = caption?.matches("template") ? caption.innerHTML : "";
      text.innerHTML = captionHTML || term.popupHTML || term.innerHTML.trim();
      const r = term.getBoundingClientRect();
      const width = Math.min(500, document.documentElement.clientWidth - 32);
      const left = Math.min(r.left, document.documentElement.clientWidth - width - 16);
      card.style.width = `${width}px`;
      card.style.left = `${left + window.scrollX}px`;
      card.style.top = `${r.top + window.scrollY}px`;
      card.classList.add("is-open");
      term.setAttribute("aria-expanded", "true");
      term.closest(".hgraph-node")?.classList.add("is-open");
      active = term;
    };

    triggers.forEach((term) => {
      term.addEventListener("click", () => {
        if (active === term) close();
        else open(term);
      });
      if (term.matches(".roadmap-detail[role='button']")) {
        term.addEventListener("keydown", (event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          if (!event.repeat) term.click();
        });
      }
    });
    document.addEventListener("click", (e) => {
      if (active && !triggers.some((t) => t.contains(e.target))) close();
    });
    graph.addEventListener("scroll", close);
    window.addEventListener("resize", close);
  });
}

// Research Theme 和 Roadmap 共用双面卡片。每次翻面时读取当前内容。
function initCardFlip(button, card) {
  button.addEventListener("click", () => {
    card.querySelectorAll("[data-face]").forEach((face) => { face.inert = !face.inert; });
    button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
  });
}

class ThemeDiagram {
  constructor(diagram) {
    this.diagram = diagram;
    this.nodes = [...diagram.querySelectorAll(".theme-node")];
    this.links = [...diagram.querySelectorAll(".theme-link")];
    this.card = diagram.querySelector(".hgraph-popup");
    this.text = this.card.querySelector(".hgraph-popup-text");
    this.flip = this.card.querySelector(".theme-flip");
    this.active = null;
    initCardFlip(this.flip, this.card);
    this.flip.addEventListener("click", () => this.placeCard());

    // 图片、字体和容器尺寸变化也会改变可用空间。
    this.resize = new ResizeObserver(() => {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => this.placeCard());
    });

    diagram.querySelectorAll(".theme-node, .theme-link .roadmap-detail").forEach((trigger) => {
      trigger.setAttribute("aria-controls", this.card.id);
      // 键盘移到其他入口时先收起卡片，避免焦点落到卡片背后。
      trigger.addEventListener("focus", () => {
        if (this.active && this.active !== trigger && trigger.matches(":focus-visible")) this.close();
      });
      trigger.addEventListener("click", () => {
        if (this.active === trigger) this.close();
        else this.open(trigger);
      });
    });

    document.addEventListener("click", (event) => {
      if (this.active && !this.active.contains(event.target) && !this.card.contains(event.target)) {
        this.close();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (this.active && event.key === "Escape") {
        this.active.focus({ preventScroll: true });
        this.close();
      }
    });
  }

  open(trigger) {
    this.active?.setAttribute("aria-expanded", "false");
    this.active = trigger;
    this.link = trigger.closest(".theme-link");
    this.focusNodes = this.link
      ? this.link.dataset.nodes.trim().split(/\s+/).map(name => this.diagram.querySelector(`.theme-node--${name}`))
      : [trigger];
    this.nodes.forEach(node => node.classList.toggle("is-dim", !this.focusNodes.includes(node)));
    this.links.forEach(link => link.classList.toggle("is-dim", link !== this.link));

    const template = (this.link || trigger).nextElementSibling;
    this.text.replaceChildren(template.content.cloneNode(true));
    this.flip.hidden = !this.text.querySelector("[data-face]");
    this.flip.setAttribute("aria-pressed", "false");
    // 让键盘用户从当前关系按 Tab 就能到达反转按钮。
    template.after(this.card);
    trigger.setAttribute("aria-expanded", "true");
    this.card.inert = false;
    this.card.classList.add("is-open");
    this.placeCard();
    this.resize.disconnect();
    [this.diagram, this.card, trigger, ...this.focusNodes].forEach(el => this.resize.observe(el));
  }

  // 只避开实际画出的线段，折线内侧的空白仍然可以放卡片。
  protectedAreas() {
    const areas = this.focusNodes.map(node => node.getBoundingClientRect());
    if (!this.link) return areas;
    areas.push(this.active.getBoundingClientRect(), this.link.querySelector("ion-icon").getBoundingClientRect());
    const { left, right, top, bottom } = this.link.getBoundingClientRect();
    const line = getComputedStyle(this.link, "::before");
    if (parseFloat(line.borderTopWidth)) areas.push({ left, right, top, bottom: top });
    if (parseFloat(line.borderBottomWidth)) areas.push({ left, right, top: bottom, bottom });
    if (parseFloat(line.borderLeftWidth)) areas.push({ left, right: left, top, bottom });
    if (parseFloat(line.borderRightWidth)) areas.push({ left: right, right, top, bottom });
    return areas;
  }

  placeCard() {
    if (!this.active) return;
    const box = this.diagram.getBoundingClientRect();
    if (!box.width) return;
    const style = getComputedStyle(this.diagram);
    const gap = parseFloat(style.getPropertyValue("--theme-card-gap"));
    const minWidth = parseFloat(style.getPropertyValue("--theme-card-min-width"));
    const areas = this.protectedAreas().map(r => ({
      left: r.left - gap, right: r.right + gap, top: r.top - gap, bottom: r.bottom + gap,
    }));

    // 从图心出发，关系卡片略偏向第三个圆，单元素卡片略远离当前圆。
    const other = this.link ? this.nodes.find(node => !this.focusNodes.includes(node)) : this.active;
    const anchor = other.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    this.card.style.width = "";
    const normal = this.card.getBoundingClientRect();
    // 卡片加宽后，关系卡片多用一些斜对角空间；单元素卡片向中间收，留出两侧入口。
    const extra = Math.max(0, normal.width - parseFloat(style.getPropertyValue("--theme-card-base")));
    const bias = (this.link ? 0.18 : -0.18) + extra / box.width;
    const targetX = cx + bias * (anchor.left + anchor.width / 2 - cx);
    const targetY = cy + bias * (anchor.top + anchor.height / 2 - cy);

    // 先试常规宽度，再考虑两侧能容纳正文和反转按钮的空位。
    const widths = new Set([normal.width]);
    for (const area of areas) {
      for (const free of [area.left - box.left, box.right - area.right]) {
        if (free >= minWidth && free < normal.width) widths.add(Math.floor(free));
      }
    }

    let best;
    for (const width of widths) {
      this.card.style.width = `${width}px`;
      const height = this.card.getBoundingClientRect().height;
      const x0 = Math.max(box.left, Math.min(targetX - width / 2, box.right - width));
      const y0 = Math.max(box.top, Math.min(targetY - height / 2, box.bottom - height));
      // 最近的可用位置要么在目标点，要么紧贴某个保护区的边界。
      const xs = [x0, ...areas.flatMap(r => [r.left - width, r.right])];
      const ys = [y0, ...areas.flatMap(r => [r.top - height, r.bottom])];
      for (const x of xs) {
        if (x < box.left || x + width > box.right) continue;
        for (const y of ys) {
          if (areas.some(r => x < r.right && x + width > r.left && y < r.bottom && y + height > r.top)) continue;
          const above = Math.max(0, box.top - y);
          const below = Math.max(0, y + height - box.bottom);
          // 优先靠近图心，尽量少占用图外空间、少压缩正文宽度。
          const score = Math.hypot(x + width / 2 - targetX, y - y0)
            + (above + below) / 2 + (normal.width - width + height - normal.height) / 5;
          if (!best || score < best.score) best = { x, y, width, height, above, below, score };
        }
      }
    }

    // 图内放不下时，为超出的部分留白，不盖住前后正文。
    this.card.style.width = `${best.width}px`;
    this.card.style.left = `${best.x - box.left}px`;
    this.card.style.top = `${best.y - box.top}px`;
    for (const link of this.links) {
      const label = link.querySelector(".roadmap-detail");
      const r = label.getBoundingClientRect();
      label.classList.toggle("is-covered", link !== this.link && r.right > best.x && r.left < best.x + best.width
        && r.bottom > best.y && r.top < best.y + best.height);
    }
    this.diagram.style.setProperty("--theme-above", `${best.above + gap}px`);
    this.diagram.style.setProperty("--theme-below", `${best.below}px`);
  }

  close() {
    this.resize.disconnect();
    cancelAnimationFrame(this.frame);
    this.diagram.querySelectorAll(".is-dim, .is-covered").forEach(el => el.classList.remove("is-dim", "is-covered"));
    this.card.classList.remove("is-open");
    this.card.inert = true;
    this.active.setAttribute("aria-expanded", "false");
    this.active = null;

    // 淡出结束后再收回留白，避免长卡片在消失时扫过正文。
    const releaseSpace = () => {
      if (this.active) return;
      this.diagram.style.removeProperty("--theme-above");
      this.diagram.style.removeProperty("--theme-below");
    };
    const fade = this.card.getAnimations().find(anim => anim.transitionProperty === "opacity");
    if (fade) fade.finished.then(releaseSpace, releaseSpace);
    else releaseSpace();
  }
}

// Homepage hero: loop the pub animated webps one by one.
// Each slide plays once in full (length read from the webp's frame durations), then the next one starts.
function webpDurationMs(buf) {
  const v = new DataView(buf);
  let total = 0;
  for (let p = 12; p + 8 <= v.byteLength; ) {
    const tag = String.fromCharCode(v.getUint8(p), v.getUint8(p + 1), v.getUint8(p + 2), v.getUint8(p + 3));
    const size = v.getUint32(p + 4, true);
    if (tag === "ANMF") total += v.getUint8(p + 20) | (v.getUint8(p + 21) << 8) | (v.getUint8(p + 22) << 16);
    p += 8 + size + (size & 1);
  }
  return total;
}

function initHeroSlides() {
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  if (!slides.length) return;
  // container options: data-order="random" picks the next slide at random (never the same twice in a row);
  // data-interval = seconds per still image (animated webps always play once in full)
  const box = slides[0].closest(".hero-slides");
  const random = box?.dataset.order === "random";
  const intervalMs = (parseFloat(box?.dataset.interval) || 6) * 1000;
  const pickNext = (i) => {
    if (!random || slides.length < 2) return (i + 1) % slides.length;
    let n;
    do n = Math.floor(Math.random() * slides.length); while (n === i);
    return n;
  };

  // crossfade length comes from CSS (--hero-fade), centered on the boundary between two clips
  const fadeMs = () => {
    const v = getComputedStyle(slides[0]).getPropertyValue("--hero-fade").trim();
    return v.endsWith("ms") ? parseFloat(v) : (parseFloat(v) || 0) * 1000;
  };

  const cache = new Map();
  // fetch once; each show gets a fresh object URL so the animation restarts from frame 1
  const load = (src) => {
    if (!cache.has(src)) {
      cache.set(src, fetch(src)
        .then((r) => r.blob())
        .then(async (blob) => ({
          blob,
          ms: blob.type === "image/webp" ? webpDurationMs(await blob.arrayBuffer()) : 0,
        })));
    }
    return cache.get(src);
  };

  const show = async (i) => {
    const img = slides[i];
    let url = img.dataset.src;
    let ms = 0;
    try {
      const data = await load(img.dataset.src);
      url = URL.createObjectURL(data.blob);
      ms = data.ms;
    } catch (e) {
      // file:// or fetch failure: plain src, fallback length
    }
    const old = img.src;
    img.src = url;
    if (old.startsWith("blob:")) URL.revokeObjectURL(old);
    // wait until the first frame is decoded, so the clock starts when the clip actually starts
    // (capped: decode() can stall in a background tab)
    try { await Promise.race([img.decode(), new Promise((r) => setTimeout(r, 1000))]); } catch (e) {}
    slides.forEach((s) => s.classList.toggle("is-active", s === img));

    const next = pickNext(i);
    load(slides[next].dataset.src).catch(() => {}); // preload
    // start the next clip half a fade early: each clip gives up half of the crossfade
    setTimeout(() => show(next), Math.max((ms || intervalMs) - fadeMs() / 2, 0));
  };

  show(random ? Math.floor(Math.random() * slides.length) : 0);
}

// Header: when the brand and the tabs don't fit on one row, collapse to the current tab with the
// chevron on its left; the chevron opens a dropdown of the other pages. Header height stays the same.
function initNavFit() {
  const header = document.querySelector(".site-header");
  const shell = header?.querySelector(".nav-shell");
  const brand = header?.querySelector(".brand");
  const list = header?.querySelector(".nav-list");
  if (!shell || !brand || !list) return;
  const nav = list.parentElement;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "nav-fold-toggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Show pages");
  toggle.innerHTML = '<ion-icon name="chevron-forward-outline" aria-hidden="true"></ion-icon>';
  nav.prepend(toggle);

  const current = list.querySelector('a[aria-current="page"]');
  let label = null;
  if (!current) {
    // pages without a current tab (project subpages) show a plain label next to the chevron
    label = document.createElement("span");
    label.className = "nav-fold-label";
    label.textContent = "Menu";
    toggle.after(label);
  }

  const dropdown = document.createElement("div");
  dropdown.className = "nav-dropdown";
  list.querySelectorAll("a").forEach((a) => {
    if (a !== current) dropdown.appendChild(a.cloneNode(true));
  });
  header.appendChild(dropdown);

  const setOpen = (open) => {
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  [toggle, label].forEach((el) =>
    el?.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(!header.classList.contains("is-open"));
    })
  );
  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  const fit = () => {
    const wasCompact = header.classList.contains("is-compact");
    header.classList.remove("is-compact");
    const cs = getComputedStyle(shell);
    const available = shell.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const gap = parseFloat(cs.columnGap) || 0;
    const needed = brand.getBoundingClientRect().width + gap + list.scrollWidth;
    const compact = needed > available + 1;
    header.classList.toggle("is-compact", compact);
    if (!compact && wasCompact) setOpen(false);
  };
  fit();
  document.fonts?.ready.then(fit);
  window.addEventListener("resize", () => requestAnimationFrame(fit));
}

onReady(() => {
  initNavFit();
  initHeroSlides();
  buildHGraph();
  initHGraphLanes();
  initHGraphFilter();
  initHGraphPopups();
  document.querySelectorAll(".theme-diagram").forEach((diagram) => new ThemeDiagram(diagram));
  initDualFilters();
  initTimelinePopupCards();
  layoutGalleryMasonry();

  document.querySelectorAll(".gallery-grid img").forEach((img) => {
    if (img.complete) return;
    img.addEventListener("load", layoutGalleryMasonry, { once: true });
    img.addEventListener("error", layoutGalleryMasonry, { once: true });
  });

  // 分类切换（radio）后重排
  document.querySelectorAll('input[name="gal-category"], input[name="gal-contributor"]').forEach((radio) => {
    radio.addEventListener("change", () => requestAnimationFrame(layoutGalleryMasonry));
  });

  // 窗口尺寸变化重排
  window.addEventListener("resize", () => {
    requestAnimationFrame(layoutGalleryMasonry);
  });
});

onReady(() => {
  const roadmap = document.querySelector(".roadmap");
  if (!roadmap) return;

  const cards = Array.from(roadmap.querySelectorAll(".roadmap-card"));
  const track = roadmap.querySelector(".roadmap-track");
  const milestones = cards.map((card, index) => {
    const milestone = document.createElement("div");
    milestone.className = "roadmap-milestone";
    milestone.innerHTML = '<h3><span class="hgraph-year"></span></h3><div class="roadmap-axis" aria-hidden="true"><span class="hgraph-dot"></span></div>';
    milestone.querySelector("h3").prepend(card.getAttribute("aria-label"));
    milestone.querySelector(".hgraph-year").textContent = card.dataset.year || "";
    milestone.inert = card.inert = index !== 0;
    card.classList.toggle("is-active", index === 0);
    track.append(milestone);
    return milestone;
  });
  roadmap.querySelectorAll(".roadmap-flip").forEach((button) => {
    initCardFlip(button, button.closest(".roadmap-card"));
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let timelineAnimation;

  roadmap.querySelectorAll("[data-roadmap-step]").forEach((arrow) => {
    arrow.addEventListener("click", () => {
      if (timelineAnimation?.playState === "running") return;

      const step = Number(arrow.dataset.roadmapStep);
      const next = (active + step + cards.length) % cards.length;
      const outgoing = milestones[active];
      const incoming = milestones[next];
      outgoing.inert = true;
      incoming.inert = false;
      cards[active].inert = true;
      cards[active].classList.remove("is-active");
      cards[next].inert = false;
      cards[next].classList.add("is-active");
      active = next;

      if (reduceMotion.matches) return;

      const styles = getComputedStyle(roadmap);
      const durationToken = styles.getPropertyValue("--anim-duration").trim();
      const duration = parseFloat(durationToken) * (durationToken.endsWith("ms") ? 1 : 1000);
      const timing = { duration, easing: styles.getPropertyValue("--anim-ease").trim() };
      outgoing.animate([
        { transform: "translateX(0)", visibility: "visible" },
        { transform: `translateX(${-step * 100}%)`, visibility: "visible" },
      ], timing);
      timelineAnimation = incoming.animate([
        { transform: `translateX(${step * 100}%)` },
        { transform: "translateX(0)" },
      ], timing);
    });
  });
});

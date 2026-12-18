/* Preview comments for static prototypes. Self-mounting, no deps. Talks to prototypes/serve.mjs. */
(() => {
  'use strict';
  if (window.__ecComments) return;
  window.__ecComments = true;

  // Page id = path without slashes or .html: /homepage-flow.html -> homepage-flow, /compare/x/ -> compare/x.
  const currentPage = () => location.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html?$/i, '') || 'index';
  let page = currentPage();
  const ENDPOINT = '/api/comments';
  const COMMENT_LIMIT = 50, NOTE_LIMIT = 2000, REPLY_LIMIT = 50;
  const ROOT_SEL = '[data-ec-root]';
  const HOOKS = ['data-arclet-id', 'data-testid', 'data-id'];

  // ---- state ----
  let active = false, archiveOpen = false, showArchived = false, saving = false;
  let notes = [];            // unsaved round
  let history = null;        // saved batches for this page (null until loaded)
  let draft = null;          // { pin, action: 'new'|'edit'|'reply', text, replyId }
  let draftPoint = null, status = '', archiveMessage = '', editorError = '';
  let batchId = null, returnFocus = null, frame = 0;

  // ---- dom helpers ----
  const ICONS = {
    archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    pencil: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3"/>',
    send: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  };
  function icon(name) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[name]; // static strings only
    return s;
  }
  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k in el && k !== 'list') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.flat().filter((k) => k != null && k !== false));
    return el;
  }
  const iconBtn = (name, label, props) => h('button', { type: 'button', class: 'ec-icon', 'aria-label': label, title: label, ...props }, icon(name));

  // ---- anchor (mirrors source anchor.ts: nearest hook/id + path + relative offset) ----
  function selectorFor(el) {
    const parts = [];
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const hooks = [['id', n.id && `#${CSS.escape(n.id)}`], ...HOOKS.map((a) => [a, n.getAttribute(a) && `[${a}="${CSS.escape(n.getAttribute(a))}"]`])];
      const hit = hooks.find(([, sel]) => sel && document.querySelectorAll(sel).length === 1);
      if (hit) { parts.unshift(hit[1]); break; }
      const same = [...(n.parentElement?.children ?? [])].filter((s) => s.localName === n.localName);
      parts.unshift(same.length > 1 ? `${n.localName}:nth-of-type(${same.indexOf(n) + 1})` : n.localName);
    }
    return parts.join(' > ');
  }
  const frac = (p, start, size) => (size ? Math.max(0, Math.min(1, (p - start) / size)) : 0);
  function captureAnchor(el, x, y) {
    const r = el.getBoundingClientRect();
    const text = el.closest('input, textarea, [contenteditable]') ? '' : el.textContent;
    const hook = el.closest(HOOKS.map((a) => `[${a}]`).join(',') + ',[id]');
    return {
      selector: selectorFor(el),
      arcletId: hook ? (HOOKS.map((a) => hook.getAttribute(a)).find(Boolean) || hook.id || '').slice(0, 256) : '',
      label: (el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('title') || text || el.localName)
        .trim().replace(/\s+/g, ' ').slice(0, 140),
      pageX: Math.round(x + scrollX), pageY: Math.round(y + scrollY),
      relativeX: frac(x, r.left, r.width), relativeY: frac(y, r.top, r.height),
      viewportWidth: innerWidth, viewportHeight: innerHeight,
    };
  }
  function locate(a) {
    let r = null;
    try { r = document.querySelector(a.selector)?.getBoundingClientRect(); } catch { /* stale selector: fall back */ }
    return r && (r.width || r.height)
      ? { x: r.left + r.width * a.relativeX, y: r.top + r.height * a.relativeY }
      : { x: a.pageX - scrollX, y: a.pageY - scrollY };
  }

  // ---- api ----
  async function api(method, body) {
    const res = await fetch(method === 'GET' ? `${ENDPOINT}?page=${encodeURIComponent(page)}` : ENDPOINT, {
      method,
      headers: method === 'GET' ? { 'X-Arclet-Review': '1' } : { 'Content-Type': 'application/json' },
      body: body && JSON.stringify({ page, ...body }),
    });
    if (!res.ok) { const e = new Error(`HTTP ${res.status}`); e.status = res.status; throw e; }
    return res.status === 204 ? null : res.json();
  }

  // ---- derived ----
  const pins = () => [
    ...notes.map((note, index) => ({ note, index, key: `draft-${index}` })),
    ...(history ?? []).flatMap((b) => b.comments.flatMap((note, index) => (note.archived ? [] : [{ note, index, key: `${b.id}-${index}`, batchId: b.id }]))),
  ];

  // ---- mount ----
  const root = h('div', { 'data-ec-root': '', 'data-arclet-id': 'preview-comments' });
  const pinLayer = h('div'), editorHost = h('div'), drawerHost = h('div'), overlayHost = h('div');
  const toggleBtn = h('button', { type: 'button', class: 'ec-btn', 'aria-keyshortcuts': 'C', onclick: () => { toggleMode(); } });
  const archiveBtn = h('button', { type: 'button', class: 'ec-btn', onclick: () => { archiveOpen = !archiveOpen; archiveMessage = ''; render(); } }, icon('archive'), 'Archive');
  const saveBtn = h('button', { type: 'button', class: 'ec-btn ec-primary', onclick: () => saveComments() });
  const statusEl = h('p', { role: 'status' });
  const hintEl = h('p', { class: 'ec-muted' });
  const bar = h('div', { class: 'ec-bar' }, statusEl, hintEl, toggleBtn, archiveBtn, saveBtn);
  root.append(overlayHost, pinLayer, editorHost, drawerHost, bar);

  function toggleMode() {
    if (active) exitMode(); else { active = true; loadHistory(); }
    status = ''; render();
  }
  function exitMode() { active = false; history = null; archiveOpen = false; draft = null; editorError = ''; }

  async function loadHistory() {
    const forPage = page;
    try { const batches = await api('GET'); if (forPage === page) history = batches; } catch { status = 'Couldn’t load saved comments.'; }
    render();
  }

  // ---- render ----
  function render() {
    const busy = saving || Boolean(draft);
    toggleBtn.textContent = active ? 'Exit' : 'Comment mode (C)';
    toggleBtn.setAttribute('aria-pressed', String(active));
    toggleBtn.disabled = busy;
    statusEl.textContent = status; statusEl.hidden = !status;
    hintEl.hidden = !(active && !draft && !status);
    hintEl.textContent = notes.length >= COMMENT_LIMIT ? 'Save this round to add more.' : 'Click an element to leave a note.';
    archiveBtn.hidden = saveBtn.hidden = !active;
    archiveBtn.disabled = history === null || busy;
    archiveBtn.setAttribute('aria-expanded', String(archiveOpen));
    saveBtn.disabled = !notes.length || archiveOpen || busy;
    saveBtn.textContent = saving && !draft && !archiveOpen ? 'Saving…' : `Save comments${notes.length ? ` (${notes.length})` : ''}`;

    overlayHost.replaceChildren(...(active ? [h('div', { class: `ec-overlay${archiveOpen ? ' ec-idle' : ''}`, 'aria-hidden': 'true', onclick: addPin })] : []));
    renderPins();
    renderEditor();
    renderDrawer();
  }

  function renderPins() {
    if (!active) { pinLayer.replaceChildren(); return; }
    const out = [];
    pins().forEach((pin, n) => {
      const p = locate(pin.note.anchor);
      if (p.x < 0 || p.y < 0 || p.x > innerWidth || p.y > innerHeight) return;
      out.push(h('button', {
        type: 'button', class: 'ec-pin', style: `left:${p.x}px;top:${p.y}px`,
        'aria-label': `Open comment ${n + 1} on ${pin.note.anchor.label}`,
        'aria-expanded': String(draft?.pin.key === pin.key),
        disabled: archiveOpen || saving || Boolean(draft),
        onclick: (e) => { returnFocus = e.currentTarget; draftPoint = p; draft = { pin, action: 'reply', text: '' }; editorError = ''; render(); },
      }, String(n + 1)));
    });
    if (draft?.action === 'new' && draftPoint) {
      out.push(h('span', { class: 'ec-pin ec-ghost', 'aria-hidden': 'true', style: `left:${draftPoint.x}px;top:${draftPoint.y}px` }, String(draft.pin.index + 1)));
    }
    pinLayer.replaceChildren(...out);
  }

  function renderEditor() {
    if (!draft || !draftPoint) { editorHost.replaceChildren(); return; }
    const { pin, action } = draft, note = pin.note;
    const label = action === 'new' ? 'Add comment' : action === 'edit' ? 'Update comment' : 'Send reply';
    const input = h('textarea', {
      id: 'ec-comment', rows: 2, maxLength: NOTE_LIMIT, value: draft.text, disabled: saving,
      placeholder: action === 'reply' ? 'Add a reply…' : 'What should change?',
      oninput: () => { draft.text = input.value; sync(); },
      onkeydown: (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (draft.text.trim() && !saving) form.requestSubmit(); }
      },
    });
    const send = h('button', { type: 'submit', class: 'ec-icon ec-send', 'aria-label': label, title: label }, icon('send'));
    const archive = pin.batchId && iconBtn('archive', 'Archive comment', { onclick: () => changeArchive({ action: 'archive', id: pin.batchId, index: pin.index }) });
    const edit = iconBtn('pencil', 'Edit comment text', { onclick: () => { editorError = ''; draft = { pin, action: 'edit', text: note.text }; render(); } });
    const close = iconBtn('x', 'Close comment', { onclick: closeDraft });
    function sync() { // only toggles disabled state so typing never re-renders the editor
      send.disabled = !draft.text.trim() || saving;
      edit.disabled = saving || Boolean(draft.text.trim());
      if (archive) { archive.disabled = saving || action === 'edit' || Boolean(draft.text.trim()); archive.title = archive.disabled ? 'Finish your edit or reply before archiving' : 'Archive comment'; }
    }
    close.disabled = saving;
    const thread = (action === 'reply' || (action === 'edit' && note.replies?.length)) && h('div', { class: 'ec-thread' },
      action === 'reply' && h('div', { class: 'ec-row' }, h('p', { class: 'ec-text' }, note.text), edit),
      (note.replies ?? []).map((r) => h('div', { class: 'ec-reply' }, h('p', { class: 'ec-text' }, r.text), h('time', { dateTime: r.at }, new Date(r.at).toLocaleString()))));
    const remove = action !== 'new' && !pin.batchId && !saving && h('button', {
      type: 'button', class: 'ec-remove',
      onclick: () => { notes = notes.filter((_, i) => i !== pin.index); returnFocus = null; closeDraft(); },
    }, 'Remove');
    const form = h('form', { class: 'ec-editor', 'aria-label': 'Comment editor', 'data-arclet-id': 'preview-comment-editor', style: `left:${draftPoint.x + 24}px;top:${draftPoint.y + 24}px`, onsubmit: keepDraft },
      h('header', {},
        h('label', { htmlFor: 'ec-comment', title: note.anchor.label }, `${action === 'reply' ? 'Reply to' : 'Comment on'} ${note.anchor.label || note.anchor.arcletId || 'this element'}`),
        h('div', {}, archive, close)),
      thread,
      h('div', { class: 'ec-compose' }, input, send),
      editorError && h('p', { role: 'alert' }, editorError),
      remove);
    sync();
    editorHost.replaceChildren(form);
    input.focus({ preventScroll: true });
    placeEditor(form);
  }

  function placeEditor(form) {
    const { width, height } = form.getBoundingClientRect();
    const m = 12, gap = 24, { x, y } = draftPoint;
    const maxLeft = Math.max(m, innerWidth - width - m), maxTop = Math.max(m, innerHeight - height - m);
    const left = x + gap <= maxLeft ? x + gap : x - width - gap;
    const top = y + gap <= maxTop ? y + gap : y - height - gap;
    form.style.left = `${Math.min(Math.max(m, left), maxLeft)}px`;
    form.style.top = `${Math.min(Math.max(m, top), maxTop)}px`;
  }

  function renderDrawer() {
    if (!active || !archiveOpen || !history) { drawerHost.replaceChildren(); return; }
    const threads = history.flatMap(({ id, comments }) => comments.map((note, index) => ({ id, index, note })));
    const archivedCount = threads.filter((t) => t.note.archived).length;
    const visible = threads.filter((t) => Boolean(t.note.archived) === showArchived);
    const act = (change) => changeArchive(change);
    const closeBtn = iconBtn('x', 'Close archive', { disabled: saving, onclick: closeArchive });
    const tab = (archived, text) => h('button', { type: 'button', class: 'ec-btn', 'aria-pressed': String(showArchived === archived), onclick: () => { showArchived = archived; render(); } }, text);
    const aside = h('aside', { class: 'ec-drawer', 'data-arclet-id': 'preview-comment-archive', 'aria-label': 'Comment archive', 'aria-busy': String(saving) },
      h('header', {}, h('h2', {}, 'Comment archive'), closeBtn),
      h('div', { class: 'ec-filters' },
        h('div', { role: 'group', 'aria-label': 'Comment status' }, tab(false, `Active (${threads.length - archivedCount})`), tab(true, `Archived (${archivedCount})`)),
        !showArchived && visible.length > 0 && h('button', { type: 'button', class: 'ec-btn', disabled: saving, onclick: () => act({ action: 'archive-all' }) }, 'Archive all')),
      notes.length > 0 && h('p', { class: 'ec-note ec-muted' }, 'Save this round to archive its comments.'),
      archiveMessage && h('p', { class: 'ec-note', role: 'status' }, archiveMessage),
      visible.length
        ? h('ul', {}, visible.map(({ id, index, note }) => h('li', {},
          h('p', {}, note.anchor.label || note.anchor.arcletId || 'Page element'),
          h('p', { class: 'ec-text' }, note.text),
          (note.replies ?? []).map((r) => h('p', { class: 'ec-reply ec-text' }, r.text)),
          h('button', { type: 'button', class: 'ec-btn', disabled: saving, onclick: () => act({ action: showArchived ? 'restore' : 'archive', id, index }) }, showArchived ? 'Restore' : 'Archive'))))
        : h('p', { class: 'ec-muted' }, showArchived ? 'No archived comments.' : 'No active saved comments.'));
    drawerHost.replaceChildren(aside);
    if (!aside.contains(document.activeElement)) closeBtn.focus();
  }

  // ---- actions ----
  function closeArchive() { archiveOpen = false; render(); archiveBtn.focus(); }
  function closeDraft() {
    draft = null; editorError = ''; render();
    requestAnimationFrame(() => (returnFocus?.isConnected ? returnFocus : toggleBtn).focus());
  }

  function addPin(e) {
    if (archiveOpen || draft || saving || notes.length >= COMMENT_LIMIT) return;
    const el = document.elementsFromPoint(e.clientX, e.clientY).find((t) => !t.closest(ROOT_SEL));
    if (!el) return;
    const index = notes.length;
    returnFocus = null; status = ''; editorError = '';
    draftPoint = { x: e.clientX, y: e.clientY };
    draft = { pin: { index, key: `draft-${index}`, note: { anchor: captureAnchor(el, e.clientX, e.clientY), text: '' } }, action: 'new', text: '' };
    render();
  }

  async function keepDraft(e) {
    e.preventDefault();
    if (!draft?.text.trim() || saving) return;
    const { pin, action } = draft, text = draft.text.trim();
    if (action === 'reply' && !draft.replyId && (pin.note.replies?.length ?? 0) >= REPLY_LIMIT) { editorError = 'This thread has reached its reply limit.'; render(); return; }
    const replyId = action === 'reply' ? (draft.replyId ?? crypto.randomUUID()) : undefined;
    if (!pin.batchId) { // unsaved: local only
      notes[pin.index] = replyId
        ? { ...pin.note, replies: [...(pin.note.replies ?? []), { id: replyId, text, at: new Date().toISOString() }] }
        : { ...pin.note, text };
      if (action === 'new') { closeDraft(); return; }
      draft = { pin: { ...pin, note: notes[pin.index] }, action: 'reply', text: '' };
      render(); return;
    }
    draft.replyId = replyId; editorError = ''; saving = true; render();
    try {
      const batch = await api('PATCH', { id: pin.batchId, index: pin.index, action, text, replyId });
      const note = batch.comments[pin.index];
      history = history.map((b) => (b.id === batch.id ? { ...b, comments: b.comments.map((c, i) => (i === pin.index ? { ...c, ...note } : c)) } : b));
      draft = { pin: { ...pin, note: { ...pin.note, ...note } }, action: 'reply', text: '' };
    } catch (err) {
      editorError = err.status === 409 ? 'This thread has reached its reply limit.' : 'Couldn’t save this change. Try again.';
    } finally { saving = false; render(); }
  }

  async function changeArchive(change) {
    saving = true; if (draft) editorError = ''; else archiveMessage = ''; render();
    try {
      history = await api('PATCH', change);
      if (draft) { returnFocus = archiveBtn; status = 'Comment archived.'; draft = null; }
      else archiveMessage = change.action === 'restore' ? 'Comment restored.' : change.action === 'archive' ? 'Comment archived.' : 'All saved comments archived.';
    } catch {
      if (draft) editorError = 'Couldn’t archive this comment. Try again.'; else archiveMessage = 'Couldn’t update the archive. Try again.';
    } finally { saving = false; render(); }
  }

  async function saveComments() {
    if (!notes.length || archiveOpen || draft || saving) return;
    saving = true; status = ''; render();
    const count = notes.length;
    try {
      batchId ??= crypto.randomUUID(); // reused on retry so a lost response can't duplicate the round
      await api('POST', { id: batchId, comments: notes });
      notes = []; batchId = null; exitMode();
      status = `Saved ${count} ${count === 1 ? 'comment' : 'comments'} locally.`;
    } catch { status = 'Couldn’t save comments. Try again.'; }
    finally { saving = false; render(); }
  }

  // ---- global listeners ----
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing || e.repeat || saving) return;
    if (e.key === 'Escape' && active) {
      e.preventDefault();
      if (draft) closeDraft(); else if (archiveOpen) closeArchive(); else { exitMode(); render(); }
      return;
    }
    const t = e.target;
    if (e.key.toLowerCase() !== 'c' || e.ctrlKey || e.metaKey || e.altKey || draft ||
        (t instanceof Element && t.closest('input, textarea, select, [contenteditable], [role="textbox"]'))) return;
    e.preventDefault();
    if (active && archiveOpen) toggleBtn.focus();
    toggleMode();
  });
  const reposition = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { if (!active) return; renderPins(); if (draft) { draftPoint = locate(draft.pin.note.anchor); const f = editorHost.firstChild; if (f) placeEditor(f); } }); };
  addEventListener('resize', reposition);
  addEventListener('scroll', reposition, true);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(reposition).observe(document.body);

  // Client-side routers (Next.js) change the path without a reload. Unsaved notes keep their page until saved.
  function onRoute() {
    const next = currentPage();
    if (next === page) return;
    if (notes.length) { status = `Unsaved notes belong to /${page}. Go back and save them.`; render(); return; }
    page = next; history = null; draft = null; archiveOpen = false; status = '';
    if (active) loadHistory(); else render();
  }
  for (const m of ['pushState', 'replaceState']) {
    const orig = window.history[m];
    window.history[m] = function (...args) { const r = orig.apply(this, args); setTimeout(onRoute); return r; };
  }
  addEventListener('popstate', () => setTimeout(onRoute));

  function mount() { render(); document.body.append(root); }
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
})();

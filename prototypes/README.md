# Prototypes

Static HTML prototypes with a local review-comments tool.

## Run

```bash
node prototypes/serve.mjs        # http://127.0.0.1:4321/  (PORT=xxxx to change)
```

Open `http://127.0.0.1:4321/homepage-tally.html`. The server binds to loopback only.

## Add comments to a page

```html
<link rel="stylesheet" href="comments/comments.css"><script src="comments/comments.js" defer></script>
```

The page id is the file name without `.html` (`homepage-tally`). On other sites the id is the URL path (`compare/divmagic`), and it follows client-side navigation. The website loads this tool in dev: see `website/README.md`.

## Use

- `C` (not while typing) or **Comment mode (C)** toggles comment mode. Click any element to drop a numbered pin and write a note.
- Enter adds the note, Shift+Enter inserts a newline. Notes stay local until **Save comments**, which writes the round as one batch.
- Click a pin to reopen its thread: pencil edits the original note, reply adds a timestamped reply (saved immediately), archive icon archives it.
- **Archive** opens the drawer: Active / Archived, Archive all, Restore.
- Esc closes the editor, then the drawer, then comment mode.

## Where comments land

`prototypes/.preview-comments/` (gitignored):

- `<batch-uuid>.json` - `{ path, page, savedAt, comments: [{ anchor, text, replies?: [{ id, text, at }] }] }`
- `archive.json` - array of `"<batch-uuid>-<comment index>"` keys for archived threads

## Agent workflow

1. Read every batch whose `page` matches the prototype, plus `archive.json`.
2. Match threads by batch id + comment index. A thread keeps its original `savedAt` when edited or replied to; check reply `at` timestamps and current `text` against what you last handled. File mtimes help prioritize.
3. Re-check restored threads and older batches before closing a round.
4. Reply on the original thread (append to `replies` with a fresh UUID `id` and ISO `at`). Leave archiving to the reviewer.

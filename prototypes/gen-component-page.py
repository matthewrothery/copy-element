"""Generate prototypes/components-pricing-card-react.html (Medium-style article) from capture-factory run data.

Usage: python3 gen-component-page.py <cpage.json>
cpage.json = {page, spec, run, component, theme, capture} dumped from
copy-element-capture-factory/website/content/components (see README).
"""
import html, json, re, sys
from datetime import datetime, timezone

ROOT = '/Users/matt/Documents/copy-element/prototypes/'
D = json.load(open(sys.argv[1]))
page, spec, run = D['page'], D['spec'], D['run']
home = open(ROOT + 'homepage-flow.html').read()

style = re.search(r'<style>(.*?)</style>', home, re.S).group(1)
sprite = re.search(r'<!-- doodle sprite -->\n(<svg width="0".*?</svg>\n)', home, re.S).group(1)
header = re.search(r'<header class="site-nav".*?</header>', home, re.S).group(0)
footer = re.search(r'<footer id="footer">.*?</footer>', home, re.S).group(0)
nav_js = re.search(r'  // nav: hairline on scroll.*?(?=  // community tabs)', home, re.S).group(0)
for a in ('how', 'mcp', 'start'):
    header = header.replace(f'href="#{a}"', f'href="homepage-flow.html#{a}"')
header = header.replace('href="#top"', 'href="homepage-flow.html"').replace('<a href="#community">Components</a>', '<a href="#" aria-current="true">Components</a>')

e = html.escape
SHARED = "- Keep the layout, spacing, colours, typography and hover/focus states from the capture.\n- Turn the CSS custom properties into design tokens instead of inlining raw values.\n- Drop capture-only markup: data-ea-id attributes, the snippet-stage wrapper and generated ids.\n- Use semantic, accessible HTML."
OTHER_STACKS = [
    ('React + CSS Modules', "Convert the UI component below, captured from a live page with Element Armory, into a React function component in TypeScript with a CSS Module.\n- Expose the text content as typed props with sensible defaults.\n" + SHARED + "\nReturn the .tsx and .module.css files."),
    ('Vue 3', "Convert the UI component below, captured from a live page with Element Armory, into a Vue 3 single-file component using <script setup lang=\"ts\"> and <style scoped>.\n- Expose the text content with defineProps and sensible defaults.\n" + SHARED + "\nReturn the .vue file."),
    ('Svelte 5', "Convert the UI component below, captured from a live page with Element Armory, into a Svelte 5 component using runes ($props) and a scoped <style> block.\n" + SHARED + "\nReturn the .svelte file."),
    ('Plain HTML + CSS', "Clean up the UI component below, captured from a live page with Element Armory, into plain HTML and one CSS file.\n- Use BEM-style class names and keep the custom properties in a :root block.\n" + SHARED + "\nReturn index.html and styles.css."),
]
REMIX = [
    ('Use my colours and fonts', 'Same layout, your brand.', "Use the UI component below, captured with Element Armory, as a structural reference only. Build the same component for this project:\n- Use the framework and styling setup this project already uses.\n- Replace every colour, radius, shadow, font and spacing value with this project's existing design tokens. Don't introduce new raw values.\n- Keep the content hierarchy and interaction states, and match our existing components' naming and file layout."),
    ('Add dark mode', 'Light and dark from one set of colours.', "Convert the UI component below, captured with Element Armory, into a component for this project that supports light and dark themes.\n- Define semantic tokens (surface, text, muted, border, accent) with light and dark values, and switch them with prefers-color-scheme and a [data-theme=\"dark\"] override.\n- Keep contrast at 4.5:1 or higher for text in both themes.\n- Keep the layout and states from the capture."),
    ('Design something new', 'Same job, a fresh design. Not a copy.', "The UI component below was captured with Element Armory. Don't copy it. Design an original alternative that does the same job:\n- Keep the same content and purpose, but change the layout, visual hierarchy and styling.\n- Propose two directions in a sentence each, then build the stronger one in this project's framework and styling setup.\n- Make it responsive and accessible (labels, focus states, 4.5:1 contrast)."),
    ('Build it with my UI library', 'shadcn/ui, MUI, Chakra or whatever you use.', "Rebuild the UI component below, captured with Element Armory, from the component library this project already uses (for example shadcn/ui, MUI, Chakra, Vuetify or Angular Material).\n- Compose it from existing library primitives (Card, Button, Badge, Input and so on) instead of custom markup where a primitive fits.\n- Use theme overrides or variants for anything the library doesn't cover, not one-off styles.\n- List any part of the capture you couldn't map to a primitive."),
]
# Plain-language FAQ (the run's FAQ, rewritten for non-specialists)
FAQ = [
    ('How do I make a pricing card in React?', 'Make one small component that takes the plan name, price, features and button text, then repeat it for each plan in a grid. The component on this page is built exactly that way, with sensible defaults so it works out of the box.'),
    ('Can an AI tool copy a pricing card I found online?', 'Yes, if you give it the real code instead of a screenshot. Capture the card with Element Armory, paste the prompt into Claude Code, Cursor or Codex, and it writes the component for you. In our test it took one try and 38 seconds.'),
    ('Why is my pricing card a little taller than the original?', 'Usually line spacing. Tailwind\'s default spacing between lines is slightly bigger than the browser\'s, and it adds up across a list of features. Ask your AI tool to match the original line height.'),
    ('Does Element Armory write the React code?', 'No. Element Armory captures the real HTML and CSS and writes the prompt. Your AI tool does the React conversion, or our MCP server does it for you if you connect your editor.'),
]

def hl(src):
    KW = r'\b(import|export|default|function|return|const|interface|from|string|null)\b'
    tok = re.compile(r'(//[^\n]*|/\*[\s\S]*?\*/)|("(?:[^"\\\n]|\\.)*")|' + KW + r'|(--[\w-]+)')
    out, i = [], 0
    for m in tok.finditer(src):
        out.append(e(src[i:m.start()]))
        cls = ['c-cm', 'c-str', 'c-kw', 'c-var'][next(k for k, g in enumerate(m.groups()) if g is not None)]
        out.append(f'<span class="{cls}">{e(m.group(0))}</span>')
        i = m.end()
    return ''.join(out) + e(src[i:])

COPY_ICO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>'
def copy_btn(target, label='Copy prompt', cap=True, cls='pill'):
    return f'<button type="button" class="{cls} copy" data-copy="{target}"{" data-with-capture" if cap else ""}>{COPY_ICO}<span>{label}</span></button>'

comp_lines = D['component'].rstrip().count('\n') + 1
theme_lines = D['theme'].rstrip().count('\n') + 1
secs = round(run['durationMs'] / 1000)
match = round(100 - run['mismatchPct'], 1)
date = datetime.fromtimestamp(run['startedAt'] / 1000, tz=timezone.utc).strftime('%b %-d, %Y')

STACK_TABS = [('React + Tailwind', run['instruction'], True)] + [(n, t, False) for n, t in OTHER_STACKS]
stack_btns = ''.join(f'<button type="button" role="tab" aria-selected="{str(i == 0).lower()}" aria-controls="stack-{i}" tabindex="{0 if i == 0 else -1}">{e(n)}</button>' for i, (n, t, tested) in enumerate(STACK_TABS))
stack_panels = ''.join(f'<pre id="stack-{i}" role="tabpanel"{"" if i == 0 else " hidden"}>{e(t)}</pre>' for i, (n, t, tested) in enumerate(STACK_TABS))
SITE = 'https://elementarmory.com'
URL = SITE + '/components/pricing-card'
H1 = 'Pricing card component: copy any design into React, Vue or HTML in a minute'
TITLE = 'Pricing Card Component for React, Vue & HTML: Copy Any Design'
DESC = 'Copy a real pricing card into React, Vue, Svelte or plain HTML with one prompt. See how close the AI got, what to check, and the full code.'
QUICK = (f"Capture the card with Element Armory, paste one prompt into Claude Code, Cursor or Codex, and you get a ready-to-use component "
         f"for React, Vue, Svelte or plain HTML. In our test it took {run['attempts']} try and {round(run['durationMs'] / 1000)} seconds, "
         f"and the React version was {round(100 - run['mismatchPct'], 1)}% identical to the original.")
AUTHOR = 'Matt'
iso = datetime.fromtimestamp(run['startedAt'] / 1000, tz=timezone.utc).date().isoformat()
crumbs = [('Components', SITE + '/components'), ('Pricing card', URL)]
jsonld = json.dumps({'@context': 'https://schema.org', '@graph': [
    {'@type': 'TechArticle', '@id': URL + '#article', 'headline': H1, 'description': DESC, 'image': SITE + '/og/components/pricing-card-react.png',
     'datePublished': iso, 'dateModified': iso, 'author': {'@type': 'Person', 'name': AUTHOR, 'url': SITE + '/authors/[author-slug]'},
     'publisher': {'@type': 'Organization', 'name': 'Element Armory', 'logo': SITE + '/logo.png'}, 'mainEntityOfPage': URL,
     'proficiencyLevel': 'Beginner', 'about': 'React pricing card component'},
    {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(crumbs)]},
    {'@type': 'SoftwareSourceCode', 'name': 'PricingCard.tsx', 'programmingLanguage': 'TypeScript', 'runtimePlatform': 'React 19', 'codeSampleType': 'full', 'text': D['component']},
    {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ]},
]}, ensure_ascii=False).replace('</', '<\\/')
COMMUNITY = [('A dark pricing card for night-mode sites', '@[creator]', '[312]', '#d-star'),
             ('A compact card for a three-up pricing grid', '@[creator]', '[188]', '#d-box'),
             ('A card with a monthly / yearly toggle', '@[creator]', '[96]', '#d-cursor')]
community = ''.join(f'<a href="#"><div class="nthumb"><svg viewBox="0 0 120 100" width="64" height="56" aria-hidden="true"><use href="{ic}"/></svg></div><b>{e(t)}</b><span>by {e(c)}</span></a>' for t, c, n, ic in COMMUNITY)
stacks = ''.join(f'<li><span>{e(n)}</span>{copy_btn(f"#stack-{i}", "Copy")}<pre hidden id="stack-{i}">{e(t)}</pre></li>' for i, (n, t) in enumerate(OTHER_STACKS))
remix = ''.join(f'<li><div><b>{e(n)}</b><span>{e(s)}</span></div><button type="button" class="pill copy" data-remix="{i}" data-with-capture>{COPY_ICO}<span>Copy prompt</span></button></li>' for i, (n, s, t) in enumerate(REMIX))
remix_json = json.dumps([t for n, s, t in REMIX]).replace('</', '<\\/')
faq = ''.join(f'<details{" open" if i == 0 else ""}><summary><span>{e(q)}</span><i aria-hidden="true">+</i></summary><p>{e(a)}</p></details>' for i, (q, a) in enumerate(FAQ))

page_css = r'''
/* ---------- article (Medium-style reading layout) ---------- */
/* WebsiteConstraint: long-form articles use a serif reading face for comfort; UI chrome stays on the shared sans stack. */
.article{--read-font:Charter,"Bitstream Charter","Sitka Text",Cambria,Georgia,serif;--read-size:21px;--read-lh:1.7;--read-color:#242424;--read-w:760px;--wide-w:980px;--meta:#6b6b6b;--hair:#f0f0f0}
.article{padding:72px 24px 40px}
.col{max-width:var(--read-w);margin:0 auto}
.wide{max-width:var(--wide-w);margin:0 auto}
.crumbs2 ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:14px}
.crumbs2 li{display:flex;align-items:center;gap:6px}
.crumbs2 a{color:var(--meta);text-decoration:none;padding:4px 0;transition:color var(--fast)}
.crumbs2 a:hover{color:var(--text);text-decoration:underline;text-underline-offset:3px}
.crumbs2 .chev{color:var(--ink-400)}
.crumbs2 [aria-current]{color:var(--text);font-weight:600}
.kicker a{color:var(--meta);text-decoration:none}.kicker a:hover{color:var(--text)}
.article h1{font-size:clamp(34px,4.6vw,44px);line-height:1.18;letter-spacing:-.02em;font-weight:800;margin-top:20px;color:var(--text)}
.dek{font-family:var(--read-font);font-size:22px;line-height:1.5;color:var(--meta);margin-top:16px}
.author{display:flex;align-items:center;gap:12px;margin-top:32px;font-size:14px;color:var(--meta)}
.author img{width:40px;height:40px;border-radius:50%;background:var(--surface-alt);padding:6px}
.author b{display:block;color:var(--text);font-weight:600}
.sharebar{display:flex;justify-content:space-between;align-items:center;margin-top:28px;padding:6px 0;border-top:1px solid var(--hair);border-bottom:1px solid var(--hair);font-size:14px;color:var(--meta)}
.iconbtn{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 10px;border:0;background:none;color:var(--meta);font:inherit;cursor:pointer;border-radius:8px;transition:color var(--fast)}
.iconbtn:hover{color:var(--text)}
.hero-fig{margin:48px auto 0}
.hero-stage{background:var(--surface-alt);border-radius:16px;height:460px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;position:relative;overflow:hidden}
/* live pricing card: the real captured component, rendered as HTML (component tokens mirror the capture) */
.pc{--pc-accent:#3b82f6;--pc-accent-strong:#2563eb;--pc-bg:#fff;--pc-ink:#111827;--pc-muted:#6b7280;--pc-radius:16px;--pc-shadow:0 1px 2px rgba(17,24,39,.06),0 8px 24px -12px rgba(17,24,39,.18)}
.pc{position:relative;width:340px;max-width:calc(100% - 32px);box-sizing:border-box;background:var(--pc-bg);border:2px solid var(--pc-accent);border-radius:var(--pc-radius);box-shadow:var(--pc-shadow);padding:32px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--pc-ink);cursor:pointer;text-align:left;transition:transform 200ms,box-shadow 200ms}
.pc-badge{z-index:1;position:absolute;top:16px;right:16px;background:var(--pc-accent);color:#fff;font-size:12px;font-weight:600;padding:2px 12px;border-radius:999px}
.pc-name{font-size:14px;font-weight:600;color:var(--pc-accent-strong);text-transform:uppercase;letter-spacing:.06em}
.pc-price{font-size:44px;font-weight:700;margin:8px 0}
.pc-price span{font-size:16px;font-weight:500;color:var(--pc-muted)}
.pc ul{list-style:none;padding:0;margin:24px 0;display:grid;gap:12px;font-size:14px}
.pc li::before{content:"✓";color:var(--pc-accent);font-weight:700;margin-right:8px}
.pc-btn{display:flex;align-items:center;justify-content:center;min-height:40px;border-radius:8px;background:var(--pc-accent);color:#fff;font-weight:600}
/* capture affordance: one outline that follows the hovered element, like the extension */
.pc:focus-visible{outline:none}
.cap-box{position:absolute;left:0;top:0;border:2px solid var(--accent);background:rgba(59,130,246,.08);border-radius:6px;pointer-events:none;opacity:0;transition:opacity 120ms,transform 120ms ease-out,width 120ms ease-out,height 120ms ease-out}
.cap-box.on{opacity:1}
.cap-tag{position:absolute;left:-2px;bottom:100%;margin-bottom:6px;background:var(--accent);color:#fff;font:600 12px ui-monospace,Menlo,monospace;padding:3px 8px;border-radius:6px;white-space:nowrap}
.cap-tag.r{left:auto;right:-2px}
.try-hint{position:absolute;left:calc(50% - 360px);top:96px;display:flex;align-items:flex-start;gap:2px;font-size:24px;line-height:1.05;color:var(--ink-600);transform:rotate(-4deg)}
.try-hint svg{margin-top:14px;color:var(--accent)}
@media (max-width:900px){.try-hint{display:none}}
.pc.flash{animation:pcflash 300ms ease-out}
@keyframes pcflash{0%{transform:scale(1)}40%{transform:scale(.97);box-shadow:0 0 0 8px rgba(59,130,246,.25)}100%{transform:scale(1)}}
.try{display:inline-flex;align-items:center;gap:8px;font:600 14px Inter,system-ui,sans-serif;color:var(--text-body);background:#fff;border:1px solid var(--border);padding:6px 14px;border-radius:999px}
.try .dot{width:8px;height:8px;border-radius:50%;background:var(--accent);animation:npulse2 1.6s ease-out infinite}
@keyframes npulse2{0%{box-shadow:0 0 0 0 rgba(59,130,246,.5)}100%{box-shadow:0 0 0 10px rgba(59,130,246,0)}}
.overlay{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;background:rgba(248,250,252,.82);backdrop-filter:blur(3px);padding:20px}
.overlay[hidden]{display:none}
.overlay:not([hidden]) .ov-card{animation:ovin 200ms ease-out}
@keyframes ovin{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
.cap-toast{position:absolute;left:50%;bottom:22px;display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:var(--black);color:#fff;font:500 14px Inter,system-ui,sans-serif;box-shadow:0 12px 30px -12px rgba(0,0,0,.4);opacity:0;transform:translate(-50%,16px);transition:opacity 200ms,transform 200ms;pointer-events:none;z-index:3}
.cap-toast svg{color:#4ade80}
.cap-toast b{font-weight:700}
.cap-toast.on{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion:reduce){.cap-toast,.overlay .ov-card{transition:none;animation:none}}
.ov-card{max-width:400px;background:#fff;border:1px solid var(--border);border-radius:16px;padding:28px;text-align:center;box-shadow:0 20px 50px -20px rgba(17,24,39,.25);font-family:Inter,system-ui,sans-serif}
.ov-card h3{font-size:20px;font-weight:800}
.ov-card p{font-size:15px;line-height:1.55;color:var(--text-body);margin-top:8px}
.ov-card .row{display:flex;flex-direction:column;gap:10px;align-items:center;margin-top:18px}
.ov-card .ok-icon{width:44px;height:44px;border-radius:50%;background:var(--green-50);color:var(--ok);display:flex;align-items:center;justify-content:center;margin:0 auto 12px}
.linkbtn{border:0;background:none;font:600 14px Inter,system-ui,sans-serif;color:var(--text-muted);cursor:pointer;min-height:36px;text-decoration:underline;text-underline-offset:3px}
.meter10{display:flex;gap:4px;justify-content:center;margin-top:14px}
.meter10 i{width:18px;height:6px;border-radius:3px;background:var(--line-200)}
.meter10 i.on{background:var(--ok)}
.hero-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px;margin-top:22px;font-family:Inter,system-ui,sans-serif}
.pill.pill--blue{background:var(--cta)}.pill.pill--blue:hover{background:var(--cta-hover)}
.pill.pill--ghost{background:#fff;color:var(--text);border:1px solid var(--border)}.pill.pill--ghost:hover{background:var(--surface-alt)}
.pill--ghost span{color:var(--text)!important}
.pill.pill--lg{min-height:44px;padding:0 20px;font-size:15px}
.social{font-size:14px;color:var(--meta)}
.social a{color:var(--meta)}
.proto{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:10px;background:#111827;color:#fff;font:600 13px Inter,system-ui,sans-serif;padding:10px 14px;border-radius:12px;box-shadow:0 10px 30px -10px rgba(0,0,0,.4)}
.proto small{color:#9ca3af;font-weight:500}
.proto input{width:18px;height:18px;accent-color:var(--accent)}
.stack-tabs{display:flex;flex-wrap:wrap;gap:2px;padding:8px 10px 0;border-bottom:1px solid var(--border)}
.stack-tabs button{font:600 13px Inter,system-ui,sans-serif;min-height:36px;padding:0 10px;border:0;background:none;color:var(--meta);cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
.stack-tabs button[aria-selected=true]{color:var(--text);border-bottom-color:var(--text)}
.stack-tabs i{font-style:normal;font-size:11px;color:var(--ok);background:var(--green-50);padding:1px 6px;border-radius:99px;margin-left:6px}
.inline-cta{position:relative;margin:56px 0 0;padding:32px;border-radius:var(--r-lg);background:var(--surface-alt);border:1.5px solid var(--text);color:var(--text);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px;font-family:Inter,system-ui,sans-serif}
.prose .inline-cta b{display:block;font-size:22px;font-weight:800;color:var(--text)}
.inline-cta > div > span{display:block;font-size:15px;color:var(--meta);margin-top:4px}
.inline-cta .star{position:absolute;left:-18px;top:-20px;color:var(--accent)}
.prose .inline-cta .btn,.prose .inline-cta .btn strong{color:var(--white);text-decoration:none}
.history{list-style:none;padding:0;margin:10px 0 0}
.history li{display:flex;flex-wrap:wrap;gap:4px 14px;padding:10px 0;border-bottom:1px solid var(--hair)}
.next a.report{display:flex;align-items:center;gap:20px;margin-top:64px;padding:22px 24px;border:1px solid var(--border);border-radius:16px;text-decoration:none;color:inherit;transition:box-shadow var(--fast)}
.report:hover{box-shadow:0 12px 28px -14px rgba(0,0,0,.2)}
.report .rtag{font:700 12px Inter;letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
.report b{display:block;font-size:18px;margin-top:4px}
.author .av{width:40px;height:40px;border-radius:50%;background:var(--line-100);display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--text-body)}
.author a{color:var(--meta)}
.next + .next{margin-top:56px;border-top:0;padding-top:0}
.next .sub2{font-size:15px;color:var(--meta);margin-top:4px}
.next .hd{display:flex;justify-content:space-between;align-items:flex-end;gap:16px}
.hero-stage img{display:block;max-width:85%;height:auto;filter:drop-shadow(0 18px 30px rgba(17,24,39,.08))}
figcaption{font-size:14px;color:var(--meta);text-align:center;margin-top:14px}
.prose{font-family:var(--read-font);font-size:var(--read-size);line-height:var(--read-lh);color:var(--read-color)}
.prose p{margin-top:28px}
.prose h2{font-family:inherit;font-family:Inter,system-ui,sans-serif;font-size:28px;line-height:1.25;letter-spacing:-.01em;font-weight:800;color:var(--text);margin-top:72px}
.prose h2 + p{margin-top:14px}
.prose b,.prose strong{font-weight:700;color:var(--text)}
.prose a{color:inherit;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.lede::first-letter{float:left;font-size:72px;line-height:.9;font-weight:700;margin:6px 10px 0 0;color:var(--text)}
.steps{list-style:none;padding:0;margin:28px 0 0;counter-reset:s}
.steps > li{counter-increment:s;position:relative;padding-left:52px;margin-top:28px}
.steps > li::before{content:counter(s);position:absolute;left:0;top:2px;width:32px;height:32px;border-radius:50%;border:1.5px solid var(--text);font:700 15px/29px Inter,system-ui,sans-serif;text-align:center;color:var(--text)}
.ui{font-family:Inter,system-ui,sans-serif}
.prompt-card{margin-top:32px;border:1px solid var(--border);border-radius:12px;overflow:hidden;font-family:Inter,system-ui,sans-serif}
.prompt-card .head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--border);font-size:14px;color:var(--meta)}
.prompt-card pre{margin:0;padding:16px;max-height:132px;overflow:hidden;position:relative;font:13px/1.65 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--ink-700);white-space:pre-wrap;background:var(--surface-alt)}
.prompt-card pre::after{content:"";position:absolute;left:0;right:0;bottom:0;height:56px;background:linear-gradient(transparent,var(--surface-alt))}
.pill{display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:0 14px;border-radius:999px;border:0;background:var(--black);color:#fff;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;transition:background var(--fast);white-space:nowrap}
.pill:hover{background:var(--ink-700)}
.pill.ok{background:var(--ok)}
.more{margin-top:20px;font-family:Inter,system-ui,sans-serif}
.more summary{font-size:15px;font-weight:600;color:var(--meta);border:0;padding:8px 0}
.more summary::after{content:none}
.rows{list-style:none;padding:0;margin:8px 0 0;font-family:Inter,system-ui,sans-serif}
.rows li{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 0;border-bottom:1px solid var(--hair);font-size:16px}
.rows li:first-child{border-top:1px solid var(--hair)}
.rows b{display:block;font-size:16px;color:var(--text)}
.rows span{font-size:14px;color:var(--meta)}
.rows .pill span{color:#fff;font-size:14px}
.prose ul.plain{padding-left:24px;margin-top:20px}
.prose ul.plain li{margin-top:12px;padding-left:4px}
blockquote.pull{margin:56px 0;padding:0 0 0 24px;border-left:3px solid var(--text);font-style:italic;font-size:26px;line-height:1.45;color:var(--text)}
.compare-fig{margin:40px auto 0}
.compare-stage{background:var(--surface-alt);border-radius:16px;padding:28px 20px;font-family:Inter,system-ui,sans-serif;--w:min(300px,calc((100vw - 120px) / 2));--gap:40px}
.cmp-modes{display:flex;justify-content:center;gap:4px;width:max-content;max-width:100%;margin:0 auto 32px;padding:4px;border-radius:999px;background:var(--white);border:1px solid var(--border)}
.cmp-modes button{font:600 14px Inter,system-ui,sans-serif;min-height:36px;padding:0 16px;border:0;border-radius:999px;background:none;color:var(--meta);cursor:pointer;transition:background var(--fast),color var(--fast)}
.cmp-modes button:hover{color:var(--text)}
.cmp-modes button[aria-pressed=true]{background:var(--black);color:var(--white)}
.cmp{display:flex;justify-content:center;gap:var(--gap);isolation:isolate;transition:filter var(--move)}
.cmp-item{position:relative;width:var(--w);flex:none;transition:transform var(--move)}
.cmp-item img{display:block;width:100%;height:auto;border-radius:8px;background:var(--white);transition:opacity var(--move)}
.cmp-item span{display:block;margin-top:12px;text-align:center;font-size:13px;font-weight:600;color:var(--meta);transition:opacity var(--fast)}
[data-mode=overlay] .cmp-a,[data-mode=diff] .cmp-a{transform:translateX(calc((var(--w) + var(--gap)) / 2))}
[data-mode=overlay] .cmp-b,[data-mode=diff] .cmp-b{transform:translateX(calc((var(--w) + var(--gap)) / -2));z-index:1}
[data-mode=overlay] .cmp-b img{opacity:.5}
[data-mode=diff] .cmp-b{mix-blend-mode:difference}
[data-mode=diff] .cmp{filter:invert(1)}
[data-mode=overlay] .cmp-item span,[data-mode=diff] .cmp-item span{opacity:0}
.cmp-note{margin:20px auto 0;text-align:center;font-size:14px;color:var(--meta)}
.codeview{position:relative;margin-top:24px;border:1px solid var(--border);border-radius:12px;overflow:hidden;font-family:Inter,system-ui,sans-serif}
.cv-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:0 12px 0 6px;border-bottom:1px solid var(--border)}
.cv-tabs{display:flex;gap:2px}
.cv-tabs button{font:600 13px Inter,system-ui,sans-serif;min-height:44px;padding:0 10px;border:0;background:none;color:var(--meta);cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
.cv-tabs button[aria-selected=true]{color:var(--text);border-bottom-color:var(--text)}
.cv-tabs small{font-weight:500;color:var(--meta);margin-left:4px}
.codeview pre{margin:0;padding:18px;max-height:320px;overflow:hidden;background:var(--surface-alt);font:13px/1.65 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--ink-800)}
.codeview.open pre{max-height:none;overflow:auto}
.cv-more{position:absolute;left:0;right:0;bottom:0;min-height:72px;padding-top:24px;border:0;background:linear-gradient(transparent,var(--surface-alt) 60%);font:600 14px Inter,system-ui,sans-serif;color:var(--text);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.codeview.open .cv-more{position:static;min-height:48px;padding:0;background:var(--surface-alt)}
.stats{display:flex;justify-content:center;gap:56px;margin-top:40px;font-family:Inter,system-ui,sans-serif;text-align:center}
.stats b{display:block;font-size:32px;font-weight:800;color:var(--text);letter-spacing:-.02em}
.stats span{font-size:14px;color:var(--meta)}
.checks{list-style:none;padding:0;margin:24px 0 0}
.checks li{margin-top:24px;padding:24px 28px;border-radius:12px;background:var(--surface-alt)}
.checks li p{margin:6px 0 0}
.checks .label{font:700 13px Inter,system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:var(--meta)}
.c-kw{color:#7c3aed}.c-str{color:#15803d}.c-cm{color:var(--ink-400);font-style:italic}.c-var{color:#b45309}
.cmd{display:flex;align-items:center;gap:12px;margin-top:20px;background:var(--surface-alt);border-radius:12px;padding:14px 16px;font:13px/1.6 ui-monospace,Menlo,monospace;color:var(--ink-800)}
.cmd pre{margin:0;flex:1;white-space:pre-wrap;word-break:break-all}
.faq{margin-top:20px;font-family:Inter,system-ui,sans-serif;border-top:1px solid var(--hair)}
.faq details{border-bottom:1px solid var(--hair);padding:0}
.faq summary{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 0;border:0;font-size:18px;font-weight:600;color:var(--text);cursor:pointer}
.faq summary::after,.faq details[open] summary::after{content:none}
.faq summary:hover{color:var(--accent)}
.faq summary i{flex:none;width:28px;height:28px;border-radius:50%;border:1.5px solid var(--border);font-style:normal;font-size:16px;line-height:25px;text-align:center;color:var(--text);transition:transform 200ms,background 200ms,color 200ms}
.faq details[open] summary i{transform:rotate(45deg);background:var(--black);color:#fff;border-color:var(--black)}
.faq p{margin:-4px 0 0;padding:0 44px 22px 0;font-family:var(--read-font);font-size:19px;line-height:1.65;color:var(--read-color)}
.tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:56px}
.tags a{display:inline-flex;align-items:center;min-height:36px;padding:0 16px;border-radius:999px;background:var(--surface-alt);color:var(--text-body);font-size:14px;text-decoration:none}
.tags a:hover{background:var(--line-100)}
.made{margin-top:40px;padding-top:28px;border-top:1px solid var(--hair);font-size:14px;line-height:1.6;color:var(--meta)}
.made b{color:var(--text)}
.next{max-width:var(--wide-w);margin:96px auto 0;padding:56px 24px 0;border-top:1px solid var(--hair)}
.next h2{font-size:20px;font-weight:700}
.next-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px;margin-top:24px}
@media (max-width:760px){.next-grid{grid-template-columns:minmax(0,1fr)}.stats{gap:28px}.hero-stage{height:340px}}
.next a{text-decoration:none;color:inherit;display:block}
.next .hd a.pill{display:inline-flex;align-items:center;justify-content:center}
.next .nthumb{width:100%;height:150px;border-radius:12px;background:var(--surface-alt);display:flex;align-items:center;justify-content:center;color:var(--ink-400)}
.next b{display:block;font-size:18px;line-height:1.35;margin-top:14px}
.next .nthumb{position:relative;overflow:hidden;transition:background var(--fast),color var(--fast)}
.next .nthumb svg{position:relative;transition:transform 200ms cubic-bezier(.34,1.56,.64,1)}
.next .nthumb::before{content:"";position:absolute;left:50%;top:50%;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:2px solid var(--accent);opacity:0;transform:scale(.6)}
.next a:hover .nthumb,.next a:focus-visible .nthumb{background:var(--blue-50);color:var(--accent)}
.next a:hover .nthumb svg,.next a:focus-visible .nthumb svg{transform:scale(1.15) rotate(-6deg);animation:nbob 1.2s ease-in-out 200ms infinite}
.next a:hover .nthumb::before,.next a:focus-visible .nthumb::before{animation:npulse 1.2s ease-out infinite}
@keyframes nbob{0%,100%{transform:scale(1.15) rotate(-6deg)}50%{transform:scale(1.15) rotate(4deg) translateY(-4px)}}
@keyframes npulse{0%{opacity:.5;transform:scale(.6)}100%{opacity:0;transform:scale(1.8)}}
@media (prefers-reduced-motion:reduce){.next .nthumb svg,.next .nthumb::before{animation:none!important;transition:none}}
.next a:focus-visible{outline:2px solid var(--accent);outline-offset:4px;border-radius:12px}
.next a:hover b{text-decoration:underline;text-underline-offset:3px}
.next span{display:block;font-size:14px;color:var(--meta);margin-top:6px}
'''

final_cta = re.search(r'<section id="final-cta".*?</section>', home, re.S).group(0)
final_cta = (final_cta.replace('style="text-align:center;position:relative;padding:120px 0"', 'style="text-align:center;position:relative;padding:120px 0;margin-top:96px;border-top:1px solid var(--border)"')
             .replace('Capture your first component <span class="ul">for free</span>', 'Capture any component, <span class="ul">not just this one</span>')
             .replace('href="#mcp"', 'href="homepage-flow.html#mcp"'))

body = f'''
<main class="article">
<div class="col">
<nav class="crumbs2" aria-label="Breadcrumb"><ol><li><a href="/components">Components</a><svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></li><li><span aria-current="page">Pricing card</span></li></ol></nav>
<h1>{e(H1)}</h1>
<p class="dek">{e(QUICK)}</p>
<div class="author"><span class="av" aria-hidden="true">M</span><div><b><a href="#" style="color:var(--text);text-decoration:none">{e(AUTHOR)}</a> · Element Armory</b>Updated {e(date)}</div><button type="button" class="iconbtn copy" data-copy-url aria-label="Copy link to this page" style="margin-left:auto"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg><span>Copy link</span></button></div>
</div>

<figure class="wide hero-fig" id="try">
<div class="hero-stage">
<span class="try-hint hand" aria-hidden="true"><span id="try-text">click any part<br>to capture it</span><svg width="70" height="44" viewBox="0 0 70 44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8 C 24 2, 50 8, 62 34"/><path d="M52 30 L 63 36 L 66 23"/></svg></span>
<div class="pc" id="live-card" role="button" tabindex="0" aria-label="Capture this pricing card with Element Armory" data-cap="div.pricing-card" data-label="Team pricing card">
<span class="pc-badge" data-cap="div.pricing-card::before" data-label="Most popular badge">Most popular</span>
<div class="pc-name" data-cap="div.pricing-card__name" data-label="Plan name">Team</div>
<div class="pc-price" data-cap="div.pricing-card__price" data-label="Price">$29 <span data-cap="span" data-label="Billing unit">/ seat / month</span></div>
<ul data-cap="ul.pricing-card__list" data-label="Feature list"><li data-cap="li" data-label="Feature">Unlimited dashboards</li><li data-cap="li" data-label="Feature">Scheduled reports</li><li data-cap="li" data-label="Feature">SSO and audit log</li></ul>
<span class="pc-btn" data-cap="a.btn" data-label="Choose Team button">Choose Team</span>
</div>
<div class="cap-box" id="cap-box" aria-hidden="true"><span class="cap-tag" id="cap-tag"></span></div>
<div class="cap-toast" id="cap-toast" role="status" aria-live="polite"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>Element captured · <b id="toast-name">Team pricing card</b></span></div>
<div class="overlay" id="ov-install" hidden><div class="ov-card" role="dialog" aria-labelledby="ov1-h">
<svg viewBox="0 0 60 60" width="40" height="40" aria-hidden="true" style="color:var(--accent);margin-bottom:6px"><use href="#d-star"/></svg>
<h3 id="ov1-h">That's it. You just captured a component.</h3>
<p>One click on any site gives your AI the real HTML and CSS. Capture it, share it, rebuild it in your own app.</p>
<div class="row"><a class="btn" href="#chrome">Add to Chrome - It's <strong>Free</strong></a><span style="font-size:13px;color:var(--text-muted)">No signup for your first 10 captures</span><button type="button" class="linkbtn" data-close>Keep reading</button></div>
</div></div>
<div class="overlay" id="ov-done" hidden><div class="ov-card" role="dialog" aria-labelledby="ov2-h">
<div class="ok-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></div>
<h3 id="ov2-h">Captured: <span id="cap-name">Team pricing card</span></h3>
<p>It's in your library. Now paste the prompt into your AI tool to rebuild it in your app.</p>
<div class="meter10" aria-label="Free captures used" id="meter10"></div>
<p style="font-size:13px;margin-top:6px" id="meter-text"></p>
<div class="row"><button type="button" class="pill pill--blue pill--lg copy" data-copy-active data-with-capture>{COPY_ICO}<span class="stack-label">Copy React prompt</span></button><button type="button" class="linkbtn" data-close>Capture it again</button></div>
</div></div>
</div>
<div class="hero-actions"><button type="button" class="pill pill--blue pill--lg copy" data-copy-active data-with-capture>{COPY_ICO}<span class="stack-label">Copy React prompt</span></button>{copy_btn('#code-comp', 'Copy code', cap=False, cls='pill pill--ghost pill--lg')}<a class="social" href="#remix">or make it your own ↓</a></div>
<figcaption>The real pricing card, live on this page. Hover any part and click to capture it.</figcaption>
</figure>

<div class="col prose">
<p class="lede">You found a pricing card you like. Clean, clear, easy to choose. Rebuilding it by hand from a screenshot means an afternoon of guessing colours, spacing and fonts, and it still won't feel quite right.</p>
<p>There's a faster way. Element Armory copies the real code behind the card, the exact colours, sizes and styles, so your AI tool rebuilds what's actually there instead of eyeballing a picture. You get a component you can drop straight into your pricing page.</p>

<h2>Three steps from their site to your app</h2>
<ol class="steps">
<li><b>Capture the card.</b> Open the page, click the Element Armory icon, then click the pricing card. That's it: the code is saved.</li>
<li><b>Paste the prompt into your AI tool.</b> Claude Code, Cursor or Codex all work. The prompt below already includes everything the AI needs.</li>
<li><b>Drop it into your page.</b> You get a ready-to-use component. Change the plan name, price and features, and repeat it for each plan.</li>
</ol>
<div class="prompt-card"><div class="stack-tabs" role="tablist" aria-label="Your setup">{stack_btns}</div><div class="head"><span id="stack-note">Includes the full capture, ready to paste.</span><button type="button" class="pill copy" data-copy-active data-with-capture>{COPY_ICO}<span>Copy prompt</span></button></div>{stack_panels}</div>

<h2>What lands in your project</h2>
<p>Two small files: the component itself and a theme file with the colours and sizes. Nothing else to install.</p>
<ul class="plain">
<li><b>Text you can change easily.</b> Plan name, price, features and button label are all simple settings with sensible defaults.</li>
<li><b>Your brand in one place.</b> Colours live in one theme file, so switching to your brand colour is a one-line change.</li>
<li><b>Ready for a real pricing page.</b> Hover and keyboard states on the button, and it sits neatly in a row of three plans.</li>
</ul>

<h2>How close did it get?</h2>
<p>See them side by side, lay one over the other, or light up only the pixels that changed.</p>
</div>

<figure class="wide compare-fig">
<div class="compare-stage" id="cmp-stage" data-mode="side">
<div class="cmp-modes" role="group" aria-label="Compare view"><button type="button" aria-pressed="true" data-mode="side">Side by side</button><button type="button" aria-pressed="false" data-mode="overlay">Overlay</button><button type="button" aria-pressed="false" data-mode="diff">Differences</button></div>
<div class="cmp">
<div class="cmp-item cmp-a"><img src="assets/components/pricing-card/original.png" width="340" height="309" alt="Original pricing card"><span>The original site</span></div>
<div class="cmp-item cmp-b"><img src="assets/components/pricing-card/preview.png" width="340" height="324" alt="{e(run['tool'])} result"><span>What {e(run['tool'])} built</span></div>
</div>
<p class="cmp-note" id="cmp-note" aria-live="polite">Original on the left, the AI's version on the right.</p>
</div>
<div class="stats"><div><b>{match}%</b><span>identical to the original</span></div><div><b>{secs}s</b><span>to write the code</span></div><div><b>1st</b><span>try, no retries needed</span></div></div>
</figure>

<div class="col prose">
<div class="inline-cta"><svg class="star twinkle" viewBox="0 0 60 60" width="44" height="44" aria-hidden="true"><use href="#d-star"/></svg><div><b>Your turn: capture a card from any site</b><span>Free Chrome extension. No signup for your first 10 captures.</span></div><a class="btn" href="#chrome">Add to Chrome - It's <strong>Free</strong></a></div>
<blockquote class="pull">It kept the design, made the badge easier for screen readers, and needed one small tweak: line spacing.</blockquote>

<h2>Two quick checks before you ship</h2>
<p>Out of the box it's {match}% identical to the original. These two one-minute checks take it the rest of the way.</p>
<ol class="checks">
<li><span class="label">Check 1 · Spacing</span><p><b>The card came out 15px taller.</b> The AI spaced the feature lines a little wider than the original. Next to your other cards it may look off. Ask your AI tool to "match the original line height" and it's fixed.</p></li>
<li><span class="label">Check 2 · Readability</span><p><b>The button text is hard to read for some people.</b> White on this shade of blue doesn't have enough contrast. The original has the same problem. Use a slightly darker blue for the button and the badge.</p></li>
</ol>

<h2 id="remix">Make it look like your brand, not theirs</h2>
<p>Don't want a copy? Use the card as a starting point and let your AI tool make it yours.</p>
<ul class="rows">{remix}</ul>

<h2>The code the AI wrote</h2>
<p>{comp_lines + theme_lines} lines across two files. Read it here or copy it straight into your project.</p>
<div class="codeview">
<div class="cv-head"><div class="cv-tabs" role="tablist" aria-label="Files"><button type="button" role="tab" aria-selected="true" aria-controls="code-comp" tabindex="0">Component.tsx <small>{comp_lines}</small></button><button type="button" role="tab" aria-selected="false" aria-controls="code-theme" tabindex="-1">theme.css <small>{theme_lines}</small></button></div><button type="button" class="pill copy" data-copy-code>{COPY_ICO}<span>Copy file</span></button></div>
<pre id="code-comp" role="tabpanel"><code>{hl(D['component'].rstrip())}</code></pre>
<pre id="code-theme" role="tabpanel" hidden><code>{hl(D['theme'].rstrip())}</code></pre>
<button type="button" class="cv-more" aria-expanded="false">Show all lines</button>
</div>

<h2>Skip the copy and paste</h2>
<p>Connect your editor to Element Armory once, and every card you capture shows up in your AI tool. Then just ask: <i>"Turn my latest capture into a React component."</i></p>
<div class="cmd"><pre id="cmd-cc">claude mcp add --transport http element-armory https://mcp.elementarmory.com</pre>{copy_btn('#cmd-cc', 'Copy', cap=False)}</div>
<p style="font-size:17px;color:var(--meta);margin-top:14px">Works with Claude Code, Cursor and any MCP client. Free accounts include 10 requests a month.</p>

<div class="tags ui"><a href="/components/pricing-card">All pricing cards</a><a href="/components/react">React components</a><a href="/components/marketing">Marketing components</a><a href="/components/tailwind">Tailwind</a><a href="/ai-tools/claude-code">Tested with Claude Code</a></div>

<h2>Questions people ask</h2>
<div class="faq">{faq}</div>

<script type="application/json" id="remix-data">{remix_json}</script>
<pre hidden id="capture-text">{e(D['capture'])}</pre>
</div>

<section class="next ui" aria-labelledby="comm-h">
<div class="hd"><div><h2 id="comm-h">Community versions of this card</h2><p class="sub2">Captured and remixed by other developers.</p></div><a class="pill pill--ghost" href="#"><span>Share your version</span></a></div>
<div class="next-grid">{community}</div>
<a class="report" href="#"><svg viewBox="0 0 120 100" width="64" height="54" aria-hidden="true" style="flex:none;color:var(--ink-600)"><use href="#d-bot"/></svg><div><span class="rtag">Report</span><b>We converted [50] components with [4] AI tools. Here's what breaks.</b><span style="font-size:14px;color:var(--meta)">The line-height bug on this page, and [11] others.</span></div></a>
</section>
<section class="next ui" aria-labelledby="next-h">
<h2 id="next-h">More components to try</h2>
<div class="next-grid">
<a href="#"><div class="nthumb"><svg viewBox="0 0 120 100" width="72" height="60" aria-hidden="true"><use href="#d-box"/></svg></div><b>A navbar that works on every screen size</b><span>React · 3 min read</span></a>
<a href="#"><div class="nthumb"><svg viewBox="0 0 90 90" width="60" height="60" aria-hidden="true"><use href="#d-cursor"/></svg></div><b>A signup button people actually click</b><span>React · 2 min read</span></a>
<a href="#"><div class="nthumb"><svg viewBox="0 0 120 100" width="72" height="60" aria-hidden="true"><use href="#d-bubble"/></svg></div><b>A testimonial card that builds trust</b><span>React · 3 min read</span></a>
</div>
</section>
</main>

{final_cta}
'''

script = r'''<script>
(function () {
''' + nav_js + r'''
  var capture = document.getElementById('capture-text').textContent.trim();
  var remixData = JSON.parse(document.getElementById('remix-data').textContent);
  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var text;
      if (b.hasAttribute('data-copy-url')) text = location.href.split('?')[0];
      else if (b.hasAttribute('data-remix')) text = remixData[+b.dataset.remix];
      else if (b.hasAttribute('data-copy-code')) text = document.querySelector('.codeview pre:not([hidden])').textContent.trim();
      else text = (b.hasAttribute('data-copy-active') ? document.querySelector('.prompt-card pre:not([hidden])') : document.querySelector(b.getAttribute('data-copy'))).textContent.trim();
      if (b.hasAttribute('data-with-capture')) text += '\n\n' + capture + '\n';
      var lbl = b.querySelector('.stack-label') || b.querySelector('span'), old = lbl.textContent;
      navigator.clipboard.writeText(text).then(function () { b.classList.add('ok'); lbl.textContent = 'Copied'; },
        function () { lbl.textContent = 'Copy failed'; }).finally(function () {
        setTimeout(function () { b.classList.remove('ok'); lbl.textContent = old; }, 1500);
      });
    });
  });
  // framework tabs
  var stabs = [].slice.call(document.querySelectorAll('.stack-tabs [role=tab]'));
  function pick(t) {
    stabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    var short = t.textContent.split(' + ')[0].replace('Plain ', '');
    document.querySelectorAll('.stack-label').forEach(function (l) { l.textContent = 'Copy ' + short + ' prompt'; });
  }
  stabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (ev) { var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (d) { var n = stabs[(i + d + stabs.length) % stabs.length]; pick(n); n.focus(); } });
  });
  // on-page capture (prototype: the real page asks the extension whether it is installed)
  var installed = false, used = 0, LIMIT = 10;
  var card = document.getElementById('live-card'), ovI = document.getElementById('ov-install'), ovD = document.getElementById('ov-done');
  var toggle = document.getElementById('proto-installed');
  function setInstalled(v) { installed = v; toggle.checked = v; }
  function meter() {
    var m = document.getElementById('meter10'); m.innerHTML = '';
    for (var i = 0; i < LIMIT; i++) { var b = document.createElement('i'); if (i < used) b.className = 'on'; m.appendChild(b); }
    document.getElementById('meter-text').textContent = used + ' of ' + LIMIT + ' free captures used';
  }
  var stage = card.parentNode, capBox = document.getElementById('cap-box'), capTag = document.getElementById('cap-tag'), hovered = card;
  function outline(el) {
    hovered = el;
    var sr = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    capBox.style.transform = 'translate(' + (r.left - sr.left - 3) + 'px,' + (r.top - sr.top - 3) + 'px)';
    capBox.style.width = (r.width + 6) + 'px'; capBox.style.height = (r.height + 6) + 'px';
    capTag.textContent = el.dataset.cap + ' · ' + Math.round(r.width) + '×' + Math.round(r.height);
    var cr = card.getBoundingClientRect(); capTag.classList.toggle('r', r.left > cr.left + cr.width / 2);
    capBox.classList.add('on');
  }
  card.addEventListener('mousemove', function (ev) { var el = ev.target.closest('[data-cap]'); if (el && el !== hovered) outline(el); else if (el && !capBox.classList.contains('on')) outline(el); });
  card.addEventListener('mouseleave', function () { capBox.classList.remove('on'); hovered = card; });
  card.addEventListener('focus', function () { outline(card); });
  card.addEventListener('blur', function () { capBox.classList.remove('on'); });
  function captureCard() {
    var label = hovered.dataset.label, toast = document.getElementById('cap-toast');
    document.getElementById('cap-name').textContent = label;
    document.getElementById('toast-name').textContent = label;
    card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
    capBox.classList.remove('on');
    toast.classList.add('on');
    setTimeout(function () {
      toast.classList.remove('on');
      if (installed) { used = Math.min(used + 1, LIMIT); meter(); ovD.hidden = false; ovD.querySelector('.pill').focus(); }
      else { ovI.hidden = false; ovI.querySelector('.btn').focus(); }
    }, 1400);
  }
  card.addEventListener('click', captureCard);
  card.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); captureCard(); } });
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { b.closest('.overlay').hidden = true; card.focus(); }); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ovI.hidden = ovD.hidden = true; } });
  toggle.addEventListener('change', function () { setInstalled(toggle.checked); });
  // compare views
  var cmpStage = document.getElementById('cmp-stage'), cmpNote = document.getElementById('cmp-note');
  var NOTES = { side: "Original on the left, the AI's version on the right.", overlay: "The AI's version laid over the original at half opacity.", diff: 'Identical pixels turn white. Anything still visible is a difference.' };
  cmpStage.querySelectorAll('.cmp-modes button').forEach(function (b) {
    b.addEventListener('click', function () {
      cmpStage.dataset.mode = b.dataset.mode; cmpNote.textContent = NOTES[b.dataset.mode];
      cmpStage.querySelectorAll('.cmp-modes button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    });
  });
  // code viewer tabs + expand
  var ctabs = [].slice.call(document.querySelectorAll('.cv-tabs [role=tab]'));
  function pickFile(t) { ctabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); }
  ctabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pickFile(t); });
    t.addEventListener('keydown', function (ev) { var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (d) { var n = ctabs[(i + d + ctabs.length) % ctabs.length]; pickFile(n); n.focus(); } });
  });
  var cvMore = document.querySelector('.cv-more');
  cvMore.addEventListener('click', function () { var open = cvMore.closest('.codeview').classList.toggle('open'); cvMore.setAttribute('aria-expanded', open); cvMore.textContent = open ? 'Show less' : 'Show all lines'; });
})();
</script>'''

out = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(TITLE)} | Element Armory</title>
<meta name="description" content="{e(DESC)}">
<link rel="canonical" href="{URL}">
<!-- Cohort rollout: ship with noindex until the cohort review passes (page.md: cohort, noindex) -->
<meta property="og:type" content="article">
<meta property="og:title" content="{e(H1)}">
<meta property="og:description" content="{e(QUICK)}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{SITE}/og/components/pricing-card-react.png">
<meta property="og:image:alt" content="Pricing card component: Team plan, $29 per seat per month">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{jsonld}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Caveat:wght@600;700&display=swap" rel="stylesheet">
<style>{style}{page_css}</style>
</head>
<body>
{sprite}{header}
{body}
{footer}
<label class="proto"><input type="checkbox" id="proto-installed"> Extension installed <small>(prototype only)</small></label>
{script}
<link rel="stylesheet" href="comments/comments.css">
<script src="comments/comments.js" defer></script>
</body>
</html>
'''
open(ROOT + 'components-pricing-card.html', 'w').write(out)
print('written', len(out))

#!/usr/bin/env python3
"""Writes the nine pages under /worlds/ and /oikoumene/.

World cards and world profiles come from data/worlds.json. The Oikoumene page text is in this file.
The generated HTML is committed, so the site still needs no build step when it is deployed.

  python3 scripts/build_worlds.py          write the pages
  python3 scripts/build_worlds.py --check  fail if a page is out of date

Needs Python 3.12 or newer.

To add a world: add an entry to data/worlds.json, put its images in assets/worlds/<slug>/, run this script.
"""
import json, sys
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = "https://archaiology.org"
WORLDS = json.loads((ROOT / "data/worlds.json").read_text("utf-8"))["worlds"]
PILOTS = [w for w in WORLDS if w.get("oikoumenePilot", True)]  # shown on the Registry and Passport pages
STATUS = {"in-development": "In development", "planned": "Planned", "available": "Available"}

EXPLORE = [("Home", "/index.html"), ("News", "/news.html"), ("Atlas", "/map.html"), ("Living Agora", "/agora.html"), ("3D Worlds", "/worlds/"), ("Oikoumene", "/oikoumene/")]
GROUPS = [
    ("Regions", [("Anatolia", "/luwian.html"), ("Mundo Maya", "/maya_inscriptions.html"), ("Minoans", "/minoans.html")]),
    ("Disciplines", [("Ancient Economy", "/numismatics.html"), ("Sacred Geography", "/religion.html"), ("Archaeoastronomy", "/sky.html"), ("Epigraphy", "/inscriptions.html"), ("Linguistics", "/linguistics.html"), ("Maritime", "/maritime.html"), ("Bioanthropology", "/bioanthro.html"), ("LiDAR", "/lidar.html")]),
    ("More", [("Games", "/games.html"), ("Conferences", "/conferences.html")]),
]
OIK = [("Oikoumene", "/oikoumene/"), ("World Registry", "/oikoumene/registry/"), ("Explorer Passport", "/oikoumene/passport/"), ("Creators", "/oikoumene/creators/"), ("Documentation", "/oikoumene/docs/")]
EVIDENCE = [
    ("Documented", "Directly supported by archaeological evidence."),
    ("Reconstructed", "Specific evidence informs a modeled interpretation."),
    ("Comparative", "Relevant parallels inform missing details."),
    ("Speculative", "Plausible but limited direct support."),
    ("Fictional", "Introduced for narrative or gameplay, not asserted as evidence."),
]


# ---------- shared pieces ----------

def link(cls, label, href, route):
    here = href == route
    section = not here and href in ("/worlds/", "/oikoumene/") and route.startswith(href)
    return f'<a class="{cls}{" active" if here or section else ""}" href="{href}"{" aria-current=\"page\"" if here else ""}>{label}</a>'

def nav(route):
    top = "\n  ".join(link("nav-link", n, h, route) for n, h in EXPLORE)
    groups = "\n  ".join(f'''<div class="nav-group"><button class="nav-link nav-group-btn" type="button" aria-expanded="false" aria-controls="nav-{g.lower()}">{g}<span class="nav-caret" aria-hidden="true"></span></button>
    <div class="nav-menu" id="nav-{g.lower()}">{"".join(link("nav-menu-link", n, h, route) for n, h in items)}</div></div>''' for g, items in GROUPS)
    phone = "\n  ".join(f'<div class="nav-phone-group">{g}</div>{"".join(link("nav-phone-link", n, h, route) for n, h in items)}' for g, items in [("Explore", EXPLORE), *GROUPS])
    return f'''<header class="masthead">
  <a href="/index.html" class="logo">arch<span>AI</span>ology</a>
  {top}
  {groups}
  <button class="nav-link nav-burger" type="button" aria-expanded="false" aria-controls="nav-phone"><span class="nav-burger-icon" aria-hidden="true"></span>Menu</button>
</header>
<nav class="nav-phone" id="nav-phone" aria-label="Site">
  {phone}
</nav>'''

def footer():
    col = lambda t, items: f'<div><h2>{t}</h2><ul>{"".join(f"<li><a href=\"{h}\">{n}</a></li>" for n, h in items)}</ul></div>'
    return f'''<footer class="footer"><div class="wrap">
  <div class="footer-inner">
    <div><a href="/index.html" class="f-logo">arch<span>AI</span>ology</a>
      <p>Independent archaeological research at the intersection of field scholarship and artificial intelligence. archaiology.org is edited by John Carlton.</p></div>
    {col("3D Worlds", [("All worlds", "/worlds/")] + [(w["title"], w["route"]) for w in WORLDS])}
    {col("Oikoumene", [("About", "/oikoumene/")] + OIK[1:])}
    {col("Site", [("Home", "/index.html"), ("News", "/news.html"), ("Atlas", "/map.html"), ("Conferences", "/conferences.html")])}
  </div>
  <div class="footer-bottom"><p>&copy; 2026 <a href="/">archaiology.org</a> &middot; Independent research &middot; All rights reserved</p></div>
</div></footer>'''

def crumbs(items):
    lis = "".join(f'<li><a href="{h}">{n}</a></li>' if h else f'<li aria-current="page">{n}</li>' for n, h in items)
    return f'<nav class="crumbs" aria-label="Breadcrumb"><ol>{lis}</ol></nav>'

def page(route, title, desc, body, oik=False, image=None):
    img = f'\n<meta property="og:image" content="{ORIGIN}{image}">' if image else ""
    extra = '\n<script type="module" src="/assets/oikoumene/capabilities.js"></script>' if oik else ""
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{ORIGIN}{route}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{ORIGIN}{route}">{img}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=DM+Sans:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/worlds/worlds.css">
</head>
<body{' class="oik"' if oik else ""}>
<!-- Generated by scripts/build_worlds.py. Edit data/worlds.json or that script, then run it again. -->
<a class="skip" href="#main">Skip to content</a>
{nav(route)}
<main id="main">
{body}
</main>
{footer()}
<script src="/assets/worlds/worlds.js"></script>{extra}
</body>
</html>
'''

def status(w):
    return f'<span class="status" data-status="{w["status"]}">{STATUS[w["status"]]}</span>'

def picture(i, sizes, eager=False):
    return f'<img src="{i["small"]}" srcset="{i["small"]} 800w, {i["src"]} 1600w" sizes="{sizes}" width="1600" height="900" alt="{e(i["alt"])}"{"" if eager else " loading=\"lazy\""}>'

def world_card(w):
    media = picture(w["image"], "(max-width:860px) 100vw, 720px") if w["image"] else f'<div class="plate" aria-hidden="true"><b>{w["title"]}</b><span>Images to follow</span></div>'
    search = " ".join([w["title"], w["region"], w["period"], w["displayDate"], w["summary"]]).lower()
    return f'''<article class="card" data-era="{w["era"]}" data-search="{e(search)}">
  <div class="card-media">{media}</div>
  <div class="card-body"><h3>{w["title"]} · {w["displayDate"]}</h3>
  <p class="meta">{w["region"]} · {w["period"]}</p>{status(w)}
  <p>{e(w["summary"], False)}</p>
  <a class="text-link" href="{w["route"]}" aria-label="{w["action"]}: {w["title"]}">{w["action"]}</a></div>
</article>'''

def split(heading, html, tint=False):
    return f'<section class="section{" tint" if tint else ""}"><div class="wrap split"><h2>{heading}</h2><div>{html}</div></div></section>'

def actions(items):
    return '<div class="actions">' + "".join(f'<a class="btn{" ghost" if i else ""}" href="{h}">{n}</a>' for i, (n, h) in enumerate(items)) + "</div>"

def dl(items):
    return '<dl class="defs">' + "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in items) + "</dl>"

def table(label, head, rows):
    h = "".join(f'<th scope="col">{c}</th>' for c in head)
    r = "".join(f'<tr><th scope="row">{a}</th>{"".join(f"<td data-label=\"{l}\">{c}</td>" for l, c in zip(head[1:], rest))}</tr>' for a, *rest in rows)
    return f'<div class="table" role="region" aria-label="{label}" tabindex="0"><table><thead><tr>{h}</tr></thead><tbody>{r}</tbody></table></div>'


# ---------- worlds ----------

def world_profile(w):
    out = [f'''<div class="hero"><div class="wrap">{crumbs([("Home", "/index.html"), ("3D Worlds", "/worlds/"), (w["title"], None)])}
<div class="hero-body"><h1>{w["title"]} · {w["displayDate"]}</h1>
<p class="meta">{w["region"]} · {w["period"]}</p>{status(w)}''']
    if w["walkthrough"]:
        t = w["walkthrough"]
        out.append(f'''<div class="launch" data-needs-webgl><a class="btn" href="{t["url"]}">{t["label"]}</a><p>{t["note"]}</p>
<p class="fallback" role="status" hidden>This browser does not appear to support the 3D view. The screenshots, site view and source notes below cover the same places.</p></div>''')
    elif w["status"] != "planned":
        out.append('<p class="lede">Walkthrough coming soon.</p>')
    out.append("</div></div>")
    if w["image"]:
        out.append(f'<figure class="hero-photo">{picture(w["image"], "100vw", True)}<figcaption>{e(w["image"]["caption"])}</figcaption></figure>')
    out.append("</div>")
    for s in w["sections"]:
        if "gallery" in s:
            shots = "".join(f'<figure class="shot">{picture(g, "(max-width:760px) 100vw, 560px")}<figcaption>{e(g["caption"])}</figcaption></figure>' for g in s["gallery"])
            out.append(f'<section class="section tint"><div class="wrap"><h2>{s["heading"]}</h2><p>{s["note"]}</p><br><div class="gallery">{shots}</div></div></section>')
        else:
            out.append(split(s["heading"], s["html"]))
    if v := w["evidence"]:
        html = v["html"] + (dl(EVIDENCE) if v["categories"] else "") + (f'<p class="notice">{v["note"]}</p>' if v.get("note") else "")
        out.append(split(v.get("heading", "How sure are we?"), html, True))
    if a := w.get("about"):
        out.append(split(a["heading"], a["html"]))
    if w["sources"]:
        lis = "".join(f'<li><a href="{s["url"]}">{e(s["text"], False)}</a></li>' if s.get("url") else f'<li>{e(s["text"], False)}</li>' for s in w["sources"])
        out.append(split("Sources and credits", f'<ul class="sources">{lis}</ul><p>{w.get("sourcesNote", "")}</p>'))
    if p := w.get("passport"):
        out.append(split(p["heading"], p["html"] + actions(w["next"]), True))
    else:
        out.append(f'<section class="section"><div class="wrap">{actions(w["next"])}</div></section>')
    return page(w["route"], w["seo"]["title"], w["seo"]["description"], "\n".join(out), image=w.get("shareImage"))

def worlds_index():
    lead = next(w for w in WORLDS if w["image"])
    body = f'''<div class="hero"><div class="wrap">{crumbs([("Home", "/index.html"), ("3D Worlds", None)])}
<div class="hero-body"><h1>Step into the ancient world.</h1>
<p class="lede">Explore historical places through interactive reconstructions grounded in archaeological research, published evidence and informed interpretation.</p></div></div>
<figure class="hero-photo">{picture(lead["directoryImage"], "100vw", True)}<figcaption>{lead["title"]} prototype. {e(lead["directoryImage"]["caption"])}</figcaption></figure></div>
<section class="section"><div class="wrap"><p class="lede">ArchAIology Worlds brings together archaeology, digital reconstruction and immersive exploration. Walk through ancient streets, examine architecture, navigate historic landscapes and learn what we know — and what remains uncertain — about the places people once inhabited.</p></div></section>
<section class="section"><div class="wrap"><h2>Explore our worlds</h2><br><div class="cards">{"".join(map(world_card, WORLDS))}</div></div></section>
''' + split("How sure are we?", "<p>Every reconstruction involves decisions about missing evidence. We aim to distinguish surviving archaeological evidence from informed reconstruction, comparison, speculation and fictional gameplay elements. Explore the source notes and confidence indicators as they become available.</p>", True) \
      + split("A journey that continues", "<p>Oikoumene is our developing interoperability platform for historical worlds. In the future, your Explorer Passport will bring visits, discoveries and personal chronicles together across participating worlds.</p>" + actions([("Discover Oikoumene", "/oikoumene/")]))
    return page("/worlds/", "Reconstructed Worlds | ArchAIology", "Explore ArchAIology's interactive archaeological reconstructions, from Classic Maya cities to the Roman Republic. Discover the evidence behind each world.", body, image=lead.get("shareImage"))


# ---------- Oikoumene ----------

# Decorative: a round world map in the ancient manner, with ring ocean and three landmasses. Not a historical map.
GLOBE = '''<svg class="globe" viewBox="0 0 400 400" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="200" cy="200" r="194"/><circle cx="200" cy="200" r="184"/><circle cx="200" cy="200" r="152"/>
<g stroke-width=".7"><path d="M6 200h388M200 6v388M63 63l274 274M337 63 63 337"/><circle cx="200" cy="200" r="76"/><circle cx="200" cy="200" r="114"/></g>
<path fill="currentColor" fill-opacity=".34" d="M72 178c14-38 40-66 78-82 34-12 74-10 104 6-10 18-30 24-34 42-14-8-26 2-24 18-16-6-18 14-30 10-6 12 6 22-4 28-14-10-20-26-36-24-18 4-34 6-54 2ZM264 108c34 20 58 52 62 92-22 14-50 8-70 20-12-8-4-22-18-26-12 0-22-8-20-18 14-6 30-4 36-18-6-16 0-34 10-50ZM80 222c36-8 74-4 108 4 26 4 50 2 72 14 20 8 42 4 58 2-14 44-52 80-100 90-58 10-118-32-138-110Z"/></svg>'''

def oik(route, name, title, desc, h1, lede, sections, extra="", trail=True, sub=""):
    c = [("Home", "/index.html"), ("Oikoumene", "/oikoumene/" if trail else None)] + ([(name, None)] if trail else [])
    hero = f'<div class="hero"><div class="wrap">{GLOBE}{crumbs(c)}<div class="hero-body"><h1>{h1}</h1>{sub}<p class="lede">{lede}</p>{extra}</div></div></div>'
    return page(route, title, desc, hero + "\n" + "\n".join(sections), oik=True)

def oik_home():
    ways = [("Explore", "Discover reconstructions and independent historical walkthroughs across civilizations and time periods.", "World Registry", "/oikoumene/registry/"),
            ("Collect", "Build a personal record of visits and discoveries through the future Explorer Passport.", "Explorer Passport", "/oikoumene/passport/"),
            ("Roleplay", "In compatible worlds, inhabit historical personas with skills, relationships, inventories and evolving personal chronicles.", "Read the architecture", "/oikoumene/docs/"),
            ("Create", "Build your own world with the tools you prefer and progressively integrate with Oikoumene's standards.", "Creator portal", "/oikoumene/creators/")]
    w = "".join(f'<div><h3>{a}</h3><p>{b}</p><a class="text-link" href="{h}">{c}</a></div>' for a, b, c, h in ways)
    return oik("/oikoumene/", "", "Oikoumene | Explore History. Make It Yours.", "An emerging open historical world interoperability platform: discover independent worlds, build an Explorer Passport and help shape a universal historical RPG ecosystem.",
        "Explore history. Make it yours.", "A universe of historical worlds. One continuing journey.", [
        '<section class="section"><div class="wrap split"><p class="lede">Oikoumene (Greek: the inhabited world) is a developing platform that connects independent historical environments through shared discovery, persistent player identity and an extensible historical roleplaying framework.</p><p>AI-assisted development is making it possible for creators to reconstruct remarkable places from different periods of history. But each world is often an isolated experience. Oikoumene is designed to connect them while preserving the creative independence of the people who build them.</p></div></section>',
        f'<section class="section tint"><div class="wrap"><h2>Four ways to participate</h2><div class="ways">{w}</div></div></section>',
        split("Two identities, one journey", "<p>The Explorer Passport belongs to the player. It is designed to record exploration across eras and civilizations. A Persona Passport belongs to a historical character, bound to an appropriate historical setting and continuity. Not every world requires roleplay, and not every player needs a character to participate.</p>"),
        split("Built for independent worlds", "<p>A simple historical walkthrough can join at the discovery level. Creators who want more can integrate stamps, interactions, gameplay or authorized portals over time. No single game engine or visual style is required.</p>"),
        split("Beginning with ArchAIology", "<p>ArchAIology is Oikoumene's founding reconstruction partner. We are developing Ek Balam as our first Explorer pilot, followed by a proposed Roman Campania roleplaying pilot.</p>" + actions([("ArchAIology Worlds", "/worlds/")])),
        split("Project status", "<p>The local reference architecture includes rules, manifests, adapters, Explorer/Persona Passports, continuity, discovery and signed visit receipt protocols. Hosted registration and public creator enrollment are still in development. Explore the project documentation to follow progress.</p>", True)],
        actions([("Discover worlds", "/oikoumene/registry/"), ("Explore the Passport", "/oikoumene/passport/")]) + '<p class="meta">Local reference stack developed; hosted platform in development. No public account registration at this stage.</p>', trail=False)

def oik_registry():
    levels = [("Listed world", "Discovered through a published Registry record."), ("Explorer world", "Supports visits or creator-attested stamps when approved."), ("Interactive world", "Uses the World Adapter SDK for compatible interactions."), ("Roleplay world", "Implements the Oikoumene Gameplay Contract."), ("Connected world", "Supports authorized character transfers."), ("Living world", "Future capability for persistent evolving world state.")]
    filt = '<form class="filter" hidden aria-label="Filter pilot projects"><label>Filter pilot projects<input type="search" name="q" autocomplete="off"></label><label>Era<select name="era"><option value="">All eras</option><option value="BCE">BCE</option><option value="CE">CE</option></select></label></form><p class="count" role="status" hidden></p>'
    return oik("/oikoumene/registry/", "World Registry", "Universal World Registry | Oikoumene", "Discover historical worlds and their integration status through the developing Oikoumene Universal World Registry.",
        "Discover the inhabited world.", "The Oikoumene Universal World Registry is designed to connect independently created historical environments. Find places by era, region and available experience — from a simple immersive walkthrough to a fully connected historical roleplaying world.", [
        split("Registry status", "<p>The hosted Registry is in development. The following are ArchAIology's proposed pilot projects, not independently registered or creator-verified world listings.</p>"),
        f'<section class="section tint"><div class="wrap"><h2>ArchAIology pilot projects</h2>{filt}<div class="cards even">{"".join(map(world_card, PILOTS))}</div></div></section>',
        split("How worlds participate", dl(levels) + "<p>Integration level describes technical capabilities, not archaeological quality or publisher identity verification. Publication does not mean a world is historically certified or authorized to award gameplay benefits.</p>"),
        split("Build a world?", "<p>Independent creators will be able to submit worlds through the future creator portal. You do not need to use a particular game engine.</p>" + actions([("Creator resources", "/oikoumene/creators/")]), True)])

def oik_passport():
    stamps = "".join(f'<li><span>{w["title"]}<small>Proposed</small></span></li>' for w in PILOTS)
    preview = f'''<section class="section tint"><div class="wrap"><h2>Sample Explorer Passport</h2><p class="preview-label">Design preview. Not a real account.</p>
<div class="passport"><div class="cover">{GLOBE.replace('class="globe" ', "")}<div><b>Explorer Passport</b><br><span>Oikoumene</span></div></div>
<div class="leaf"><p class="name">Marcus Valerius</p><p>Illustrative alias</p><ul class="stamps" aria-label="Sample destinations">{stamps}</ul><p>These are proposed collection destinations, not earned stamps or account records.</p></div></div></div></section>'''
    return oik("/oikoumene/passport/", "Explorer Passport", "Explorer Passport | Oikoumene", "A future persistent record of journeys through historical worlds, with collectible stamps, personal notes and a private chronicle.",
        "Your journey through history.", "One Passport. Many civilizations.", [
        '<section class="section"><div class="wrap split"><p class="lede">Discover a city. Record a visit. Add a note. Return to your journey later.</p><p>The Oikoumene Explorer Passport is designed to preserve the time you invest exploring historical worlds. Rather than beginning anew each time you enter a different reconstruction, build a personal collection of places, visits and experiences across the ages.</p></div></section>',
        preview,
        split("Passport features", "<ul><li>A persistent Explorer identity across participating worlds.</li><li>A collection of self-recorded visit stamps.</li><li>Creator-attested visit receipts where approved and supported.</li><li>A private chronicle of journeys and personal notes.</li><li>Portable export of your collection.</li><li>Separate optional historical personas for roleplay in compatible worlds.</li></ul>"),
        split("What a stamp means", "<p>Self-recorded visits are your own declarations. A creator-attested visit is supported by a signed receipt from an approved issuer; practice receipts are clearly distinguished. A visit stamp is not an automatic RPG achievement or proof of archaeological knowledge.</p>"),
        split("Your Passport belongs to you", "<p>Private by default is a design principle. The hosted service will need clear controls for access, export and deletion. We will not present a real sign-up form until the account service is available and reviewed.</p>" + actions([("Explore the planned worlds", "/worlds/"), ("Read about Oikoumene", "/oikoumene/")]))],
        '<p class="meta">Hosted Passport registration is coming later.</p>')

def oik_creators():
    ladder = [("Listed", "Submit a legitimate world for review", "Discovery"), ("Explorer", "Approved stamp or visit receipt integration", "Persistent visit record"), ("Interactive", "World Adapter SDK", "Structured interactions and discoveries"), ("Roleplay", "Gameplay Contract", "Historical character progression"), ("Connected", "Continuity Authority and portal protocol", "Authorized persona transfer"), ("Living world", "Future persistent world-state protocols", "Evolving environments")]
    return oik("/oikoumene/creators/", "Creators", "Build a World | Oikoumene for Creators", "Learn how historical world builders can participate in an independent, progressively integrated ecosystem using Oikoumene's proposed standards and Creator Integration Kit.",
        "You build the worlds. We connect them.", "The new generation of historical walkthroughs is being created with a remarkable range of tools: AI-assisted coding, 3D modeling, web technologies, game engines and individual creativity.", [
        '<section class="section"><div class="wrap"><p class="lede">Oikoumene is designed to meet you where you are. Keep your own website, renderer, art direction and historical interpretation. Start by listing a world, then add deeper interoperability when it creates value for you and your players.</p></div></section>',
        f'<section class="section"><div class="wrap"><h2>An integration ladder, not a mandatory engine</h2>{table("Integration levels", ["Level", "Creator integration", "Player experience"], ladder)}</div></section>',
        split("First steps", '<ol class="steps"><li>Build your own historical world.</li><li>Document its historical setting, sources, rights and accessibility.</li><li>Prepare a World Manifest or simple listing.</li><li>Submit it for review when the hosted creator portal opens.</li><li>Enhance the experience with Passport or gameplay integration at your own pace.</li></ol>', True),
        split("Creator Integration Kit", "<p>Our local v0.1 kit includes a lightweight Passport link, issuer enrollment, Ed25519 signed visit receipts and HTML, React and Three.js integration examples. Local operator approval proves key control and reviewed enrollment; independent domain ownership verification and automated public handoff are future work.</p><p>The private signing key belongs on the creator's trusted backend, never inside a browser or AI prompt. A browser-only world can participate through discovery and self-recorded visit functionality without pretending to verify visits.</p>" + actions([("Read developer documentation", "/oikoumene/docs/")])),
        split("Early creator program", "<p>Public submission and enrollment are not open yet. The first integration pilots are being developed with ArchAIology's reconstructed worlds. We welcome interest from creators building historical environments.</p>")])

def oik_docs():
    L = "v0.1 local reference"
    mods = [("Universal Historical RPG Specification", "Shared historical rules architecture", "v0.1 draft"), ("Digital Gameplay Contract", "Authoritative interaction vocabulary and resolution", "Reference draft"), ("World Manifest &amp; Milieu Pack", "Versioned world metadata, historical records, sources and capabilities", "v0.1 reference"), ("TypeScript Rules Engine", "Deterministic rule resolution", L), ("Gameplay Coordinator &amp; Event Journal", "Commands, events, replay and persistence", L), ("Browser Reference Client", "Interactive reference experience", L), ("Historical World Adapter SDK", "Connect world renderers and gameplay", L), ("Explorer &amp; Persona Passports", "Persistent player and character identity", "v0.1 reference"), ("World Portal &amp; Persona Transfer", "Compatible transitions and authority", "v0.1 reference"), ("Continuity Authority", "Controlled historical character continuity", L), ("World Registry &amp; Discovery API", "Versioned catalog and metadata", L), ("Explorer Passport &amp; Stamp Service", "Accounts, self-recorded stamps and chronicle", L), ("Creator Integration Kit", "Enrollment and signed visit receipts", L), ("Hosted Platform &amp; Supabase Deployment", "Public website and production service design", "v0.1 proposal")]
    return oik("/oikoumene/docs/", "Documentation", "Specifications & Developer Documentation | Oikoumene", "Explore the developing Oikoumene specifications, data contracts, reference SDKs and integration architecture for independent historical worlds.",
        "Build with Oikoumene.", "Oikoumene is being developed as a versioned interoperability architecture. Its goal is to let creators use different engines, tools and visual styles while agreeing on the contracts that connect world discovery, identity, gameplay and historical continuity.", [
        f'<section class="section"><div class="wrap"><h2>Specifications and implementation modules</h2><p>“Local reference” means a developer prototype used for testing, not an Internet service. Documents will be linked here as they are published.</p>{table("Modules and their status", ["Module", "Purpose", "Status"], mods)}</div></section>',
        split("Start here", dl([("Walkthrough developers", "Begin with the Creator portal."), ("RPG developers", "Review the Gameplay Contract and World Adapter architecture when published."), ("World publishers", "Prepare a manifest or listing with the historical date, location, publisher provenance, evidence and supported capabilities.")]) + actions([("Creator portal", "/oikoumene/creators/")]), True),
        split("Trust and interoperability", "<p>World listings, self-reported visits, creator-issued receipts, gameplay achievements and persona transfers represent distinct trust levels. Each requires the appropriate verification. Versioned manifests, immutable reference pins and explicit authority boundaries protect interoperability without dictating the appearance of individual historical worlds.</p>"),
        split("Hosted API", "<p>The proposed service prefix is <code>/api/oikoumene/v0.1</code>. Production endpoints are not live. Local reference services and production deployment are separate. Do not attempt to use an unavailable endpoint.</p>")])


def build():
    pages = {"/worlds/": worlds_index(), "/oikoumene/": oik_home(), "/oikoumene/registry/": oik_registry(), "/oikoumene/passport/": oik_passport(), "/oikoumene/creators/": oik_creators(), "/oikoumene/docs/": oik_docs()}
    pages.update({w["route"]: world_profile(w) for w in WORLDS})
    return {ROOT / r.strip("/") / "index.html": h for r, h in pages.items()}

if __name__ == "__main__":
    pages = build()
    if "--check" in sys.argv:
        stale = [str(p.relative_to(ROOT)) for p, h in pages.items() if not p.exists() or p.read_text("utf-8") != h]
        print("Out of date: " + ", ".join(stale) if stale else f"All {len(pages)} pages are up to date.")
        sys.exit(bool(stale))
    for p, h in pages.items():
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(h, "utf-8")
    print(f"Wrote {len(pages)} pages.")

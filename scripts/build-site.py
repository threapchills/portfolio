"""Build the portfolio: index.html (with its four magazines) and the reading pages in writing/.

Sources: templates/home.html, templates/loader.js (inlined as the loading
screen), content/creative-tech.json, design.json, film.json,
content/writing/index.json and the .txt files beside it (blank line between paragraphs, '## ' for a subheading, '- ' for a
list item, [[double brackets]] around a sentence to highlight).

Run from anywhere:  python3 scripts/build-site.py
"""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "content" / "writing"
V = "20270104c"          # bump when anything in css/ or js/ changes

data = json.loads((SRC / "index.json").read_text(encoding="utf-8"))
GROUPS, PIECES, LOGOS = data["groups"], data["pieces"], data["logos"]
esc = html.escape


def inline(text):
    text = esc(text, quote=False)
    return re.sub(r"\[\[(.+?)\]\]", r'<mark class="hl">\1</mark>', text)


def to_html(text, indent="        "):
    out, items = [], []
    def flush():
        if items:
            out.append(indent + "<ul>\n" + "\n".join(f"{indent}  <li>{inline(i)}</li>" for i in items) + f"\n{indent}</ul>")
            items.clear()
    for block in re.split(r"\n\s*\n", text.strip()):
        lines = block.strip().split("\n")
        if all(l.startswith("- ") for l in lines):
            items.extend(l[2:] for l in lines)
            continue
        flush()
        block = " ".join(lines)
        if block.startswith("## "):
            out.append(f"{indent}<h2>{inline(block[3:])}</h2>")
        else:
            out.append(f"{indent}<p>{inline(block)}</p>")
    flush()
    return "\n".join(out)


def client_cell(p, prefix=""):
    logo = p.get("logo")
    if logo:
        l = LOGOS[logo]
        return f'<img src="{prefix}images/clients/{logo}.webp" alt="{esc(l["alt"])}" width="{l["w"]}" height="{l["h"]}">'
    return esc(p["client"])


for p in PIECES:
    if p.get("file"):
        p["text"] = (SRC / p["file"]).read_text(encoding="utf-8")
    p["page"] = bool(p.get("file"))

# ---------------------------------------------------------------- the home page
MAG = ROOT / "images" / "mag"


def size(path):
    """A webp's width and height, straight from its header, so this script needs nothing installed."""
    b = path.read_bytes()[:32]
    kind, n = b[12:16], lambda i, j: int.from_bytes(b[i:j], "little")
    if kind == b"VP8X":
        return n(24, 27) + 1, n(27, 30) + 1
    if kind == b"VP8L":
        return (n(21, 25) & 0x3FFF) + 1, ((n(21, 25) >> 14) & 0x3FFF) + 1
    return n(26, 28) & 0x3FFF, n(28, 30) & 0x3FFF


def img(name, alt="", phone=None, cls=""):
    """A picture from images/mag/, with its smaller sister for narrow screens where there is one."""
    w, h = size(MAG / f"{name}.webp")
    phone = phone or f"{name}-m"
    tag = f'<img{f' class="{cls}"' if cls else ""} src="images/mag/{name}.webp" alt="{esc(alt)}" width="{w}" height="{h}">'
    # phones get the small copy; fine or very wide screens get the large one (-l), so nothing is stretched past its own size
    more = f'<source media="(max-width: 899px)" srcset="images/mag/{phone}.webp">' if (MAG / f"{phone}.webp").exists() else ""
    if (MAG / f"{name}-l.webp").exists():
        more += f'<source media="(min-resolution: 1.2dppx), (min-width: 1900px)" srcset="images/mag/{name}-l.webp">'
    return f"<picture>{more}{tag}</picture>" if more else tag


def away(href):
    return ' target="_blank" rel="noopener"' if href.startswith("http") else ""


def sp(kind, inner, style="", ident="", group="", more=""):
    return (f'        <article class="sp sp-{kind}"' + (f' id="{ident}"' if ident else "") + (f' data-name="{esc(group)}"' if group else "")
            + (f' style="{style}"' if style else "") + more + f'>\n          {inner}\n        </article>')


def label(d):
    return f'<p class="lab"><span>{esc(d["label"])}</span></p>' if d.get("label") else ""


# ---- magazine 1: creative tech ----
def ct_spread(d):
    href, go = d["href"], esc(d["go"])
    style = ";".join(f"--{k}:{d[k]}" for k in ("r", "pos", "mpos") if d.get(k))
    kind = ("wide" if d["layout"] == "wide" else "page") + (" flip" if d.get("flip") else "") + (" is-lettered" if d.get("lettered") else "")
    inner = img(d["ground"], cls="ground") + img(d["thing"], cls="thing") if d["layout"] == "set" else img(d["img"])
    inset = f'<div class="inset is-{d["inset_kind"]}" aria-hidden="true">{img(d["inset"])}</div>' if d.get("inset") else ""
    # a picture that bleeds off three sides of the words' page
    band = f'<div class="band" aria-hidden="true">{img(d["band"])}</div>' if d.get("band") else ""
    return sp(kind, f'''<div class="pic" aria-hidden="true">{inner}</div>
          <div class="tx">{band}{label(d)}{inset}<h3>{esc(d["name"])}</h3><p class="copy">{esc(d["text"], quote=False)}</p>
            <div class="gos"><a class="go" href="{href}"{away(href)} aria-label="{go}: {esc(d["name"])}">{go}</a></div></div>''', style, group=d["name"])


CT = json.loads((ROOT / "content" / "creative-tech.json").read_text(encoding="utf-8"))["pages"]

# ---- magazine 2: graphic design ----
DESIGN = json.loads((ROOT / "content" / "design.json").read_text(encoding="utf-8"))
BOARDS = DESIGN["boards"]


def board(key, show="d", cls="", phone=None):
    b = BOARDS[key]
    return (f'<a class="pic{" " + cls if cls else ""}" href="{b["full"]}" data-box="img" aria-label="View: {esc(b["name"])}">'
            + img(f"{show}-{key}", b["name"], phone or f"d-{key}-m") + "</a>")


def words(d):
    h = f'<h3>{esc(d["name"], quote=False)}</h3>' if d.get("name") else ""
    p = f'<p class="copy">{esc(d["text"], quote=False)}</p>' if d.get("text") else ""
    rels = d.get("related") or []
    r = "".join(f'<a class="rel" href="{x["href"]}"{away(x["href"])} aria-label="{esc(x["label"])}: {esc(d["name"])}">{esc(x["label"])}</a>' for x in (rels if isinstance(rels, list) else [rels]))
    return label(d) + h + p + r


def design_spread(d):
    k, bs, dark = d["kind"], d["boards"], " is-dark" if d.get("dark") else ""
    more = dict(ident=d.get("id", ""), group=d.get("group", ""))
    if k == "cover":
        return sp("cover is-light at-top", board(bs[0], "x") + f'<div class="cv"><h2 class="title" id="design-title">{esc(d["title"])}</h2></div>', "--pos:100% 50%")
    if k == "board":
        tx = f'<div class="tx">{words(d)}</div>' if words(d) else ""
        return sp("board" + dark, board(bs[0], "x", phone=f"v-{bs[0]}") + tx, f'--r:{d["r"]};--g:{d["ground"]}', more=f' data-r="{d["r"]}"', **more)
    if k == "client":
        mark = f'<div class="inset is-mark" aria-hidden="true">{img(d["mark"])}</div>'
        go = f'<div class="gos"><a class="go" href="{d["href"]}"{away(d["href"])} aria-label="{esc(d["go"])}: {esc(d["name"])}">{esc(d["go"])}</a></div>' if d.get("href") else ""
        return sp("client" + (" flip" if d.get("flip") else ""), f'<div class="art">{"".join(board(x) for x in bs)}</div><div class="tx">{label(d)}{mark}<h3>{esc(d["name"])}</h3><p class="copy">{esc(d["text"], quote=False)}</p>{go}</div>', **more)
    if k == "wall":
        # on a phone six wide designs become two pages of three
        n = len(bs) // 2 if d["shape"] > 1 else len(bs)
        halves = "".join(f'<div class="hf">{"".join(board(x) for x in bs[i:i + n])}</div>' for i in range(0, len(bs), n))
        return sp("wall" + (" can-split" if n < len(bs) else " is-tall"), halves + f'<div class="tx">{words(d)}</div>', f'--g:{d["ground"]};--c:{d["across"]};--a:{d["shape"]};--rows:{-(-len(bs) // d["across"])}', **more)
    if k == "facing":
        return sp("facing", f'<div class="hf">{board(bs[0])}<div class="tx">{words(d)}</div></div><div class="hf">{board(bs[1], cls="is-whole")}</div>', **more)
    if k == "range":
        return sp("range can-split", f'<div class="hf">{board(bs[0])}</div><div class="hf">{"".join(board(x) for x in bs[1:])}</div><div class="tx">{words(d)}</div>', f'--g:{d["ground"]}', **more)
    if k == "pair":
        # where a picture has a taller copy for phones (v-), its own sky and ground run on above and below it
        half = lambda key, edge: f'<div class="hf" style="--e:linear-gradient({edge})">{board(key, phone=f"v-{key}" if (MAG / f"v-{key}.webp").exists() else None)}</div>'
        return sp("pair can-split", half(bs[0], d["edges"][0]) + half(bs[1], d["edges"][1]), **more)
    if k == "mono":
        return sp("mono", f'<div class="pic mark" aria-hidden="true">{img("mikey-monogram")}</div><div class="tx">{words(d)}</div>{board(bs[0], cls="book is-whole")}', **more)
    # garment, stones: one board the height of the page, the other whole beside it
    return sp(k + dark, board(bs[0]) + f'<div class="side"><div class="tx">{words(d)}</div>{board(bs[1])}</div>', **more)


# ---- the four eyes: an accordion that picks a magazine ----
# x, y: where the eye sits in its picture. Every eye is hung from that point, so all four share one
# line and the gaze holds still while the panels move. z: how close. o: where it stands in the open panel.
# The detective alone pulls back as he opens (the last value), to show the whole picture, gun and all.
EYES = [("code", "Creative tech", .472, .398, 1.1, 50), ("design", "Design", .586, .486, 1.25, 50),
        ("film", "AI filmmaking", .540, .460, 1.1, 50), ("writing", "Writing", .485, .290, 1.5, "49%;--s:.6934;--t:29.5")]


def eyes():
    return "\n".join(f'        <a class="eye{" is-open" if i == 0 else ""}" href="#{k}" style="--x:{x};--y:{y};--z:{z};--o:{o}%">{img(f"e-{k}")}<span class="eye-name">{n}</span></a>'
                     for i, (k, n, x, y, z, o) in enumerate(EYES))


# ---- magazine 3: film ----
FILM = json.loads((ROOT / "content" / "film.json").read_text(encoding="utf-8"))


def film_spread(d):
    href, go = d["href"], d.get("go", "Open")
    pos = f'--pos:{d["pos"]}' if d.get("pos") else ""
    return sp("film is-dark", f'''<div class="pic" aria-hidden="true">{img(f"f-{d['key']}-b", cls="blur")}{img(f"f-{d['key']}", cls="still")}<video muted loop playsinline preload="auto" data-loop="{d["key"]}"></video></div>
          <div class="tx">{label({"label": d["tag"]})}<h3>{esc(d["name"])}</h3><div class="gos"><a class="go" href="{href}"{away(href)} aria-label="{go}: {esc(d["name"])}">{go}</a></div></div>''', pos, group=d["name"])


film = [sp("cover at-top", f'<div class="pic">{img(FILM["cover"]["still"])}</div><div class="cv"><h2 class="title" id="film-title">AI filmmaking</h2></div>', f'--pos:{FILM["cover"]["pos"]}')]
film += [film_spread(d) for d in FILM["films"]]

# ---- magazine 4: writing ----
def outs(p):
    """Every way into a piece, as buttons."""
    href = p.get("href", "")
    title = esc(p["title"])
    if p["page"]:
        return f'<a class="go" href="writing/{p["slug"]}/" aria-label="Read: {title}">Read</a>'
    if not href:
        return ""
    text = esc(p.get("go") or f'Read on {p["published"].split(",")[0]}')
    out = [f'<a class="go" href="{href}"{away(href)} aria-label="{text}: {title}">{text}</a>']
    if p.get("download"):
        # the Community post is open to all but its PDF is for members, so the site carries its own copy
        pdf = ROOT / p["download"]
        out.append(f'<a class="go alt down" href="{p["download"]}" download="{pdf.name}" aria-label="Download: {title}">Download</a>')
    return "".join(out)


def said(p):
    n = len(p["passage"])
    return f'<div class="say{" is-short" if n < 60 else " is-brief" if n < 190 else ""}">' + "".join(f"<p>{inline(line)}</p>" for line in p["passage"].split("\n")) + "</div>"


def piece_spread(p, flip):
    href = p["href"]
    rel = f'<a class="rel" href="{p["related"]["href"]}">{esc(p["related"]["label"])}</a>' if p.get("related") else ""
    meta = f'<p class="meta">{esc(p["published"])}</p>' if p.get("published") else ""
    return sp("top" + (" flip" if flip else ""), f'''<div class="pic" aria-hidden="true"><img src="{p["cover"]}" alt="" width="1200" height="675"></div>
          {said(p)}
          <div class="tx"><p class="lab"><span>{esc(p["format"])}</span><span class="by">{client_cell(p)}</span></p><h3>{esc(p["title"], quote=False)}</h3>{meta}<div class="gos">{outs(p)}</div>{rel}</div>''', ident=p["slug"], group=p.get("lead", ""))


# the grounds of facing pages, dealt round in turn: (left, right)
GROUNDS = [("#004c93", "#ffffff"), ("#ffffff", "#00284d"), ("#eef4fa", "#5f7600"), ("#00284d", "#eef4fa"), ("#ffffff", "#004c93")]
DARK = {"#004c93", "#00284d", "#5f7600"}


def page_half(p, ground):
    dark = ground in DARK
    by = esc(p["client"]) if dark else client_cell(p)
    meta = f'<p class="meta">{esc(p["published"])}</p>' if p.get("published") else ""
    gos = f'<div class="gos">{outs(p)}</div>' if outs(p) else ""
    form = f"<span>{esc(p['format'])}</span>" if p["format"] else "<i></i>"
    return f'''<div class="hf{" is-dark" if dark else ""}" id="{p["slug"]}" style="--g:{ground}"><div class="tx"><p class="lab">{form}<span class="by">{by}</span></p>{said(p)}<div class="foot"><h3>{esc(p["title"], quote=False)}</h3>{meta}{gos}</div></div></div>'''


writing, n = [], 0
for g in GROUPS:
    mine = [p for p in PIECES if p["group"] == g["id"]]
    for i, p in enumerate([p for p in mine if p.get("cover")]):
        writing.append(piece_spread(p | ({"lead": g["label"]} if p is mine[0] or (i == 0 and mine[0] is p) else {}), i % 2 == 1))
    pairs = [p for p in mine if not p.get("cover")]
    assert len(pairs) % 2 == 0, f'{g["label"]}: an odd number of facing pages'
    for i in range(0, len(pairs), 2):
        left, right = GROUNDS[n % len(GROUNDS)]
        n += 1
        writing.append(sp("duo can-split", page_half(pairs[i], left) + "\n          " + page_half(pairs[i + 1], right), group=g["label"] if pairs[i] is mine[0] else ""))

home = (ROOT / "templates" / "home.html").read_text(encoding="utf-8")
for key, value in {
    "{{V}}": V,
    "{{NAME}}": (ROOT / "templates" / "name.html").read_text(encoding="utf-8").strip(),
    "{{CT_COVER}}": img("cover-sunburst"),
    "{{CT}}": "\n".join(ct_spread(d) for d in CT),
    "{{DESIGN}}": "\n".join(design_spread(d) for d in DESIGN["spreads"]),
    "{{FILM}}": "\n".join(film),
    "{{WRITING}}": "\n".join(writing),
    "{{EYES}}": eyes(),
    "{{LOADER}}": (ROOT / "templates" / "loader.js").read_text(encoding="utf-8").strip(),
}.items():
    home = home.replace(key, value)
assert "{{" not in home, re.findall(r"\{\{.*?\}\}", home)
(ROOT / "index.html").write_text(home, encoding="utf-8")

# ------------------------------------------------------------ the reading pages
PIECE = '''<!DOCTYPE html>
<!-- Built by scripts/build-site.py from content/writing/{file}. Edit that, then rebuild. -->
<html lang="en-ZA">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title_plain} | Mike Whyle</title>
  <meta name="description" content="{desc}">
  <meta property="og:title" content="{title_plain}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="article">
  <meta property="og:image" content="https://portfolio.mikewhyle.com/assets/brand/og-portfolio.jpg">
  <link rel="canonical" href="https://portfolio.mikewhyle.com/writing/{slug}/">
  <link rel="icon" href="../../favicon.png" type="image/png">
  <meta name="theme-color" content="#00284d">
  <link rel="stylesheet" href="../../css/pages.css?v={v}">
</head>
<body class="page">
  <a class="skip" href="#piece">Skip to the piece</a>
  <header class="pg-top">
    <a class="pg-name" href="../../">Mike Whyle</a>
    <nav class="pg-links" aria-label="Site"><a href="../../#code">Creative tech</a><a href="../../#design">Design</a><a href="../../#film">Film</a><a class="is-here" href="../../#writing">Writing</a><a href="../../#services">Services</a></nav>
    <a class="pg-contact" href="../../#contact">Contact</a>
  </header>
  <main>
    <article id="piece">
      <a class="back" href="../../#writing">Back to writing</a>
      <h1>{title}</h1>{dek}{credit}
      <dl class="cells">
        <div><dt>Format</dt><dd>{format}</dd></div>
        <div><dt>Client</dt><dd>{client}</dd></div>
        <div><dt>Published</dt><dd>{published}</dd></div>
      </dl>
      <div class="prose">
{body}
      </div>
      <div class="end">{original}
        <div class="goes"><a class="go" href="../../#writing">All writing</a><a class="go alt" href="mailto:mikewhyle@gmail.com">Email</a></div>
        <a class="next" href="../{next_slug}/"><small>Next</small><b>{next_title}</b></a>
      </div>
    </article>
  </main>
  <footer class="pg-foot">
    <p>&copy; 2027 Mike Whyle</p>
    <a href="https://wa.me/27616554726" target="_blank" rel="noopener">WhatsApp</a>
    <a href="mailto:mikewhyle@gmail.com">Email</a>
    <a href="https://www.linkedin.com/in/mikewhyle" target="_blank" rel="noopener">LinkedIn</a>
    <img src="../../assets/hero/mikey-mark.webp" alt="" width="621" height="320">
  </footer>
  <script src="../../js/vendor/gsap.min.js?v=3"></script>
  <script src="../../js/vendor/ScrollTrigger.min.js?v=3"></script>
  <script src="../../js/vendor/lenis.min.js?v=3"></script>
  <script src="../../js/pages.js?v={v}"></script>
</body>
</html>
'''

pages = [p for p in PIECES if p["page"]]
for i, p in enumerate(pages):
    nxt = pages[(i + 1) % len(pages)]
    dek = f'\n        <p class="lead">{esc(p["dek"], quote=False)}</p>' if p.get("dek") else ""
    credit = f'\n        <p class="credit">{esc(p["credit"], quote=False)}</p>' if p.get("credit") else ""
    original = ""
    if p.get("original"):
        original = f'\n        <p>Read the published version in <a href="{esc(p["original"])}" target="_blank" rel="noopener">{esc(p["original_label"])}</a>.</p>'
    page = PIECE.format(
        file=p["file"], slug=p["slug"], v=V,
        title=esc(p["title"], quote=False), title_plain=esc(p["title"].strip("“”")),
        desc=esc(f'{p["title"].strip("“”")}. {p["format"]}; {p["client"]}; {p["published"]}. By Mike Whyle.'),
        dek=dek, credit=credit,
        format=esc(p["format"]), client=client_cell(p, "../../"), published=esc(p["published"]),
        body=to_html(p["text"], "        "), original=original,
        next_slug=nxt["slug"], next_title=esc(nxt["title"], quote=False),
    )
    out = ROOT / "writing" / p["slug"]
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(page, encoding="utf-8")

# writing/ itself points at the cards on the home page
(ROOT / "writing" / "index.html").write_text('''<!DOCTYPE html>
<html lang="en-ZA">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Writing | Mike Whyle</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="https://portfolio.mikewhyle.com/#writing">
  <meta http-equiv="refresh" content="0; url=../#writing">
  <link rel="icon" href="../favicon.png" type="image/png">
  <style>html { background: #00284d; } body { margin: 0; color: #fff; font-family: Georgia, serif; }</style>
  <script>location.replace('../#writing');</script>
</head>
<body>
  <p style="padding: 3rem 2rem;"><a href="../#writing">Writing</a></p>
</body>
</html>
''', encoding="utf-8")

print(f"Built index.html: {len(CT) + 2} projects, {len(BOARDS)} boards, {len(FILM['films'])} films and {len(PIECES)} pieces of writing, and {len(pages)} reading pages.")

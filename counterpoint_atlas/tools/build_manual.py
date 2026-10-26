"""Build the counterpoint manual and its evidence index.

The source is a deliberately small Markdown subset with explicit heading IDs:
  ## 标题 {#anchor}
Evidence placeholders use:
  [[claim:claim-id]]
"""

import html
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "复调音乐理论体系.md"
TARGET = ROOT / "docs" / "复调音乐手册.html"
SOURCES = ROOT / "evidence" / "sources.json"
BOOKS = ROOT / "corpus" / "books.json"
GROUP_NAMES = {
    "history": "历史与语法",
    "species": "五类对位",
    "invertible": "单对位与复对位",
    "canon": "卡农",
    "fugue": "赋格",
    "modern": "现代对位",
}


def load_data():
    sources = json.loads(SOURCES.read_text(encoding="utf-8"))
    catalog = json.loads(BOOKS.read_text(encoding="utf-8"))
    return sources, catalog, {book["id"]: book for book in catalog["books"]}


def inline(text, claims, books):
    value = html.escape(text, quote=False)
    value = re.sub(
        r"`([^`]+)`",
        lambda m: "<code>" + m.group(1) + "</code>",
        value,
    )
    value = re.sub(
        r"\[([^\]]+)\]\(([^)]+)\)",
        lambda m: '<a href="' + html.escape(m.group(2), quote=True) + '">' + m.group(1) + "</a>",
        value,
    )
    value = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", value)

    def claim_link(match):
        claim_id = match.group(1)
        claim = claims.get(claim_id)
        if not claim or not claim["citations"]:
            return '<span class="missing-cite">[缺少证据：' + html.escape(claim_id) + "]</span>"
        links = []
        for citation in claim["citations"]:
            book = books[citation["bookId"]]
            href = "books/%s.html#claim-%s" % (book["id"], claim_id)
            label = "《%s》PDF p.%s" % (book["title"], citation["pdfPage"])
            title = citation.get("quote", "")
            links.append('<a class="cite" href="%s" title="%s">%s</a>' % (
                html.escape(href, quote=True),
                html.escape(title, quote=True),
                html.escape(label),
            ))
        return '<span class="cite-group">%s</span>' % '<span class="cite-sep"> / </span>'.join(links)

    return re.sub(r"\[\[claim:([a-z0-9.\-]+)\]\]", claim_link, value)


def split_table_row(line):
    line = line.strip()
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [cell.strip() for cell in line.split("|")]


def is_separator(line):
    cells = split_table_row(line)
    return bool(cells) and all(re.match(r"^:?-{3,}:?$", cell) for cell in cells)


def render_table(lines, claims, books):
    headers = split_table_row(lines[0])
    aligns = []
    for cell in split_table_row(lines[1]):
        left = cell.startswith(":")
        right = cell.endswith(":")
        aligns.append("center" if left and right else "right" if right else "left")
    rows = []
    for line in lines[2:]:
        rows.append(split_table_row(line))
    output = ['<div class="table-wrap"><table>', "<thead><tr>"]
    for index, cell in enumerate(headers):
        align = aligns[index] if index < len(aligns) else "left"
        output.append('<th style="text-align:%s">%s</th>' % (align, inline(cell, claims, books)))
    output.append("</tr></thead><tbody>")
    for row in rows:
        output.append("<tr>")
        for index, cell in enumerate(row):
            align = aligns[index] if index < len(aligns) else "left"
            output.append('<td style="text-align:%s">%s</td>' % (align, inline(cell, claims, books)))
        output.append("</tr>")
    output.append("</tbody></table></div>")
    return "".join(output)


def evidence_index(claims, books):
    parts = [
        '<div class="table-wrap"><table class="evidence-table"><thead><tr>'
        '<th>组</th><th>论点</th><th>教材依据</th><th>原文摘录</th></tr></thead><tbody>',
    ]
    for claim in claims:
        cites = []
        for citation in claim["citations"]:
            book = books[citation["bookId"]]
            href = "books/%s.html#claim-%s" % (book["id"], claim["id"])
            page = "PDF p.%s" % citation["pdfPage"]
            if citation.get("printedPage"):
                page += " / 印页 %s" % citation["printedPage"]
            cites.append(
                '<div class="cite-entry"><a href="%s">《%s》%s</a><span>%s</span></div>'
                % (
                    html.escape(href, quote=True),
                    html.escape(book["title"]),
                    html.escape(page),
                    html.escape(citation.get("chapter", "")),
                )
            )
        quotes = "<br>".join(
            "<q>%s</q>" % html.escape(citation.get("quote", ""))
            for citation in claim["citations"]
        )
        parts.append(
            "<tr><td>%s</td><td><a href=\"#%s\">%s</a><code>%s</code></td><td>%s</td><td>%s</td></tr>"
            % (
                html.escape(GROUP_NAMES.get(claim["group"], claim["group"])),
                html.escape(claim["manualAnchor"], quote=True),
                html.escape(claim["title"]),
                html.escape(claim["id"]),
                "".join(cites),
                quotes,
            )
        )
    parts.append("</tbody></table></div>")
    return "".join(parts)


def book_catalog(catalog, cited_ids, cited_pages):
    parts = [
        '<div class="table-wrap"><table><thead><tr><th>教材</th><th>作者</th><th>PDF 页数</th><th>本站用途</th></tr></thead><tbody>',
    ]
    for book in catalog["books"]:
        title = html.escape(book["title"])
        if book["id"] in cited_ids:
            title = '<a href="books/%s.html">%s</a>' % (book["id"], title)
        parts.append(
            "<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>"
            % (title, html.escape(book["author"]), book["pdfPages"], html.escape(book["role"]))
        )
    parts.append("</tbody></table></div>")
    return "".join(parts)


def parse_markdown(text, claims, books, catalog, cited_ids, cited_pages):
    lines = text.replace("\r\n", "\n").split("\n")
    output = []
    toc = []
    paragraph = []
    index = 0
    heading_count = 0

    def flush_paragraph():
        if paragraph:
            output.append("<p>" + inline(" ".join(paragraph), claims, books) + "</p>")
            paragraph.clear()

    while index < len(lines):
        line = lines[index]
        stripped = line.strip()
        if not stripped:
            flush_paragraph()
            index += 1
            continue
        if stripped == "<!-- EVIDENCE_INDEX -->":
            flush_paragraph()
            output.append(evidence_index(list(claims.values()), books))
            index += 1
            continue
        if stripped == "<!-- BOOK_CATALOG -->":
            flush_paragraph()
            output.append(book_catalog(catalog, cited_ids, cited_pages))
            index += 1
            continue
        if stripped.startswith("```"):
            flush_paragraph()
            code = []
            index += 1
            while index < len(lines) and not lines[index].strip().startswith("```"):
                code.append(lines[index])
                index += 1
            output.append("<pre><code>" + html.escape("\n".join(code)) + "</code></pre>")
            index += 1
            continue
        heading = re.match(r"^(#{1,4})\s+(.+?)(?:\s+\{#([A-Za-z0-9_\-]+)\})?$", stripped)
        if heading:
            flush_paragraph()
            level = len(heading.group(1))
            body = heading.group(2).strip()
            anchor = heading.group(3)
            if not anchor:
                heading_count += 1
                anchor = "section-" + str(heading_count)
            rendered = inline(body, claims, books)
            output.append('<h%d id="%s">%s</h%d>' % (level, html.escape(anchor, quote=True), rendered, level))
            if level in (2, 3) and anchor not in ("top", "refs"):
                toc.append((level, anchor, re.sub(r"`", "", body)))
            index += 1
            continue
        if stripped.startswith("|") and index + 1 < len(lines) and is_separator(lines[index + 1]):
            flush_paragraph()
            table_lines = [line, lines[index + 1]]
            index += 2
            while index < len(lines) and lines[index].strip().startswith("|"):
                table_lines.append(lines[index])
                index += 1
            output.append(render_table(table_lines, claims, books))
            continue
        if stripped.startswith(">"):
            flush_paragraph()
            quote_lines = []
            while index < len(lines) and lines[index].strip().startswith(">"):
                quote_lines.append(lines[index].strip()[1:].strip())
                index += 1
            output.append("<blockquote>" + inline(" ".join(quote_lines), claims, books) + "</blockquote>")
            continue
        unordered = re.match(r"^[-*]\s+(.+)$", stripped)
        ordered = re.match(r"^\d+\.\s+(.+)$", stripped)
        if unordered or ordered:
            flush_paragraph()
            tag = "ul" if unordered else "ol"
            items = []
            pattern = unordered or ordered
            while index < len(lines):
                current = lines[index].strip()
                match = re.match(r"^[-*]\s+(.+)$", current) if tag == "ul" else re.match(r"^\d+\.\s+(.+)$", current)
                if not match:
                    break
                items.append(inline(match.group(1), claims, books))
                index += 1
            output.append("<%s>%s</%s>" % (tag, "".join("<li>" + item + "</li>" for item in items), tag))
            continue
        if stripped in ("---", "***"):
            flush_paragraph()
            output.append("<hr>")
            index += 1
            continue
        paragraph.append(stripped)
        index += 1
    flush_paragraph()
    return "\n".join(output), toc


def build_html(body, toc, sources, catalog):
    nav = []
    for level, anchor, label in toc:
        nav.append('<a class="toc-l%d" href="#%s">%s</a>' % (level, html.escape(anchor, quote=True), html.escape(label)))
    template = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>复调音乐理论手册 / Counterpoint Atlas</title>
<meta name="description" content="按历史阶段组织复调理论：严格对位、自由对位与赋格、复调化、现代对位；每条论点可回到教材页锚点。">
<link rel="icon" href="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2032%2032'%3E%3Crect%20width='32'%20height='32'%20rx='4'%20fill='%23ffc53d'/%3E%3Ctext%20x='16'%20y='23'%20text-anchor='middle'%20font-size='20'%20font-family='serif'%20fill='%2321201c'%3EC%3C/text%3E%3C/svg%3E">
<style>
:root{--max:860px}
*{box-sizing:border-box}html{scroll-behavior:auto}body{margin:0;background:var(--theme-bg);color:var(--theme-text);font:15px/1.82 "Noto Serif SC","Source Han Serif SC","Songti SC",serif}
a{color:var(--theme-gold);text-decoration:none}a:hover{text-decoration:underline}
.layout{display:grid;grid-template-columns:220px minmax(0,var(--max));gap:46px;justify-content:center;max-width:1260px;margin:0 auto;padding:22px 0 56px}
aside{position:sticky;top:calc(var(--music-site-nav-height,46px) + 12px);align-self:start;max-height:calc(100vh - var(--music-site-nav-height,46px) - 24px);overflow:auto;padding:0 16px 0 0;border:0;background:transparent;font:12px/1.5 var(--font-ui)}
.brand{display:flex;align-items:center;gap:9px;margin-bottom:10px}.mark{width:32px;height:32px;flex:0 0 32px;display:grid;place-items:center;border:.5px solid var(--amber-8);background:var(--amber-3);color:var(--amber-11);font-weight:700}.brand b{font-size:15px;line-height:1.3}.brand small{display:none}
nav{display:flex;flex-direction:column;gap:1px}.toc-l2,.toc-l3{display:block;padding:4px 5px;color:var(--theme-muted);text-decoration:none}.toc-l3{padding-left:16px}.toc-l2:hover,.toc-l3:hover{background:var(--theme-surface-2);color:var(--theme-text)}
.side-links{display:flex;flex-wrap:wrap;gap:4px;margin-top:12px;padding-top:10px;border-top:.5px solid var(--theme-line)}.side-links a{padding:4px 0;color:var(--theme-gold)}
main{min-width:0;padding:10px 0 84px;border:0;background:transparent}
h1,h2,h3,h4{font-family:"Noto Sans SC","Microsoft YaHei",sans-serif;line-height:1.38}h1{margin:0 0 10px;font-size:32px;letter-spacing:-.025em}h2{margin:40px 0 14px;padding-top:12px;border-top:.5px solid var(--theme-line);font-size:22px}h3{margin:26px 0 9px;font-size:15px;color:var(--theme-text)}h4{margin:20px 0 6px;font-size:15px;color:var(--theme-gold)}
p{margin:10px 0}ul,ol{padding-left:25px}li{margin:5px 0}.lead{color:var(--theme-soft);font-size:15px}.fine{color:var(--theme-muted);font-size:12px}
blockquote{margin:16px 0;padding:10px 0;border:0;border-top:.5px solid var(--theme-line);border-bottom:.5px solid var(--theme-line);background:transparent;color:var(--theme-soft)}code{padding:1px 5px;background:var(--theme-surface-2);color:var(--theme-text);font:12px var(--font-mono)}
pre{overflow:auto;padding:12px 0;border:0;border-top:.5px solid var(--theme-line);border-bottom:.5px solid var(--theme-line);background:transparent}pre code{background:none;padding:0}
.table-wrap{overflow:auto;margin:15px 0}table{width:100%;border-collapse:collapse;min-width:610px;font:12px/1.55 var(--font-ui)}th,td{padding:8px 10px;border:0;border-bottom:.5px solid var(--theme-line);text-align:left;vertical-align:top}th{position:sticky;top:var(--music-site-nav-height,46px);background:var(--theme-surface-2);color:var(--theme-text)}tr:last-child td{border-bottom:0}
.cite{display:inline-block;margin:0 2px;color:var(--theme-teal);text-decoration-thickness:.5px}.missing-cite{color:var(--theme-red);font-size:12px}
.evidence-table td:first-child{white-space:nowrap;color:var(--theme-muted)}.evidence-table td:nth-child(2){min-width:220px}.evidence-table code{display:block;margin-top:4px;background:none;padding:0;font-size:12px}.cite-entry{margin:3px 0;font-size:12px}.cite-entry a{display:block}.cite-entry span{display:block;color:var(--theme-muted);font-size:12px}
.note{padding:9px 0;border:0;border-top:.5px solid var(--theme-line);font-size:12px;line-height:1.7;color:var(--theme-soft)}
hr{border:0;border-top:.5px solid var(--theme-line);margin:28px 0}
@media(max-width:920px){.layout{display:block;padding:10px}aside{position:relative;top:0;max-height:none;margin-bottom:16px;padding:0 0 10px}.toc-l2{display:inline-block;margin:2px}.toc-l3{display:none}main{padding:12px 0 60px}h1{font-size:32px}h2{font-size:22px;margin-top:36px}}
@media(max-width:520px){main{padding:8px 0 48px}body{font-size:15px}}
@media print{aside{display:none}.layout{display:block;max-width:none;padding:0}main{padding:0;border:0;background:transparent;color:#111}h1,h2,h3,h4{color:#111}.table-wrap{overflow:visible}table{min-width:0;font-size:9pt}}
</style>
<link rel="stylesheet" href="../../manual-visuals/manual-visuals.css">
</head>
<body data-manual="counterpoint">
<div class="layout">
<aside>
  <div class="brand"><span class="mark">C</span><b>复调音乐理论手册</b></div>
  <nav aria-label="目录">__NAV__</nav>
  <div class="side-links"><a href="../tutorial/index.html">教程</a><a href="../app/index.html">推演台</a><a href="books/">教材证据</a></div>
</aside>
<main>
__BODY__
</main>
</div>
<script src="../../manual-visuals/manual-visuals.js"></script>
</body>
</html>
"""
    return (template
        .replace("__NAV__", "".join(nav))
        .replace("__BODY__", body))


def main():
    sources, catalog, books = load_data()
    claims = {claim["id"]: claim for claim in sources["claims"]}
    cited_ids = {book["id"] for book in catalog["books"] if any(book["id"] == citation["bookId"] for claim in sources["claims"] for citation in claim["citations"])}
    cited_pages = len({(citation["bookId"], citation["pdfPage"]) for claim in sources["claims"] for citation in claim["citations"]})
    body, toc = parse_markdown(SOURCE.read_text(encoding="utf-8"), claims, books, catalog, cited_ids, cited_pages)
    anchors = set(re.findall(r'id="([A-Za-z0-9_\-]+)"', body))
    missing = sorted({claim["manualAnchor"] for claim in sources["claims"]} - anchors)
    if missing:
        raise SystemExit("Missing manual anchors: " + ", ".join(missing))
    TARGET.write_text(build_html(body, toc, sources, catalog), encoding="utf-8")
    print("manual:", TARGET)
    print("claims:", len(claims), "anchors:", len(anchors), "toc:", len(toc))


if __name__ == "__main__":
    main()

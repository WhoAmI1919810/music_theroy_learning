#!/usr/bin/env python3
"""Build the public evidence pages from cited PDF pages and OCR."""

import html
import json
import os
import re
import shutil
import sys
from collections import defaultdict

sys.path.insert(0, r"H:\和声学\_work\pydeps")
import fitz


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PDF_ROOT = r"E:\音乐学习笔记\复调"
OCR_SOURCES = [
    r"E:\codex\_counterpoint_work\content_ocr.jsonl",
    r"E:\codex\_counterpoint_work\content_ocr_extra.jsonl",
    r"E:\codex\_counterpoint_work\toc_ocr.jsonl",
    r"E:\codex\_counterpoint_work\ocr_wenfeng.jsonl",
    r"E:\codex\_counterpoint_work\ocr_duan_upper.jsonl",
    r"E:\codex\_counterpoint_work\ocr_miao.jsonl",
]
ASSET_WIDTH = 1020
JPEG_QUALITY = 74


def load_json(path):
    with open(path, encoding="utf-8") as handle:
        return json.load(handle)


def load_ocr():
    pages = {}
    for path in OCR_SOURCES:
        if not os.path.exists(path):
            continue
        with open(path, encoding="utf-8") as handle:
            for line in handle:
                row = json.loads(line)
                pages[(row["book"], int(row["page"]))] = row
    return pages


def safe_name(text):
    return re.sub(r"[^\w\u4e00-\u9fff.-]+", "-", text).strip("-")


def page_id(page):
    return "p%04d" % page


def write_page_image(book, page, destination):
    pdf_path = os.path.join(PDF_ROOT, book["file"])
    if not os.path.exists(pdf_path):
        raise FileNotFoundError(pdf_path)
    document = fitz.open(pdf_path)
    source = document[page - 1]
    zoom = min(2.0, max(0.8, ASSET_WIDTH / source.rect.width))
    pixmap = source.get_pixmap(matrix=fitz.Matrix(zoom, zoom), colorspace=fitz.csGRAY, alpha=False)
    data = pixmap.tobytes("jpeg", jpg_quality=JPEG_QUALITY)
    with open(destination, "wb") as handle:
        handle.write(data)
    document.close()
    return len(data), pixmap.width, pixmap.height


def html_head(title):
    return """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>__TITLE__</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2032%2032'%3E%3Crect%20width='32'%20height='32'%20rx='4'%20fill='%23ffc53d'/%3E%3Ctext%20x='16'%20y='23'%20text-anchor='middle'%20font-size='20'%20font-family='serif'%20fill='%2321201c'%3EC%3C/text%3E%3C/svg%3E">
<meta name="theme-color" content="#f9f9f8">
<style>
*{box-sizing:border-box}html{scroll-behavior:auto}body{margin:0;background:var(--theme-bg);color:var(--theme-text);font:15px/1.7 "Noto Serif SC","Songti SC",serif}a{color:var(--theme-gold);text-decoration:none}a:hover{text-decoration:underline}
.layout{display:grid;grid-template-columns:230px minmax(0,980px);gap:32px;max-width:1260px;margin:0 auto;padding:22px 0 56px}
aside{position:sticky;top:calc(var(--music-site-nav-height,46px) + 12px);align-self:start;max-height:calc(100vh - var(--music-site-nav-height,46px) - 24px);overflow:auto;background:transparent;border:0;padding:0 16px 0 0;font:12px/1.55 var(--font-ui)}
aside b{display:block;font-size:15px;line-height:1.35}aside .meta{color:var(--theme-muted);font-size:12px;margin:5px 0 10px}.jump{display:flex;flex-wrap:wrap;gap:3px 8px}.jump a{padding:3px 0;color:var(--theme-muted);text-decoration:none}.back{display:block;padding:7px 0;border-top:.5px solid var(--theme-line);color:var(--theme-gold);text-decoration:none}
main{min-width:0;background:transparent;border:0;padding:10px 0 64px}
h1,h2{font-family:"Noto Sans SC","Microsoft YaHei",sans-serif;line-height:1.4}h1{margin:0 0 6px;font-size:32px}h2{font-size:22px;margin:0}.book-head{border-bottom:.5px solid var(--theme-line-strong);padding-bottom:16px;margin-bottom:8px}.book-head p{margin:4px 0;color:var(--theme-soft);font-size:12px}.book-page{padding:24px 0 30px;border-bottom:.5px solid var(--theme-line);scroll-margin-top:calc(var(--music-site-nav-height,46px) + 14px)}.page-title{display:flex;justify-content:space-between;gap:12px;align-items:baseline;flex-wrap:wrap}.page-title span{font:12px/1.5 var(--font-mono);color:var(--theme-muted)}
.page-image{display:block;margin:12px 0;padding:0;background:var(--sand-1);border:.5px solid var(--theme-line)}.page-image img{display:block;width:100%;height:auto}
.ocr-text{margin:10px 0;padding:10px 0 0;border:0;border-top:.5px solid var(--theme-line);color:var(--theme-soft);font:12px/1.7 var(--font-ui);white-space:pre-wrap;overflow-wrap:anywhere;max-height:460px;overflow:auto}
.claim-list{margin:12px 0 0;padding:0;list-style:none}.claim{padding:12px 0 0;border-top:.5px solid var(--theme-line);scroll-margin-top:calc(var(--music-site-nav-height,46px) + 14px)}.claim:target{background:var(--amber-3)}.claim b{display:block;font:700 15px/1.5 var(--font-ui)}.claim p{margin:4px 0;color:var(--theme-soft);font-size:15px}.claim .quote{color:var(--theme-muted);font-size:12px}.claim .links{font:12px/1.5 var(--font-ui);margin-top:5px}.claim .links a{display:inline-block;margin-right:10px}
.index-grid{display:block;margin:18px 0}.book-card{padding:16px 0;border-bottom:.5px solid var(--theme-line)}.book-card h3{margin:0 0 4px;font:700 15px/1.4 var(--font-ui)}.book-card p{margin:0;color:var(--theme-muted);font-size:12px}.book-card .pages{display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:8px}.book-card .pages a{font:12px/1 var(--font-mono);color:var(--theme-soft);padding:4px 0;text-decoration:none}
.catalog{width:100%;border-collapse:collapse;font:12px/1.55 var(--font-ui)}.catalog th,.catalog td{padding:8px;border:0;border-bottom:.5px solid var(--theme-line);text-align:left;vertical-align:top}.catalog th{background:var(--theme-surface-2)}.note{padding:10px 0;border:0;border-top:.5px solid var(--theme-line);font:12px/1.65 var(--font-ui);color:var(--theme-soft)}
@media(max-width:820px){.layout{display:block;padding:10px}aside{position:relative;top:0;max-height:none;margin-bottom:10px;padding:0 0 10px}main{padding:18px 0 48px}h1{font-size:32px}.book-page{padding:18px 0 24px}.ocr-text{max-height:340px}}
@media print{aside{display:none}.layout{display:block;max-width:none;padding:0}main{border:0;padding:0}.ocr-text{max-height:none}.page-image{border:0;padding:0}}
</style></head>""".replace("__TITLE__", html.escape(title))


def render_book(book, pages, claims_by_page, ocr, asset_root):
    book_dir = os.path.join(asset_root, book["id"])
    os.makedirs(book_dir, exist_ok=True)
    page_rows = []
    for page in pages:
        ocr_row = ocr.get((book["file"], page))
        if not ocr_row:
            raise RuntimeError("missing OCR for %s p%d" % (book["id"], page))
        image_name = "p%04d.jpg" % page
        image_path = os.path.join(book_dir, image_name)
        size, width, height = write_page_image(book, page, image_path)
        page_rows.append({"page": page, "ocr": ocr_row, "image": image_name, "bytes": size, "width": width, "height": height, "claims": claims_by_page[page]})

    jump = "".join('<a href="#%s">p.%d</a>' % (page_id(row["page"]), row["page"]) for row in page_rows)
    first_claim = min((claim["id"] for row in page_rows for claim in row["claims"]), default=None)
    articles = []
    for row in page_rows:
        label = "PDF 第 %d 页" % row["page"]
        chapter = row["claims"][0].get("chapter") or ""
        printed = next((claim.get("printedPage") for claim in row["claims"] if claim.get("printedPage")), None)
        if printed:
            label += " / 印刷页约 %s" % printed
        claims_html = []
        for claim in row["claims"]:
            quote = html.escape(claim.get("quote", ""))
            principle = html.escape(claim.get("principle", ""))
            claims_html.append(
                '<li class="claim" id="claim-%s"><b>%s</b><p>%s</p><div class="quote">“%s”</div>'
                '<div class="links"><a href="../复调音乐手册.html#%s">回手册：%s</a><a href="../books/%s.md">Markdown 源</a></div></li>'
                % (html.escape(claim["id"]), html.escape(claim["title"]), principle, quote,
                   html.escape(claim["manualAnchor"]), html.escape(claim["manualAnchor"]),
                   html.escape(book["id"]))
            )
        ocr_text = html.escape(row["ocr"].get("text", ""))
        articles.append(
            '<article class="book-page" id="%s"><div class="page-title"><h2>%s</h2><span>%s</span></div>'
            '<a class="page-image" href="#%s"><img loading="lazy" src="../assets/books/%s/%s" alt="%s PDF 第 %d 页" width="%d" height="%d"></a>'
            '<div class="ocr-text">%s</div><ul class="claim-list">%s</ul></article>'
            % (page_id(row["page"]), label, html.escape(chapter), page_id(row["page"]), html.escape(book["id"]),
               row["image"], html.escape(book["title"]), row["page"], row["width"], row["height"], ocr_text, "".join(claims_html))
        )

    title = "%s / 教材原页" % book["title"]
    body = html_head(title) + '<body><div class="layout"><aside><b>%s</b><div class="meta">%s / %d 个引用页 / PDF 物理页码</div><div class="jump">%s</div><a class="back" href="../复调音乐手册.html#refs">返回理论手册</a><a class="back" href="../../tutorial/index.html">返回复调教程</a><a class="back" href="../../app/index.html">返回推演台</a></aside><main><header class="book-head"><h1>%s</h1><p>%s</p></header>%s</main></div></body></html>' % (
        html.escape(book["title"]), html.escape(book.get("author", "")), len(page_rows), jump,
        html.escape(book["title"]), html.escape(book.get("role", "")), "".join(articles)
    )
    with open(os.path.join(ROOT, "docs", "books", book["id"] + ".html"), "w", encoding="utf-8") as handle:
        handle.write(body)

    md_lines = ["# %s / 教材原页" % book["title"], "", "%s / %d 个引用页 / PDF 物理页码" % (book.get("author", ""), len(page_rows)), ""]
    for row in page_rows:
        md_lines += ["## PDF 第 %d 页" % row["page"], "", "![%s p.%d](../assets/books/%s/%s)" % (book["title"], row["page"], book["id"], row["image"]), "", "### OCR", "", "```text", row["ocr"].get("text", ""), "```", ""]
        for claim in row["claims"]:
            md_lines += ['<a id="claim-%s"></a>' % claim["id"], "### " + claim["title"], "", claim.get("principle", ""), "", "> “%s”" % claim.get("quote", ""), "", "[返回手册](../复调音乐手册.html#%s)" % claim["manualAnchor"], ""]
    with open(os.path.join(ROOT, "docs", "books", book["id"] + ".md"), "w", encoding="utf-8") as handle:
        handle.write("\n".join(md_lines))
    return len(page_rows)


def build_index(books, cited_books, page_counts):
    cards = []
    for book in cited_books:
        pages = sorted({c["pdfPage"] for claim in page_counts[book["id"]]["claims"] for c in claim["citations"] if c["bookId"] == book["id"]})
        links = "".join('<a href="%s.html#%s">p.%d</a>' % (book["id"], page_id(page), page) for page in pages)
        cards.append('<article class="book-card"><h3>%s</h3><p>%s / %d 个引用页</p><div class="pages">%s</div></article>' % (html.escape(book["title"]), html.escape(book.get("author", "")), len(pages), links))
    rows = []
    for book in books:
        used = page_counts.get(book["id"], {}).get("count", 0)
        link = book["id"] if used else ""
        title = '<a href="%s.html">%s</a>' % (link, html.escape(book["title"])) if used else html.escape(book["title"])
        rows.append("<tr><td>%s</td><td>%s</td><td>%d</td><td>%s</td></tr>" % (title, html.escape(book.get("author", "")), book["pdfPages"], "已引用 %d 页" % used if used else "已编目，未在手册中直接引用"))
    body = html_head("复调教材原页") + """<body><div class="layout"><aside><b>教材原页</b><div class="meta">18 本教材 / 19 个 PDF 文件</div><a class="back" href="../复调音乐手册.html#refs">返回理论手册</a><a class="back" href="../../tutorial/index.html">返回复调教程</a><a class="back" href="../../app/index.html">返回推演台</a></aside><main><header class="book-head"><h1>复调教材原页</h1></header><section class="index-grid">%s</section><h2 style="margin-top:28px">全部编目</h2><div style="overflow:auto"><table class="catalog"><thead><tr><th>教材</th><th>作者</th><th>PDF 页数</th><th>本站使用</th></tr></thead><tbody>%s</tbody></table></div></main></div></body></html>""" % ("".join(cards), "".join(rows))
    with open(os.path.join(ROOT, "docs", "books", "index.html"), "w", encoding="utf-8") as handle:
        handle.write(body)


def main():
    books_doc = load_json(os.path.join(ROOT, "corpus", "books.json"))
    sources = load_json(os.path.join(ROOT, "evidence", "sources.json"))
    books = books_doc["books"]
    book_map = {book["id"]: book for book in books}
    ocr = load_ocr()

    citations_by_page = defaultdict(list)
    for claim in sources["claims"]:
        for citation in claim["citations"]:
            citation = dict(citation)
            citation["principle"] = claim["principle"]
            citations_by_page[(citation["bookId"], int(citation["pdfPage"]))].append({**claim, **citation})

    by_book = defaultdict(dict)
    for (book_id, page), claims in citations_by_page.items():
        by_book[book_id][page] = claims

    page_counts = {}
    for book_id, pages in by_book.items():
        book = book_map[book_id]
        count = render_book(book, sorted(pages), pages, ocr, os.path.join(ROOT, "docs", "assets", "books"))
        page_counts[book_id] = {"count": count, "claims": [claim for page in sorted(pages) for claim in pages[page]]}

    build_index(books, [book_map[book_id] for book_id in sorted(by_book, key=lambda item: book_map[item]["priority"])], page_counts)

    public = {
        "generatedAt": sources["generatedAt"],
        "pageConvention": "pdf",
        "independentBookCount": books_doc["independentBookCount"],
        "fileCount": books_doc["fileCount"],
        "duplicates": books_doc["duplicates"],
        "citedBooks": [
            {"id": book_id, "title": book_map[book_id]["title"], "html": "docs/books/%s.html" % book_id, "markdown": "docs/books/%s.md" % book_id, "pageCount": page_counts[book_id]["count"]}
            for book_id in sorted(by_book, key=lambda item: book_map[item]["priority"])
        ],
        "citedPageCount": sum(item["count"] for item in page_counts.values()),
        "claimCount": len(sources["claims"])
    }
    with open(os.path.join(ROOT, "evidence", "public-deploy.json"), "w", encoding="utf-8") as handle:
        json.dump(public, handle, ensure_ascii=False, indent=2)
    with open(os.path.join(ROOT, "evidence", "source-map.json"), "w", encoding="utf-8") as handle:
        json.dump(sources, handle, ensure_ascii=False, indent=2)

    os.makedirs(os.path.join(ROOT, "corpus", "ocr"), exist_ok=True)
    with open(os.path.join(ROOT, "corpus", "ocr", "cited-pages.jsonl"), "w", encoding="utf-8", newline="\n") as out:
        for (book_id, page), claims in sorted(citations_by_page.items()):
            book = book_map[book_id]
            row = ocr.get((book["file"], page))
            if row:
                out.write(json.dumps({"bookId": book_id, "book": book["title"], "page": page, "text": row["text"], "conf": row.get("conf"), "claims": sorted({c["id"] for c in claims})}, ensure_ascii=False) + "\n")
    print("cited books:", len(by_book), "pages:", public["citedPageCount"], "claims:", public["claimCount"])


if __name__ == "__main__":
    main()

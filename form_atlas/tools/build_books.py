#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Render only cited form-theory textbook pages and build the evidence archive."""
import argparse
import datetime
import html
import json
import os
import re
import sys

import fitz
from PIL import Image


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, "docs")
BOOKS_DIR = os.path.join(DOCS, "books")
ASSETS_DIR = os.path.join(DOCS, "assets", "books")
BOOKS_JSON = os.path.join(ROOT, "corpus", "books.json")
EVIDENCE = os.path.join(ROOT, "evidence")
SOURCE_MAP = os.path.join(EVIDENCE, "source-map.json")
CASES_JSON = os.path.join(EVIDENCE, "cases.json")
OCR_DIR = os.path.join(ROOT, "corpus", "ocr")
ARCHIVE_JSON = os.path.join(EVIDENCE, "book-archives.json")
DEFAULT_SOURCE = r"E:\音乐学习笔记\曲式"

MAX_WIDTH = 1800
JPEG_QUALITY = 82


def read_json(path):
    with open(path, encoding="utf-8-sig") as handle:
        return json.load(handle)


def write_text(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as handle:
        handle.write(text)


def write_json(path, payload):
    write_text(path, json.dumps(payload, ensure_ascii=False, indent=2) + "\n")


def page_tag(page):
    return "p%04d" % int(page)


def ref_anchor(claim_id, page):
    slug = re.sub(r"[^0-9A-Za-z_-]+", "-", str(claim_id)).strip("-").lower()
    return "ref-%s-p%04d" % (slug, int(page))


def case_anchor(case_id, page):
    slug = re.sub(r"[^0-9A-Za-z_-]+", "-", str(case_id)).strip("-").lower()
    return "case-ref-%s-p%04d" % (slug, int(page))


def load_ocr(book_id):
    path = os.path.join(OCR_DIR, book_id + ".jsonl")
    if not os.path.exists(path):
        raise RuntimeError("missing OCR cache: " + path)
    rows = {}
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            if not line.strip():
                continue
            row = json.loads(line)
            rows[int(row["page"])] = row
    return rows


def collect_references(books, claims, cases):
    refs = {book["id"]: {} for book in books}
    for claim in claims:
        for source in claim.get("books", []):
            pages = refs[source["book"]]
            pages.setdefault(int(source["page"]), []).append({
                "kind": "claim",
                "id": claim["id"],
                "label": claim.get("short") or claim["topic"],
                "anchor": ref_anchor(claim["id"], source["page"]),
            })
    for item in cases:
        for source in item.get("sources", []):
            pages = refs[source["book"]]
            pages.setdefault(int(source["page"]), []).append({
                "kind": "case",
                "id": item["id"],
                "label": "%s《%s》" % (item["composer"], item["title"]),
                "anchor": case_anchor(item["id"], source["page"]),
            })
    return refs


def render_page(doc, page_no, target, force=False):
    if os.path.exists(target) and not force:
        return os.path.getsize(target)
    page = doc[page_no - 1]
    scale = 2.0
    pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), colorspace=fitz.csRGB, alpha=False)
    width, height = pix.width, pix.height
    image = Image.frombytes("RGB", (width, height), pix.samples)
    if image.width > MAX_WIDTH:
        ratio = MAX_WIDTH / float(image.width)
        image = image.resize((MAX_WIDTH, max(1, int(image.height * ratio))), Image.LANCZOS)
    os.makedirs(os.path.dirname(target), exist_ok=True)
    image.save(target, "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
    return os.path.getsize(target)


BOOK_CSS = r'''
:root{--book-bg:var(--theme-bg);--paper:var(--theme-surface);--ink:var(--theme-text);--muted:var(--theme-muted);--line:var(--theme-line);--accent:var(--theme-gold)}
*{box-sizing:border-box}
body{margin:0;background:var(--book-bg);color:var(--ink);font:15px/1.75 "Noto Serif SC","Source Han Serif SC","Songti SC",Georgia,serif}
a{color:var(--theme-gold);text-decoration:none}a:hover{text-decoration:underline}
.book-wrap{width:min(calc(100% - 40px),1120px);margin:0 auto;padding:28px 0 56px}
.book-head{padding:18px 0;border-bottom:.5px solid var(--theme-line-strong)}
.book-head h1{margin:0;font:700 32px/1.25 "Noto Sans SC","Microsoft YaHei",sans-serif;letter-spacing:-.02em}
.book-head .meta{margin-top:7px;color:var(--muted);font:12px/1.6 var(--font-ui)}
.book-head p{max-width:76ch;margin:10px 0 0;color:var(--theme-soft);font-size:15px}
.head-links,.page-index{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:12px}
.head-links a,.page-index a{color:var(--theme-gold);font:12px/1.6 var(--font-ui)}
.book-page{margin:0;padding:24px 0 30px;border-bottom:.5px solid var(--theme-line);scroll-margin-top:calc(var(--music-site-nav-height,46px) + 14px)}
.page-title{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 10px}
.page-title h2{margin:0;font:700 22px/1.35 "Noto Sans SC","Microsoft YaHei",sans-serif}
.page-title span{color:var(--muted);font:12px var(--font-mono)}
.page-image{display:block;margin-top:10px;background:var(--sand-1);border:.5px solid var(--theme-line)}
.page-image img{display:block;width:100%;height:auto}
.page-image:hover{border-color:var(--theme-line-strong)}
.ocr{margin-top:10px}
.ocr summary{color:var(--muted);font:12px/1.6 var(--font-ui)}
.ocr pre{margin:8px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--theme-soft);font:12px/1.75 var(--font-ui)}
.refs{margin:12px 0 0;padding:10px 0 0;border-top:.5px solid var(--theme-line);font:12px/1.7 var(--font-ui)}
.refs b{display:block;margin-bottom:5px;color:var(--theme-text);font-size:15px}
.refs ul{margin:0;padding-left:18px}.refs li{margin:4px 0;scroll-margin-top:calc(var(--music-site-nav-height,46px) + 14px)}
.refs li:target{background:var(--amber-3)}
.refs .kind{display:inline;margin-right:4px;color:var(--muted);font-size:12px}
.refs .kind:after{content:" / "}
.book-index{margin-top:12px;border-top:.5px solid var(--theme-line-strong)}
.book-card{padding:18px 0;border-bottom:.5px solid var(--theme-line)}
.book-card h2{margin:0;font:700 15px/1.45 "Noto Sans SC","Microsoft YaHei",sans-serif}
.book-card .meta{margin-top:4px;color:var(--muted);font:12px/1.6 var(--font-mono)}
.book-card p{max-width:78ch;margin:8px 0;color:var(--theme-soft);font-size:15px}
.book-card a{font-size:12px}
@media(max-width:720px){.book-wrap{width:calc(100% - 20px);padding-top:12px}.book-head h1{font-size:32px}.book-page{padding:18px 0 24px}.page-title{display:block}.page-title span{display:block;margin-top:3px}}
@media print{.head-links,.page-index,.ocr{display:none}.book-wrap{width:auto;padding:0}.book-page{border:0;padding:0;break-after:page}.page-image{border:0}}
'''

THEME_INIT = '''<script data-site-theme-init>(function(){var d=document.documentElement;var t='light';try{var s=localStorage.getItem('music-site-theme');if(s==='dark'||s==='light')t=s;}catch(e){}d.setAttribute('data-theme',t);d.style.colorScheme=t;var p=location.pathname;var section='home';if(p.indexOf('/form_atlas/docs/books/')>=0)section='form-books';else if(p.indexOf('/form_atlas/docs/')>=0)section='form-manual';else if(p.indexOf('/form_atlas/app/')>=0)section='form-app';else if(p.indexOf('/harmony_atlas/docs/books/')>=0)section='harmony-books';else if(p.indexOf('/harmony_atlas/docs/')>=0)section='harmony-manual';else if(p.indexOf('/harmony_atlas/app/')>=0)section='harmony-app';else if(p.indexOf('/counterpoint_atlas/docs/books/')>=0)section='counterpoint-books';else if(p.indexOf('/counterpoint_atlas/docs/')>=0)section='counterpoint-manual';else if(p.indexOf('/counterpoint_atlas/tutorial/')>=0)section='counterpoint-tutorial';else if(p.indexOf('/counterpoint_atlas/app/')>=0)section='counterpoint-app';else if(p.indexOf('/orchestration_atlas/docs/books/')>=0)section='orchestration-books';else if(p.indexOf('/orchestration_atlas/docs/')>=0)section='orchestration-manual';else if(p.indexOf('/orchestration_atlas/app/')>=0)section='orchestration-app';d.setAttribute('data-site-section',section);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#111110':'#f9f9f8');})();</script>'''


def page_html(book, page, refs, ocr_row):
    image_rel = "../assets/books/%s/%s.jpg" % (book["id"], page_tag(page))
    ocr_lines = [line.get("text", "") for line in (ocr_row or {}).get("lines", []) if line.get("text")]
    ocr_text = "\n".join(ocr_lines) or (ocr_row or {}).get("text", "")
    ref_items = []
    if refs:
        for ref in refs:
            kind_label = "论点" if ref["kind"] == "claim" else "案例"
            manual_target = ref["id"] if ref["kind"] == "claim" else "case-" + ref["id"]
            ref_items.append(
                '<li id="%s"><span class="kind">%s</span><a href="../曲式学手册.html#%s">%s</a></li>' % (
                    html.escape(ref["anchor"]), kind_label, html.escape(manual_target), html.escape(ref["label"])
                )
            )
    ref_block = ''
    if ref_items:
        ref_block = '<div class="refs"><b>本页在理论手册中的引用</b><ul>%s</ul></div>' % "".join(ref_items)
    return '''<section class="book-page" id="%s">
  <div class="page-title"><h2>PDF p.%d</h2><span>%s</span></div>
  <a class="page-image" href="%s" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="%s" alt="%s PDF 第 %d 页"></a>
  %s
  <details class="ocr"><summary>OCR 文本</summary><pre>%s</pre></details>
</section>''' % (
        page_tag(page), page, html.escape(book["short"]), image_rel, image_rel,
        html.escape(book["title"]), page, ref_block, html.escape(ocr_text)
    )


def book_page(book, pages, refs, ocr, source_files):
    title = html.escape(book["title"])
    page_links = "".join('<a href="#%s">p.%d</a>' % (page_tag(page), page) for page in pages)
    sections = "".join(page_html(book, page, refs.get(page, []), ocr.get(page)) for page in pages)
    source_name = html.escape(os.path.basename(source_files.get(book["id"], book["file"])))
    return '''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#f9f9f8"><title>%s / 教材页</title>%s
<link rel="stylesheet" href="../../../site-theme.css" data-site-theme-css><link rel="stylesheet" href="books.css"></head>
<body><a class="skip" href="#main">跳到主要内容</a><main id="main" class="book-wrap">
<header class="book-head"><h1>%s</h1><div class="meta">%s / 原书 %d 页 / 引用 %d 页</div><p>%s</p>
<div class="head-links"><a href="../曲式学手册.html">← 曲式学手册</a><a href="../../app/">曲式理论地图</a><a href="index.html">全部教材依据</a></div>
<nav class="page-index" aria-label="引用页索引">%s</nav></header>
%s
</main><script src="../../../site-nav.js" data-site-nav></script></body></html>''' % (
        title, THEME_INIT, title, html.escape(source_name), book["pages"], len(pages), html.escape(book["role"]), page_links, sections
    )


def index_page(books, plans, total_pages):
    cards = []
    for book in books:
        if not plans.get(book["id"]):
            continue
        cards.append('''<article class="book-card"><h2>%s</h2><div class="meta">%s / 引用 %d 页 / 原书 %d 页</div><p>%s</p><a href="%s.html">查看引用页</a></article>''' % (
            html.escape(book["title"]), html.escape(book["short"]), len(plans[book["id"]]), book["pages"], html.escape(book["role"]), book["id"]
        ))
    return '''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#f9f9f8"><title>曲式教材依据 / Form Atlas</title>%s
<link rel="stylesheet" href="../../../site-theme.css" data-site-theme-css><link rel="stylesheet" href="books.css"></head>
<body><a class="skip" href="#main">跳到主要内容</a><main id="main" class="book-wrap"><header class="book-head"><h1>曲式教材依据</h1>
<div class="meta">%d 本教材 / %d 个引用页</div><p>同一理论在多种教材中出现时，手册并列引用全部对应页。</p>
<div class="head-links"><a href="../曲式学手册.html">← 曲式学手册</a><a href="../../app/">曲式理论地图</a></div></header>
<div class="book-index">%s</div></main><script src="../../../site-nav.js" data-site-nav></script></body></html>''' % (
        THEME_INIT, len([book for book in books if plans.get(book["id"])]), total_pages, "".join(cards)
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", default=DEFAULT_SOURCE)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    books = read_json(BOOKS_JSON)["books"]
    claims = read_json(SOURCE_MAP)["claims"]
    cases = read_json(CASES_JSON)["cases"]
    refs = collect_references(books, claims, cases)
    os.makedirs(BOOKS_DIR, exist_ok=True)
    os.makedirs(ASSETS_DIR, exist_ok=True)
    write_text(os.path.join(BOOKS_DIR, "books.css"), BOOK_CSS)
    plans = {}
    archives = []
    source_files = {}
    total_pages = 0
    for book in books:
        pages = sorted(refs.get(book["id"], {}))
        if not pages:
            continue
        source = os.path.join(args.source_dir, book["file"])
        if not os.path.exists(source):
            raise RuntimeError("missing source PDF: " + source)
        source_files[book["id"]] = source
        ocr = load_ocr(book["id"])
        missing = [page for page in pages if page not in ocr]
        for page in missing:
            ocr[page] = {"page": page, "text": "", "lines": []}
        doc = fitz.open(source)
        if len(doc) != int(book["pages"]):
            raise RuntimeError("%s page count %d != metadata %d" % (book["id"], len(doc), book["pages"]))
        sizes = []
        for page in pages:
            target = os.path.join(ASSETS_DIR, book["id"], page_tag(page) + ".jpg")
            size = render_page(doc, page, target, force=args.force)
            sizes.append(size)
        doc.close()
        plans[book["id"]] = pages
        total_pages += len(pages)
        write_text(os.path.join(BOOKS_DIR, book["id"] + ".html"), book_page(book, pages, refs[book["id"]], ocr, source_files))
        archives.append({
            "id": book["id"], "title": book["title"], "pages": book["pages"],
            "citedPages": pages, "imageCount": len(pages), "imageBytes": sum(sizes),
            "ocrPages": len(pages) - len(missing),
        })
        print("%s: %d cited pages" % (book["id"], len(pages)), flush=True)
    write_text(os.path.join(BOOKS_DIR, "index.html"), index_page(books, plans, total_pages))
    write_json(ARCHIVE_JSON, {
        "version": 1,
        "generatedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
        "settings": {"maxWidth": MAX_WIDTH, "jpegQuality": JPEG_QUALITY},
        "totals": {"books": len(archives), "citedPages": total_pages, "images": total_pages},
        "books": archives,
    })
    print("built %d books, %d cited pages" % (len(archives), total_pages))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("build_books failed:", exc, file=sys.stderr)
        raise

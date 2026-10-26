#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build per-book Markdown facsimiles with OCR text and every PDF page image.

The archive favors completeness over aggressive figure cropping: each PDF page
is rendered as one image, so no score example, diagram, table, or marginal mark
can be lost. OCR text is included for search and copying but the page image is
authoritative for notation.
"""
import argparse
import concurrent.futures
import datetime
import html
import json
import os
import re
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_DIR = os.path.dirname(ROOT)
BOOKS_JSON = os.path.join(ROOT, 'corpus', 'books.json')
INDEX_JSON = os.path.join(ROOT, 'corpus', 'index.json')
OCR_DIR = os.path.join(ROOT, 'corpus', 'ocr')
DOCS = os.path.join(ROOT, 'docs')
BOOKS_DIR = os.path.join(DOCS, 'books')
ASSETS_DIR = os.path.join(DOCS, 'assets', 'books')
ARCHIVE_JSON = os.path.join(ROOT, 'evidence', 'book-archives.json')
PUBLIC_DEPLOY = os.path.join(ROOT, 'evidence', 'public-deploy.json')
BOOK_ANNOTATIONS = os.path.join(ROOT, 'evidence', 'book-annotations.json')
MANUAL_HTML = os.path.join(DOCS, '和声学手册.html')

KIND_LABELS = {
    'claim': '论点',
    'example': '案例',
    'period': '阶段依据',
    'prose': '正文引用',
    'profile': '代表页',
}


def ref_anchor(kind, identifier, page):
    """Must match build_docs.ref_anchor."""
    slug = re.sub(r'[^0-9A-Za-z_-]+', '-', str(identifier)).strip('-').lower()
    return 'ref-%s-%s-p%04d' % (kind, slug, int(page))

MAX_SCALE = 2.0
MAX_WIDTH = 2000
MAX_HEIGHT = 3000
JPEG_QUALITY = 84
MIN_IMAGE_BYTES = 1024

BOOK_CSS = r'''
*{box-sizing:border-box}html{scroll-behavior:auto}body{margin:0;background:var(--theme-bg);color:var(--theme-text);font:15px/1.75 "Noto Serif SC","Source Han Serif SC","Songti SC",serif}
a{color:var(--theme-gold);text-decoration:none}a:hover{text-decoration:underline}
.layout{display:grid;grid-template-columns:220px minmax(0,980px);gap:32px;justify-content:center;max-width:1260px;margin:0 auto;padding:22px 0 56px}
aside{position:sticky;top:calc(var(--music-site-nav-height,46px) + 12px);align-self:start;max-height:calc(100vh - var(--music-site-nav-height,46px) - 24px);overflow:auto;padding:0 16px 0 0;border:0;background:transparent;font:12px/1.6 var(--font-ui)}
aside b{display:block;font-size:15px;margin-bottom:5px}aside .meta{color:var(--theme-muted);margin-bottom:10px}.jump{display:flex;flex-wrap:wrap;gap:3px 8px}.jump a{padding:3px 0;color:var(--theme-muted)}.jump a:hover{color:var(--theme-text);text-decoration:none}
main{min-width:0;padding:10px 0 64px;border:0;background:transparent}
h1,h2{font-family:"Noto Sans SC","Microsoft YaHei",sans-serif;line-height:1.35}h1{margin:0 0 8px;font-size:32px}h2{font-size:22px;margin:0 0 14px;color:var(--theme-text)}
.book-head{border-bottom:.5px solid var(--theme-line-strong);padding-bottom:16px;margin-bottom:8px}.book-head p{margin:6px 0;color:var(--theme-soft)}
.book-page{padding:24px 0 30px;border-bottom:.5px solid var(--theme-line);break-inside:avoid;page-break-inside:avoid;scroll-margin-top:calc(var(--music-site-nav-height,46px) + 14px)}
.page-image{display:block;background:var(--sand-1);border:.5px solid var(--theme-line);padding:0}.page-image img{display:block;width:100%;height:auto}.page-image:hover{border-color:var(--theme-line-strong)}
.ocr-text{margin:10px 0 0;padding:10px 0 0;border-top:.5px solid var(--theme-line);color:var(--theme-soft);font:12px/1.75 var(--font-ui);overflow-wrap:anywhere}
.manual-refs{margin:12px 0 0;padding:10px 0 0;border-top:.5px solid var(--theme-line);font:12px/1.65 var(--font-ui);overflow-wrap:anywhere}.manual-refs strong{display:block;margin-bottom:5px;color:var(--theme-text)}.manual-refs ul{margin:0;padding-left:18px}.manual-refs li{margin:5px 0;scroll-margin-top:calc(var(--music-site-nav-height,46px) + 14px)}.manual-refs .ref-kind{display:inline;margin-right:4px;color:var(--theme-muted);font-size:12px}.manual-refs .ref-kind:after{content:" / "}.manual-refs .ref-text{color:var(--theme-muted)}
.manual-refs li:target{background:var(--amber-3)}.back{display:block;padding:7px 0;border:0;border-top:.5px solid var(--theme-line);color:var(--theme-gold);text-decoration:none}
@media(max-width:820px){.layout{display:block;padding:10px}aside{position:relative;top:0;max-height:none;margin-bottom:10px;padding:0 0 10px}main{padding:18px 0 48px}h1{font-size:32px}.book-page{padding:18px 0 24px}}
@media print{aside{display:none}.layout{display:block;max-width:none;padding:0}main{padding:0}.book-page{border:0}.page-image{border:0}.ocr-text{border-top:.5px solid #999}body{background:#fff}}
'''


def read_json(path):
    with open(path, encoding='utf-8-sig') as handle:
        return json.load(handle)


def write_json(path, payload):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8', newline='\n') as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)
        handle.write('\n')
    os.replace(tmp, path)


def write_text(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8', newline='\n') as handle:
        handle.write(text)
    os.replace(tmp, path)


def load_ocr(book_id):
    path = os.path.join(OCR_DIR, book_id + '.jsonl')
    if not os.path.exists(path):
        raise RuntimeError('missing OCR file: ' + path)
    pages = {}
    with open(path, encoding='utf-8') as handle:
        for line in handle:
            if not line.strip():
                continue
            row = json.loads(line)
            if row.get('type', 'page') != 'page':
                continue
            pages[int(row['page'])] = row
    return pages


def page_image_name(page):
    return 'p%04d.jpg' % page


def escape_alt(text):
    return text.replace('\\', '\\\\').replace(']', '\\]')


def ocr_html(row):
    text = (row or {}).get('text', '') or ''
    text = text.replace('\r\n', '\n').replace('\r', '\n').strip('\n')
    if not text.strip():
        return '<div class="ocr-text"><em>本页没有可识别的文字；请以整页影印图为准。</em></div>'
    lines = [html.escape(line.rstrip(), quote=False) for line in text.split('\n')]
    return '<div class="ocr-text">%s</div>' % '<br>\n'.join(lines)


def manual_ref_items(items):
    rendered = []
    for item in items or []:
        label = item.get('label') or item.get('id') or '手册条目'
        text = item.get('text') or ''
        text_html = html.escape(text).replace('\n', '<br>')
        kind = KIND_LABELS.get(item.get('kind'), item.get('kind') or '引用')
        id_attr = ''
        if item.get('anchor'):
            id_attr = ' id="%s"' % html.escape(item['anchor'], quote=True)
        rendered.append(
            '<li%s class="manual-ref-item" data-kind="%s"><span class="ref-kind">%s</span>'
            '<a href="%s">%s</a><br><span class="ref-text">%s</span></li>' % (
                id_attr,
                html.escape(item.get('kind') or '', quote=True),
                html.escape(kind),
                html.escape(item.get('href') or '', quote=True),
                html.escape(label),
                text_html,
            )
        )
    return rendered


def manual_refs_md(page, items):
    if not items:
        return ''
    return '\n'.join([
        '<!-- MANUAL-REFS:p%04d -->' % page,
        '<div class="manual-refs"><strong>手册使用本页</strong><ul>%s</ul></div>' % ''.join(
            manual_ref_items(items)
        ),
    ])


def manual_refs_html(page, items):
    if not items:
        return ''
    return '<div class="manual-refs" id="manual-refs-p%04d"><strong>手册使用本页</strong><ul>%s</ul></div>' % (
        page, ''.join(manual_ref_items(items))
    )


def page_links(pages):
    picks = sorted({int(page) for page in pages})
    return ' '.join('[p.%d](#p%04d)' % (page, page) for page in picks)


def book_header(book, index_row, archive_pages, duplicate_of=None, canonical_title=None):
    title = book['title']
    lines = ['# ' + title, '']
    lines.append('> **PDF 文件**：`%s`  ' % book['file'])
    lines.append('> **总页数**：%d  ' % book['pages'])
    lines.append('> **引用页**：%d' % len(archive_pages))
    if duplicate_of:
        lines.append('> **版本**：`%s` 是《%s》的重复扫描本。' % (
            book['file'], canonical_title or duplicate_of
        ))
    lines.extend([
        '',
        '**快速跳页**：' + page_links(archive_pages),
        '',
        '---',
        '',
    ])
    return '\n'.join(lines)


def page_section(book, page, image_rel, ocr_row, manual_refs=None):
    alt = escape_alt('%s PDF p.%d（整页影印）' % (book['title'], page))
    return '\n'.join([
        '<!-- PAGE:%d -->' % page,
        '<a id="p%04d"></a>' % page,
        '## PDF p.%d' % page,
        '',
        '![%s](%s)' % (alt, image_rel),
        '',
        manual_refs_md(page, manual_refs),
        '',
        ocr_html(ocr_row),
        '',
        '---',
        '',
    ])


def page_html(book, page, image_rel, ocr_row, image_size, manual_refs=None):
    alt = html.escape('%s PDF p.%d（整页影印）' % (book['title'], page), quote=True)
    image = html.escape(image_rel, quote=True)
    return '\n'.join([
        '<section class="book-page" id="p%04d">' % page,
        '<h2>PDF p.%d</h2>' % page,
        '<a class="page-image" href="%s" target="_blank" rel="noopener" title="打开原尺寸图"><img loading="lazy" decoding="async" width="%d" height="%d" src="%s" alt="%s"></a>' % (
            image, image_size[0], image_size[1], image, alt
        ),
        manual_refs_html(page, manual_refs),
        ocr_html(ocr_row),
        '</section>',
        '',
    ])


def book_html(book, index_row, ocr_pages, image_prefix, image_sizes,
              archive_pages, duplicate_of=None, canonical_title=None, page_annotations=None):
    jump = ''.join('<a href="#p%04d">p.%d</a>' % (page, page)
                   for page in archive_pages)
    title = html.escape(book['title'])
    source = html.escape(book['file'])
    duplicate = ''
    if duplicate_of:
        duplicate = '<p><b>版本：</b>本文件是《%s》的重复扫描本。</p>' % html.escape(canonical_title or duplicate_of)
    body = '\n'.join(page_html(
                         book, page, image_prefix + page_image_name(page),
                         ocr_pages[page], image_sizes[page],
                         (page_annotations or {}).get(str(page), [])
                     )
                     for page in archive_pages)
    return '''<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#f9f9f8"><title>%s</title><style>%s</style></head>
<body><div class="layout"><aside><b>%s</b><div class="meta">%d 页 / %d 个引用页</div><div class="jump">%s</div><a class="back" href="index.html">返回教材总览</a><a class="back" href="../和声学手册.html">返回理论手册</a></aside>
<main><header class="book-head"><h1>%s</h1><p><b>PDF 文件：</b>%s</p><p><b>总页数：</b>%d　<b>引用页：</b>%d</p>%s</header>
%s</main></div></body></html>''' % (
        title, BOOK_CSS, title, book['pages'], len(archive_pages), jump,
        title, source, book['pages'], len(archive_pages), duplicate, body
    )


def render_page(doc, page_number, output_path, force=False):
    if not force and os.path.exists(output_path) and os.path.getsize(output_path) >= MIN_IMAGE_BYTES:
        return False
    import fitz
    page = doc[page_number - 1]
    rect = page.rect
    scale = min(MAX_SCALE, MAX_WIDTH / max(1.0, rect.width), MAX_HEIGHT / max(1.0, rect.height))
    pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), colorspace=fitz.csRGB, alpha=False)
    payload = pix.tobytes('jpeg', jpg_quality=JPEG_QUALITY)
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    tmp = output_path + '.tmp'
    with open(tmp, 'wb') as handle:
        handle.write(payload)
    os.replace(tmp, output_path)
    return True


def image_size(path):
    from PIL import Image
    with Image.open(path) as image:
        return image.size


def build_one(book, index_row, ocr_pages, duplicate_of=None, canonical=None,
              force=False, page_annotations=None, annotations_only=False,
              source_dir=None):
    canonical_id = duplicate_of or book['id']
    image_dir = os.path.join(ASSETS_DIR, canonical_id)
    markdown_path = os.path.join(BOOKS_DIR, book['id'] + '.md')
    html_path = os.path.join(BOOKS_DIR, book['id'] + '.html')
    pdf_path = os.path.join(source_dir or SOURCE_DIR, book['file'])
    annotation_pages = sorted({int(page) for page in (page_annotations or {})})
    required_ocr_pages = set(annotation_pages) if annotation_pages else set(range(1, book['pages'] + 1))
    if not required_ocr_pages.issubset(set(ocr_pages)):
        missing = sorted(required_ocr_pages - set(ocr_pages))
        raise RuntimeError('%s OCR page mismatch: missing=%s' % (book['id'], missing[:8]))
    extra = sorted(set(ocr_pages) - set(range(1, book['pages'] + 1)))
    if extra:
        raise RuntimeError('%s OCR page mismatch: extra=%s' % (book['id'], extra[:8]))

    archive_pages = annotation_pages or list(range(1, book['pages'] + 1))
    if not duplicate_of:
        if annotations_only:
            missing = [page for page in archive_pages
                       if not os.path.exists(os.path.join(image_dir, page_image_name(page)))]
            if missing:
                raise RuntimeError('%s missing page images: %s' % (book['id'], missing[:8]))
        else:
            import fitz
            if not os.path.exists(pdf_path):
                raise RuntimeError('missing PDF: ' + pdf_path)
            doc = fitz.open(pdf_path)
            try:
                if doc.page_count != book['pages']:
                    raise RuntimeError('%s PDF page count changed: %s != %s' % (book['id'], doc.page_count, book['pages']))
                rendered = 0
                for page in archive_pages:
                    output_path = os.path.join(image_dir, page_image_name(page))
                    if render_page(doc, page, output_path, force=force):
                        rendered += 1
                    if page == archive_pages[-1]:
                        print('[%s] %d cited pages (rendered %d)' % (book['id'], len(archive_pages), rendered), flush=True)
            finally:
                doc.close()
    else:
        missing = [page for page in range(1, book['pages'] + 1)
                   if not os.path.exists(os.path.join(image_dir, page_image_name(page)))]
        if missing:
            raise RuntimeError('duplicate %s missing canonical images: %s' % (book['id'], missing[:8]))

    title = canonical['title'] if canonical else book['title']
    parts = [book_header(book, index_row, archive_pages, duplicate_of=duplicate_of, canonical_title=title)]
    for page in archive_pages:
        image_rel = '../assets/books/%s/%s' % (canonical_id, page_image_name(page))
        parts.append(page_section(
            book, page, image_rel, ocr_pages[page],
            (page_annotations or {}).get(str(page), [])
        ))
    write_text(markdown_path, '\n'.join(parts))
    image_prefix = '../assets/books/%s/' % canonical_id
    image_sizes = {
        page: image_size(os.path.join(image_dir, page_image_name(page)))
        for page in archive_pages
    }
    write_text(html_path, book_html(
        book, index_row, ocr_pages, image_prefix, image_sizes,
        archive_pages,
        duplicate_of=duplicate_of, canonical_title=title,
        page_annotations=page_annotations
    ))

    image_bytes = sum(
        os.path.getsize(os.path.join(image_dir, page_image_name(page)))
        for page in archive_pages
    )
    return {
        'id': book['id'],
        'title': book['title'],
        'file': book['file'],
        'pages': book['pages'],
        'archivePages': len(archive_pages),
        'citedPages': archive_pages,
        'priority': book.get('priority', 999),
        'markdown': 'books/' + book['id'] + '.md',
        'html': 'books/' + book['id'] + '.html',
        'imageDir': 'assets/books/' + canonical_id,
        'imagePattern': 'p%04d.jpg',
        'imageBytes': image_bytes,
        'ocrMeanConfidence': index_row.get('mean_conf'),
        'duplicateOf': duplicate_of or None,
        'canonicalTitle': title if duplicate_of else None,
    }


def build_plan(books_meta):
    plan = []
    for book in books_meta['books']:
        plan.append((book, None, None))
    by_id = {book['id']: book for book in books_meta['books']}
    for duplicate in books_meta.get('duplicates', []):
        canonical_id = duplicate['same_as']
        canonical = by_id[canonical_id]
        dup = {
            'id': canonical_id + '_duplicate',
            'title': canonical['title'] + '（重复扫描本）',
            'file': duplicate['file'],
            'pages': canonical['pages'],
            'kind': canonical.get('kind', ''),
            'unique': False,
        }
        plan.append((dup, canonical_id, canonical))
    return plan


def build_index(results, books_meta):
    total_cited = sum(item['archivePages'] for item in results)
    total_source_pages = sum(item['pages'] for item in results)
    lines = [
        '# 和声学教材 / 引用页',
        '',
        '> %d 种教材，%d 个引用页，%d 个总页。' % (len(results), total_cited, total_source_pages),
        '',
        '| # | 教材 | 引用页 | 总页数 | Markdown |',
        '| --- | --- | ---: | ---: | --- |',
    ]
    for number, item in enumerate(results, 1):
        lines.append('| %d | %s | %d | %d | [打开](%s) |' % (
            number, item['title'], item['archivePages'], item['pages'],
            item['id'] + '.md'
        ))
    lines.append('')
    write_text(os.path.join(BOOKS_DIR, 'README.md'), '\n'.join(lines))
    index_css = r'''
*{box-sizing:border-box}body{margin:0;background:var(--theme-bg);color:var(--theme-text);font:15px/1.7 var(--font-ui)}
a{color:var(--theme-gold);text-decoration:none}a:hover{text-decoration:underline}.wrap{width:min(calc(100% - 40px),1080px);margin:0 auto;padding:28px 0 56px}
.top{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;padding-bottom:18px;border-bottom:.5px solid var(--theme-line-strong)}h1{margin:0 0 6px;font-size:32px;line-height:1.2;letter-spacing:-.025em}.lead{margin:0;color:var(--theme-muted);font-size:15px}
.back{font-size:12px;color:var(--theme-gold);white-space:nowrap;padding:4px 0}
.grid{display:block}.book{border-bottom:.5px solid var(--theme-line);padding:18px 0;min-width:0}.book-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.book h2{font-size:15px;line-height:1.45;margin:0;color:var(--theme-text)}.book-head span{font:12px var(--font-mono);color:var(--theme-muted);white-space:nowrap}
.pages{display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:8px}.pages a{display:inline-flex;align-items:center;min-height:28px;color:var(--theme-soft);font:12px var(--font-mono)}.pages a:hover{color:var(--theme-text)}
@media(max-width:720px){.wrap{width:calc(100% - 20px);padding-top:18px}.top{display:block}.back{display:inline-block;margin-top:10px}.book{padding:15px 0}.book-head{display:block}.book-head span{display:block;margin-top:3px}}
    '''
    cards = []
    for item in results:
        pages = ''.join('<a href="%s.html#p%04d">p.%d</a>' % (item['id'], page, page)
                        for page in item['citedPages'])
        cards.append(
            '<article class="book"><div class="book-head"><h2>%s</h2>'
            '<span>%d / %d 页</span></div>'
            '<div class="pages">%s</div></article>' % (
                html.escape(item['title']), item['archivePages'], item['pages'], pages
            )
        )
    index_html = '''<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f9f9f8"><title>和声学教材原页</title><style>%s</style></head>
<body><main class="wrap"><header class="top"><div><h1>和声学教材原页</h1><p class="lead">%d 种教材，%d 个引用页。</p></div><a class="back" href="../和声学手册.html">返回理论手册</a></header>
<section class="grid">%s</section></main></body></html>''' % (
        index_css, len(results), total_cited, ''.join(cards)
    )
    write_text(os.path.join(BOOKS_DIR, 'index.html'), index_html)


def build_public_manifest(results):
    books = [
        {
            'id': item['id'],
            'html': 'docs/' + item['html'],
            'pages': item['citedPages'],
            'pageCount': item['archivePages'],
        }
        for item in results
    ]
    payload = {
        'mode': 'public-deploy',
        'generatedAt': datetime.date.today().isoformat(),
        'source': 'docs/和声学手册.html citation anchors',
        'bookCount': len(books),
        'pageCount': sum(book['pageCount'] for book in books),
        'books': books,
    }
    write_json(PUBLIC_DEPLOY, payload)
    return payload


def load_book_annotations():
    if not os.path.exists(BOOK_ANNOTATIONS):
        raise RuntimeError(
            'missing reverse-reference data: %s (run tools/build_docs.py first)' % BOOK_ANNOTATIONS
        )
    payload = read_json(BOOK_ANNOTATIONS)
    return payload.get('books', {})


def build_all(books_meta, index_rows, selected=None, workers=4, force=False,
              annotations_only=False, source_dir=None):
    plan = [item for item in build_plan(books_meta) if not item[1]]
    index_by_id = {row['id']: row for row in index_rows}
    if selected:
        plan = [item for item in plan if item[0]['id'] in selected]
    if not plan:
        raise RuntimeError('no books selected')
    os.makedirs(BOOKS_DIR, exist_ok=True)
    os.makedirs(ASSETS_DIR, exist_ok=True)
    annotations = load_book_annotations()

    ocr_cache = {}
    for book, duplicate_of, _ in plan:
        canonical_id = duplicate_of or book['id']
        if canonical_id not in ocr_cache:
            ocr_cache[canonical_id] = load_ocr(canonical_id)
    results = []
    started = time.time()
    unique_plan = plan
    duplicate_plan = []
    if workers <= 1 or len(unique_plan) <= 1:
        for book, duplicate_of, canonical in unique_plan:
            ocr = ocr_cache[book['id']]
            results.append(build_one(
                book, index_by_id[book['id']], ocr, force=force,
                page_annotations=annotations.get(book['id'], {}),
                annotations_only=annotations_only, source_dir=source_dir
            ))
    else:
        with concurrent.futures.ProcessPoolExecutor(max_workers=workers) as pool:
            future_map = {}
            for book, _, _ in unique_plan:
                future = pool.submit(
                    build_one, book, index_by_id[book['id']], ocr_cache[book['id']],
                    force=force, page_annotations=annotations.get(book['id'], {}),
                    annotations_only=annotations_only, source_dir=source_dir
                )
                future_map[future] = book['id']
            for future in concurrent.futures.as_completed(future_map):
                result = future.result()
                results.append(result)
                print('finished %s in %.1fs' % (result['id'], time.time() - started), flush=True)
    for book, duplicate_of, canonical in duplicate_plan:
        results.append(build_one(
            book, index_by_id[duplicate_of], ocr_cache[duplicate_of],
            duplicate_of=duplicate_of, canonical=canonical, force=force,
            page_annotations=annotations.get(duplicate_of, {}),
            annotations_only=annotations_only
        ))
    results.sort(key=lambda item: (item['duplicateOf'] is not None, item['priority'], item['id']))
    return results


def check_all(books_meta):
    plan = [item for item in build_plan(books_meta) if not item[1]]
    problems = []
    total_pages = 0
    total_images = 0
    annotated_pages = 0
    total_refs = 0
    annotations = {}
    if not os.path.exists(BOOK_ANNOTATIONS):
        problems.append('missing reverse-reference data ' + BOOK_ANNOTATIONS)
    else:
        annotations = read_json(BOOK_ANNOTATIONS).get('books', {})
    if not os.path.exists(MANUAL_HTML):
        problems.append('missing manual html ' + MANUAL_HTML)
        manual_text = ''
    else:
        manual_text = open(MANUAL_HTML, encoding='utf-8').read()
    manual_ids = set(re.findall(r'id="([^"]+)"', manual_text))
    known_books = {duplicate_of or book['id'] for book, duplicate_of, _ in plan}
    for book_id in annotations:
        if book_id not in known_books:
            problems.append('reverse references cite unknown book ' + book_id)

    for book, duplicate_of, canonical in plan:
        canonical_id = duplicate_of or book['id']
        md_path = os.path.join(BOOKS_DIR, book['id'] + '.md')
        html_path = os.path.join(BOOKS_DIR, book['id'] + '.html')
        if not os.path.exists(md_path):
            problems.append('missing markdown ' + md_path)
            continue
        if not os.path.exists(html_path):
            problems.append('missing html ' + html_path)
        text = open(md_path, encoding='utf-8').read()
        page_annotations = annotations.get(canonical_id, {})
        expected_pages = sorted(int(page) for page in page_annotations)
        markers = [int(x) for x in re.findall(r'<!-- PAGE:(\d+) -->', text)]
        if markers != expected_pages:
            problems.append('%s page markers mismatch' % book['id'])
        image_refs = re.findall(r'!\[[^\]]*\]\((\.\./assets/books/[^)]+)\)', text)
        if len(image_refs) != len(expected_pages):
            problems.append('%s image refs %d != %d' % (
                book['id'], len(image_refs), len(expected_pages)))
        html_text = ''
        if os.path.exists(html_path):
            html_text = open(html_path, encoding='utf-8').read()
            if len(re.findall(r'<section class="book-page" id="p[0-9]{4}">', html_text)) != len(expected_pages):
                problems.append('%s html page sections mismatch' % book['id'])
            if 'html{scroll-behavior:auto}' not in html_text:
                problems.append('%s html does not use immediate page jumps' % book['id'])
            dimensioned = len(re.findall(
                r'<img loading="lazy" decoding="async" width="\d+" height="\d+"', html_text
            ))
            if dimensioned != len(expected_pages):
                problems.append('%s html image dimensions %d != %d' % (
                    book['id'], dimensioned, len(expected_pages)
                ))
            if '.manual-refs{' not in html_text:
                problems.append('%s html is missing manual-reference styles' % book['id'])
        for ref in image_refs:
            path = os.path.normpath(os.path.join(BOOKS_DIR, ref))
            if not os.path.exists(path) or os.path.getsize(path) < MIN_IMAGE_BYTES:
                problems.append('%s invalid image %s' % (book['id'], ref))
                break

        md_sections = {
            int(page): body for page, body in re.findall(
                r'<!-- PAGE:(\d+) -->(.*?)(?=<!-- PAGE:|\Z)', text, re.S
            )
        }
        html_sections = {
            page: body for page, body in re.findall(
                r'<section class="book-page" id="(p[0-9]{4})">(.*?)</section>',
                html_text, re.S
            )
        }
        for page_key, items in page_annotations.items():
            try:
                page = int(page_key)
            except (TypeError, ValueError):
                problems.append('%s has a non-numeric annotation page %r' % (canonical_id, page_key))
                continue
            if not 1 <= page <= book['pages']:
                problems.append('%s annotation page %d is outside the book' % (canonical_id, page))
                continue
            if not isinstance(items, list) or not items:
                problems.append('%s p.%d has an empty annotation list' % (canonical_id, page))
                continue
            page_tag = 'p%04d' % page
            annotated_pages += 1
            total_refs += len(items)
            section = md_sections.get(page, '')
            if '<!-- MANUAL-REFS:%s -->' % page_tag not in section:
                problems.append('%s markdown p.%d lacks manual references' % (book['id'], page))
            elif section.count('class="manual-ref-item"') != len(items):
                problems.append('%s markdown p.%d manual refs count mismatch' % (book['id'], page))
            html_section = html_sections.get(page_tag, '')
            if 'id="manual-refs-%s"' % page_tag not in html_section:
                problems.append('%s html p.%d lacks manual references' % (book['id'], page))
            elif html_section.count('class="manual-ref-item"') != len(items):
                problems.append('%s html p.%d manual refs count mismatch' % (book['id'], page))
            for item in items:
                for field in ('kind', 'id', 'label', 'text', 'href'):
                    if not isinstance(item.get(field), str) or not item[field].strip():
                        problems.append('%s p.%d has an incomplete annotation item' % (canonical_id, page))
                        break
                if item.get('kind') not in KIND_LABELS:
                    problems.append('%s p.%d has unknown annotation kind %r' % (
                        canonical_id, page, item.get('kind')
                    ))
                href = item.get('href') or ''
                prefix = '../和声学手册.html#'
                if not href.startswith(prefix):
                    problems.append('%s p.%d has invalid manual href %s' % (canonical_id, page, href))
                    continue
                target = href[len(prefix):]
                if target not in manual_ids:
                    problems.append('%s p.%d references missing manual anchor %s' % (
                        canonical_id, page, target
                    ))
        total_pages += book['pages']
        total_images += len(image_refs)
    if not os.path.exists(os.path.join(BOOKS_DIR, 'README.md')):
        problems.append('missing books README')
    if not os.path.exists(os.path.join(BOOKS_DIR, 'index.html')):
        problems.append('missing books index HTML')
    if problems:
        raise RuntimeError('archive check failed:\n' + '\n'.join(problems[:40]))
    print('verified %d markdown books, %d page entries, %d page-image references, '
          '%d annotated pages, %d reverse links' % (
        len(plan), total_pages, total_images, annotated_pages, total_refs
    ))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--book', default='', help='comma-separated book ids')
    parser.add_argument('--workers', type=int, default=4)
    parser.add_argument('--force', action='store_true', help='re-render existing page images')
    parser.add_argument('--annotations-only', action='store_true',
                        help='rebuild Markdown/HTML from existing images and OCR; no PyMuPDF needed')
    parser.add_argument('--source-dir', default='', help='directory containing the source PDFs')
    parser.add_argument('--check', action='store_true', help='verify Markdown and images without building')
    args = parser.parse_args()
    books_meta = read_json(BOOKS_JSON)
    index_rows = read_json(INDEX_JSON)
    if args.check:
        check_all(books_meta)
        return
    selected = {item.strip() for item in args.book.split(',') if item.strip()} or None
    results = build_all(books_meta, index_rows, selected=selected, workers=args.workers,
                        force=args.force, annotations_only=args.annotations_only,
                        source_dir=args.source_dir or None)
    if selected:
        print('built %d selected book(s)' % len(results))
        return
    build_index(results, books_meta)
    public_manifest = build_public_manifest(results)
    payload = {
        'version': 1,
        'generatedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
        'note': 'Per-page facsimile images plus OCR text; physical PDF pagination.',
        'settings': {
            'maxScale': MAX_SCALE,
            'maxWidth': MAX_WIDTH,
            'maxHeight': MAX_HEIGHT,
            'jpegQuality': JPEG_QUALITY,
        },
        'totals': {
            'pdfs': len(results),
            'uniqueBooks': sum(1 for item in results if not item['duplicateOf']),
            'uniquePages': sum(item['pages'] for item in results),
            'archivePages': sum(item['archivePages'] for item in results),
            'uniquePageImages': sum(item['archivePages'] for item in results),
        },
        'books': results,
    }
    write_json(ARCHIVE_JSON, payload)
    print('books:', len(results), 'cited pages:', public_manifest['pageCount'],
          'images:', payload['totals']['uniquePageImages'])


if __name__ == '__main__':
    try:
        main()
    except Exception as exc:
        print('build_book_archives failed:', exc, file=sys.stderr)
        raise

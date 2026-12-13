#!/usr/bin/env python3
"""
Build the single-file Mushaf app from hafsData (Uthmani text, 604 pages / 15 lines)
and tafseerMouaser (التفسير الميسر).

Usage:  python3 src/build.py
Inputs : data/hafsData_v2-0.xlsx, data/tafseerMouaser_v03.xlsx, data/word-widths.json,
         src/index.html, src/app.css, src/app.js, fonts/AmiriQuran-Regular.ttf
Output : dist/mushaf.html  (fully offline, one file)
"""
import json, os, re, base64, collections
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = lambda *p: os.path.join(ROOT, *p)

HARAKAT = re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]')
ORNATE = re.compile('[\ufd60-\ufd65\ufd6e\ufd6f]')
AR_DIG = '٠١٢٣٤٥٦٧٨٩'


def strip_marks(s):
    return HARAKAT.sub('', s).strip()


def to_ar(n):
    return ''.join(AR_DIG[int(c)] for c in str(n))


def clean_tafsir(t):
    t = ORNATE.sub(lambda m: '«' if m.group(0) in '\ufd60\ufd6e' else '»', t)
    t = t.replace('\u200a', ' ').replace('\ufeff', '')
    return re.sub(r'[ \t]+', ' ', t).strip()


def load_widths():
    w = json.load(open(D('data', 'word-widths.json')))
    w.setdefault('__mark__', 127.9)
    return w


def read_hafs():
    wb = openpyxl.load_workbook(D('data', 'hafsData_v2-0.xlsx'), read_only=True)
    ws = wb['HafsData_2.0']
    rows = list(ws.iter_rows(values_only=True))[1:]
    out = []
    for r in rows:
        _, jozz, page, sura_no, sen, sar, ls, le, aya, text, eml = r
        out.append(dict(id=int(_), jz=int(str(jozz).strip()), p=int(page), s=int(sura_no),
                        se=sen.strip(), sa=strip_marks(sar), ls=int(ls), le=int(le),
                        a=int(aya), t=text, e=eml.strip()))
    return out


def tj_by_word(spans):
    """[[word, start, len, code], ...] -> {word: [[start, len, code], ...]} for the renderer."""
    if not spans:
        return None
    out = {}
    for w, s, l, c in spans:
        out.setdefault(str(w), []).append([s, l, c])
    return out


def read_tafsir():
    wb = openpyxl.load_workbook(D('data', 'tafseerMouaser_v03.xlsx'), read_only=True)
    ws = wb[wb.sheetnames[0]]
    rows = list(ws.iter_rows(values_only=True))[1:]
    out = {}
    for r in rows:
        if r[3] is None or r[8] is None:
            continue
        s, a, taf = int(r[3]), int(r[8]), r[11]
        out[(s, a)] = clean_tafsir(taf or '')
    return out


def split_prop(n, free):
    """Split n words over len(free) lines, proportional to free width, min 1 each."""
    k = len(free)
    if n <= 0:
        return [0] * k
    if n < k:
        idx = sorted(range(k), key=lambda i: -free[i])[:n]
        return [1 if i in idx else 0 for i in range(k)]
    base = [1] * k
    rem = n - k
    tot = sum(free)
    w = [f / tot for f in free] if tot > 0 else [1.0 / k] * k
    raw = [rem * x for x in w]
    add = [int(x) for x in raw]
    left = rem - sum(add)
    order = sorted(range(k), key=lambda i: -(raw[i] - add[i]))
    for i in range(left):
        add[order[i]] += 1
    return [base[i] + add[i] for i in range(k)]


def layout(rows, W):
    """Place each aya's words on its line_start..line_end lines.

    Even split first, then redistribute each aya's words in proportion to the free
    width left on its lines, so every line ends up as full as the data allows."""
    SPACE = W['__space__']
    MARK = W['__mark__']
    for r in rows:
        toks = r['t'].split()
        r['num'] = toks[-1]
        r['words'] = toks[:-1]
        r['w'] = [W[x] for x in r['words']]

    textlines = sorted({L for r in rows for L in range(r['ls'], r['le'] + 1)})
    total = 0.0
    for r in rows:
        total += sum(r['w']) + SPACE * max(0, len(r['words']) - 1) + MARK
    T = total / len(textlines)

    by = {r['id']: r for r in rows}
    order = [r['id'] for r in rows]
    alloc = {}
    for aid in order:
        r = by[aid]
        k = r['le'] - r['ls'] + 1
        alloc[aid] = split_prop(len(r['words']), [1.0] * k)

    def line_width(L, exclude=None):
        w = 0.0
        nw = 0
        for aid in order:
            r = by[aid]
            if L < r['ls'] or L > r['le'] or aid == exclude:
                continue
            idx = L - r['ls']
            c = alloc[aid][idx]
            if not c:
                continue
            start = sum(alloc[aid][:idx])
            for k in range(start, start + c):
                w += r['w'][k]
            nw += c
            if start + c == len(r['words']):
                w += MARK
        return w + SPACE * max(0, nw - 1)

    for _ in range(25):
        for aid in order:
            r = by[aid]
            k = r['le'] - r['ls'] + 1
            if k == 1:
                continue
            free = [max(0.0, T - line_width(r['ls'] + i, exclude=aid)) for i in range(k)]
            alloc[aid] = split_prop(len(r['words']), free)

    lines = {}
    for L in textlines:
        segs = []
        for aid in order:
            r = by[aid]
            if L < r['ls'] or L > r['le']:
                continue
            idx = L - r['ls']
            c = alloc[aid][idx]
            if not c:
                continue
            start = sum(alloc[aid][:idx])
            segs.append([aid, start, start + c, 1 if start + c == len(r['words']) else 0])
        lines[L] = segs

    widths = [line_width(L) for L in textlines]
    if min(widths) <= 0:
        raise SystemExit('layout error on page %d: empty line' % rows[0]['p'])
    for aid in order:
        if sum(alloc[aid]) != len(by[aid]['words']):
            raise SystemExit('layout error: aya %d word count' % aid)
    return lines, textlines, max(widths)


def build():
    W = load_widths()
    hafs = read_hafs()
    taf = read_tafsir()
    cn = json.load(open(D('data', 'cn-map.json'), encoding='utf-8'))
    tj = json.load(open(D('data', 'tajweed-map.json'), encoding='utf-8'))
    missing = [a['id'] for a in hafs if (a['s'], a['a']) not in taf]
    if missing:
        print('WARN tafsir missing for %d ayas' % len(missing))

    pages = collections.defaultdict(list)
    for a in hafs:
        pages[a['p']].append(a)

    ayas_out, pages_out, pmeta, pmax, pn = [], [], [], [], []
    for p in range(1, 605):
        rows = sorted(pages[p], key=lambda r: r['id'])
        lines, textlines, maxw = layout(rows, W)
        slots = [None] * 15
        for L in textlines:
            slots[L - 1] = ['t', lines[L]]
        # sura headings sit in the empty lines the data leaves above an aya 1
        for r in rows:
            if r['a'] != 1:
                continue
            L = r['ls']
            above = 0
            while L - 1 - above >= 1 and slots[L - 2 - above] is None:
                above += 1
            if above >= 2:
                slots[L - 3] = ['h', r['s']]
                slots[L - 2] = ['b', r['s']]
            elif above == 1:
                slots[L - 2] = ['h', r['s']] if r['s'] in (1, 9) else ['hb', r['s']]
        pages_out.append(slots)
        pmeta.append([rows[0]['s'], rows[0]['jz']])
        pmax.append(round(maxw, 1))
        pn.append(len(textlines))

    suras = {}
    jozz = {}
    for a in hafs:
        s = suras.setdefault(a['s'], dict(n=a['s'], ar=a['sa'], en=a['se'], p=a['p'], ayas=0))
        s['ayas'] += 1
        jozz.setdefault(a['jz'], dict(n=a['jz'], p=a['p'], s=a['s'], a=a['a']))
        ayas_out.append([a['s'], a['a'], a['p'], a['words'], a['e'],
                         taf.get((a['s'], a['a']), ''),
                         cn.get('%d:%d' % (a['s'], a['a']), ''),
                         tj_by_word(tj.get('%d:%d' % (a['s'], a['a'])))])

    data = dict(
        meta=dict(pages=604, lines=15, ayas=len(hafs)),
        suras=[[s['n'], s['ar'], s['en'], s['p'], s['ayas']] for s in sorted(suras.values(), key=lambda x: x['n'])],
        jozz=[[j['n'], j['p'], j['s'], j['a']] for j in sorted(jozz.values(), key=lambda x: x['n'])],
        pmeta=pmeta,
        pmax=pmax,
        pn=pn,
        ayas=ayas_out,
        pages=pages_out,
    )

    js = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    faces = []
    for fam, fn in (('HafsV20', 'UthmanicHafsV20.ttf'), ('TN1', 'UthmanTN1.ttf'),
                    ('TN1B', 'UthmanTN1B.ttf'), ('AmiriQuran', 'AmiriQuran-Regular.ttf')):
        b = base64.b64encode(open(D('fonts', fn), 'rb').read()).decode()
        faces.append("@font-face{font-family:'%s';src:url(data:font/ttf;base64,%s) format('truetype');"
                     "font-weight:400;font-style:normal;font-display:block}" % (fam, b))
    faces = '\n'.join(faces)

    tpl = open(D('src', 'index.html')).read()
    css = open(D('src', 'app.css')).read()
    app = open(D('src', 'app.js')).read()
    html = (tpl.replace('/*__CSS__*/', css)
               .replace('/*__APP__*/', app)
               .replace('/*__FONTS__*/', faces)
               .replace('"__DATA__"', js))
    os.makedirs(D('dist'), exist_ok=True)
    open(D('dist', 'mushaf.html'), 'w').write(html)
    print('ayas %d  pages %d  html %.2f MB  tafsir chars %d  text chars %d'
          % (len(hafs), len(pages_out), len(html.encode()) / 1e6,
             sum(len(t) for t in taf.values()), sum(len(a['t']) for a in hafs)))


if __name__ == '__main__':
    build()

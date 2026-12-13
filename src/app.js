(function () {
'use strict';

var AY = D.ayas, PG = D.pages, SUR = D.suras, JZ = D.jozz, PM = D.pmeta, PMAX = D.pmax, PN = D.pn;
var AR = '٠١٢٣٤٥٦٧٨٩', PAGES = 604;
var HR = 1.90;
var FONTS = [
  { id: 'hafs', fam: 'HafsV20', ar: 'عثماني حفص (مجمع الملك فهد)', en: 'Uthmanic Hafs (KFGQPC)' },
  { id: 'tn1', fam: 'TN1', ar: 'عثمان طه ناسخ', en: 'Uthman Taha Naskh' },
  { id: 'tn1b', fam: 'TN1B', ar: 'عثمان طه ناسخ عريض', en: 'Uthman Taha Naskh Bold' },
  { id: 'amiri', fam: 'AmiriQuran', ar: 'أميري قرآن', en: 'Amiri Quran' }
];
var HRC = {};
function fontById(id) {
  for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) return FONTS[i];
  return FONTS[0];
}
function curFont() { return fontById(S.font); }
function applyFont() {
  var f = curFont();
  document.documentElement.style.setProperty('--quran-font', "'" + f.fam + "','AmiriQuran',serif");
}
function inkRatio(fam) {
  if (HRC[fam]) return HRC[fam];
  var r = 1.9;
  try {
    var c = document.createElement('canvas').getContext('2d');
    c.font = '100px "' + fam + '"';
    var m = c.measureText('صِرَٰطَ ٱلَّذِينَ أَنۡعَمۡتَ عَلَيۡهِمۡ غَيۡرِ ٱلۡمَغۡضُوبِ عَلَيۡهِمۡ وَلَا ٱلضَّآلِّينَ۝٧');
    var v = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 100;
    if (v > 0.8 && v < 4) r = v;
  } catch (e) {}
  HRC[fam] = r * 1.03;
  return HRC[fam];
}                     // Amiri Quran ink height / font-size (measured)
var $ = function (s) { return document.querySelector(s); };
var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
var ar = function (n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); };
var ui = function (n) { return S.lang === 'en' ? String(n) : ar(n); };

var STR = {
  ar: { index: 'الفهرس', suras: 'السور', jozz: 'الأجزاء', search: 'بحث', marks: 'العلامات',
    settings: 'الإعدادات', tafsir: 'التفسير الميسر', page: 'صفحة', jump: 'انتقل إلى صفحة',
    go: 'انتقال', ph: 'اكتب كلمة أو جزء آية…', none: 'لا توجد نتائج', results: 'نتيجة',
    noMarks: 'لا علامات بعد. اضغط أيقونة العلامة لحفظ الصفحة الحالية.',
    addedMark: 'تمت إضافة العلامة', removedMark: 'تمت إزالة العلامة', language: 'اللغة',
    night: 'الوضع الليلي', pageSize: 'حجم الصفحة', tafsirSize: 'حجم التفسير', close: 'إغلاق',
    sura: 'سورة', aya: 'آية', juz: 'الجزء', noTafsir: 'لا يوجد تفسير مسجّل لهذه الآية.',
    notCovered: 'هذه الترجمة لا تغطي هذه السورة.',
    sources: 'المصادر والمراجع', view: 'عرض', srcNote: 'كل ترجمة معروضة هنا مذكورة بمترجمها وناشرها ومصدرها.',
    dbMissing: 'قاعدة التراجم والتفسير غير محمّلة. ضع ملف mushaf.db في نفس مجلد هذا الملف ثم أعد الفتح، أو اختر الملف يدوياً.',
    dbPick: 'اختيار ملف mushaf.db', dbOk: 'تم تحميل قاعدة التراجم', dbBad: 'تعذّر قراءة هذا الملف.',
    resumed: 'متابعة القراءة من صفحة', searchHint: 'البحث يعمل بدون تشكيل ولا همزات: اكتب «الرحمن» أو «القران».',
    markAya: 'علامة على هذه الآية', unmarkAya: 'إزالة العلامة', reading: 'المصحف', tapAya: 'اضغط أي آية لعرض تفسيرها', quranFont: 'خط المصحف',
    tafsirTab: 'التفسير الميسر', copy: 'نسخ', copied: 'تم النسخ', cnSize: 'حجم الصينية',
    tj: 'تجويد', tjLegend: 'دليل ألوان التجويد', tjOn: 'عرض ألوان التجويد', rule: 'الحكم', frame: 'إطار الصفحة',
    keyIntro: 'ألوان التجويد كما في مفتاح المصحف المطبوع: أحمر للمدود، وأخضر للغنة والإخفاء والإقلاب والإدغام، وأزرق للقلقلة، ورمادي لما لا يُلفظ.',
    about: 'نص المصحف من ملف hafsData (6236 آية، 604 صفحات). التفسير الميسر من مجمع الملك فهد. الخطوط: عثماني حفص وعثمان طه من مجمع الملك فهد لطباعة المصحف الشريف (رخصة مجانية للاستخدام والتوزيع بدون تعديل)، وأميري قرآن برخصة OFL 1.1.' },
  en: { index: 'Index', suras: 'Suras', jozz: 'Juz', search: 'Search', marks: 'Bookmarks',
    settings: 'Settings', tafsir: 'Al-Muyassar Tafsir', page: 'Page', jump: 'Go to page',
    go: 'Go', ph: 'Type a word or part of an ayah…', none: 'No results', results: 'results',
    noMarks: 'No bookmarks yet. Use the bookmark icon to save the current page.',
    addedMark: 'Bookmark added', removedMark: 'Bookmark removed', language: 'Language',
    night: 'Night mode', pageSize: 'Page size', tafsirSize: 'Tafsir size', close: 'Close',
    sura: 'Sura', aya: 'Ayah', juz: 'Juz', noTafsir: 'No tafsir recorded for this ayah.',
    notCovered: 'This translation does not cover this sura.',
    sources: 'Sources', view: 'View', srcNote: 'Every translation shown here is listed with its translator, publisher and source.',
    dbMissing: 'The tafsir and translations database is not loaded. Put mushaf.db in the same folder as this file and reopen, or choose the file manually.',
    dbPick: 'Choose mushaf.db', dbOk: 'Database loaded', dbBad: 'Could not read that file.',
    resumed: 'Resumed at page', searchHint: 'Search ignores diacritics and hamza forms: try «الرحمن» or «القران».',
    markAya: 'Bookmark this ayah', unmarkAya: 'Remove bookmark', reading: 'Mushaf', tapAya: 'Tap any ayah to read its tafsir', quranFont: 'Quran font',
    tafsirTab: 'Tafsir', copy: 'Copy', copied: 'Copied', cnSize: 'Chinese size',
    tj: 'Tajweed', tjLegend: 'Tajweed colour legend', tjOn: 'Show tajweed colours', rule: 'Rule', frame: 'Page frame',
    keyIntro: 'Tajweed colours as in the printed key: red for madd, green for ghunnah, ikhfa, iqlab and idgham, blue for qalqalah, grey for what is not pronounced.',
    about: 'Quran text from hafsData (6,236 ayahs, 604 pages). Al-Muyassar tafsir by KFGQPC. Fonts: Uthmanic Hafs and Uthman Taha Naskh by the King Fahd Glorious Quran Printing Complex (free to use and distribute, no modification), Amiri Quran under the SIL OFL 1.1. Translations: Chinese (Ma Jian), Swahili (King Fahd Complex), Indonesian (King Fahd Complex), Japanese (Saeed Sato), Hebrew (Darussalam Association, QuranEnc.com edition hebrew_darussalam) and Hindi (Azizul Haq Al-Omari, QuranEnc.com edition hindi_omari).' }
};
function T(k) { return (STR[S.lang] && STR[S.lang][k]) || STR.ar[k] || k; }

var KEY = 'mushaf.v1';
var S = { p: 1, lang: 'ar', theme: 'light', zoom: 1, tfs: 1, cn: 1, ctab: 0, clang: 'ar', lfs: { zh: 1, sw: 1 }, tj: 1, frame: 1, seenKey: 0, marks: [], hl: 0, font: 'hafs' };
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function load() {
  try {
    var o = JSON.parse(localStorage.getItem(KEY) || '{}');
    ['p', 'lang', 'theme', 'zoom', 'tfs', 'cn', 'ctab', 'clang', 'lfs', 'tj', 'frame', 'seenKey', 'marks', 'font'].forEach(function (k) { if (o[k] !== undefined) S[k] = o[k]; });
  } catch (e) {}
}

/* ---------------- text search ---------------- */
var NORMED = null, NORMED2 = null;
function normWithMap(s) {
  var out = '', map = [];
  for (var i = 0; i < s.length; i++) {
    var c = s[i], code = s.charCodeAt(i);
    if ((code >= 0x610 && code <= 0x61A) || (code >= 0x64B && code <= 0x65F) ||
        code === 0x670 || (code >= 0x6D6 && code <= 0x6ED) || code === 0x640) continue;
    if (code >= 0x671 && code <= 0x673) c = 'ا';
    else if (code === 0x622 || code === 0x623 || code === 0x625) c = 'ا';
    else if (code === 0x649) c = 'ي';
    else if (code === 0x629) c = 'ه';
    else if (code === 0x624) c = 'و';
    else if (code === 0x626) c = 'ي';
    var cc = c.charCodeAt(0);
    if (cc >= 0x621 && cc <= 0x64A) { out += c; map.push(i); }
    else if (out && out[out.length - 1] !== ' ') { out += ' '; map.push(i); }
  }
  return { n: out, map: map };
}
function norm(s) { return normWithMap(s).n.trim(); }
function buildIndex() {
  NORMED = new Array(AY.length);
  for (var i = 0; i < AY.length; i++) NORMED[i] = norm(AY[i][4] + ' ' + AY[i][3].join(' '));
}
function buildIndex2() {
  NORMED2 = new Array(AY.length);
  for (var i = 0; i < AY.length; i++) NORMED2[i] = NORMED[i].replace(/ا/g, '');
}

/* ---------------- page rendering ---------------- */
var linesEl = $('#lines'), pageEl = $('#page'), stageEl = $('#stage');
var curN = 15;

function suraName(n) { return SUR[n - 1][1]; }
function suraNameEn(n) { return SUR[n - 1][2]; }

function wordHtml(a, wi) {
  var w = a[3][wi];
  if (!S.tj || !a[7]) return w;
  var sp = a[7][wi];
  if (!sp) return w;
  var out = '', pos = 0;
  for (var i = 0; i < sp.length; i++) {
    var s = sp[i][0], l = sp[i][1], c = sp[i][2];
    if (s > pos) out += w.slice(pos, s);
    out += '<span class="tj tj' + c + '">' + w.slice(s, s + l) + '</span>';
    pos = s + l;
  }
  return out + w.slice(pos);
}

function slotHtml(slot) {
  if (!slot) return null;
  if (slot[0] === 't') {
    var out = '';
    for (var i = 0; i < slot[1].length; i++) {
      var seg = slot[1][i], a = AY[seg[0] - 1];
      var ws = a[3].slice(seg[1], seg[2]), txt, parts = [];
      for (var k = 0; k < ws.length; k++) parts.push(wordHtml(a, seg[1] + k));
      if (seg[3]) {
        // keep the marker glued to the last word of the aya so it can never start a line
        var num = ar(a[1]), last = parts.pop() || '';
        txt = (parts.length ? parts.join(' ') + ' ' : '') +
              '<span class="nw">' + last +
              '<span class="amk' + (num.length > 2 ? ' n3' : '') + '"><b>' + num + '</b></span></span>';
      } else {
        txt = parts.join(' ');
      }
      if (i) out += ' ';
      out += '<span class="aya" data-a="' + seg[0] + '">' + txt + '</span>';
    }
    return { cls: 'li', inner: '<div class="ti">' + out + '</div>' };
  }
  if (slot[0] === 'h' || slot[0] === 'hb') {
    var nm = (S.lang === 'en' ? 'Sūrat ' + suraNameEn(slot[1]) : 'سُورَةُ ' + suraName(slot[1]));
    var band = '<div class="in"><span class="nm">' + nm + '</span></div>';
    if (slot[0] === 'hb') band = '<div class="in"><span class="nm">' + nm + '</span><span style="font-size:.85em">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</span></div>';
    return { cls: 'li band', inner: band };
  }
  if (slot[0] === 'b')
    return { cls: 'li basm', inner: '<span class="bs">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</span>' };
  return null;
}

var TJ_KEY = [['#c62828', 'مدّ'], ['#1b6b3a', 'غنة وإخفاء وإدغام'], ['#1558a8', 'قلقلة'], ['#7a7a7a', 'ما لا يُلفظ']];
function buildKey() {
  var el = $('#tjKey'), h = '';
  for (var i = 0; i < TJ_KEY.length; i++)
    h += '<span class="k"><span class="d" style="background:' + TJ_KEY[i][0] + '"></span>' + TJ_KEY[i][1] + '</span>';
  el.innerHTML = h;
}
buildKey();

function render(p, hl) {
  pageEl.classList.toggle('framed', !!S.frame);
  var showKey = !!(S.tj && S.frame);
  $('#tjKey').classList.toggle('show', showKey);
  pageEl.style.paddingBottom = showKey ? '22px' : '';
  p = Math.max(1, Math.min(PAGES, p | 0));
  S.p = p; S.hl = hl || 0; save();
  var slots = PG[p - 1], meta = PM[p - 1];
  var firstT = 99, lastT = 0, i;
  for (i = 0; i < 15; i++) if (slots[i] && slots[i][0] === 't') { if (i + 1 < firstT) firstT = i + 1; if (i + 1 > lastT) lastT = i + 1; }
  var sparse = firstT > 1 && lastT < 15;

  $('#phSura').textContent = (S.lang === 'en' ? suraNameEn(meta[0]) : suraName(meta[0]));
  $('#phJozz').textContent = T('juz') + ' ' + ui(meta[1]);
  $('#phPage').textContent = ar(p);

  var html = '';
  for (i = 0; i < 15; i++) {
    var h = slotHtml(slots[i]);
    html += h ? '<div class="' + h.cls + '">' + h.inner + '</div>' : '<div class="li"></div>';
  }
  var nslots = 0;
  for (i = 0; i < 15; i++) if (slots[i]) nslots++;
  curN = sparse ? nslots : 15;
  linesEl.className = sparse ? 'sparse' : '';
  linesEl.style.gridTemplateRows = sparse ? 'repeat(' + nslots + ',1fr)' : '';
  linesEl.innerHTML = html;
  if (S.hl) {
    var el = linesEl.querySelector('.aya[data-a="' + S.hl + '"]');
    if (el) el.classList.add('hl');
  }
  sizePage();
  fit(sparse);
  updateNav();
  $('#bMark').classList.toggle('on', hasMark(p, 0));
}

function sizePage() {
  var pad = window.innerWidth <= 520 ? 6 : 16;
  var availH = window.innerHeight - $('#bar').offsetHeight - $('#nav').offsetHeight - pad * 2;
  var availW = window.innerWidth - pad * 2;
  var ph = availH, pw = ph * 17 / 24;
  if (pw > availW) { pw = availW; ph = pw * 24 / 17; }
  pw = Math.max(180, Math.floor(pw * S.zoom)); ph = Math.max(254, Math.floor(ph * S.zoom));
  pageEl.style.width = pw + 'px'; pageEl.style.height = ph + 'px';
  var key = $('#tjKey');
  if (key) key.style.fontSize = Math.max(8, Math.round(pw * 0.022)) + 'px';
}

function fit(sparse) {
  var cs = getComputedStyle(linesEl);
  var iw = linesEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  var ih = linesEl.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  if (!iw || !ih) return;
  var n = Math.max(1, curN || 15);
  var rowH = ih / n;
  var rows = linesEl.children, tis = [], i, el;
  for (i = 0; i < rows.length; i++) {
    el = rows[i].firstElementChild;
    tis.push(el && el.className.indexOf('ti') === 0 ? el : null);
  }
  // measure every line exactly, at a fixed reference size
  var probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;white-space:nowrap;line-height:1;font-family:"' + curFont().fam + '",AmiriQuran,serif;font-size:100px';
  document.body.appendChild(probe);
  var w100 = [], mx = 0;
  for (i = 0; i < tis.length; i++) {
    if (!tis[i]) { w100.push(0); continue; }
    // measure the plain text of the line (the tajweed colour spans are flattened first, they
    // do not change the rendered width but they do confuse a synthetic 100px probe)
    var cl = tis[i].cloneNode(true), tjs = cl.querySelectorAll('.tj');
    for (var q = 0; q < tjs.length; q++) tjs[q].parentNode.replaceChild(document.createTextNode(tjs[q].textContent), tjs[q]);
    probe.innerHTML = cl.innerHTML;
    var w = probe.getBoundingClientRect().width;
    w100.push(w); if (w > mx) mx = w;
  }
  document.body.removeChild(probe);
  var hr = inkRatio(curFont().fam);
  var f = mx > 0 ? Math.min(100 * iw * 0.975 / mx, rowH / hr) : rowH / hr * 0.5;
  f = Math.max(8, Math.round(f * 10) / 10);
  linesEl.style.fontSize = f + 'px';
  // The ink box has to fit, not the line box: some fonts (Amiri) put ascenders, descenders and
  // the ayah rosette outside the row's line box. Measure what each row really needs and shrink
  // until nothing overhangs, so no line can be clipped.
  for (var pass = 0; pass < 4; pass++) {
    var worst = 0;
    for (i = 0; i < rows.length; i++) {
      if (!tis[i]) continue;
      var ov = rows[i].scrollHeight - rows[i].clientHeight;
      if (ov > worst) worst = ov;
    }
    if (worst <= 1) break;
    var nf = Math.max(8, Math.round(f * (rowH - worst - 1) / rowH * 10) / 10);
    if (nf >= f) nf = Math.max(8, Math.round((f - 0.2) * 10) / 10);
    f = nf;
    linesEl.style.fontSize = f + 'px';
  }
  var lim = iw * (sparse ? 0.995 : 0.86);
  for (i = 0; i < tis.length; i++) {
    if (!tis[i]) continue;
    tis[i].classList.toggle('ctr', w100[i] * f / 100 < lim);
  }
}

function updateNav() {
  $('#navTxt').textContent = T('page') + ' ' + ui(S.p) + ' / ' + ui(PAGES);
  $('#bPrev').style.opacity = S.p > 1 ? 1 : .35;
  $('#bNext').style.opacity = S.p < PAGES ? 1 : .35;
}

/* ---------------- bookmarks ---------------- */
function hasMark(p, a) {
  for (var i = 0; i < S.marks.length; i++) if (S.marks[i].p === p && (a ? S.marks[i].a === a : true)) return true;
  return false;
}
function toggleMark(p, a) {
  for (var i = 0; i < S.marks.length; i++) {
    if (S.marks[i].p === p && S.marks[i].a === a) {
      S.marks.splice(i, 1); save(); toast(T('removedMark')); return false;
    }
  }
  S.marks.push({ p: p, s: a ? AY[a - 1][0] : 0, a: a || 0, t: Date.now() });
  S.marks.sort(function (x, y) { return x.p - y.p; });
  save(); toast(T('addedMark')); return true;
}

/* ---------------- drawer ---------------- */
var drawer = $('#drawer'), scrim = $('#scrim');
function openDrawer(tab) {
  buildPane(tab || 'sura');
  drawer.classList.add('show'); scrim.classList.add('show');
}
function closeDrawer() { drawer.classList.remove('show'); scrim.classList.remove('show'); }

function buildPane(tab) {
  var tabs = ['sura', 'jozz', 'search', 'marks'];
  tabs.forEach(function (t) {
    var el = $('#t' + t[0].toUpperCase() + t.slice(1));
    if (el) { el.classList.toggle('on', t === tab); el.textContent = T(t === 'sura' ? 'suras' : t === 'jozz' ? 'jozz' : t === 'search' ? 'search' : 'marks'); }
    var pane = $('#p' + t[0].toUpperCase() + t.slice(1));
    if (pane) pane.classList.toggle('on', t === tab);
  });
  $('#dhTitle').textContent = T('index');
  if (tab === 'sura') {
    var h = '';
    SUR.forEach(function (s) {
      h += '<button class="row" data-p="' + s[3] + '"><span class="no">' + ui(s[0]) + '</span>' +
        '<span class="tx"><b>' + s[1] + '</b><i>' + s[2] + '</i></span><span class="pg">' + ui(s[3]) + '</span></button>';
    });
    $('#pSura').innerHTML = h;
  } else if (tab === 'jozz') {
    var j = '';
    JZ.forEach(function (z) {
      j += '<button class="row" data-p="' + z[1] + '"><span class="no">' + ui(z[0]) + '</span>' +
        '<span class="tx"><b>' + T('juz') + ' ' + ui(z[0]) + '</b><i>' + SUR[z[2] - 1][2] + ' ' + ui(z[3]) + '</i></span>' +
        '<span class="pg">' + ui(z[1]) + '</span></button>';
    });
    $('#pJozz').innerHTML = j;
  } else if (tab === 'marks') {
    if (!S.marks.length) { $('#pMarks').innerHTML = '<div class="hint">' + T('noMarks') + '</div>'; }
    else {
      var m = '';
      S.marks.forEach(function (k, i) {
        var lab = k.a ? (SUR[k.s - 1][1] + ' · ' + T('aya') + ' ' + ui(k.a)) : T('page') + ' ' + ui(k.p);
        m += '<div class="row"><button class="row" style="flex:1;padding:0" data-p="' + k.p + '" data-a="' + (k.a || 0) + '">' +
          '<span class="no">' + ui(k.p) + '</span><span class="tx"><b>' + lab + '</b></span></button>' +
          '<button class="btn" data-del="' + i + '" title="' + T('unmarkAya') + '"><svg class="ic"><use href="#i-x"/></svg></button></div>';
      });
      $('#pMarks').innerHTML = m;
    }
  } else if (tab === 'search') {
    var qi = $('#q');
    try { qi.focus(); } catch (e) {}
    setTimeout(function () { try { qi.focus(); } catch (e) {} }, 50);
  }
}

/* ---------------- search ---------------- */
var searchTimer = 0;
function doSearch(q) {
  var box = $('#res');
  if (/[\u3400-\u9fff]/.test(q)) return doSearchCn(q.trim(), box);
  var nq = norm(q);
  if (nq.length < 2) { box.innerHTML = '<div class="hint">' + T('searchHint') + '</div>'; return; }
  var toks = nq.split(' ').filter(Boolean);
  var hits = searchIn(NORMED, toks);
  if (!hits.length) {                       // fallback: ignore long alefs
    if (!NORMED2) buildIndex2();
    hits = searchIn(NORMED2, toks.map(function (t) { return t.replace(/ا/g, ''); }).filter(Boolean));
  }
  hits.sort(function (a, b) { return b[1] - a[1] || a[0] - b[0]; });
  hits = hits.slice(0, 200);
  var out = '';
  for (var j = 0; j < hits.length; j++) {
    var idx = hits[j][0], a = AY[idx], src = a[4], m = normWithMap(src);
    var pos = m.n.indexOf(toks[0]);
    var oi = pos >= 0 && m.map[pos] !== undefined ? m.map[pos] : 0;
    var s0 = Math.max(0, oi - 40), s1 = Math.min(src.length, oi + 90);
    var snip = (s0 > 0 ? '…' : '') + src.slice(s0, s1) + (s1 < src.length ? '…' : '');
    var hl = snip;
    toks.forEach(function (t) {
      var re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      hl = hl.replace(re, function (x) { return '<mark>' + x + '</mark>'; });
    });
    out += '<div class="res" data-p="' + a[2] + '" data-a="' + (idx + 1) + '">' +
      '<div class="t">' + hl + '</div><div class="m"><span>' + SUR[a[0] - 1][1] + ' · ' + T('aya') + ' ' + ui(a[1]) +
      '</span><span>' + T('page') + ' ' + ui(a[2]) + '</span></div></div>';
  }
  box.innerHTML = hits.length ? out : '<div class="hint">' + T('none') + '</div>';
}

function doSearchCn(q, box) {
  if (!q.length) { box.innerHTML = '<div class="hint">' + T('searchHint') + '</div>'; return; }
  var out = '', n = 0;
  for (var i = 0; i < AY.length; i++) {
    var t = AY[i][6];
    if (!t) continue;
    var at = t.indexOf(q);
    if (at < 0) continue;
    n++;
    var s0 = Math.max(0, at - 16), s1 = Math.min(t.length, at + q.length + 30);
    var snip = (s0 > 0 ? '…' : '') + t.slice(s0, s1) + (s1 < t.length ? '…' : '');
    var hl = snip.split(q).join('<mark>' + q + '</mark>');
    var a = AY[i];
    out += '<div class="res cnres" data-p="' + a[2] + '" data-a="' + (i + 1) + '">' +
      '<div class="t">' + hl + '</div><div class="m"><span>' + SUR[a[0] - 1][1] + ' · ' + T('aya') + ' ' + ui(a[1]) +
      '</span><span>' + T('page') + ' ' + ui(a[2]) + '</span></div></div>';
    if (n >= 200) break;
  }
  box.innerHTML = n ? out : '<div class="hint">' + T('none') + '</div>';
}

function searchIn(index, toks) {
  var hits = [];
  for (var i = 0; i < AY.length; i++) {
    var n = ' ' + index[i], score = 0, ok = true;
    for (var k = 0; k < toks.length; k++) {
      var at = n.indexOf(' ' + toks[k]);
      if (at < 0) { ok = false; break; }
      var endp = at + 1 + toks[k].length;
      score += (endp >= n.length || n[endp] === ' ') ? 2 : 1;
    }
    if (ok) hits.push([i, score]);
    if (hits.length > 4000) break;
  }
  return hits;
}

/* ---------------- sheet ---------------- */
var sheet = $('#sheet'), sheetOpen = false;
function showSheet(title, html, opts) {
  opts = opts || {};
  $('#shTitle').textContent = title;
  $('#shBody').innerHTML = html;
  $('#shSteps').style.display = opts.steps ? 'flex' : 'none';
  sheet.classList.add('show'); sheetOpen = true; scrim.classList.add('show');
}
function langFactor(c) { return c === 'ar' ? S.tfs : ((S.lfs && S.lfs[c]) || 1); }
function setLangFactor(c, v) {
  v = Math.min(2.2, Math.max(.7, +(+v).toFixed(2)));
  if (c === 'ar') S.tfs = v; else { S.lfs = S.lfs || {}; S.lfs[c] = v; }
}
function sheetSize() {
  var blocks = document.querySelectorAll('#shBody .tsr,#shBody .tr');
  for (var i = 0; i < blocks.length; i++) {
    var c = blocks[i].getAttribute('data-cl') || 'ar';
    blocks[i].style.fontSize = ((c === 'ar' ? 16 : 17) * langFactor(c)) + 'px';
  }
}
function hideSheet() { sheet.classList.remove('show'); sheetOpen = false; if (!drawer.classList.contains('show')) scrim.classList.remove('show'); }

/* ---------- text database: tafsir and translations live in mushaf.db ---------- */
var TX = null, TXLANGS = [], TXERR = '', lastAid = 0;
var LANGNAME = { ar: 'تفسير ميسر', zh: '中文', sw: 'Kiswahili', id: 'Bahasa Indonesia', ja: '日本語', he2: 'עברית', hi: 'हिन्दी' };
/* every translation carries its reference: translator, publisher/edition and the exact source */
var LANGNOTE = {
  ar: { ar: 'التفسير الميسر — إصدار مجمع الملك فهد لطباعة المصحف الشريف، مأخوذ من ملف hafsData v2-0.',
        en: 'Al-Muyassar tafsir - King Fahd Complex for the Printing of the Holy Quran, taken from the hafsData v2-0 file.' },
  zh: { ar: 'الصينية: محمد ماجن (ما جيان Ma Jian)، إصدار QuranEnc «chinese_makin» v1.0.2، تحديث 2022-09-07، بإشراف مركز رواد الترجمة — النص من ملف المستخدم، مطابق لهذا الإصدار في 3954 آية حرفياً و4292 بعد تجاهل الترقيم، والباقي فروق صياغة طفيفة.',
        en: 'Chinese: Ma Jian (马坚 / Muhammad Makeen) - QuranEnc edition "chinese_makin" v1.0.2, updated 2022-09-07, developed under the Rowwad Translation Center. The text in this build comes from the user\'s own file: identical to that edition in 3,954 ayahs and in 4,292 once punctuation is ignored; the rest are minor wording variants.' },
  sw: { ar: 'السواحيلية: د. عبد الله محمد أبو بكر والشيخ ناصر خميس عبد الرحمن — مجمع الملك فهد لطباعة المصحف الشريف، المدينة المنورة، من ملف «ترجمات معاني القرآن - السواحلية» (1568 صفحة).',
        en: 'Swahili: Dr Abdalla Mohamed Abubakar and Sheikh Nassor Khamis Abdurahman - King Fahd Complex, Madinah, from his file "ترجمات معاني القرآن - السواحلية" (1,568 pages).' },
  id: { ar: 'الإندونيسية: وزارة الشؤون الدينية لجمهورية إندونيسيا — مجمع الملك فهد لطباعة المصحف الشريف، المدينة المنورة، من ملف «ترجمات معاني القرآن - الأندونيسية» (1152 صفحة).',
        en: 'Indonesian: Ministry of Religious Affairs of the Republic of Indonesia - King Fahd Complex, Madinah, from his file "ترجمات معاني القرآن - الأندونيسية" (1,152 pages).' },
  ja: { ar: 'اليابانية: سعيد ساتو (Saeed Sato) — إصدار QuranEnc «japanese_saeedsato» v1.0.13، مطابق لملفه الممسوح صفحة بصفحة.',
        en: 'Japanese: Saeed Sato - QuranEnc edition "japanese_saeedsato" v1.0.13, matched against his scanned file page by page.' },
  he2: { ar: 'العبرية: دار السلام (Darussalam Association) — المصدر QuranEnc.com، إصدار hebrew_darussalam، النص منقول كما هو دون تعديل بتاريخ 13 ديسمبر 2026، ولا ينشر المصدر رقم إصدار لهذه الترجمة. أرقام الآيات في أول كل نص جزء من المنشور الأصلي.',
         en: 'Hebrew: Darussalam Association - source QuranEnc.com, edition hebrew_darussalam, text copied unmodified on 13 December 2026; the source publishes no version number for this translation. The verse number at the start of each text is part of the published original.' },
  hi: { ar: 'الهندية: عزيز الحق العمري (Azizul Haq Al-Omari) — المصدر QuranEnc.com، إصدار hindi_omari، رقم الإصدار v1.1.5-csv.1 (آخر تحديث 2025-08-05)، النص منقول كما هو دون تعديل أو حذف، ويغطي كامل المصحف (6236 آية). المصدر لا يذكر ناشراً منفصلاً لهذا الإصدار.',
        en: 'Hindi: Azizul Haq Al-Omari - source QuranEnc.com, edition hindi_omari, version v1.1.5-csv.1 (last update 2025-08-05), text reproduced unmodified, covering the whole Quran (6,236 ayahs). The source names no separate publisher for this edition.' },
};

function txLoad(buf) {
  var db = new MushafDB(buf), rows = db.rows('texts'), map = {}, langs = {}, i, r, k;
  for (i = 0; i < rows.length; i++) {
    r = rows[i];
    k = r[0] + ':' + r[1];
    (map[k] || (map[k] = {}))[r[2]] = r[3];
    if (r[2] !== 'ar') langs[r[2]] = 1;
  }
  TX = map;
  TXLANGS = Object.keys(langs).sort();
  TXERR = '';
}
function txFetch() {
  if (typeof fetch !== 'function') { TXERR = 'missing'; return; }
  fetch('mushaf.db').then(function (r) {
    if (!r.ok) throw new Error('http ' + r.status);
    return r.arrayBuffer();
  }).then(function (b) {
    txLoad(b);
    if (lastAid && sheet.classList.contains('show')) openTafsir(lastAid);
  }).catch(function () { TXERR = 'missing'; });
}
function txPick() {
  var inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.db,application/x-sqlite3,application/octet-stream';
  inp.onchange = function () {
    var f = inp.files && inp.files[0];
    if (!f) return;
    var fr = new FileReader();
    fr.onload = function () {
      try { txLoad(fr.result); toast(T('dbOk')); if (lastAid) openTafsir(lastAid); }
      catch (e) { toast(T('dbBad')); }
    };
    fr.readAsArrayBuffer(f);
  };
  inp.click();
}
function ayaTexts(a) {
  var row = (TX && TX[a[0] + ':' + a[1]]) || {};
  var out = [{ c: 'ar', label: LANGNAME.ar, text: row.ar || '' }];
  for (var i = 0; i < TXLANGS.length; i++) {
    var c = TXLANGS[i];
    out.push({ c: c, label: LANGNAME[c] || c.toUpperCase(), text: row[c] || '' });
  }
  return out;
}

function openTafsir(aid) {
  lastAid = aid;
  var a = AY[aid - 1];
  var ayaText = a[3].join(' ') + '۝' + ar(a[1]);
  var langs = ayaTexts(a);
  var body = '<div class="tsr-aya">' + ayaText + '</div>';
  if (!TX) {
    body += '<div class="dbnote" id="dbNote">' + T('dbMissing') +
      '<div style="margin-top:10px"><button class="seg" id="shPick" style="padding:8px 14px;border-radius:9px">' + T('dbPick') + '</button></div></div>';
  }
  if (langs.length > 1) {
    body += '<div class="shseg" id="shTabs">';
    for (var li = 0; li < langs.length; li++) body += '<button type="button" data-cl="' + langs[li].c + '">' + langs[li].label + '</button>';
    body += '</div>';
  }
  body += '<div id="shNote" class="langnote" style="display:none"></div>';
  for (li = 0; li < langs.length; li++) {
    var L = langs[li], cls = L.c === 'ar' ? 'tsr' : 'tr ' + L.c, rtl = (L.c === 'he2');
    var txt;
    if (L.text) txt = L.text;
    else if (!TX) txt = '<i style="opacity:.7">—</i>';
    else if (LANGNOTE[L.c]) txt = '<i style="opacity:.75">' + T('notCovered') + ' ' + (LANGNOTE[L.c][S.lang] || LANGNOTE[L.c].en) + '</i>';
    else txt = '<i style="opacity:.7">' + T('noTafsir') + '</i>';
    body += '<div class="' + cls + '"' + (cls.indexOf('tr') === 0 ? ' dir="' + (rtl ? 'rtl' : 'ltr') + '"' : '') + ' data-cl="' + L.c + '">' + txt + '</div>';
  }
  body += '<div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap">' +
    '<button class="seg" id="tsrMark" style="padding:8px 14px;border-radius:9px">' +
    (hasMark(a[2], a[1]) ? T('unmarkAya') : T('markAya')) + '</button>' +
    '<button class="seg" id="shCopy" style="padding:8px 14px;border-radius:9px">' + T('copy') + '</button>' +
    '</div>';
  showSheet(T('tafsir') + ' — ' + SUR[a[0] - 1][1] + ' · ' + T('aya') + ' ' + ui(a[1]) + ' · ' + T('page') + ' ' + ui(a[2]), body, { steps: true });
  sheetSize();
  var pick = function (code) {
    S.clang = code; save();
    var bs = document.querySelectorAll('#shTabs button'), i2;
    for (i2 = 0; i2 < bs.length; i2++) bs[i2].classList.toggle('on', bs[i2].getAttribute('data-cl') === code);
    var blocks = document.querySelectorAll('#shBody .tsr,#shBody .tr');
    for (i2 = 0; i2 < blocks.length; i2++) blocks[i2].style.display = blocks[i2].getAttribute('data-cl') === code ? '' : 'none';
    var note = $('#shNote');
    if (note) {
      var nt = LANGNOTE[code] ? (LANGNOTE[code][S.lang] || LANGNOTE[code].en) : '';
      note.textContent = nt;
      note.style.display = nt ? '' : 'none';
    }
  };
  var bs2 = document.querySelectorAll('#shTabs button');
  for (var bi = 0; bi < bs2.length; bi++) bs2[bi].onclick = function () { pick(this.getAttribute('data-cl')); };
  var ok = false;
  for (var qi = 0; qi < langs.length; qi++) if (langs[qi].c === S.clang) ok = true;
  pick(ok ? S.clang : 'ar');
  if ($('#shPick')) $('#shPick').onclick = txPick;
  $('#shCopy').onclick = function () {
    var t = '';
    for (var i3 = 0; i3 < langs.length; i3++) if (langs[i3].c === S.clang) t = langs[i3].text;
    if (!t) t = a[3].join(' ');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t);
      else { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); }
    } catch (e) {
      var ta2 = document.createElement('textarea'); ta2.value = t; document.body.appendChild(ta2); ta2.select(); document.execCommand('copy'); document.body.removeChild(ta2);
    }
    toast(T('copied'));
  };
  $('#tsrMark').onclick = function () {
    var on = toggleMark(a[2], a[1]);
    this.textContent = on ? T('unmarkAya') : T('markAya');
    $('#bMark').classList.toggle('on', hasMark(S.p, 0));
  };
  S.hl = aid; save();
  var el = linesEl.querySelector('.aya[data-a="' + aid + '"]');
  if (el) { var p = linesEl.querySelectorAll('.aya.hl'); for (var i4 = 0; i4 < p.length; i4++) p[i4].classList.remove('hl'); el.classList.add('hl'); }
}

var TJ_GROUPS = [
  ['#c62828', 'أحمر — المدود', 'Red — madd', [
    ['المد اللازم الكلمي (مثقل ومخفف)', 'Obligatory madd, connected, heavy and light'],
    ['المد اللازم الحرفي', 'Obligatory madd, letters'],
    ['المد الواجب المتصل', 'Connected obligatory madd'],
    ['المد الجائز المنفصل', 'Separated permissible madd'],
    ['مد الصلة', 'Silah madd'],
    ['مد البدل', 'Badal madd'],
    ['مد العارض للسكون', 'Madd before a sukoon'],
    ['مد العوض', 'Iwad madd'],
    ['مد الفرق', 'Farq madd']
  ]],
  ['#1b6b3a', 'أخضر — الغنة والإخفاء والإدغام', 'Green — ghunnah, ikhfa, idgham', [
    ['غنة النون والميم المشددة', 'Ghunnah of doubled noon and meem'],
    ['الإخفاء', 'Ikhfa'],
    ['الإخفاء الشفوي', 'Ikhfa shafawi'],
    ['الإقلاب', 'Iqlab'],
    ['الإدغام بغنة', 'Idgham with ghunnah'],
    ['الإدغام بغير غنة', 'Idgham without ghunnah'],
    ['الإدغام الشفوي', 'Idgham shafawi'],
    ['الإدغام المتجانسان', 'Idgham mutajanisayn'],
    ['الإدغام المتقاربان', 'Idgham mutaqaribayn']
  ]],
  ['#1558a8', 'أزرق — القلقلة', 'Blue — qalqalah', [
    ['القلقلة', 'Qalqalah']
  ]],
  ['#7a7a7a', 'رمادي — ما لا يُلفظ', 'Grey — not pronounced', [
    ['ما لا يُلفظ', 'Silent letters'],
    ['اللام الشمسية', 'Laam shamsiyah'],
    ['همزة الوصل', 'Hamzat wasl in connected recitation']
  ]]
];

function openLegend(first) {
  var h = '<div class="hint" style="margin:0 0 8px">' + T('keyIntro') + '</div><div class="lg">';
  for (var i = 0; i < TJ_GROUPS.length; i++) {
    var g = TJ_GROUPS[i], rows = '';
    for (var k = 0; k < g[3].length; k++) {
      rows += '<div class="rl">' + g[3][k][0] + ' <i>' + g[3][k][1] + '</i></div>';
    }
    h += '<div class="grp" style="border-color:' + g[0] + '"><div class="gh"><span class="sw" style="background:' + g[0] +
      '"></span>' + (S.lang === 'en' ? g[2] : g[1]) + '</div>' + rows + '</div>';
  }
  h += '</div>';
  showSheet(T('tjLegend'), h, {});
  var b = $('#shClose');
  if (first && b) { S.seenKey = 1; save(); }
}

function openSources() {
  var order = ['ar'].concat(TXLANGS);
  var body = '<div class="srclist">';
  for (var i = 0; i < order.length; i++) {
    var c = order[i];
    var n = LANGNOTE[c] ? (LANGNOTE[c][S.lang] || LANGNOTE[c].en) : '';
    var rows = 0;
    if (TX) for (var k in TX) if (TX[k][c]) rows++;
    body += '<div class="srcrow"><div class="srcname">' + (LANGNAME[c] || c.toUpperCase()) +
      '<span class="srccount">' + ui(rows) + ' / ' + ui(6236) + '</span></div>' +
      '<div class="srcref">' + n + '</div></div>';
  }
  body += '</div><div class="hint" style="margin-top:12px">' + T('srcNote') + '</div>';
  showSheet(T('sources'), body);
}

function openSettings() {
  var body = '<div class="setrow"><span class="lb">' + T('language') + '</span>' +
    '<div class="seg"><button data-lang="ar" class="' + (S.lang === 'ar' ? 'on' : '') + '">العربية</button>' +
    '<button data-lang="en" class="' + (S.lang === 'en' ? 'on' : '') + '">English</button></div></div>' +
    '<div class="setrow"><span class="lb">' + T('night') + '</span><button class="switch ' + (S.theme === 'night' ? 'on' : '') + '" id="swNight"></button></div>' +
    '<div class="setrow"><span class="lb">' + T('tjOn') + '</span><button class="switch ' + (S.tj ? 'on' : '') + '" id="swTj"></button></div>' +
    '<div class="setrow"><span class="lb">' + T('frame') + '</span><button class="switch ' + (S.frame ? 'on' : '') + '" id="swFrame"></button></div>' +
    '<div class="setrow"><span class="lb">' + T('tjLegend') + '</span><button class="seg" id="bLegend" style="padding:7px 14px;border-radius:9px">' + T('tjLegend') + '</button></div>' +
    '<div class="setrow"><span class="lb">' + T('pageSize') + '</span><div class="step"><button id="zOut">−</button><span style="min-width:52px;text-align:center" id="zVal">' + ui(Math.round(S.zoom * 100)) + '٪</span><button id="zIn">+</button></div></div>' +
    '<div class="setrow"><span class="lb">' + T('tafsirSize') + '</span><div class="step"><button id="tOut">−</button><span style="min-width:52px;text-align:center" id="tVal">' + ui(Math.round(S.tfs * 100)) + '٪</span><button id="tIn">+</button></div></div>' +
    '<div class="setrow" style="flex-wrap:wrap"><span class="lb">' + T('quranFont') + '</span>' +
    '<select id="fSel" style="padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--page);max-width:100%">' +
    FONTS.map(function (f) { return '<option value="' + f.id + '"' + (S.font === f.id ? ' selected' : '') + '>' + (S.lang === 'en' ? f.en : f.ar) + '</option>'; }).join('') +
    '</select></div>' +
    '<div class="fprev" id="fPrev" style="font-family:var(--quran-font);font-size:26px;line-height:2;text-align:center;padding:10px 4px 4px;color:var(--ink)">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ۝١</div>' +
    '<div class="setrow"><span class="lb">' + T('sources') + '</span><button class="seg" id="bSources" style="padding:7px 14px;border-radius:9px">' + T('view') + '</button></div>' +
    '<div class="hint" style="border-top:1px solid var(--line);margin-top:8px;padding-top:10px">' + T('about') + '</div>';
  showSheet(T('settings'), body);
  $('#swNight').onclick = function () { S.theme = S.theme === 'night' ? 'light' : 'night'; applyTheme(); this.classList.toggle('on'); save(); };
  $('#swTj').onclick = function () { S.tj = S.tj ? 0 : 1; this.classList.toggle('on', !!S.tj); save(); render(S.p, S.hl); };
  $('#swFrame').onclick = function () { S.frame = S.frame ? 0 : 1; this.classList.toggle('on', !!S.frame); pageEl.classList.toggle('framed', !!S.frame); save(); };
  $('#bLegend').onclick = openLegend;
  $('#bSources').onclick = openSources;
  $$('[data-lang]').forEach(function (b) { b.onclick = function () { setLang(b.dataset.lang); $$('[data-lang]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
  $('#zIn').onclick = function () { S.zoom = Math.min(2.6, +(S.zoom + .1).toFixed(2)); $('#zVal').textContent = ui(Math.round(S.zoom * 100)) + '٪'; sizePage(); fit(linesEl.classList.contains('sparse')); save(); };
  $('#zOut').onclick = function () { S.zoom = Math.max(.6, +(S.zoom - .1).toFixed(2)); $('#zVal').textContent = ui(Math.round(S.zoom * 100)) + '٪'; sizePage(); fit(linesEl.classList.contains('sparse')); save(); };
  $('#tIn').onclick = function () { S.tfs = Math.min(2.2, +(S.tfs + .1).toFixed(2)); $('#tVal').textContent = ui(Math.round(S.tfs * 100)) + '٪'; save(); };
  $('#tOut').onclick = function () { S.tfs = Math.max(.7, +(S.tfs - .1).toFixed(2)); $('#tVal').textContent = ui(Math.round(S.tfs * 100)) + '٪'; save(); };
  $('#fSel').onchange = function () {
    S.font = this.value; applyFont(); save();
    render(S.p, S.hl);
    var pv = $('#fPrev'); if (pv) pv.style.fontFamily = 'var(--quran-font)';
  };
}

function openJump() {
  var body = '<div class="setrow"><span class="lb">' + T('jump') + '</span>' +
    '<input id="jIn" type="number" min="1" max="604" inputmode="numeric" style="width:96px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--page);text-align:center" value="' + S.p + '">' +
    '<button class="seg" id="jGo" style="padding:8px 16px;border-radius:9px">' + T('go') + '</button></div>' +
    '<div class="hint">' + T('page') + ' ' + ui(1) + ' – ' + ui(604) + '</div>';
  showSheet(T('jump'), body);
  var go = function () {
    var v = parseInt($('#jIn').value, 10);
    if (!v || v < 1 || v > PAGES) { $('#jIn').value = S.p; return; }
    hideSheet(); render(v, 0); stageEl.scrollTop = 0;
  };
  $('#jGo').onclick = go;
  $('#jIn').onkeydown = function (e) { if (e.key === 'Enter') go(); };
  setTimeout(function () { $('#jIn').focus(); $('#jIn').select(); }, 80);
}

/* ---------------- misc ui ---------------- */
var toastEl = $('#toast'), toastTimer = 0;
function toast(msg) {
  toastEl.textContent = msg; toastEl.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 1700);
}
function applyTheme() { document.documentElement.setAttribute('data-theme', S.theme); }
function setLang(l) {
  S.lang = l; save();
  document.documentElement.lang = l === 'ar' ? 'ar' : 'en';
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  $('#brandAr').textContent = l === 'ar' ? 'المصحف' : 'Mushaf';
  $('#brandEn').textContent = l === 'ar' ? 'Mushaf' : 'المصحف';
  $('#q').placeholder = T('ph');
  document.querySelectorAll('.tab').forEach(function (t) { t.textContent = T(t.dataset.pane === 'sura' ? 'suras' : t.dataset.pane === 'jozz' ? 'jozz' : t.dataset.pane === 'search' ? 'search' : 'marks'); });
  $('#dhTitle').textContent = T('index');
  render(S.p, S.hl);
}

/* ---------------- events ---------------- */
$('#bIndex').onclick = function () { openDrawer('sura'); };
$('#bSearch').onclick = function () { openDrawer('search'); };
$('#bMark').onclick = function () { toggleMark(S.p, 0); this.classList.toggle('on', hasMark(S.p, 0)); buildPane('marks'); };
$('#bTafsir').onclick = function () {
  if (S.hl) return openTafsir(S.hl);
  var el = linesEl.querySelector('.aya');
  if (el) return openTafsir(+el.dataset.a);
  toast(T('tapAya'));
};
$('#bGear').onclick = openSettings;
$('#bPrev').onclick = function () { render(S.p - 1, 0); };
$('#bNext').onclick = function () { render(S.p + 1, 0); };
$('#bJump').onclick = openJump;
$$('.tab').forEach(function (t) {
  t.onclick = function () { buildPane(t.dataset.pane); };
});
$('#dClose').onclick = closeDrawer;
$('#shClose').onclick = hideSheet;
scrim.onclick = function () { closeDrawer(); hideSheet(); };
$('#shMinus').onclick = function () { setLangFactor(S.clang || 'ar', langFactor(S.clang || 'ar') - .1); sheetSize(); save(); };
$('#shPlus').onclick = function () { setLangFactor(S.clang || 'ar', langFactor(S.clang || 'ar') + .1); sheetSize(); save(); };

document.addEventListener('click', function (e) {
  var aya = e.target.closest ? e.target.closest('.aya') : null;
  if (aya && !e.target.closest('#drawer,#sheet')) { openTafsir(+aya.dataset.a); return; }
  var row = e.target.closest ? e.target.closest('[data-p]') : null;
  if (row) {
    var p = +row.dataset.p, a = +(row.dataset.a || 0);
    closeDrawer(); hideSheet(); render(p, a);
    if (a) setTimeout(function () { var el = linesEl.querySelector('.aya[data-a="' + a + '"]'); if (el) el.scrollIntoView({ block: 'center' }); }, 30);
    return;
  }
  var del = e.target.closest ? e.target.closest('[data-del]') : null;
  if (del) { S.marks.splice(+del.dataset.del, 1); save(); buildPane('marks'); return; }
});

$('#q').addEventListener('input', function () {
  var v = this.value;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(function () { doSearch(v); }, 160);
});

document.addEventListener('keydown', function (e) {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowLeft') { render(S.p + 1, 0); e.preventDefault(); }
  else if (e.key === 'ArrowRight') { render(S.p - 1, 0); e.preventDefault(); }
  else if (e.key === 'PageDown') { render(S.p + 1, 0); e.preventDefault(); }
  else if (e.key === 'PageUp') { render(S.p - 1, 0); e.preventDefault(); }
  else if (e.key === 'Escape') { closeDrawer(); hideSheet(); }
  else if (e.key === 'Home') { render(1, 0); }
  else if (e.key === 'End') { render(PAGES, 0); }
});

var tx0 = 0, ty0 = 0, tt0 = 0;
stageEl.addEventListener('touchstart', function (e) {
  if (e.touches.length !== 1) return;
  tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; tt0 = Date.now();
}, { passive: true });
stageEl.addEventListener('touchend', function (e) {
  if (!tx0 || Date.now() - tt0 > 700) { tx0 = 0; return; }
  var dx = e.changedTouches[0].clientX - tx0, dy = e.changedTouches[0].clientY - ty0;
  tx0 = 0;
  if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
  if (dx > 0) render(S.p - 1, 0); else render(S.p + 1, 0);   // RTL: swipe right = previous
}, { passive: true });

var rz = 0;
window.addEventListener('resize', function () {
  clearTimeout(rz);
  rz = setTimeout(function () { sizePage(); fit(linesEl.classList.contains('sparse')); }, 120);
});

/* ---------------- boot ---------------- */
function boot() {
  load();
  applyTheme();
  buildIndex();
  var h = (location.hash || '').replace('#', '');
  var qp = {}, hp = h.split('&');
  hp.forEach(function (kv) { var x = kv.split('='); if (x[0]) qp[x[0]] = decodeURIComponent(x[1] || ''); });
  if (qp.theme === 'night' || qp.theme === 'light') S.theme = qp.theme;
  if (qp.tj !== undefined) S.tj = (+qp.tj) ? 1 : 0;
  if (qp.key === '0') S.seenKey = 1;
  if (qp.frame !== undefined) S.frame = (+qp.frame) ? 1 : 0;
  if (qp.lang === 'en' || qp.lang === 'ar') S.lang = qp.lang;
  if (qp.zoom) S.zoom = Math.min(2.6, Math.max(.6, parseFloat(qp.zoom) || 1));
  if (qp.font) S.font = qp.font;
  var startPage = S.p || 1;
  if (qp.p) startPage = parseInt(qp.p, 10) || 1;
  if (qp.s) { var su = parseInt(qp.s, 10); if (su >= 1 && su <= 114) startPage = SUR[su - 1][3]; }
  var hl = 0;
  if (qp.a && qp.s) {
    for (var i = 0; i < AY.length; i++) if (AY[i][0] === +qp.s && AY[i][1] === +qp.a) { hl = i + 1; startPage = AY[i][2]; break; }
  }
  applyTheme();
  applyFont();
  setLang(S.lang);
  render(startPage, hl);
  // the first fit can run before the embedded fonts are ready, which under-sizes the page
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    fit(linesEl.classList.contains('sparse'));
  });
  txFetch();
  if (qp.t && hl) openTafsir(hl);
  else if (qp.panel === 'settings') openSettings();
  else if (qp.panel === 'key') openLegend(false);
  else if (qp.panel) openDrawer(qp.panel);
  else if (qp.q) { openDrawer('search'); $('#q').value = qp.q; doSearch(qp.q); }
  else if (!S.seenKey) openLegend(true);
  else if (S.p > 1) toast(T('resumed') + ' ' + ui(S.p));
}
window.__back = function () {
  if (sheet.classList.contains('show') || drawer.classList.contains('show')) {
    closeDrawer(); hideSheet(); return true;
  }
  return false;
};

boot();
})();

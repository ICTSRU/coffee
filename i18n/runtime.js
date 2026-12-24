/* Coffee with IT · language + theme · v1.0 (app v3.6)
   - Language: Arabic by default on every visit. ?lang=en (e.g. links in English e-mails) or the «English» button switch it;
     the choice is kept while the browser tab/session stays open (sessionStorage), not across visits.
     Theme: saved choice › device setting (follows it live).
   - The page markup stays Arabic; this layer translates text nodes and attributes (placeholder, title, aria-label, alt)
     with the EN dictionary and the patterns below, including content rendered later (MutationObserver).
   - Mark any element with data-noi18n to leave it untouched. */
(function () {
  'use strict';
  var KL = 'cwit.lang', KT = 'cwit.theme';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sput(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  try { localStorage.removeItem(KL); } catch (e) {}   // v3.6–3.7 remembered the language across visits
  function qp(name) { var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : ''; }
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function sysTheme() { return mq && mq.matches ? 'dark' : 'light'; }
  var urlLang = qp('lang'), urlTheme = qp('theme');
  if (urlLang === 'ar' || urlLang === 'en') sput(KL, urlLang);
  if (urlTheme === 'dark' || urlTheme === 'light') put(KT, urlTheme);
  var lang = sget(KL), theme = get(KT);
  var CWI = window.CWI = {
    lang: (lang === 'ar' || lang === 'en') ? lang : 'ar',
    langSet: lang === 'ar' || lang === 'en',
    theme: (theme === 'dark' || theme === 'light') ? theme : sysTheme(),
    themeSet: theme === 'dark' || theme === 'light',
    listeners: [],
    onChange: function (fn) { CWI.listeners.push(fn); }
  };
  function applyRoot() {
    var h = document.documentElement;
    h.setAttribute('lang', CWI.lang); h.setAttribute('dir', CWI.lang === 'ar' ? 'rtl' : 'ltr'); h.setAttribute('data-theme', CWI.theme);
  }
  applyRoot();
  if (mq) (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () {
    if (!CWI.themeSet) { CWI.theme = sysTheme(); applyRoot(); syncButtons(); fire('theme'); }
  });

  /* ---------- translation ---------- */
  var EN = /*EN_DICT*/{};
  var AR = /[\u0600-\u06FF]/;
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var D = DAYS.join('|'), M = MONTHS.join('|');
  function loc(s) { return String(s).replace(/مبنى\s*(\S+)\s*—\s*مكتب\s*(\S+)/g, 'Building $1 — Office $2'); }
  function dates(s) {
    return String(s)
      .replace(new RegExp('(' + D + ') (\\d{1,2}) (' + M + ')(?: (\\d{4}))?', 'g'), function (m, d, n, mo, y) { return EN[d] + ', ' + n + ' ' + EN[mo] + (y ? ' ' + y : ''); })
      .replace(new RegExp('(\\d{1,2}) (' + M + ')', 'g'), function (m, n, mo) { return n + ' ' + EN[mo]; });
  }
  function soft(s) { return toEn(s); }
  // [pattern, replacement(match) → string]; groups are translated recursively with tr()
  var PAT = [
    [/^من (\d\d:\d\d) إلى (\d\d:\d\d)$/, function (m) { return 'From ' + m[1] + ' to ' + m[2]; }],
    [/^(.+) · من (\d\d:\d\d) إلى (\d\d:\d\d)$/, function (m) { return dates(m[1]) + ' · ' + m[2] + '–' + m[3]; }],
    [/^المواعيد المتاحة يوم (.+) \(مدة الجلسة (\d+) (?:دقائق|دقيقة)\)$/, function (m) { return 'Available times on ' + dates(m[1]) + ' (' + m[2] + '-minute session)'; }],
    [/^(.+) — مكتمل$/, function (m) { return dates(m[1]) + ' — full'; }],
    [/^(\d\d:\d\d) محجوز$/, function (m) { return m[1] + ' booked'; }],
    [/^(.+) \(مبنى (.+) — مكتب (.*)\)$/, function (m) { return soft(m[1]) + ' (Building ' + m[2] + ' — Office ' + m[3] + ')'; }],
    [/^مبنى (.+) — مكتب (.+)$/, function (m) { return 'Building ' + m[1] + ' — Office ' + m[2]; }],
    [/^(.+?) · (مبنى .+)$/, function (m) { return soft(m[1]) + ' · ' + loc(m[2]); }],
    [/^(\d\d:\d\d) · (.+)$/, function (m) { return m[1] + ' · ' + soft(m[2]); }],
    [/^إلغاء حجز (.+?) \((.+)\)؟ سيُرسل إليه بريد بالإلغاء\.$/, function (m) { return 'Cancel the booking of ' + m[1] + ' (' + dates(m[2]) + ')? A cancellation e-mail will be sent.'; }],
    [/^إلغاء حجز (.+)$/, function (m) { return 'Cancel booking — ' + dates(m[1]); }],
    [/^(\d+) موظفًا$/, function (m) { return m[1] + ' staff'; }],
    [/^(\d+) موظفًا \(دون تكرار\)( · (\d+) لديه أكثر من حجز)?$/, function (m) { return m[1] + ' staff (unique)' + (m[3] ? ' · ' + m[3] + ' with more than one booking' : ''); }],
    [/^المتاح: (\d+) موعدًا$/, function (m) { return 'Available: ' + m[1] + ' slots'; }],
    [/^(\d+) منها في مكتب الموظف$/, function (m) { return m[1] + ' at the employee\'s office'; }],
    [/^(\d+) حضر · (\d+) لم يحضر$/, function (m) { return m[1] + ' attended · ' + m[2] + ' no-show'; }],
    [/^(\d+) جلسة مقدّمة$/, function (m) { return m[1] + ' sessions delivered'; }],
    [/^(\d+)% من الإجمالي$/, function (m) { return m[1] + '% of total'; }],
    [/^من (\d+) اسمًا مفعّلًا$/, function (m) { return 'of ' + m[1] + ' active names'; }],
    [/^(\d+) بمدة مسجّلة$/, function (m) { return m[1] + ' with duration'; }],
    [/^المخطط: (\d+) د$/, function (m) { return 'Planned: ' + m[1] + ' min'; }],
    [/^([\d,]+) د$/, function (m) { return m[1] + ' min'; }],
    [/^([\d,]+) دقيقة$/, function (m) { return m[1] + ' minutes'; }],
    [/^(\d+) بتعليق$/, function (m) { return m[1] + ' with comment'; }],
    [/^من (\d+) رسالة تقييم$/, function (m) { return 'of ' + m[1] + ' rating e-mails'; }],
    [/^(\d+) جلسة$/, function (m) { return m[1] + ' sessions'; }],
    [/^(\d+) حجز$/, function (m) { return m[1] + ' bookings'; }],
    [/^(\d) · (.+)$/, function (m) { return m[1] + ' · ' + soft(m[2]); }],
    [/^(.+): (\d+) \((\d+)%\)$/, function (m) { return soft(m[1]) + ': ' + m[2] + ' (' + m[3] + '%)'; }],
    [/^(.*) · تحويلة$/, function (m) { return soft(m[1]) + ' · Ext.'; }],
    [/^(حضر|لم يحضر) — (.+)$/, function (m) { return EN[m[1]] + ' — ' + m[2]; }],
    [/^(\d+) قادمة$/, function (m) { return m[1] + ' upcoming'; }],
    [/^(\d+) تقييم$/, function (m) { return m[1] + ' ratings'; }],
    [/^دقيقة · من (\d+) جلسة مسجّلة المدة$/, function (m) { return 'min · from ' + m[1] + ' timed session' + (m[1] === '1' ? '' : 's'); }],
    [/^أُرسل التقرير \((\d+) سجلًا\) إلى (.+?)( ونسخة إلى (.+))?\.$/, function (m) { return 'Report sent (' + m[1] + ' records) to ' + m[2] + (m[4] ? ', cc ' + m[4] : '') + '.'; }],
    [/^يُرسل التقرير إلى البريد الجامعي فقط \(@sr\.edu\.sa\): (.+)$/, function (m) { return 'The report can only be sent to university addresses (@sr.edu.sa): ' + m[1]; }],
    [/^(\d+) سجلًا · (.+)$/, function (m) { return m[1] + ' records · ' + m[2]; }],
    [/^تقرير حجوزات Coffee with IT — (.+)$/, function (m) { return 'Coffee with IT bookings report — ' + m[1]; }],
    [/^متوسط (\d+) د للجلسة$/, function (m) { return 'Avg. ' + m[1] + ' min per session'; }],
    [/^المدة المخططة: (\d+) (?:دقائق|دقيقة)\.$/, function (m) { return 'Planned length: ' + m[1] + ' minutes.'; }],
    [/^آخر تحديث: (.+?)(?: · (.+))?$/, function (m) { return 'Last updated: ' + m[1] + (m[2] ? ' · ' + m[2] : ''); }],
    [/^سجّلها (.+)$/, function (m) { return 'Recorded by ' + m[1]; }],
    [/^الموظف: $/, function () { return 'Employee: '; }],
    [/^✎ عُدّل (.+)$/, function (m) { return '✎ Edited ' + m[1]; }],
    [/^حقول معدّلة: (\d+)$/, function (m) { return 'Changed fields: ' + m[1]; }],
    [/^تعديل حجز (.+)$/, function (m) { return 'Edit booking — ' + m[1]; }],
    [/^(.+) · (\S+) · (CWI-\S+) · ملغى$/, function (m) { return dates(m[1]) + ' · ' + m[2] + ' · ' + m[3] + ' · cancelled'; }],
    [/^تم حفظ تعديلات حجز (.+?)(?: \((.+)\))?\.( أُرسل بريد للموظف بالبيانات المحدّثة\.)?$/, function (m) {
      return 'Changes saved for ' + m[1] + (m[2] ? ' (' + m[2].split('، ').map(function (x) { return EN[x] || x; }).join(', ') + ')' : '') + '.' + (m[3] ? ' The employee was e-mailed the updated details.' : ''); }],
    [/^أُرسلت المعاينة إلى (\S+)(?: من (\S+))?\.$/, function (m) { return 'Preview sent to ' + m[1] + (m[2] ? ' from ' + m[2] : '') + '.'; }],
    [/^مدة الجلسة (\d+) (?:دقائق|دقيقة)$/, function (m) { return 'Session length: ' + m[1] + ' minutes'; }],
    [/^مدة الجلسة المخططة: (\d+) (?:دقائق|دقيقة)\. اتركه فارغًا إن لم تُعقد الجلسة\.$/, function (m) { return 'Planned session length: ' + m[1] + ' minutes. Leave empty if the session did not take place.'; }],
    [/^أُرسل في (.+)$/, function (m) { return 'Sent on ' + m[1]; }],
    [/^أُرسل بريد المقدم التجريبي إلى (.+)\.$/, function (m) { return 'Test presenter e-mail sent to ' + m[1] + '.'; }],
    [/^أُرسلت في (.+)$/, function (m) { return 'Sent on ' + m[1]; }],
    [/^إرسال الشكر والتقييم إلى (.+)$/, function (m) { return 'Send thank-you & rating to ' + m[1]; }],
    [/^تفاصيل جلسة (.+)$/, function (m) { return 'Session details — ' + m[1]; }],
    [/^حذف صلاحية (.+) نهائيًا من القائمة؟$/, function (m) { return 'Permanently remove ' + m[1] + ' from the access list?'; }],
    [/^حذف صلاحية (.+)$/, function (m) { return 'Remove access — ' + m[1]; }],
    [/^(.+) \(موقوف\)$/, function (m) { return m[1] + ' (inactive)'; }],
    [/^الفترة: (.+?) · عدد السجلات: (\d+)(?: · الموضوع: (.+))?$/, function (m) { return 'Period: ' + soft(m[1]) + ' · Records: ' + m[2] + (m[3] ? ' · Topic: ' + soft(m[3]) : ''); }],
    [/^أُعدّ بواسطة (.+)$/, function (m) { return 'Prepared by ' + m[1]; }],
    [/^من (.+) إلى (.+)$/, function (m) { return 'From ' + dates(m[1]) + ' to ' + dates(m[2]); }],
    [/^من (.+)$/, function (m) { return 'From ' + dates(m[1]); }],
    [/^إلى (.+)$/, function (m) { return 'To ' + dates(m[1]); }],
    [/^تم إرسال (\d+) رسالة شكر وتقييم\.$/, function (m) { return m[1] + ' thank-you & rating e-mails sent.'; }],
    [/^أُرسلت نسخة تجريبية إلى (\S+)(?: من (\S+))?\.$/, function (m) { return 'Test copy sent to ' + m[1] + (m[2] ? ' from ' + m[2] : '') + '.'; }],
    [/^تمت إضافة «(.+)» إلى قائمة مقدمي الجلسات\.$/, function (m) { return '“' + m[1] + '” added to the presenter list.'; }],
    [/^تم منح صلاحية الدخول إلى (.+)\.$/, function (m) { return 'Access granted to ' + m[1] + '.'; }],
    [/^تم حفظ تفاصيل جلسة (.+)\.$/, function (m) { return 'Session details saved for ' + m[1] + '.'; }],
    [/^تم إرسال رسالة الشكر والتقييم إلى (.+)\.$/, function (m) { return 'Thank-you & rating e-mail sent to ' + m[1] + '.'; }],
    [/^(إرسال|إعادة إرسال) رسالة الشكر والتقييم إلى (.+)؟$/, function (m) { return (m[1] === 'إرسال' ? 'Send' : 'Resend') + ' the thank-you & rating e-mail to ' + m[2] + '?'; }],
    [/^منح (.+) صلاحية الدخول على لوحة الإدارة \(عرض كل الحجوزات وتعديلها\)؟$/, function (m) { return 'Give ' + m[1] + ' access to the admin dashboard (view and edit all bookings)?'; }],
    [/^إدارة صلاحيات الدخول متاحة لمالك النظام فقط \((.+)\)\.$/, function (m) { return 'Only the system owner can manage access (' + m[1] + ').'; }],
    [/^تعذّر الإرسال: (.+)$/, function (m) { return 'Could not send: ' + soft(m[1]); }],
    [/^(.+) \((\d+)\)$/, function (m) { return soft(m[1]) + ' (' + m[2] + ')'; }],
    [/^(.+): ([\d.,]+(?:\/5)?)$/, function (m) { return soft(m[1]) + ': ' + m[2]; }],
    [/^· (.+)$/, function (m) { return '· ' + soft(m[1]); }]
  ];
  function tr(s) { return CWI.lang === 'en' ? toEn(s) : s; }
  /* always English — also used to recognise text this layer already translated */
  function toEn(s) {
    if (s == null) return s;
    s = String(s);
    var k = s.trim();
    if (!k || !AR.test(k)) return s;
    var v = EN[k];
    if (v == null) for (var i = 0; i < PAT.length && v == null; i++) { var m = k.match(PAT[i][0]); if (m) v = PAT[i][1](m); }
    if (v == null) { var d = loc(dates(k)); if (d !== k) v = d; }
    if (v == null) return s;
    var a = s.indexOf(k);
    return s.slice(0, a) + v + s.slice(a + k.length);
  }
  CWI.t = tr;
  CWI.pick = function (ar, en) { return CWI.lang === 'en' ? en : ar; };

  var origText = new WeakMap(), origAttr = new WeakMap();
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  function skipped(el) { return el && el.closest && el.closest('script,style,[data-noi18n]'); }
  function doText(n) {
    var cur = n.nodeValue, o = origText.get(n);
    if (o === undefined || (cur !== o && cur !== toEn(o))) { o = cur; origText.set(n, o); }
    var want = CWI.lang === 'en' ? tr(o) : o;
    if (cur !== want) n.nodeValue = want;
  }
  function doAttrs(el) {
    var map = origAttr.get(el);
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i]; if (!el.hasAttribute(a)) continue;
      var cur = el.getAttribute(a);
      if (!map) { map = {}; origAttr.set(el, map); }
      var o = map[a];
      if (o === undefined || (cur !== o && cur !== toEn(o))) { o = cur; map[a] = o; }
      var want = CWI.lang === 'en' ? tr(o) : o;
      if (cur !== want) el.setAttribute(a, want);
    }
  }
  function walk(node) {
    if (node.nodeType === 3) { var pn = node.parentNode; if (pn && !skipped(pn) && pn.nodeName !== 'TEXTAREA') doText(node); return; }
    if (node.nodeType !== 1 || skipped(node)) return;
    doAttrs(node);
    if (node.nodeName === 'TEXTAREA') return;   // placeholder only — never what the user typed
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  var titleAr = null;
  function translateAll() {
    if (titleAr === null) titleAr = document.title;
    document.title = CWI.lang === 'en' ? toEn(titleAr) : titleAr;
    if (document.body) walk(document.body);
  }
  var obs = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === 'childList') for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
      else if (m.type === 'characterData') { var pn = m.target.parentNode; if (pn && !skipped(pn) && pn.nodeName !== 'TEXTAREA') doText(m.target); }
      else if (m.type === 'attributes' && !skipped(m.target)) doAttrs(m.target);
    }
  });

  /* ---------- buttons (inserted in the white brand bar) ---------- */
  var ICON_MOON = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  var ICON_SUN = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
  var bLang, bTheme;
  function syncButtons() {
    if (!bLang) return;
    bLang.textContent = CWI.lang === 'ar' ? 'English' : 'عربي';
    bLang.setAttribute('lang', CWI.lang === 'ar' ? 'en' : 'ar');
    bLang.setAttribute('aria-label', CWI.lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    var dark = CWI.theme === 'dark';
    bTheme.innerHTML = dark ? ICON_SUN : ICON_MOON;
    bTheme.setAttribute('aria-label', CWI.lang === 'en' ? (dark ? 'Light mode' : 'Dark mode') : (dark ? 'الوضع الفاتح' : 'الوضع الداكن'));
    bTheme.setAttribute('title', bTheme.getAttribute('aria-label'));
    bTheme.setAttribute('aria-pressed', String(dark));
  }
  function fire(what) { CWI.listeners.forEach(function (fn) { try { fn(what); } catch (e) { console.warn(e); } }); }
  CWI.setLang = function (l) {
    CWI.lang = l === 'en' ? 'en' : 'ar'; CWI.langSet = true; sput(KL, CWI.lang);
    applyRoot(); translateAll(); syncButtons(); fire('lang');
  };
  CWI.setTheme = function (t) {
    CWI.theme = t === 'dark' ? 'dark' : 'light'; CWI.themeSet = true; put(KT, CWI.theme);
    applyRoot(); syncButtons(); fire('theme');
  };

  /* ---------- v4.9 — help menu: «مساعدة» button → video guide, quick steps, support ---------- */
  var HELP_BASE = 'https://ictsru.github.io/coffee/help/';
  var ICON_HELP = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>';
  var ICON_PLAY = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  var ICON_LIST = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>';
  var ICON_MAIL = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>';
  var HT = {
    ar: { btn: 'مساعدة', video: 'فيديو: طريقة استخدام المنصة', videoSub: 'فيديو قصير — نحو دقيقة', steps: 'خطوات الحجز السريعة', support: 'تواصل مع الدعم الفني',
      title: 'طريقة استخدام منصة Coffee with IT', close: 'إغلاق', open: 'فتح الفيديو في نافذة جديدة',
      list: ['افتح رابط المنصة — يتم دخولك تلقائيًا بحساب الجامعة @sr.edu.sa.', 'اختر اليوم، ثم الوقت المناسب (مدة الجلسة 30 دقيقة؛ المواعيد المشطوبة محجوزة).',
        'اختر طريقة الحضور: حضوري، أو في مكتبك (أدخل المبنى والمكتب)، أو عن بُعد عبر Zoom.', 'اختر موضوع الجلسة — أو «موضوع آخر» واكتب سؤالك — ثم اختر إدارتك.',
        'راجع الملخص واضغط «تأكيد الحجز»؛ يصلك بريد تأكيد ودعوة تقويم، ويمكنك الإلغاء من «حجوزاتي القائمة».', 'بعد الجلسة يصلك رابط لتقييمها. مقدّمو الجلسات يسجّلون المدة والملاحظات من «جلساتي».'] },
    en: { btn: 'Help', video: 'Video: how to use the platform', videoSub: 'A short video — about a minute', steps: 'Quick booking steps', support: 'Contact the Service Desk',
      title: 'How to use Coffee with IT', close: 'Close', open: 'Open the video in a new tab',
      list: ['Open the platform link — you are signed in automatically with your @sr.edu.sa account.', 'Pick a day, then a time (sessions are 30 minutes; struck-through times are booked).',
        'Choose how to meet: in person, at your office (enter building and office), or remotely on Zoom.', 'Choose a topic — or «Another topic or a question…» and type it — then your department.',
        'Check the summary and press «Confirm booking»; you get a confirmation e-mail and a calendar invite, and can cancel under «My upcoming bookings».', 'After the session you get a link to rate it. Presenters record length and notes in «My sessions».'] }
  };
  var bHelp, helpMenu, helpDlg;
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function closeMenu() { if (helpMenu) { helpMenu.hidden = true; bHelp.setAttribute('aria-expanded', 'false'); } }
  function buildMenu() {
    var t = HT[CWI.lang];
    bHelp.innerHTML = ICON_HELP + '<span>' + t.btn + '</span>';
    bHelp.setAttribute('aria-label', t.btn);
    helpMenu.innerHTML = '';
    function item(icon, label, sub, fn, href) {
      var a = h(href ? 'a' : 'button', 'cwi-hi', icon + '<span><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>');
      a.setAttribute('role', 'menuitem');
      if (href) { a.href = href; a.target = '_blank'; a.rel = 'noopener'; } else a.type = 'button';
      a.addEventListener('click', function () { closeMenu(); if (fn) fn(); });
      helpMenu.appendChild(a);
    }
    item(ICON_PLAY, t.video, t.videoSub, function () { openHelp(false); });
    item(ICON_LIST, t.steps, '', function () { openHelp(true); });
    item(ICON_MAIL, t.support, 'servicedesk@sr.edu.sa', null, 'mailto:servicedesk@sr.edu.sa?subject=Coffee%20with%20IT');
  }
  function openHelp(toSteps) {
    var t = HT[CWI.lang], src = HELP_BASE + 'guide-' + CWI.lang + '.mp4';
    if (!helpDlg) {
      helpDlg = h('div', 'cwi-hd'); helpDlg.setAttribute('data-noi18n', ''); helpDlg.hidden = true;
      helpDlg.addEventListener('click', function (e) { if (e.target === helpDlg) closeHelp(); });
      document.body.appendChild(helpDlg);
    }
    helpDlg.setAttribute('dir', CWI.lang === 'ar' ? 'rtl' : 'ltr');
    helpDlg.innerHTML = '<div class="cwi-hbox" role="dialog" aria-modal="true" aria-labelledby="cwiHelpT"><div class="cwi-hhead"><h2 id="cwiHelpT">' + esc(t.title) +
      '</h2><button type="button" class="cwi-p cwi-hx" aria-label="' + esc(t.close) + '">✕</button></div>' +
      '<video controls playsinline preload="metadata" poster="' + HELP_BASE + 'poster-' + CWI.lang + '.jpg" src="' + src + '"></video>' +
      '<p class="cwi-hopen"><a href="' + src + '" target="_blank" rel="noopener">' + esc(t.open) + ' ↗</a></p>' +
      '<h3 id="cwiHelpSteps">' + esc(t.steps) + '</h3><ol>' + t.list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>';
    helpDlg.querySelector('.cwi-hx').addEventListener('click', closeHelp);
    helpDlg.hidden = false; document.documentElement.classList.add('cwi-noscroll'); fire('help');
    var v = helpDlg.querySelector('video');
    if (toSteps) helpDlg.querySelector('#cwiHelpSteps').scrollIntoView({ block: 'start' });
    else { try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
    helpDlg.querySelector('.cwi-hx').focus();
  }
  function closeHelp() {
    if (!helpDlg || helpDlg.hidden) return;
    var v = helpDlg.querySelector('video'); if (v) try { v.pause(); } catch (e) {}
    helpDlg.hidden = true; document.documentElement.classList.remove('cwi-noscroll'); if (bHelp) bHelp.focus();
  }
  CWI.openHelp = openHelp;
  function mountHelp(box) {
    var wrap = h('div', 'cwi-hw');
    bHelp = h('button', 'cwi-p cwi-help'); bHelp.type = 'button';
    bHelp.setAttribute('aria-haspopup', 'menu'); bHelp.setAttribute('aria-expanded', 'false');
    helpMenu = h('div', 'cwi-hm'); helpMenu.setAttribute('role', 'menu'); helpMenu.hidden = true;
    bHelp.addEventListener('click', function (e) { e.stopPropagation(); var open = helpMenu.hidden; closeMenu(); if (open) { helpMenu.hidden = false; bHelp.setAttribute('aria-expanded', 'true'); fire('help'); } });
    document.addEventListener('click', function (e) { if (helpMenu && !helpMenu.hidden && !wrap.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeHelp(); } });
    wrap.appendChild(bHelp); wrap.appendChild(helpMenu); box.appendChild(wrap);
    buildMenu();
    CWI.onChange(function (what) { if (what === 'lang') { buildMenu(); if (helpDlg && !helpDlg.hidden) openHelp(false); } });
    if (qp('help') === '1') setTimeout(function () { openHelp(false); }, 300);
  }
  function mountButtons() {
    var host = document.querySelector('.brand .in');
    if (!host) return;
    var box = document.createElement('div');
    box.className = 'cwi-prefs'; box.setAttribute('data-noi18n', '');
    bLang = document.createElement('button'); bLang.type = 'button'; bLang.className = 'cwi-p cwi-lang';
    bTheme = document.createElement('button'); bTheme.type = 'button'; bTheme.className = 'cwi-p cwi-theme';
    bLang.addEventListener('click', function () { CWI.setLang(CWI.lang === 'ar' ? 'en' : 'ar'); });
    bTheme.addEventListener('click', function () { CWI.setTheme(CWI.theme === 'dark' ? 'light' : 'dark'); });
    box.appendChild(bLang); box.appendChild(bTheme);
    mountHelp(box);
    host.insertBefore(box, host.children[1] || null);
    syncButtons();
  }
  function start() {
    mountButtons();
    translateAll();
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

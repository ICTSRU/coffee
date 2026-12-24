# Changelog — Coffee with IT

## v5.5 — 2026-12-24
- **ITOC logo at the end of the report** («طباعة التقرير / PDF» and the PDF attached to the report e-mail), with the support line
  (Dial * · servicedesk@sr.edu.sa · IT Operations Center). Also added to the fallback server PDF.

## v5.4 — 2026-12-24
- **Report order** («طباعة التقرير / PDF» and the PDF attached to the report e-mail): dashboard (KPIs) → مقدمو الجلسات → تقييم الجلسات →
  الحجوزات حسب الموضوع / حسب الإدارة → طريقة الحضور → الحجوزات حسب اليوم → سجل الحجوزات. The on-screen dashboard keeps the bookings log
  right under the KPIs.

## v5.3 — 2026-12-24
- **Clearer staff count.** Confirmed bookings count every booking; the staff figure counts each employee once (by e-mail). The label now says
  so: «موظفًا (دون تكرار)», with «N لديه أكثر من حجز» when someone booked more than once — on the dashboard card (and so in the printed /
  PDF report) and in the report e-mail KPI card (e.g. 21 bookings · 20 staff (unique) · 1 with more than one booking).

## v5.2 — 2026-12-24
- **Report e-mail — the PDF is now the same report as «طباعة التقرير / PDF».** When «تقرير PDF» is ticked, the dashboard renders itself
  with its own print layout (header, KPIs, charts, presenters, evaluation, bookings log — A4 landscape, page numbers) and attaches that
  PDF. Pages break between cards and table rows. Libraries (html2canvas 1.4.1, jsPDF 2.5.1) load from cdnjs only when needed.
  If they cannot load, the simplified server PDF is attached instead, so sending never fails.

## v5.1 — 2026-12-24
- **Report e-mail — «مقدمو الجلسات» fixed.** The presenter line mixed numbers and Arabic text in one cell («330 · 12دقيقة»), which
  e-mail clients reordered. It is now a table with one value per column: **مقدم الجلسة · عدد الجلسات · إجمالي الدقائق · متوسط الجلسة
  (دقيقة)**, plus a total row. The same table is added to the PDF attachment, above the bookings list.

## v5.0 — 2026-12-24
- **E-mail the report (admin dashboard).** New «✉ إرسال التقرير بالبريد» button next to CSV / Print in «تصفية الحجوزات وإعداد التقرير».
  It sends exactly the bookings shown by the current filters:
  - Dialog: To / Cc (university addresses only, suggestions from admins, team and presenters), subject (pre-filled with the period),
    optional covering message, attachments **PDF** (A4 landscape, all records) and/or **Excel (CSV)**.
  - E-mail body (same SRU template as the other e-mails): period, filters, prepared by, KPI cards, presenters, top topics and
    departments, and the first 40 records.
  - Report language follows the dashboard language (Arabic / English).
  - Safeguards: admins only; recipients must be @sr.edu.sa (max 20); CSV cells starting with = + - @ are neutralised.
  - Every report sent is logged in a new **ReportsSent** sheet (time, sender, recipients, period, filters, records, attachments).
- **Dashboard KPI:** «مرات الدخول للصفحة» replaced by **«متوسط زمن الجلسة»** — average actual length of delivered sessions with a
  recorded duration (sign-ins are still logged in the SignIns sheet).
- Server: topics are read once per request (faster reports).

## v4.9 — 2026-12-22
- **Help menu on every page.** New «مساعدة / Help» button in the white brand bar (next to English and dark mode) on the sign-in, booking,
  «جلساتي», rating and admin pages. It opens a menu with:
  - **Video: how to use the platform** — a 68-second guide in Arabic or English (follows the page language), played in a pop-up player.
  - **Quick booking steps** — the same six steps as text.
  - **Contact the Service Desk** — e-mail to servicedesk@sr.edu.sa.
- **Video guide** (`help/guide-ar.mp4`, `help/guide-en.mp4`, 1080p, captions burnt in): sign-in → date → time → attendance (incl. office
  details) → topic / other topic → your details → confirm → confirmation → «حجوزاتي القائمة» (cancel) → rating → «جلساتي» for presenters →
  language / theme / Help. Served from GitHub Pages: `https://ictsru.github.io/coffee/help/`.
- Direct link that opens the guide: add `?help=1` to any page address (e.g. `https://ictsru.github.io/coffee/?help=1`). On the sign-in page,
  opening Help or `?help=1` pauses automatic sign-in.
- Fix (English): the booking button read «Booking confirmation»; it now reads «Confirm booking».

## v4.8 — 2026-12-14
- **Automatic deployment (GitHub Actions).** New workflow `.github/workflows/deploy-apps-script.yml`: every push to `main` that changes
  `apps-script/`, `index.html` or `i18n/` checks the version, pushes the code to the Apps Script project with `clasp`, creates a new
  numbered version (`v4.8 · <commit>`) and points the **existing** web-app deployment at it — the `/exec` link does not change.
  The commit is tagged `v4.8`. Can also be run by hand (Actions › Deploy Apps Script › Run workflow).
- **Safety checks before deploying:** the version must match in `Code.gs`, the pages, `CHANGELOG.md` and `README.md`; the pages must be
  in sync with `i18n/` (`build.py`); and a version that was already deployed (tag exists) is refused — every update needs a new number.
- Uses the repository secrets `CLASPRC_JSON`, `SCRIPT_ID`, `DEPLOYMENT_ID` (never printed in the logs). Accepts `~/.clasprc.json` from
  clasp 2.x or 3.x.
- `apps-script/` is now kept in the repository (source for the deployment).

## v4.7 — 2026-12-14
- **Automatic sign-in with the browser's Google account.** The GitHub sign-in page (`index.html`) now opens the app by itself after a
  2-second pause («جارٍ الدخول تلقائيًا بحساب المتصفح…»), so nobody needs to click «تسجيل الدخول». The app address
  (`/a/macros/sr.edu.sa/`) makes Google use the university account already signed in to the browser; if none is signed in, Google's
  sign-in page appears; non-@sr.edu.sa accounts are still refused by the app.
  - «إيقاف» stops it for this visit; unticking «الدخول تلقائيًا عند فتح الصفحة» turns it off on that device; `?auto=0` in the link
    turns it off for that link. It does not repeat when the user comes back with the Back button.
  - Language and theme still travel with the link. The QR code (ictsru.github.io/coffee) gets the same automatic sign-in.
- Only `index.html` changed in behaviour; the Apps Script files carry the new version number.

## v4.6 — 2026-11-02
- **Fix: slots every 30 minutes again.** v4.5 lined slots up on the Settings › `SlotMinutes` grid; where that value was 60, the half-hour slots
  were switched off and the booking page showed one slot per hour. One-time automatic fix on the first load after deploying:
  `SlotMinutes` = 30, and for every upcoming day that has slots, an active slot every 30 minutes between that day's first and last slot
  (switched-off ones re-opened, missing ones added). Bookings untouched; a slot is still shown as taken only when a session overlaps it.
- The v4.5 grid check now follows the session length (30), not `SlotMinutes`.
- Menu item «إتاحة المواعيد كل نصف ساعة (إعادة فتح وإضافة المواعيد الناقصة)» runs the fix again on demand.

## v4.5 — 2026-11-02
- **Compact e-mail header (approved design)** — the coloured band is about a third of its old height (≈60 px, was 177 px) and everything sits
  on one row across the full width: icon · title and date · «Coffee with IT / 30 دقيقة». Mirrored automatically in English e-mails.
  Applies to every e-mail and keeps each type's colour. The inner badge box was removed, and the only table in the header now sits flush
  with its cell, so Outlook has no edge to draw a white line on.
- **Sessions are now 30 minutes** across the whole platform:
  - Default `SessionMinutes` = 30 and `SlotMinutes` = 30. **One-time automatic update** on the first load after deploying:
    Settings 10 → 30 and 15 → 30, and future empty slots that are off the 30-minute grid (e.g. 10:15, 10:45) are switched off.
    Existing bookings are kept. Menu item «ضبط مدة الجلسة على 30 دقيقة وإغلاق المواعيد المتداخلة» runs it again on demand.
  - **Overlap protection**: a slot is unavailable when any confirmed session overlaps it — on the booking page, when booking,
    and when an admin moves a booking. Slot generation never spaces slots closer than one session.
  - Wording everywhere follows Settings: booking page badge and times («30 دقيقة»), end times, e-mails (duration row, header label,
    calendar text), admin and «جلساتي» planned length; quick duration buttons 30/15/20/45/60.
  - GitHub sign-in page: «30 دقيقة فقط — حضوريًا في تقنية المعلومات أو في مكتبك أو عن بُعد عبر Zoom».
- Note: the awareness posters (`posters/`) still say «10 دقائق فقط» inside the images — they need to be re-exported.

## v4.4 — 2026-10-28
- **E-mail preview in the admin dashboard** — new header button «✉ معاينة الرسائل» opens a window that renders any e-mail exactly as the
  system sends it (same templates, embedded logos), with sample data:
  confirmation, booking update, cancellation, reminder, thank-you + rating, presenter e-mail.
  - Language: العربية / English (the presenter e-mail is Arabic only).
  - Attendance mode: on-site / employee's office / Zoom (for confirmation, update and reminder).
  - View: desktop / phone width.
  - Header details: subject, sender, recipient, reply-to and BCC list as configured in Settings.
  - «✉ إرسال هذه الرسالة إليّ» sends that exact e-mail to the signed-in admin only (subject prefixed «[معاينة]», no BCC) —
    the way to check it in Outlook or on a phone.
- New server functions `getEmailPreview`, `sendEmailPreview` (admins only). No change to the sent e-mails themselves.

## v4.3 — 2026-10-28
- **E-mails: white vertical lines in the coloured header removed (Outlook for Windows).** The header was a full-width table nested inside a
  padded cell; Outlook leaves a 1 px seam at the edge of such a table. The header is now flattened — the icon/label line, the title and the
  subtitle are each a full-width cell of the main table, all with `bgcolor`. Same fix applied to the lilac footer. Applies to every e-mail
  (confirmation, update, cancellation, reminder, thank-you + rating, presenter). Look unchanged otherwise.

## v4.2 — 2026-10-28
- **Admin dashboard layout**: «سجل الحجوزات» now comes right after the top section — indicators, then the filter card (which controls the log),
  then the bookings log. Presenters, ratings, topics and charts follow below. Printed report unchanged.
- Hint under «مقدمو الجلسات» now refers to the «✎ تعديل الحجز» button.

## v4.1 — 2026-10-28
- **Edit every field of a booking from the admin dashboard** — «✎ تعديل الحجز» on every booking (confirmed or cancelled) opens one dialog:
  - Employee: name, e-mail (@sr.edu.sa), department (official list), extension.
  - Session: topic (list or typed), date, time, attendance mode (+ building/office number), e-mail language, employee notes.
  - Follow-up: actual attendance, presenter, actual duration, session notes.
- Only changed fields are sent and saved (counter «حقول معدّلة» in the dialog). Required fields are checked and highlighted.
- **Moving a booking**: a new date/time is refused if another confirmed booking already fills that slot. The Google Calendar invitation
  is moved (time, location, guest when the e-mail changes) and the reminder is re-armed for the new time.
- **Optional e-mail to the employee** with the updated details («تم تحديث حجزك», in the booking's language). Ticked automatically when
  date, time or attendance mode change; can be unticked.
- **Change trail**: new Bookings columns `EditedBy`, `EditedAt`, `EditLog` (one line per save: time, admin, fields changed).
  The bookings log shows «✎ عُدّل …» under the booking number (hover for the history); the dialog shows «سجل التعديلات».
- The Ratings sheet is kept in step (name, e-mail, department, topic, date, time, mode). «جلساتي» shows the new data automatically.

## v4.0 — 2026-10-22
- **Admin dashboard layout**: «قائمة مقدمي الجلسات» and «صلاحيات الدخول على لوحة الإدارة» moved to the end of the page, after «سجل الحجوزات».
  Nothing else changed (still hidden in the printed report).

## v3.9 — 2026-10-22
- **Smaller ITOC logo in the footer** — the ITOC badge now has exactly the same height as the «For Support» box and sits on the same line
  (logo 32 px, was 40–46 px) on every page: booking, rating, «جلساتي», admin dashboard and the GitHub sign-in page.
  On phones the badge keeps its compact size under the support box. E-mails unchanged.

## v3.8 — 2026-10-22
- **E-mail to the presenter after each session** — once a session ends, its presenter receives (from itoc@sr.edu.sa) «سجّل تفاصيل جلستك»:
  employee and department, topic, date and time, attendance mode and office location, booking number, the employee's notes,
  and a button that opens «جلساتي». Sent once per session (new Bookings column `PresenterMailAt`).
  Not sent when: no presenter is assigned, the session is marked «لم يحضر», the duration is already recorded,
  the presenter has no e-mail in the Presenters sheet, or the session ended more than 7 days ago.
  Runs with the hourly automation (so it arrives within an hour of the session ending); a presenter assigned later is e-mailed on the next run.
  New setting `PresenterMail` (TRUE/FALSE). Admin dashboard: status label, «إرسال بريد المقدم التجريبي إليّ», and «✉ أُبلغ المقدم» in the bookings log.
- **Arabic is the default on every visit.** The page no longer follows the browser language or remembers English between visits.
  «English» (or a link with `?lang=en`, as in English e-mails) switches it for the current browser session only. The old saved
  language from v3.6–3.7 is cleared automatically. Theme (light/dark) still follows the device and remembers the user's choice.

## v3.7 — 2026-10-22
- **New page «جلساتي» (My sessions) for presenters** — `…/exec?page=my`, new file `apps-script/My.html`.
  - Any account listed and active in the Presenters sheet **with its e-mail** lands on «جلساتي» when it opens the app;
    the booking page stays one click away (`?page=book`). Others are not affected.
  - Shows only the sessions assigned to that presenter: date and time, topic, employee (name, e-mail, department, extension),
    attendance mode and location, booking number, the employee's notes, and the employee's rating and comment.
  - Indicators: sessions delivered, total minutes (and average per session), my average rating, sessions awaiting a duration.
  - Filters: all / awaiting details / upcoming / past, plus search.
  - The presenter records the **actual duration** (allowed once the session has started) and **session notes** (any time).
    Who the presenter is stays an admin decision; a presenter can edit only their own sessions.
  - Arabic / English and light / dark, like every other page.
- **Shows up in the admin dashboard automatically** — saves go to the same Bookings columns the dashboard reads
  (`AdminNotes`, `DurationMin`). New columns `DetailsBy`, `DetailsAt` record who saved and when; the bookings log shows
  «✓ سجّلها المقدم» or the admin's name. The dashboard refreshes quietly every 2 minutes and when its tab comes back into view
  (not while the details dialog is open or a field is being edited).
- Links: «جلساتي» on the booking page and in the admin header for presenters.

## v3.6 — 2026-10-22
- **English version of every page** — booking, rating, admin dashboard and the GitHub sign-in page.
  - «English / عربي» button in the white logo bar; the page switches instantly (no reload), including direction (LTR/RTL),
    dates («Sunday, 25 October»), messages from the server, confirmation dialogs, the printed report and the CSV headers.
  - First visit follows the browser language; the choice is remembered. The sign-in page passes the language (and theme) to the app (`?lang=en&theme=dark`).
  - Logos keep the letterhead layout in both languages (university right, ICTD left, ITOC bottom-left).
  - User data (names, departments, comments) is shown as entered.
- **Dark mode on every page** — moon/sun button next to the language button. First visit follows the device setting and keeps
  following it until the user picks one. Brand colours stay; cards, fields, pills and charts use dark tokens. Printing always uses the light colours.
- **E-mails in the language the person booked in** — confirmation, cancellation, reminder and thank-you + rating (subject, body,
  dates, attendance mode, office location, footer). New Bookings column `Lang` (`ar` / `en`). Calendar-invitation text follows it too.
  «إرسال نسخة تجريبية إليّ» sends the test in the dashboard's current language.
- **English names for topics** — new Topics column `TopicEn` (added automatically). Set it when adding a topic, or with «✎ الاسم الإنجليزي»
  in the topics list. Used on the English booking page, the rating page and English e-mails; the Arabic name stays the stored value.
- Optional setting **`OnsiteLocationEn`** — English text for the IT office location (falls back to `OnsiteLocation`).
- Source of the language/theme layer: `i18n/` (`runtime.js`, `theme.css`, `en.py` dictionary, `build.py` injects them into the pages).

## v3.5 — 2026-10-22
- **Tech background now comes from the shared SRU Brand Kit** (`https://ictsru.github.io/brand/css/sru-tech-bg.css`) instead of a copy inside
  each page: header bands carry the class `sru-tech-bg`, footers `sru-tech-bg-dark`. One update to the kit restyles this platform and every other one.
- If the kit cannot be reached, the pages fall back to their original solid purple — nothing breaks.
- `assets/sru-tech-bg.css` removed from this repository (it now lives in ICTSRU/brand).

## v3.4 — 2026-10-22
- **New tech background (approved option C «شبكة متصلة متحركة»)** on the purple header band and the footer of every page
  (booking, rating, admin dashboard, GitHub sign-in page): network nodes and lines drifting slowly over a purple → blue gradient.
  Motion stops for users with "reduce motion"; the pattern is removed in the printed admin report.
- **Smaller logos**: SRU and ICTD logos in the white bar 40 px (was 56/52/50 px); Coffee with IT mark 60 px on the booking and rating pages
  (was 76 px), 50 px on the admin dashboard (was 58 px), 56 px on the sign-in page (was 64 px).
- **New reusable file `assets/sru-tech-bg.css`** — the same pattern as a standalone stylesheet for any ICTD/ITOC project
  (classes `sru-tech-bg` for header bands, `sru-tech-bg-dark` for footers).
- Sign-in page version label corrected (showed v1.9).

## v3.3 — 2026-10-22
- **New attendance mode «في مكتبك»** (حضوري — يزورك فريق تقنية المعلومات في مكتبك), next to «حضوري» and «عن بُعد عبر Zoom».
  Choosing it opens two required fields: **رقم المبنى** and **رقم المكتب**. The location («مبنى 1 — مكتب 2122») is saved in the new
  Bookings column `Location`, used as the calendar-invitation location, and shown in the confirmation and reminder e-mails («مكان الجلسة — في مكتبك»)
  with its own checklist. Stored mode label: «حضوري — في مكتبك».
- **Session topic**: larger font in the drop-down (17 px, bold), and a new last option **«✎ موضوع آخر أو سؤال تود مناقشته…»**
  that opens a required text box (up to 200 characters). The typed text becomes the booking topic; new column `TopicOther` = TRUE marks it.
  The optional notes field is renamed «ملاحظات إضافية (اختياري)» to avoid repeating the same question.
- **Admin dashboard**: mode filter and attendance-mode chart now have three parts (مقر تقنية المعلومات / مكتب الموظف / Zoom); the bookings log shows
  «في المكتب» with the building and office number; typed topics carry a «موضوع مقترح» badge, are grouped as «موضوع آخر (مقترح من الموظف)»
  in the topic chart and filter; CSV adds «نوع الموضوع» and «مكان الجلسة (المكتب)».

## v3.2 — 2026-10-22
- **Minutes instead of hours** in the admin dashboard: top KPI «إجمالي دقائق الجلسات», presenters KPI «إجمالي الدقائق»,
  per-presenter table column «إجمالي الدقائق» (the hours and h/min columns were removed) and the bar chart «إجمالي الدقائق لكل مقدم».
- **Bookings log reformatted to fit the page without horizontal scrolling** (17 columns → 9 grouped columns, fixed layout):
  الموعد (date, time, booking no.) · الموظف (name, e-mail, department · extension) · الموضوع (up to 3 lines, full text on hover) ·
  الحالة (mode + status) · الحضور الفعلي · مقدم الجلسة / المدة · الملاحظات (session notes + employee notes, labelled) · التقييم · إجراء.

## v3.1 — 2026-10-22
- **Session details in the bookings log (admin).** New «✎ تسجيل التفاصيل» action on every confirmed booking opens a dialog with:
  - **مقدم الجلسة** — chosen from a drop-down (Presenters list only),
  - **الوقت المستغرق** — actual duration in minutes (1–240, quick buttons 10/5/15/20/30),
  - **ملاحظات الجلسة** — admin notes (up to 500 characters).
  Saved in the new Bookings columns `Presenter`, `AdminNotes`, `DurationMin`. The table shows three new columns; the attendee's own notes column is renamed «ملاحظات الموظف».
- **Presenters dashboard** (follows all filters): number of presenters, sessions delivered, total hours, average duration, and a per-presenter table
  (sessions, total time, total hours, average duration, average rating) with a totals row and an hours bar chart. Sessions marked «لم يحضر» are not counted.
  New KPI «إجمالي ساعات الجلسات» in the top row; new filter «مقدم الجلسة» (including «غير محدد»).
- **Presenter list management**: new sheet `Presenters`, pre-filled from the ITOC Team Directory v1.0; add from a team drop-down or type an outside name; enable / disable.
- **Admin access management from the dashboard**: new sheet `Admins`. The owner (m.elmahdy@sr.edu.sa) grants access by picking a team member
  (drop-down) or typing an @sr.edu.sa address, and can suspend, restore or remove it. Other admins see the list read-only. The owner can never be removed.
  Addresses already in Settings › AdminEmails are carried over automatically (the setting still works; a suspended address stays blocked).
- CSV export and the printed report include presenter, duration and session notes.

## v3.0 — 2026-10-20
- **Outlook for Windows: logos now appear without "Click here to download pictures".** The SRU, ICTD, Coffee with IT and ITOC
  logos are embedded in every e-mail (inline `cid:` images, about 15 KB) instead of being linked from GitHub; Gmail shows them too.
- **No more white vertical lines in the purple header in Outlook**: the header is one full-width table and every cell carries a
  `bgcolor` attribute (Outlook ignores CSS backgrounds on nested tables); the "Coffee with IT · 10 min" label is a table cell, not an inline-block.
- **"Coffee with IT" no longer reversed to "IT with Coffee" in Outlook**: Latin names (Coffee with IT, Read AI, …) are wrapped in
  `dir="ltr"` spans inside Arabic text.
- Time reads «من 10:30 إلى 10:40» with normal spaces (Outlook dropped the space before the second time).
- Reminder e-mail: Latin words in the topic get the same treatment.

## v2.9 — 2026-10-20
- **New Coffee with IT logo everywhere** (cup with digital steam and circuit lines, «Coffee with IT · قهوة مع تقنية المعلومات»).
  - Pages: booking page, rating page, admin dashboard and the GitHub landing page show the new cup on a white rounded tile
    (embedded in the page, so it appears even before GitHub assets are updated).
  - E-mails (confirmation, cancellation, reminder, thank-you + rating): hero uses `assets/cwit-badge.png` (52 px).
    A new file name is used so Gmail's image cache cannot show the old logo.
  - Browser tab / home-screen icon: `assets/cwit-favicon.png`.
  - Awareness posters (Arabic + English, PNG + PDF): the old logo in the "Book a session" box was replaced.
- Assets regenerated from the supplied artwork with a transparent background: `cwit-logo`, `cwit-logo-white`, `cwit-mark`,
  `cwit-icon`, `cwit-mark-white` (kept for older e-mails). The old SVG versions of the previous logo were removed.

## v2.8 — 2026-10-20
- **Google Meet no longer attached to invitations (reworked).** Events are now inserted directly through the Calendar API with
  `conferenceDataVersion=1` and no conference, which stops Calendar from auto-adding Meet; any Meet still attached is stripped
  (two methods) before the attendee is added and the invitation is sent.
- The menu check «فحص المُرسِل والتقويم (ITOC)» now also reports whether the Calendar API service is enabled and whether Meet
  is still forced by the domain policy (test event created and removed).

## v2.7 — 2026-10-20
- **Side booking summary removed.** The page is now a single centred column (max 820 px); the summary and the «تأكيد الحجز»
  button appear once, as step 5 after «بياناتك».
- **«حجوزاتي القائمة»** moved from the side panel to a card above step 1, shown only when the user has an active booking (with the cancel button).

## v2.6 — 2026-10-20
- **Fixed «يرجى اختيار موضوع الجلسة من القائمة» after a topic was selected.** The server compared the trimmed topic with the
  untrimmed Topics sheet value, so a trailing/double space or invisible character rejected a valid choice. Topics are now
  normalised (spaces, non-breaking spaces, invisible marks, Unicode form) on both sides; adding/toggling topics uses the same rule.
- **Booking summary added at the end of the page** (step 5, after «بياناتك»): topic, date, time, attendance mode, name and
  department, with its own «تأكيد الحجز» button and a hint until the required fields are complete. It stays in sync with the side summary.

## v2.5 — 2026-10-20
- **Google Meet removed from calendar invitations.** The event is created without guests, Google Meet (conferenceData) is stripped
  through the Calendar advanced service, then the attendee is added and the invitation is sent — the e-mail no longer shows
  "Join with Google Meet", meeting link or dial-in numbers. The Zoom link stays in the location and description.
- `appsscript.json` enables the **Google Calendar API v3** advanced service (identifier `Calendar`).
- Fallback: if the advanced service is not enabled, the invitation is still sent the previous way and a warning is logged.

## v2.4 — 2026-10-20
- **Calendar invitations now come from ITOC**: booking events are created on the itoc@sr.edu.sa calendar (organizer = ITOC)
  instead of the deploying account's calendar. Settings › CalendarId `primary` or empty now means itoc@sr.edu.sa; `me` keeps the old behaviour.
- The shared ITOC calendar is subscribed automatically the first time it is used.
- No more silent fallback: if the ITOC calendar is not shared with edit rights, a warning is logged.
- New menu item **فحص المُرسِل والتقويم (ITOC)** checks the e-mail sender alias and write access to the ITOC calendar and says exactly what is missing.

## v2.3 — 2026-10-20
- Booking confirmation (on-site): removed the checklist item «أحضر جهازك المحمول لتطبيق الإعدادات مباشرة أثناء الجلسة». The list now has two items.

## v2.2 — 2026-10-20
- **Question marks removed from all e-mails.** Emoji (✅ ⏰ 📅 📍 🎥 ✓ ✕ ★) and hidden Unicode direction marks showed as «?» in some
  mail clients (Outlook for Windows). They are gone from every subject, hero and body; the hero now shows the Coffee with IT mark and title only.
- **Booking confirmation e-mail redesigned**: clearer opening, "تفاصيل الحجز" card (topic, date, time, duration on its own row, attendance mode,
  booking number), numbered "قبل الجلسة" checklist (works in RTL in every client), and a «إدارة الحجز» button.
- Times read «من 11:00 إلى 11:10» without hidden marks; the Zoom meeting ID is shown as 813-3519-1824 so its groups never reverse.
- English words in the topic (e.g. "Read AI") stay attached to the preceding Arabic word with a proper space in the details card.

## v2.1 — 2026-10-20
- **All e-mails are now sent from itoc@sr.edu.sa** (was the deploying account, m.elmahdy@sr.edu.sa): booking confirmation,
  cancellation, reminder and the thank-you + rating e-mail. Display name stays «Coffee with IT · ITOC»; replies still go to servicedesk@sr.edu.sa.
- Sending moved from `MailApp` to `GmailApp` (one helper, `mail_`) so a "Send mail as" alias can be used. New setting `MailFrom` (default itoc@sr.edu.sa).
- Safety fallback: if the deploying account cannot send as the configured address, the e-mail still goes out from the account itself
  and a warning is logged; the admin test e-mail reports the sender actually used.

## v2.0 — 2026-10-19
- **Rating e-mail fixed for Outlook for Windows**: the 1–5 choices broke into scattered boxes because Outlook ignores `display:block`,
  borders and radius on links. Each choice is now a fixed-size table cell carrying the border and background; all five are equal width and height.
- Rating scale reads 1 → 5 from the right in the e-mail and on the rating page (consistent in every client).
- Hero (all e-mails): solid "Coffee with IT · 10 min" badge (Outlook ignored the translucent one) and the icon circle is now a table cell.
- Time range keeps its spaces («من 10:00 إلى 10:10»); English phrases in the topic such as "Read AI" no longer split across lines.

## v1.9 — 2026-10-19
- **Thank-you + rating e-mail after each session**, following the Event Attendance platform's model: one overall-satisfaction question on a
  5-point scale (bilingual labels) with clickable 1–5 buttons, then an open suggestions question on the rating page.
- New **rating page** (`Rate.html`, `?page=rate&id=…`): restricted to the attendee, one response per booking (resubmitting updates it),
  available only after the session ends. Responses are stored in the new **Ratings** sheet.
- Sending: manual per booking or in bulk ("all ended sessions") from the admin dashboard, plus an automatic hourly job (`hourlyJobs`,
  which also sends the reminders) that e-mails each attendee `ThanksDelayMinutes` (default 30) after the session ends. No-shows are skipped.
  The admin dashboard can send a test copy and turn on the automation.
- **Admin dashboard → Session evaluation**: average rating, number of responses, response rate, satisfaction %, distribution 1–5,
  average by topic, latest comments; rating column in the bookings table; rating and comment in the CSV export. All follow the active filters.
- **E-mails use the Cairo font** (loaded from Google Fonts), with Tahoma as the fallback for clients that block web fonts (Gmail, Outlook for Windows).
- New settings: `AutoThanks`, `ThanksDelayMinutes`, `WebAppUrl`.

## v1.8 — 2026-10-19
- Booking page: after a successful booking, the summary button changes to a green «✓ تم تأكيد الحجز» (disabled) until the user returns to the slots.
- Booking page: times read «من 11:45 إلى 11:55» in the summary and on the confirmation card (they had appeared reversed as 11:55 – 11:45).
- E-mail: the Zoom meeting ID (813 3519 1824) and the times are wrapped in Unicode left-to-right marks, so they no longer appear reversed in Gmail, which strips `dir` attributes.

## v1.7 — 2026-10-19
- Remote (Zoom) bookings: the confirmation and reminder e-mails include the Zoom meeting link
  (a "انضم إلى الجلسة عبر Zoom" button, the meeting ID and the full link). The link is also added to the calendar invite.
- The link comes from Settings › ZoomLink. If that cell is empty or still holds the placeholder, the built-in meeting
  (ID 813 3519 1824) is used.

## v1.6 — 2026-10-19
- Every booking e-mail (confirmation, cancellation, reminder) is now blind-copied (BCC) to **servicedesk@sr.edu.sa and m.elmahdy@sr.edu.sa**.
  Settings › NotifyEmail accepts several addresses (separated by `;` or `,`). Duplicates and the attendee's own address are removed automatically.

## v1.5 — 2026-10-19
- New **Coffee with IT logo** (approved proposal 2, "بخار رقمي": a cup whose steam is drawn as circuit lines with network nodes, in ITOC teal and SRU purple).
  Assets in `assets/`: color mark, white mark, app icon and horizontal lockups (SVG + PNG).
- Logo added to the booking page, admin dashboard and sign-in page headers, the e-mail header, and the browser tab icon (favicon).

## v1.4 — 2026-10-19
- E-mails: for remote (Zoom) bookings, the Zoom link box and the calendar line are replaced by
  "سيتم إرسال دعوة اجتماع Zoom".
- E-mails: the time is written as «من 11:45 إلى 11:55 · مدة الجلسة 10 دقائق». This removes the brackets that were flipping in Gmail.

## v1.3 — 2026-10-19
- **Admin dashboard** (`?page=admin`, admins only): KPIs (confirmed, upcoming, in person/remote, attendance rate, cancellations, sign-ins);
  filters (date range, quick ranges, status, mode, attendance, department, topic, search); charts by topic, department, mode and day;
  bookings table with attendance marking (حضر / لم يحضر) and cancellation (attendee notified); CSV export (Excel-ready, Arabic);
  printable A4 report / PDF of the filtered view.
- **Session topics**: new Topics sheet; required topic dropdown on the booking page; admins add, enable or disable topics from the dashboard.
  Each booking stores its topic, which appears in e-mails, calendar invites, reports and exports.
- **E-mails redesigned** (confirmation, cancellation, reminder): branded header with logos, details card, Zoom button or location box,
  calendar link, support footer with the ITOC logo. Every e-mail sends a **BCC copy to m.elmahdy@sr.edu.sa** (or Settings › NotifyEmail).
- Booking page shows an "لوحة الإدارة" link to admins.
- Bookings sheet gains the Attendance and Topic columns automatically.

## v1.2 — 2026-10-19
- Sign-in page connected to the deployed booking app (Apps Script Web App, sr.edu.sa domain).
- QR code for https://ictsru.github.io/coffee/ added to the sign-in page (desktop only) and provided in `assets/` (PNG + SVG).
- Packaged as a GitHub Pages repository: `index.html` at the root, app source in `apps-script/`, posters in `posters/`.
- Posters: real QR code and booking link (ictsru.github.io/coffee) replace the placeholders. Arabic v2.6, English v2.4.

## v1.1 — 2026-10-19
- Footer: ITOC logo linked to the ITOC forms hub, plus the support line
  ("For Support: Dial * or Send email to: servicedesk@sr.edu.sa").
- "Your details": e-mail field auto-filled (read-only) from the signed-in @sr.edu.sa account.
- Department: required dropdown built verbatim from the official SRU departments list (Oct 2026).

## v1.0 — 2026-10-19
- First release: date → time → attendance mode (in person / Zoom) → details.
- Google Sheet backend (Settings, Slots, Bookings, SignIns), automatic slot generation.
- @sr.edu.sa-only access, ITOC sign-in landing page, sign-in log (email, date, time).
- Confirmation/cancellation e-mails, optional calendar invite and hourly reminders; capacity lock; one active booking per user.

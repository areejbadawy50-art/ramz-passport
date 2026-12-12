"use strict";
/* RAMZ — browser UI, bilingual (AR/EN).
   MRZ engine and OCR run entirely in this page; nothing is uploaded. */
(() => {
  const $ = (s) => document.querySelector(s);
  const LS_LANG = "ramz-lang";
  const supported = ["ar", "en"];
  let lang = supported.includes(localStorage.getItem(LS_LANG)) ? localStorage.getItem(LS_LANG) : "ar";
  window.RAMZ_LANG = lang;

  /* ---------------- i18n ---------------- */
  const M = {
    ar: {
      "app.title": "رمز — فحص جوازات السفر",
      "brand.sub": "Passport MRZ Verification",
      "offline.preparing": "جاري تجهيز ملفات القراءة للعمل بدون إنترنت…",
      "install": "ثبّت التطبيق",
      "tab.image": "صورة الجواز",
      "tab.text": "كتابة السطرين",
      "tab.about": "الدقة وطريقة العمل",
      "drop.title": "صوّر صفحة البيانات أو اختار صورة من جهازك",
      "drop.hint": "صوّر صفحة البيانات كاملة وخلي البيانات المطبوعة والسطرين واضحين ومستقيمين — وعلى الكمبيوتر ممكن تسحب الصورة هنا",
      "drop.camera": "صوّر بالكاميرا",
      "drop.choose": "اختار صورة جاهزة",
      "viz.langLabel": "لغة البيانات المطبوعة:",
      "viz.langHint": "اختار لغة البيانات المطبوعة في الصفحة نفسها. الجوازات المصرية والعربية: «العربية + English».",
      "samples.title": "عينات جاهزة للتجربة",
      "samples.hint": "اختار عينة سليمة أو عينة متلاعب فيها وشوف التقرير. العينات بتتولّد عشوائياً بأرقام تحقق صحيحة.",
      "samples.new": "عينات جديدة",
      "mrz.title": "سطور الـ MRZ",
      "mrz.line1": "السطر الأول",
      "mrz.line2": "السطر التاني",
      "mrz.check": "افحص",
      "footer.privacy": "الصورة بتتقري على جهازك ومابتتحفظش",
      "footer.disclaimer": "النتيجة مؤشر اشتباه مش حكم قانوني",
      "alert.empty": "اكتب السطرين الأول أو صوّر الجواز",
      "ocr.preparing": "بجهّز موديل قراءة حروف الجوازات… (أول مرة بس بياخد ثواني)",
      "ocr.viz": "بقرا البيانات المطبوعة أعلى الصفحة للمقارنة…",
      "ocr.done": "✓ اتقرا السطرين. راجعهم لو حابب، والفحص شغال دلوقتي.",
      "ocr.noMrz": "ملقيتش سطري الـ MRZ في الصورة. قرّب الكاميرا على السطرين اللي تحت الصفحة وخليهم مستقيمين، أو اكتبهم بإيدك تحت.",
      "ocr.error": "حصلت مشكلة في قراءة الصورة",
      "ocr.loadFail": "تعذّر تحميل ملفات القراءة. اتأكد إن الإنترنت شغال وجرّب تاني.",
      "ocr.retry": "إعادة المحاولة",
      "ocr.retrying": "بجرب تاني…",
      "ocr.details": "تفاصيل تقنية",
      "ocr.files": "فحص الملفات",
      "ocr.checking": "بفحص…",
      "ocr.fileMissing": "ملف من ملفات القراءة مش موجود على السيرفر. لو التطبيق مرفوع على GitHub راجع إن مجلدَي tessdata وvendor اترفعوا كاملين.",
      "ocr.fileDownload": "تنزيل ملفات القراءة وقف قبل ما يخلص. دي بتحصل أول مرة بس (حوالي 18 ميجابايت) — جرّب تاني على شبكة ثابتة.",
      "ocr.offline": "جهازك مش متصل بالإنترنت. ملفات القراءة بتتنزّل مرة واحدة، وبعدها التطبيق يشتغل أوفلاين.",
      "ocr.browser": "المتصفح ده مش قادر يشغّل محرك القراءة. جرّب Chrome أو Edge أو Safari حديث، وافتح التطبيق في تبويب عادي مش من جوه تطبيق تاني.",
      "ocr.imgFail": "الصورة مش مقروءة",
      "image.unclear": "⚠️ الصورة مش واضحة كفاية — النتيجة ممكن تتأثر. صوّر تاني في إضاءة أحسن والسطرين مستقيمين وقريبين.",
      "image.fallback": "الخط في الصورة مش خط الجوازات المعتاد (OCR-B)، فاتقرت بطريقة عامة — راجع السطرين.",
      "image.low": "في {n} حرف القراءة فيهم مش أكيدة — راجع السطرين لو حابب.",
      "broken.title": "الصورة ماتقرتش كويس — مفيش حكم",
      "broken.body": "الحروف اللي اتقرت مش منطقية ({n} حاجات أساسية زي نوع الوثيقة أو كود الدولة أو التواريخ)، وده معناه إن القراية غلط مش إن الجواز مزوّر.",
      "broken.tip": "جرّب: صوّر السطرين اللي تحت الصفحة من قريب، والجواز مفرود ومستقيم، في إضاءة كويسة ومن غير لمعة. أو اكتب السطرين بإيدك فوق ودوس «افحص».",
      "err.prefix": "حصلت مشكلة في الفحص (",
      "err.suffix": "). جرّب تاني.",
      "report.mrzAfter": "الـ MRZ بعد الفحص",
      "report.legend.fail": "فشل",
      "report.legend.read": "غالباً خطأ قراءة",
      "report.legend.warn": "ملاحظة",
      "report.fixes": "اتصلّح {n} حرف من القراءة تلقائياً: {list}",
      "report.identity": "البيانات المقروءة",
      "report.checks": "الفحوصات ({n})",
      "report.expected": "المتوقع",
      "report.found": "الموجود",
      "report.viz": "مقارنة البيانات المطبوعة (VIZ) مع MRZ",
      "report.vizDesc": "قراءة مبدئية للحقول حسب اللغة المختارة. الاسم بكتابة مختلفة يحتاج مراجعة. اختلاف الحقول يستدعي المراجعة ولا يثبت التزوير.",
      "report.vizNone": "مقدرناش نقرا حقول البيانات المطبوعة بثقة كافية من الصورة دي. جرّب صورة أوضح أو استخدم كتابة السطرين.",
      "report.vizWarn": "البيانات المطبوعة لا تطابق الـ MRZ في {n} حقل — راجع الحقول المعلّمة على الصورة. تم رفع درجة الاشتباه، والاختلاف مؤشر للمراجعة وليس إثبات تزوير.",
      "report.derived": "(من الاسم الكامل)",
      "report.print": "حفظ التقرير PDF",
      "report.json": "تنزيل JSON",
      "report.score": "درجة الاشتباه من 100",
      "report.passedOf": "{pass} فحص عدّى من {total}",
      "viz.field.passport_no": "رقم الجواز",
      "viz.field.surname": "اسم العائلة",
      "viz.field.given_names": "الأسماء الأولى",
      "viz.field.full_name": "الاسم الكامل",
      "viz.field.dob": "تاريخ الميلاد",
      "viz.field.expiry": "تاريخ الانتهاء",
      "viz.field.sex": "الجنس",
      "viz.field.nationality": "الجنسية",
      "viz.status.match": "متطابق",
      "viz.status.different": "عدم تطابق — راجع الصورة",
      "viz.status.review": "راجع اختلاف كتابة الاسم",
      "viz.status.unread": "غير قادر على التحقق",
      "viz.legend.match": "متطابق",
      "viz.legend.different": "عدم تطابق",
      "viz.legend.review": "راجع الاسم",
      "viz.legend.unread": "غير مؤكد",
      "viz.diff": "الفرق في الخانة {pos}: {a} ≠ {b}",
      "viz.mrzUncertain": "قراءة الـ MRZ غير مؤكدة — راجع يدويًا",
      "viz.vizWeak": "قراءة البيانات المطبوعة غير مؤكدة — راجع يدويًا",
      "viz.whyMrz": "الـ MRZ مش مقروء في الحقل ده",
      "viz.whyViz": "البيانات المطبوعة مش مقروءة في الحقل ده",
      "viz.whyBoth": "مفيش قراءة من الطرفين",
      "viz.tipTitle": "ليه «غير قادر على التحقق»؟",
      "viz.tipBody": "بعض الحقول ({n}) مفيش فيها قراءة من ناحية واحدة على الأقل، فمفيش حاجة نقارن بيها — وده مش معناه تزوير. لو الصفحة فيها بيانات عربية اختاري «العربية + English» في لغة البيانات المطبوعة، ولو القيم بعيدة عن عناوينها صوّر الصفحة كاملة من غير قطع.",
      "viz.reread": "إعادة قراءة الطباعة باللغة المختارة",
      "viz.rereading": "بقرا الطباعة تاني…",
      "gender.M": "ذكر",
      "gender.F": "أنثى",
      "gender.<": "غير محدد",
      "field.surname": "الاسم الأخير",
      "field.given": "الاسم",
      "field.passport": "رقم الجواز",
      "field.nationality": "الجنسية",
      "field.issuer": "الدولة المُصدِرة",
      "field.dob": "تاريخ الميلاد",
      "field.sex": "النوع",
      "field.expiry": "تاريخ الانتهاء",
      "field.personal": "الرقم الشخصي",
    },
    en: {
      "app.title": "RAMZ — Passport screening",
      "brand.sub": "Passport MRZ Verification",
      "offline.preparing": "Preparing the offline reading files…",
      "install": "Install the app",
      "tab.image": "Passport image",
      "tab.text": "Type the lines",
      "tab.about": "Accuracy & how it works",
      "drop.title": "Photograph the data page or choose an image from your device",
      "drop.hint": "Capture the full data page with the printed data and both MRZ lines clear and straight. On desktop you can drag the image here.",
      "drop.camera": "Take a photo",
      "drop.choose": "Choose an image",
      "viz.langLabel": "Printed data language:",
      "viz.langHint": "Pick the language printed on the data page itself. Arabic passports: \"العربية + English\".",
      "samples.title": "Ready-made samples",
      "samples.hint": "Pick a clean or a tampered sample and see the report. Samples are randomly generated with valid check digits.",
      "samples.new": "New samples",
      "mrz.title": "MRZ lines",
      "mrz.line1": "Line 1",
      "mrz.line2": "Line 2",
      "mrz.check": "Run check",
      "footer.privacy": "The image is read on your device and never stored",
      "footer.disclaimer": "The result is a suspicion indicator, not a legal verdict",
      "alert.empty": "Type the two lines first or photograph the passport.",
      "ocr.preparing": "Preparing the passport OCR model… (first time only, takes a few seconds)",
      "ocr.viz": "Reading the printed data at the top of the page for comparison…",
      "ocr.done": "✓ Lines read. Review them if you like — the check is running now.",
      "ocr.noMrz": "Could not find the MRZ lines in this image. Move the camera closer to the two lines at the bottom of the page and keep them straight, or type them below.",
      "ocr.error": "Something went wrong while reading the image",
      "ocr.loadFail": "Could not load the reading files. Check your connection and try again.",
      "ocr.retry": "Try again",
      "ocr.retrying": "Retrying…",
      "ocr.details": "Technical details",
      "ocr.files": "Check files",
      "ocr.checking": "Checking…",
      "ocr.fileMissing": "A reading file is missing on the server. If the app is on GitHub, check that both the tessdata and vendor folders were uploaded completely.",
      "ocr.fileDownload": "Downloading the reading files stopped before finishing. This happens on the first run only (about 18 MB) — try again on a stable connection.",
      "ocr.offline": "Your device is offline. The reading files download once, then the app works offline.",
      "ocr.browser": "This browser cannot run the reading engine. Use a recent Chrome, Edge or Safari, and open the app in a normal tab rather than inside another app.",
      "ocr.imgFail": "The image cannot be read",
      "image.unclear": "⚠️ The image is not clear enough — the result may be affected. Retake it in better light with both lines straight and close.",
      "image.fallback": "The font does not look like standard passport OCR-B, so a general reading was used — review the two lines.",
      "image.low": "{n} characters had an uncertain reading — review the two lines if you like.",
      "broken.title": "The image was not read clearly — no verdict",
      "broken.body": "The decoded characters are not plausible ({n} basic items such as document type, country code or dates), which means the reading is wrong, not that the passport is forged.",
      "broken.tip": "Try photographing the two lines at the bottom of the page close-up, with the passport flat and straight, in good light and without glare. Or type the two lines above and press “Run check”.",
      "err.prefix": "The check failed (",
      "err.suffix": "). Please try again.",
      "report.mrzAfter": "MRZ after checking",
      "report.legend.fail": "Failed",
      "report.legend.read": "Likely reading error",
      "report.legend.warn": "Note",
      "report.fixes": "Auto-corrected {n} character(s) from the reading: {list}",
      "report.identity": "Decoded data",
      "report.checks": "Checks ({n})",
      "report.expected": "Expected",
      "report.found": "Found",
      "report.viz": "Printed data (VIZ) vs MRZ",
      "report.vizDesc": "A preliminary reading of the fields in the selected language. A name spelled differently needs review. A field difference calls for review and does not prove forgery.",
      "report.vizNone": "The printed data fields could not be read confidently from this image. Try a clearer photo, or type the two MRZ lines.",
      "report.vizWarn": "The printed data does not match the MRZ in {n} field(s) — review the fields marked on the image. The suspicion score has been raised; a difference is a reason for manual review, not proof of forgery.",
      "report.derived": "(from full name)",
      "report.print": "Save report (PDF)",
      "report.json": "Download JSON",
      "report.score": "Suspicion score out of 100",
      "report.passedOf": "{pass} of {total} checks passed",
      "viz.field.passport_no": "Passport No.",
      "viz.field.surname": "Surname",
      "viz.field.given_names": "Given names",
      "viz.field.full_name": "Full name",
      "viz.field.dob": "Date of birth",
      "viz.field.expiry": "Date of expiry",
      "viz.field.sex": "Sex",
      "viz.field.nationality": "Nationality",
      "viz.status.match": "Match",
      "viz.status.different": "Mismatch detected — check the image",
      "viz.status.review": "Review the name spelling",
      "viz.status.unread": "Unable to verify",
      "viz.legend.match": "Match",
      "viz.legend.different": "Mismatch",
      "viz.legend.review": "Review name",
      "viz.legend.unread": "Unverified",
      "viz.diff": "Differs at position {pos}: {a} ≠ {b}",
      "viz.mrzUncertain": "The MRZ reading was uncertain — verify manually",
      "viz.vizWeak": "The printed value was read with low confidence - verify manually",
      "viz.whyMrz": "The MRZ was not read for this field",
      "viz.whyViz": "The printed value was not read for this field",
      "viz.whyBoth": "Neither side could be read",
      "viz.tipTitle": "Why \"Unable to verify\"?",
      "viz.tipBody": "{n} field(s) have no reading on at least one side, so there is nothing to compare - this is not a sign of forgery. If the page has Arabic data, choose \"العربية + English\" as the printed-data language; if values sit far from their labels, capture the whole page uncropped.",
      "viz.reread": "Re-read printed data in the selected language",
      "viz.rereading": "Re-reading printed data…",
      "gender.M": "Male",
      "gender.F": "Female",
      "gender.<": "Unspecified",
      "field.surname": "Surname",
      "field.given": "Given names",
      "field.passport": "Passport No.",
      "field.nationality": "Nationality",
      "field.issuer": "Issuing country",
      "field.dob": "Date of birth",
      "field.sex": "Sex",
      "field.expiry": "Date of expiry",
      "field.personal": "Personal No.",
    },
  };
  const t = (key) => (M[lang] && M[lang][key]) || M.ar[key] || key;

  const LEVEL_EN = { clean: "Clear", notice: "Notice", suspicious: "Suspicious", high: "High suspicion" };
  const LEVEL_ICON = {
    clean: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="m8 12.3 2.7 2.7L16.5 9" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    notice: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.8v5.1" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="16.4" r="1.15" fill="currentColor"/></svg>',
    suspicious: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.2 3.6 18.6h16.8L12 3.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 9v4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="15.8" r="1.1" fill="currentColor"/></svg>',
    high: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.5 8.5 8 9 4.5-.5 8-4 8-9V6l-8-3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };

  const COUNTRY_EN = {
    EGY: "Egypt", SAU: "Saudi Arabia", ARE: "United Arab Emirates", JOR: "Jordan", KWT: "Kuwait",
    QAT: "Qatar", BHR: "Bahrain", OMN: "Oman", SDN: "Sudan", LBY: "Libya", TUN: "Tunisia",
    DZA: "Algeria", MAR: "Morocco", IRQ: "Iraq", SYR: "Syria", LBN: "Lebanon", PSE: "Palestine",
    YEM: "Yemen", TUR: "Türkiye", FRA: "France", GBR: "United Kingdom", USA: "United States",
    D: "Germany", DEU: "Germany", ITA: "Italy", ESP: "Spain", CAN: "Canada", CHN: "China",
    IND: "India", UTO: "ICAO sample state (Utopia)",
  };
  // viz.js compares printed nationality names against the MRZ country code.
  window.RAMZ_COUNTRY_EN = COUNTRY_EN;

  const SAMPLE_AR = [
    "عينة ICAO الرسمية (Doc 9303)",
    "جواز وهمي سليم",
    "متلاعب فيه: تغيير رقم في تاريخ الميلاد",
    "متلاعب فيه: تغيير رقم في تاريخ الانتهاء (تمديد الصلاحية)",
    "متلاعب فيه: تغيير رقم في رقم الجواز",
    "متلاعب فيه: تزوير محترف: تغيير الميلاد وإعادة حساب أرقام التحقق",
  ];
  const SAMPLE_EN = [
    "ICAO official sample (Doc 9303)",
    "Clean synthetic passport",
    "Tampered: a digit in the date of birth",
    "Tampered: a digit in the expiry date (validity extension)",
    "Tampered: a digit in the passport number",
    "Tampered: expert forgery (all check digits recomputed)",
  ];

  /* ---------------- state ---------------- */
  let lowConf = null;
  let source = "text";
  let lastReport = null;
  let vizReadings = null;
  let vizBoxes = null;
  let vizUncertain = false;
  let mrzUnclear = false;
  let previewSrc = null;
  let imageJob = 0;
  let pendingFile = null;
  let lastImageFile = null;
  let lastOcrImg = null;
  let lastVizBand = null;
  let readingImage = false;
  let hintData = null;
  let currentSamples = [];
  let statsCache = null;
  let statsPromise = null;
  let statsFailed = false;

  /* ---------------- language ---------------- */
  function applyStatic() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    window.RAMZ_LANG = lang;
    document.title = t("app.title");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    document.querySelectorAll("#viz-language option").forEach((o) => {
      if (o.value === "ara") o.textContent = lang === "ar" ? "العربية + English" : "Arabic + English";
      if (o.value === "fra") o.textContent = lang === "ar" ? "Français + English" : "French + English";
      if (o.value === "spa") o.textContent = lang === "ar" ? "Español + English" : "Spanish + English";
      if (o.value === "deu") o.textContent = lang === "ar" ? "Deutsch + English" : "German + English";
    });
    renderSamples();
    applyHint();
    if (lastReport) render(lastReport, { scroll: false });
    if ($("#tab-about").classList.contains("active")) renderAbout();
  }

  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
    const next = b.dataset.lang;
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem(LS_LANG, lang); } catch (_) {}
    applyStatic();
    document.dispatchEvent(new CustomEvent("ramz:lang"));
  }));

  /* ---------------- tabs ---------------- */
  document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => {
      const on = x === tab;
      x.classList.toggle("active", on);
      x.setAttribute("aria-selected", String(on));
    });
    document.querySelectorAll(".panel").forEach((p) => {
      const on = p.id === "tab-" + tab.dataset.tab;
      p.classList.toggle("active", on);
      p.hidden = !on;
    });
    const about = tab.dataset.tab === "about";
    $("#editor").classList.toggle("hidden", about);
    $("#result").classList.toggle("hidden", about || !lastReport);
    if (about) renderAbout();
  }));

  /* ---------------- MRZ inputs ---------------- */
  function updateCount() {
    [["#l1", "#c1"], ["#l2", "#c2"]].forEach(([i, c]) => {
      const n = $(i).value.replace(/\s/g, "").length;
      $(c).textContent = n + "/44";
      $(c).className = "count " + (n === 44 ? "ok" : n ? "bad" : "");
    });
  }
  ["#l1", "#l2"].forEach((id) => $(id).addEventListener("input", (e) => {
    const el = e.target, pos = el.selectionStart;
    el.value = el.value.toUpperCase();
    try { el.setSelectionRange(pos, pos); } catch (_) {}
    resetImageState();
    updateCount();
  }));
  updateCount();

  function resetImageState() {
    imageJob++;
    pendingFile = null;
    vizReadings = null;
    vizBoxes = null;
    vizUncertain = false;
    mrzUnclear = false;
    source = "text";
    lowConf = null;
    hintData = null;
    $("#confhint").textContent = "";
  }

  /* ---------------- samples ---------------- */
  function sampleLabel(i) {
    const list = lang === "ar" ? SAMPLE_AR : SAMPLE_EN;
    return list[i] || (currentSamples[i] && currentSamples[i].label) || "";
  }
  function renderSamples() {
    const box = $("#samples");
    if (!box) return;
    box.innerHTML = "";
    currentSamples.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = i <= 1 ? "clean" : "tampered";
      b.textContent = sampleLabel(i);
      b.onclick = () => {
        $("#l1").value = s.line1;
        $("#l2").value = s.line2;
        resetImageState();
        updateCount();
        runCheck();
      };
      box.appendChild(b);
    });
    const more = document.createElement("button");
    more.type = "button";
    more.className = "more";
    more.textContent = "↻ " + t("samples.new");
    more.onclick = () => { currentSamples = window.MRZEngine.samples(); renderSamples(); };
    box.appendChild(more);
  }
  function loadSamples() {
    try {
      currentSamples = window.MRZEngine.samples();
      renderSamples();
    } catch (_) {
      $("#samples").textContent = "—";
    }
  }

  /* ---------------- check ---------------- */
  $("#go").addEventListener("click", runCheck);
  async function runCheck() {
    const line1 = $("#l1").value, line2 = $("#l2").value;
    if (!line1.trim() && !line2.trim()) { alert(t("alert.empty")); return; }
    const btn = $("#go");
    btn.disabled = true;
    btn.textContent = (lang === "ar" ? "جاري الفحص…" : "Checking…");
    try {
      lastReport = window.MRZEngine.check(line1, line2, source, lowConf);
      if (source === "image" && vizReadings !== null) {
        // Reading uncertainty affects the weight and adds a review note, but it
        // must never turn an extracted-value disagreement into "unread".
        const weak = mrzWeakFields(lowConf, source === "image" && mrzUnclear);
        lastReport.viz_comparison = window.RAMZVIZ.compare(vizReadings, lastReport.fields, weak);
        window.RAMZVIZ.applyToReport(lastReport, { label: (k) => VIZ_FIELD_AR[k] || k });
      }
      if (source === "image") { $("#l1").value = lastReport.lines[0]; $("#l2").value = lastReport.lines[1]; updateCount(); }
      const BASIC = ["FMT_DOCTYPE", "LG_ISSUER", "LG_NATIONALITY", "LG_DOB_VALID", "LG_EXP_VALID", "LG_SEX"];
      const broken = lastReport.checks.filter((c) => BASIC.includes(c.id) && c.status === "fail").length;
      if (source === "image" && broken >= 2) {
        $("#result").classList.remove("hidden");
        $("#result").innerHTML = `<div class="verdict lv-notice"><div><h2>${LEVEL_ICON.notice}${esc(t("broken.title"))}</h2>
          <p>${esc(t("broken.body").replace("{n}", String(broken)))}</p>
          <p>${esc(t("broken.tip"))}</p></div></div>`;
        source = "text";
        lowConf = [];
        return;
      }
      render(lastReport);
    } catch (e) {
      $("#result").classList.remove("hidden");
      $("#result").innerHTML = `<div class="status err">${esc(t("err.prefix") + (e && e.message ? e.message : "?") + t("err.suffix"))}</div>`;
    } finally {
      btn.disabled = false;
      btn.textContent = t("mrz.check");
    }
  }

  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ICON = { pass: "✓", fail: "✗", warn: "!", read_error: "؟" };

  /* ---------------- English messages for engine checks ---------------- */
  function enMessage(c) {
    const N = c.id.endsWith("_1") ? 1 : c.id.endsWith("_2") ? 2 : null;
    let m = c.message;
    switch (c.id) {
      case "FMT_LEN_1": case "FMT_LEN_2":
        m = c.status === "pass" ? `Line ${N} length is correct (44 characters)` : `Line ${N} length is wrong: it must be 44 characters`;
        break;
      case "FMT_CHARS_1": case "FMT_CHARS_2":
        m = c.status === "pass" ? `All characters in line ${N} are allowed` : `Line ${N} contains characters not allowed in the MRZ (A-Z, 0-9, <)`;
        break;
      case "FMT_DOCTYPE":
        m = c.status === "pass" ? "Document type is passport (P)" : "Line 1 must start with P (passport)";
        break;
      case "CD_PASSPORT":
        m = c.status === "pass" ? "Passport number check digit is correct" : "Passport number check digit is wrong";
        break;
      case "CD_DOB":
        m = c.status === "pass" ? "Date of birth check digit is correct" : "Date of birth check digit is wrong";
        break;
      case "CD_EXPIRY":
        m = c.status === "pass" ? "Date of expiry check digit is correct" : "Date of expiry check digit is wrong";
        break;
      case "CD_PERSONAL":
        m = c.status === "pass" ? "Personal number check digit is correct" : "Personal number check digit is wrong";
        break;
      case "CD_COMPOSITE":
        m = c.status === "pass" ? "Composite check digit is correct" : "Composite check digit is wrong — something in line 2 was changed";
        break;
      case "LG_DOB_FUTURE":
        m = "Date of birth is in the future";
        break;
      case "LG_DOB_VALID":
        m = c.status === "pass" ? "Date of birth is a valid date" : "Date of birth is not a valid date";
        break;
      case "LG_EXP_VALID":
        m = c.status === "pass" ? "Date of expiry is a valid date" : "Date of expiry is not a valid date";
        break;
      case "LG_EXP_AFTER_DOB":
        m = c.status === "pass" ? "Expiry date is after the date of birth" : "Expiry date is before the date of birth";
        break;
      case "LG_EXPIRED":
        m = c.status === "warn" ? "The passport has expired" : "The passport has not expired";
        break;
      case "LG_EXP_TOO_FAR":
        m = "Expiry date is more than 10 years away — no passport has that validity";
        break;
      case "LG_AGE":
        m = (c.status === "pass" ? "Age is plausible" : "Age is implausible") + (c.found != null ? ` (${c.found} years)` : "");
        break;
      case "LG_SEX":
        m = c.status === "pass" ? "Sex field is valid" : "Sex field must be M, F or <";
        break;
      case "LG_ISSUER":
        m = c.status === "pass" ? `Issuing country code is valid (${c.found || "—"})` : "Issuing country code is not in the country list";
        break;
      case "LG_NATIONALITY":
        m = c.status === "pass" ? `Nationality code is valid (${c.found || "—"})` : "Nationality code is not in the country list";
        break;
      case "LG_ISSUER_NAT":
        m = "Nationality differs from the issuing country (this can be normal, but is worth a look)";
        break;
      case "LG_NAME":
        if (c.status === "pass") m = "Name format is correct";
        else if (c.message.includes("فاضي")) m = "Surname is empty";
        else if (c.message.includes("أرقام")) m = "The name field contains digits or symbols";
        else if (c.message.includes("فراغ")) m = "There is an unusual gap inside the name";
        else m = "Name field is invalid";
        break;
      case "CT_PASSPORT_FMT": {
        const code = (c.message.match(/جوازات\s+([A-Z]{3})/) || [])[1] || (lastReport && lastReport.fields.issuer) || "";
        const note = code === "EGY" ? "one Latin letter followed by 8 digits" : (c.expected || "");
        m = c.status === "pass"
          ? `Passport number matches the ${code} format (${note})`
          : `Passport number does not match the ${code} format (${note})`;
        break;
      }
      case "VIZ_MISMATCH": {
        const names = (c.fields || []).map((k) => vizLabel(k)).join(", ");
        m = `Printed data does not match the MRZ in: ${names}` +
          (c.mrzUncertain ? " (the MRZ reading was uncertain — verify manually)"
            : c.vizWeak ? " (the printed value was read with low confidence — verify manually)"
            : " — verify the document manually");
        break;
      }
    }
    if (c.status === "read_error") m += " — likely an image reading error; check this character";
    return m;
  }
  function translateSuggestion(s) {
    if (lang === "ar") return s;
    return String(s)
      .replace(/^«(.)» في الخانة (\d+) يمكن تكون «(.)»$/, "Character «$1» at position $2 may be «$3»")
      .replace(/^رقم التحقق «(.)» يمكن يكون «(.)»$/, "Check digit «$1» may be «$2»");
  }
  function summaryText(r) {
    if (lang === "ar") return r.summary;
    const { fail, warn, read_error } = r.counts;
    if (!fail && !read_error) return "All checks passed." + (warn ? ` ${warn} minor note${warn > 1 ? "s" : ""}.` : "");
    const parts = [];
    if (fail) parts.push(`${fail} check${fail > 1 ? "s" : ""} failed`);
    if (read_error) parts.push(`${read_error} likely reading error${read_error > 1 ? "s" : ""}`);
    const first = r.checks.filter((c) => c.status === "fail" || c.status === "read_error")
      .slice(0, 3).map((c) => enMessage(c).split(" — ")[0]);
    return "There were " + parts.join(" and ") + ": " + first.join(", ") + (first.length ? "." : "");
  }

  /* ---------------- rendering ---------------- */
  function mrzHtml(lines, checks) {
    const mark = [Array(44).fill(""), Array(44).fill("")];
    const rank = { "": 0, warn: 1, read: 2, fail: 3 };
    checks.forEach((c) => {
      const cls = c.status === "fail" ? "fail" : c.status === "read_error" ? "read" : c.status === "warn" ? "warn" : "";
      if (!cls) return;
      const pos = c.id === "CD_COMPOSITE" ? [[2, 43, 44]] : c.positions;
      pos.forEach(([ln, a, b]) => { for (let i = a; i < b && i < 44; i++) if (rank[cls] > rank[mark[ln - 1][i]]) mark[ln - 1][i] = cls; });
    });
    return lines.map((l, k) => [...l].map((ch, i) => mark[k][i] ? `<span class="${mark[k][i]}">${esc(ch)}</span>` : esc(ch)).join("")).join("\n");
  }

  const VIZ_FIELD_AR = {
    passport_no: "رقم الجواز", surname: "اسم العائلة", given_names: "الأسماء الأولى", full_name: "الاسم الكامل",
    dob: "تاريخ الميلاد", expiry: "تاريخ الانتهاء", sex: "الجنس", nationality: "الجنسية",
  };
  // Map the OCR vote's low-confidence characters onto the MRZ fields they
  // belong to, so a weak digit in the passport number does not make the
  // clearly-read date of birth count as uncertain (and vice versa).
  const MRZ_FIELD_SPANS = [
    ["passport_no", 2, 0, 9], ["nationality", 2, 10, 13], ["dob", 2, 13, 19],
    ["sex", 2, 20, 21], ["expiry", 2, 21, 27],
    ["surname", 1, 5, 44], ["given_names", 1, 5, 44], ["full_name", 1, 5, 44],
  ];
  function mrzWeakFields(low, allUnclear) {
    if (allUnclear) return true;
    const weak = new Set();
    (low || []).forEach(([line, index]) => {
      for (const [key, ln, a, b] of MRZ_FIELD_SPANS) {
        if (ln === line && index >= a && index < b) weak.add(key);
      }
    });
    return weak;
  }
  function vizLabel(key) {
    return t("viz.field." + key) === "viz.field." + key ? (VIZ_FIELD_AR[key] || key) : t("viz.field." + key);
  }

  function renderViz(rows) {
    if (source !== "image") return "";    if (!rows || !rows.length) {
      return `<div class="card"><h2>${esc(t("report.viz"))}</h2><p class="muted" style="font-size:12.5px;margin:0">${esc(t("report.vizNone"))}</p></div>`;
    }
    const boxes = vizBoxes || {};
    const byKey = new Map(rows.map((r) => [r.key, r]));
    const pins = new Map();
    let n = 0;
    rows.forEach((r) => { if (boxes[r.key]) pins.set(r.key, ++n); });

    let frame = "";
    if (previewSrc && n) {
      const marks = Object.entries(boxes).filter(([key]) => pins.has(key)).map(([key, b]) => {
        const st = (byKey.get(key) || {}).status || "unread";
        const left = Math.max(0, Math.min(100, b.x * 100));
        const top = Math.max(0, Math.min(100, b.y * 100));
        const w = Math.max(0.7, Math.min(100 - left, b.w * 100));
        const h = Math.max(0.7, Math.min(100 - top, b.h * 100));
        return `<span class="viz-box ${st}" style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%;width:${w.toFixed(2)}%;height:${h.toFixed(2)}%"><b>${pins.get(key)}</b></span>`;
      }).join("");
      frame = `<div class="viz-frame"><img src="${esc(previewSrc)}" alt=""><div aria-hidden="true">${marks}</div></div>`;
    }

    const body = rows.map((x) => {
      const pin = pins.get(x.key);
      const st = x.status || "unread";
      const d = x.diff && x.diff.positions && x.diff.positions.length
        ? `<small class="viz-diff" dir="auto">${esc(t("viz.diff")
          .replace("{pos}", x.diff.positions.slice(0, 6).join(", ") + (x.diff.positions.length > 6 ? "…" : ""))
          .replace("{a}", x.diff.a).replace("{b}", x.diff.b))}</small>` : "";
      const un = x.status === "different" && x.mrzUncertain
        ? `<small class="viz-diff" dir="auto">${esc(t("viz.mrzUncertain"))}</small>`
        : x.status === "different" && x.vizWeak
          ? `<small class="viz-diff" dir="auto">${esc(t("viz.vizWeak"))}</small>` : "";
      const why = st === "unread"
        ? `<small class="viz-why" dir="auto">${esc(t(x.vizMissing && x.mrzMissing ? "viz.whyBoth"
          : x.mrzMissing ? "viz.whyMrz" : "viz.whyViz"))}</small>` : "";
      const mrzShown = x.key === "sex" && lang === "en"
        ? (/^(M|MALE|ذكر|رجل)$/.test(x.mrz) ? "M" : /^(F|FEMALE|أنثى|انثى|امرأة|مرأة)$/.test(x.mrz) ? "F" : x.mrz)
        : x.mrz;
      return `<tr data-key="${esc(x.key)}">
        <th>${pin ? `<span class="pin ${st}">${pin}</span>` : ""}${esc(vizLabel(x.key))}</th>
        <td dir="auto">${esc(x.viz || "—")}${x.derivedFromFullName ? ` <small class="muted">${esc(t("report.derived"))}</small>` : ""}${d}</td>
        <td dir="auto">${esc(mrzShown || "—")}${un}</td>
        <td class="st-${st}">${esc(t("viz.status." + st))}${why}</td>
      </tr>`;
    }).join("");

    // "Unable to verify" needs a reason and a way forward: tell the user which
    // side was not read, and let them re-read the printed zone in another
    // language without redoing the MRZ reading.
    const unread = rows.filter((r) => (r.status || "unread") === "unread");
    const tip = unread.length
      ? `<div class="viz-tip">
          <b>${esc(t("viz.tipTitle"))}</b>
          <p>${esc(t("viz.tipBody").replace("{n}", String(unread.length)))}</p>
          ${lastOcrImg ? `<button type="button" class="btn outline" id="reread-viz">${esc(t("viz.reread"))}</button>` : ""}
        </div>`
      : "";

    return `<div class="card">
      <h2>${esc(t("report.viz"))}</h2>
      <p class="muted" style="font-size:12.5px;margin:0 0 6px">${esc(t("report.vizDesc"))}</p>
      ${frame}
      <table><thead><tr><th></th><th>${esc(lang === "ar" ? "المطبوع" : "Printed")}</th><th>MRZ</th><th>${esc(lang === "ar" ? "المقارنة" : "Comparison")}</th></tr></thead>
      <tbody>${body}</tbody></table>
      ${tip}
      <div class="viz-legend">
        <i></i>${esc(t("viz.legend.match"))} &nbsp; <i class="different"></i>${esc(t("viz.legend.different"))}
        &nbsp; <i class="review"></i>${esc(t("viz.legend.review"))} &nbsp; <i class="unread"></i>${esc(t("viz.legend.unread"))}
      </div>
    </div>`;
  }

  function render(r, opts = {}) {
    const order = { fail: 0, read_error: 1, warn: 2, pass: 3 };
    const checks = [...r.checks].sort((a, b) => order[a.status] - order[b.status]);
    const f = r.fields;
    const natName = lang === "en" ? (COUNTRY_EN[f.nationality] || "") : (f.nationality_ar || "");
    const sexCode = (r.lines[1] || "")[20] || "";
    const sex = t("gender." + (["M", "F", "<"].includes(sexCode) ? sexCode : "<"));
    const rows = [
      [t("field.surname"), f.surname], [t("field.given"), f.given_names], [t("field.passport"), f.passport_no],
      [t("field.nationality"), f.nationality + (natName ? " — " + natName : "")], [t("field.issuer"), f.issuer],
      [t("field.dob"), f.dob], [t("field.sex"), sex], [t("field.expiry"), f.expiry], [t("field.personal"), f.personal_no || "—"],
    ];
    const fixes = r.ocr_fixes.length
      ? `<p class="sugg">${esc(t("report.fixes").replace("{n}", String(r.ocr_fixes.length)).replace("{list}", r.ocr_fixes.slice(0, 6).map((x) => `${x.from}→${x.to}`).join(lang === "ar" ? "، " : ", ")))}</p>` : "";
    const levelName = lang === "en" ? LEVEL_EN[r.level] : r.level_ar;
    const levelIcon = LEVEL_ICON[r.level] || "";
    const summary = summaryText(r);
    const vizDiff = (r.viz_comparison || []).filter((x) => x.status === "different").length;
    const vizWarn = vizDiff
      ? `<div class="status err">${esc(t("report.vizWarn").replace("{n}", String(vizDiff)))}</div>`
      : "";

    $("#result").classList.remove("hidden");
    $("#result").innerHTML = `${vizWarn}
  <div class="verdict lv-${r.level}">
    <div class="gauge">${r.risk_score}</div>
    <div><h2>${levelIcon}${esc(levelName)}</h2><p>${esc(summary)}</p>
    <small>${esc(t("report.score"))} · ${esc(t("report.passedOf").replace("{pass}", String(r.counts.pass)).replace("{total}", String(r.counts.total)))}</small></div>
  </div>
  <div class="card"><h2>${esc(t("report.mrzAfter"))}</h2>
    <div class="mrzview">${mrzHtml(r.lines, r.checks)}</div>
    <div class="legend"><span><i style="background:var(--rose-deep)"></i>${esc(t("report.legend.fail"))}</span><span><i style="background:var(--read)"></i>${esc(t("report.legend.read"))}</span><span><i style="background:#d9b25e"></i>${esc(t("report.legend.warn"))}</span></div>
    ${fixes}
  </div>
  <div class="card"><h2>${esc(t("report.identity"))}</h2><table>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td dir="auto">${esc(v)}</td></tr>`).join("")}</table></div>
  ${renderViz(r.viz_comparison)}
  <div class="card"><h2>${esc(t("report.checks").replace("{n}", String(r.counts.total)))}</h2><ul class="checks">
    ${checks.map((c) => `<li><span class="ic ${c.status}">${ICON[c.status]}</span><div class="body">
      <div>${esc(lang === "en" ? enMessage(c) : c.message)}</div>
      ${c.expected != null && c.status !== "pass" ? `<small>${esc(t("report.expected"))}: <b dir="ltr">${esc(c.expected)}</b> · ${esc(t("report.found"))}: <b dir="ltr">${esc(c.found)}</b></small>` : ""}
      ${(c.suggestions || []).length ? `<div class="sugg">${esc((lang === "en" ? c.suggestions.map(translateSuggestion) : c.suggestions).join(" · "))}</div>` : ""}
      <small dir="ltr">${esc(c.id)}</small></div></li>`).join("")}
  </ul></div>
  <div class="actions"><button class="btn outline" id="prt" type="button">${esc(t("report.print"))}</button><button class="btn solid" id="dl" type="button">${esc(t("report.json"))}</button></div>
  <p class="disc">${esc(lang === "en" ? "The result is a suspicion indicator based on MRZ screening, not a final legal verdict." : r.disclaimer)}</p>`;

    $("#prt").onclick = () => window.print();
    const reread = $("#reread-viz");
    if (reread) reread.onclick = () => rerunViz(reread);
    $("#dl").onclick = () => {
      const out = { ...r, ui_language: lang, generated_at: new Date().toISOString() };
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
      a.download = "ramz-report.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
    if (opts.scroll !== false) $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------- image pipeline ---------------- */
  function setStatus(msg, err) {
    const s = $("#ocrstatus");
    s.classList.remove("hidden");
    s.classList.toggle("err", !!err);
    s.textContent = msg;
  }
  function setHint(key, n) { hintData = key ? { key, n } : null; applyHint(); }
  function applyHint() {
    const el = $("#confhint");
    if (!el) return;
    if (!hintData) { el.textContent = ""; return; }
    el.textContent = t(hintData.key).replace("{n}", String(hintData.n || 0));
  }
  function loadImage(file) {
    return new Promise((ok, no) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => no(new Error(t("ocr.imgFail")));
      img.src = URL.createObjectURL(file);
    });
  }

  document.querySelector('[data-tab="image"]').addEventListener("click", () => window.MRZOCR.getWorker("mrz").catch(() => {}), { once: true });
  // Changing the printed-data language after a reading re-reads only that zone.
  $("#viz-language").addEventListener("change", () => {
    if (lastOcrImg && lastReport) rerunViz();
  });

  async function handleFile(file) {
    if (!file || !/^image\//.test(file.type)) return;
    const job = ++imageJob;
    lastImageFile = file;
    vizReadings = null;
    vizBoxes = null;
    vizUncertain = false;
    lastReport = null;
    $("#result").classList.add("hidden");
    $("#result").replaceChildren();
    if (readingImage) { pendingFile = file; return; }
    readingImage = true;
    try {
      const img = await loadImage(file);
      if (job !== imageJob) { URL.revokeObjectURL(img.src); return; }
      if (previewSrc) URL.revokeObjectURL(previewSrc);
      previewSrc = img.src;
      $("#preview").src = img.src;
      $("#imgbox").classList.remove("hidden");
      setStatus(t("ocr.preparing"));
      const ocrImg = shrink(img, 2400);
      const r = await window.MRZOCR.read(ocrImg, { onStatus: setStatus });
      if (job !== imageJob) return;
      if (!r) { setStatus(t("ocr.noMrz"), true); return; }
      lastOcrImg = ocrImg;
      lastVizBand = r.vizBand || null;
      setStatus(t("ocr.viz"));
      const readings = await window.MRZOCR.readVIZ(ocrImg, r.vizBand, $("#viz-language").value, setStatus)
        .catch(() => ({ values: {}, boxes: {} }));
      if (job !== imageJob) return;
      vizReadings = readings.values || {};
      vizBoxes = readings.boxes || {};
      vizUncertain = r.unclear || r.fallback;
      mrzUnclear = !!r.unclear;
      $("#l1").value = r.line1;
      $("#l2").value = r.line2;
      lowConf = r.lowConf;
      source = "image";
      updateCount();
      setHint(r.unclear ? "image.unclear" : r.fallback ? "image.fallback" : lowConf.length ? "image.low" : null, lowConf.length);
      setStatus(t("ocr.done"));
      runCheck();
    } catch (err) {
      if (job === imageJob) ocrFailed(err);
    } finally {
      readingImage = false;
      const next = pendingFile;
      pendingFile = null;
      if (next) handleFile(next);
    }
  }

  // Read only the printed zone again with the currently selected language. The
  // MRZ lines, the score and the image stay untouched, so switching the printed
  // language is a few seconds instead of a full re-read.
  async function rerunViz(btn) {
    if (!lastOcrImg || readingImage) return;
    const prev = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = t("viz.rereading"); }
    try {
      setStatus(t("ocr.viz"));
      const readings = await window.MRZOCR.readVIZ(lastOcrImg, lastVizBand, $("#viz-language").value, setStatus);
      vizReadings = readings.values || {};
      vizBoxes = readings.boxes || {};
      setStatus(t("ocr.done"));
      runCheck();
    } catch (err) {
      if (btn) { btn.disabled = false; btn.textContent = prev; }
      ocrFailed(err);
    }
  }

  function shrink(img, max) {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    if (!w || !h || (w <= max && h <= max)) return img;
    const k = Math.min(max / w, max / h);
    const c = document.createElement("canvas");
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high";
    x.drawImage(img, 0, 0, c.width, c.height);
    return c;
  }

  function ocrFailed(err) {
    console.error("RAMZ OCR failed", err);
    const raw = err ? (err.message || (typeof err === "string" ? err : "")) : "";
    const detail = raw || (err && err.name) || "";
    const asset = err && err.ramzAsset ? err : null;
    const status = asset ? asset.ramzStatus : 0;
    const offline = navigator.onLine === false;
    // Only blame the connection when the failure really is a download problem.
    // A missing file on the server, a browser that cannot run WebAssembly and a
    // damaged cached model all used to show "check your connection", which is
    // misleading when the connection is fine.
    let text;
    if (asset && (asset.ramzKind === "missing" || status === 404 || status === 403)) text = t("ocr.fileMissing");
    else if (asset || offline) text = offline ? t("ocr.offline") : t("ocr.fileDownload");
    else if (/fetch|network|load failed|failed to fetch|timeout|abort/i.test(detail)) text = t("ocr.fileDownload");
    else if (/worker|wasm|webassembly|script|import/i.test(detail)) text = t("ocr.browser");
    else text = t("ocr.error");
    const meta = asset ? `${asset.ramzFile}${status ? " · HTTP " + status : ""}` : "";
    const s = $("#ocrstatus");
    s.classList.remove("hidden");
    s.classList.add("err");
    s.innerHTML = `<span>${esc(text)}
        ${meta ? `<small class="ocr-meta" dir="ltr">${esc(meta)}</small>` : ""}
        ${detail && !meta ? `<small class="ocr-meta" dir="ltr">${esc(detail)}</small>` : ""}
        <details class="ocr-detail"><summary>${esc(t("ocr.details"))}</summary><pre dir="ltr">${esc([meta, detail].filter(Boolean).join("\n") || "—")}</pre></details>
      </span>
      <button type="button" class="btn outline files">${esc(t("ocr.files"))}</button>
      <button type="button" class="btn outline retry">${esc(t("ocr.retry"))}</button>`;
    const filesBtn = s.querySelector(".files");
    filesBtn.onclick = async () => {
      filesBtn.disabled = true;
      filesBtn.textContent = t("ocr.checking");
      let box = s.querySelector(".ocr-files");
      if (!box) { box = document.createElement("pre"); box.className = "ocr-files"; s.appendChild(box); }
      box.dir = "ltr";
      box.textContent = "…";
      try {
        const rows = await window.MRZOCR.checkFiles();
        box.textContent = rows.map((r) => `${r.ok ? "✓" : "✗"} ${r.file}` +
          `${r.status ? " · HTTP " + r.status : ""}` +
          `${r.bytes ? " · " + Math.round(r.bytes / 1024) + " KB" : ""}` +
          `${r.error && r.error !== "HTTP " + r.status ? " · " + r.error : ""}` +
          `${r.cached ? " · cached" : ""}`).join("\n");
      } catch (e) {
        box.textContent = String(e && e.message || e);
      }
      filesBtn.disabled = false;
      filesBtn.textContent = t("ocr.files");
    };
    const retry = s.querySelector(".retry");
    retry.onclick = async () => {
      s.classList.remove("err");
      s.textContent = t("ocr.retrying");
      if (window.MRZOCR.reset) await window.MRZOCR.reset(true);
      if (lastImageFile) handleFile(lastImageFile);
    };
  }

  for (const id of ["#file", "#cam"]) $(id).addEventListener("change", (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    handleFile(f);
  });
  const dz = $("#drop");
  ["dragenter", "dragover"].forEach((type) => dz.addEventListener(type, (e) => { e.preventDefault(); dz.classList.add("over"); }));
  ["dragleave", "drop"].forEach((type) => dz.addEventListener(type, (e) => { e.preventDefault(); dz.classList.remove("over"); }));
  dz.addEventListener("drop", (e) => handleFile(e.dataTransfer.files[0]));

  /* ---------------- about ---------------- */
  const ABOUT = {
    ar: {
      howTitle: "الموقع بيشتغل إزاي؟",
      how: [
        "<b>قراءة الصورة:</b> شبكة عصبية LSTM متدرّبة على خط OCR-B بتاع الجوازات، بتشتغل جوه المتصفح نفسه. الصورة مابتتبعتش لأي سيرفر ومابتتحفظش.",
        "<b>تصحيح القراءة:</b> الحروف اللي بتتلخبط (O و0، I و1، S و5، B و8) بتتصلّح حسب نوع الخانة، والحرف اللي القراءة فيه ضعيفة بيتعلّم.",
        "<b>أكتر من 20 فحص</b> حسب معيار ICAO Doc 9303: أرقام التحقق الخمسة، صحة التواريخ، الصلاحية، العمر، الجنس، أكواد الدول، صيغة الاسم، وشكل رقم الجواز حسب الدولة.",
        "<b>مقارنة البيانات المطبوعة (VIZ):</b> بيقرا الاسم ورقم الجواز والتواريخ من أعلى الصفحة ويقارنها بالـ MRZ، وبيعلّم مكان الحقل المختلف على الصورة.",
        "<b>درجة اشتباه من 100</b> بأوزان حسب خطورة كل فحص، وتقرير بيقول السبب بالظبط ومكان الحرف.",
        "<b>بيفرّق بين غلطة القراءة والتزوير:</b> لو الفحص فشل عند حرف القراءة فيه ضعيفة، بيقول «راجع الحرف» بدل ما يتهم الجواز.",
        "<b>يشتغل بدون إنترنت:</b> بعد أول تحميل، الملفات وموديلات القراءة بتتخزن على جهازك.",
      ],
      accTitle: "القياس على بيانات مولّدة",
      accIntro: "مفيش داتا حقيقية لجوازات مزورة متاحة (بيانات سرية)، فعملنا مولّد بيطلع جوازات وهمية بأرقام تحقق صحيحة 100%، وبعدين بيتلاعب فيها بأنواع مختلفة، ونقيس النظام عليها.",
      accClean: "جواز سليم ← إنذارات كاذبة",
      accType: "نوع التلاعب",
      accFlagged: "اتكشف",
      accSample: "عينة لكل نوع",
      imgTitle: "دقة قراءة الصور",
      imgIntro: "اتقاست على صور متولّدة بخط OCR-B الحقيقي بتاع الجوازات، ومعاها ميل وغباش وظل وضوضاء وضغط زي صور الموبايل.",
      imgChars: "دقة قراءة الحروف",
      imgClean: "جوازات سليمة ماطلعتش «مشبوه»",
      imgTampered: "جوازات مزورة متصورة واتكشفت",
      imgMethod: "الطريقة: الصورة بتتقري كذا مرة بمعالجات مختلفة. الحرف اللي القرايات بتختلف عليه بيتعامل على إنه «غلطة قراءة محتملة»، أما الرقم المطبوع اللي كل القرايات متفقة عليه وأرقام التحقق بتاعته غلط، فبيتعامل على إنه اشتباه تزوير.",
      limitsTitle: "حدود النظام (بأمانة)",
      limits: [
        "السطر الأول (الاسم والدولة) والجنسية مش داخلين في حسبة أرقام التحقق حسب المعيار الدولي، فتغييرهم مابيتكشفش من الـ MRZ لوحده. مقارنة VIZ بتساعد، بس قراءة الصورة نفسها ممكن تغلط.",
        "المزوّر المحترف اللي بيعيد حساب أرقام التحقق مش هيتكشف من الـ MRZ. الحل في المرحلة الجاية: قراءة الشريحة الإلكترونية (NFC).",
        "علشان كده النتيجة «مؤشر اشتباه» مش حكم نهائي.",
        "الصورة بتتقري على جهازك، ومابتترفعش لأي سيرفر، ومابتتحفظش في الأرشيف.",
      ],
      loadFail: "مقدرتش أحمّل أرقام القياس.",
      types: {
        name_char: "تغيير حرف في الاسم",
        dob_digit: "تغيير رقم في تاريخ الميلاد",
        expiry_digit: "تغيير رقم في تاريخ الانتهاء (تمديد الصلاحية)",
        passport_digit: "تغيير رقم في رقم الجواز",
        nationality: "تغيير الجنسية",
        check_digit_only: "تغيير رقم تحقق بس",
        recompute: "تغيير تاريخ الميلاد مع إعادة حساب كل أرقام التحقق (تزوير محترف)",
      },
    },
    en: {
      howTitle: "How the site works",
      how: [
        "<b>Image reading:</b> an LSTM neural network trained on the passport OCR-B font runs inside your browser. The image is never uploaded or stored on a server.",
        "<b>Reading correction:</b> commonly confused characters (O/0, I/1, S/5, B/8) are corrected according to the field type, and weakly read characters are flagged.",
        "<b>More than 20 checks</b> under ICAO Doc 9303: the five check digits, date validity, expiry, age, sex, country codes, name format and country-specific passport-number formats.",
        "<b>Printed data (VIZ) comparison:</b> the name, passport number and dates are read from the top of the page and compared with the MRZ, with the differing field marked on the image.",
        "<b>A suspicion score out of 100</b> weighted by the severity of each check, with a report naming the exact reason and character position.",
        "<b>Reading error vs forgery:</b> if a check fails at a weakly read character, the report asks you to review the character instead of accusing the passport.",
        "<b>Offline capable:</b> after the first load, the app and OCR models are cached on your device.",
      ],
      accTitle: "Measured on generated data",
      accIntro: "No real forged-passport dataset is publicly available (the data is confidential), so a generator produces synthetic passports with 100% valid check digits, then tampers with them in different ways and measures the system.",
      accClean: "clean passports → false positives",
      accType: "Tamper type",
      accFlagged: "Detected",
      accSample: "samples per type",
      imgTitle: "Image reading accuracy",
      imgIntro: "Measured on images generated with the real passport OCR-B font, with skew, blur, shadow, noise and compression added like mobile photos.",
      imgChars: "Character reading accuracy",
      imgClean: "clean passports not flagged",
      imgTampered: "photographed forgeries detected",
      imgMethod: "Method: each image is read several times with different preprocessing. A character the readings disagree on is treated as a probable reading error, while a printed digit all readings agree on with a wrong check digit is treated as suspected forgery.",
      limitsTitle: "Honest limits",
      limits: [
        "Line 1 (name and issuing country) and nationality are not covered by check digits under the international standard, so changing them cannot be detected from the MRZ alone. VIZ comparison helps, but image reading can itself err.",
        "An expert forger who recomputes every check digit will not be caught by the MRZ. The next stage is reading the electronic chip (NFC).",
        "That is why the result is a suspicion indicator, not a final verdict.",
        "The image is read on your device, never uploaded to a server, and never archived.",
      ],
      loadFail: "Could not load the measurement data.",
      types: {
        name_char: "Change a letter in the name",
        dob_digit: "Change a digit in the date of birth",
        expiry_digit: "Change a digit in the expiry date (validity extension)",
        passport_digit: "Change a digit in the passport number",
        nationality: "Change the nationality",
        check_digit_only: "Change a check digit only",
        recompute: "Change the date of birth and recompute all check digits (expert forgery)",
      },
    },
  };

  function num(n) {
    return Number(n).toLocaleString(lang === "ar" ? "ar-EG" : "en-US");
  }

  function aboutHtml() {
    const a = ABOUT[lang];
    let stats;
    if (statsFailed && !statsCache) stats = `<p class="muted">${esc(a.loadFail)}</p>`;
    else if (!statsCache) stats = `<p class="muted">${esc(lang === "ar" ? "جاري التحميل…" : "Loading…")}</p>`;
    else {
      const s = statsCache;
      stats = `<p><b>${num(s.clean_samples)}</b> ${esc(a.accClean)}: <b>${s.false_positive_rate}%</b></p>
        <table class="stats"><thead><tr><th>${esc(a.accType)} (${num(s.tamper_samples_per_type)} ${esc(a.accSample)})</th><th>${esc(a.accFlagged)}</th></tr></thead><tbody>
        ${s.by_type.map((x) => `<tr><td>${esc((a.types && a.types[x.type]) || x.label)}<div class="bar"><i style="width:${x.flagged}%"></i></div></td><td><b>${x.flagged}%</b></td></tr>`).join("")}
        </tbody></table>`;
    }
    return `
      <div class="card"><h2>${esc(a.howTitle)}</h2><ol class="steps">${a.how.map((x) => `<li>${x}</li>`).join("")}</ol></div>
      <div class="card"><h2>${esc(a.accTitle)}</h2><p class="muted" style="font-size:12.5px">${esc(a.accIntro)}</p>${stats}</div>
      <div class="card"><h2>${esc(a.imgTitle)}</h2><p class="muted" style="font-size:12.5px">${esc(a.imgIntro)}</p>
        <table><tbody>
          <tr><th>${esc(a.imgChars)}</th><td><b>99.7%</b></td></tr>
          <tr><th>${esc(a.imgClean)}</th><td><b>${lang === "ar" ? "29 من 30" : "29 of 30"}</b></td></tr>
          <tr><th>${esc(a.imgTampered)}</th><td><b>${lang === "ar" ? "48 من 48" : "48 of 48"}</b></td></tr>
        </tbody></table>
        <p class="muted" style="font-size:12px">${esc(a.imgMethod)}</p>
      </div>
      <div class="card warn-card"><h2>${esc(a.limitsTitle)}</h2><ul>${a.limits.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
  }

  async function loadStats() {
    if (statsCache) return statsCache;
    if (!statsPromise) {
      statsPromise = fetch("eval_results.json")
        .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .then((s) => { statsCache = s; if ($("#tab-about").classList.contains("active")) renderAbout(); return s; })
        .catch(() => { statsFailed = true; if ($("#tab-about").classList.contains("active")) renderAbout(); return null; });
    }
    return statsPromise;
  }
  function renderAbout() {
    const body = $("#about-body");
    if (!body) return;
    body.innerHTML = aboutHtml();
    loadStats();
  }

  /* ---------------- init ---------------- */
  if (location.search.indexOf("ramzreset=1") !== -1) {
    try { history.replaceState(null, "", location.pathname); } catch (_) {}
  }
  loadSamples();
  applyStatic();
  const params = new URLSearchParams(location.search);
  if (params.get("tab") === "about") document.querySelector('[data-tab="about"]').click();
})();

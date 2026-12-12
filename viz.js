"use strict";
(function (G) {
  const SPEC = [
    ["passport_no", "رقم الجواز", /(?:passport|document)\s*(?:no\.?|number|n[°º])|رقم\s*(?:جواز\s*السفر|الجواز)|(?:n[°ºo]|num[eé]ro)\s*(?:du|de)?\s*passeport|passeport\s*(?:n[°ºo]|num[eé]ro)|n(?:[úu]mero|[°ºo])\s*(?:de\s*)?pasaporte|passnummer|reisepassnummer/iu, "number"],
    ["surname", "اسم العائلة", /\b(?:surname|family\s*name|last\s*name|apellidos?|(?:familien|nach)name|nom)\b|(?:اسم\s*العائلة|اللقب|الشهرة)/iu, "name"],
    ["given_names", "الأسماء الأولى", /\b(?:given\s*names?|first\s*names?|forenames?|pr[eé]noms?|nombres?|vornamen?)\b|(?:الأسماء(?:\s*الأولى)?|الاسم(?:\s*الأول)?|الاسم\s*الشخصي)/iu, "name"],
    ["full_name", "الاسم الكامل", /\b(?:full\s*(?:name|nes)|nom\s*complet|nombre\s*completo)\b|\bfull\b|الاسم\s*الكامل/iu, "name"],
    ["dob", "تاريخ الميلاد", /\b(?:date\s*of\s*birth|birth\s*date|date\s*de\s*naissance|fecha\s*de\s*nacimiento|geburtsdatum)\b|تاريخ\s*(?:الميلاد|الولادة)/iu, "date"],
    ["expiry", "تاريخ الانتهاء", /\b(?:date\s*of\s*expir[yea](?:tion)?|expir(?:y|ation)\s*date|valid\s*until|date\s*d['’ ]\s*expiration|fecha\s*de\s*(?:caducidad|vencimiento)|g[üu]ltig\s*bis|ablaufdatum)\b|تاريخ\s*(?:الا?نتهاء|انتهاء\s*الصلاحية)/iu, "date"],
    ["sex", "الجنس", /\b(?:sex|gender|sexe|sexo|geschlecht)\b|الجنس(?!ية)/iu, "sex"],
    ["nationality", "الجنسية", /\bnationalit|citizenship|nacionalidad|staatsangeh[oö]rigkeit|الجنسية/iu, "nation"],
  ];
  const MONTHS = {
    JAN:1, FEB:2, MAR:3, APR:4, MAY:5, JUN:6, JUL:7, AUG:8, SEP:9, SEPT:9, OCT:10, NOV:11, DEC:12,
    JANV:1, JANVIER:1, FEV:2, FEVR:2, FÉVR:2, FEVRIER:2, FÉVRIER:2, MARS:3, AVR:4, AVRIL:4, MAI:5, JUIN:6, JUIL:7, JUILLET:7, AOUT:8, AOÛT:8, SEPTEMBRE:9, OCTOBRE:10, NOVEMBRE:11, DECEMBRE:12, DÉCEMBRE:12,
    JANUAR:1, FEBRUAR:2, MARZ:3, MÄR:3, MAERZ:3, APRIL:4, JUNI:6, JULI:7, OKT:10, OKTOBER:10, DEZ:12, DEZEMBER:12,
    ENERO:1, FEBRERO:2, MARZO:3, ABRIL:4, MAYO:5, JUNIO:6, JULIO:7, AGOSTO:8, SEPTIEMBRE:9, OCTUBRE:10, NOVIEMBRE:11, DICIEMBRE:12,
    "يناير":1, "فبراير":2, "مارس":3, "أبريل":4, "ابريل":4, "مايو":5, "يونيو":6, "يونيه":6, "يوليو":7, "يوليه":7, "أغسطس":8, "اغسطس":8, "سبتمبر":9, "أكتوبر":10, "اكتوبر":10, "نوفمبر":11, "ديسمبر":12,
  };
  const cleanDate = (s) => s
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200e\u200f\u061c\u0640]/g, "")
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const AR_NATIONS = {
    "مصري": "EGY", "مصر": "EGY", "سعودي": "SAU", "السعودية": "SAU", "إماراتي": "ARE", "اماراتي": "ARE",
    "الإمارات": "ARE", "أردني": "JOR", "اردني": "JOR", "الأردن": "JOR", "كويتي": "KWT", "الكويت": "KWT",
    "قطري": "QAT", "قطر": "QAT", "بحريني": "BHR", "البحرين": "BHR", "عماني": "OMN", "عمان": "OMN",
    "سوداني": "SDN", "السودان": "SDN", "ليبي": "LBY", "ليبيا": "LBY", "تونسي": "TUN", "تونس": "TUN",
    "جزائري": "DZA", "الجزائر": "DZA", "مغربي": "MAR", "المغرب": "MAR", "عراقي": "IRQ", "العراق": "IRQ",
    "سوري": "SYR", "سوريا": "SYR", "لبناني": "LBN", "لبنان": "LBN", "فلسطيني": "PSE", "فلسطين": "PSE",
    "يمني": "YEM", "اليمن": "YEM", "تركي": "TUR", "تركيا": "TUR", "فرنسي": "FRA", "فرنسا": "FRA",
    "بريطاني": "GBR", "بريطانيا": "GBR", "أمريكي": "USA", "امريكي": "USA", "ألمانيا": "DEU",
    "إيطالي": "ITA", "ايطالي": "ITA", "إسباني": "ESP", "اسباني": "ESP", "كندي": "CAN", "صيني": "CHN", "هندي": "IND",
  };
  const NATION_ALIAS = {
    EGYPTIAN: "EGY", EGYPT: "EGY", SAUDI: "SAU", "SAUDI ARABIA": "SAU", EMIRATI: "ARE", "UNITED ARAB EMIRATES": "ARE",
    JORDANIAN: "JOR", JORDAN: "JOR", KUWAITI: "KWT", KUWAIT: "KWT", QATARI: "QAT", QATAR: "QAT",
    BAHRAINI: "BHR", BAHRAIN: "BHR", OMANI: "OMN", OMAN: "OMN", SUDANESE: "SDN", SUDAN: "SDN",
    LIBYAN: "LBY", LIBYA: "LBY", TUNISIAN: "TUN", TUNISIA: "TUN", ALGERIAN: "DZA", ALGERIA: "DZA",
    MOROCCAN: "MAR", MOROCCO: "MAR", IRAQI: "IRQ", IRAQ: "IRQ", SYRIAN: "SYR", SYRIA: "SYR",
    LEBANESE: "LBN", LEBANON: "LBN", PALESTINIAN: "PSE", PALESTINE: "PSE", YEMENI: "YEM", YEMEN: "YEM",
    TURKISH: "TUR", TURKEY: "TUR", TURKIYE: "TUR", FRENCH: "FRA", FRANCE: "FRA", BRITISH: "GBR",
    "UNITED KINGDOM": "GBR", "GREAT BRITAIN": "GBR", UK: "GBR", AMERICAN: "USA", "UNITED STATES": "USA",
    "UNITED STATES OF AMERICA": "USA", USA: "USA", GERMAN: "DEU", GERMANY: "DEU", ITALIAN: "ITA",
    ITALY: "ITA", SPANISH: "ESP", SPAIN: "ESP", CANADIAN: "CAN", CANADA: "CAN", CHINESE: "CHN",
    CHINA: "CHN", INDIAN: "IND", INDIA: "IND",
  };
  const foldLatin = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z]/g, " ").replace(/\s+/g, " ").trim();
  const foldArabic = (s) => s.replace(/[\u064b-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/\s+/g, " ").trim();
  function normSex(value) {
    const s = String(value || "").replace(/[^\p{L}\d<>]/gu, "").trim().toUpperCase();
    if (["M", "MALE", "MASCULIN", "MASCULINO", "MASCULINE", "ذكر", "رجل"].includes(s)) return "M";
    if (["F", "FEMALE", "FEMININ", "FEMENINO", "FEMININE", "أنثى", "انثى", "امرأة", "مرأة"].includes(s)) return "F";
    if (["X", "<", "UNSPECIFIED", "غير محدد"].includes(s)) return "X";
    return null;
  }
  function editDistance(a, b) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 1) return 2;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      if (Math.min(...row) > 1) return 2;
      prev = row;
    }
    return prev[b.length];
  }
  function normNation(value) {
    const s = String(value || "").replace(/[\u200b-\u200f\u061c\u2060\ufeff]/g, "").trim().toUpperCase();
    const en = G.RAMZ_COUNTRY_EN || {};
    const known = Object.keys(en).length > 0;
    const code = foldLatin(s).replace(/ /g, "");
    // Any three letters used to pass as a country code, so a stray OCR token
    // such as "YAR" became a fake nationality. Only accept known codes.
    if (/^[A-Z]{3}$/.test(code)) {
      if (!known || en[code]) return code === "D" ? "DEU" : code;
      return null;
    }
    const key = foldLatin(s);
    if (NATION_ALIAS[key]) return NATION_ALIAS[key];
    for (const [c, name] of Object.entries(en)) if (foldLatin(String(name).toUpperCase()) === key) return c === "D" ? "DEU" : c;
    const ar = foldArabic(String(value || ""));
    if (AR_NATIONS[ar]) return AR_NATIONS[ar];
    // OCR drops or swaps one letter of a nationality ("EGYPTIA", "EEYPTIAN"),
    // so accept a one-letter miss when it lands on exactly one known name.
    if (key.length >= 5) {
      const hits = new Set();
      for (const [name, nation] of Object.entries(NATION_ALIAS)) {
        if (Math.abs(name.length - key.length) <= 1 && editDistance(name, key) <= 1) hits.add(nation);
      }
      for (const [nation, name] of Object.entries(en)) {
        const folded = foldLatin(String(name).toUpperCase());
        if (folded && Math.abs(folded.length - key.length) <= 1 && editDistance(folded, key) <= 1) hits.add(nation === "D" ? "DEU" : nation);
      }
      if (hits.size === 1) return [...hits][0];
    }
    return null;
  }
  function monthOf(token) { return MONTHS[token] || MONTHS[token.replace(/^ال/, "")] || 0; }
  function iso(y, m, d) {
    y = Number(y); m = Number(m); d = Number(d);
    if (y < 1800 || y > 2199 || m < 1 || m > 12 || d < 1 || d > 31) return null;
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d ? dt.toISOString().slice(0, 10) : null;
  }
  function norm(value, type) {
    const s = String(value || "")
      .replace(/[\u200b-\u200f\u061c\u2060\ufeff]/g, "")
      .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x6f0)).trim().toUpperCase();
    if (type === "number") {
      const n = s.replace(/\s+/g, "");
      return /^(?=.*\d)[A-Z0-9]{5,9}$/.test(n) ? n : null;
    }
    if (type === "name") {
      const n = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (!/^[A-Z][A-Z .'<’-]*[A-Z]$/.test(n)) return null;
      return n.replace(/['’]/g, "").replace(/[ .<\-]+/g, " ");
    }
    if (type === "sex") return normSex(s);
    if (type === "nation") return normNation(value);
    const c = cleanDate(s);
    // OCR often drops the separators of a printed date ("20/01/1960" becomes
    // "20011960"), so an eight-digit value is read as DDMMYYYY then YYYYMMDD.
    let a = c.match(/^(\d{2})(\d{2})(\d{4})$/);
    if (a) return iso(a[3], a[2], a[1]);
    a = c.match(/^(\d{4})(\d{2})(\d{2})$/);
    if (a) return iso(a[1], a[2], a[3]);
    a = c.match(/^(\d{4})[\s./-]+(\d{1,2})[\s./-]+(\d{1,2})$/);
    if (a) return iso(a[1], a[2], a[3]);
    a = c.match(/^(\d{1,2})[\s./-]+([A-Z\u0600-\u06FF]{3,12})[\s./-]+(\d{4})$/);
    if (a && monthOf(a[2])) return iso(a[3], monthOf(a[2]), a[1]);
    a = c.match(/^(\d{4})[\s./-]+([A-Z\u0600-\u06FF]{3,12})[\s./-]+(\d{1,2})$/);
    if (a && monthOf(a[2])) return iso(a[1], monthOf(a[2]), a[3]);
    a = c.match(/^(\d{1,2})[\s./-]+(\d{1,2})[\s./-]+(\d{4})$/);
    if (a) return Number(a[2]) > 12 ? iso(a[3], a[1], a[2]) : iso(a[3], a[2], a[1]);
    // Bidi can reorder an Arabic date around the year ("1 1990 يناير 1").
    const ym = c.match(/(?:19|20)\d{2}/);
    if (!ym) return null;
    const monthKey = Object.keys(MONTHS).find((k) => c.includes(k));
    if (!monthKey) return null;
    const rest = c.replace(ym[0], " ").replace(monthKey, " ").replace(/[^\d\s]/g, " ");
    const day = (rest.match(/\b\d{1,2}\b/) || [])[0];
    return day ? iso(ym[0], monthOf(monthKey), day) : null;
  }
  function extract(data) {
    const candidates = {};
    function add(key, raw, confidence, type, box) {
      const canonical = norm(raw, type);
      if (!canonical && !(type === "name" && /^\p{Script=Arabic}+(?:[\s\p{Script=Arabic}])*$/u.test(raw))) return;
      (candidates[key] ??= []).push({raw, confidence, canonical, box: box || null});
    }
    const lines = (data?.blocks || []).flatMap(b => (b.paragraphs || []).flatMap(p =>
      (p.lines || []).map((line, index) => ({...line, next: p.lines[index + 1]}))))
      .filter(l => l.text?.trim() && !/[<>]/.test(l.text));
    const isLabel = value => {
      if (SPEC.some(([, , pattern]) => pattern.test(value))) return true;
      // Neighbouring headers that are not values ("Place Of Birth", "Issuing
      // Office"), which otherwise read like a valid name. OCR may also clip a
      // leading letter ("ate Of Birth"), so compare the letters only.
      const flat = String(value || "").toLowerCase().replace(/[^a-z\u0600-\u06FF]/g, "");
      return /(?:dateofbirth|placeofbirth|dateofissue|dateofexpir|issuingoffice|placeofissue|authority|profession)/.test(flat);
    };
    // One OCR line often mixes a value with other text ("P E GY A00000058"),
    // so a line that does not normalise as a whole is retried word by word.
    const validRaw = (raw, type) => !!norm(raw, type) ||
      (type === "name" && /^\p{Script=Arabic}+[\s\p{Script=Arabic}]*$/u.test(String(raw || "")));
    for (const l of lines) for (const [key,, pattern,type] of SPEC) {
      const lineText = l.text.trim(), m = pattern.exec(lineText);
      if (!m) continue;
      // "Nom complet"/"Nombre completo" is one full-name label, not a surname/forename.
      if ((key === "surname" || key === "given_names") && SPEC[3][2].test(lineText)) continue;
      const inline = lineText.slice(m.index + m[0].length).replace(/^[\s:./–-]+/, "").trim();
      const prefix = lineText.slice(0, m.index).replace(/[\s:./–-]+$/, "").trim();
      const valid = (raw) => !!norm(raw, type) || (type === "name" && /^\p{Script=Arabic}+[\s\p{Script=Arabic}]*$/u.test(raw));
      const inlineWords = inline.split(/\s+/).filter(Boolean);
      // A following value is only usable when the rest of the line is not
      // another label ("Surname Given names", "Passport No. / رقم الجواز").
      const inlineHasLabel = isLabel(inline) || inlineWords.some((w) => isLabel(w));
      // "Full Nees"/"Full Neme" is the label "Full Name" misread, not a value.
      // A real full name is either a single long word or two or more words.
      const labelTail = type === "name" && /^(?:nees?|nam(?:e|es)?|nme)$/i.test(inline);
      const shortForFull = key === "full_name" && inline.length < 6 && inlineWords.length < 2;
      const inlineValid = !!inline && !inlineHasLabel && !labelTail && !shortForFull && valid(inline);
      // "Date Of Birth 20/01/1960 CAIRO" carries a value plus noise, so retry
      // the single tokens of the inline text for value types that cannot be
      // confused with names.
      let inlineToken = "";
      if (!inlineValid && type !== "name") inlineToken = inlineWords.find((w) => !isLabel(w) && valid(w)) || "";
      let prefixValid = !!prefix && !isLabel(prefix) && valid(prefix);
      // A preceding value is only trustworthy when it is not a mix of labels
      // such as "Surname Given names" in a bilingual header.
      if (prefixValid) {
        const labelWords = prefix.split(/\s+/).filter((w) => isLabel(w));
        if (labelWords.length) prefixValid = false;
      }
      if (inlineValid) add(key, inline, l.confidence ?? 0, type, l.bbox);
      else if (inlineToken) add(key, inlineToken, l.confidence ?? 0, type, l.bbox);
      const box = l.bbox;
      if (!box) {
        if (!inlineValid && !inlineToken && l.next && !isLabel(l.next.text)) add(key, l.next.text.trim(), l.next.confidence ?? 0, type, l.next.bbox);
        continue;
      }
      const h = Math.max(8, box.y1 - box.y0);
      // In bilingual headers several labels may belong to one OCR line. Anchor
      // the value to the start word of the matched label, not the whole line.
      let matchedBox = box;
      let prefixBox = box;
      if (l.words?.length) {
        const offset = lineText.slice(0, m.index).trim().split(/\s+/).filter(Boolean).length;
        if (l.words[offset]?.bbox) matchedBox = l.words[offset].bbox;
        if (prefixValid && offset > 0) {
          const words = l.words.slice(0, offset).filter((w) => w.bbox && w.text?.trim());
          if (words.length) {
            prefixBox = {
              x0: Math.min(...words.map((w) => w.bbox.x0)),
              y0: Math.min(...words.map((w) => w.bbox.y0)),
              x1: Math.max(...words.map((w) => w.bbox.x1)),
              y1: Math.max(...words.map((w) => w.bbox.y1)),
            };
          }
        }
      }
      if (!inlineValid && !inlineToken && prefixValid) add(key, prefix, l.confidence ?? 0, type, prefixBox);
      if (inlineValid || inlineToken || prefixValid) continue;

      // Values on the same row, to the left or right of the label. Sparse-text
      // OCR often returns the label and its value as two separate lines with
      // overlapping vertical boxes, so "below the label" alone misses them.
      const sameRow = (a, b) => {
        const overlap = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
        return overlap > 0.3 * Math.min(a.y1 - a.y0, b.y1 - b.y0);
      };
      const side = [];
      for (const v of lines) {
        if (v === l || !v.bbox || !sameRow(v.bbox, box) || isLabel(v.text)) continue;
        const b = v.bbox;
        const right = b.x0 >= matchedBox.x1 - h * 0.2;
        const left = b.x1 <= matchedBox.x0 + h * 0.2;
        if (!right && !left) continue;
        const raw = v.text.trim();
        if (valid(raw)) {
          side.push({ raw, confidence: v.confidence ?? 0, box: b, right, dist: right ? b.x0 - matchedBox.x1 : matchedBox.x0 - b.x1 });
          continue;
        }
        // Bilingual rows glue a value to the neighbouring language; keep the
        // words that stand on their own as a value.
        for (const w of (v.words || [])) {
          if (!w.text || !w.bbox || !valid(w.text.trim())) continue;
          const wb = w.bbox;
          const wr = wb.x0 >= matchedBox.x1 - h * 0.2, wl = wb.x1 <= matchedBox.x0 + h * 0.2;
          if (!wr && !wl) continue;
          side.push({ raw: w.text.trim(), confidence: w.confidence ?? 0, box: wb, right: wr,
            dist: wr ? wb.x0 - matchedBox.x1 : matchedBox.x0 - wb.x1 });
        }
      }
      if (side.length) {
        side.sort((a, b) => a.dist - b.dist);
        const dir = side[0].right;
        const group = [side[0]];
        for (const c of side.slice(1)) {
          if (c.right !== dir) continue;
          const prev = group[group.length - 1];
          const gap = dir ? c.box.x0 - prev.box.x1 : prev.box.x0 - c.box.x1;
          if (gap > h * 2.0) break;
          group.push(c);
        }
        add(key, group.map((g) => g.raw).join(" "), Math.min(...group.map((g) => g.confidence)), type, {
          x0: Math.min(...group.map((g) => g.box.x0)),
          y0: Math.min(...group.map((g) => g.box.y0)),
          x1: Math.max(...group.map((g) => g.box.x1)),
          y1: Math.max(...group.map((g) => g.box.y1)),
        });
        continue;
      }

      const nearby = lines.flatMap(v => {
        if (v === l || !v.bbox || isLabel(v.text)) return [];
        const b = v.bbox;
        // A value may start at the very top of the label row (its line box
        // often merges with the label's), so compare vertical centres.
        const dy = (b.y0 + b.y1) / 2 - (box.y0 + box.y1) / 2;
        if (dy < h * 0.25 || dy > h * 3.2) return [];
        const dx = Math.min(Math.abs(b.x0 - matchedBox.x0), Math.abs(b.x1 - matchedBox.x1));
        if (dx > h * 3.5) return [];
        let raw = v.text.trim(), confidence = v.confidence ?? 0;
        if (key === "full_name" && b.x0 >= matchedBox.x0 - h * 2 && norm(raw,type)) {
          const rest = lines.filter(z => z !== v && z.bbox && z.bbox.x0 > b.x0 && Math.abs(z.bbox.y0 - b.y0) < h * 0.5 && z.bbox.x0 - b.x1 < h * 4 && norm(z.text.trim(),type)).sort((q,w)=>q.bbox.x0-w.bbox.x0);
          if (rest.length) { raw += " " + rest[0].text.trim(); confidence = Math.min(confidence, rest[0].confidence ?? 0); }
        }
        if (validRaw(raw, type)) return [{raw, confidence, rank: dx + dy * 0.4, box: b}];
        // Same fallback as above, for values printed under a label and mixed
        // with other text on that OCR line.
        const out = [];
        for (const w of (v.words || [])) {
          if (!w.text || !w.bbox) continue;
          const t = w.text.trim();
          if (!validRaw(t, type)) continue;
          const wdx = Math.min(Math.abs(w.bbox.x0 - matchedBox.x0), Math.abs(w.bbox.x1 - matchedBox.x1));
          if (wdx > h * 5) continue;
          out.push({ raw: t, confidence: w.confidence ?? 0, rank: wdx + dy * 0.4 + h * 0.15, box: w.bbox });
        }
        return out;
      }).sort((x,y)=>x.rank-y.rank);
      if (nearby.length && (!nearby[1] || nearby[1].rank - nearby[0].rank > h * 0.55))
        add(key, nearby[0].raw, nearby[0].confidence, type, nearby[0].box);
    }
    // OCR sometimes glues the label and the date into a single word
    // ("DOFB20011960CAIRO"), so no label pattern matches the line. When a date
    // field has no reading, look for a date-shaped token on a line that still
    // carries a date-label hint.
    const DATE_HINT = {
      // "Date Of Birth" sometimes survives OCR as "DOFB", with no DOB inside.
      dob: /DOB|DOF|OFB|BIRTH|BIRT|NAISS|NACIM|GEBURT|الميلاد|الولادة/iu,
      expiry: /EXPIR|VALID|CADUC|VENZ|ABLAUF|انتهاء|صلاحية/iu,
    };
    const dateTokens = (text) => String(text || "").match(
      /\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{8}|\d{1,2}\s+[A-Z]{3,9}\s+\d{4}/g) || [];
    for (const key of ["dob", "expiry"]) {
      if (candidates[key]?.length) continue;
      for (const l of lines) {
        const text = l.text.trim();
        if (!DATE_HINT[key].test(text)) continue;
        const token = dateTokens(text).find((t) => norm(t, "date"));
        if (!token) continue;
        add(key, token, l.confidence ?? 0, "date", l.bbox);
        break;
      }
    }
    return combine(candidates, true);
  }
  function combine(readings, alreadyGrouped = false) {
    const result = {};
    const source = alreadyGrouped ? readings : Object.fromEntries(SPEC.map(([key]) =>
      [key, readings.map(r => r?.[key]).filter(Boolean)]));
    for (const [key, values] of Object.entries(source)) {
      const ordered = [...values].sort((a,b)=>(!!b.canonical - !!a.canonical) || b.confidence - a.confidence);
      const best = ordered[0];
      if (!best) continue;
      if (best.canonical && ordered.some(v => v.canonical && v.canonical !== best.canonical && v.confidence >= 65)) continue;
      result[key] = best;
    }
    return result;
  }
  function charDiff(a, b) {
    const A = [...String(a ?? "")], B = [...String(b ?? "")];
    const n = Math.max(A.length, B.length), positions = [];
    for (let i = 0; i < n; i++) if ((A[i] ?? "") !== (B[i] ?? "")) positions.push(i + 1);
    const at = positions.length ? positions[0] - 1 : 0;
    return { positions, a: positions.length ? (A[at] ?? "∅") : "", b: positions.length ? (B[at] ?? "∅") : "" };
  }
  function compare(readings, fields, uncertainMRZ = false) {
    // uncertainMRZ may be a boolean (everything uncertain) or a Set of field
    // keys whose MRZ characters were read with disagreement in the OCR vote.
    const mrzWeak = (key) => uncertainMRZ === true ||
      (typeof uncertainMRZ?.has === "function" && uncertainMRZ.has(key));
    const rows = SPEC.filter(([key]) => key === "full_name" ? !!readings?.full_name
      : !readings?.full_name || !["surname","given_names"].includes(key) || !!readings?.[key])
      .map(([key, label, , type]) => {
      const viz = readings?.[key], mrz = key === "full_name"
        ? [fields?.given_names, fields?.surname].filter(Boolean).join(" ") : fields?.[key] || "";
      const left = norm(viz?.raw, type), right = norm(mrz, type);
      const reverse = key === "full_name" ? norm([fields?.surname,fields?.given_names].filter(Boolean).join(" "),type) : null;
      // Arabic printed names cannot be compared letter-by-letter with the
      // Latin MRZ; they need a human to review the spelling. Everything else
      // is decided by the normalised values only, never by OCR confidence:
      // two readable but different values are a mismatch even when the OCR
      // confidence is imperfect.
      const scriptName = type === "name" && !!viz?.raw && /[\u0600-\u06FF]/.test(viz.raw);
      let status = "unread", diff = null;
      if (left && right) {
        if (left === right || (reverse && left === reverse)) status = "match";
        else if (scriptName) status = "review";
        else { status = "different"; diff = charDiff(left, right); }
      } else if (scriptName) status = "review";
      return { key, label, status, viz: viz?.raw || "", mrz, confidence: viz?.confidence ?? null, diff,
        // Which side is missing, so the report can say why a field is
        // unverified instead of showing a bare dash.
        vizMissing: !left, mrzMissing: !right,
        vizWeak: status === "different" && (viz?.confidence ?? 100) < 70,
        mrzUncertain: status === "different" && mrzWeak(key) };
    });
    // Do not invent separate printed fields. A full-name match can, however,
    // show which exact segments were aligned against the two MRZ name fields.
    if (rows.some(row => row.key === "full_name" && row.status === "match")) {
      for (const [key,label] of [["given_names","الأسماء الأولى"],["surname","اسم العائلة"]]) {
        if (!rows.some(row => row.key === key) && fields?.[key]) {
          const value = norm(fields[key],"name");
          if (value) rows.push({key,label,status:"match",viz:value,mrz:fields[key],derivedFromFullName:true});
        }
      }
    }
    return rows;
  }
  const LEVELS = [[15, "clean"], [40, "notice"], [70, "suspicious"], [101, "high"]];
  const LEVEL_AR = { clean: "سليم", notice: "تنبيه", suspicious: "مشبوه", high: "عالي الاشتباه" };
  // Funnel the mismatches into the same risk assessment used for the MRZ. A
  // printed-data difference is suspicious (score 45) but never a forgery
  // verdict. When either side was read with low confidence we still report the
  // mismatch, but add a medium weight and ask for manual review.
  function applyToReport(report, opts = {}) {
    if (!report) return report;
    const rows = report.viz_comparison || [];
    const diffs = rows.filter((r) => r.status === "different");
    if (!diffs.length || (report.checks || []).some((c) => c.id === "VIZ_MISMATCH")) return report;
    const label = opts.label || ((k) => k);
    const names = diffs.map((r) => label(r.key)).join("، ");
    const mrzUncertain = diffs.some((r) => r.mrzUncertain);
    const vizWeak = diffs.every((r) => r.vizWeak);
    const uncertain = mrzUncertain || vizWeak;
    const weight = uncertain ? 20 : 45 + Math.max(0, diffs.length - 1) * 5;
    const note = mrzUncertain ? " — قراءة الـ MRZ غير مؤكدة، راجع يدويًا"
      : vizWeak ? " — قراءة البيانات المطبوعة غير مؤكدة، راجع يدويًا"
      : " — راجع المستند يدويًا";
    report.checks = report.checks || [];
    report.checks.push({
      id: "VIZ_MISMATCH",
      status: "fail",
      severity: uncertain ? "medium" : "high",
      positions: [],
      fields: diffs.map((r) => r.key),
      mrzUncertain,
      vizWeak,
      message: `البيانات المطبوعة لا تطابق الـ MRZ في: ${names}${note}`,
      suggestions: ["قارن الحقول المعلّمة على الصورة مع صفحة الجواز الأصلية. الاختلاف مؤشر اشتباه وليس إثبات تزوير."],
    });
    report.risk_score = Math.min(100, Number(report.risk_score || 0) + weight);
    report.level = LEVELS.find(([limit]) => report.risk_score < limit)[1];
    report.level_ar = LEVEL_AR[report.level];
    report.counts = report.counts || { pass: 0, fail: 0, warn: 0, read_error: 0, total: 0 };
    report.counts.total += 1;
    report.counts.fail += 1;
    report.viz_mismatch = diffs.map((r) => r.key);
    report.summary = `عدم تطابق بين البيانات المطبوعة والـ MRZ في: ${names}. النتيجة مؤشر اشتباه يستدعي مراجعة يدوية، وليست حكمًا نهائيًا.`;
    return report;
  }
  G.RAMZVIZ = G.KashefVIZ = { extract, compare, combine, applyToReport };
})(typeof globalThis === "object" ? globalThis : window);

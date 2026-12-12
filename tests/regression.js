"use strict";
/* RAMZ regression tests for the VIZ ↔ MRZ comparison and the risk funnel.
   Run with: node tests/regression.js
   These tests do not touch OCR; they feed the same readings objects that
   ocr.js produces and assert on the three comparison states. */
const path = require("path");
require(path.join(__dirname, "..", "engine.js"));
require(path.join(__dirname, "..", "viz.js"));

const E = globalThis.MRZEngine;
const V = globalThis.RAMZVIZ;
// app.js normally publishes this map for nationality-name matching.
globalThis.RAMZ_COUNTRY_EN = { EGY: "Egypt", UTO: "Utopia" };

let pass = 0;
const failures = [];
function ok(name, cond, detail) {
  if (cond) { pass++; console.log("  ok   " + name); }
  else { failures.push(name + (detail ? " — " + detail : "")); console.log("  FAIL " + name + (detail ? " — " + detail : "")); }
}
function eq(name, actual, expected) {
  ok(name, actual === expected, "expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual));
}
function group(title) { console.log("\n" + title); }

/* ---------- MRZ builder: same layout the engine validates ---------- */
function build({ passport = "L898902C3", nat = "UTO", dob = "740812", sex = "F",
  expiry = "120415", personal = "ZE184226B", surname = "ERIKSSON", given = "ANNA<MARIA" } = {}) {
  const l1 = ("P<" + nat + surname + "<<" + given).padEnd(44, "<").slice(0, 44);
  const p9 = passport.padEnd(9, "<");
  const date = (s) => s + E.compute(s);
  const per = personal.padEnd(14, "<").slice(0, 14);
  const body = p9 + E.compute(p9) + nat + date(dob) + sex + date(expiry) + per + E.compute(per);
  const composite = body.slice(0, 10) + body.slice(13, 20) + body.slice(21, 43);
  return [l1, body + E.compute(composite)];
}

const rowOf = (rows, key) => rows.find((r) => r.key === key);
function withReport(lines, readings, opts = {}) {
  const report = E.check(lines[0], lines[1], "image");
  report.viz_comparison = V.compare(readings, report.fields, !!opts.uncertainMRZ);
  V.applyToReport(report, { label: (k) => k });
  return report;
}
const fullReading = (over = {}) => ({
  passport_no: { raw: "L898902C3", confidence: 92 },
  surname: { raw: "ERIKSSON", confidence: 90 },
  given_names: { raw: "ANNA MARIA", confidence: 90 },
  dob: { raw: "12 AUG 1974", confidence: 88 },
  expiry: { raw: "15 APR 2012", confidence: 88 },
  sex: { raw: "F", confidence: 95 },
  nationality: { raw: "UTO", confidence: 90 },
  ...over,
});

/* ---------- 1. identical values ---------- */
group("1. identical printed and MRZ values");
{
  const lines = build({ expiry: "300101" });
  const report = withReport(lines, fullReading({ expiry: { raw: "01 JAN 2030", confidence: 88 } }));
  const rows = report.viz_comparison;
  eq("passport number", rowOf(rows, "passport_no").status, "match");
  eq("surname", rowOf(rows, "surname").status, "match");
  eq("given names", rowOf(rows, "given_names").status, "match");
  eq("date of birth", rowOf(rows, "dob").status, "match");
  eq("expiry", rowOf(rows, "expiry").status, "match");
  eq("sex", rowOf(rows, "sex").status, "match");
  eq("nationality", rowOf(rows, "nationality").status, "match");
  ok("no VIZ_MISMATCH check added", !report.checks.some((c) => c.id === "VIZ_MISMATCH"));
  const base = E.check(lines[0], lines[1], "image").risk_score;
  eq("score is unchanged", report.risk_score, base);
}

/* ---------- 2. one changed digit in the printed passport number ---------- */
group("2. one changed digit in the PRINTED passport number (309853183 vs 309853184)");
{
  const lines = build({ passport: "309853184", personal: "ZE184226B" });
  const report = withReport(lines, fullReading({
    passport_no: { raw: "309853183", confidence: 88 },
  }));
  const row = rowOf(report.viz_comparison, "passport_no");
  eq("status", row.status, "different");
  eq("reported printed value", row.viz, "309853183");
  eq("reported MRZ value", row.mrz, "309853184");
  eq("diff position", row.diff.positions.join(","), "9");
  eq("printed differing char", row.diff.a, "3");
  eq("MRZ differing char", row.diff.b, "4");
  const chk = report.checks.find((c) => c.id === "VIZ_MISMATCH");
  ok("VIZ_MISMATCH check exists", !!chk);
  ok("check is a failure", chk && chk.status === "fail");
  ok("check names the field", chk && (chk.fields || []).includes("passport_no"));
  ok("score reflects the mismatch", report.risk_score >= 45, "score=" + report.risk_score);
  ok("level is suspicious or high", ["suspicious", "high"].includes(report.level), "level=" + report.level);
  ok("check severity is high", chk.severity === "high");
  ok("printed value is treated as reliable", row.vizWeak === false);
  ok("no false MRZ-uncertainty note", row.mrzUncertain === false);
  ok("summary asks for manual review", /مراجعة|review/i.test(report.summary), report.summary);
  ok("summary does not claim forgery", !/تزوير مؤكد|confirmed forgery/i.test(report.summary));
}

/* ---------- 3. one changed digit in the MRZ ---------- */
group("3. one changed digit in the MRZ");
{
  const lines = build({ passport: "309853184" });
  const report = withReport(lines, fullReading({
    passport_no: { raw: "309853183", confidence: 95 },
  }));
  const row = rowOf(report.viz_comparison, "passport_no");
  eq("status", row.status, "different");
  eq("diff position", row.diff.positions.join(","), "9");
  eq("printed differing char", row.diff.a, "3");
  eq("MRZ differing char", row.diff.b, "4");
  ok("score reflects the mismatch", report.risk_score >= 45);
}

/* ---------- 4. missing / low confidence OCR values ---------- */
group("4. missing or unavailable printed values");
{
  const lines = build();
  for (const [name, raw] of [["empty", ""], ["label only", "PASSPORT NO"], ["too short", "12"]]) {
    const report = withReport(lines, fullReading({ passport_no: { raw, confidence: 40 } }));
    eq("passport (" + name + ") is unverified", rowOf(report.viz_comparison, "passport_no").status, "unread");
    ok("no mismatch for " + name, !report.checks.some((c) => c.id === "VIZ_MISMATCH"));
  }
  const missing = withReport(lines, fullReading({ dob: undefined }));
  eq("missing date is unverified", rowOf(missing.viz_comparison, "dob").status, "unread");
}
{
  // Imperfect confidence on a readable but different value must stay a mismatch.
  const lines = build({ passport: "309853184" });
  const report = withReport(lines, fullReading({
    passport_no: { raw: "309853183", confidence: 55 },
  }), { uncertainMRZ: true });
  const row = rowOf(report.viz_comparison, "passport_no");
  eq("low confidence still reports a mismatch", row.status, "different");
  ok("MRZ uncertainty is surfaced", row.mrzUncertain === true);
  ok("uncertain MRZ still raises the score", report.risk_score > 0);
  const chk = report.checks.find((c) => c.id === "VIZ_MISMATCH");
  ok("uncertain MRZ check asks for manual review", !!chk && /يدوي|manual/i.test(chk.message));
  ok("uncertain MRZ lowers the severity to medium", chk && chk.severity === "medium");
  ok("MRZ uncertainty is flagged on the check", chk && chk.mrzUncertain === true);
  ok("the score still rises", report.risk_score > E.check(lines[0], lines[1], "image").risk_score);
}
{
  // Field-level uncertainty: a weak date of birth must not make a clear
  // passport-number difference look uncertain.
  const lines = build({ passport: "309853184" });
  const report = E.check(lines[0], lines[1], "image");
  report.viz_comparison = V.compare(fullReading({ passport_no: { raw: "309853183", confidence: 90 } }),
    report.fields, new Set(["dob"]));
  V.applyToReport(report, { label: (k) => k });
  const row = rowOf(report.viz_comparison, "passport_no");
  ok("weak DOB does not mark the passport row uncertain", row.mrzUncertain === false);
  const chk = report.checks.find((c) => c.id === "VIZ_MISMATCH");
  ok("mismatch keeps its high severity", chk && chk.severity === "high");
}

/* ---------- 5. different date formats, same date ---------- */
group("5. different date formats representing the same date");
{
  const lines = build();
  for (const [name, raw] of [["d MMM yyyy", "12 AUG 1974"], ["dd/mm/yyyy", "12/08/1974"],
    ["yyyy-mm-dd", "1974-08-12"], ["ISO with spaces", "1974 08 12"]]) {
    const report = withReport(lines, fullReading({ dob: { raw, confidence: 80 } }));
    eq("DOB match for " + name, rowOf(report.viz_comparison, "dob").status, "match");
  }
  const shifted = withReport(lines, fullReading({ dob: { raw: "13 AUG 1974", confidence: 90 } }));
  const row = rowOf(shifted.viz_comparison, "dob");
  eq("different date day is a mismatch", row.status, "different");
  eq("date diff position", row.diff.positions.join(","), "10");
}

/* ---------- 6. sex, nationality and names ---------- */
group("6. sex, nationality and names");
{
  const lines = build();
  const sexFull = withReport(lines, fullReading({ sex: { raw: "FEMALE", confidence: 90 } }));
  eq("sex word matches the code", rowOf(sexFull.viz_comparison, "sex").status, "match");
  const sexBad = withReport(lines, fullReading({ sex: { raw: "M", confidence: 90 } }));
  eq("wrong sex is a mismatch", rowOf(sexBad.viz_comparison, "sex").status, "different");
  const natName = withReport(lines, fullReading({ nationality: { raw: "Utopia", confidence: 90 } }));
  eq("nationality name matches the code", rowOf(natName.viz_comparison, "nationality").status, "match");
  const natBad = withReport(lines, fullReading({ nationality: { raw: "Egyptian", confidence: 90 } }));
  eq("wrong nationality is a mismatch", rowOf(natBad.viz_comparison, "nationality").status, "different");
  const nameBad = withReport(lines, fullReading({ surname: { raw: "ERIKSON", confidence: 90 } }));
  eq("misspelt surname is a mismatch", rowOf(nameBad.viz_comparison, "surname").status, "different");
  const arName = withReport(lines, fullReading({ surname: { raw: "إريكسون", confidence: 90 } }));
  eq("Arabic printed name needs review, not a mismatch", rowOf(arName.viz_comparison, "surname").status, "review");
}

/* ---------- 7. formatting noise is normalised away ---------- */
group("7. formatting noise is normalised before comparison");
{
  const lines = build();
  const noisy = withReport(lines, fullReading({
    passport_no: { raw: "l 898902c3 ", confidence: 85 },
    dob: { raw: "12 . 08 . 1974", confidence: 85 },
    surname: { raw: "Eriksson", confidence: 85 },
  }));
  eq("lower case and spaces in passport number", rowOf(noisy.viz_comparison, "passport_no").status, "match");
  eq("spaces around date separators", rowOf(noisy.viz_comparison, "dob").status, "match");
  eq("lower case name", rowOf(noisy.viz_comparison, "surname").status, "match");
}

/* ---------- 8. mismatch weight grows, never double-counted ---------- */
group("8. one mismatch check per report");
{
  const lines = build({ passport: "309853184", dob: "900101", expiry: "300101" });
  const readings = fullReading({
    passport_no: { raw: "309853183", confidence: 90 },
    dob: { raw: "02 JAN 1990", confidence: 90 },
    expiry: { raw: "01 JAN 2030", confidence: 90 },
  });
  const report = E.check(lines[0], lines[1], "image");
  report.viz_comparison = V.compare(readings, report.fields, false);
  V.applyToReport(report, { label: (k) => k });
  const before = report.risk_score;
  V.applyToReport(report, { label: (k) => k });
  eq("applying twice does not add a second check", report.checks.filter((c) => c.id === "VIZ_MISMATCH").length, 1);
  eq("applying twice does not raise the score twice", report.risk_score, before);
  eq("both differing fields are recorded", report.viz_mismatch.join(","), "passport_no,dob");
}

console.log("\n" + (failures.length ? "FAILED" : "PASSED") + " — " + pass + " assertions passed, " + failures.length + " failed");
if (failures.length) { failures.forEach((f) => console.log("  · " + f)); process.exitCode = 1; }

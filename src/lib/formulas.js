/*
 * Các công thức chuyên môn (hàm thuần, không phụ thuộc giao diện).
 * Kiểm bằng: npm test  (tests/formulas.test.js)
 *
 * Nguồn và trạng thái đối chiếu (06/12/2026):
 * - CKD-EPI 2021: National Kidney Foundation, "CKD-EPI Creatinine Equation (2021)",
 *   https://www.kidney.org/ckd-epi-creatinine-equation-2021 — ĐÃ đối chiếu nguyên văn:
 *   eGFR = 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^-1,200 × 0,9938^Tuổi × 1,012 [nữ];
 *   κ = 0,7 (nữ) / 0,9 (nam); α = -0,241 (nữ) / -0,302 (nam); Scr mg/dL; dùng cho người lớn.
 *   Bài gốc: Inker LA và cs. N Engl J Med 2021;385:1737-1749.
 * - Phân độ GFR: KDIGO 2012 CKD Guideline, Kidney Int Suppl 2013;3:19-62, Table 5 —
 *   ĐÃ đối chiếu với bản PDF: G1 ≥90, G2 60–89, G3a 45–59, G3b 30–44, G4 15–29, G5 <15.
 * - Cockcroft-Gault: Cockcroft DW, Gault MH. Nephron 1976;16(1):31-41.
 *   CrCl = (140 − tuổi) × cân nặng / (72 × Scr mg/dL), × 0,85 nếu nữ; kết quả mL/phút.
 *   CHƯA đối chiếu với bài gốc (công thức chuẩn, phổ biến).
 * - Friedewald: Friedewald WT và cs. Clin Chem 1972;18(6):499-502.
 *   LDL-C = TC − HDL-C − TG/5 (mg/dL); không dùng khi TG ≥ 400 mg/dL. CHƯA đối chiếu bài gốc.
 * - Sampson (NIH 2): Sampson M và cs. JAMA Cardiol 2020;5(5):540-548.
 *   LDL-C = TC/0,948 − HDL-C/0,971 − (TG/8,56 + TG×Non-HDL-C/2140 − TG²/16100) − 9,44 (mg/dL);
 *   dùng tới TG 800 mg/dL (tóm tắt bài gốc). Hệ số ĐÃ đối chiếu qua 3 bài in lại nguyên văn:
 *   Song Y và cs. Sci Rep 2021 (doi:10.1038/s41598-021-92625-x);
 *   Martin SS và cs. Eur Heart J Cardiovasc Pharmacother 2023 (doi:10.1093/ehjcvp/pvac056);
 *   Shi B và cs. J Cardiovasc Dev Dis 2022 (doi:10.3390/jcdd9100342).
 *   Toàn văn bài gốc chưa đọc được.
 * - Quy đổi: creatinin 1 mg/dL = 88,4 µmol/L; cholesterol 1 mmol/L = 38,67 mg/dL;
 *   triglycerid 1 mmol/L = 88,57 mg/dL. Công thức lipid tính bằng mg/dL rồi đổi sang mmol/L
 *   (giống cách Martin và cs. 2023 làm).
 */

export const SCR_FACTOR = 88.4;
export const CHOL_FACTOR = 38.67;
export const TG_FACTOR = 88.57;

export const FRIEDEWALD_TG_LIMIT = 400; // mg/dL, dùng khi TG < 400
export const SAMPSON_TG_LIMIT = 800; // mg/dL, dùng khi TG ≤ 800

// ---------- Creatinin ----------

export function scrToMgDl(value, unit) {
  return unit === "µmol/L" ? value / SCR_FACTOR : value;
}

/** Độ thanh thải creatinin Cockcroft-Gault, mL/phút. sex: "Nam" | "Nữ". */
export function cockcroftGault(age, weightKg, sex, scrMgDl) {
  const result = ((140 - age) * weightKg) / (72 * scrMgDl);
  return sex === "Nữ" ? result * 0.85 : result;
}

/** eGFR CKD-EPI 2021 (không dùng chủng tộc), mL/phút/1,73 m². */
export function ckdEpi2021(age, sex, scrMgDl) {
  const isFemale = sex === "Nữ";
  const kappa = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const ratio = scrMgDl / kappa;
  return (
    142 *
    Math.pow(Math.min(ratio, 1), alpha) *
    Math.pow(Math.max(ratio, 1), -1.2) *
    Math.pow(0.9938, age) *
    (isFemale ? 1.012 : 1)
  );
}

export const GFR_CATEGORIES = [
  { code: "G1", min: 90, range: "≥ 90", label: "Bình thường hoặc cao", tone: "g1" },
  { code: "G2", min: 60, range: "60–89", label: "Giảm nhẹ", tone: "g2" },
  { code: "G3a", min: 45, range: "45–59", label: "Giảm nhẹ đến trung bình", tone: "g3a" },
  { code: "G3b", min: 30, range: "30–44", label: "Giảm trung bình đến nặng", tone: "g3b" },
  { code: "G4", min: 15, range: "15–29", label: "Giảm nặng", tone: "g4" },
  { code: "G5", min: -Infinity, range: "< 15", label: "Suy thận", tone: "g5" },
];

/** Số chữ số thập phân hiển thị eGFR; phân độ dùng đúng số đã làm tròn để không lệch với màn hình. */
export const EGFR_DECIMALS = 2;

export function roundTo(value, decimals) {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

export function gfrCategory(egfr) {
  const shown = roundTo(egfr, EGFR_DECIMALS);
  return GFR_CATEGORIES.find((c) => shown >= c.min);
}

// ---------- Lipid ----------

export function cholToMgDl(value, unit) {
  return unit === "mmol/L" ? value * CHOL_FACTOR : value;
}

export function tgToMgDl(value, unit) {
  return unit === "mmol/L" ? value * TG_FACTOR : value;
}

/** Friedewald, mg/dL. Trả về null khi TG ≥ 400 mg/dL. */
export function friedewald(tc, hdl, tg) {
  if (tg >= FRIEDEWALD_TG_LIMIT) return null;
  return tc - hdl - tg / 5;
}

/** Sampson (NIH 2), mg/dL. Trả về null khi TG > 800 mg/dL. */
export function sampson(tc, hdl, tg) {
  if (tg > SAMPSON_TG_LIMIT) return null;
  const nonHdl = tc - hdl;
  return tc / 0.948 - hdl / 0.971 - (tg / 8.56 + (tg * nonHdl) / 2140 - (tg * tg) / 16100) - 9.44;
}

// ---------- Cảnh báo nhập nhầm (không chặn tính, chỉ nhắc kiểm tra) ----------

/** Creatinin (mg/dL) ngoài khoảng thường gặp: rất có thể chọn nhầm đơn vị. */
export function scrUnitWarning(scrMgDl, unit) {
  if (!(scrMgDl > 0)) return null;
  if (unit === "mg/dL" && scrMgDl > 20) {
    return "Creatinin trên 20 mg/dL rất hiếm gặp. Có phải bạn nhập giá trị µmol/L? Kiểm tra lại đơn vị.";
  }
  if (unit === "µmol/L" && scrMgDl < 0.1) {
    return "Creatinin dưới 9 µmol/L rất hiếm gặp. Có phải bạn nhập giá trị mg/dL? Kiểm tra lại đơn vị.";
  }
  return null;
}

/** Cholesterol toàn phần (mg/dL) ngoài khoảng thường gặp: rất có thể chọn nhầm đơn vị. */
export function lipidUnitWarning(tcMgDl, unit) {
  if (!(tcMgDl > 0)) return null;
  if (unit === "mmol/L" && tcMgDl > 1000) {
    return "Cholesterol toàn phần quá cao so với đơn vị mmol/L. Có phải bạn nhập giá trị mg/dL? Kiểm tra lại đơn vị.";
  }
  if (unit === "mg/dL" && tcMgDl < 40) {
    return "Cholesterol toàn phần quá thấp so với đơn vị mg/dL. Có phải bạn nhập giá trị mmol/L? Kiểm tra lại đơn vị.";
  }
  return null;
}

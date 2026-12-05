// Kiểm các công thức chuyên môn. Chạy: npm test
// Giá trị kỳ vọng được tính bằng một bản cài đặt độc lập (Python) chép nguyên văn từ nguồn
// ghi trong src/lib/formulas.js, không dùng lại code của app.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CHOL_FACTOR,
  TG_FACTOR,
  ckdEpi2021,
  cockcroftGault,
  friedewald,
  gfrCategory,
  lipidUnitWarning,
  sampson,
  scrToMgDl,
  scrUnitWarning,
} from "../src/lib/formulas.js";

const close = (actual, expected, tol = 0.001) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${actual} ≠ ${expected} (±${tol})`);

test("CKD-EPI 2021: các ca tính độc lập", () => {
  close(ckdEpi2021(50, "Nam", 1.0), 91.6915);
  close(ckdEpi2021(50, "Nữ", 0.7), 105.2976); // Scr = κ: chỉ còn hệ số tuổi và giới
  close(ckdEpi2021(60, "Nữ", 0.5), 107.3063); // nhánh Scr < κ (dùng α)
  close(ckdEpi2021(70, "Nam", 2.0), 35.243); // nhánh Scr > κ (mũ -1,200)
  close(ckdEpi2021(40, "Nữ", 1.2), 58.6852);
  close(ckdEpi2021(80, "Nam", 0.6), 97.586);
});

test("CKD-EPI 2021: liên tục tại Scr = κ", () => {
  close(ckdEpi2021(55, "Nam", 0.9 - 1e-9), ckdEpi2021(55, "Nam", 0.9 + 1e-9), 1e-5);
  close(ckdEpi2021(55, "Nữ", 0.7 - 1e-9), ckdEpi2021(55, "Nữ", 0.7 + 1e-9), 1e-5);
});

test("Cockcroft-Gault", () => {
  close(cockcroftGault(46, 60, "Nam", 1.0), 78.3333);
  close(cockcroftGault(46, 60, "Nữ", 1.0), 66.5833); // × 0,85
  close(cockcroftGault(70, 80, "Nam", 1.5), 51.8519);
  close(cockcroftGault(45, 45, "Nữ", 1.9), 26.5625);
});

test("Quy đổi creatinin: 1 mg/dL = 88,4 µmol/L", () => {
  close(scrToMgDl(88.4, "µmol/L"), 1);
  close(scrToMgDl(1.5, "mg/dL"), 1.5);
});

test("Phân độ KDIGO: đúng ranh giới từng nhóm", () => {
  const cases = [
    [120, "G1"], [90, "G1"], [89.99, "G2"], [60, "G2"], [59.99, "G3a"], [45, "G3a"],
    [44.99, "G3b"], [30, "G3b"], [29.99, "G4"], [15, "G4"], [14.99, "G5"], [0.5, "G5"],
  ];
  for (const [egfr, code] of cases) assert.equal(gfrCategory(egfr).code, code, `eGFR ${egfr}`);
});

test("Phân độ KDIGO: khớp với số hiển thị đã làm tròn 2 chữ số", () => {
  // 89,996 hiển thị "90.00" nên phải là G1, không phải G2
  assert.equal(gfrCategory(89.996).code, "G1");
  assert.equal(gfrCategory(59.994).code, "G3a"); // hiển thị "59.99"
});

test("Friedewald (mg/dL) và giới hạn TG < 400", () => {
  close(friedewald(200, 50, 150), 120);
  close(friedewald(240, 40, 399), 120.2);
  assert.equal(friedewald(180, 45, 400), null);
  assert.equal(friedewald(180, 45, 500), null);
});

test("Sampson (mg/dL) và giới hạn TG ≤ 800", () => {
  close(sampson(200, 50, 150), 123.3973);
  close(sampson(240, 40, 399), 128.5163);
  close(sampson(180, 45, 500), 59.6641);
  close(sampson(100, 50, 50), 37.6979);
  close(sampson(150, 60, 800), -0.3554); // vẫn tính tại 800; giao diện báo không hợp lệ khi ≤ 0
  assert.equal(sampson(150, 60, 800.1), null);
});

test("Lipid nhập mmol/L: tính bằng mg/dL rồi đổi lại", () => {
  const tc = 5.2 * CHOL_FACTOR;
  const hdl = 1.3 * CHOL_FACTOR;
  const tg = 1.7 * TG_FACTOR;
  close(sampson(tc, hdl, tg) / CHOL_FACTOR, 3.2094, 0.0001);
  close(friedewald(tc, hdl, tg) / CHOL_FACTOR, 3.1213, 0.0001);
  // Ngưỡng Friedewald 400 mg/dL ≈ 4,52 mmol/L
  assert.equal(friedewald(tc, hdl, 4.52 * TG_FACTOR), null);
  assert.notEqual(friedewald(tc, hdl, 4.51 * TG_FACTOR), null);
});

test("Cảnh báo nhập nhầm đơn vị", () => {
  assert.ok(scrUnitWarning(scrToMgDl(88, "mg/dL"), "mg/dL")); // gõ 88 nhưng để mg/dL
  assert.equal(scrUnitWarning(scrToMgDl(1.2, "mg/dL"), "mg/dL"), null);
  assert.ok(scrUnitWarning(scrToMgDl(1.2, "µmol/L"), "µmol/L")); // gõ 1,2 nhưng để µmol/L
  assert.equal(scrUnitWarning(scrToMgDl(106, "µmol/L"), "µmol/L"), null);
  assert.ok(lipidUnitWarning(200 * CHOL_FACTOR, "mmol/L")); // gõ 200 nhưng để mmol/L
  assert.equal(lipidUnitWarning(5.2 * CHOL_FACTOR, "mmol/L"), null);
  assert.ok(lipidUnitWarning(5.2, "mg/dL")); // gõ 5,2 nhưng để mg/dL
  assert.equal(lipidUnitWarning(200, "mg/dL"), null);
});

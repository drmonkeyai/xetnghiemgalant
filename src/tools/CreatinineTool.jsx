import { useMemo, useState } from "react";
import { HistoryPanel, NumberField, SaveButton, SegmentedControl } from "../components/ui.jsx";
import { useCaseHistory } from "../lib/useCaseHistory.js";
import { convertInputText } from "../lib/units.js";
import {
  EGFR_DECIMALS,
  GFR_CATEGORIES,
  SCR_FACTOR,
  ckdEpi2021,
  cockcroftGault,
  gfrCategory,
  scrToMgDl,
  scrUnitWarning,
} from "../lib/formulas.js";

const MAX_AGE = 130;

const MIN_BIRTH_YEAR = 1900;

function parseAge(text) {
  const n = Number(String(text).trim());
  return String(text).trim() !== "" && Number.isFinite(n) && n > 0 && n <= MAX_AGE ? n : null;
}

function parseBirthYear(text, currentYear) {
  const n = Number(String(text).trim());
  return Number.isInteger(n) && n >= MIN_BIRTH_YEAR && n <= currentYear ? n : null;
}

export default function CreatinineTool() {
  const currentYear = new Date().getFullYear();

  const [ageText, setAgeText] = useState(String(currentYear - 1980));
  const [yearText, setYearText] = useState("1980");
  const [weightKg, setWeightKg] = useState("60");
  const [sex, setSex] = useState("Nam");
  const [scrValue, setScrValue] = useState("1");
  const [unit, setUnit] = useState("mg/dL");
  const cases = useCaseHistory("galant-creatinine-history");

  const age = parseAge(ageText);
  const ageInvalid = ageText.trim() !== "" && age === null;
  const yearInvalid = yearText.trim() !== "" && parseBirthYear(yearText, currentYear) === null;

  // Nhập ô nào thì ô kia tự điền theo.
  function handleAgeChange(text) {
    setAgeText(text);
    const a = parseAge(text);
    setYearText(a === null ? "" : String(currentYear - Math.round(a)));
  }

  function handleYearChange(text) {
    setYearText(text);
    const y = parseBirthYear(text, currentYear);
    setAgeText(y === null ? "" : String(currentYear - y));
  }

  // Bấm đổi đơn vị thì số creatinin đã nhập được quy đổi theo.
  function handleUnitChange(nextUnit) {
    if (nextUnit === unit) return;
    setScrValue((v) =>
      nextUnit === "µmol/L" ? convertInputText(v, SCR_FACTOR, 1) : convertInputText(v, 1 / SCR_FACTOR, 2)
    );
    setUnit(nextUnit);
  }

  const scrMgDl = useMemo(
    () => scrToMgDl(Number(scrValue), unit),
    [scrValue, unit]
  );

  const canCalculate =
    age !== null && age >= 18 && Number(weightKg) > 0 && Number(scrValue) > 0;

  const scrWarning = scrUnitWarning(scrMgDl, unit);

  const cg = canCalculate ? cockcroftGault(age, Number(weightKg), sex, scrMgDl) : null;
  const epi = canCalculate ? ckdEpi2021(age, sex, scrMgDl) : null;

  let ageHint = "Nhập tuổi hoặc năm sinh, ô còn lại tự điền.";
  if (ageInvalid) ageHint = `Tuổi phải từ 1 đến ${MAX_AGE}.`;
  else if (yearInvalid) ageHint = `Năm sinh phải từ ${MIN_BIRTH_YEAR} đến ${currentYear}.`;

  function saveCase() {
    if (!canCalculate) return;
    cases.add({
      age,
      birthYear: parseBirthYear(yearText, currentYear),
      weightKg: Number(weightKg),
      sex,
      scrValue: Number(scrValue),
      unit,
      cg,
      epi,
    });
  }

  function loadCase(entry) {
    setAgeText(String(entry.age));
    setYearText(entry.birthYear ? String(entry.birthYear) : String(currentYear - Math.round(entry.age)));
    setWeightKg(String(entry.weightKg));
    setSex(entry.sex);
    setScrValue(String(entry.scrValue));
    setUnit(entry.unit);
  }

  return (
    <div className="layout">
      {/* Thông tin bệnh nhân */}
      <section className="panel">
        <div className="panel-title">Thông tin bệnh nhân</div>

        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="age-input">
              Tuổi
            </label>
            <input
              id="age-input"
              className={ageInvalid ? "input invalid" : "input"}
              type="number"
              min="1"
              max={MAX_AGE}
              placeholder="Ví dụ: 46"
              value={ageText}
              onChange={(e) => handleAgeChange(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label" htmlFor="year-input">
              Năm sinh
            </label>
            <input
              id="year-input"
              className={yearInvalid ? "input invalid" : "input"}
              type="number"
              min={MIN_BIRTH_YEAR}
              max={currentYear}
              placeholder="Ví dụ: 1980"
              value={yearText}
              onChange={(e) => handleYearChange(e.target.value)}
            />
          </div>

          <div className={ageInvalid || yearInvalid ? "hint error span-2" : "hint span-2"}>
            {ageHint}
          </div>

          <NumberField
            id="weight-input"
            className="span-2"
            label="Cân nặng (kg)"
            min="1"
            step="0.1"
            value={weightKg}
            onChange={setWeightKg}
          />

          <div className="field span-2">
            <span className="label">Giới tính</span>
            <SegmentedControl options={["Nam", "Nữ"]} value={sex} onChange={setSex} />
          </div>

          <div className="field span-2 highlight-field">
            <label className="label" htmlFor="scr-input">
              Creatinin huyết thanh
            </label>
            <div className="input-with-unit">
              <input
                id="scr-input"
                className="input input-lg"
                type="number"
                min="0.01"
                step="0.01"
                value={scrValue}
                onChange={(e) => setScrValue(e.target.value)}
              />
              <SegmentedControl
                options={["mg/dL", "µmol/L"]}
                value={unit}
                onChange={handleUnitChange}
              />
            </div>
            <div className="conversion">
              {Number(scrValue) > 0
                ? unit === "mg/dL"
                  ? `= ${(scrMgDl * SCR_FACTOR).toFixed(1)} µmol/L`
                  : `= ${scrMgDl.toFixed(3)} mg/dL`
                : " "}
            </div>
            {scrWarning && <div className="unit-warning">⚠ {scrWarning}</div>}
          </div>
        </div>

        <div className="note note-bottom">
          <strong>Lưu ý:</strong>
          <ul>
            <li>
              Cockcroft-Gault cho ra mL/phút, còn CKD-EPI 2021 cho ra mL/phút trên 1,73 m² diện tích
              da, nên hai kết quả không hoàn toàn tương đương.
            </li>
            <li>
              Chẩn đoán bệnh thận mạn cần bất thường kéo dài trên 3 tháng; không dựa vào một lần xét
              nghiệm.
            </li>
          </ul>
        </div>
      </section>

      {/* Kết quả */}
      <section className="panel">
        <div className="panel-title">Kết quả</div>

        {!canCalculate ? (
          <div className="warning">
            Vui lòng nhập dữ liệu hợp lệ. CKD-EPI 2021 dùng cho người từ 18 tuổi trở lên.
          </div>
        ) : (
          <div className="result-row">
            <div className="result-card">
              <div className="result-title">Cockcroft-Gault</div>
              <div className="result-value">{cg.toFixed(2)}</div>
              <div className="result-unit">mL/phút</div>
              <div className="result-note">Độ thanh thải creatinin</div>
            </div>

            <div className="result-card">
              <div className="result-title">CKD-EPI 2021</div>
              <div className="result-value">{epi.toFixed(EGFR_DECIMALS)}</div>
              <div className="result-unit">mL/phút/1,73 m²</div>
              <div className="result-note">Mức lọc cầu thận ước tính</div>
            </div>
          </div>
        )}

        <div className="grade-box">
          <div className="grade-head">
            Phân độ mức lọc cầu thận{" "}
            <span className="grade-source">KDIGO 2012 · theo CKD-EPI 2021 · mL/phút/1,73 m²</span>
          </div>
          <table className="grade-table">
            <tbody>
              {GFR_CATEGORIES.map((c) => {
                const current = canCalculate && gfrCategory(epi).code === c.code;
                return (
                  <tr key={c.code} className={current ? `current ${c.tone}` : ""}>
                    <td>
                      <span className={`grade-chip ${c.tone}`}>{c.code}</span>
                    </td>
                    <td>{c.range}</td>
                    <td>
                      {c.label}
                      {current && <strong className="grade-here">← ca này</strong>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <SaveButton onSave={saveCase} disabled={!canCalculate} />
      </section>

      <HistoryPanel
        history={cases.history}
        onLoad={loadCase}
        onRemove={cases.remove}
        onClear={cases.clear}
        renderMeta={(e) => (
          <>
            <div>
              {e.sex} · {e.age} tuổi · {e.weightKg} kg
            </div>
            <div>
              Creatinin huyết thanh: {e.scrValue} {e.unit}
            </div>
          </>
        )}
        renderValues={(e) => (
          <>
            <span>
              Cockcroft-Gault: <strong>{e.cg.toFixed(2)}</strong> mL/phút
            </span>
            <span>
              CKD-EPI 2021: <strong>{e.epi.toFixed(2)}</strong> mL/phút/1,73 m²
            </span>
            <span>
              Phân độ: <strong>{gfrCategory(e.epi).code}</strong> – {gfrCategory(e.epi).label}
            </span>
          </>
        )}
      />
    </div>
  );
}

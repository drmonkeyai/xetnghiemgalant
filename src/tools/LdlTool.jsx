import { useState } from "react";
import { HistoryPanel, NumberField, SaveButton, SegmentedControl } from "../components/ui.jsx";
import { useCaseHistory } from "../lib/useCaseHistory.js";
import { convertInputText } from "../lib/units.js";

/*
 * Nguồn công thức:
 * - Friedewald WT, Levy RI, Fredrickson DS. Clin Chem 1972;18(6):499-502.
 *   LDL-C = TC − HDL-C − TG/5 (mg/dL). Không dùng khi TG ≥ 400 mg/dL.
 * - Sampson M và cs. JAMA Cardiol 2020;5(5):540-548. doi:10.1001/jamacardio.2020.0013
 *   LDL-C = TC/0,948 − HDL-C/0,971 − (TG/8,56 + TG×Non-HDL-C/2140 − TG²/16100) − 9,44 (mg/dL).
 *   Áp dụng cho TG ≤ 800 mg/dL.
 *   TRẠNG THÁI: phạm vi TG đã đối chiếu với tóm tắt bài báo; các hệ số CHƯA đối chiếu với toàn văn.
 * Quy đổi đơn vị: cholesterol 1 mmol/L = 38,67 mg/dL; triglycerid 1 mmol/L = 88,57 mg/dL.
 */

const CHOL_FACTOR = 38.67;
const TG_FACTOR = 88.57;
const FRIEDEWALD_TG_LIMIT = 400; // mg/dL
const SAMPSON_TG_LIMIT = 800; // mg/dL

function toMgDl(value, unit, factor) {
  return unit === "mg/dL" ? value : value * factor;
}

function fromMgDl(valueMgDl, unit) {
  return unit === "mg/dL" ? valueMgDl : valueMgDl / CHOL_FACTOR;
}

function friedewald(tc, hdl, tg) {
  return tc - hdl - tg / 5;
}

function sampson(tc, hdl, tg) {
  const nonHdl = tc - hdl;
  return tc / 0.948 - hdl / 0.971 - (tg / 8.56 + (tg * nonHdl) / 2140 - (tg * tg) / 16100) - 9.44;
}

function formatChol(valueMgDl, unit) {
  const v = fromMgDl(valueMgDl, unit);
  return unit === "mg/dL" ? v.toFixed(0) : v.toFixed(2);
}

function otherUnitText(valueMgDl, unit) {
  return unit === "mg/dL"
    ? `= ${(valueMgDl / CHOL_FACTOR).toFixed(2)} mmol/L`
    : `= ${valueMgDl.toFixed(0)} mg/dL`;
}

export default function LdlTool() {
  const [tcValue, setTcValue] = useState("5.2");
  const [hdlValue, setHdlValue] = useState("1.3");
  const [tgValue, setTgValue] = useState("1.7");
  const [unit, setUnit] = useState("mmol/L");
  const cases = useCaseHistory("galant-ldl-history");

  // Bấm đổi đơn vị thì các số đã nhập được quy đổi theo.
  function handleUnitChange(nextUnit) {
    if (nextUnit === unit) return;
    const toMg = nextUnit === "mg/dL";
    const chol = (v) =>
      toMg ? convertInputText(v, CHOL_FACTOR, 1) : convertInputText(v, 1 / CHOL_FACTOR, 2);
    const trig = (v) =>
      toMg ? convertInputText(v, TG_FACTOR, 1) : convertInputText(v, 1 / TG_FACTOR, 2);
    setTcValue(chol);
    setHdlValue(chol);
    setTgValue(trig);
    setUnit(nextUnit);
  }

  const tcNum = Number(tcValue);
  const hdlNum = Number(hdlValue);
  const tgNum = Number(tgValue);

  const tc = toMgDl(tcNum, unit, CHOL_FACTOR);
  const hdl = toMgDl(hdlNum, unit, CHOL_FACTOR);
  const tg = toMgDl(tgNum, unit, TG_FACTOR);

  let inputError = null;
  if (!(tcNum > 0) || !(hdlNum > 0) || !(tgNum > 0)) {
    inputError = "Vui lòng nhập đủ Cholesterol toàn phần, HDL-C và Triglycerid (lớn hơn 0).";
  } else if (hdl >= tc) {
    inputError = "HDL-C phải nhỏ hơn Cholesterol toàn phần.";
  }

  const canCalculate = inputError === null;
  const nonHdl = canCalculate ? tc - hdl : null;

  const fwApplicable = canCalculate && tg < FRIEDEWALD_TG_LIMIT;
  const fw = fwApplicable ? friedewald(tc, hdl, tg) : null;
  const fwValid = fw !== null && fw > 0;

  const spApplicable = canCalculate && tg <= SAMPSON_TG_LIMIT;
  const sp = spApplicable ? sampson(tc, hdl, tg) : null;
  const spValid = sp !== null && sp > 0;

  const tgLimitFw = unit === "mg/dL" ? "400 mg/dL" : "4,52 mmol/L";
  const tgLimitSp = unit === "mg/dL" ? "800 mg/dL" : "9,03 mmol/L";

  function saveCase() {
    if (!canCalculate) return;
    cases.add({
      tcValue: tcNum,
      hdlValue: hdlNum,
      tgValue: tgNum,
      unit,
      sampson: spValid ? sp : null,
      friedewald: fwValid ? fw : null,
      nonHdl,
    });
  }

  function loadCase(entry) {
    setTcValue(String(entry.tcValue));
    setHdlValue(String(entry.hdlValue));
    setTgValue(String(entry.tgValue));
    setUnit(entry.unit);
  }

  function resultBlock(title, valueMgDl, valid, applicable, notApplicableText, note) {
    return (
      <div className={applicable && valid ? "result-card" : "result-card muted"}>
        <div className="result-title">{title}</div>
        {applicable && valid ? (
          <>
            <div className="result-value">
              {formatChol(valueMgDl, unit)} <span className="result-unit">{unit}</span>
            </div>
            <div className="result-note">
              {otherUnitText(valueMgDl, unit)} · {note}
            </div>
          </>
        ) : (
          <div className="result-na">
            {applicable ? "Kết quả tính ra không hợp lệ (≤ 0)." : notApplicableText}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="layout">
      {/* Thông tin xét nghiệm */}
      <section className="panel">
        <div className="panel-title">Bộ mỡ máu</div>

        <div className="form-grid">
          <div className="field span-2">
            <span className="label">Đơn vị</span>
            <SegmentedControl options={["mmol/L", "mg/dL"]} value={unit} onChange={handleUnitChange} />
          </div>

          <NumberField
            id="tc-input"
            className="span-2"
            label={`Cholesterol toàn phần (${unit})`}
            value={tcValue}
            onChange={setTcValue}
          />
          <NumberField
            id="hdl-input"
            className="span-2"
            label={`HDL-C (${unit})`}
            value={hdlValue}
            onChange={setHdlValue}
          />
          <NumberField
            id="tg-input"
            className="span-2"
            label={`Triglycerid (${unit})`}
            value={tgValue}
            onChange={setTgValue}
          />
        </div>

        <div className="info-box">
          <div>
            <strong>Quy đổi (mg/dL):</strong> Cholesterol toàn phần{" "}
            {canCalculate ? tc.toFixed(0) : "—"} · HDL-C {canCalculate ? hdl.toFixed(0) : "—"} ·
            Triglycerid {canCalculate ? tg.toFixed(0) : "—"}
          </div>
        </div>
      </section>

      {/* Kết quả */}
      <section className="panel">
        <div className="panel-title">Kết quả</div>

        {!canCalculate ? (
          <div className="warning">{inputError}</div>
        ) : (
          <>
            {resultBlock(
              "LDL-C · Sampson (NIH 2020)",
              sp,
              spValid,
              spApplicable,
              `Không áp dụng khi Triglycerid > ${tgLimitSp}.`,
              `dùng được tới Triglycerid ${tgLimitSp}`
            )}
            {resultBlock(
              "LDL-C · Friedewald",
              fw,
              fwValid,
              fwApplicable,
              `Không áp dụng khi Triglycerid ≥ ${tgLimitFw}.`,
              `dùng khi Triglycerid < ${tgLimitFw}`
            )}
            <div className="result-card">
              <div className="result-title">Non-HDL-C</div>
              <div className="result-value">
                {formatChol(nonHdl, unit)} <span className="result-unit">{unit}</span>
              </div>
              <div className="result-note">
                {otherUnitText(nonHdl, unit)} · Cholesterol toàn phần − HDL-C
              </div>
            </div>
          </>
        )}

        <SaveButton onSave={saveCase} disabled={!canCalculate} />

        <div className="note">
          <strong>Lưu ý:</strong> LDL-C ở đây là giá trị ước tính từ bộ mỡ máu, không phải đo trực
          tiếp. Friedewald (1972) kém chính xác khi Triglycerid cao; Sampson (2020) được xây dựng cho
          Triglycerid tới {tgLimitSp}.
        </div>
      </section>

      <HistoryPanel
        history={cases.history}
        onLoad={loadCase}
        onRemove={cases.remove}
        onClear={cases.clear}
        renderMeta={(e) => (
          <>
            <div>
              Cholesterol toàn phần: {e.tcValue} {e.unit}
            </div>
            <div>
              HDL-C: {e.hdlValue} {e.unit}
            </div>
            <div>
              Triglycerid: {e.tgValue} {e.unit}
            </div>
          </>
        )}
        renderValues={(e) => (
          <>
            <span>
              LDL-C (Sampson):{" "}
              {e.sampson === null ? (
                "không áp dụng"
              ) : (
                <>
                  <strong>{formatChol(e.sampson, e.unit)}</strong> {e.unit}
                </>
              )}
            </span>
            <span>
              LDL-C (Friedewald):{" "}
              {e.friedewald === null ? (
                "không áp dụng"
              ) : (
                <>
                  <strong>{formatChol(e.friedewald, e.unit)}</strong> {e.unit}
                </>
              )}
            </span>
            <span>
              Non-HDL-C: <strong>{formatChol(e.nonHdl, e.unit)}</strong> {e.unit}
            </span>
          </>
        )}
      />
    </div>
  );
}

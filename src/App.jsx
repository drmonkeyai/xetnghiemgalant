import { useMemo, useState } from "react";

function convertScrToMgDl(value, unit) {
  if (unit === "mg/dL") return value;
  return value / 88.4;
}

function cockcroftGault(age, weightKg, sex, scrMgDl) {
  let result = ((140 - age) * weightKg) / (72 * scrMgDl);
  if (sex === "Nữ") result *= 0.85;
  return result;
}

function ckdEpi2021(age, sex, scrMgDl) {
  const isFemale = sex === "Nữ";
  const kappa = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const sexFactor = isFemale ? 1.012 : 1;

  const ratio = scrMgDl / kappa;

  return (
    142 *
    Math.pow(Math.min(ratio, 1), alpha) *
    Math.pow(Math.max(ratio, 1), -1.2) *
    Math.pow(0.9938, age) *
    sexFactor
  );
}

function App() {
  const currentYear = new Date().getFullYear();

  const [birthYear, setBirthYear] = useState(1980);
  const [weightKg, setWeightKg] = useState(60);
  const [sex, setSex] = useState("Nam");
  const [scrValue, setScrValue] = useState(1);
  const [unit, setUnit] = useState("mg/dL");

  const age = useMemo(() => currentYear - Number(birthYear), [birthYear, currentYear]);
  const scrMgDl = useMemo(
    () => convertScrToMgDl(Number(scrValue), unit),
    [scrValue, unit]
  );

  const canCalculate =
    age >= 18 &&
    Number(weightKg) > 0 &&
    Number(scrValue) > 0 &&
    Number(birthYear) >= 1900 &&
    Number(birthYear) <= currentYear;

  const cg = canCalculate
    ? cockcroftGault(Number(age), Number(weightKg), sex, Number(scrMgDl))
    : null;

  const epi = canCalculate
    ? ckdEpi2021(Number(age), sex, Number(scrMgDl))
    : null;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Tính Creatinin Clearance và CKD-EPI 2021</h1>
        <p style={styles.subtitle}>
          Xin mời nhân viên xét nghiệm Galant cute nhập năm sinh, cân nặng, giới tính và creatinin huyết thanh.
        </p>

        <div style={styles.grid}>
          <div style={styles.field}>
            <label style={styles.label}>Năm sinh</label>
            <input
              style={styles.input}
              type="number"
              min="1900"
              max={currentYear}
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Cân nặng (kg)</label>
            <input
              style={styles.input}
              type="number"
              min="1"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Giới tính</label>
            <select
              style={styles.input}
              value={sex}
              onChange={(e) => setSex(e.target.value)}
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Creatinin huyết thanh</label>
            <input
              style={styles.input}
              type="number"
              min="0.01"
              step="0.01"
              value={scrValue}
              onChange={(e) => setScrValue(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <label style={styles.label}>Đơn vị creatinin</label>
          <div style={styles.radioWrap}>
            <label style={styles.radioLabel}>
              <input
                type="radio"
                name="unit"
                value="mg/dL"
                checked={unit === "mg/dL"}
                onChange={(e) => setUnit(e.target.value)}
              />
              mg/dL
            </label>
            <label style={styles.radioLabel}>
              <input
                type="radio"
                name="unit"
                value="µmol/L"
                checked={unit === "µmol/L"}
                onChange={(e) => setUnit(e.target.value)}
              />
              µmol/L
            </label>
          </div>
        </div>

        <div style={styles.infoBox}>
          <div><strong>Tuổi dùng để tính:</strong> {age}</div>
          <div><strong>Creatinin quy đổi:</strong> {Number(scrMgDl || 0).toFixed(3)} mg/dL</div>
        </div>

        {!canCalculate ? (
          <div style={styles.warning}>
            Vui lòng nhập dữ liệu hợp lệ. CKD-EPI 2021 dùng cho người từ 18 tuổi trở lên.
          </div>
        ) : (
          <div style={styles.resultGrid}>
            <div style={styles.resultCard}>
              <div style={styles.resultTitle}>Cockcroft-Gault</div>
              <div style={styles.resultValue}>{cg.toFixed(2)} mL/phút</div>
              <div style={styles.resultNote}>
                Độ thanh thải creatinin
              </div>
            </div>

            <div style={styles.resultCard}>
              <div style={styles.resultTitle}>CKD-EPI 2021</div>
              <div style={styles.resultValue}>{epi.toFixed(2)} mL/phút/1,73 m²</div>
              <div style={styles.resultNote}>
                Mức lọc cầu thận ước tính
              </div>
            </div>
          </div>
        )}

        <div style={styles.note}>
          <strong>Lưu ý:</strong> Hai kết quả không hoàn toàn tương đương vì Cockcroft-Gault cho
          ra mL/phút, còn CKD-EPI 2021 cho ra mL/phút trên 1,73 mét vuông diện tích da.
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f7fb",
    padding: "24px",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    maxWidth: "860px",
    margin: "0 auto",
    background: "#ffffff",
    borderRadius: "18px",
    padding: "24px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
  },
  title: {
    margin: 0,
    fontSize: "28px",
    color: "#1f2937",
  },
  subtitle: {
    marginTop: "8px",
    color: "#4b5563",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    marginTop: "20px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    marginBottom: "8px",
    fontWeight: 600,
    color: "#111827",
  },
  input: {
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #d1d5db",
    fontSize: "16px",
  },
  radioWrap: {
    display: "flex",
    gap: "16px",
    marginTop: "8px",
  },
  radioLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  infoBox: {
    marginTop: "20px",
    padding: "14px",
    borderRadius: "12px",
    background: "#eef6ff",
    color: "#1e3a8a",
    display: "grid",
    gap: "8px",
  },
  warning: {
    marginTop: "20px",
    padding: "14px",
    borderRadius: "12px",
    background: "#fff7ed",
    color: "#9a3412",
    fontWeight: 600,
  },
  resultGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "16px",
    marginTop: "20px",
  },
  resultCard: {
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    padding: "18px",
  },
  resultTitle: {
    fontSize: "16px",
    color: "#374151",
    marginBottom: "8px",
    fontWeight: 700,
  },
  resultValue: {
    fontSize: "28px",
    fontWeight: 800,
    color: "#111827",
  },
  resultNote: {
    marginTop: "8px",
    color: "#6b7280",
  },
  note: {
    marginTop: "20px",
    padding: "14px",
    borderRadius: "12px",
    background: "#f3f4f6",
    color: "#374151",
    lineHeight: 1.6,
  },
};

export default App;
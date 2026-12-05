import { useState } from "react";
import { HISTORY_LIMIT, formatTime } from "../lib/useCaseHistory.js";

export function SegmentedControl({ options, value, onChange }) {
  return (
    <div className="segment">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={value === option ? "segment-btn active" : "segment-btn"}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function NumberField({ id, label, value, onChange, step = "any", min = "0", className = "" }) {
  return (
    <div className={`field ${className}`}>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="input"
        type="number"
        min={min}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function SaveButton({ onSave, disabled }) {
  const [justSaved, setJustSaved] = useState(false);

  function handleClick() {
    onSave();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1500);
  }

  return (
    <button type="button" className="save-btn" onClick={handleClick} disabled={disabled}>
      {justSaved ? "✓ Đã lưu ca" : "Lưu ca"}
    </button>
  );
}

/**
 * Cột "10 ca gần nhất".
 * renderMeta / renderValues: cách hiển thị một ca cho từng công cụ.
 */
export function HistoryPanel({ history, onLoad, onRemove, onClear, renderMeta, renderValues }) {
  function handleClear() {
    if (window.confirm("Xóa toàn bộ các ca đã lưu của công cụ này trên máy này?")) onClear();
  }

  return (
    <section className="panel history-panel">
      <div className="panel-head">
        <div className="panel-title">{HISTORY_LIMIT} ca gần nhất</div>
        {history.length > 0 && (
          <button type="button" className="link-btn" onClick={handleClear}>
            Xóa tất cả
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="empty">
          Chưa có ca nào. Bấm <strong>Lưu ca</strong> sau khi tính để lưu lại tại đây.
        </div>
      ) : (
        <ol className="history-list">
          {history.map((entry) => (
            <li key={entry.id} className="history-item">
              <button
                type="button"
                className="history-main"
                onClick={() => onLoad(entry)}
                title="Bấm để mở lại ca này"
              >
                <div className="history-meta">{renderMeta(entry)}</div>
                <div className="history-values">{renderValues(entry)}</div>
                <div className="history-time">{formatTime(entry.time)}</div>
              </button>
              <button
                type="button"
                className="delete-btn"
                onClick={() => onRemove(entry.id)}
                aria-label="Xóa ca này"
                title="Xóa ca này"
              >
                ×
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

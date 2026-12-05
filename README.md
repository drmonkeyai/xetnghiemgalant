# Phòng xét nghiệm Galant

Công cụ tính nhanh cho Phòng xét nghiệm Galant:

- **Creatinin Clearance (Cockcroft-Gault)** và **CKD-EPI 2021**, kèm phân độ mức lọc cầu thận G1–G5 (KDIGO 2012).
- **LDL-C** theo Sampson (NIH 2020) và Friedewald, kèm Non-HDL-C.

Trang chạy tại:

- https://xetnghiemgalant.pages.dev (Cloudflare Pages, tự cập nhật khi đẩy lên `main`)
- https://drmonkeyai.github.io/xetnghiemgalant/ (GitHub Pages)

"10 ca gần nhất" chỉ lưu trong trình duyệt của máy đang dùng, không gửi đi đâu.

## Chạy trên máy

```bash
npm install
npm run dev      # mở http://localhost:5173
npm run lint
npm run build    # kết quả trong dist/
```

## Nguồn công thức

- Cockcroft DW, Gault MH. Nephron 1976;16(1):31-41.
- Inker LA và cs. (CKD-EPI 2021). N Engl J Med 2021;385:1737-1749.
- KDIGO 2012 Clinical Practice Guideline for CKD. Kidney Int Suppl 2013;3:1-150.
- Friedewald WT và cs. Clin Chem 1972;18(6):499-502.
- Sampson M và cs. JAMA Cardiol 2020;5(5):540-548. doi:10.1001/jamacardio.2020.0013
  (hệ số đối chiếu qua 3 bài báo in lại nguyên văn; chưa đọc được toàn văn bài gốc)

Chi tiết nguồn và trạng thái đối chiếu từng công thức: [src/lib/formulas.js](src/lib/formulas.js).
Kiểm công thức: `npm test`.

# VNSTOCK — Phân Tích Kỹ Thuật & Dòng Tiền Chứng Khoán Việt Nam

Ứng dụng web Next.js (App Router + TypeScript + Tailwind CSS + TradingView Lightweight Charts) mô phỏng và nâng cấp bảng điều khiển phân tích kỹ thuật chứng khoán Việt Nam theo phong cách dark cyberpunk / circuit-board cockpit.

## Tính năng chính

- **Canvas bảng mạch 3 cột có Zoom / Pan / Fit Screen:**
  - **Cột trái:** Độ rộng thị trường (`Universe` / `Toàn thị trường 1.600 mã`), Top 10 dẫn dắt (`VOL`, `GTGD`, `Tăng`, `Giảm`), và Watchlist (`CP THEO DÕI` lưu trực tiếp trên `localStorage`).
  - **Cột giữa:** Bản đồ nhiệt **15 nhóm ngành** chuẩn màu 5 trạng thái CKVN (Trần tím, Tăng xanh, Tham chiếu vàng, Giảm đỏ, Sàn xanh lơ), bộ lọc `STAGE 2` (Minervini) và `CHỈ MÃ TĂNG` / `100% ĐẦY ĐỦ`.
  - **Cột phải:** `SIGNALS & FLOW RATING RACK` (tùy chọn `5 / 10 / 20 / 30` mã) gắn nhãn `MONEY` / `MOMENT`.
- **Cửa sổ nổi kéo-thả (Draggable Floating Cockpits):**
  - `CÁ MẬP WHALE (> 3 TỶ)`: Lọc `ALL / MUA / BÁN / 500K`, thanh tỷ lệ Mua/Bán, dòng tiền ròng, xuất CSV.
  - `VN30F1M FLOW`: Giá khớp phái sinh, độ lệch Basis so với VN30, tỷ lệ Long/Short, biểu đồ nhịp sóng 1m, nút `SOI CHART`.
- **Modal Biểu đồ nến (`Lightweight Charts`):**
  - Biểu đồ nến + Volume đa khung (`1m`, `5m`, `15m`, `1H`, `1D`), crosshair OHLCV, chỉ số VSA / RVOL / Stage 2 / SEPA Score và **Radar Dòng Tiền & Order Flow** (Cá Mập, Tổ Chức, Nhỏ Lẻ, Khối Ngoại).
- **Modal `VĨ MÔ`:** Bảng tổng hợp vĩ mô & tin tức doanh nghiệp theo 15 nhóm ngành (click mã mở nhanh biểu đồ).
- **API Proxy thông minh + Auto Fallback:**
  - `/api/market` & `/api/candles` tự động kết nối dữ liệu VPS public feed và tự chuyển sang **Mock Live Simulator** mượt mà khi ngoài giờ giao dịch hoặc offline.

## Chạy dự án

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

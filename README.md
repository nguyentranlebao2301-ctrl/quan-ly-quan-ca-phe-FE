# Aura Cafe — Frontend (React + Vite + Tailwind CSS)

Giao diện khách hàng, POS sơ đồ bàn, màn hình bếp realtime, định vị GPS shipper và trang quản trị Admin cho **Aura Cafe** (viết 100% bằng JavaScript).

## Công nghệ sử dụng
- **React 19 + Vite** (JavaScript)
- **Tailwind CSS** & **Lucide Icons**
- **React Router**
- **Socket.IO Client** (Realtime Bếp & GPS)
- **Recharts** (Biểu đồ doanh thu & Top món bán chạy)
- **Leaflet + OpenStreetMap** (Bản đồ định vị giao hàng realtime)

## Hướng dẫn chạy local

1. Cài đặt thư viện:
   ```bash
   npm install
   ```
2. Sao chép `.env.example` thành `.env` (mặc định kết nối Backend ở `http://localhost:3000`).
3. Chạy ứng dụng:
   ```bash
   npm run dev
   ```
   Truy cập `http://localhost:5173`.

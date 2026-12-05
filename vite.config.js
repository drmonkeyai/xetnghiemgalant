import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'

// https://vite.dev/config/
// Mặc định build cho trang chạy ở địa chỉ gốc (Cloudflare Pages, máy cá nhân).
// GitHub Pages chạy ở https://<user>.github.io/xetnghiemgalant/ nên workflow
// đặt BASE_PATH=/xetnghiemgalant/ khi build.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
})

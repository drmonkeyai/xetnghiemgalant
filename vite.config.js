import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// GitHub Pages phục vụ trang tại https://<user>.github.io/xetnghiemgalant/,
// nên bản build cần base là /xetnghiemgalant/. Khi chạy dev vẫn dùng "/".
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/xetnghiemgalant/' : '/',
  plugins: [react()],
}))

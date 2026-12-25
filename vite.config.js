import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rawApiUrl = env.VITE_API_URL || 'http://localhost:8080/api/v1';
  let proxyTarget = 'http://localhost:8080';
  try {
    const parsed = new URL(rawApiUrl);
    proxyTarget = parsed.origin;
  } catch {
    proxyTarget = 'http://localhost:8080';
  }

  return {
    plugins: [
      vue(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
    server: {
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
    build: {
      target: 'esnext',
      minify: 'esbuild',
      sourcemap: false, // Security Hardening: Never expose original Vue source files in production builds
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              const normalized = id.replace(/\\/g, '/');
              if (normalized.includes('/pdfmake/')) return 'vendor-pdfmake';
              if (normalized.includes('/docx-preview/') || normalized.includes('/docxtemplater/') || normalized.includes('/pizzip/')) return 'vendor-docx';
              if (normalized.includes('/chart.js/')) return 'vendor-charts';
              if (normalized.includes('/sweetalert2/')) return 'vendor-sweetalert2';
              if (normalized.includes('/flatpickr/')) return 'vendor-flatpickr';
              if (normalized.includes('/v-onboarding/') || normalized.includes('/@popperjs/')) return 'vendor-tour';
              if (normalized.includes('/axios/') || normalized.includes('/@vuelidate/') || normalized.includes('/vue3-toastify/') || normalized.includes('/dompurify/')) return 'vendor-utils';
              if (/\/node_modules\/(vue|@vue|pinia|pinia-plugin-persistedstate|vue-router)\//.test(normalized)) return 'vendor-core';
              return 'vendor';
            }
          }
        }
      }
    }
  };
});

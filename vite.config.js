import react from '@vitejs/plugin-react';
import tailwind from 'tailwindcss';
import autoprefixer from 'autoprefixer';

export default {
  root: 'frontend',
  plugins: [react()],
  build: { outDir: '../dist', emptyOutDir: true },
  css: {
    postcss: {
      plugins: [
        tailwind({
          content: ['frontend/index.html', 'frontend/src/**/*.{ts,tsx}'],
          theme: {
            extend: {
              fontFamily: {
                sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
              },
              colors: {
                brand: {
                  50: '#eef2ff',
                  100: '#e0e7ff',
                  200: '#c7d2fe',
                  500: '#4f46e5',
                  600: '#3730a3',
                  700: '#2e2787',
                  900: '#1e1b4b',
                },
                ink: {
                  DEFAULT: '#0f172a',
                  muted: '#475569',
                  subtle: '#64748b',
                },
                surface: {
                  DEFAULT: '#ffffff',
                  canvas: '#f4f7fb',
                  elevated: '#f8fafc',
                  border: '#e2e8f0',
                },
              },
            },
          },
        }),
        autoprefixer(),
      ],
    },
  },
  server: { proxy: { '/api': 'http://localhost:8787' } },
};

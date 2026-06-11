/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aerospace: {
          bg: '#0a0e17',          // deep charcoal / dark navy
          panel: '#111622',       // elevated dark surface
          panelHeader: '#171e2e', // slightly lighter header
          border: '#1f293d',      // thin crisp border
          borderLight: '#374151',
          text: '#f1f5f9',        // soft white
          muted: '#94a3b8',       // light gray
          accent: '#00d2ff',      // muted aerospace cyan/blue
          accentDim: '#0284c7',   // deeper cyan
          warning: '#f59e0b',     // amber
          critical: '#ef4444',    // red
          success: '#10b981',     // green
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['IBM Plex Mono', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
      }
    },
  },
  plugins: [],
}

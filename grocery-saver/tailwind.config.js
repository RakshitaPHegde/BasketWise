/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace']
      },
      colors: {
        // Ledger / grocery-receipt inspired palette
        ink: '#1B2B22',        // near-black green-tinted ink for text
        paper: '#FBF8F1',      // receipt paper
        paperdim: '#F1ECDF',   // slightly darker paper for panels
        forest: '#22543D',     // deep produce-green (primary)
        forestlight: '#3E7A5B',
        marigold: '#E2A233',   // stamped price-tag amber (accent)
        tomato: '#C4432B',     // alert / rising price red
        basil: '#4E7A3B',      // savings-green for positive deltas
        ledger: '#D8D0BB'      // dashed rule color
      },
      backgroundImage: {
        'receipt-edge': "repeating-linear-gradient(90deg, transparent, transparent 6px, #D8D0BB 6px, #D8D0BB 12px)"
      },
      boxShadow: {
        stamp: '0 1px 0 rgba(27,43,34,0.06), 0 8px 20px -12px rgba(27,43,34,0.25)'
      }
    },
  },
  plugins: [],
}

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#F9F1E4',
        khadi: '#F4E8D4',
        sand: '#EEDEC5',
        terracotta: {
          DEFAULT: '#9E2A14',
          light: '#B9381F',
          dark: '#6E1809',
        },
        sindoor: '#8C1D13',
        maroon: '#5B120C',
        indigoCraft: {
          DEFAULT: '#143E5C',
          light: '#22577E',
        },
        turmeric: '#8F4700',
        mehendi: '#1E5132',
        earth: '#36120B',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

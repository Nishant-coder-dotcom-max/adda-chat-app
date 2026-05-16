module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'adda-red': '#C41E3A',
        'adda-maroon': '#4a0000',
        'adda-cream': '#FFF8F0',
        'adda-terracotta': '#CC5500',
        'adda-dark': '#1a1a1a',
      },
      backgroundImage: {
        'adda-gradient': 'linear-gradient(135deg, #FFF8F0 0%, #ffe6cc 100%)',
        'adda-gradient-dark': 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
      },
      fontFamily: {
        'sans': ['Segoe UI', 'Tahoma', 'Geneva', 'Verdana', 'sans-serif'],
      },
    },
  },
  darkMode: 'class',
  plugins: [],
};

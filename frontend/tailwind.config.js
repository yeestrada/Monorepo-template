import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

const designTokenColors = {
  primary: {
    100: '#f3eef2',
    200: '#cdbac7',
    300: '#b398ac',
    400: '#9a7590',
    500: '#815374',
    600: '#67425d',
    700: '#4d3246',
    800: '#34212e',
  },
  secondary: {
    100: '#dbe7e8',
    200: '#b8cfd2',
    300: '#94b6bb',
    400: '#719ea5',
    500: '#4d868e',
    600: '#3e6b72',
    700: '#2e5055',
    800: '#1f3639',
  },
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Figtree', ...defaultTheme.fontFamily.sans],
      },
      colors: designTokenColors,
    },
  },
  plugins: [forms],
};

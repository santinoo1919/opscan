const colors = require('tailwindcss/colors');
const defaultTheme = require('tailwindcss/defaultTheme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: colors.zinc[900],
          subtle: colors.zinc[800],
          overlay: colors.zinc[700],
          strong: colors.zinc[950],
        },
        content: {
          DEFAULT: colors.zinc[50],
          muted: colors.zinc[300],
          subtle: colors.zinc[400],
          inverse: colors.zinc[950],
        },
        border: {
          DEFAULT: colors.zinc[700],
          subtle: colors.zinc[800],
          strong: colors.zinc[600],
        },
        accent: {
          DEFAULT: colors.amber[400],
          emphasis: colors.amber[500],
          subtle: colors.amber[200],
        },
      },
      fontSize: {
        body: ['1rem', { lineHeight: '1.5rem' }],
        heading: ['1.25rem', { lineHeight: '1.75rem' }],
      },
      fontWeight: {
        heading: defaultTheme.fontWeight.semibold,
      },
    },
  },
  plugins: [],
}


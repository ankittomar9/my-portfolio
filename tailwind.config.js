const { text } = require('stream/consumers');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
    colors: {
      bgColor: '#0A192F',
      primaryColor: '#64FFDA',
      textColor: '#CCD6F6',
  },
  plugins: [],
}
}

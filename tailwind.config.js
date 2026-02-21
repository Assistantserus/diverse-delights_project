/** @type {import('tailwindcss').Config} */
export const content = [
  "./pages/**/*.{js,ts,jsx,tsx,mdx}",
  "./components/**/*.{js,ts,jsx,tsx,mdx}",
  "./app/**/*.{js,ts,jsx,tsx,mdx}",
];
export const theme = {
  extend: {
    colors: {
      background: "var(--background)",
      foreground: "var(--foreground)",

      primary: '#335c67',
      secondary: '#fff3b0',
      accent: '#e09f3e',
      danger: '#9e2a2b',
      dark: '#540b0e',
    },
  },
};
export const plugins = [];
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080A0F",
        panel: "#12151E",
        line: "#1E2330",
        muted: "#9CA3AF",
        text: "#F9FAFB",
        accent: "#4285F4",
        amber: "#FBBC05",
        "tech-blue": "#4285F4",
        "tech-red": "#EA4335",
        "tech-yellow": "#FBBC05",
        "tech-green": "#34A853",
        "cyber-black": "#080A0F",
        "cyber-dark": "#12151E",
        "cyber-gray": "#1E2330",
        "cyber-muted": "#6B7280",
        "cyber-light": "#9CA3AF",
        "cyber-white": "#F9FAFB",
        "cyber-neon": "#34A853",
        "cyber-cyan": "#4285F4",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      typography: {
        invert: {
          css: {
            "--tw-prose-body": "#F9FAFB",
            "--tw-prose-headings": "#F9FAFB",
            "--tw-prose-links": "#4285F4",
            "--tw-prose-bold": "#F9FAFB",
            "--tw-prose-code": "#FBBC05",
            "--tw-prose-quotes": "#F9FAFB",
            "--tw-prose-hr": "#1E2330",
            "--tw-prose-th-borders": "#1E2330",
            "--tw-prose-td-borders": "#1E2330",
            "--tw-prose-bullets": "#9CA3AF",
            "--tw-prose-counters": "#9CA3AF",
            "--tw-prose-captions": "#9CA3AF",
            "--tw-prose-pre-bg": "#080A0F",
          },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

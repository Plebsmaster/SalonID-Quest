/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
    './postcss-remove-mask-placeholder.cjs': {},
  },
}

export default config

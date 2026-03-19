/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {
      transformAssetUrls: false,
    },
  },
}

export default config

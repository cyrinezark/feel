// Extends app.json. EXPO_BASE_URL is set only by the GitHub Pages build, where the site
// lives under /feel/ (https://cyrinezark.github.io/feel/).
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});

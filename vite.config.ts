import { defineConfig } from 'vite';

// The GitHub Pages project site lives under the repository name, as decision D20 records.
// Change this value in the same commit that changes the repository name.
const repositoryName = 'typescript-server-driven-onboarding-playwright';

export default defineConfig({
  base: `/${repositoryName}/`,
  build: {
    // Every supported browser preloads modules itself, and the shared polyfill would be one more request.
    modulePreload: { polyfill: false },
    // The design kit of decision D30 is a second page of the same site.
    rolldownOptions: {
      input: ['index.html', 'design-kit/index.html'],
    },
    // Artwork travels inside the style sheet, so no picture arrives after its text. Decision D24 records it.
    // Every other file, the font included, keeps the default rule of Vite.
    assetsInlineLimit: (file) => (file.endsWith('.svg') ? true : undefined),
  },
});

import { defineConfig } from 'vite';

// The GitHub Pages project site lives under the repository name, as decision D20 records.
// Change this value in the same commit that changes the repository name.
const repositoryName = 'typescript-server-driven-onboarding-playwright';

export default defineConfig({
  base: `/${repositoryName}/`,
});

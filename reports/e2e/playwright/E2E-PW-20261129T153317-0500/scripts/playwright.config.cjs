const { defineConfig } = require('@playwright/test');
const path = require('path');
if (!/^E2E-PW-[\w-]+$/.test(process.env.RF_RUN_ID || '')) throw new Error('RF_RUN_ID required');
const run = path.join(__dirname, 'runs', process.env.RF_RUN_ID);
const attempt = process.env.RF_ATTEMPT || 'attempt1';
module.exports = defineConfig({
  testDir: './tests', testMatch: 'randomfates.spec.cjs',
  timeout: 65000, expect: { timeout: 10000 },
  fullyParallel: false, workers: 1, retries: 0, forbidOnly: true,
  outputDir: path.join(run, 'private', attempt, 'test-results'),
  reporter: [ ['list'], ['json', {outputFile:path.join(run,'private',attempt,'results.json')}],
    ['junit', {outputFile:path.join(run,'private',attempt,'junit.xml')}],
    ['html', {outputFolder:path.join(run,'private',attempt,'html'),open:'never'}] ],
  use: { baseURL:'http://127.0.0.1:5173', channel:'chrome', headless:false,
    viewport:{width:1440,height:1000}, locale:'es-ES', actionTimeout:10000,
    navigationTimeout:20000, screenshot:'only-on-failure', trace:'retain-on-failure',
    video:'retain-on-failure' },
});

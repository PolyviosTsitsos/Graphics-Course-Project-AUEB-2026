const fs = require('node:fs/promises');
const path = require('node:path');

const browserBuild = path.resolve(__dirname, '..', 'browser', 'dist');
const packagedBuild = path.join(__dirname, 'dist');

async function copyBrowserBuild() {
  await fs.rm(packagedBuild, { recursive: true, force: true });
  await fs.cp(browserBuild, packagedBuild, { recursive: true });
}

copyBrowserBuild().catch((error) => {
  console.error('Unable to prepare the browser build for desktop packaging.', error);
  process.exitCode = 1;
});

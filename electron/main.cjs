const { app, BrowserWindow, protocol } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');

const scheme = 'aueb-game';
const appUrl = `${scheme}://game/`;
const assetTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

protocol.registerSchemesAsPrivileged([{
  scheme,
  privileges: {
    standard: true,
    secure: true,
    supportFetchAPI: true,
    corsEnabled: true,
  },
}]);

function resolveAssetPath(requestUrl) {
  let url;
  let pathname;
  try {
    url = new URL(requestUrl);
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }
  if (url.protocol !== `${scheme}:` || url.hostname !== 'game') return null;

  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const distDirectory = path.join(app.getAppPath(), 'dist');
  const filePath = path.resolve(distDirectory, relativePath);
  const relative = path.relative(distDirectory, filePath);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    return null;
  }
  return filePath;
}

function registerGameProtocol() {
  protocol.handle(scheme, async (request) => {
    const filePath = resolveAssetPath(request.url);
    if (!filePath) return new Response('Not found', { status: 404 });

    try {
      const contents = await fs.readFile(filePath);
      const contentType = assetTypes[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream';
      return new Response(contents, {
        headers: {
          'Content-Type': contentType,
          'X-Content-Type-Options': 'nosniff',
        },
      });
    } catch (error) {
      if (error.code !== 'ENOENT') console.error(`Unable to load game asset: ${filePath}`, error);
      return new Response(error.code === 'ENOENT' ? 'Not found' : 'Unable to load game asset', {
        status: error.code === 'ENOENT' ? 404 : 500,
      });
    }
  });
}

async function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 360,
    minHeight: 480,
    backgroundColor: '#07131d',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(appUrl)) event.preventDefault();
  });
  await window.loadURL(appUrl);
}

app.whenReady()
  .then(() => {
    registerGameProtocol();
    return createWindow();
  })
  .catch((error) => {
    console.error('Unable to launch Astronaut Orb Collector.', error);
    app.quit();
  });

app.on('window-all-closed', () => app.quit());

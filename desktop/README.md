# Desktop Packaging

The browser app lives in `..\browser`. Keep desktop packaging dependencies and
build output in this directory so the browser project remains independent.

## Build and run the desktop app

From this directory, install the packaging dependencies and launch the app:

```bash
npm install
npm run desktop
```

## Create the Windows portable executable

Run:

```bash
npm run package:portable
```

The generated x64 portable executable is written to
`release\Astronaut Orb Collector-portable.exe`.

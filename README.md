# Exclude Tool

A local desktop utility for matching CSV/Excel files and converting delimited text. File processing happens in the app on the user's device.

## Features

- Exclude values found in one or more secondary files from a master file.
- Keep master rows whose selected key exists in every secondary file.
- Convert a column to delimited text and back, with a custom separator and per-value prefix/suffix.
- Import CSV, XLS, and XLSX; export matching results as CSV or XLSX.

## Download for macOS and Windows

Download the tested builds from GitHub Actions:

- [Windows portable build (ZIP)](https://github.com/seyedAli4444/ExcludeTool/actions/runs/50135500621/artifacts/17154027115)
- [macOS Apple Silicon build (ZIP)](https://github.com/seyedAli4444/ExcludeTool/actions/runs/50135500621/artifacts/17155578625)

These are public GitHub Actions artifacts from successful build run [#5](https://github.com/seyedAli4444/ExcludeTool/actions/runs/50135500621). Each downloaded artifact is a ZIP archive; extract it before running the app. The macOS build targets Apple Silicon (arm64). The builds are unsigned and may show an operating-system security prompt.

## Development

Requires Node.js 20 or newer.

```sh
npm install
npm run dev
npm test
```

## Build desktop packages

```sh
npm run build
```

Electron Builder creates platform-specific desktop packages.

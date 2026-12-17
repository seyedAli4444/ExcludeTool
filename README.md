# Exclude Tool

A local desktop utility for matching CSV/Excel files and converting delimited text. File processing happens in the app on the user's device.

## Features

- Exclude values found in one or more secondary files from a master file.
- Keep master rows whose selected key exists in every secondary file.
- Convert a column to delimited text and back, with a custom separator and per-value prefix/suffix.
- Import CSV, XLS, and XLSX; export matching results as CSV or XLSX.

## Download for macOS and Windows

- [Windows x64 portable app](https://github.com/seyedAli4444/ExcludeTool/releases/download/v0.1.0/Exclude%20Tool-0.1.0-x64.exe)
- [macOS Apple Silicon ZIP](https://github.com/seyedAli4444/ExcludeTool/releases/download/v0.1.0/Exclude%20Tool-0.1.0-arm64.zip)

See all release details on the [GitHub Releases page](https://github.com/seyedAli4444/ExcludeTool/releases/latest). The macOS build targets Apple Silicon (arm64). These builds are unsigned and may show an operating-system security prompt.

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

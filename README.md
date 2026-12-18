# Exclude Tool

A local desktop utility for matching CSV/Excel files and converting delimited text. File processing happens in the app on the user's device.

## Features

- Exclude values found in one or more secondary files from a master file.
- Keep master rows whose selected key exists in every secondary file.
- Convert a column to delimited text and back, with a custom separator and per-value prefix/suffix.
- Split a CSV, XLS, or XLSX file by number of parts or rows per part, keeping column headers and automatically naming each part. Excel splitting uses the first sheet.
- Import CSV, XLS, and XLSX; export matching results as CSV or XLSX.

## Download for macOS and Windows

- [Windows x64 portable app](https://github.com/seyedAli4444/ExcludeTool/releases/download/v1.2.0/Exclude.Tool-1.2.0-x64.exe)
- [macOS Apple Silicon ZIP](https://github.com/seyedAli4444/ExcludeTool/releases/download/v1.2.0/Exclude.Tool-1.2.0-arm64.zip)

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

Electron Builder creates a macOS DMG/ZIP or Windows NSIS installer on the corresponding platform. Cross-platform builds may need platform-specific signing and packaging configuration.

## Download CI builds

Every push to `main` runs the test suite and builds desktop installers. Open the repository's **Actions** tab, select the latest **Build desktop installers** run, and download the `ExcludeTool-macOS` or `ExcludeTool-Windows` artifact. These CI artifacts are unsigned; distributing installers publicly requires code signing and notarization credentials.

Version tags such as `v1.2.0` also build both platforms and publish their files to a new GitHub Release. Existing releases remain available.

# Exclude Tool

A local desktop utility for matching CSV/Excel files and converting delimited text. File processing happens in the app on the user's device.

##Download the Latest version

- [دانلود برای مک‌های Apple Silicon (ARM64)](https://github.com/seyedAli4444/ExcludeTool/releases/download/v1.2.0/Exclude.Tool-1.2.0-arm64.zip)
- [دانلود برای ویندوز (x64)](https://github.com/seyedAli4444/ExcludeTool/releases/download/v1.2.0/Exclude.Tool-1.2.0-x64.exe)
- [مشاهدهٔ صفحهٔ آخرین انتشار](https://github.com/seyedAli4444/ExcludeTool/releases/latest)

## Features

- Exclude values found in one or more secondary files from a master file.
- Keep master rows whose selected key exists in every secondary file.
- Convert a column to delimited text and back, with a custom separator and per-value prefix/suffix.
- Split a CSV, XLS, or XLSX file by number of parts or rows per part, keeping column headers and automatically naming each part. Excel splitting uses the first sheet.
- Import CSV, XLS, and XLSX; export matching results as CSV or XLSX.

نسخهٔ مک برای Apple Silicon (arm64) ساخته شده است. این برنامه‌ها امضای اپل ندارند وmacOS ممکن است هنگام باز کردن هشدار امنیتی نمایش دهد.
در صورت ارور دستور زیر رو در ترمینال اجرا کن: 
```sh
xattr -dr com.apple.quarantine "/Applications/Exclude Tool.app"
```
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

# Payload — API Testing Studio

![Payload preview](public/image/payload.jpeg)

**Version:** Payload Setup `1.0.0`

Payload is a small API testing tool for Windows. You can send HTTP requests, set query params, headers, and a JSON body, then view the response. The UI uses the [Drawably](https://www.drawably.dev/) library for its hand-drawn paper theme.

## Table of contents

- [Features](#features)
- [Requirements](#requirements)
- [Download the installer](#download-the-installer)
- [Windows installation](#windows-installation)
- [Uninstall (Windows)](#uninstall-windows)
- [UI theme](#ui-theme)
- [Tech stack](#tech-stack)
- [API routes](#api-routes)
- [Future development](#future-development)
- [License](#license)

## Features

- Supports `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` methods, each with its own color.
- **Params** and **Headers** tables. A new empty row appears when you type in the last row.
- Raw JSON body editor with a **Format JSON** button.
- Quick presets for JSONPlaceholder endpoints.
- Request history saved in the browser (`localStorage`).
- Response body with JSON syntax highlight, response headers table, status badge, time, and size.
- Copy response button.

## Requirements

| Item | Requirement |
| --- | --- |
| Operating system | Windows 10 / Windows 11 (x64) |
| Disk space | ~362 MB free for installation |
| Memory | 4 GB RAM or more recommended |
| Installer | `Payload Setup 1.0.0` (`.exe`, NSIS, x64) |
| Permissions | Standard user is enough; admin rights optional for all-users install |
| Connectivity | Internet access when sending API requests |

## Download the installer

Anyone can download and test Payload on Windows:

- **Download:** [GitHub Releases](https://github.com/sanjanarathnyke/Payload/releases)
- **Setup file:** `Payload\dist\Payload Setup 1.0.0.exe` (Windows x64)
- **Release asset:** `Payload.Setup.1.0.0.exe` (same file, uploaded name)

> **Note:** In the release **Assets**, download **`Payload.Setup.1.0.0.exe`** only. The **Source code (zip)** and **Source code (tar.gz)** files are automatically added by GitHub and are not the installer.

Then follow the [Windows installation](#windows-installation) steps below.

## Windows installation

The Windows installer is built with Electron Builder (NSIS) and installs **Payload 1.0.0**.

### Step 1 — Run the installer

Double-click the downloaded setup file (`Payload.Setup.1.0.0.exe`) to start Setup, then accept the license and choose where to install.

### Step 2 — Choose installation options

Select who should be able to use the app:

- **Anyone who uses this computer (all users)** — installs for every user (may ask for admin permission).
- **Only for me (User)** — fresh install for the current user only.

![Choose installation options](public/image/guide/installed1.png)

Click **Next >**.

### Step 3 — Choose install location

Pick the destination folder (default is shown, or click **Browse…** to change it). Check the required disk space (~362 MB), then click **Install**.

![Choose install location](public/image/guide/installed2.png)

### Step 4 — Finish

Wait for setup to complete. On the final screen, optionally tick **Run Payload**, then click **Finish**.

![Completing Payload Setup](public/image/guide/installed3.png)

Payload is now installed with a Desktop shortcut and a Start Menu shortcut.

## Uninstall (Windows)

### Step 1 — Start the uninstaller

Close Payload if it is running. Open **Settings → Apps → Installed apps**, find **Payload**, and choose **Uninstall** (or run the uninstaller from the install folder).

The welcome screen explains that Setup will guide you through uninstalling Payload.

![Welcome to Payload Uninstall](public/image/guide/uninstall1.png)

Click **Next >**.

### Step 2 — Finish uninstalling

Wait for the removal to complete. When you see **Completing Payload Uninstall**, click **Finish**.

![Completing Payload Uninstall](public/image/guide/uninstall2.png)

Payload has been removed from your computer.

## UI theme

The look and feel come from **Drawably** (`drawably` npm package). Drawably draws sketch-style borders, underlines, buttons, cards, inputs, badges, and tabs.

- Drawably is served locally from `node_modules/drawably` at `/vendor/drawably`.
- App code attaches Drawably to the page in `public/app.js`.
- The paper theme colors and custom CSS live in `src/styles/input.css` and build to `public/css/output.css`.

Method colors:

| Method | Color |
| --- | --- |
| GET | Green |
| POST | Orange |
| PUT | Blue |
| PATCH | Purple |
| DELETE | Red |

## Tech stack

- **Frontend:** HTML, vanilla JavaScript (ES modules), custom CSS
- **UI library:** Drawably
- **Build:** Tailwind CSS v4 CLI (CSS build only)
- **Backend:** Node.js, Express 5, Axios, CORS
- **Config:** dotenv
- **Desktop / packaging:** Electron, electron-builder (NSIS)

## API routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check. Returns server status and time. |
| `POST` | `/api/proxy` | Sends the request to the target URL and returns the response. |

## Future development

- [ ] Import/Export collections and environments.
- [ ] Request collections, folders, and saved workspaces.
- [ ] Authentication helpers (Bearer token, Basic auth, API key).
- [ ] Environment variables and variable substitution (`{{baseUrl}}`).
- [ ] Multipart/form-data and file upload support.
- [ ] Response cookies viewer and saved response snapshots.
- [ ] Auto-update support for the Windows desktop app.
- [ ] macOS and Linux installer builds.
- [ ] Dark mode alongside the current paper theme.
- [ ] Automated tests for the proxy and API routes.

## License

MIT

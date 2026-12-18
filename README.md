# Payload — API Testing Studio

![Payload preview](public/image/payload.jpeg)

Payload is a small API testing tool. You can send HTTP requests, set query params, headers, and a JSON body, then view the response. The UI uses the [Drawably](https://www.drawably.dev/) library for its hand-drawn paper theme.

## Features

- Supports `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` methods, each with its own color.
- **Params** and **Headers** tables. A new empty row appears when you type in the last row.
- Raw JSON body editor with a **Format JSON** button.
- Quick presets for JSONPlaceholder endpoints.
- Request history saved in the browser (`localStorage`).
- Response body with JSON syntax highlight, response headers table, status badge, time, and size.
- Copy response button.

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

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Build the CSS

```bash
npm run build:css
```

### 3. Start the server

```bash
npm start
```

Open `http://localhost:5000` in a browser.

For development with auto-restart:

```bash
npm run dev
```

To rebuild CSS while you edit styles:

```bash
npm run watch:css
```

## Desktop app (Electron)

Payload can run as a desktop app. Electron starts the Express server on a free local port and opens a window with the site.

Run the desktop app without building an installer:

```bash
npm run desktop
```

Build a Windows installer (`.exe`):

```bash
npm run dist:win
```

The installer is written to the `dist/` folder.

## Environment

The server reads `PORT` from `.env`. If it is not set, the default port is `5000`.

```env
PORT=5000
```

## API routes

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check. Returns server status and time. |
| `POST` | `/api/proxy` | Sends the request to the target URL and returns the response. |

## Project structure

```
├── electron/
│   └── main.js         # Electron main process
├── public/
│   ├── css/            # Built CSS
│   ├── image/          # README screenshot
│   ├── index.html      # App page
│   └── app.js          # Frontend logic and Drawably setup
├── src/
│   ├── controllers/    # Request proxy logic
│   ├── routes/         # API routes
│   ├── services/       # Proxy service
│   ├── styles/         # CSS source
│   └── server.js       # Express server
└── package.json
```

## License

MIT

const { app, BrowserWindow, shell } = require("electron");
const { startServer } = require("../src/server");

let mainWindow = null;
let httpServer = null;
let baseUrl = "";

async function ensureServer() {
    if (baseUrl) return baseUrl;
    const { server, port } = await startServer(0, "127.0.0.1");
    httpServer = server;
    baseUrl = `http://127.0.0.1:${port}`;
    return baseUrl;
}

async function createWindow() {
    const url = await ensureServer();

    mainWindow = new BrowserWindow({
        width: 1360,
        height: 900,
        minWidth: 960,
        minHeight: 640,
        title: "Payload",
        backgroundColor: "#f6f1e7",
        autoHideMenuBar: true,
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
        },
    });

    // Open external links in the system browser.
    mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
        shell.openExternal(target);
        return { action: "deny" };
    });

    // Keep the window on the local app.
    mainWindow.webContents.on("will-navigate", (event, target) => {
        if (!target.startsWith(baseUrl)) {
            event.preventDefault();
            shell.openExternal(target);
        }
    });

    mainWindow.on("closed", () => {
        mainWindow = null;
    });

    await mainWindow.loadURL(url);
}

app.whenReady().then(createWindow).catch((error) => {
    console.error("Failed to start Payload:", error);
    app.quit();
});

app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow().catch((error) => console.error("Failed to open window:", error));
    }
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
    if (httpServer) httpServer.close();
});

const path = require("path");
const { app, BrowserWindow, shell } = require("electron");
const { startServer } = require("../src/server");

let mainWindow = null;
let backendServer = null;

async function createWindow() {
    const { server, port } = await startServer(0, "127.0.0.1");
    backendServer = server;

    mainWindow = new BrowserWindow({
        width: 1380,
        height: 880,
        minWidth: 960,
        minHeight: 640,
        title: "Payload — API Testing Studio",
        icon: path.join(__dirname, "..", "build", "icon.ico"),
        autoHideMenuBar: true,
        backgroundColor: "#f3ede0",
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    await mainWindow.loadURL(`http://127.0.0.1:${port}`);

    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: "deny" };
    });

    mainWindow.on("closed", () => {
        mainWindow = null;
    });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
    if (backendServer) {
        backendServer.close();
        backendServer = null;
    }
    if (process.platform !== "darwin") {
        app.quit();
    }
});

app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

const path = require("path");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const proxyRoutes = require("./routes/proxy.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Serve Drawably library from node_modules
app.use(
    "/vendor/drawably",
    express.static(path.join(__dirname, "..", "node_modules", "drawably"))
);

// Serve static frontend files
app.use(express.static(path.join(__dirname, "..", "public")));

// API routes
app.use("/api", proxyRoutes);

// Fallback to frontend index.html
app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

function startServer(port = PORT, host) {
    return new Promise((resolve, reject) => {
        const server = app.listen(port, host, () => {
            const actualPort = server.address().port;
            console.log(`Payload server running at http://localhost:${actualPort}`);
            resolve({ server, port: actualPort });
        });
        server.on("error", reject);
    });
}

// Start the server when this file is run directly.
if (require.main === module) {
    startServer().catch((error) => {
        console.error("Failed to start Payload server:", error);
        process.exit(1);
    });
}

module.exports = { app, startServer };

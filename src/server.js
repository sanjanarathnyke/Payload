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

// Start server
app.listen(PORT, () => {
    console.log(`Payload server running at http://localhost:${PORT}`);
});

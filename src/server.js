const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to ReqFlow API Server 🚀",
        status: "Running"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`ReqFlow server running on port ${PORT}`);
});
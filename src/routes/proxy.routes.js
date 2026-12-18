const express = require("express");
const { handleProxyRequest } = require("../controllers/proxy.controller");

const router = express.Router();

router.post("/proxy", handleProxyRequest);

router.get("/health", (req, res) => {
    res.json({
        service: "Payload API Server",
        status: "Running",
        timestamp: new Date().toISOString(),
    });
});

module.exports = router;

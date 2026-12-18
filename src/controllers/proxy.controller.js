const { executeProxyRequest } = require("../services/proxy.service");

async function handleProxyRequest(req, res) {
    try {
        const { method, url, headers, params, body } = req.body || {};
        const result = await executeProxyRequest({ method, url, headers, params, body });
        return res.status(200).json(result);
    } catch (error) {
        const statusCode = error.statusCode || 502;
        return res.status(statusCode).json({
            error: true,
            message: error.message || "Failed to execute request.",
            code: error.code || "PROXY_ERROR",
        });
    }
}

module.exports = { handleProxyRequest };

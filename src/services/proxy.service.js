const axios = require("axios");

/**
 * Executes an outbound HTTP request and returns response metadata + body.
 */
async function executeProxyRequest({ method = "GET", url, headers = {}, params = {}, body }) {
    if (!url || typeof url !== "string") {
        const err = new Error("A valid target URL is required.");
        err.statusCode = 400;
        throw err;
    }

    const normalizedUrl = /^https?:\/\//i.test(url.trim()) ? url.trim() : `http://${url.trim()}`;

    const config = {
        method: method.toUpperCase(),
        url: normalizedUrl,
        headers,
        params,
        validateStatus: () => true, // Return 4xx/5xx responses instead of throwing
        timeout: 30000,
    };

    if (!["GET", "HEAD"].includes(config.method) && body !== undefined && body !== "") {
        config.data = body;
    }

    const startTime = Date.now();
    const response = await axios(config);
    const duration = Date.now() - startTime;

    const rawBody =
        typeof response.data === "string"
            ? response.data
            : JSON.stringify(response.data ?? "");
    const size = Buffer.byteLength(rawBody, "utf8");

    return {
        status: response.status,
        statusText: response.statusText,
        time: duration,
        size,
        headers: response.headers,
        data: response.data,
    };
}

module.exports = { executeProxyRequest };

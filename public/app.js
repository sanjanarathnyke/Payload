import {
    drawablyBadge,
    drawablyButton,
    drawablyCard,
    drawablyDivider,
    drawablyInput,
    drawablySelect,
    drawablyTabs,
    drawablyTextarea,
    drawablyUnderline,
} from "/vendor/drawably/dist/index.js";

const requestForm = document.getElementById("requestForm");
const methodWrap = document.getElementById("methodWrap");
const methodSelect = document.getElementById("methodSelect");
const urlField = document.getElementById("urlField");
const urlInput = document.getElementById("urlInput");
const urlPreview = document.getElementById("urlPreview");
const sendBtn = document.getElementById("sendBtn");
const paramsRows = document.getElementById("paramsRows");
const headersRows = document.getElementById("headersRows");
const addParamBtn = document.getElementById("addParamBtn");
const addHeaderBtn = document.getElementById("addHeaderBtn");
const paramsCount = document.getElementById("paramsCount");
const headersCount = document.getElementById("headersCount");
const resHeadersCount = document.getElementById("resHeadersCount");
const historyCount = document.getElementById("historyCount");
const bodyField = document.getElementById("bodyField");
const bodyInput = document.getElementById("bodyInput");
const formatJsonBtn = document.getElementById("formatJsonBtn");
const expandResBtn = document.getElementById("expandResBtn");
const copyResBtn = document.getElementById("copyResBtn");
const workspaceEl = document.querySelector(".workspace");

const responseMeta = document.getElementById("responseMeta");
const statusBadge = document.getElementById("statusBadge");
const timeValue = document.getElementById("timeValue");
const sizeValue = document.getElementById("sizeValue");
const responseBody = document.getElementById("responseBody");
const responseHeadersBody = document.getElementById("responseHeadersBody");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const HISTORY_KEY = "payload_history_v1";
let lastRawResponse = "";

// Method colors: GET green, POST orange, PUT blue, PATCH purple, DELETE red
const METHOD_COLORS = {
    GET: "#15803d",
    POST: "#c2410c",
    PUT: "#1d4ed8",
    PATCH: "#7c3aed",
    DELETE: "#dc2626",
};
const METHOD_TINTS = {
    GET: "#dcfce7",
    POST: "#ffedd5",
    PUT: "#dbeafe",
    PATCH: "#f3e8ff",
    DELETE: "#fee2e2",
};
const INK = "#292524";

// Apply Drawably to static elements
drawablyBadge(document.getElementById("brandMark"), {
    seed: 11,
    variant: "solid",
    stroke: "#c2410c",
    fill: "#ea580c",
    width: 2,
});
drawablyUnderline(document.getElementById("brandName"), {
    seed: 21,
    stroke: "#ea580c",
    width: 2.5,
});
drawablyBadge(document.getElementById("serverBadge"), {
    seed: 31,
    stroke: "#15803d",
    width: 1.5,
});
drawablyCard(document.getElementById("historyCard"), { seed: 41, roughness: 0.85 });
drawablyDivider(document.getElementById("historyDivider"), { seed: 45 });
drawablyButton(clearHistoryBtn, { seed: 51, stroke: INK, roughness: 1.0 });
drawablySelect(methodWrap, { seed: 61, stroke: METHOD_COLORS.GET });
drawablyInput(urlField, { seed: 71, stroke: INK });
const sendSketch = drawablyButton(sendBtn, {
    seed: 81,
    variant: "solid",
    stroke: "#c2410c",
    fill: "#ea580c",
    paper: "#fff7ed",
});
drawablyCard(document.getElementById("requestCard"), { seed: 91, roughness: 0.85 });
drawablyCard(document.getElementById("configCard"), { seed: 101, roughness: 0.85 });
drawablyDivider(document.getElementById("configDivider"), { seed: 111 });
drawablyButton(addParamBtn, { seed: 115, stroke: "#2724d1", roughness: 1.0 });
drawablyButton(addHeaderBtn, { seed: 117, stroke: "#2724d1", roughness: 1.0 });
drawablyTextarea(bodyField, { seed: 121, stroke: INK });
drawablyButton(formatJsonBtn, { seed: 131, stroke: INK, roughness: 1.0 });
drawablyButton(expandResBtn, { seed: 133, stroke: INK, roughness: 1.0 });
drawablyButton(copyResBtn, { seed: 135, stroke: INK, roughness: 1.0 });
drawablyCard(document.getElementById("responseCard"), { seed: 141, roughness: 0.85 });
drawablyDivider(document.getElementById("responseDivider"), { seed: 145 });
const statusSketch = drawablyBadge(statusBadge, {
    seed: 151,
    stroke: "#15803d",
    width: 1.5,
});

// Method color helper
function updateMethodColor() {
    const method = methodSelect.value;
    const color = METHOD_COLORS[method] || INK;
    methodWrap.style.setProperty("--drawably-stroke", color);
    methodWrap.style.color = color;
    methodWrap.style.backgroundColor = METHOD_TINTS[method] || "#faf6ec";
}
methodSelect.addEventListener("change", updateMethodColor);
updateMethodColor();

// Live URL + counts updater
function updateCountsAndPreview() {
    const params = collectKeyValues(paramsRows);
    const headers = collectKeyValues(headersRows);
    const pCount = Object.keys(params).length;
    const hCount = Object.keys(headers).length;

    paramsCount.textContent = String(pCount);
    headersCount.textContent = String(hCount);

    const baseUrl = urlInput.value.trim();
    if (!baseUrl) {
        urlPreview.textContent = "Enter a URL to test";
        return;
    }
    const qs = new URLSearchParams(params).toString();
    urlPreview.textContent = qs ? `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}${qs}` : baseUrl;
}
urlInput.addEventListener("input", updateCountsAndPreview);

// Key-value table row builder
function createKeyValueRow(container, key = "", value = "") {
    const row = document.createElement("tr");
    row.innerHTML = `
        <td class="key-col">
            <div class="field cell-field"><input type="text" placeholder="Key" class="kv-key" /></div>
        </td>
        <td>
            <div class="field cell-field"><input type="text" placeholder="Value" class="kv-value" /></div>
        </td>
        <td class="remove-col">
            <button type="button" class="remove-row" aria-label="Remove row">&times;</button>
        </td>
    `;
    const keyInput = row.querySelector(".kv-key");
    const valueInput = row.querySelector(".kv-value");
    keyInput.value = key;
    valueInput.value = value;

    const removeBtn = row.querySelector(".remove-row");
    const fieldWraps = row.querySelectorAll(".cell-field");
    const sketches = [
        drawablyInput(fieldWraps[0], { stroke: INK }),
        drawablyInput(fieldWraps[1], { stroke: INK }),
        drawablyButton(removeBtn, { stroke: "#8a8178", roughness: 1.1 }),
    ];

    removeBtn.addEventListener("click", () => {
        sketches.forEach((s) => s.destroy());
        row.remove();
        if (!container.querySelector("tr")) createKeyValueRow(container);
        updateCountsAndPreview();
    });

    const inputs = [keyInput, valueInput];
    inputs.forEach((input) => {
        input.addEventListener("input", () => {
            const isLast = row === container.lastElementChild;
            if (isLast && (inputs[0].value.trim() || inputs[1].value.trim())) {
                createKeyValueRow(container);
            }
            updateCountsAndPreview();
        });
    });
    container.appendChild(row);
    updateCountsAndPreview();
}

function clearAndPopulateRows(container, entries = []) {
    container.innerHTML = "";
    entries.forEach(([k, v]) => createKeyValueRow(container, k, v));
    createKeyValueRow(container);
}

function collectKeyValues(container) {
    const result = {};
    container.querySelectorAll("tr").forEach((row) => {
        const k = row.querySelector(".kv-key")?.value.trim();
        const v = row.querySelector(".kv-value")?.value.trim();
        if (k) result[k] = v;
    });
    return result;
}

addParamBtn.addEventListener("click", () => createKeyValueRow(paramsRows));
addHeaderBtn.addEventListener("click", () => createKeyValueRow(headersRows));

// Initialize default rows
createKeyValueRow(paramsRows);
createKeyValueRow(headersRows, "Content-Type", "application/json");
createKeyValueRow(headersRows);

// Tabs with Drawably underlines
function setupTabs(tabRowId, panelSelector, dataKey) {
    const tabRow = document.getElementById(tabRowId);
    const buttons = [...tabRow.children];
    const sketch = drawablyTabs(tabRow, { stroke: "#2724d1" });

    function activate(index) {
        const btn = buttons[index];
        if (!btn) return;
        sketch.setActive(index);
        document.querySelectorAll(panelSelector).forEach((p) => p.classList.add("hidden"));
        const target = document.getElementById(btn.dataset[dataKey]);
        if (target) target.classList.remove("hidden");
    }

    buttons.forEach((btn, index) => {
        btn.addEventListener("click", () => activate(index));
    });

    return { activate };
}

const reqTabsApi = setupTabs("reqTabs", ".req-panel", "reqTab");
setupTabs("resTabs", ".res-panel", "resTab");

// Quick Presets for JSONPlaceholder
const PRESETS = {
    get: {
        method: "GET",
        url: "https://jsonplaceholder.typicode.com/posts",
        params: [["userId", "1"]],
        headers: [["Accept", "application/json"]],
        body: "",
        tabIndex: 0,
    },
    post: {
        method: "POST",
        url: "https://jsonplaceholder.typicode.com/posts",
        params: [],
        headers: [["Content-Type", "application/json"]],
        body: JSON.stringify(
            { title: "Hello Payload", body: "Testing POST request", userId: 1 },
            null,
            2
        ),
        tabIndex: 2,
    },
    put: {
        method: "PUT",
        url: "https://jsonplaceholder.typicode.com/posts/1",
        params: [],
        headers: [["Content-Type", "application/json"]],
        body: JSON.stringify(
            { id: 1, title: "Updated Title", body: "Full replacement body", userId: 1 },
            null,
            2
        ),
        tabIndex: 2,
    },
    patch: {
        method: "PATCH",
        url: "https://jsonplaceholder.typicode.com/posts/1",
        params: [],
        headers: [["Content-Type", "application/json"]],
        body: JSON.stringify({ title: "Patched Title Only" }, null, 2),
        tabIndex: 2,
    },
    delete: {
        method: "DELETE",
        url: "https://jsonplaceholder.typicode.com/posts/1",
        params: [],
        headers: [],
        body: "",
        tabIndex: 0,
    },
};

document.querySelectorAll(".preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
        const preset = PRESETS[chip.dataset.preset];
        if (!preset) return;
        methodSelect.value = preset.method;
        urlInput.value = preset.url;
        bodyInput.value = preset.body;
        clearAndPopulateRows(paramsRows, preset.params);
        clearAndPopulateRows(headersRows, preset.headers);
        updateMethodColor();
        reqTabsApi.activate(preset.tabIndex);
        updateCountsAndPreview();
    });
});

// Format JSON button
formatJsonBtn.addEventListener("click", () => {
    try {
        if (!bodyInput.value.trim()) return;
        const parsed = JSON.parse(bodyInput.value);
        bodyInput.value = JSON.stringify(parsed, null, 2);
    } catch {
        alert("Invalid JSON in request body.");
    }
});

// Expand / Collapse Response panel
expandResBtn.addEventListener("click", () => {
    const expanded = workspaceEl.classList.toggle("response-expanded");
    expandResBtn.innerHTML = expanded ? "Collapse &#x2921;" : "Expand &#x2922;";
});

// Copy Response button
copyResBtn.addEventListener("click", async () => {
    if (!lastRawResponse) return;
    try {
        await navigator.clipboard.writeText(lastRawResponse);
        const orig = copyResBtn.textContent;
        copyResBtn.textContent = "Copied!";
        setTimeout(() => {
            copyResBtn.textContent = orig;
        }, 1200);
    } catch {
        alert("Unable to copy to clipboard.");
    }
});

// JSON syntax highlighter
function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightJson(obj) {
    const json = escapeHtml(JSON.stringify(obj, null, 2));
    return json.replace(
        /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
        (match) => {
            if (/^"/.test(match)) {
                if (/:$/.test(match)) {
                    return `<span class="json-key">${match}</span>`;
                }
                return `<span class="json-string">${match}</span>`;
            }
            if (/true|false/.test(match)) return `<span class="json-bool">${match}</span>`;
            if (/null/.test(match)) return `<span class="json-null">${match}</span>`;
            return `<span class="json-number">${match}</span>`;
        }
    );
}

// History helpers
let historySketches = [];

function loadHistory() {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch {
        return [];
    }
}

function saveHistoryItem(method, url) {
    const history = loadHistory().filter((item) => !(item.method === method && item.url === url));
    history.unshift({ method, url, at: Date.now() });
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 25)));
    renderHistory();
}

function renderHistory() {
    historySketches.forEach((s) => s.destroy());
    historySketches = [];
    historyList.innerHTML = "";

    const history = loadHistory();
    historyCount.textContent = String(history.length);

    if (!history.length) {
        historyList.innerHTML = `<p class="empty-note">No requests yet.<br />Send a request or pick a preset above.</p>`;
        return;
    }

    history.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "history-item";
        const color = METHOD_COLORS[item.method] || INK;
        const tint = METHOD_TINTS[item.method] || "#f5f5f4";
        btn.innerHTML = `
            <span class="method-tag" style="color:${color};background:${tint}">${item.method}</span>
            <span class="history-url"></span>
        `;
        btn.querySelector(".history-url").textContent = item.url;
        btn.addEventListener("click", () => {
            methodSelect.value = item.method;
            urlInput.value = item.url;
            updateMethodColor();
            updateCountsAndPreview();
        });
        historyList.appendChild(btn);
        historySketches.push(drawablyButton(btn, { stroke: color, roughness: 0.85 }));
    });
}

clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
});

renderHistory();

function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(2)} KB`;
}

// Send request
requestForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const method = methodSelect.value;
    const url = urlInput.value.trim();
    const params = collectKeyValues(paramsRows);
    const headers = collectKeyValues(headersRows);

    let body;
    if (!["GET", "HEAD"].includes(method) && bodyInput.value.trim()) {
        try {
            body = JSON.parse(bodyInput.value);
        } catch {
            body = bodyInput.value;
        }
    }

    sendBtn.disabled = true;
    sendSketch.setState("loading");
    responseBody.classList.add("response-empty");
    responseBody.textContent = "Sending request...";
    copyResBtn.classList.add("hidden");

    try {
        const res = await fetch("/api/proxy", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ method, url, params, headers, body }),
        });

        const payload = await res.json();

        if (!res.ok || payload.error) {
            responseMeta.classList.add("hidden");
            responseBody.classList.remove("response-empty");
            lastRawResponse = JSON.stringify(payload, null, 2);
            responseBody.innerHTML = highlightJson(payload);
            copyResBtn.classList.remove("hidden");
            return;
        }

        saveHistoryItem(method, url);

        // Status badge color + tint
        const status = payload.status;
        let badgeColor = "#15803d";
        let badgeBg = "#dcfce7";
        if (status >= 400) {
            badgeColor = "#dc2626";
            badgeBg = "#fee2e2";
        } else if (status >= 300) {
            badgeColor = "#b45309";
            badgeBg = "#fef3c7";
        }

        statusBadge.style.setProperty("--drawably-stroke", badgeColor);
        statusBadge.style.color = badgeColor;
        statusBadge.style.backgroundColor = badgeBg;
        statusBadge.textContent = `${payload.status} ${payload.statusText || ""}`.trim();
        statusSketch.resketch();
        timeValue.textContent = `${payload.time} ms`;
        sizeValue.textContent = formatBytes(payload.size || 0);
        responseMeta.classList.remove("hidden");

        responseBody.classList.remove("response-empty");
        if (typeof payload.data === "string") {
            lastRawResponse = payload.data;
            responseBody.textContent = payload.data;
        } else {
            lastRawResponse = JSON.stringify(payload.data, null, 2);
            responseBody.innerHTML = highlightJson(payload.data);
        }
        copyResBtn.classList.remove("hidden");

        // Render response headers
        const headerEntries = Object.entries(payload.headers || {});
        resHeadersCount.textContent = String(headerEntries.length);
        responseHeadersBody.innerHTML = "";
        headerEntries.forEach(([k, v]) => {
            const tr = document.createElement("tr");
            const keyCell = document.createElement("td");
            const valueCell = document.createElement("td");
            keyCell.textContent = k;
            valueCell.textContent = String(v);
            tr.append(keyCell, valueCell);
            responseHeadersBody.appendChild(tr);
        });
    } catch (err) {
        responseMeta.classList.add("hidden");
        responseBody.classList.remove("response-empty");
        responseBody.textContent = `Network error: ${err.message}`;
    } finally {
        sendBtn.disabled = false;
        sendSketch.setState("idle");
    }
});

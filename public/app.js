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
const sendBtn = document.getElementById("sendBtn");
const paramsRows = document.getElementById("paramsRows");
const headersRows = document.getElementById("headersRows");
const bodyField = document.getElementById("bodyField");
const bodyInput = document.getElementById("bodyInput");
const formatJsonBtn = document.getElementById("formatJsonBtn");

const responseMeta = document.getElementById("responseMeta");
const statusBadge = document.getElementById("statusBadge");
const timeValue = document.getElementById("timeValue");
const sizeValue = document.getElementById("sizeValue");
const responseBody = document.getElementById("responseBody");
const responseHeadersBody = document.getElementById("responseHeadersBody");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const HISTORY_KEY = "payload_history_v1";

// Method colors: GET green, POST orange, PUT blue, PATCH purple, DELETE red
const METHOD_COLORS = {
    GET: "#188a42",
    POST: "#c2410c",
    PUT: "#1d4ed8",
    PATCH: "#7c3aed",
    DELETE: "#d12724",
};
const INK = "#292524";

// Apply Drawably to static elements
drawablyBadge(document.getElementById("brandMark"), {
    seed: 11,
    variant: "scribble",
    stroke: "#c2410c",
    fill: "#c2410c",
    width: 2,
});
drawablyUnderline(document.getElementById("brandName"), {
    seed: 21,
    stroke: "#c2410c",
    width: 2,
});
drawablyBadge(document.getElementById("serverBadge"), {
    seed: 31,
    stroke: "#188a42",
    width: 1.5,
});
drawablyCard(document.getElementById("historyCard"), { seed: 41, roughness: 0.9 });
drawablyButton(clearHistoryBtn, { seed: 51, stroke: INK, roughness: 1.1 });
drawablySelect(methodWrap, { seed: 61, stroke: METHOD_COLORS.GET });
drawablyInput(urlField, { seed: 71, stroke: INK });
const sendSketch = drawablyButton(sendBtn, {
    seed: 81,
    variant: "solid",
    stroke: "#c2410c",
    fill: "#c2410c",
    paper: "#fff7ed",
});
drawablyCard(document.getElementById("requestCard"), { seed: 91 });
drawablyCard(document.getElementById("configCard"), { seed: 101 });
drawablyDivider(document.getElementById("configDivider"), { seed: 111 });
drawablyTextarea(bodyField, { seed: 121, stroke: INK });
drawablyButton(formatJsonBtn, { seed: 131, stroke: INK, roughness: 1.1 });
drawablyCard(document.getElementById("responseCard"), { seed: 141 });
const statusSketch = drawablyBadge(statusBadge, {
    seed: 151,
    stroke: "#188a42",
    width: 1.5,
});

// Method color helper
function updateMethodColor() {
    const color = METHOD_COLORS[methodSelect.value] || INK;
    methodWrap.style.setProperty("--drawably-stroke", color);
    methodWrap.style.color = color;
}
methodSelect.addEventListener("change", updateMethodColor);
updateMethodColor();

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
        drawablyButton(removeBtn, { stroke: "#8a8178", roughness: 1.2 }),
    ];

    removeBtn.addEventListener("click", () => {
        sketches.forEach((s) => s.destroy());
        row.remove();
        if (!container.querySelector("tr")) createKeyValueRow(container);
    });

    const inputs = [keyInput, valueInput];
    inputs.forEach((input) => {
        input.addEventListener("input", () => {
            const isLast = row === container.lastElementChild;
            if (isLast && (inputs[0].value.trim() || inputs[1].value.trim())) {
                createKeyValueRow(container);
            }
        });
    });
    container.appendChild(row);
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

// Initialize default rows
createKeyValueRow(paramsRows);
createKeyValueRow(headersRows, "Content-Type", "application/json");
createKeyValueRow(headersRows);

// Tabs with Drawably underlines
function setupTabs(tabRowId, panelSelector, dataKey) {
    const tabRow = document.getElementById(tabRowId);
    const buttons = [...tabRow.children];
    const sketch = drawablyTabs(tabRow, { stroke: "#2724d1" });
    buttons.forEach((btn, index) => {
        btn.addEventListener("click", () => {
            sketch.setActive(index);
            document.querySelectorAll(panelSelector).forEach((p) => p.classList.add("hidden"));
            document.getElementById(btn.dataset[dataKey]).classList.remove("hidden");
        });
    });
}

setupTabs("reqTabs", ".req-panel", "reqTab");
setupTabs("resTabs", ".res-panel", "resTab");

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
    if (!history.length) {
        historyList.innerHTML = `<p class="empty-note">No requests yet</p>`;
        return;
    }

    history.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "history-item";
        const color = METHOD_COLORS[item.method] || INK;
        btn.innerHTML = `
            <span class="method-tag" style="color:${color}">${item.method}</span>
            <span class="history-url"></span>
        `;
        btn.querySelector(".history-url").textContent = item.url;
        btn.addEventListener("click", () => {
            methodSelect.value = item.method;
            urlInput.value = item.url;
            updateMethodColor();
        });
        historyList.appendChild(btn);
        historySketches.push(drawablyButton(btn, { stroke: color, roughness: 0.9 }));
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
    responseBody.textContent = "Loading...";

    try {
        const res = await fetch("/api/proxy", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ method, url, params, headers, body }),
        });

        const payload = await res.json();

        if (!res.ok || payload.error) {
            responseMeta.classList.add("hidden");
            responseBody.textContent = JSON.stringify(payload, null, 2);
            return;
        }

        saveHistoryItem(method, url);

        // Status badge color
        const status = payload.status;
        let badgeColor = "#188a42";
        if (status >= 400) badgeColor = "#d12724";
        else if (status >= 300) badgeColor = "#b45309";

        statusBadge.style.setProperty("--drawably-stroke", badgeColor);
        statusBadge.style.color = badgeColor;
        statusBadge.textContent = `${payload.status} ${payload.statusText || ""}`.trim();
        statusSketch.resketch();
        timeValue.textContent = `${payload.time} ms`;
        sizeValue.textContent = formatBytes(payload.size || 0);
        responseMeta.classList.remove("hidden");

        responseBody.textContent =
            typeof payload.data === "string"
                ? payload.data
                : JSON.stringify(payload.data, null, 2);

        // Render response headers
        responseHeadersBody.innerHTML = "";
        Object.entries(payload.headers || {}).forEach(([k, v]) => {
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
        responseBody.textContent = `Network error: ${err.message}`;
    } finally {
        sendBtn.disabled = false;
        sendSketch.setState("idle");
    }
});

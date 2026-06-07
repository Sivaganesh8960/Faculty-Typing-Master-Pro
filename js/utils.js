function $(id) {
    return document.getElementById(id);
}

function setText(id, value) {
    const element = $(id);
    if (element) {
        element.innerText = value;
    }
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function parseNumber(value, fallback = 0) {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
}

function parseJSON(value, fallback) {
    try {
        return JSON.parse(value);
    } catch {
        return fallback;
    }
}

function saveLocal(key, value) {
    localStorage.setItem(
        key,
        typeof value === "string"
            ? value
            : JSON.stringify(value)
    );
}

function loadLocalNumber(key, fallback = 0) {
    return parseNumber(localStorage.getItem(key), fallback);
}

function loadLocalJSON(key, fallback) {
    return parseJSON(localStorage.getItem(key), fallback);
}

function sanitizeTypingInput(text) {
    return text.replace(/[\r\n\t]+/g, " ");
}

function isEven(k) {
    if (!Number.isSafeInteger(k)) {
        throw new TypeError("Expected a safe integer.");
    }
    return k % 2 === 0;
}

module.exports = { isEven };

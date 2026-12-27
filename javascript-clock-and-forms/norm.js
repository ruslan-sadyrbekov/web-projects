function norm(v, p) {
    if (!Array.isArray(v) || !v.every(Number.isFinite) || !Number.isFinite(p) || p < 1) {
        throw new RangeError("Expected a numeric vector and p >= 1.");
    }
    let v_p = 0;
    for (let i = 0; i < v.length; i++) {
        v_p += Math.pow(Math.abs(v[i]), p);
    }
    return Math.pow(v_p, 1 / p);
}

module.exports = { norm };

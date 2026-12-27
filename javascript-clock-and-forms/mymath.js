function add(a, b) {
    return a + b;
}

function multiply(a, b) {
    return a * b;
}

function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 18) {
        throw new RangeError("Factorial requires an integer from 0 to 18.");
    }

    let res = 1;
    for (let i = 1; i <= n; i++) {
        res *= i;
    }
    return res;
}

module.exports = { add, multiply, factorial };

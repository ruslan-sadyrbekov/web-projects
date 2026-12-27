const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs").promises;
const path = require("node:path");

const { padBinary, toBCD, formatTime, tick } = require("./clock.js");
const { validateForm, submitForm } = require("./form.js");
const { add, multiply, factorial } = require("./mymath.js");
const { isEven } = require("./isEven.js");
const { norm } = require("./norm.js");
const { concatenate } = require("./sequential.js");

test("all four formats and midnight", () => {
    const now = new Date(2026, 0, 1, 13, 5, 59);
    assert.equal(formatTime(now, "dec"), "It is 13:5 o'clock and 59 seconds past");
    assert.equal(formatTime(now, "bin"), "It is 00001101:00000101 o'clock and 00111011 seconds past");
    assert.equal(formatTime(now, "hex"), "It is D:5 o'clock and 3B seconds past");
    assert.equal(formatTime(now, "bcd"), "It is 0001 0011:0000 0101 and 0101 1001 seconds past");
    assert.equal(formatTime(new Date(2026, 0, 2), "dec"), "It is 0:0 o'clock and 0 seconds past");
    assert.equal(padBinary(0), "00000000");
    assert.equal(toBCD(59), "0101 1001");
});

test("tick writes literal text and picks current format", () => {
    const elements = { format: { value: "bin" }, clock: { textContent: "" } };
    const page = { getElementById: id => elements[id] };
    const now = new Date(2026, 0, 1, 13, 5, 59);
    tick(now, page);
    assert.match(elements.clock.textContent, /00001101/);
    elements.format.value = "hex";
    tick(now, page);
    assert.match(elements.clock.textContent, /D:5/);
});

test("validates blank, whitespace and Unicode names", () => {
    assert.equal(validateForm(""), false);
    assert.equal(validateForm(" \t "), false);
    assert.equal(validateForm(" Ada "), true);
    assert.equal(validateForm("Айша"), true);
    assert.equal(validateForm(null), false);
});

test("form stays local and renders entered markup as text", () => {
    const input = {
        value: " ",
        invalid: "",
        focused: false,
        setAttribute(name, value) { this.invalid = value; },
        focus() { this.focused = true; }
    };
    const result = { textContent: "" };
    const page = { getElementById: id => id === "fname" ? input : result };
    let prevented = false;
    const event = { preventDefault() { prevented = true; } };
    assert.equal(submitForm(event, page), false);
    assert.equal(input.invalid, "true");
    assert.equal(input.focused, true);
    assert.equal(result.textContent, "First name must be filled out");
    input.value = " <b>Ada</b> ";
    assert.equal(submitForm(event, page), true);
    assert.equal(prevented, true);
    assert.equal(input.invalid, "false");
    assert.equal(result.textContent, "Hello, <b>Ada</b>!");
});

test("arithmetic and factorial", () => {
    assert.equal(add(3, 5), 8);
    assert.equal(multiply(3, 5), 15);
    assert.equal(factorial(5), 120);
    assert.equal(factorial(0), 1);
    for (const bad of [-1, 2.5, 19, NaN]) {
        assert.throws(() => factorial(bad), RangeError);
    }
});

test("integer parity and p-norm", () => {
    assert.equal(isEven(-4), true);
    assert.equal(isEven(5), false);
    assert.throws(() => isEven(2.5), TypeError);
    assert.equal(norm([3, -4], 2), 5);
    assert.equal(norm([-3, 4], 1), 7);
    assert.equal(norm([], 2), 0);
    assert.throws(() => norm([2], 0), RangeError);
});

test("sequential file join preserves order and old output on missing input", async () => {
    const out = path.join(__dirname, "outputs");
    await fs.mkdir(out, { recursive: true });
    const folder = await fs.mkdtemp(path.join(out, "js-join-"));
    try {
        const target = path.join(folder, "out", "combined.txt");
        await fs.writeFile(path.join(folder, "a.txt"), "A");
        await fs.writeFile(path.join(folder, "b.txt"), "B");
        await fs.writeFile(path.join(folder, "c.txt"), "C");
        assert.equal(await concatenate(folder, target), "ABC");
        assert.equal(await fs.readFile(target, "utf8"), "ABC");
        await fs.unlink(path.join(folder, "c.txt"));
        await assert.rejects(concatenate(folder, target), { code: "ENOENT" });
        assert.equal(await fs.readFile(target, "utf8"), "ABC");
    } finally {
        if (path.dirname(folder) !== out) throw new Error("Unexpected test folder.");
        for (const file of ["a.txt", "b.txt", "c.txt", path.join("out", "combined.txt")]) {
            await fs.rm(path.join(folder, file), { force: true });
        }
        await fs.rmdir(path.join(folder, "out")).catch(error => { if (error.code !== "ENOENT") throw error; });
        await fs.rmdir(folder);
    }
});

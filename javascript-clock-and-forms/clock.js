function padBinary(number) {
    return number.toString(2).padStart(8, "0");
}

function toBCD(number) {
    return number
        .toString()
        .padStart(2, "0")
        .split("")
        .map(digit => Number(digit).toString(2).padStart(4, "0"))
        .join(" ");
}

function formatTime(now, format) {
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    if (format === "bin") {
        return `It is ${padBinary(hours)}:${padBinary(minutes)} o'clock and ${padBinary(seconds)} seconds past`;
    } else if (format === "hex") {
        const toHex = number => number.toString(16).toUpperCase();
        return `It is ${toHex(hours)}:${toHex(minutes)} o'clock and ${toHex(seconds)} seconds past`;
    } else if (format === "bcd") {
        return `It is ${toBCD(hours)}:${toBCD(minutes)} and ${toBCD(seconds)} seconds past`;
    }

    return `It is ${hours}:${minutes} o'clock and ${seconds} seconds past`;
}

function tick(now = new Date(), page = document) {
    const format = page.getElementById("format").value;
    const clock = page.getElementById("clock");
    clock.textContent = formatTime(now, format);
}

if (typeof window !== "undefined") {
    let intervalId;
    function startClock() {
        tick();
        if (intervalId === undefined) {
            intervalId = window.setInterval(tick, 500);
        }
    }

    document.getElementById("format").addEventListener("change", () => tick());
    startClock();
    window.addEventListener("pagehide", () => {
        window.clearInterval(intervalId);
        intervalId = undefined;
    });
    window.addEventListener("pageshow", startClock);
}

if (typeof module !== "undefined") {
    module.exports = { padBinary, toBCD, formatTime, tick };
}

const fs = require("node:fs").promises;
const path = require("node:path");
const mymath = require("./mymath.js");
const { isEven } = require("./isEven.js");
const { norm } = require("./norm.js");
const { concatenate } = require("./sequential.js");

async function main() {
    const out = path.join(__dirname, "outputs");
    const combined = await concatenate(path.join(__dirname, "data"), path.join(out, "combined.txt"));
    const report = {
        sum: mymath.add(3, 5),
        product: mymath.multiply(3, 5),
        factorial: mymath.factorial(5),
        even4: isEven(4),
        even5: isEven(5),
        norm: norm([3, 4], 2),
        combinedLength: combined.length,
    };
    await fs.writeFile(path.join(out, "report.json"), JSON.stringify(report, null, 2));
    console.log(report);
}

if (require.main === module) {
    main().catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}

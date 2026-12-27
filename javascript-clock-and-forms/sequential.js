const fs = require("node:fs").promises;
const path = require("node:path");

async function concatenate(folder, output) {
    const a = await fs.readFile(path.join(folder, "a.txt"), "utf8");
    const b = await fs.readFile(path.join(folder, "b.txt"), "utf8");
    const c = await fs.readFile(path.join(folder, "c.txt"), "utf8");
    const abc = a + b + c;
    await fs.mkdir(path.dirname(output), { recursive: true });
    await fs.writeFile(output, abc, "utf8");
    return abc;
}

if (require.main === module) {
    concatenate(path.join(__dirname, "data"), path.join(__dirname, "outputs", "combined.txt"))
        .catch(error => {
            console.error(error.message);
            process.exitCode = 1;
        });
}

module.exports = { concatenate };

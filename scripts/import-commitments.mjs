// Explicit local import, never a build step. Only writes a new edition.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkEdition, edition, sha256 } from "./commitments.mjs";

const source = process.argv[2];
if (!source || process.argv.length !== 3)
    throw new Error("Usage: node scripts/import-commitments.mjs SOURCE");
const root = fileURLToPath(new URL("..", import.meta.url));
const index = checkEdition(resolve(source));
const base = join(root, "assets", "commitments");
const destination = join(base, edition);
function format(name, input) {
    const formatted = execFileSync(
        "vp",
        ["fmt", `--stdin-filepath=assets/${name}`],
        {
            cwd: root,
            input,
            timeout: 30000,
            maxBuffer: 8 * 1024 * 1024,
        }
    );
    if (
        JSON.stringify(JSON.parse(input)) !==
        JSON.stringify(JSON.parse(formatted.toString()))
    )
        throw new Error(`Unexpected change to ${name}`);
    return formatted;
}
const output = new Map();
for (const name of Object.keys(index.sha256)) {
    const original = readFileSync(join(source, name));
    if (sha256(original) !== index.sha256[name])
        throw new Error(`Changed in transit: ${name}`);
    const body = name.endsWith(".json")
        ? format(name, original.toString())
        : original;
    output.set(name, body);
    index.sha256[name] = sha256(body);
}
const manifest = format("index.json", JSON.stringify(index));
output.set("index.json", manifest);
mkdirSync(base, { recursive: true });
mkdirSync(destination);
for (const [name, body] of output)
    writeFileSync(join(destination, name), body, { flag: "wx" });
checkEdition(destination, sha256(manifest));
console.log(`Review and pin ${edition}: ${sha256(manifest)}`);

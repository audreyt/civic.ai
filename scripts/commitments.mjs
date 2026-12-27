// Check a reviewed offline edition. No execution of code from the archive.
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const edition = "2026-12-27-r2";
export function sha256(bytes) {
    return createHash("sha256").update(bytes).digest("hex");
}

export function checkEdition(directory, pin, expectedEdition = edition) {
    const data = (file) => {
        const path = join(directory, file);
        if (!lstatSync(path).isFile()) throw new Error(`Not a file: ${file}`);
        return readFileSync(path);
    };
    const bytes = data("index.json");
    if (pin && sha256(bytes) !== pin)
        throw new Error("Commitment edition differs from the reviewed index");
    const index = JSON.parse(bytes.toString());
    if (
        index.edition !== expectedEdition ||
        index.format !== "kami-replay-v1" ||
        index.fieldAudit !== null ||
        index.binaryEquivalence !== "not-proved" ||
        index.b2r !== "0.5.0"
    )
        throw new Error("Unexpected edition or scope");
    const files = new Set(readdirSync(directory));
    files.delete("index.json");
    for (const [name, digest] of Object.entries(index.sha256)) {
        if (
            !/^[a-z_]+\.(?:json|txt|zip)$/.test(name) ||
            !files.delete(name) ||
            sha256(data(name)) !== digest
        )
            throw new Error(`Missing or changed evidence: ${name}`);
    }
    if (files.size)
        throw new Error(`Unlisted evidence: ${[...files].join(", ")}`);
    return index;
}

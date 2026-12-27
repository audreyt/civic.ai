#!/usr/bin/env node
import {
    cpSync,
    existsSync,
    mkdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { basename, join, resolve } from "node:path";
import { stripCssComments } from "./lib/css.mjs";
import { checkEdition, edition } from "./commitments.mjs";

const PASSTHROUGH = [
    "img",
    "fonts",
    "audio",
    "assets",
    "styles.css",
    "CNAME",
    ".nojekyll",
    "favicon.ico",
    "favicon.svg",
    ".well-known",
];

const root = resolve(new URL("..", import.meta.url).pathname);
const outDir = join(root, "public");

// Check the independently reviewed edition before replacing any public files.
checkEdition(
    join(root, "assets", "commitments", edition),
    "a983b409b186124109f7fc14c47aea3e516869d925e9e5bae49e1b25d71f1c72"
);

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const source of PASSTHROUGH) {
    const from = join(root, source);
    if (!existsSync(from))
        throw new Error(`Missing passthrough asset: ${source}`);
    cpSync(from, join(outDir, basename(source)), { recursive: true });
}

// The shipped stylesheet drops its comments; styles.css itself keeps them.
writeFileSync(
    join(outDir, "styles.css"),
    stripCssComments(readFileSync(join(root, "styles.css"), "utf8"))
);

const fuseFrom = join(root, "node_modules/fuse.js/dist/fuse.min.js");
if (!existsSync(fuseFrom))
    throw new Error(
        "Missing Fuse vendor: node_modules/fuse.js/dist/fuse.min.js"
    );
const vendorDir = join(outDir, "assets", "vendor");
mkdirSync(vendorDir, { recursive: true });
cpSync(fuseFrom, join(vendorDir, "fuse.min.js"));

console.log(`Synced ${PASSTHROUGH.length} passthrough assets to public/`);

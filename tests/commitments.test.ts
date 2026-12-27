import { createHash } from "node:crypto";
import {
    cpSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { getPageByUrl } from "../src/lib/pages";
import { checkEdition, edition } from "../scripts/commitments.mjs";

const base = `assets/commitments/${edition}`;
const load = (name: string) =>
    JSON.parse(readFileSync(join(base, name), "utf8"));
const pages = [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "measures",
    "kami",
    "inside-the-kami",
];

test("both languages offer the same offline evidence through native disclosures", () => {
    for (const slug of pages) {
        const links = ["", "/tw"].map((prefix) => {
            const page = getPageByUrl(`${prefix}/${slug}/`);
            const panels = [
                ...page.html.matchAll(
                    /<aside\b[^>]*data-commitment="([^"]+)"[^>]*>([\s\S]*?)<\/aside>/gu
                ),
            ];
            expect(panels.length).toBe(slug === "3" ? 2 : 1);
            return panels.map(([, model, body]) => {
                if (!model || !body) throw new Error(`Empty panel on ${slug}`);
                expect(body).toMatch(/<details>\s*<summary>/u);
                const artifacts = [
                    ...body.matchAll(/href="\/(assets\/commitments\/[^"]+)"/gu),
                ]
                    .map(([, link]) => {
                        if (!link) throw new Error(`Missing link on ${slug}`);
                        return link;
                    })
                    .sort((a, b) => a.localeCompare(b, "en"));
                for (const link of artifacts) {
                    expect(link.startsWith(`${base}/`)).toBe(true);
                    expect(readFileSync(link).length).toBeGreaterThan(0);
                }
                if (model !== "measures")
                    expect(artifacts).toContain(`${base}/${model}.json`);
                if (model === "press_kernel")
                    expect(artifacts).toContain(`${base}/replay.zip`);
                return { model, artifacts };
            });
        });
        expect(links[0]).toEqual(links[1]);
    }
});

test("reference receipts cover their exact named laws and actually refute the advertised changes", () => {
    const index = checkEdition(base);
    const actual = new Set<string>();
    for (const item of index.reference) {
        const { receipt } = load(`${item.model}.json`);
        const bytes = readFileSync(`${base}/${item.model}.txt`);
        const names = [...bytes.toString().matchAll(/^law\s+(\w+):/gmu)].map(
            (m) => {
                if (!m[1]) throw new Error("Missing law name");
                return m[1];
            }
        );
        expect(createHash("sha256").update(bytes).digest("hex")).toBe(
            receipt.translation.sourceInputs.laws.sha256
        );
        expect(receipt.status).toBe("passed");
        expect(receipt.requireCore).toBe(true);
        expect(receipt.antt.trust).toMatchObject({
            axioms: [],
            holes: 0,
            cacheUsed: false,
        });
        expect(names.length).toBe(item.laws);
        const byName = (a: string, b: string) => a.localeCompare(b, "en");
        expect(
            receipt.coverage.map((r: { law: string }) => r.law).sort(byName)
        ).toEqual(names.sort(byName));
        expect(receipt.mutations.results).toHaveLength(item.refutations.length);
        for (const [i, name] of item.refutations.entries()) {
            expect(receipt.mutations.results[i].refuted).toContainEqual(
                expect.objectContaining({ name, status: "refuted" })
            );
        }
        expect(receipt.comparison?.results.length ?? 0).toBe(item.comparisons);
        actual.add(item.model);
    }
    expect(actual.size).toBe(14);
    expect(load("mathlib.json")).toMatchObject({
        usedAxioms: [],
        reachedAxioms: ["Prim.Axiom.lem"],
        statementPinChecked: true,
    });
    expect(load("traces.json")).toMatchObject({
        flood: { complete: true },
        gazette: { complete: true },
    });
});

test("changing the public statement without a new edition invalidates the bundle", () => {
    const dir = mkdtempSync(join(tmpdir(), "civic-promises-"));
    try {
        cpSync(base, dir, { recursive: true });
        writeFileSync(join(dir, "attention.txt"), "different statement");
        expect(() => checkEdition(dir)).toThrow(/attention\.txt/);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

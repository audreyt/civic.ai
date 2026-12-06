import { spawnSync } from "node:child_process";
import type { PageRecord } from "./pages";

export interface Revision {
    readonly id: string;
    readonly date: string;
    readonly subject: string;
}

export interface Amendment extends Revision {
    readonly pages: readonly { url: string; title: string }[];
}

export interface SourceRecord {
    readonly firstDate: string;
    readonly amendedDate: string;
    /** Recorded commits, including the first edition; never an estimated count. */
    readonly count: number;
}

type GitReader = (args: string[]) => string | undefined;

/**
 * Pre-Jekyll HTML source paths whose history `git log --follow` cannot cross:
 * commit `09f2082` (6 Sep 2025) moved the original HTML files into
 * `_backup_html/` while adding their Markdown replacements as new files.
 * Kept out of `recordSources()` so The Trace only offers `edit on GitHub`
 * links for live files on `main`, while `revisions()` unions each file's full
 * lineage.
 */
const SOURCE_PREDECESSORS: Readonly<Record<string, readonly string[]>> = {
    "index.md": ["index.html"],
    "tw-index.md": ["tw.html"],
    "1.md": ["ch1.html"],
    "tw-1.md": ["tw1.html"],
};

/** One cache per build. No dates or counts are inferred from filesystem mtimes. */
export function createRecordLoader(
    cwd: string = process.cwd(),
    readGit: GitReader = (args) => {
        const result = spawnSync("git", args, {
            cwd,
            encoding: "utf8",
            maxBuffer: 32 * 1024 * 1024,
        });
        return result.status === 0 ? result.stdout : undefined;
    }
) {
    const complete =
        readGit(["rev-parse", "--is-shallow-repository"])?.trim() === "false";
    const cache = new Map<string, readonly Revision[] | undefined>();

    function parseRevisions(
        output: string | undefined
    ): Revision[] | undefined {
        if (output === undefined) return undefined;
        const rows: Revision[] = [];
        for (const line of output.split("\n").filter(Boolean)) {
            const [id, date, ...subject] = line.split("\t");
            if (
                !id ||
                !date ||
                !/^[a-f0-9]{40,64}$/.test(id) ||
                !Number.isFinite(Date.parse(date))
            ) {
                return undefined;
            }
            rows.push({
                id,
                date: new Date(date).toISOString(),
                subject: subject.join("\t"),
            });
        }
        return rows.length ? rows : undefined;
    }

    function logPath(path: string): Revision[] | undefined {
        return parseRevisions(
            readGit(["log", "--follow", "--format=%H%x09%cI%x09%s", "--", path])
        );
    }

    function revisions(source: string): readonly Revision[] | undefined {
        if (!complete) return undefined;
        if (cache.has(source)) return cache.get(source);
        const primary = logPath(source);
        if (!primary) {
            cache.set(source, undefined);
            return undefined;
        }
        const merged = new Map<string, Revision>();
        for (const row of primary) merged.set(row.id, row);
        for (const predecessor of SOURCE_PREDECESSORS[source] ?? []) {
            for (const row of logPath(predecessor) ?? []) {
                if (!merged.has(row.id)) merged.set(row.id, row);
            }
        }
        const result = [...merged.values()];
        cache.set(source, result);
        return result;
    }

    function summary(sources: readonly string[]): SourceRecord | undefined {
        const commits = new Map<string, Revision>();
        for (const source of sources) {
            const rows = revisions(source);
            if (!rows) return undefined;
            for (const row of rows) commits.set(row.id, row);
        }
        const dates = [...commits.values()].map((row) => row.date).sort();
        const firstDate = dates[0];
        const amendedDate = dates.at(-1);
        return firstDate && amendedDate
            ? { firstDate, amendedDate, count: commits.size }
            : undefined;
    }

    function amendments(pages: readonly PageRecord[]): Amendment[] {
        const entries = new Map<
            string,
            {
                revision: Revision;
                pages: Map<string, { url: string; title: string }>;
            }
        >();
        for (const page of pages) {
            // A ledger month page shows amendments; it is not amended itself.
            if (page.data.ledger_month) continue;
            for (const source of recordSources(page)) {
                for (const revision of revisions(source) ?? []) {
                    let entry = entries.get(revision.id);
                    if (!entry) {
                        entry = { revision, pages: new Map() };
                        entries.set(revision.id, entry);
                    }
                    entry.pages.set(page.url, {
                        url: page.url,
                        title: page.data.title ?? page.url,
                    });
                }
            }
        }
        return [...entries.values()]
            .map(({ revision, pages: touched }) => ({
                ...revision,
                pages: [...touched.values()].sort((a, b) =>
                    a.url.localeCompare(b.url)
                ),
            }))
            .sort(
                (a, b) =>
                    b.date.localeCompare(a.date) || a.id.localeCompare(b.id)
            );
    }

    function months(pages: readonly PageRecord[]): string[] {
        return [
            ...new Set(
                amendments(pages).map((entry) => entry.date.slice(0, 7))
            ),
        ];
    }

    return { complete, revisions, summary, amendments, months };
}

/** Generated prose is attributed to its data and renderer as well as its page. */
export function recordSources(page: PageRecord): string[] {
    const sources = [page.sourceName, ...(page.data.record_sources ?? [])];
    const generated = [
        ["comics-gallery", "_data/comics.json", "src/lib/shortcodes.ts"],
        ["glossary-list", "_data/glossary.json", "src/lib/shortcodes.ts"],
        ["concept-map", "src/lib/conceptMap.ts"],
        [
            "polis-report",
            "_data/polis_report.js",
            "_data/polis_care_snapshot/manifest.json",
        ],
        ["openclaw-", "_data/openclaw_bootstrap.js", "src/lib/shortcodes.ts"],
        [
            "kami-prompt en",
            "_data/kami-prompt-v1.en.md",
            "src/lib/shortcodes.ts",
        ],
        [
            "kami-prompt tw",
            "_data/kami-prompt-v1.tw.md",
            "src/lib/shortcodes.ts",
        ],
    ];
    for (const [marker, ...files] of generated) {
        if (marker && page.rawBody.includes(`<!-- astro:${marker}`))
            sources.push(...files);
    }
    return [...new Set(sources)];
}

export const record = createRecordLoader();

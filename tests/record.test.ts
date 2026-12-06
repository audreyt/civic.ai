import { expect, test, vi } from "vite-plus/test";
import { createRecordLoader, recordSources } from "../src/lib/record";
import type { PageRecord } from "../src/lib/pages";
import { execFileSync } from "node:child_process";

const a = "a".repeat(40);
const b = "b".repeat(40);
const c = "c".repeat(40);
function page(sourceName: string, url: string, rawBody = ""): PageRecord {
    return {
        sourceName,
        sourcePath: sourceName,
        url,
        slug: url,
        rawBody,
        html: "",
        data: {},
        includeInSitemap: true,
        isRawHtmlDocument: false,
    };
}
function git(files: Record<string, string>) {
    return vi.fn((args: string[]) =>
        args[0] === "rev-parse" ? "false\n" : files[String(args.at(-1))]
    );
}

test("follows each source across renames and caches the full revision list", () => {
    const read = git({
        "renamed.md": `${b}\t2026-09-02T08:00:00+08:00\tSecond\n${a}\t2026-03-01T00:00:00Z\tFirst\n`,
    });
    const loader = createRecordLoader(".", read);
    expect(loader.summary(["renamed.md"])).toEqual({
        firstDate: "2026-03-01T00:00:00.000Z",
        amendedDate: "2026-09-02T00:00:00.000Z",
        count: 2,
    });
    loader.summary(["renamed.md"]);
    expect(read).toHaveBeenCalledTimes(2);
    expect(read.mock.calls[1]?.[0]).toEqual([
        "log",
        "--follow",
        "--format=%H%x09%cI%x09%s",
        "--",
        "renamed.md",
    ]);
});

test.each(["true", undefined])(
    "omits records when history is shallow or unavailable: %s",
    (state) => {
        const read = vi.fn(() => state);
        const loader = createRecordLoader(".", read);
        expect(loader.summary(["1.md"])).toBeUndefined();
        expect(loader.amendments([page("1.md", "/1/")])).toEqual([]);
        expect(read).toHaveBeenCalledTimes(1);
    }
);

test.each([
    "",
    "bad",
    `${a}\tbad-date\tsubject`,
    `bad\t2026-01-01\tsubject`,
    `\t2026-01-01\tsubject`,
])("omits an empty or malformed source log: %s", (output) => {
    expect(
        createRecordLoader(".", git({ "a.md": output })).summary(["a.md"])
    ).toBeUndefined();
});

test("does not fabricate dates for untracked sources or an empty source set", () => {
    const loader = createRecordLoader(".", git({}));
    expect(loader.summary(["new.astro"])).toBeUndefined();
    expect(loader.summary([])).toBeUndefined();
});

test("unions generated source revisions without double-counting shared commits", () => {
    const loader = createRecordLoader(
        ".",
        git({
            "a.md": `${b}\t2026-09-01T00:00:00Z\tShared\n${a}\t2026-01-01T00:00:00Z\tFirst`,
            "data.json": `${b}\t2026-09-01T00:00:00Z\tShared\n${c}\t2026-09-01T00:00:00Z\tData\twith tab`,
        })
    );
    const first = {
        ...page("a.md", "/a/"),
        data: { title: "A", record_sources: ["data.json"] },
    };
    const second = page("data.json", "/tw/a/");
    expect(loader.summary(recordSources(first))?.count).toBe(3);
    const entries = loader.amendments([second, first]);
    expect(entries.map((entry) => entry.id)).toEqual([b, c, a]);
    expect(entries[0]?.pages).toEqual([
        { url: "/a/", title: "A" },
        { url: "/tw/a/", title: "/tw/a/" },
    ]);
    expect(entries[1]?.subject).toBe("Data\twith tab");
});

test("records all generated data inputs and deduplicates explicit sources", () => {
    const p = page("measures.md", "/measures/", "<!-- astro:concept-map -->");
    p.data.record_sources = ["src/lib/conceptMap.ts"];
    expect(recordSources(p)).toEqual(["measures.md", "src/lib/conceptMap.ts"]);
});

test("the default git boundary returns no records outside a repository", () => {
    expect(createRecordLoader("/dev/null").summary(["a.md"])).toBeUndefined();
});

test("the default git reader honours the checkout's actual history depth", () => {
    const shallow =
        execFileSync("git", ["rev-parse", "--is-shallow-repository"], {
            encoding: "utf8",
        }).trim() === "true";
    const loader = createRecordLoader();
    expect(loader.complete).toBe(!shallow);
    if (shallow) {
        expect(loader.summary(["AGENTS.md"])).toBeUndefined();
        return;
    }
    expect(loader.summary(["AGENTS.md"])?.count).toBeGreaterThan(0);
    expect(loader.summary(["index.md"])?.firstDate).toBe(
        "2025-07-13T19:39:13.000Z"
    );
    expect(loader.summary(["tw-index.md"])?.firstDate).toBe(
        "2025-08-09T06:40:45.000Z"
    );
    expect(loader.summary(["1.md"])?.firstDate).toBe(
        "2025-08-07T16:18:12.000Z"
    );
    expect(loader.summary(["tw-1.md"])?.firstDate).toBe(
        "2025-08-09T06:41:14.000Z"
    );
    const indexRevisions = loader.revisions("index.md") ?? [];
    expect(
        indexRevisions.some(
            (r) => r.id === "8a52bddbba1b9e5f72c440de381a9e8db6b98c36"
        )
    ).toBe(true);
    expect(
        indexRevisions.filter(
            (r) => r.id === "09f20827fed5f1f33c433873f062d950c3e45fed"
        )
    ).toHaveLength(1);

    const earlyPages = [
        page("index.md", "/"),
        page("tw-index.md", "/tw/"),
        page("1.md", "/1/"),
        page("tw-1.md", "/tw/1/"),
    ];
    expect(loader.months(earlyPages)).toEqual(
        expect.arrayContaining(["2025-07", "2025-08"])
    );
    const amendments = loader.amendments(earlyPages);
    const urlsFor = (id: string) =>
        amendments.find((entry) => entry.id === id)?.pages.map((p) => p.url);
    expect(urlsFor("8a52bddbba1b9e5f72c440de381a9e8db6b98c36")).toEqual(["/"]);
    expect(urlsFor("2b8ca2491df8417b3999b0b1c3b477dda90e9926")).toEqual([
        "/1/",
    ]);
    expect(urlsFor("e505e5e56ad4f879ab456c0a7e4219653da66a5f")).toEqual([
        "/tw/",
    ]);
    expect(urlsFor("84051b4e977a3e103113825511e21411430b857f")).toEqual([
        "/tw/1/",
    ]);
    expect(urlsFor("5ce5a224a921d8b6309975657d89fbecd17f668d")).toEqual([
        "/",
        "/1/",
        "/tw/",
        "/tw/1/",
    ]);
    expect(urlsFor("e7d21b634a21a1daf5cfbf78b93265f835328b4c")).toBeUndefined();
});

test("pages the ledger by month without listing month pages as amended", () => {
    // Given one source amended twice in September and once in August, and a month page built from the same source.
    const loader = createRecordLoader(
        ".",
        git({
            "a.md": `${b}\t2026-09-02T00:00:00Z\tLater\n${c}\t2026-09-01T00:00:00Z\tSame month\n${a}\t2026-08-31T23:00:00Z\tEarlier`,
        })
    );
    const archive = {
        ...page("a.md", "/ledger/2026-09/"),
        data: { ledger_month: "2026-09" },
    };
    const pages = [page("a.md", "/a/"), archive];
    // Then months are listed once, newest first, and only the real page is attributed.
    expect(loader.months(pages)).toEqual(["2026-09", "2026-08"]);
    expect(loader.amendments(pages).flatMap((entry) => entry.pages)).toEqual(
        Array(3).fill({ url: "/a/", title: "/a/" })
    );
});

test("merges pre-Jekyll HTML predecessors per page and deduplicates migration commits", () => {
    const m = "d".repeat(40);
    const d = "e".repeat(40);
    const f = "f".repeat(40);
    const loader = createRecordLoader(
        ".",
        git({
            "index.md": `${a}\t2025-09-08T00:00:00Z\tLater home\n${m}\t2025-09-06T19:35:55Z\tConvert to Jekyll`,
            "index.html": `${m}\t2025-09-06T19:35:55Z\tConvert to Jekyll\n${b}\t2025-07-13T19:39:13Z\tCreate index.html`,
            "tw-index.md": `${m}\t2025-09-06T19:35:55Z\tConvert to Jekyll`,
            "tw.html": `${m}\t2025-09-06T19:35:55Z\tConvert to Jekyll\n${c}\t2025-08-09T06:40:45Z\tCreate tw.html\n${d}\t2025-08-12T00:00:00Z\tShared tw`,
            "1.md": `${m}\t2025-09-06T19:35:55Z\tConvert to Jekyll`,
            "ch1.html": `${m}\t2025-09-06T19:35:55Z\tConvert to Jekyll\n${f}\t2025-08-07T16:18:12Z\t* ch1`,
            "tw-1.md": `${m}\t2025-09-06T19:35:55Z\tConvert to Jekyll`,
            "tw1.html": `${m}\t2025-09-06T19:35:55Z\tConvert to Jekyll\n${d}\t2025-08-12T00:00:00Z\tShared tw`,
        })
    );
    const home = { ...page("index.md", "/"), data: { title: "Home" } };
    const twHome = { ...page("tw-index.md", "/tw/"), data: { title: "首頁" } };
    const pack1 = { ...page("1.md", "/1/"), data: { title: "Pack 1" } };
    const twPack1 = { ...page("tw-1.md", "/tw/1/"), data: { title: "一" } };
    const pages = [home, twHome, pack1, twPack1];

    expect(recordSources(home)).toEqual(["index.md"]);
    expect(loader.summary(["index.md"])).toEqual({
        firstDate: "2025-07-13T19:39:13.000Z",
        amendedDate: "2025-09-08T00:00:00.000Z",
        count: 3,
    });
    expect(loader.summary(["tw-index.md"])).toEqual({
        firstDate: "2025-08-09T06:40:45.000Z",
        amendedDate: "2025-09-06T19:35:55.000Z",
        count: 3,
    });
    expect(loader.summary(["1.md"])).toEqual({
        firstDate: "2025-08-07T16:18:12.000Z",
        amendedDate: "2025-09-06T19:35:55.000Z",
        count: 2,
    });
    expect(loader.summary(["tw-1.md"])).toEqual({
        firstDate: "2025-08-12T00:00:00.000Z",
        amendedDate: "2025-09-06T19:35:55.000Z",
        count: 2,
    });

    const entries = loader.amendments(pages);
    expect(entries.map((entry) => entry.id)).toEqual([a, m, d, c, f, b]);
    expect(entries[1]?.pages).toEqual([
        { url: "/", title: "Home" },
        { url: "/1/", title: "Pack 1" },
        { url: "/tw/", title: "首頁" },
        { url: "/tw/1/", title: "一" },
    ]);
    expect(entries[2]?.pages).toEqual([
        { url: "/tw/", title: "首頁" },
        { url: "/tw/1/", title: "一" },
    ]);
    expect(entries[3]?.pages).toEqual([{ url: "/tw/", title: "首頁" }]);
    expect(entries[4]?.pages).toEqual([{ url: "/1/", title: "Pack 1" }]);
    expect(entries[5]?.pages).toEqual([{ url: "/", title: "Home" }]);
    expect(loader.months(pages)).toEqual(["2025-09", "2025-08", "2025-07"]);
});

test("handles a mapped source when its predecessor log is unavailable", () => {
    const loader = createRecordLoader(
        ".",
        git({
            "index.md": `${a}\t2025-09-06T19:35:55Z\tConvert to Jekyll`,
        })
    );
    expect(loader.summary(["index.md"])).toEqual({
        firstDate: "2025-09-06T19:35:55.000Z",
        amendedDate: "2025-09-06T19:35:55.000Z",
        count: 1,
    });
});

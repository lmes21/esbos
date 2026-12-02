export function normalizeTags(raw: string[]): string[] {
    const seen = new Set<string>();
    for (const item of raw) {
        const tag = item
            .trim()
            .replace(/^#+/, "")
            .toLowerCase()
            .replace(/\s+/g, "-");
        if (tag) seen.add(tag);
    }
    return [...seen];
}

export function parseTagInput(input: string): string[] {
    return normalizeTags(input.split(","));
}
import { describe, expect, it } from "vitest";
import { defaultQhseSections } from "@/lib/data/mock";

function qhseProgressFromSections() {
  const items = defaultQhseSections.flatMap((s) => s.items);
  const checked = items.filter((i) => i.checked).length;
  return items.length ? Math.round((checked / items.length) * 100) : 0;
}

function qhseCriticalPending() {
  return defaultQhseSections
    .flatMap((s) => s.items)
    .filter((i) => (i.severity === "critique" || i.severity === "bloquant") && !i.checked).length;
}

describe("QHSE helpers", () => {
  it("calcule une progression à 0% par défaut", () => {
    expect(qhseProgressFromSections()).toBe(0);
  });

  it("détecte des points critiques non cochés", () => {
    expect(qhseCriticalPending()).toBeGreaterThan(0);
  });
});

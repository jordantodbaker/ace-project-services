import { describe, expect, it } from "vitest";
import { buildReportOptions, selectReport } from "./reportOptions";

const company = {
  powerBiUrl: "https://overview",
  projects: [
    { id: 2, name: "South Yard", powerBiUrl: "https://south" },
    { id: 1, name: "North Tower", powerBiUrl: "https://north" },
    { id: 3, name: "No Report Yet", powerBiUrl: null },
  ],
};

describe("buildReportOptions", () => {
  it("lists the overview first, then projects with reports by name", () => {
    expect(buildReportOptions(company).map((o) => o.label)).toEqual([
      "Overview",
      "North Tower",
      "South Yard",
    ]);
  });

  it("omits the overview when the company has no report of its own", () => {
    const options = buildReportOptions({ ...company, powerBiUrl: null });
    expect(options.map((o) => o.key)).toEqual(["1", "2"]);
  });

  it("returns nothing for a missing company", () => {
    expect(buildReportOptions(null)).toEqual([]);
  });
});

describe("selectReport", () => {
  const options = buildReportOptions(company);

  it("selects the requested project", () => {
    expect(selectReport(options, "2")?.url).toBe("https://south");
  });

  it("falls back to the first report for an unknown or foreign project", () => {
    expect(selectReport(options, "999")?.key).toBe("overview");
    expect(selectReport(options, undefined)?.key).toBe("overview");
  });

  it("returns null when there are no reports", () => {
    expect(selectReport([], "1")).toBeNull();
  });
});

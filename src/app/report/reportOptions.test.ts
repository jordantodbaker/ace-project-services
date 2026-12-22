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
  it("lists the overview first, then every project by name", () => {
    expect(buildReportOptions(company).map((o) => o.label)).toEqual([
      "Overview",
      "No Report Yet",
      "North Tower",
      "South Yard",
    ]);
  });

  it("keeps projects without a report, with no url", () => {
    const option = buildReportOptions(company).find((o) => o.key === "3");
    expect(option?.url).toBeNull();
  });

  it("omits the overview when the company has no report of its own", () => {
    const options = buildReportOptions({ ...company, powerBiUrl: null });
    expect(options.map((o) => o.key)).toEqual(["3", "1", "2"]);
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

  it("defaults to the first option that has a report", () => {
    const noOverview = buildReportOptions({ ...company, powerBiUrl: null });
    expect(selectReport(noOverview, undefined)?.key).toBe("1");
  });

  it("still selects a project without a report when asked", () => {
    expect(selectReport(options, "3")?.url).toBeNull();
  });

  it("falls back to a reportless project when nothing has a report", () => {
    const none = buildReportOptions({
      powerBiUrl: null,
      projects: [{ id: 3, name: "No Report Yet", powerBiUrl: null }],
    });
    expect(selectReport(none, undefined)?.key).toBe("3");
  });

  it("returns null when there are no options", () => {
    expect(selectReport([], "1")).toBeNull();
  });
});

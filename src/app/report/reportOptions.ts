export type ReportOption = { key: string; label: string; url: string };

/**
 * The reports a company's users may open: the optional company-wide overview
 * first, then every assigned project that has a report configured.
 */
export function buildReportOptions(
  company: {
    powerBiUrl: string | null;
    projects: { id: number; name: string; powerBiUrl: string | null }[];
  } | null | undefined
): ReportOption[] {
  if (!company) return [];

  const options: ReportOption[] = [];
  if (company.powerBiUrl) {
    options.push({ key: "overview", label: "Overview", url: company.powerBiUrl });
  }

  [...company.projects]
    .filter((p) => !!p.powerBiUrl)
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((p) =>
      options.push({ key: String(p.id), label: p.name, url: p.powerBiUrl! })
    );

  return options;
}

/**
 * Picks the requested report, falling back to the first one. Only keys from
 * the user's own options can match, so a hand-edited `?project=` can't reach
 * another company's report.
 */
export function selectReport(
  options: ReportOption[],
  requested: string | undefined
): ReportOption | null {
  return options.find((o) => o.key === requested) ?? options[0] ?? null;
}

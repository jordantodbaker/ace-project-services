/** `url` is null for an assigned project whose report isn't set up yet. */
export type ReportOption = { key: string; label: string; url: string | null };

/**
 * What a company's users can choose between: the optional company-wide
 * overview first, then every assigned project by name. Projects without a
 * report are still listed, so users can see what they're assigned to.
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
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((p) =>
      options.push({ key: String(p.id), label: p.name, url: p.powerBiUrl || null })
    );

  return options;
}

/**
 * Picks the requested option. Otherwise it falls back to the first one that
 * has a report, then to the first option at all. Only keys from the user's own
 * options can match, so a hand-edited `?project=` can't reach another
 * company's report.
 */
export function selectReport(
  options: ReportOption[],
  requested: string | undefined
): ReportOption | null {
  return (
    options.find((o) => o.key === requested) ??
    options.find((o) => o.url) ??
    options[0] ??
    null
  );
}

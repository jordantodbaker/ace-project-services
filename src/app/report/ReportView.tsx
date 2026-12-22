import React from "react";
import Link from "next/link";
import { ReportOption } from "./reportOptions";

/**
 * Presentational report view. Receives the report list as props from the
 * `/report` server page, which resolves the *current* user's company on
 * every request.
 *
 * With more than one report, a row of links switches between them via
 * `?project=`, so each project's report has its own shareable URL.
 */
export default function ReportView({
  reports,
  selectedKey,
  companyName,
}: {
  reports: ReportOption[];
  selectedKey: string | null;
  companyName: string;
}) {
  const selected = reports.find((r) => r.key === selectedKey);

  if (!selected) {
    return (
      <div className="flex h-full w-full justify-center mt-20">
        <p className="text-xl text-neutral-500">
          No report configured for your organization yet.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center gap-4 mt-6 px-4">
      {reports.length > 1 && (
        <nav
          aria-label="Reports"
          className="flex w-[95vw] flex-wrap gap-2 border-b border-divider pb-3"
        >
          {reports.map((report) => {
            const isActive = report.key === selected.key;
            return (
              <Link
                key={report.key}
                href={`/report?project=${encodeURIComponent(report.key)}`}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "rounded-medium bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground"
                    : "rounded-medium px-4 py-1.5 text-sm font-medium text-default-600 hover:bg-default-100"
                }
              >
                {report.label}
              </Link>
            );
          })}
        </nav>
      )}
      <iframe
        // Remount when switching reports so the old one never lingers.
        key={selected.key}
        title={`${companyName} ${selected.label} Power BI Report`}
        className="w-[95vw] h-[85vh]"
        src={selected.url}
        allowFullScreen={true}
      ></iframe>
    </div>
  );
}

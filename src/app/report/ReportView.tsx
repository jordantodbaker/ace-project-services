import React from "react";
import Link from "next/link";
import { ReportOption } from "./reportOptions";

/**
 * Presentational report view. Receives the options as props from the
 * `/report` server page, which resolves the *current* user's company on
 * every request.
 *
 * A header always shows the company and a row of links, one per report or
 * project, with the current one highlighted. The links switch via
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
      <div className="flex w-[95vw] flex-wrap items-center gap-x-4 gap-y-2 border-b border-divider pb-3">
        {companyName && (
          <span className="text-lg font-semibold text-primary">
            {companyName}
          </span>
        )}
        <nav aria-label="Reports" className="flex flex-wrap gap-2">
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
      </div>
      {selected.url ? (
        <iframe
          // Remount when switching reports so the old one never lingers.
          key={selected.key}
          title={`${companyName} ${selected.label} Power BI Report`}
          className="w-[95vw] h-[85vh]"
          src={selected.url}
          allowFullScreen={true}
        ></iframe>
      ) : (
        <p className="mt-16 text-xl text-neutral-500">
          The report for {selected.label} hasn&apos;t been set up yet.
        </p>
      )}
    </div>
  );
}

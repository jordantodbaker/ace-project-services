import React from "react";
import ReportView from "./ReportView";
import { getCompany } from "@/app/actions/companyActions";
import { buildReportOptions, selectReport } from "./reportOptions";

// Resolve the current user's company here, on every request, so the report
// always reflects who is actually signed in (not stale layout/context state).
export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string | string[] }>;
}) {
  const [company, params] = await Promise.all([getCompany(), searchParams]);
  const requested = Array.isArray(params.project)
    ? params.project[0]
    : params.project;

  const reports = buildReportOptions(company);
  const selected = selectReport(reports, requested);

  return (
    <ReportView
      reports={reports}
      selectedKey={selected?.key ?? null}
      companyName={company?.name ?? ""}
    />
  );
}

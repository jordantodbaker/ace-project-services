import React from "react";
import { SecurityRole } from "@prisma/client";
import ReportView from "./ReportView";
import { getCompanies, getCompany } from "@/app/actions/companyActions";
import { getCurrentUser } from "@/auth";
import { buildReportOptions, selectReport } from "./reportOptions";

const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v;

// Resolve the current user's company here, on every request, so the report
// always reflects who is actually signed in (not stale layout/context state).
//
// Admins can view any client company's reports: `?company=<id>` picks it,
// defaulting to the first company. Everyone else only ever gets their own
// company; `?company=` is ignored for them.
export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{
    project?: string | string[];
    company?: string | string[];
  }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const isAdmin = user?.securityRole === SecurityRole.ADMIN;

  let company;
  let companies: { id: number; name: string }[] | undefined;
  if (isAdmin) {
    // getCompanies is admin-gated and already includes each company's projects.
    const all = await getCompanies();
    const requestedId = Number(first(params.company));
    company = all.find((c) => c.id === requestedId) ?? all[0];
    companies = all.map((c) => ({ id: c.id, name: c.name }));
  } else {
    company = await getCompany();
  }

  const reports = buildReportOptions(company);
  const selected = selectReport(reports, first(params.project));

  return (
    <ReportView
      reports={reports}
      selectedKey={selected?.key ?? null}
      companyName={company?.name ?? ""}
      companies={companies}
      companyId={isAdmin ? company?.id : undefined}
    />
  );
}

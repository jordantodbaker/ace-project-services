"use client";

import React from "react";
import { useRouter } from "next/navigation";

/**
 * Admin-only company switcher for the report page. Choosing a company
 * navigates to `/report?company=<id>`; the server page checks the user is
 * an admin before honouring it.
 */
export default function CompanyPicker({
  companies,
  selectedId,
}: {
  companies: { id: number; name: string }[];
  selectedId: number;
}) {
  const router = useRouter();

  return (
    <label className="flex items-center gap-2 text-sm text-default-600">
      Company
      <select
        aria-label="Company"
        className="rounded-medium border-2 border-default-200 bg-white px-3 py-1.5 text-base font-semibold text-primary hover:border-default-400 focus:border-primary focus:outline-none"
        value={selectedId}
        onChange={(e) => router.push(`/report?company=${e.target.value}`)}
      >
        {companies.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}

import React from "react";
import Projects from "./Projects";
import { getProjectsWithCompanies } from "@/app/actions/projectActions";
import { getCompaniesWithUsers } from "@/app/actions/companyActions";

export default async function AdminProjectsPage() {
  const [projects, companies] = await Promise.all([
    getProjectsWithCompanies(),
    getCompaniesWithUsers(),
  ]);

  return (
    <div className="flex h-full w-full">
      <Projects
        projects={projects}
        companies={companies.map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}

import React from "react";
import Companies from "./Companies";
import { getCompanies } from "../../actions/companyActions";
import { getProjects } from "@/app/actions/projectActions";

export default async function AdminPage() {
  const [companies, projects] = await Promise.all([
    getCompanies(),
    getProjects(),
  ]);
  return (
    <div className="flex h-full w-full">
      <Companies companies={companies} projects={projects} />
    </div>
  );
}

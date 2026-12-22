"use server";

import { getCurrentUser } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin, notAuthorized } from "@/lib/authz";
import { CompanyAccount, Prisma, Project } from "@prisma/client";

// Shared shape for company reads. Roles, `workforcePlans` and `headcounts`
// were intentionally dropped — nothing in the app reads them.
const companyInclude = {
  projects: true,
} satisfies Prisma.CompanyAccountInclude;

export async function getCompanies() {
  if (!(await isAdmin())) return [];

  return await prisma.companyAccount.findMany({
    where: { companyCode: { not: "ACE" } },
    include: companyInclude,
  });
}

export async function getCompany() {
  const user = await getCurrentUser();
  const companyId = user?.companyId;

  // Guard against `where: { id: undefined }`, which Prisma treats as "no
  // filter" and would return an arbitrary company instead of the user's own.
  const company = companyId
    ? await prisma.companyAccount.findFirst({
        where: { id: companyId },
        include: companyInclude,
      })
    : null;

  return [company].filter((c) => !!c)[0];
}

export async function getCompaniesWithUsers() {
  if (!(await isAdmin())) return [];

  const companies = await prisma.companyAccount.findMany({
    include: { users: true },
  });

  return companies.filter((c) => !!c);
}

export async function saveCompany(company: CompanyAccount, projects: Project[]) {
  if (!(await isAdmin())) return notAuthorized;

  try {
    const data = {
      name: company.name,
      companyCode: company.companyCode,
      powerBiUrl: company.powerBiUrl,
    };
    const projectIds = projects.map((p) => ({ id: p.id }));

    if (company.id === 0) {
      await prisma.companyAccount.create({
        data: { ...data, projects: { connect: projectIds } },
      });
    } else {
      await prisma.companyAccount.update({
        where: { id: company.id },
        data: { ...data, projects: { set: projectIds } },
      });
    }
    return { status: "success", data: "Company Saved" };
  } catch (error) {
    console.error(error);
    return { status: "error", error: "Something went wrong" };
  }
}

export async function deleteCompany(company: CompanyAccount) {
  if (!(await isAdmin())) return notAuthorized;

  try {
    await prisma.companyAccount.delete({ where: { id: company.id } });
    return { status: "success", data: "Company Delete" };
  } catch (error) {
    console.error(error);
    return {
      status: "error",
      error: "Delete failed. Does this company still have users or records?",
    };
  }
}

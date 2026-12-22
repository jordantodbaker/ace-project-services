"use server";

import { prisma } from "@/lib/prisma";
import { SecurityRole } from "@prisma/client";
import { getCurrentUser } from "@/auth";
import { emptyProject } from "@/lib/schemas/defaultModels";
import { ProjectWithCompanies } from "@/lib/types";
import { isAdmin, notAuthorized } from "@/lib/authz";

export async function getProjects() {
  const user = await getCurrentUser();

  // Admins see every project — no need to first load the company account
  // (the old code fetched it and then threw it away).
  if (user?.securityRole === SecurityRole.ADMIN) {
    return prisma.project.findMany();
  }

  // Guard against `where: { id: undefined }` (Prisma treats it as no filter).
  if (!user?.companyId) return [emptyProject];

  const companyAccount = await prisma.companyAccount.findFirst({
    where: { id: user.companyId },
    include: { projects: true },
  });

  return companyAccount?.projects ?? [emptyProject];
}

/** Every project with the companies it is assigned to, for the admin page. */
export async function getProjectsWithCompanies(): Promise<
  ProjectWithCompanies[]
> {
  if (!(await isAdmin())) return [];

  return prisma.project.findMany({
    include: { companyAccounts: { select: { id: true, name: true } } },
    orderBy: { name: "asc" },
  });
}

export async function saveProject({
  id,
  name,
  code,
  powerBiUrl,
  companyIds,
}: {
  id: number;
  name: string;
  code: string;
  powerBiUrl: string | null;
  companyIds: number[];
}): Promise<ActionResult<string>> {
  if (!(await isAdmin())) {
    return notAuthorized;
  }

  const trimmedName = name.trim();
  const trimmedCode = code.trim();
  if (!trimmedName || !trimmedCode) {
    return { status: "error", error: "Project name and code are required." };
  }

  const data = {
    name: trimmedName,
    code: trimmedCode,
    powerBiUrl: powerBiUrl?.trim() || null,
  };
  const companies = companyIds.map((companyId) => ({ id: companyId }));

  try {
    if (id === 0) {
      await prisma.project.create({
        data: { ...data, companyAccounts: { connect: companies } },
      });
    } else {
      await prisma.project.update({
        where: { id },
        data: { ...data, companyAccounts: { set: companies } },
      });
    }
    return { status: "success", data: "Project saved" };
  } catch (error) {
    console.error(error);
    // P2002 is Prisma's unique-constraint violation: only then is the code
    // really taken. Anything else is a different failure; don't blame the code.
    const isDuplicateCode = (error as { code?: string })?.code === "P2002";
    return {
      status: "error",
      error: isDuplicateCode
        ? `Project code "${trimmedCode}" is already in use.`
        : "Could not save project. Please try again.",
    };
  }
}

export async function deleteProject(id: number): Promise<ActionResult<string>> {
  if (!(await isAdmin())) {
    return notAuthorized;
  }

  try {
    await prisma.project.delete({ where: { id } });
    return { status: "success", data: "Project deleted" };
  } catch (error) {
    console.error(error);
    return {
      status: "error",
      error: "Could not delete project. It may still have workforce plans.",
    };
  }
}

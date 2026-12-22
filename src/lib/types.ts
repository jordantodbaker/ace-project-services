import { CompanyAccount, Project, User } from "@prisma/client";

export type CompanyWithUsers = CompanyAccount & { users: User[] };

export type ProjectWithCompanies = Project & {
  companyAccounts: Pick<CompanyAccount, "id" | "name">[];
};

export type Company = CompanyAccount & { projects: Project[] };

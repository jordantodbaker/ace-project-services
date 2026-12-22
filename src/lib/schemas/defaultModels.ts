import { Project, SecurityRole, User } from "@prisma/client";
import { Company } from "../types";

export const emptyProject = {
  id: 0,
  name: "",
  code: "",
  powerBiUrl: null,
} as Project;

export const emptyUser = {
  id: 0,
  name: "",
  email: "",
  securityRole: SecurityRole.USER,
  companyId: 0,
  hasTakenWFPTour: false,
} as User;

export const emptyCompany = {
  id: 0,
  name: "",
  companyCode: "",
  powerBiUrl: null,
  projects: [],
} as Company;

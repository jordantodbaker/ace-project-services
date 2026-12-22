import { describe, expect, it, vi, beforeEach } from "vitest";
import { emptyProject } from "@/lib/schemas/defaultModels";

const { mockPrisma, mockGetCurrentUser } = vi.hoisted(() => ({
  mockPrisma: {
    project: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    companyAccount: { findFirst: vi.fn() },
  },
  mockGetCurrentUser: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));
vi.mock("@/auth", () => ({ getCurrentUser: mockGetCurrentUser }));

import {
  getProjects,
  getProjectsWithCompanies,
  saveProject,
  deleteProject,
} from "./projectActions";

const admin = { securityRole: "ADMIN", companyId: 1 };
const regularUser = { securityRole: "USER", companyId: 21 };

beforeEach(() => vi.clearAllMocks());

describe("getProjects", () => {
  it("returns every project for admins", async () => {
    const all = [{ id: 1 }, { id: 2 }];
    mockGetCurrentUser.mockResolvedValue({ securityRole: "ADMIN", companyId: 1 });
    mockPrisma.project.findMany.mockResolvedValue(all);

    expect(await getProjects()).toBe(all);
    expect(mockPrisma.companyAccount.findFirst).not.toHaveBeenCalled();
  });

  it("returns the empty placeholder when there is no company", async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    expect(await getProjects()).toEqual([emptyProject]);
  });

  it("returns the user's company projects for a regular user", async () => {
    const projects = [{ id: 9, name: "Proj" }];
    mockGetCurrentUser.mockResolvedValue({ securityRole: "USER", companyId: 21 });
    mockPrisma.companyAccount.findFirst.mockResolvedValue({ projects });

    expect(await getProjects()).toBe(projects);
  });
});

describe("getProjectsWithCompanies", () => {
  it("returns nothing to non-admins", async () => {
    mockGetCurrentUser.mockResolvedValue(regularUser);
    expect(await getProjectsWithCompanies()).toEqual([]);
    expect(mockPrisma.project.findMany).not.toHaveBeenCalled();
  });
});

describe("saveProject", () => {
  const input = {
    id: 0,
    name: " North Tower ",
    code: " NT-01 ",
    powerBiUrl: "  ",
    companyIds: [4, 5],
  };

  it("refuses non-admins", async () => {
    mockGetCurrentUser.mockResolvedValue(regularUser);
    const res = await saveProject(input);
    expect(res).toEqual({ status: "error", error: "Not authorized" });
    expect(mockPrisma.project.create).not.toHaveBeenCalled();
  });

  it("requires a name and code", async () => {
    mockGetCurrentUser.mockResolvedValue(admin);
    const res = await saveProject({ ...input, name: " " });
    expect(res.status).toBe("error");
    expect(mockPrisma.project.create).not.toHaveBeenCalled();
  });

  it("creates a project, trimming input and storing a blank URL as null", async () => {
    mockGetCurrentUser.mockResolvedValue(admin);
    mockPrisma.project.create.mockResolvedValue({});

    const res = await saveProject(input);

    expect(res.status).toBe("success");
    expect(mockPrisma.project.create).toHaveBeenCalledWith({
      data: {
        name: "North Tower",
        code: "NT-01",
        powerBiUrl: null,
        companyAccounts: { connect: [{ id: 4 }, { id: 5 }] },
      },
    });
  });

  it("updates a project and replaces its company assignments", async () => {
    mockGetCurrentUser.mockResolvedValue(admin);
    mockPrisma.project.update.mockResolvedValue({});

    await saveProject({ ...input, id: 9, powerBiUrl: "https://report", companyIds: [4] });

    expect(mockPrisma.project.update).toHaveBeenCalledWith({
      where: { id: 9 },
      data: {
        name: "North Tower",
        code: "NT-01",
        powerBiUrl: "https://report",
        companyAccounts: { set: [{ id: 4 }] },
      },
    });
  });

  it("says the code is in use only for a unique-constraint error", async () => {
    mockGetCurrentUser.mockResolvedValue(admin);
    mockPrisma.project.create.mockRejectedValue(
      Object.assign(new Error("Unique constraint failed"), { code: "P2002" })
    );
    const result = await saveProject(input);
    expect(result.status).toBe("error");
    expect(result.status === "error" && result.error).toMatch(/already in use/);
  });

  it("does not blame the code for other save failures", async () => {
    mockGetCurrentUser.mockResolvedValue(admin);
    mockPrisma.project.create.mockRejectedValue(new Error("Unknown argument"));
    const result = await saveProject(input);
    expect(result.status).toBe("error");
    expect(result.status === "error" && result.error).not.toMatch(/in use/);
  });
});

describe("deleteProject", () => {
  it("refuses non-admins", async () => {
    mockGetCurrentUser.mockResolvedValue(regularUser);
    expect((await deleteProject(9)).status).toBe("error");
    expect(mockPrisma.project.delete).not.toHaveBeenCalled();
  });

  it("deletes the project by id", async () => {
    mockGetCurrentUser.mockResolvedValue(admin);
    mockPrisma.project.delete.mockResolvedValue({});
    expect((await deleteProject(9)).status).toBe("success");
    expect(mockPrisma.project.delete).toHaveBeenCalledWith({ where: { id: 9 } });
  });
});

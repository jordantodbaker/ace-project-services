import { describe, expect, it, vi, beforeEach } from "vitest";

const { mockGetCurrentUser, mockGetCompanies, mockGetCompany } = vi.hoisted(
  () => ({
    mockGetCurrentUser: vi.fn(),
    mockGetCompanies: vi.fn(),
    mockGetCompany: vi.fn(),
  })
);

vi.mock("@/auth", () => ({ getCurrentUser: mockGetCurrentUser }));
vi.mock("@/app/actions/companyActions", () => ({
  getCompanies: mockGetCompanies,
  getCompany: mockGetCompany,
}));

import ReportPage from "./page";

const acme = {
  id: 4,
  name: "Acme",
  powerBiUrl: "https://acme",
  projects: [],
};
const haskell = {
  id: 5,
  name: "Haskell",
  powerBiUrl: null,
  projects: [{ id: 9, name: "North Tower", powerBiUrl: "https://north" }],
};

const renderPage = async (params: Record<string, string>) =>
  (await ReportPage({ searchParams: Promise.resolve(params) })).props;

beforeEach(() => vi.clearAllMocks());

describe("ReportPage", () => {
  it("shows a regular user only their own company, ignoring ?company=", async () => {
    mockGetCurrentUser.mockResolvedValue({ securityRole: "USER", companyId: 4 });
    mockGetCompany.mockResolvedValue(acme);

    const props = await renderPage({ company: "5" });

    expect(mockGetCompanies).not.toHaveBeenCalled();
    expect(props.companyName).toBe("Acme");
    expect(props.companies).toBeUndefined();
    expect(props.companyId).toBeUndefined();
  });

  it("shows admins the requested company with a company list", async () => {
    mockGetCurrentUser.mockResolvedValue({ securityRole: "ADMIN", companyId: 1 });
    mockGetCompanies.mockResolvedValue([acme, haskell]);

    const props = await renderPage({ company: "5" });

    expect(props.companyName).toBe("Haskell");
    expect(props.companyId).toBe(5);
    expect(props.companies).toEqual([
      { id: 4, name: "Acme" },
      { id: 5, name: "Haskell" },
    ]);
    expect(props.selectedKey).toBe("9");
  });

  it("defaults admins to the first company", async () => {
    mockGetCurrentUser.mockResolvedValue({ securityRole: "ADMIN", companyId: 1 });
    mockGetCompanies.mockResolvedValue([acme, haskell]);

    const props = await renderPage({ company: "999" });

    expect(props.companyName).toBe("Acme");
    expect(props.selectedKey).toBe("overview");
  });
});

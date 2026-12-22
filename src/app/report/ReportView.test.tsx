import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));

import ReportView from "./ReportView";

const reports = [
  { key: "overview", label: "Overview", url: "https://app.powerbi.com/view?r=abc" },
  { key: "7", label: "North Tower", url: "https://app.powerbi.com/view?r=north" },
];

describe("ReportView", () => {
  it("shows the empty state when there are no reports", () => {
    render(<ReportView reports={[]} selectedKey={null} companyName="Grand Sierra" />);
    expect(
      screen.getByText(/no report configured for your organization/i)
    ).toBeInTheDocument();
    expect(screen.queryByTitle(/power bi report/i)).not.toBeInTheDocument();
  });

  it("shows the company and the current report even when there is only one", () => {
    render(
      <ReportView
        reports={[reports[0]]}
        selectedKey="overview"
        companyName="Grand Sierra"
      />
    );

    const iframe = screen.getByTitle("Grand Sierra Overview Power BI Report");
    expect(iframe).toHaveAttribute("src", reports[0].url);
    expect(screen.getByText("Grand Sierra")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("explains when the selected project has no report yet", () => {
    render(
      <ReportView
        reports={[...reports, { key: "9", label: "South Yard", url: null }]}
        selectedKey="9"
        companyName="Haskell"
      />
    );

    expect(
      screen.getByText(/report for south yard hasn't been set up yet/i)
    ).toBeInTheDocument();
    expect(screen.queryByTitle(/power bi report/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "South Yard" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("shows the selected project's report and links to the others", () => {
    render(<ReportView reports={reports} selectedKey="7" companyName="Haskell" />);

    expect(
      screen.getByTitle("Haskell North Tower Power BI Report")
    ).toHaveAttribute("src", reports[1].url);
    expect(screen.getByRole("link", { name: "North Tower" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "href",
      "/report?project=overview"
    );
  });
});

describe("ReportView (admin)", () => {
  const companies = [
    { id: 4, name: "Grand Sierra" },
    { id: 5, name: "Haskell" },
  ];

  it("lets admins switch company", () => {
    render(
      <ReportView
        reports={reports}
        selectedKey="overview"
        companyName="Haskell"
        companies={companies}
        companyId={5}
      />
    );

    const picker = screen.getByRole("combobox", { name: "Company" });
    expect(picker).toHaveValue("5");
    fireEvent.change(picker, { target: { value: "4" } });
    expect(mockPush).toHaveBeenCalledWith("/report?company=4");
  });

  it("keeps the company in the project links", () => {
    render(
      <ReportView
        reports={reports}
        selectedKey="overview"
        companyName="Haskell"
        companies={companies}
        companyId={5}
      />
    );

    expect(screen.getByRole("link", { name: "North Tower" })).toHaveAttribute(
      "href",
      "/report?company=5&project=7"
    );
  });

  it("keeps the picker when the company has nothing to show", () => {
    render(
      <ReportView
        reports={[]}
        selectedKey={null}
        companyName="Grand Sierra"
        companies={companies}
        companyId={4}
      />
    );

    expect(screen.getByRole("combobox", { name: "Company" })).toBeInTheDocument();
    expect(
      screen.getByText(/grand sierra has no reports or projects set up yet/i)
    ).toBeInTheDocument();
  });
});

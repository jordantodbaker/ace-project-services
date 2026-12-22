import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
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

  it("renders a single report without a switcher", () => {
    render(
      <ReportView
        reports={[reports[0]]}
        selectedKey="overview"
        companyName="Grand Sierra"
      />
    );

    const iframe = screen.getByTitle("Grand Sierra Overview Power BI Report");
    expect(iframe).toHaveAttribute("src", reports[0].url);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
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

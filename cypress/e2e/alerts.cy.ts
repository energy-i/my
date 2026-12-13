const timestamp = "2026-12-13T03:30:00.000Z";
const future = "2099-01-01T00:00:00.000Z";
const site = { id: "site-1", name: "Denham Grove Hotel" };
const baseAlert = {
  description: "Consumption compared with its historical baseline.",
  type: "ALERT",
  dismissedAt: null,
  createdAt: timestamp,
  updatedAt: timestamp,
  siteId: site.id,
  site,
};
const alerts = [
  {
    ...baseAlert,
    id: "active",
    title: "Active consumption alert",
    status: "ACTIVE",
    snoozedUntil: null,
    resolvedAt: null,
  },
  {
    ...baseAlert,
    id: "opportunity",
    title: "Reduce overnight consumption",
    type: "OPPORTUNITY",
    status: "ACTIVE",
    snoozedUntil: null,
    resolvedAt: null,
  },
  {
    ...baseAlert,
    id: "snoozed",
    title: "Snoozed consumption alert",
    status: "ACTIVE",
    snoozedUntil: future,
    resolvedAt: null,
  },
  {
    ...baseAlert,
    id: "resolved",
    title: "Consumption returned to normal",
    status: "RESOLVED",
    snoozedUntil: future,
    resolvedAt: timestamp,
  },
];

describe("Alerts - lifecycle and type filters", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/api/organisation", {
      organisation: {
        id: "org-1",
        name: "Energy Corp",
        email: null,
        address: null,
        createdAt: timestamp,
        updatedAt: timestamp,
        sites: [{ ...site, tier: "OPTIMISE" }],
      },
    });
    cy.intercept("GET", "**/api/alerts?*", (req) => {
      const query = new URL(req.url).searchParams;
      const status = query.get("status") ?? "ACTIVE";
      const snoozedOnly = query.get("snoozedOnly") === "true";
      const types = query.get("type")?.split(",") ?? [];
      const filtered = alerts.filter(
        (alert) =>
          alert.status === status &&
          (types.length === 0 || types.includes(alert.type)) &&
          (status === "RESOLVED" ||
            (snoozedOnly
              ? alert.snoozedUntil !== null
              : alert.snoozedUntil === null)),
      );
      req.reply({
        alerts: filtered,
        pagination: {
          page: Number(query.get("page") ?? 1),
          pageSize: 25,
          total: filtered.length,
          totalPages: 1,
        },
      });
    }).as("alerts");
  });

  it("switches between active, snoozed and resolved alerts and shows the resolved badge", () => {
    cy.visit("/alerts");
    cy.wait("@alerts");
    cy.contains('[role="tab"]', /^All$/).should(
      "have.attr",
      "aria-selected",
      "true",
    );
    cy.contains('[role="alert"]', "Active consumption alert").should(
      "be.visible",
    );
    cy.get('[role="alert"]').contains("Resolved").should("not.exist");

    cy.contains('[role="tab"]', "Snoozed").click();
    cy.contains('[role="alert"]', "Snoozed consumption alert").should(
      "be.visible",
    );
    cy.contains("Active consumption alert").should("not.exist");

    cy.contains('[role="tab"]', "Resolved").click();
    cy.contains('[role="tab"]', "Resolved").should(
      "have.attr",
      "aria-selected",
      "true",
    );
    cy.contains('[role="alert"]', "Consumption returned to normal")
      .should("be.visible")
      .within(() => cy.contains("Resolved").should("be.visible"));
    cy.contains("Snoozed consumption alert").should("not.exist");
    cy.location("search").should("contain", "view=resolved");

    cy.contains('[role="tab"]', "Active").click();
    cy.contains('[role="alert"]', "Active consumption alert").should(
      "be.visible",
    );
    cy.contains("Consumption returned to normal").should("not.exist");
  });

  it("selects only one type, resets pagination, and clears the filter with All", () => {
    cy.visit("/alerts?type=%5B%22ALERT%22%2C%22INSIGHT%22%5D&page=2");
    cy.wait("@alerts").then(({ request }) => {
      expect(new URL(request.url).searchParams.getAll("type")).to.deep.equal([
        "ALERT",
      ]);
    });
    cy.contains('[role="tab"]', /^Alerts$/).should(
      "have.attr",
      "aria-selected",
      "true",
    );

    cy.contains('[role="tab"]', /^Opportunities$/).click();
    cy.wait("@alerts").then(({ request }) => {
      const query = new URL(request.url).searchParams;
      expect(query.getAll("type")).to.deep.equal(["OPPORTUNITY"]);
      expect(query.get("page")).to.equal("1");
    });
    cy.get('[aria-label="Filter by type"] [aria-selected="true"]').should(
      "have.text",
      "Opportunities",
    );
    cy.contains('[role="alert"]', "Reduce overnight consumption").should(
      "be.visible",
    );
    cy.contains("Active consumption alert").should("not.exist");

    cy.contains('[role="tab"]', /^All$/).click();
    cy.wait("@alerts").then(({ request }) => {
      expect(new URL(request.url).searchParams.has("type")).to.equal(false);
    });
    cy.contains('[role="alert"]', "Active consumption alert").should(
      "be.visible",
    );
    cy.contains('[role="alert"]', "Reduce overnight consumption").should(
      "be.visible",
    );
  });

  it("supports a resolved deep link and resets pagination while preserving the type filter", () => {
    cy.visit("/alerts?view=resolved&type=%5B%22ALERT%22%5D&page=2");
    cy.contains('[role="alert"]', "Consumption returned to normal").should(
      "be.visible",
    );
    cy.wait("@alerts").then(({ request }) => {
      const query = new URL(request.url).searchParams;
      expect(query.get("status")).to.equal("RESOLVED");
      expect(query.get("type")).to.equal("ALERT");
      expect(query.get("page")).to.equal("2");
    });

    cy.contains('[role="tab"]', "Active").click();
    cy.wait("@alerts").then(({ request }) => {
      const query = new URL(request.url).searchParams;
      expect(query.get("status")).to.equal("ACTIVE");
      expect(query.get("type")).to.equal("ALERT");
      expect(query.get("page")).to.equal("1");
    });
    cy.contains('[role="alert"]', "Active consumption alert").should(
      "be.visible",
    );
  });
});

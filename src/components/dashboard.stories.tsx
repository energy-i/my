import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { alerts, sites } from "../../.storybook/fixtures";
import { Dashboard } from "./dashboard";
import { SidebarProvider } from "./ui/sidebar";

const meta = {
  title: "Components/Dashboard",
  component: Dashboard,
  args: {
    sites,
    alerts: [alerts[2], alerts[1], alerts[0]],
    hasAlertsAccess: true,
  },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <SidebarProvider>
        <main className="flex min-w-0 flex-1 flex-col">
          <Story />
        </main>
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof Dashboard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rows = within(canvas.getByRole("table")).getAllByRole("row");
    await expect(
      within(rows[1]).getByRole("link", { name: sites[1].name }),
    ).toBeVisible();
    await expect(canvas.getAllByRole("alert")[0]).toHaveTextContent(
      alerts[0].title,
    );
  },
};

export const NoSites: Story = {
  args: { sites: [], alerts: [], hasAlertsAccess: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Welcome to Energy-i")).toBeVisible();
    await expect(canvas.queryByRole("table")).not.toBeInTheDocument();
  },
};

export const NoAlerts: Story = {
  args: { alerts: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText(
        "No active alerts. Nothing needs your attention right now.",
      ),
    ).toBeVisible();
    await expect(
      canvas.queryByText(/Alerts is an Optimise-tier feature/),
    ).not.toBeInTheDocument();
    await expect(
      canvas.queryByText("Sample: Unusually high overnight consumption"),
    ).not.toBeInTheDocument();
  },
};

export const AlertsLocked: Story = {
  args: {
    sites: sites.map((site) => ({ ...site, tier: "MONITOR" })),
    alerts: [],
    hasAlertsAccess: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText(/Alerts is an Optimise-tier feature/),
    ).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: "Snooze" }),
    ).not.toBeInTheDocument();
    const preview = canvas
      .getByText("Sample: Unusually high overnight consumption")
      .closest("[inert]");
    await expect(preview).toHaveAttribute("aria-hidden", "true");
    await expect(canvas.getAllByRole("alert")).toHaveLength(1);
  },
};

export const MissingSiteMetrics: Story = {
  args: { sites: sites.map((site) => ({ ...site, area: null, eac: null })) },
};

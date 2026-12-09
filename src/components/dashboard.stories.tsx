import { PostHogProvider } from "@posthog/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PostHog } from "posthog-js";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { alerts, sites } from "../../.storybook/fixtures";
import { Dashboard } from "./dashboard";
import { SidebarProvider } from "./ui/sidebar";

// Never initialise this client: support interactions must not contact PostHog.
const supportClient = new PostHog();
supportClient.config.token = "storybook";
const openChat = fn<typeof supportClient.conversations.open>();
const sendMessage = fn<typeof supportClient.conversations.sendMessage>();
const isChatAvailable = fn<typeof supportClient.conversations.isAvailable>();
supportClient.conversations.open = openChat;
supportClient.conversations.sendMessage = sendMessage;
supportClient.conversations.isAvailable = isChatAvailable;

const meta = {
  title: "Components/Dashboard",
  component: Dashboard,
  args: {
    sites,
    alerts: [alerts[2], alerts[1], alerts[0]],
    hasAlertsAccess: true,
  },
  parameters: { layout: "fullscreen" },
  beforeEach: () => {
    openChat.mockClear();
    isChatAvailable.mockReset().mockReturnValue(true);
    sendMessage.mockReset().mockResolvedValue({
      ticket_id: "storybook-upgrade",
      message_id: "storybook-upgrade-message",
      ticket_status: "open",
      created_at: "2026-12-01T00:00:00.000Z",
      unread_count: 0,
    });
  },
  decorators: [
    (Story) => (
      <PostHogProvider client={supportClient}>
        <SidebarProvider>
          <main className="flex min-w-0 flex-1 flex-col">
            <Story />
          </main>
        </SidebarProvider>
      </PostHogProvider>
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
    await expect(
      canvas.queryByRole("button", { name: "Speak to us" }),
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
    await expect(
      canvas.getByRole("button", { name: "Speak to us" }),
    ).toBeVisible();
  },
};

export const UpgradeEnquiry: Story = {
  args: AlertsLocked.args,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Speak to us" }));
    await waitFor(() =>
      expect(sendMessage).toHaveBeenCalledWith(
        "Hi, I'd like to upgrade to the Optimise tier to unlock alerts, opportunities, and insights.",
      ),
    );
    await expect(openChat).toHaveBeenCalledTimes(1);
    await expect(sendMessage).toHaveBeenCalledTimes(1);
    await expect(
      canvas.getByRole("button", { name: "Speak to us" }),
    ).toBeEnabled();
  },
};

export const UpgradeEnquiryError: Story = {
  args: AlertsLocked.args,
  beforeEach: () => {
    sendMessage.mockResolvedValue(null);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Speak to us" }));
    const notifications = within(canvasElement.ownerDocument.body);
    await waitFor(() =>
      expect(
        notifications.getByText("We couldn't send your upgrade enquiry."),
      ).toBeVisible(),
    );
    await expect(
      canvas.getByRole("button", { name: "Speak to us" }),
    ).toBeEnabled();
  },
};

export const MissingSiteMetrics: Story = {
  args: { sites: sites.map((site) => ({ ...site, area: null, eac: null })) },
};

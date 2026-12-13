import type { Meta, StoryObj } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { alerts } from "../../.storybook/fixtures";
import { AlertsList } from "./alerts-list";

const meta = {
  title: "Components/AlertsList",
  component: AlertsList,
  args: { alerts },
} satisfies Meta<typeof AlertsList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Snoozed: Story = {
  args: {
    alerts: alerts.map((alert) => ({
      ...alert,
      snoozedUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    })),
  },
};

export const PerSite: Story = {
  args: {
    alerts: alerts.map((alert) => ({ ...alert, site: undefined })),
  },
};

export const Resolved: Story = {
  args: {
    alerts: [
      {
        ...alerts[0],
        status: "RESOLVED",
        resolvedAt: new Date().toISOString(),
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Resolved")).toBeVisible();
  },
};

export const Empty: Story = { args: { alerts: [] } };

export const Snooze: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole("button", { name: "Snooze" })[0]);
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).getByText(
          "Snoozed for 24 hours",
        ),
      ).toBeVisible(),
    );
  },
};

export const RequestError: Story = {
  parameters: {
    msw: [
      http.patch("/api/alerts/:id", () =>
        HttpResponse.json(
          { message: "Unable to update alert" },
          { status: 500 },
        ),
      ),
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getAllByRole("button", { name: "Dismiss" })[0],
    );
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).getByText(
          "Failed to dismiss alert",
        ),
      ).toBeVisible(),
    );
  },
};

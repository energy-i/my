import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { user } from "../../.storybook/fixtures";
import { NavUser } from "./nav-user";
import { Sidebar, SidebarProvider } from "./ui/sidebar";

const meta = {
  title: "Components/NavUser",
  component: NavUser,
  args: { user },
  decorators: [
    (Story) => (
      <SidebarProvider className="min-h-0">
        <Sidebar collapsible="none">
          <Story />
        </Sidebar>
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof NavUser>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const OpenMenu: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: /Alex Taylor/ }),
    );
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).getByRole("menuitem", {
          name: "Log out",
        }),
      ).toBeVisible(),
    );
  },
};
export const LongNames: Story = {
  args: {
    user: {
      ...user,
      name: "Alexandra Taylor-Smith",
      organisation: {
        ...user.organisation,
        name: "Example Renewable Energy Management",
      },
    },
  },
};

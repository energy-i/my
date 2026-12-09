import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { user } from "../../.storybook/fixtures";
import { NavMain } from "./nav-main";
import { Sidebar, SidebarProvider } from "./ui/sidebar";

const meta = {
  title: "Components/NavMain",
  component: NavMain,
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
} satisfies Meta<typeof NavMain>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Admin: Story = {};
export const Member: Story = {
  args: { user: { ...user, role: "USER" } },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByRole("link", { name: "Admin" }),
    ).not.toBeInTheDocument();
  },
};

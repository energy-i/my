import type { Meta, StoryObj } from "@storybook/react-vite";

import { user } from "../../.storybook/fixtures";
import { AppSidebar } from "./app-sidebar";
import { SidebarProvider, SidebarTrigger } from "./ui/sidebar";

const meta = {
  title: "Components/AppSidebar",
  component: AppSidebar,
  args: { user },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <SidebarProvider>
        <Story />
        <main className="flex-1 p-4">
          <SidebarTrigger />
          <p className="mt-4 text-sm text-muted-foreground">
            Toggle the sidebar or resize the viewport to preview mobile
            navigation.
          </p>
        </main>
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof AppSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Admin: Story = {};
export const Member: Story = {
  args: { user: { ...user, role: "USER" } },
};

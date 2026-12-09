import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchXIcon } from "lucide-react";

import { ErrorPage, NotFoundPage, StatusPage } from "./status-page";

const meta = {
  title: "Components/StatusPage",
  component: StatusPage,
  parameters: { layout: "fullscreen" },
  args: {
    code: "404",
    title: "Page not found",
    description:
      "The page you are looking for doesn't exist or has been moved.",
    Icon: SearchXIcon,
  },
} satisfies Meta<typeof StatusPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NotFound: Story = { render: () => <NotFoundPage /> };
export const ServerError: Story = { render: () => <ErrorPage /> };
export const WithErrorDetails: Story = {
  render: () => (
    <ErrorPage error={new Error("Unable to load site consumption.")} />
  ),
};

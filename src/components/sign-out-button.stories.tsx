import type { Meta, StoryObj } from "@storybook/react-vite";

import SignOutButton from "./sign-out-button";

const meta = {
  title: "Components/SignOutButton",
  component: SignOutButton,
} satisfies Meta<typeof SignOutButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

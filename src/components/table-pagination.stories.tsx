import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { TablePagination } from "./table-pagination";

const meta = {
  title: "Components/TablePagination",
  component: TablePagination,
  args: { page: 1, totalPages: 12, onPageChange: fn() },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <TablePagination
        {...args}
        onPageChange={(page) => {
          args.onPageChange(page);
          updateArgs({ page });
        }}
      />
    );
  },
} satisfies Meta<typeof TablePagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstPage: Story = {};
export const MiddlePage: Story = { args: { page: 6 } };
export const LastPage: Story = { args: { page: 12 } };
export const FewPages: Story = { args: { totalPages: 4 } };
export const SinglePage: Story = { args: { totalPages: 1 } };
export const ChangePage: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("link", { name: "Go to next page" }),
    );
    await waitFor(() =>
      expect(canvas.getByRole("link", { name: "2" })).toHaveAttribute(
        "aria-current",
        "page",
      ),
    );
  },
};

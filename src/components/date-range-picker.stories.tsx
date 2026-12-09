import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { range } from "../../.storybook/fixtures";
import { DateRangePicker } from "./date-range-picker";

const meta = {
  title: "Components/DateRangePicker",
  component: DateRangePicker,
  args: { value: range, onChange: fn() },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <DateRangePicker
        {...args}
        onChange={(value) => {
          args.onChange(value);
          updateArgs({ value });
        }}
      />
    );
  },
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", {
        name: "Select a date range",
      }),
    );
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).getByRole("dialog"),
      ).toBeVisible(),
    );
  },
};
export const Unselected: Story = { args: { value: { from: undefined } } };
export const StartOnly: Story = { args: { value: { from: range.from } } };
export const RestrictedRange: Story = {
  args: { minDate: range.from, maxDate: range.to },
};

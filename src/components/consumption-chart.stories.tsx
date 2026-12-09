import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { consumption, range } from "../../.storybook/fixtures";
import { ConsumptionChart } from "./consumption-chart";

const meta = {
  title: "Components/ConsumptionChart",
  component: ConsumptionChart,
  args: {
    consumption,
    isFetching: false,
    range,
    onRangeChange: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <ConsumptionChart
        {...args}
        onRangeChange={(range) => {
          args.onRangeChange(range);
          updateArgs({ range });
        }}
      />
    );
  },
} satisfies Meta<typeof ConsumptionChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Refreshing: Story = { args: { isFetching: true } };
export const Loading: Story = {
  args: { consumption: undefined, isFetching: true },
};
export const Empty: Story = {
  args: { consumption: { ...consumption, breakdown: [] } },
};

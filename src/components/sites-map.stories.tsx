import type { Meta, StoryObj } from "@storybook/react-vite";

import { sites } from "../../.storybook/fixtures";
import { SitesMap } from "./sites-map";

const meta = {
  title: "Components/SitesMap",
  component: SitesMap,
  args: { sites },
  parameters: {
    docs: {
      description: {
        component:
          "Uses VITE_GOOGLE_MAPS_API_KEY from your local environment. Without a key, the component displays its configuration message. With a key, Google Maps requires an internet connection and localhost to be an allowed referrer.",
      },
    },
  },
} satisfies Meta<typeof SitesMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MultipleSites: Story = {};
export const SingleSite: Story = { args: { sites: [sites[0]] } };
export const NoSites: Story = { args: { sites: [] } };
export const MissingCoordinates: Story = {
  args: {
    sites: sites.map((site) => ({ ...site, latitude: null, longitude: null })),
  },
};

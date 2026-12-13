import type {
  Consumption,
  Site,
  SiteAlertWithSite,
  UserWithOrganisation,
} from "../src/lib/types";

const timestamp = "2026-12-01T00:00:00.000Z";

export const user: UserWithOrganisation = {
  id: "storybook-user",
  name: "Alex Taylor",
  email: "alex@example.com",
  emailVerified: true,
  image: null,
  createdAt: timestamp,
  updatedAt: timestamp,
  organisationId: "storybook-organisation",
  role: "ADMIN",
  banned: false,
  banReason: null,
  banExpires: null,
  organisation: {
    id: "storybook-organisation",
    name: "Example Energy",
    email: "hello@example.com",
    address: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    hasAlertsAccess: true,
  },
};

export const sites: Site[] = [
  {
    id: "riverside",
    name: "Riverside Office",
    addressLine1: "10 Riverside Road",
    city: "London",
    postcode: "SE1 2AA",
    sector: "Office",
    latitude: 51.5074,
    longitude: -0.1278,
    area: 2400,
    eac: 120000,
    meterType: "SMETS2",
    createdAt: timestamp,
    updatedAt: timestamp,
    organisationId: user.organisationId,
    tariffId: null,
    tier: "OPTIMISE",
  },
  {
    id: "park",
    name: "Park Warehouse",
    addressLine1: "20 Park Lane",
    city: "London",
    postcode: "E15 2AB",
    sector: "Warehouse",
    latitude: 51.543,
    longitude: -0.012,
    area: 5000,
    eac: 250000,
    meterType: "SMETS2",
    createdAt: timestamp,
    updatedAt: timestamp,
    organisationId: user.organisationId,
    tariffId: null,
    tier: "MONITOR",
  },
];

export const alerts: SiteAlertWithSite[] = [
  {
    id: "high-usage",
    title: "Unusually high overnight consumption",
    description: "Electricity usage was 24% above the typical overnight level.",
    type: "ALERT",
    status: "ACTIVE",
    resolvedAt: null,
    snoozedUntil: null,
    dismissedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    siteId: sites[0].id,
    site: { id: sites[0].id, name: sites[0].name },
  },
  {
    id: "heating-schedule",
    title: "Adjust your heating schedule",
    description: "Starting heating an hour later could reduce weekday costs.",
    type: "OPPORTUNITY",
    status: "ACTIVE",
    resolvedAt: null,
    snoozedUntil: null,
    dismissedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    siteId: sites[1].id,
    site: { id: sites[1].id, name: sites[1].name },
  },
  {
    id: "weekly-summary",
    title: "Consumption is trending down",
    description: "This week's consumption is 12% lower than last week.",
    type: "INSIGHT",
    status: "ACTIVE",
    resolvedAt: null,
    snoozedUntil: null,
    dismissedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    siteId: sites[0].id,
    site: { id: sites[0].id, name: sites[0].name },
  },
];

// Relative dates keep the chart's date picker inside its rolling allowed window.
const today = new Date();
today.setHours(0, 0, 0, 0);
const from = new Date(today);
from.setDate(from.getDate() - 6);

export const range = { from, to: today };

export const consumption: Consumption = {
  scope: "site",
  id: sites[0].id,
  from: from.toISOString(),
  to: today.toISOString(),
  interval: "day",
  unit: "kWh",
  breakdown: [
    { id: "heating", name: "Heating", values: [38, 42, 35, 46, 40, 22, 18] },
    { id: "lighting", name: "Lighting", values: [18, 19, 17, 20, 18, 10, 8] },
    {
      id: "equipment",
      name: "Equipment",
      values: [25, 28, 24, 30, 26, 12, 10],
    },
  ].map(({ id, name, values }) => ({
    id,
    name,
    total: values.reduce((sum, value) => sum + value, 0),
    series: values.map((value, index) => {
      const date = new Date(from);
      date.setDate(date.getDate() + index);
      return { timestamp: date.toISOString(), value };
    }),
  })),
};

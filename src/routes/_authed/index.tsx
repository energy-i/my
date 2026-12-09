import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Dashboard } from "@/components/dashboard";
import { getAlerts, getOrganisation } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

// Client-side priority sort is applied over the fetched batch, so grab a
// reasonable-sized window (the API's max page size) to keep results stable
// when there are more than a handful of alerts. Matches the previous
// unbounded fetch as closely as pagination allows.
const DASHBOARD_ALERTS_FETCH_SIZE = 100;

export const Route = createFileRoute("/_authed/")({
  component: DashboardPage,
});

function DashboardPage() {
  const { data: organisation } = useQuery({
    queryKey: queryKeys.organisation,
    queryFn: getOrganisation,
  });

  const hasSites = !!organisation && organisation.sites.length > 0;
  const hasAlertsAccess =
    !!organisation?.hasAlertsAccess ||
    organisation?.sites.some((site) => site.tier === "OPTIMISE") === true;

  const { data: alertsData } = useQuery({
    queryKey: queryKeys.alerts({
      view: "active",
      page: 1,
      pageSize: DASHBOARD_ALERTS_FETCH_SIZE,
      type: [],
    }),
    queryFn: () => getAlerts({ pageSize: DASHBOARD_ALERTS_FETCH_SIZE }),
    // No point querying alerts before we know the org has been onboarded,
    // or if the org is gated out of the alerts feature entirely.
    enabled: hasSites && hasAlertsAccess,
  });

  return (
    <Dashboard
      sites={organisation?.sites ?? []}
      alerts={alertsData?.alerts ?? []}
      hasAlertsAccess={hasAlertsAccess}
    />
  );
}

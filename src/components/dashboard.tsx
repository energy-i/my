import { usePostHog } from "@posthog/react";
import { Link } from "@tanstack/react-router";
import {
  BellIcon,
  BuildingIcon,
  ListIcon,
  LockIcon,
  RulerIcon,
  TriangleAlertIcon,
  ZapIcon,
} from "lucide-react";
import type * as React from "react";
import { toast } from "sonner";

import { AlertsList } from "@/components/alerts-list";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AlertType, Site, SiteAlertWithSite } from "@/lib/types";

// Order used when picking the "priority" alerts to surface on the dashboard.
// ALERTs go first (things to act on), then OPPORTUNITYs, then INSIGHTs.
const ALERT_PRIORITY: Record<AlertType, number> = {
  ALERT: 0,
  OPPORTUNITY: 1,
  INSIGHT: 2,
};

const PRIORITY_ALERTS_LIMIT = 5;
const TOP_SITES_LIMIT = 5;

const UPGRADE_MESSAGE =
  "Hi, I'd like to upgrade to the Optimise tier to unlock alerts, opportunities, and insights.";
const UPGRADE_EMAIL_HREF = `mailto:help@energy-i.ai?subject=${encodeURIComponent(
  "Energy-i Optimise upgrade",
)}&body=${encodeURIComponent(UPGRADE_MESSAGE)}`;

type DashboardProps = {
  sites: Site[];
  alerts: SiteAlertWithSite[];
  hasAlertsAccess: boolean;
};

export function Dashboard({ sites, alerts, hasAlertsAccess }: DashboardProps) {
  const posthog = usePostHog();

  async function handleUpgrade() {
    const conversations = posthog?.config.token
      ? posthog.conversations
      : undefined;
    if (!conversations?.isAvailable()) {
      console.warn(
        "PostHog chat unavailable; falling back to email.",
        conversations?.getUnavailableReason(),
      );
      window.location.assign(UPGRADE_EMAIL_HREF);
      return;
    }
    conversations.open();
    try {
      const response = await conversations.sendMessage(UPGRADE_MESSAGE);
      if (!response)
        throw new Error("Support chat did not accept the message.");
    } catch (error) {
      console.error("Failed to send upgrade enquiry.", error);
      toast.error("We couldn't send your upgrade enquiry.", {
        description: "Please try again in the chat.",
      });
    }
  }

  const hasSites = sites.length > 0;
  const totalArea = sites.reduce((sum, s) => sum + (s.area ?? 0), 0);
  const totalEac = sites.reduce((sum, s) => sum + (s.eac ?? 0), 0);

  // Surface the alerts most likely to need action first, breaking ties by
  // recency so a stale INSIGHT never buries a fresh ALERT.
  const priorityAlerts = [...alerts]
    .sort((a, b) => {
      const p = ALERT_PRIORITY[a.type] - ALERT_PRIORITY[b.type];
      if (p !== 0) return p;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, PRIORITY_ALERTS_LIMIT);

  const topSites = [...sites]
    .sort((a, b) => (b.eac ?? 0) - (a.eac ?? 0))
    .slice(0, TOP_SITES_LIMIT);

  const numberFormatter = new Intl.NumberFormat();

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink asChild>
                  <Link to="/">Dashboard</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>
      <div className="flex-1 flex flex-col gap-8 p-4 pt-0 space-y-4">
        {!hasSites ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ListIcon />
              </EmptyMedia>
              <EmptyTitle>Welcome to Energy-i</EmptyTitle>
              <EmptyDescription>
                We need to onboard your first site, please get in touch with us.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild>
                <a href="mailto:help@energy-i.ai?subject=Energy-i%20Support">
                  Contact us
                </a>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Sites"
                value={numberFormatter.format(sites.length)}
                Icon={BuildingIcon}
              />
              <StatCard
                label="Floor area"
                value={numberFormatter.format(Math.round(totalArea))}
                unit="m²"
                Icon={RulerIcon}
              />
              <StatCard
                label="Est. annual consumption"
                value={numberFormatter.format(Math.round(totalEac))}
                unit="kWh"
                Icon={ZapIcon}
              />
              <StatCard
                label="Active alerts"
                value={
                  hasAlertsAccess ? (
                    numberFormatter.format(alerts.length)
                  ) : (
                    <LockIcon
                      className="size-5 text-muted-foreground"
                      aria-label="Alerts locked"
                    />
                  )
                }
                Icon={BellIcon}
              />
            </div>

            <section className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-heading text-base leading-normal font-semibold">
                    Priority alerts
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    The most important issues, opportunities and insights across
                    your portfolio.
                  </p>
                </div>
                <Button variant="secondary" size="sm" asChild>
                  <Link to="/alerts" search={{ view: "active" }}>
                    View all
                  </Link>
                </Button>
              </div>
              {hasAlertsAccess ? (
                priorityAlerts.length > 0 ? (
                  <AlertsList alerts={priorityAlerts} />
                ) : (
                  <Alert>
                    <AlertDescription>
                      No active alerts. Nothing needs your attention right now.
                    </AlertDescription>
                  </Alert>
                )
              ) : (
                <div className="space-y-3">
                  <div
                    aria-hidden="true"
                    inert
                    className="pointer-events-none relative overflow-hidden rounded-lg p-1 select-none"
                  >
                    <Alert variant="destructive">
                      <TriangleAlertIcon />
                      <AlertTitle className="flex flex-wrap items-center gap-2">
                        Sample: Unusually high overnight consumption
                        <Badge variant="destructive">Alert</Badge>
                      </AlertTitle>
                      <AlertDescription>
                        Electricity usage was 24% above the typical overnight
                        level.
                      </AlertDescription>
                    </Alert>
                    <div className="absolute inset-0 bg-linear-to-b from-transparent via-background/50 to-background" />
                  </div>
                  <Alert className="border-primary/30 bg-primary/10">
                    <LockIcon />
                    <AlertTitle>Alerts is an Optimise-tier feature</AlertTitle>
                    <AlertDescription className="text-foreground">
                      <p>
                        Upgrade any site to the Optimise tier to start receiving
                        alerts, opportunities, and insights.
                      </p>
                      <Button type="button" size="sm" onClick={handleUpgrade}>
                        Speak to us
                      </Button>
                    </AlertDescription>
                  </Alert>
                </div>
              )}
            </section>

            <section className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-heading text-base leading-normal font-semibold">
                    Top sites by consumption
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Highest-EAC sites — good candidates to focus optimisation
                    efforts on.
                  </p>
                </div>
                <Button variant="secondary" size="sm" asChild>
                  <Link to="/sites">View all</Link>
                </Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Site</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="text-right">Area (m²)</TableHead>
                    <TableHead className="text-right">EAC (kWh)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topSites.map((site) => (
                    <TableRow key={site.id}>
                      <TableCell>
                        <Link
                          to="/sites/$id"
                          params={{ id: site.id }}
                          className="font-medium hover:underline"
                        >
                          {site.name}
                        </Link>
                      </TableCell>
                      <TableCell>{site.city}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {site.area !== null
                          ? numberFormatter.format(site.area)
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {site.eac !== null
                          ? numberFormatter.format(site.eac)
                          : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
          </>
        )}
      </div>
    </>
  );
}

function StatCard({
  label,
  value,
  unit,
  Icon,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  Icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          <Icon className="size-4" />
          {label}
        </CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">
          {value}
          {unit ? (
            <span className="ml-1 text-sm font-normal text-muted-foreground">
              {unit}
            </span>
          ) : null}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

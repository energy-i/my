import "../src/globals.css";

import type { Preview } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import { http, HttpResponse } from "msw";
import { setupWorker } from "msw/browser";
import { mswLoader } from "msw-storybook-addon/csf3";
import { useState } from "react";

import { Toaster } from "../src/components/ui/sonner";
import { alerts } from "./fixtures";

const preview: Preview = {
  tags: ["autodocs"],
  loaders: [
    mswLoader(async () => {
      const worker = setupWorker();
      await worker.start({
        onUnhandledRequest(request, print) {
          if (new URL(request.url).pathname.startsWith("/api/")) print.error();
        },
      });
      return worker;
    }),
  ],
  parameters: {
    layout: "padded",
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/ } },
    msw: [
      http.patch("/api/alerts/:id", async ({ params, request }) => {
        const alert = alerts.find((alert) => alert.id === params.id);
        if (!alert) {
          return HttpResponse.json(
            { message: "Alert not found" },
            { status: 404 },
          );
        }
        const patch = await request.json();
        if (!patch || typeof patch !== "object") {
          return HttpResponse.json(
            { message: "Invalid alert patch" },
            { status: 400 },
          );
        }
        return HttpResponse.json({ alert: { ...alert, ...patch } });
      }),
      http.post("/api/auth/sign-out", () =>
        HttpResponse.json({ success: true }),
      ),
    ],
  },
  decorators: [
    (Story) => {
      const [queryClient] = useState(
        () =>
          new QueryClient({
            defaultOptions: { queries: { retry: false } },
          }),
      );
      const [router] = useState(() => {
        const root = createRootRoute();
        const route = createRoute({
          getParentRoute: () => root,
          path: "$",
        });
        return createRouter({
          routeTree: root.addChildren([route]),
          history: createMemoryHistory({ initialEntries: ["/"] }),
        });
      });

      return (
        <QueryClientProvider client={queryClient}>
          <RouterContextProvider router={router}>
            <Story />
          </RouterContextProvider>
          <Toaster />
        </QueryClientProvider>
      );
    },
  ],
};

export default preview;

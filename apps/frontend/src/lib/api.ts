import { createTRPCClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { AppRouter } from "@mp-lb/cutaway-trpc";

export const readApiBaseUrl = (
  value: string | undefined = import.meta.env.VITE_API_BASE_URL,
) => {
  const trimmed = value?.trim();

  if (!trimmed) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  return trimmed.replace(/\/+$/, "");
};

export const createApiClient = (apiBaseUrl = readApiBaseUrl()) =>
  createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        url: `${apiBaseUrl}/trpc`,
        transformer: superjson,
      }),
    ],
  });

export const fetchGreeting = async (name = "Cutaway") => {
  const client = createApiClient();
  return client.greet.mutate({ name });
};

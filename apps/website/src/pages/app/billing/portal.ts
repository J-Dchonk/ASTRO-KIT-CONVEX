import type { APIRoute } from "astro";
import { api } from "@repo/backend/convex/_generated/api";
import { createAuthenticatedConvexClient } from "@/lib/auth-server";
import { createPostHogClient } from "@/lib/posthog";

export const prerender = false;

// Opens the Stripe Billing Portal created by the Convex Stripe component.
export const GET: APIRoute = async ({ request }) => {
  const posthog = createPostHogClient();
  try {
    const client = await createAuthenticatedConvexClient(request);
    const [user, portal] = await Promise.all([
      client.query(api.auth.getAuthUser, {}),
      client.action(api.billing.generateCustomerPortalUrl, {}),
    ]);
    // Never send the portal URL: it is a bearer link to the billing session.
    posthog?.capture({ distinctId: user._id, event: "customer_portal_opened" });
    return new Response(null, {
      status: 302,
      headers: { Location: portal.url },
    });
  } catch (error) {
    posthog?.captureException(error);
    throw error;
  } finally {
    await posthog?.shutdown();
  }
};

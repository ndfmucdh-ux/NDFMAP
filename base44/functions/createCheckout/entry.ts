import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const WIX_API_KEY = Deno.env.get("WIX_PAYMENTS_API_KEY");
const WIX_SITE_ID = Deno.env.get("WIX_PAYMENTS_SITE_ID");

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { items, type } = await req.json();
    // items: [{ name, quantity, price }]
    // type: "store" | "donation"

    if (!items || !Array.isArray(items) || items.length === 0) {
      return Response.json({ error: "No items provided" }, { status: 400 });
    }

    // Build origin from request header
    const origin = req.headers.get("Origin") || req.headers.get("Referer")?.replace(/\/[^/]*$/, "") || "https://app.base44.com";

    const thankYouPath = "/thank-you";
    const postFlowPath = type === "donation" ? "/donaciones" : "/sanctuary";

    const body = {
      cart: {
        items: items.map(item => ({
          name: item.name,
          quantity: item.quantity || 1,
          price: String(item.price),
        })),
        customerInfo: {
          email: user.email,
          firstName: user.full_name?.split(" ")[0] || "",
          lastName: user.full_name?.split(" ").slice(1).join(" ") || "",
        },
      },
      callbackUrls: {
        thankYouPageUrl: `${origin}${thankYouPath}`,
        postFlowUrl: `${origin}${postFlowPath}`,
      },
    };

    console.log("Creating checkout session:", JSON.stringify(body));

    const response = await fetch(
      "https://www.wixapis.com/payments/platform/v1/checkout-sessions/construct",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": WIX_API_KEY,
          "wix-site-id": WIX_SITE_ID,
        },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Wix API error:", response.status, errorData);
      return Response.json({ error: "Payment service error", details: errorData }, { status: response.status });
    }

    const data = await response.json();
    console.log("Checkout session created:", data.checkoutSession?.id);

    return Response.json({
      redirectUrl: data.checkoutSession.redirectUrl,
      sessionId: data.checkoutSession.id,
    });
  } catch (error) {
    console.error("createCheckout error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
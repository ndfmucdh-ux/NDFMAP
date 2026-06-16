import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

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

    // Build origin from request header (Deno req.url is not the real app URL)
    const origin = req.headers.get("Origin") || req.headers.get("Referer")?.replace(/\/[^/]*$/, "") || "https://app.base44.com";

    const thankYouPageUrl = `${origin}/thank-you`;
    const postFlowUrl = type === "donation" ? `${origin}/donaciones` : `${origin}/sanctuary`;

    const body = {
      cart: {
        items: items.map(item => ({
          name: String(item.name).slice(0, 255),
          quantity: Math.max(1, item.quantity || 1),
          price: String(parseFloat(item.price).toFixed(2)),
        })),
        customerInfo: {
          email: user.email,
          firstName: (user.full_name?.split(" ")[0] || "").slice(0, 100),
          lastName: (user.full_name?.split(" ").slice(1).join(" ") || "").slice(0, 100),
        },
      },
      callbackUrls: {
        thankYouPageUrl,
        postFlowUrl,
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
      const errorText = await response.text();
      console.error("Wix API error:", response.status, errorText);
      return Response.json({ error: "Payment service error", details: errorText }, { status: response.status });
    }

    const data = await response.json();
    const session = data.checkoutSession;
    if (!session?.redirectUrl) {
      console.error("Unexpected Wix response shape:", JSON.stringify(data));
      return Response.json({ error: "Payment service returned an invalid session" }, { status: 502 });
    }
    console.log("Checkout session created:", session.id);

    return Response.json({
      redirectUrl: session.redirectUrl,
      sessionId: session.id,
    });
  } catch (error) {
    console.error("createCheckout error:", error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
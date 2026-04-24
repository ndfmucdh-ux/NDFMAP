import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import * as jose from 'npm:jose@5.2.4';

const WEBHOOK_PUBLIC_KEY = Deno.env.get("WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY");

Deno.serve(async (req) => {
  try {
    // 1. Read the raw body (JWT string)
    const rawBody = await req.text();
    console.log("Webhook received, body length:", rawBody.length);

    // 2. Fail closed if public key is missing
    if (!WEBHOOK_PUBLIC_KEY) {
      console.error("Missing WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY — cannot verify webhook");
      return new Response("Missing public key", { status: 500 });
    }

    // 3. Verify JWT signature (RS256)
    const publicKey = await jose.importSPKI(WEBHOOK_PUBLIC_KEY, "RS256");
    const { payload: rawPayload } = await jose.jwtVerify(rawBody, publicKey, {
      algorithms: ["RS256"],
    });

    console.log("JWT verified successfully");

    // 4. Double-nested parse: rawPayload.data -> event -> event.data -> eventData
    const event = JSON.parse(rawPayload.data);
    const eventType = event.eventType;
    console.log("Event type:", eventType);

    const eventData = JSON.parse(event.data);

    // 5. Initialize base44 SDK in service role (webhook has no user auth)
    const base44 = createClientFromRequest(req);

    // 6. Route by event type
    if (eventType === "wix.ecom.v1.order_approved") {
      const order = eventData.actionEvent.body.order;

      const checkoutId = order.checkoutId;
      const totalAmount = order.priceSummary?.total?.amount || "0";
      const currency = order.currency || "USD";
      const buyerEmail = order.buyerInfo?.email || "";
      const billingContact = order.billingInfo?.contactDetails || {};
      const buyerName = [billingContact.firstName, billingContact.lastName].filter(Boolean).join(" ") || buyerEmail;

      // Build items summary
      const lineItems = order.lineItems || [];
      const itemsSummary = lineItems.map(li => ({
        name: li.productName?.original || "Item",
        quantity: li.quantity || 1,
        price: li.price?.amount || "0",
      }));

      console.log("Order approved:", {
        checkoutId,
        buyerEmail,
        buyerName,
        total: totalAmount,
        currency,
        itemCount: lineItems.length,
      });

      // Determine if this is a donation or store order based on item names
      const isDonation = lineItems.some(li =>
        (li.productName?.original || "").toLowerCase().includes("siembra") ||
        (li.productName?.original || "").toLowerCase().includes("donaci")
      );

      if (isDonation) {
        // Record as a Donacion
        try {
          await base44.asServiceRole.entities.Donacion.create({
            user_email: buyerEmail,
            user_name: buyerName,
            amount: parseFloat(totalAmount),
            date: new Date().toISOString().split("T")[0],
            type: "online",
            status: "completada",
            reference: `wix-${checkoutId}`,
            notes: `Pago en línea — ${itemsSummary.map(i => i.name).join(", ")}`,
          });
          console.log("Donation recorded for:", buyerEmail);
        } catch (e) {
          console.error("Error creating Donacion:", e.message);
        }
      } else {
        // Record as a StoreOrder
        try {
          await base44.asServiceRole.entities.StoreOrder.create({
            user_email: buyerEmail,
            user_name: buyerName,
            items: JSON.stringify(itemsSummary),
            subtotal: parseFloat(totalAmount),
            total: parseFloat(totalAmount),
            status: "paid",
            notes: `Checkout ID: ${checkoutId}`,
          });
          console.log("Store order recorded for:", buyerEmail);
        } catch (e) {
          console.error("Error creating StoreOrder:", e.message);
        }
      }

      // Send confirmation email
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: buyerEmail,
          subject: isDonation ? "¡Gracias por tu siembra! — Nación de Fe" : "Confirmación de tu pedido — The UCDH Collective",
          body: isDonation
            ? `<h2>¡Dios te bendiga, ${buyerName}!</h2><p>Tu siembra de <strong>$${totalAmount} ${currency}</strong> ha sido recibida exitosamente.</p><p><em>"El que siembra generosamente, generosamente también cosechará." — 2 Corintios 9:6</em></p><p>Gracias por tu fidelidad,<br>Nación de Fe Michigan</p>`
            : `<h2>¡Gracias por tu compra, ${buyerName}!</h2><p>Tu pedido por <strong>$${totalAmount} ${currency}</strong> ha sido confirmado.</p><p><strong>Artículos:</strong></p><ul>${itemsSummary.map(i => `<li>${i.name} × ${i.quantity} — $${i.price}</li>`).join("")}</ul><p>Te notificaremos cuando tu pedido esté en camino.</p><p>Bendiciones,<br>The UCDH Collective</p>`,
        });
        console.log("Confirmation email sent to:", buyerEmail);
      } catch (e) {
        console.error("Error sending confirmation email:", e.message);
      }
    } else {
      console.log("Unhandled event type:", eventType);
    }

    // Always return 200 to acknowledge receipt
    return new Response("OK", { status: 200 });
  } catch (error) {
    console.error("Webhook handler error:", error.message, error.stack);
    // Return 200 anyway to prevent retries on parse/logic errors
    // Return 500 only for truly transient failures
    return new Response("Error", { status: 500 });
  }
});
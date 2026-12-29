import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import * as jose from 'npm:jose@5.2.4';

Deno.serve(async (req) => {
  try {
    const rawBody = await req.text();
    console.log("Webhook received, body length:", rawBody.length);

    const WEBHOOK_PUBLIC_KEY = Deno.env.get("WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY");
    if (!WEBHOOK_PUBLIC_KEY) {
      console.error("Missing WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY — cannot verify webhook");
      return new Response("Missing public key", { status: 500 });
    }

    // Verify JWT signature (RS256)
    const publicKey = await jose.importSPKI(WEBHOOK_PUBLIC_KEY, "RS256");
    const { payload: rawPayload } = await jose.jwtVerify(rawBody, publicKey, {
      algorithms: ["RS256"],
    });

    console.log("JWT verified successfully");

    let event, eventData;
    try {
      event = JSON.parse(String(rawPayload.data || '{}'));
      eventData = JSON.parse(String(event.data || '{}'));
    } catch {
      return new Response("Malformed webhook event JSON", { status: 400 });
    }
    const eventType = event.eventType;
    console.log("Event type:", eventType);

    const base44 = createClientFromRequest(req);

    if (eventType === "wix.ecom.v1.order_approved") {
      const order = eventData?.actionEvent?.body?.order;
      if (!order) return new Response("Missing order payload", { status: 400 });
      const checkoutId = order.checkoutId || order.id;
      if (!checkoutId) {
        console.error("Order approved webhook missing checkoutId/order.id");
        return new Response("Invalid order payload", { status: 400 });
      }
      const totalAmount = order.priceSummary?.total?.amount || "0";
      const currency = order.currency || "USD";
      const buyerEmail = order.buyerInfo?.email || "";
      const billingContact = order.billingInfo?.contactDetails || {};
      const buyerName = [billingContact.firstName, billingContact.lastName].filter(Boolean).join(" ") || buyerEmail;

      const lineItems = order.lineItems || [];
      const itemsSummary = lineItems.map(li => ({
        name: li.productName?.original || "Item",
        quantity: li.quantity || 1,
        price: li.price?.amount || "0",
      }));

      console.log("Order approved:", { checkoutId, buyerEmail, buyerName, total: totalAmount, currency, itemCount: lineItems.length });

      // ═══ IDEMPOTENCY CHECK — prevent duplicate processing on webhook retries ═══
      const referenceKey = `wix-${checkoutId}`;
      const existingDonations = await base44.asServiceRole.entities.Donacion.filter({ reference: referenceKey });
      const existingOrders = await base44.asServiceRole.entities.StoreOrder.filter({ notes: `Checkout ID: ${checkoutId}` });

      if (existingDonations.length > 0 || existingOrders.length > 0) {
        console.log("Duplicate webhook — already processed checkoutId:", checkoutId);
        return new Response("Already processed", { status: 200 });
      }

      const isDonation = lineItems.some(li =>
        (li.productName?.original || "").toLowerCase().includes("siembra") ||
        (li.productName?.original || "").toLowerCase().includes("donaci")
      );

      if (isDonation) {
        await base44.asServiceRole.entities.Donacion.create({
          user_email: buyerEmail,
          user_name: buyerName,
          amount: parseFloat(totalAmount),
          date: new Date().toISOString().split("T")[0],
          type: "online",
          status: "completada",
          reference: referenceKey,
          notes: `Pago en línea — ${itemsSummary.map(i => i.name).join(", ")}`,
        });
        console.log("Donation recorded for:", buyerEmail);
      } else {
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
      }

      // Send confirmation email (only if buyerEmail is present)
      if (buyerEmail) {
        const escHtml = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        try {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: buyerEmail,
            subject: isDonation ? "¡Gracias por tu siembra! — Nación de Fe Michigan" : "Confirmación de tu pedido — Awaken Collective Boutique",
            body: isDonation
              ? `<h2>¡El Padre te bendiga, ${escHtml(buyerName)}!</h2><p>Tu siembra de <strong>$${escHtml(totalAmount)} ${escHtml(currency)}</strong> ha sido recibida exitosamente.</p><p><em>"El que siembra generosamente, generosamente también cosechará." — 2 Corintios 9:6</em></p><p>Gracias por tu fidelidad,<br>Nación de Fe Michigan</p>`
              : `<h2>¡Gracias por tu compra, ${escHtml(buyerName)}!</h2><p>Tu pedido por <strong>$${escHtml(totalAmount)} ${escHtml(currency)}</strong> ha sido confirmado.</p><p><strong>Artículos:</strong></p><ul>${itemsSummary.map(i => `<li>${escHtml(i.name)} × ${i.quantity} — $${escHtml(i.price)}</li>`).join("")}</ul><p>Te notificaremos cuando tu pedido esté en camino.</p><p>Bendiciones,<br>Awaken Collective Boutique</p>`,
          });
          console.log("Confirmation email sent to:", buyerEmail);
        } catch (e) {
          console.error("Error sending confirmation email:", e.message);
        }
      }
    } else {
      console.log("Unhandled event type:", eventType);
    }

    return new Response("OK", { status: 200 });
  } catch (error) {
    console.error("Webhook handler error:", error.message, error.stack);
    return new Response("Error", { status: 500 });
  }
});
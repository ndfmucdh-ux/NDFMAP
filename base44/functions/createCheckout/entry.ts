const sanitizeCheckoutItem = (item) => {
  const name = String(item?.name || '').trim().slice(0, 255);
  const quantityNumber = Number.parseInt(item?.quantity || 1, 10);
  const quantity = Number.isFinite(quantityNumber) ? Math.max(1, quantityNumber) : 1;
  const priceNumber = Number.parseFloat(item?.price);

  if (!name) throw new Error('Item name is required');
  if (!Number.isFinite(priceNumber) || priceNumber < 0) throw new Error('Item price must be a valid non-negative number');

  return {
    name,
    quantity,
    price: priceNumber.toFixed(2),
  };
};

const ALLOWED_ORIGINS = new Set([
  'https://ndfmichigan.org',
  'https://www.ndfmichigan.org',
]);

const getRequestOrigin = (req) => {
  const origin = (req.headers.get('Origin') || '').replace(/\/$/, '');
  if (ALLOWED_ORIGINS.has(origin)) return origin;

  const referer = req.headers.get('Referer');
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (ALLOWED_ORIGINS.has(refOrigin)) return refOrigin;
    } catch {}
  }

  return 'https://ndfmichigan.org';
};

Deno.serve(async (req) => {
  try {
    const WIX_API_KEY = Deno.env.get('WIX_PAYMENTS_API_KEY');
    const WIX_SITE_ID = Deno.env.get('WIX_PAYMENTS_SITE_ID');

    if (!WIX_API_KEY || !WIX_SITE_ID) {
      console.error('Missing Base44 Payments configuration');
      return Response.json({ error: 'Payment service is not configured' }, { status: 500 });
    }

    const payload = await req.json().catch(() => null);
    const { items, type } = payload || {};

    if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
      return Response.json({ error: 'Please provide between 1 and 100 checkout items' }, { status: 400 });
    }

    const origin = getRequestOrigin(req);
    let checkoutItems;
    try {
      checkoutItems = items.map(sanitizeCheckoutItem);
    } catch (validationError) {
      return Response.json({ error: validationError.message }, { status: 400 });
    }

    const body = {
      cart: {
        items: checkoutItems,
      },
      callbackUrls: {
        thankYouPageUrl: `${origin}/thank-you`,
        postFlowUrl: type === 'donation' ? `${origin}/donaciones` : `${origin}/sanctuary`,
      },
    };

    console.log('Creating Base44 Payments checkout session:', JSON.stringify({ itemCount: checkoutItems.length, type }));

    const response = await fetch(
      'https://www.wixapis.com/payments/platform/v1/checkout-sessions/construct',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': WIX_API_KEY,
          'wix-site-id': WIX_SITE_ID,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Base44 Payments API error:', response.status, errorText);
      return Response.json({ error: 'Payment service error', details: errorText }, { status: response.status });
    }

    const data = await response.json();
    const session = data.checkoutSession;

    if (!session?.redirectUrl) {
      console.error('Unexpected Base44 Payments response shape:', JSON.stringify(data));
      return Response.json({ error: 'Payment service returned an invalid session' }, { status: 502 });
    }

    console.log('Base44 Payments checkout session created:', session.id);

    return Response.json({
      redirectUrl: session.redirectUrl,
      sessionId: session.id,
    });
  } catch (error) {
    console.error('createCheckout error:', error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
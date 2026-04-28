import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));

    return Response.json({ success: true, message: 'dataBridge ready', user: user.email, payload: body });
  } catch (error) {
    console.error('dataBridge error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
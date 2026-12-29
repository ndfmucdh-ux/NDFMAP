import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const args = body.args || body;
    const isScheduledAutomation = Boolean(Deno.env.get("AUTOMATION_SHARED_SECRET")) && args.automation_token === Deno.env.get("AUTOMATION_SHARED_SECRET");

    // Security: Allow admin roles or explicitly configured scheduled automation calls only.
    const isAuth = await base44.auth.isAuthenticated();
    if (isAuth) {
      const user = await base44.auth.me();
      if (!user || !['admin', 'master_admin', 'super_admin'].includes(user.role)) {
        return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
      }
    } else if (!isScheduledAutomation) {
      return Response.json({ error: 'Unauthorized automation call' }, { status: 401 });
    }

    // Get today's published devocionales
    const today = new Date().toISOString().split('T')[0];
    const devocionales = await base44.asServiceRole.entities.Devocional.filter({ published: true }, '-created_date', 5);

    if (!devocionales || devocionales.length === 0) {
      console.log('No published devocionales found');
      return Response.json({ message: 'No devocionales to summarize', count: 0 });
    }

    // Build prompt from recent devocionales
    const devTexts = devocionales.slice(0, 3).map(d =>
      `Título: ${d.title}\nCategoría: ${d.categoria || 'General'}\nVersículo: ${d.versiculo || 'N/A'}\nReflexión: ${(d.reflexion || '').substring(0, 300)}`
    ).join('\n---\n');

    const summaryResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Eres un pastor digital de Nación de Fe Michigan. Analiza estos devocionales recientes y genera un resumen espiritual diario en español para la congregación. Incluye: 1) Un tema unificador, 2) Un versículo clave con referencia, 3) Una aplicación práctica, 4) Una oración breve. Máximo 250 palabras.\n\nDevocionales:\n${devTexts}`,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          theme: { type: "string" },
          key_verse: { type: "string" },
          verse_reference: { type: "string" },
          practical_application: { type: "string" },
          prayer: { type: "string" },
          full_summary: { type: "string" }
        }
      }
    });

    console.log('AI summary generated:', summaryResult.title);

    // Create an AiInsight record with the summary
    await base44.asServiceRole.entities.AiInsight.create({
      type: 'devocional_summary',
      title: summaryResult.title || 'Resumen Devocional del Día',
      content: summaryResult.full_summary || '',
      verse: summaryResult.key_verse || '',
      verse_ref: summaryResult.verse_reference || '',
      color: 'purple',
      date: today
    });

    console.log('AiInsight created successfully');

    return Response.json({
      message: 'Daily devotional summary generated',
      summary: summaryResult,
      devocionales_analyzed: devocionales.length
    });

  } catch (error) {
    console.error('Error generating daily devotional summary:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});
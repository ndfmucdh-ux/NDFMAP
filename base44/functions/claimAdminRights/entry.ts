import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// ═══ DISABLED — CRITICAL SECURITY VULNERABILITY ═══
// This function previously allowed ANY authenticated user to self-escalate to admin.
// It has been permanently disabled. Use assignSuperAdmin.js for authorized role changes.

Deno.serve(async (req) => {
  return Response.json({ 
    error: 'This endpoint has been permanently disabled for security reasons. Contact a super admin.',
    disabled: true 
  }, { status: 403 });
});
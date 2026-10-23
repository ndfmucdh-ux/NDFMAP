import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { canUseDirectory, isHiddenFromDirectory } from '../../shared/directoryAccess.ts';

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Sends a message to a directory member without ever revealing their email to the sender.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!canUseDirectory(user, secrets.get('SUPER_ADMIN_EMAILS'))) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { member_id, subject, message } = await req.json();
    const cleanSubject = String(subject || '').trim().slice(0, 120);
    const cleanMessage = String(message || '').trim();
    if (typeof member_id !== 'string' || !member_id) return Response.json({ error: 'Missing member' }, { status: 400 });
    if (member_id === user.id) return Response.json({ error: 'You cannot message yourself' }, { status: 400 });
    if (cleanMessage.length < 5 || cleanMessage.length > 2000) return Response.json({ error: 'Message must be 5-2000 characters' }, { status: 400 });

    const [target] = await base44.asServiceRole.entities.User.filter({ id: member_id });
    if (!target?.email || isHiddenFromDirectory(target)) return Response.json({ error: 'Member not found' }, { status: 404 });

    const senderName = user.profile_name || user.full_name || 'Un miembro';
    const body = `
      <div style="font-family:'DM Sans',Arial,sans-serif;color:#0a0a0a;max-width:560px;margin:0 auto">
        <h2 style="font-family:'Playfair Display',Georgia,serif;margin:0 0 8px">Tienes un mensaje de ${escapeHtml(senderName)}</h2>
        <p style="color:#737373;margin:0 0 20px">Te escribió desde el directorio de Nación de Fe Michigan.</p>
        ${cleanSubject ? `<p style="font-weight:700;margin:0 0 8px">${escapeHtml(cleanSubject)}</p>` : ''}
        <p style="white-space:pre-wrap;line-height:1.6;border-left:3px solid #ef4444;padding-left:12px">${escapeHtml(cleanMessage)}</p>
        <p style="color:#737373;font-size:13px;margin-top:24px">Para responder, escribe a ${escapeHtml(user.email)}.</p>
      </div>`;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: target.email,
      from_name: 'Nación de Fe Michigan',
      subject: `Mensaje de ${senderName}${cleanSubject ? `: ${cleanSubject}` : ''}`,
      body,
    });
    return Response.json({ sent: true });
  } catch (error) {
    console.error('contactDirectoryMember failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
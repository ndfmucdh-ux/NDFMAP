import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

function utf8ToBase64url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const users = await base44.asServiceRole.entities.User.list();
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const newUsers = users.filter(u => new Date(u.created_date) > yesterday);
    if (newUsers.length === 0) return Response.json({ success: true, message: "No new users" });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('gmail');
    
    for (const user of newUsers) {
        if (!user.email) continue;
        const emailBody = [
          `To: ${user.email}`,
          'Subject: =?utf-8?B?QmllbnZlbmlkbyBhIE5hY2nDs24gZGUgRmUgTWljaGlnYW4=?=', 
          'Content-Type: text/html; charset=utf-8',
          '',
          `<h1>¡Bienvenido a la familia NDFM, ${user.full_name || 'amigo'}!</h1><p>Estamos muy felices de que te unas a nuestra comunidad.</p>`
        ].join('\r\n');

        const encodedEmail = utf8ToBase64url(emailBody);

        await fetch('https://gmail.googleapis.com/upload/gmail/v1/users/me/messages/send', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ raw: encodedEmail })
        });
    }

    return Response.json({ success: true, count: newUsers.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
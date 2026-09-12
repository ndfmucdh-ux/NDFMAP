export default function CirclePetitions({ messages }) {
  const petitions = messages.filter(message => message.text?.startsWith('[Petición]'));
  if (!petitions.length) return <p className="text-sm text-calm-muted">Comparte la primera petición con tu círculo.</p>;
  return <div className="space-y-4">{petitions.map(message => <article key={message.id} className="rounded-xl border border-calm-line bg-calm-paper p-4"><p className="text-sm font-semibold">{message.user_name}</p><p className="mt-2 text-sm">{message.text.slice('[Petición]'.length).trim()}</p></article>)}</div>;
}
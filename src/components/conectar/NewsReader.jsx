import ReactMarkdown from 'react-markdown';
import ConnectModal from './ConnectModal';

export default function NewsReader({ article, onClose }) {
  const date = article.date || new Date(article.created_date).toLocaleDateString();
  return (
    <ConnectModal title={article.category || 'General'} onClose={onClose} wide>
      {article.image_url && <img src={article.image_url} alt="" className="mb-6 aspect-[16/9] w-full rounded-2xl object-cover" />}
      <p className="font-body text-xs text-calm-muted">{date}</p>
      <h1 className="mt-2 font-display text-4xl leading-tight text-calm-ink">{article.title}</h1>
      <div className="connect-article mt-6"><ReactMarkdown>{article.content || article.excerpt || ''}</ReactMarkdown></div>
    </ConnectModal>
  );
}
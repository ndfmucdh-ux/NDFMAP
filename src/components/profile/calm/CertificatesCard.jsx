import { Award, Download } from 'lucide-react';
import { generateCertificate } from '@/utils/pdf';
import useTx from '@/components/conectar/useTx';
import ProfileCard from './ProfileCard';

export default function CertificatesCard({ certificados = [], userName }) {
  const tx = useTx();
  if (!certificados.length) return null;
  return (
    <ProfileCard icon={Award} title={tx('Mis certificados', 'My certificates')}>
      <div className="grid gap-2 sm:grid-cols-2">
        {certificados.map(r => (
          <div key={r.id} className="flex items-center gap-3 rounded-2xl border border-calm-line bg-calm-bg p-3 pl-4">
            <p className="line-clamp-2 flex-1 font-body text-[15px] font-semibold text-calm-ink">{r.title}</p>
            <button onClick={() => generateCertificate(userName, r.title)} aria-label={tx('Descargar certificado', 'Download certificate')}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-calm-sage text-calm-paper"><Download size={16} /></button>
          </div>
        ))}
      </div>
    </ProfileCard>
  );
}
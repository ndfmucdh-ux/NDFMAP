import { useQuery } from '@tanstack/react-query';
import { Loader2, ExternalLink, Users, ClipboardList, Megaphone } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { calmCard, calmSecondary, calmEyebrow } from '@/components/conectar/connectStyles';

const WORK_TYPES = { ASSIGNMENT: 'Tarea', SHORT_ANSWER_QUESTION: 'Pregunta', MULTIPLE_CHOICE_QUESTION: 'Opción múltiple' };

export default function ClassroomCoursePanel({ course }) {
  const { data, isPending, error } = useQuery({
    queryKey: ['classroom-course', course.id],
    queryFn: async () => (await base44.functions.invoke('googleClassroomData', { action: 'detail', courseId: course.id })).data,
    staleTime: 5 * 60 * 1000,
  });

  if (isPending) return <div role="status" className="flex justify-center py-16"><Loader2 className="animate-spin text-calm-sage" aria-label="Cargando" /></div>;
  if (error) return <p className="py-10 text-center font-body text-sm text-red-700">{error.response?.data?.error || 'No se pudo cargar el curso.'}</p>;

  return (
    <div className="space-y-4">
      <section className={`${calmCard} p-6`}>
        <p className={calmEyebrow}>{course.state === 'ACTIVE' ? 'Activo' : 'Archivado / borrador'}</p>
        <h2 className="mt-1 font-heading text-2xl">{course.name}</h2>
        {course.section && <p className="font-body text-sm text-calm-muted">{course.section}</p>}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[[Users, data.students.length, 'estudiantes'], [ClipboardList, data.coursework.length, 'trabajos recientes'], [Megaphone, data.announcements.length, 'anuncios']].map(([Icon, n, label]) => (
            <div key={label} className="rounded-2xl bg-calm-sand/60 p-4"><Icon size={18} className="text-calm-sage" /><p className="mt-2 font-heading text-2xl">{n}</p><p className="font-body text-xs text-calm-muted">{label}</p></div>
          ))}
        </div>
        <p className="mt-4 font-body text-sm text-calm-muted">Maestros: {data.teachers.join(', ') || '—'}{course.enrollmentCode && ` · Código de clase: ${course.enrollmentCode}`}</p>
        {course.link && <a href={course.link} target="_blank" rel="noopener noreferrer" className={`${calmSecondary} mt-4`}><ExternalLink size={15} />Abrir en Classroom</a>}
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <section className={`${calmCard} p-5`}>
          <h3 className="font-heading text-lg">Trabajos de clase</h3>
          <ul className="mt-3 space-y-2">
            {data.coursework.map((w) => (
              <li key={w.id}><a href={w.link} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-calm-bg px-3 py-2 hover:bg-calm-sand">
                <p className="font-body text-sm font-semibold">{w.title}</p>
                <p className="font-body text-xs text-calm-muted">{WORK_TYPES[w.type] || w.type}{w.due && ` · Entrega ${w.due}`}{w.points != null && ` · ${w.points} pts`}</p>
              </a></li>
            ))}
            {!data.coursework.length && <li className="font-body text-sm text-calm-muted">Sin trabajos todavía.</li>}
          </ul>
        </section>
        <section className={`${calmCard} p-5`}>
          <h3 className="font-heading text-lg">Estudiantes</h3>
          <ul className="mt-3 max-h-80 space-y-1.5 overflow-y-auto">
            {data.students.map((s) => <li key={s.id} className="rounded-lg bg-calm-bg px-3 py-2 font-body text-sm"><span className="font-semibold">{s.name}</span>{s.email && <span className="block text-xs text-calm-muted">{s.email}</span>}</li>)}
            {!data.students.length && <li className="font-body text-sm text-calm-muted">Nadie inscrito todavía.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
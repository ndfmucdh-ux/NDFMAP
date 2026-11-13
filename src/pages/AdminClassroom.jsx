import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { GraduationCap } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import Nav from '@/components/Nav';
import ConnectHero from '@/components/conectar/ConnectHero';
import SourceList from '@/components/admin/SourceList';
import ClassroomCoursePanel from '@/components/classroom/ClassroomCoursePanel';
import { calmCard, calmPrimary } from '@/components/conectar/connectStyles';

export default function AdminClassroom() {
  const [selected, setSelected] = useState(null);
  const { data: courses = [], isPending, error } = useQuery({
    queryKey: ['classroom-courses'],
    queryFn: async () => (await base44.functions.invoke('googleClassroomData', { action: 'list' })).data.courses,
    staleTime: 5 * 60 * 1000,
  });
  useEffect(() => { if (!selected && courses.length) setSelected(courses[0].id); }, [courses, selected]);
  const course = courses.find((c) => c.id === selected);

  return (
    <div className="min-h-screen bg-calm-bg font-body text-calm-ink">
      <Nav />
      <ConnectHero pageId="admin-classroom" back="/admin/centro" backLabel="Admin" tag="Admin" title="Google Classroom" subtitle="Cursos, estudiantes y trabajos de clase en un solo lugar." />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 lg:py-10">
        {!isPending && !error && !courses.length ? (
          <section className={`${calmCard} mx-auto max-w-xl p-8 text-center`}>
            <GraduationCap className="mx-auto text-calm-sage" size={32} />
            <h2 className="mt-3 font-heading text-2xl">Aún no hay cursos</h2>
            <p className="mt-2 text-sm text-calm-muted">La cuenta de Classroom conectada no tiene cursos. Cuando crees uno en Google Classroom aparecerá aquí automáticamente.</p>
            <a href="https://classroom.google.com" target="_blank" rel="noopener noreferrer" className={`${calmPrimary} mt-5`}>Crear un curso</a>
          </section>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <aside><SourceList items={courses.map((c) => ({ id: c.id, label: c.name, sub: c.section }))} selected={selected} onSelect={setSelected} loading={isPending} error={error} emptyText="" icon={GraduationCap} /></aside>
            <section>{course && <ClassroomCoursePanel key={course.id} course={course} />}</section>
          </div>
        )}
      </main>
    </div>
  );
}
import { BookOpen, Users, Globe, Clock, GraduationCap, Star } from "lucide-react";

const COURSES = [
  { id: 16, title: "Escuela del Reino de los Cielos", lang: "ES", lessons: 10, enrolled: 92, icon: "👑", color: "from-[#023E87] to-[#1565c0]", schedule: "Martes c/2 sem · 7–8:30PM" },
  { id: 17, title: "Escuela de Ministerios", lang: "ES", lessons: 13, enrolled: null, icon: "⚡", color: "from-[#357a32] to-[#4caf50]", schedule: "Secuencial" },
  { id: 20, title: "School of the Kingdom of Heaven", lang: "EN", lessons: 6, enrolled: null, icon: "🌍", color: "from-[#764DF0] to-[#9c7df5]", schedule: "Flexible" },
  { id: 6, title: "El Líder", lang: "ES", lessons: 5, enrolled: null, icon: "🎯", color: "from-[#ca3120] to-[#f44336]", schedule: "Próximamente" },
  { id: 5, title: "Lo Primero", lang: "ES", lessons: 5, enrolled: null, icon: "🔥", color: "from-[#008196] to-[#00bcd4]", schedule: "On-demand" },
  { id: 4, title: "Panorama Bíblico", lang: "ES", lessons: 5, enrolled: null, icon: "📖", color: "from-[#e65100] to-[#ff9800]", schedule: "On-demand" },
];

export default function UniversityCourses() {
  return (
    <section className="py-20 lg:py-28 px-4 lg:px-20 bg-[#0d1130]">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[520px] mb-14">
          <span className="font-sans text-[12px] font-bold tracking-[3px] uppercase text-[#764DF0] mb-3 block">Cursos Activos</span>
          <h2 className="font-sans font-extrabold text-white text-[28px] lg:text-[36px] leading-tight mb-3">Nuestro Currículo</h2>
          <p className="font-sans text-white/75 text-[16px] leading-relaxed">
            6 cursos activos diseñados para formarte como hijo, líder y ministro del Reino.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {COURSES.map((c) => (
            <a key={c.id} href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
              className="group bg-white/[0.03] border border-white/[0.07] rounded-xl overflow-hidden hover:border-[#764DF0]/50 hover:-translate-y-1.5 transition-all duration-300">
              <div className={`h-[100px] bg-gradient-to-br ${c.color} flex items-center justify-center relative`}>
                <span className="text-[40px]">{c.icon}</span>
                <span className="absolute top-3 left-3 bg-black/30 text-white font-sans text-[10px] font-bold px-2 py-0.5 rounded tracking-wider">{c.lang}</span>
                {c.enrolled && (
                  <span className="absolute top-3 right-3 bg-white/20 text-white font-sans text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                    <Users size={10} /> {c.enrolled}
                  </span>
                )}
              </div>
              <div className="p-5">
                <h4 className="font-sans font-bold text-white text-[16px] mb-2 leading-snug group-hover:text-[#764DF0] transition-colors">{c.title}</h4>
                <div className="flex flex-wrap gap-3 text-[12px] text-white/50 font-sans mb-3">
                  <span className="flex items-center gap-1"><BookOpen size={12} /> {c.lessons} lecciones</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {c.schedule}</span>
                </div>
                <span className="font-sans text-[12px] font-bold text-[#764DF0] group-hover:underline">Ver curso →</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
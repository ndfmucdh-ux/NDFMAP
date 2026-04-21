import { BookOpen, Clock, Users, CheckCircle } from "lucide-react";

const COURSES = [
  { id: 16, title: "Escuela del Reino de los Cielos", lang: "ES", lessons: 10, enrolled: 92, icon: "👑", color: "bg-purple-600", schedule: "Martes c/2 sem · 7–8:30PM", features: ["Identidad de hijo", "Fundamentos del Reino", "Autoridad espiritual"] },
  { id: 17, title: "Escuela de Ministerios", lang: "ES", lessons: 13, enrolled: null, icon: "⚡", color: "bg-emerald-600", schedule: "Secuencial", features: ["Servicio práctico", "Dones y llamado", "Liderazgo ministerial"] },
  { id: 20, title: "School of the Kingdom", lang: "EN", lessons: 6, enrolled: null, icon: "🌍", color: "bg-indigo-600", schedule: "Flexible", features: ["Identity in Christ", "Kingdom foundations", "Spiritual authority"] },
  { id: 6, title: "El Líder", lang: "ES", lessons: 5, enrolled: null, icon: "🎯", color: "bg-rose-600", schedule: "Próximamente", features: ["Carácter del líder", "Toma de decisiones", "Formación de equipos"] },
  { id: 5, title: "Lo Primero", lang: "ES", lessons: 5, enrolled: null, icon: "🔥", color: "bg-cyan-600", schedule: "On-demand", features: ["Primeros pasos", "Hábitos espirituales", "Vida devocional"] },
  { id: 4, title: "Panorama Bíblico", lang: "ES", lessons: 5, enrolled: null, icon: "📖", color: "bg-amber-600", schedule: "On-demand", features: ["AT y NT panorámico", "Contexto histórico", "Aplicación personal"] },
];

export default function UniversityCourses() {
  return (
    <section className="py-20 lg:py-28 px-6 lg:px-12 bg-[#0A0818]">
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="max-w-[520px]">
            <span className="text-[10px] font-bold tracking-[3px] uppercase text-purple-400 mb-3 block">Cursos Activos</span>
            <h2 className="text-[clamp(26px,4vw,44px)] font-black text-white leading-tight mb-3">Nuestro Currículo</h2>
            <p className="text-[15px] text-white/45 leading-relaxed">6 cursos diseñados para formarte como hijo, líder y ministro del Reino.</p>
          </div>
          <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[12px] font-semibold text-purple-300 border border-purple-500/30 px-4 py-2 rounded-lg hover:border-purple-400 hover:bg-purple-500/10 transition-all self-start md:self-auto whitespace-nowrap">
            Ver todos en Moodle →
          </a>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {COURSES.map((c) => (
            <a key={c.id} href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
              className="group bg-white/[0.03] border border-white/8 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-purple-500/30 hover:bg-white/[0.06] hover:shadow-lg hover:shadow-purple-900/20 relative overflow-hidden">
              <div className={`w-12 h-12 rounded-xl ${c.color} flex items-center justify-center text-[22px] mb-4`}>
                {c.icon}
              </div>
              <h4 className="text-[16px] font-bold text-white group-hover:text-purple-300 transition-colors mb-2">{c.title}</h4>
              <div className="flex flex-wrap gap-3 text-[11px] text-white/35 mb-4">
                <span className="flex items-center gap-1"><BookOpen size={11} /> {c.lessons} lecciones</span>
                <span className="flex items-center gap-1"><Clock size={11} /> {c.schedule}</span>
                {c.enrolled && <span className="flex items-center gap-1"><Users size={11} /> {c.enrolled}</span>}
              </div>
              <ul className="space-y-1.5 mb-4">
                {c.features.map((f, fi) => (
                  <li key={fi} className="flex items-center gap-2 text-[12px] text-white/50">
                    <CheckCircle size={11} className="text-purple-400/60 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="bg-white/10 text-white/50 font-bold px-2 py-0.5 rounded text-[10px]">{c.lang}</span>
                <span className="bg-emerald-500/15 text-emerald-400 font-bold px-2 py-0.5 rounded text-[10px]">GRATIS</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
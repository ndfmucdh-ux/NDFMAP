import { BookOpen, Clock, Users, CheckCircle } from "lucide-react";

const COURSES = [
  { id: 16, title: "Escuela del Reino de los Cielos", lang: "ES", lessons: 10, enrolled: 92, icon: "👑", color: "bg-[#023E87]", borderColor: "hover:border-[#023E87]", schedule: "Martes c/2 sem · 7–8:30PM", features: ["Identidad de hijo", "Fundamentos del Reino", "Autoridad espiritual"] },
  { id: 17, title: "Escuela de Ministerios", lang: "ES", lessons: 13, enrolled: null, icon: "⚡", color: "bg-green-600", borderColor: "hover:border-green-600", schedule: "Secuencial", features: ["Servicio práctico", "Dones y llamado", "Liderazgo ministerial"] },
  { id: 20, title: "School of the Kingdom", lang: "EN", lessons: 6, enrolled: null, icon: "🌍", color: "bg-[#764DF0]", borderColor: "hover:border-[#764DF0]", schedule: "Flexible", features: ["Identity in Christ", "Kingdom foundations", "Spiritual authority"] },
  { id: 6, title: "El Líder", lang: "ES", lessons: 5, enrolled: null, icon: "🎯", color: "bg-red-500", borderColor: "hover:border-red-500", schedule: "Próximamente", features: ["Carácter del líder", "Toma de decisiones", "Formación de equipos"] },
  { id: 5, title: "Lo Primero", lang: "ES", lessons: 5, enrolled: null, icon: "🔥", color: "bg-cyan-600", borderColor: "hover:border-cyan-600", schedule: "On-demand", features: ["Primeros pasos", "Hábitos espirituales", "Vida devocional"] },
  { id: 4, title: "Panorama Bíblico", lang: "ES", lessons: 5, enrolled: null, icon: "📖", color: "bg-orange-500", borderColor: "hover:border-orange-500", schedule: "On-demand", features: ["AT y NT panorámico", "Contexto histórico", "Aplicación personal"] },
];

export default function UniversityCourses() {
  return (
    <section className="py-20 lg:py-24 px-4 lg:px-6 bg-gray-50">
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="max-w-[520px]">
            <span className="text-[11px] font-bold tracking-[2px] uppercase text-[#023E87] mb-3 block">Cursos Activos</span>
            <h2 className="text-[clamp(26px,4vw,44px)] font-extrabold text-[#14224A] leading-tight mb-3">Nuestro Currículo</h2>
            <p className="text-[16px] text-gray-500 leading-relaxed">6 cursos diseñados para formarte como hijo, líder y ministro del Reino.</p>
          </div>
          <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#023E87] border border-gray-200 px-4 py-2 rounded-md hover:border-[#023E87] hover:bg-[#e8f0fb] transition-all self-start md:self-auto whitespace-nowrap">
            Ver todos en Moodle →
          </a>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {COURSES.map((c) => (
            <a key={c.id} href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
              className={`group bg-white border border-gray-200 rounded-xl p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${c.borderColor} relative overflow-hidden`}>
              <div className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className={`h-full ${c.color}`} />
              </div>
              <div className={`w-12 h-12 rounded-lg ${c.color} flex items-center justify-center text-[22px] mb-4`}>
                {c.icon}
              </div>
              <div className="flex items-center gap-2 mb-2">
                <h4 className="text-[16px] font-bold text-[#14224A] group-hover:text-[#023E87] transition-colors">{c.title}</h4>
              </div>
              <div className="flex flex-wrap gap-3 text-[12px] text-gray-400 mb-4">
                <span className="flex items-center gap-1"><BookOpen size={12} /> {c.lessons} lecciones</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {c.schedule}</span>
                {c.enrolled && <span className="flex items-center gap-1"><Users size={12} /> {c.enrolled}</span>}
              </div>
              <ul className="space-y-1.5 mb-4">
                {c.features.map((f, fi) => (
                  <li key={fi} className="flex items-center gap-2 text-[13px] text-gray-500">
                    <CheckCircle size={12} className="text-green-500 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-2 text-[12px]">
                <span className="bg-gray-100 text-gray-500 font-bold px-2 py-0.5 rounded text-[10px]">{c.lang}</span>
                <span className="bg-green-50 text-green-600 font-bold px-2 py-0.5 rounded text-[10px]">GRATIS</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
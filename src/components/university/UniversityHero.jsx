import { CheckCircle, ArrowRight } from "lucide-react";

export default function UniversityHero() {
  return (
    <section className="pt-28 lg:pt-36 pb-16 lg:pb-20 px-4 lg:px-6">
      <div className="max-w-[1280px] mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-[#f0ebff] text-[#764DF0] text-[12px] font-bold px-3 py-1 rounded-full mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#764DF0]" />
          Inscripciones Abiertas 2026
        </div>

        <h1 className="text-[clamp(36px,6vw,68px)] font-extrabold text-[#14224A] leading-[1.08] mb-5 max-w-[840px] mx-auto">
          Formación para la vida y el <span className="text-[#023E87]">ministerio</span>
        </h1>

        <p className="text-[17px] text-gray-500 max-w-[540px] mx-auto mb-9 leading-relaxed">
          Formamos hijos con identidad en Cristo, líderes con carácter y ministros que transforman su ciudad — presencial y online.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap mb-14">
          <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#023E87] text-white text-[14px] font-semibold px-6 py-3 rounded-lg hover:bg-[#012d63] hover:-translate-y-0.5 hover:shadow-lg transition-all">
            Comienza Gratis <ArrowRight size={16} />
          </a>
          <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-gray-600 text-[14px] font-semibold px-6 py-3 rounded-lg border border-gray-200 hover:border-[#023E87] hover:bg-[#e8f0fb] transition-all">
            Ya tengo cuenta
          </a>
        </div>

        <div className="flex items-center justify-center gap-7 flex-wrap text-[13px] text-gray-400 mb-14">
          {["6 cursos activos", "Certificado digital", "100% gratuito"].map((t, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <CheckCircle size={14} className="text-green-500" /> {t}
            </span>
          ))}
        </div>

        {/* Dashboard Preview */}
        <div className="max-w-[1000px] mx-auto rounded-2xl overflow-hidden shadow-xl border border-gray-200 bg-gray-50">
          <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
            </div>
            <div className="flex-1 bg-gray-100 rounded-md px-3 py-1 text-[11px] text-gray-400">ucdhuniversity.org/moodle</div>
          </div>
          <div className="grid grid-cols-[180px_1fr]">
            <div className="bg-[#14224A] p-4 hidden md:block">
              <div className="flex items-center gap-2 text-white text-[13px] font-bold border-b border-white/10 pb-3 mb-3">
                <span className="text-[#764DF0] text-[16px]">✦</span> UCDHU
              </div>
              {["Dashboard", "Mis Cursos", "Calendario", "Calificaciones", "Certificados", "Comunidad"].map((item, i) => (
                <div key={i} className={`text-[11px] px-2 py-2 rounded-md flex items-center gap-2 mb-0.5 ${i === 0 ? "bg-white/10 text-white border-l-2 border-[#764DF0]" : "text-white/50"}`}>
                  {item}
                </div>
              ))}
            </div>
            <div className="bg-gray-50 p-4 md:p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-[14px] font-bold text-[#14224A]">Dashboard</div>
                  <div className="text-[11px] text-gray-400">Bienvenido, Estudiante</div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-4">
                {[
                  { val: "6", label: "Cursos", color: "text-[#023E87]" },
                  { val: "92", label: "Estudiantes", color: "text-green-600" },
                  { val: "44", label: "Lecciones", color: "text-[#764DF0]" },
                  { val: "100%", label: "Gratis", color: "text-amber-600" },
                ].map((s, i) => (
                  <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                    <div className={`text-[20px] font-extrabold ${s.color}`}>{s.val}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="grid md:grid-cols-2 gap-2.5">
                <div className="bg-white border border-gray-200 rounded-lg p-3">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Cursos Recientes</div>
                  {["Escuela del Reino", "Escuela de Ministerios", "Panorama Bíblico"].map((c, i) => (
                    <div key={i} className="flex items-center gap-2 py-1.5 border-b border-gray-50 last:border-0 text-[11px] text-gray-600">
                      <span className={`w-1.5 h-1.5 rounded-full ${["bg-[#023E87]", "bg-green-500", "bg-amber-500"][i]}`} />
                      {c}
                    </div>
                  ))}
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-3">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Próximas Sesiones</div>
                  {["Mar · Escuela del Reino · 7PM", "Jue · Ministerios · 7PM", "Sáb · Lo Primero · 10AM"].map((s, i) => (
                    <div key={i} className="flex items-center gap-2 py-1.5 border-b border-gray-50 last:border-0 text-[11px] text-gray-600">
                      <span className={`w-1.5 h-1.5 rounded-full ${["bg-[#764DF0]", "bg-cyan-500", "bg-red-400"][i]}`} />
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
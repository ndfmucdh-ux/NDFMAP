import { useState, useEffect } from "react";
import { BookOpen, Users, ExternalLink, GraduationCap } from "lucide-react";
import { base44 } from "@/api/base44Client";

/* Fallback hardcoded courses — used only if Moodle hasn't been synced yet */
const FALLBACK_COURSES = [
  { moodle_id: 16, fullname: "Escuela del Reino de los Cielos", language: "ES", lessons_count: 10, enrolled_count: 92, icon: "👑", color: "from-[#023E87] to-[#1565c0]" },
  { moodle_id: 17, fullname: "Escuela de Ministerios", language: "ES", lessons_count: 13, enrolled_count: 0, icon: "⚡", color: "from-[#357a32] to-[#4caf50]" },
  { moodle_id: 20, fullname: "School of the Kingdom of Heaven", language: "EN", lessons_count: 6, enrolled_count: 0, icon: "🌍", color: "from-[#764DF0] to-[#9c7df5]" },
  { moodle_id: 6, fullname: "El Líder", language: "ES", lessons_count: 5, enrolled_count: 0, icon: "🎯", color: "from-[#ca3120] to-[#f44336]" },
  { moodle_id: 5, fullname: "Lo Primero", language: "ES", lessons_count: 5, enrolled_count: 0, icon: "🔥", color: "from-[#008196] to-[#00bcd4]" },
  { moodle_id: 4, fullname: "Panorama Bíblico", language: "ES", lessons_count: 5, enrolled_count: 0, icon: "📖", color: "from-[#e65100] to-[#ff9800]" },
];

const COLOR_PALETTE = [
  "from-[#023E87] to-[#1565c0]",
  "from-[#357a32] to-[#4caf50]",
  "from-[#764DF0] to-[#9c7df5]",
  "from-[#ca3120] to-[#f44336]",
  "from-[#008196] to-[#00bcd4]",
  "from-[#e65100] to-[#ff9800]",
];

const ICON_BY_KEYWORD = (title) => {
  const t = (title || "").toLowerCase();
  if (/reino|kingdom/.test(t)) return "👑";
  if (/ministr/.test(t)) return "⚡";
  if (/líder|leader|lider/.test(t)) return "🎯";
  if (/biblico|biblical|panorama/.test(t)) return "📖";
  if (/primero|first/.test(t)) return "🔥";
  if (/english|school of/.test(t)) return "🌍";
  return "🎓";
};

export default function UniversityCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await base44.entities.MoodleCourse.filter({ visible: true }, "-enrolled_count", 100);
        if (data && data.length > 0) {
          setCourses(data);
          setUsingFallback(false);
        } else {
          setCourses(FALLBACK_COURSES);
          setUsingFallback(true);
        }
      } catch (e) {
        setCourses(FALLBACK_COURSES);
        setUsingFallback(true);
      }
      setLoading(false);
    };
    load();
  }, []);

  return (
    <section className="py-20 lg:py-28 px-4 lg:px-20 bg-[#0d1130]">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[520px] mb-14">
          <span className="font-sans text-[12px] font-bold tracking-[3px] uppercase text-[#764DF0] mb-3 block">Cursos Activos</span>
          <h2 className="font-sans font-extrabold text-white text-[28px] lg:text-[36px] leading-tight mb-3">Nuestro Currículo</h2>
          <p className="font-sans text-white/75 text-[16px] leading-relaxed">
            {loading ? "Cargando cursos…" : `${courses.length} curso${courses.length !== 1 ? "s" : ""} ${usingFallback ? "destacados" : "activos desde Moodle Awaken"} diseñados para formarte como hijo, líder y ministro del Reino.`}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((c, i) => {
            const color = c.color || COLOR_PALETTE[i % COLOR_PALETTE.length];
            const icon = c.icon || ICON_BY_KEYWORD(c.fullname);
            const href = c.course_url || "https://ucdhuniversity.org/uch/moodle/login/index.php";
            const lang = c.language || "ES";
            return (
              <a key={c.moodle_id || c.id || i} href={href} target="_blank" rel="noopener noreferrer"
                className="group bg-white/[0.03] border border-white/[0.07] rounded-xl overflow-hidden hover:border-[#764DF0]/50 hover:-translate-y-1.5 transition-all duration-300">
                <div className={`h-[100px] bg-gradient-to-br ${color} flex items-center justify-center relative overflow-hidden`}>
                  {c.course_image ? (
                    <img src={c.course_image} alt={c.fullname} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                  ) : null}
                  <span className="text-[40px] relative z-10">{icon}</span>
                  <span className="absolute top-3 left-3 bg-black/40 text-white font-sans text-[10px] font-bold px-2 py-0.5 rounded tracking-wider z-10">{lang}</span>
                  {c.enrolled_count > 0 && (
                    <span className="absolute top-3 right-3 bg-white/20 backdrop-blur text-white font-sans text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 z-10">
                      <Users size={10} /> {c.enrolled_count}
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h4 className="font-sans font-bold text-white text-[16px] mb-2 leading-snug group-hover:text-[#764DF0] transition-colors line-clamp-2">{c.fullname || c.displayname}</h4>
                  {c.category_name && (
                    <span className="inline-block font-sans text-[10px] font-bold text-[#764DF0]/70 bg-[#764DF0]/10 px-2 py-0.5 rounded mb-2">{c.category_name}</span>
                  )}
                  {c.summary && (
                    <p className="font-sans text-[12px] text-white/55 leading-relaxed mb-3 line-clamp-2">{c.summary}</p>
                  )}
                  <div className="flex flex-wrap gap-3 text-[12px] text-white/50 font-sans mb-3">
                    {c.lessons_count > 0 && (
                      <span className="flex items-center gap-1"><BookOpen size={12} /> {c.lessons_count} lecciones</span>
                    )}
                    {c.instructors?.length > 0 && (
                      <span className="flex items-center gap-1"><GraduationCap size={12} /> {c.instructors.length} maestro{c.instructors.length !== 1 ? "s" : ""}</span>
                    )}
                  </div>
                  {c.instructors?.length > 0 && (
                    <div className="flex -space-x-2 mb-3">
                      {c.instructors.slice(0, 4).map((inst, idx) => (
                        inst.profile_image ? (
                          <img key={idx} src={inst.profile_image} alt={inst.fullname} title={inst.fullname} className="w-7 h-7 rounded-full border-2 border-[#0d1130] object-cover" />
                        ) : (
                          <div key={idx} title={inst.fullname} className="w-7 h-7 rounded-full border-2 border-[#0d1130] bg-[#764DF0]/30 flex items-center justify-center text-white text-[10px] font-bold">
                            {(inst.fullname || "?").charAt(0)}
                          </div>
                        )
                      ))}
                    </div>
                  )}
                  <span className="font-sans text-[12px] font-bold text-[#764DF0] group-hover:underline inline-flex items-center gap-1">
                    Ver curso <ExternalLink size={11} />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
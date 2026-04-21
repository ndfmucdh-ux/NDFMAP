import { ArrowRight } from "lucide-react";

export default function UniversityEnrollment() {
  return (
    <section className="relative py-20 lg:py-28 overflow-hidden bg-gradient-to-br from-purple-900 via-[#1a0d3a] to-indigo-900">
      {/* Decorative ribbon elements */}
      <div className="absolute top-0 right-[10%] bottom-0 w-[3px] bg-gradient-to-b from-transparent via-purple-500/30 to-transparent" />
      <div className="absolute top-0 right-[15%] bottom-0 w-[2px] bg-gradient-to-b from-transparent via-indigo-400/20 to-transparent" />
      <div className="absolute top-[-100px] right-[-100px] w-[400px] h-[400px] rounded-full bg-purple-500/[0.06]" />
      <div className="absolute bottom-[-80px] left-[-80px] w-[300px] h-[300px] rounded-full bg-indigo-500/[0.05]" />
      
      <div className="relative z-10 max-w-[700px] mx-auto text-center px-4">
        <h2 className="text-[clamp(26px,4vw,42px)] font-black text-white leading-tight mb-4">
          ¿Listo para crecer?
        </h2>
        <p className="text-[16px] text-white/60 mb-9 leading-relaxed">
          Únete a una comunidad de estudiantes que están siendo transformados para transformar. Inscripción 100% gratuita.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white text-[#1a0d3a] text-[14px] font-bold px-7 py-3.5 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
            Comienza Gratis <ArrowRight size={16} />
          </a>
          <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-white text-[14px] font-semibold px-7 py-3.5 rounded-xl border border-white/20 hover:bg-white/10 transition-all">
            Ya tengo cuenta
          </a>
        </div>
      </div>
    </section>
  );
}
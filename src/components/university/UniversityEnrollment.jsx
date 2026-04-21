import { ArrowRight } from "lucide-react";

export default function UniversityEnrollment() {
  return (
    <section className="relative py-20 lg:py-24 overflow-hidden bg-gradient-to-br from-[#14224A] via-[#023E87] to-[#764DF0]">
      <div className="absolute top-[-100px] right-[-100px] w-[400px] h-[400px] rounded-full bg-white/[0.04]" />
      <div className="absolute bottom-[-80px] left-[-80px] w-[300px] h-[300px] rounded-full bg-white/[0.03]" />
      
      <div className="relative z-10 max-w-[700px] mx-auto text-center px-4">
        <h2 className="text-[clamp(26px,4vw,42px)] font-extrabold text-white leading-tight mb-4">
          ¿Listo para crecer?
        </h2>
        <p className="text-[16px] text-white/80 mb-9 leading-relaxed">
          Únete a una comunidad de estudiantes que están siendo transformados para transformar. Inscripción 100% gratuita.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white text-[#023E87] text-[14px] font-semibold px-7 py-3 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all">
            Comienza Gratis <ArrowRight size={16} />
          </a>
          <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-white text-[14px] font-semibold px-7 py-3 rounded-lg border border-white/30 hover:bg-white/10 transition-all">
            Ya tengo cuenta
          </a>
        </div>
      </div>
    </section>
  );
}
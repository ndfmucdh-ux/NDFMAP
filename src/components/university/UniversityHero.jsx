import { ArrowRight, CheckCircle } from "lucide-react";

export default function UniversityHero() {
  return (
    <section className="relative min-h-[100vh] flex items-end overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src="https://ucdhuniversity.org/images/s56.png"
          alt=""
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B1A] via-[#0D0B1A]/70 to-[#0D0B1A]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D0B1A]/80 via-transparent to-transparent" />
      </div>

      {/* Animated vertical ribbon lines */}
      <div className="absolute right-[8%] top-0 bottom-0 w-[3px] bg-gradient-to-b from-transparent via-purple-500/60 to-transparent animate-pulse" />
      <div className="absolute right-[12%] top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-indigo-400/40 to-transparent animate-pulse" style={{ animationDelay: "0.5s" }} />
      <div className="absolute right-[16%] top-0 bottom-0 w-[3px] bg-gradient-to-b from-transparent via-purple-600/50 to-transparent animate-pulse" style={{ animationDelay: "1s" }} />
      <div className="absolute right-[20%] top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-violet-400/30 to-transparent animate-pulse" style={{ animationDelay: "1.5s" }} />
      <div className="absolute right-[5%] top-0 bottom-0 w-[4px] bg-gradient-to-b from-transparent via-fuchsia-500/40 to-transparent animate-pulse" style={{ animationDelay: "0.3s" }} />

      {/* Content */}
      <div className="relative z-10 w-full pb-16 lg:pb-24 pt-32 px-6 lg:px-12">
        <div className="max-w-[1280px] mx-auto">
          <div className="max-w-[640px]">
            <p className="text-[10px] font-bold tracking-[4px] uppercase text-purple-400 mb-4">
              UNIVERSIDAD BÍBLICA
            </p>
            <h1 className="text-[clamp(40px,8vw,80px)] font-black text-white leading-[0.95] mb-6 tracking-tight">
              DIMENSIONES
            </h1>
            <p className="text-[16px] lg:text-[18px] text-white/70 leading-relaxed mb-4 max-w-[480px]">
              Formamos hijos con identidad en Cristo, líderes con carácter y ministros que transforman su ciudad — presencial y online.
            </p>
            <p className="text-[13px] text-white/40 mb-8">
              Grandville, Michigan
            </p>

            <div className="flex items-center gap-3 flex-wrap mb-8">
              <a href="https://ucdhuniversity.org/uch/moodle/login/signup.php" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-purple-600 text-white text-[13px] font-bold px-7 py-3.5 rounded-xl hover:bg-purple-500 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-purple-500/30 transition-all">
                Comienza Gratis <ArrowRight size={16} />
              </a>
              <a href="https://ucdhuniversity.org/uch/moodle/login/index.php" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-white/70 text-[13px] font-semibold px-6 py-3.5 rounded-xl border border-white/15 hover:border-purple-500/40 hover:bg-white/5 transition-all">
                Ya tengo cuenta
              </a>
            </div>

            <div className="flex items-center gap-6 flex-wrap text-[12px] text-white/40">
              {["6 cursos activos", "Certificado digital", "100% gratuito"].map((t, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  <CheckCircle size={13} className="text-purple-400" /> {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
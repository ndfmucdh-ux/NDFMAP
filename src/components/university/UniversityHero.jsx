import { GraduationCap, Play } from "lucide-react";

export default function UniversityHero() {
  return (
    <section className="relative min-h-[85vh] flex items-end overflow-hidden">
      <div className="absolute inset-0">
        <img src="https://ucdhuniversity.org/images/portada-33.webp" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#101435]/50" />
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-[#101435] to-transparent" />
      </div>
      <div className="relative z-10 w-full pb-16 lg:pb-24 px-4 lg:px-20">
        <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row items-end justify-between gap-8">
          <div>
            <h1 className="font-sans font-extrabold text-white uppercase leading-none" style={{ fontSize: "clamp(56px, 10vw, 120px)" }}>UCDH</h1>
            <h1 className="font-sans font-extrabold text-white uppercase leading-none mb-6" style={{ fontSize: "clamp(56px, 10vw, 120px)" }}>University</h1>
          </div>
          <div className="lg:max-w-[380px] pb-2">
            <p className="font-sans text-white/90 text-[16px] leading-relaxed mb-4">
              Formamos <strong className="text-white">hijos</strong> con identidad en Cristo, <strong className="text-white">líderes</strong> con carácter, y <strong className="text-white">ministros</strong> que transforman su ciudad.
            </p>
            <div>
              <h4 className="font-sans font-bold text-white text-[20px]">Grandville, Michigan</h4>
              <p className="font-sans text-white/85 text-[14px]">Presencial & Online</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
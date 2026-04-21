import { Star } from "lucide-react";

export default function UniversityVision() {
  return (
    <section className="relative py-20 lg:py-28 overflow-hidden">
      <div className="absolute inset-0">
        <img src="https://ucdhuniversity.org/images/background/2.webp" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#0D0B1A]/85" />
      </div>
      <div className="relative z-10 max-w-[700px] mx-auto text-center px-4">
        <div className="flex justify-center gap-1 mb-6">
          {[1,2,3,4,5].map(i => <Star key={i} size={18} className="text-purple-400 fill-purple-400" />)}
        </div>
        <blockquote className="text-[20px] lg:text-[28px] font-bold text-white leading-snug mb-6">
          "No se trata solo de información, sino de formación. Queremos que cada estudiante se convierta en un hijo que transforma su entorno."
        </blockquote>
        <div className="flex items-center justify-center gap-3 mb-2">
          <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png" alt="Danny Soria" className="w-11 h-11 rounded-full object-cover object-top border-2 border-purple-500/40" />
          <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f0bf29f12_IMG_9684.jpg" alt="Damaris Soria" className="w-11 h-11 rounded-full object-cover object-top border-2 border-purple-500/40" />
        </div>
        <p className="text-[14px] font-bold text-white">Ap. Danny & Damaris Soria</p>
        <p className="text-[12px] text-white/50">Directores, Universidad: Dimensiones</p>
      </div>
    </section>
  );
}
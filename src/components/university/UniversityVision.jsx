import { Quote } from "lucide-react";

export default function UniversityVision() {
  return (
    <section className="relative min-h-[420px] flex items-center justify-center py-24 overflow-hidden">
      <div className="absolute inset-0">
        <img src="https://ucdhuniversity.org/images/background/2.webp" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#101435]/75" />
        <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-[#101435] to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-[#101435] to-transparent" />
      </div>
      <div className="relative z-10 max-w-[700px] text-center px-4">
        <Quote size={48} className="text-[#764DF0] mx-auto mb-6" />
        <h3 className="font-sans font-bold text-white text-[22px] lg:text-[30px] leading-[1.4] mb-5">
          "No se trata solo de información, sino de formación. Queremos que cada estudiante se convierta en un hijo que transforma su entorno."
        </h3>
        <p className="font-sans text-[#764DF0] text-[14px] font-bold uppercase tracking-[2px] mb-4">Ap. Danny & Damaris Soria</p>
        <div className="flex items-center justify-center gap-4">
          <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/9313090ec_Image3.jpg" alt="Danny Soria" className="w-14 h-14 rounded-full object-cover object-top border-2 border-[#764DF0]" />
          <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/b9a4ff352_GrokImage2026-09-25at65941PM.png" alt="Damaris Soria" className="w-14 h-14 rounded-full object-cover object-top border-2 border-[#764DF0]" />
        </div>
      </div>
    </section>
  );
}
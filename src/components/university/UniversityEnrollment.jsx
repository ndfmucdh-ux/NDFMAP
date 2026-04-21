export default function UniversityEnrollment() {
  return (
    <section className="relative py-20 lg:py-28 overflow-hidden">
      <div className="absolute inset-0">
        <img src="https://ucdhuniversity.org/images/background/7.webp" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#101435]/70" />
        <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-[#101435] to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-[#101435] to-transparent" />
      </div>
      <div className="relative z-10 max-w-[1200px] mx-auto px-4 lg:px-20 text-center">
        <span className="font-sans text-[12px] font-bold tracking-[3px] uppercase text-[#764DF0] mb-3 block">Inscripciones</span>
        <h2 className="font-sans font-extrabold text-white text-[28px] lg:text-[36px] leading-tight mb-4">Comienza Tu Camino</h2>
        <p className="font-sans text-white/75 text-[16px] max-w-[600px] mx-auto mb-12">Accede a la plataforma de aprendizaje Moodle para registrarte o iniciar sesión en tus cursos.</p>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-[900px] mx-auto">
          {[
            { title: "Regístrate", desc: "Crea tu cuenta y accede a todos los módulos formativos de Universidad: Dimensiones.", href: "https://ucdhuniversity.org/uch/moodle/login/signup.php", bg: "https://ucdhuniversity.org/images/misc/l3.webp" },
            { title: "Ingresa", desc: "Ya tienes cuenta? Accede directamente a tu panel de estudiante.", href: "https://ucdhuniversity.org/uch/moodle/login/index.php", bg: "https://ucdhuniversity.org/images/misc/l4.webp" },
          ].map((card, i) => (
            <a key={i} href={card.href} target="_blank" rel="noopener noreferrer"
              className="relative rounded-xl overflow-hidden p-10 text-center shadow-xl hover:-translate-y-1.5 transition-all duration-300 group block">
              <div className="absolute inset-0">
                <img src={card.bg} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-[#101435]/85" />
              </div>
              <div className="relative z-10">
                <img src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/f7e2ca69c_RedUCDHLogo21.jpg" alt="Logo" className="h-16 w-16 mx-auto mb-6 rounded-full object-cover opacity-90" />
                <h2 className="font-sans font-extrabold text-white text-[24px] mb-3">{card.title}</h2>
                <p className="font-sans text-white/70 text-[15px] mb-6">{card.desc}</p>
                <span className="inline-block bg-[#764DF0] text-white font-sans font-bold text-[14px] px-7 py-3 rounded-lg hover:bg-[#442490] transition-colors group-hover:-translate-y-0.5 transition-transform">
                  {card.title} →
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
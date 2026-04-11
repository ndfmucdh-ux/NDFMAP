import { useState } from "react";
import { Sparkles, Check, Users } from "lucide-react";

const INTEREST_CATEGORIES = [
  { id: "espiritual", label: "Crecimiento Espiritual", color: "from-amber-500 to-orange-600", image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=300&q=80" },
  { id: "matrimonio", label: "Matrimonio y Familia", color: "from-pink-500 to-rose-600", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=300&q=80" },
  { id: "finanzas", label: "Finanzas Bíblicas", color: "from-emerald-500 to-teal-600", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&q=80" },
  { id: "liderazgo", label: "Liderazgo", color: "from-blue-500 to-indigo-600", image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=300&q=80" },
  { id: "jovenes", label: "Jóvenes", color: "from-violet-500 to-purple-600", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=300&q=80" },
  { id: "sanidad", label: "Sanidad y Restauración", color: "from-cyan-500 to-sky-600", image: "https://images.unsplash.com/photo-1508963493744-76fce69379c0?w=300&q=80" },
];

export default function MentorMatchingPanel({ mentors, selectedCategories, onCategoriesChange, selectedMentor, onMentorChange }) {
  const matchedMentors = mentors.filter(m => {
    if (selectedCategories.length === 0) return true;
    const mentorCats = m.categories || [];
    const mentorSpecialties = (m.specialties || "").toLowerCase();
    return selectedCategories.some(c => mentorCats.includes(c) || mentorSpecialties.includes(c));
  });

  return (
    <div className="space-y-5">
      {/* Category Selection */}
      <div>
        <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Sparkles size={12} className="text-ndfm-gold" /> Selecciona tus áreas de interés
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {INTEREST_CATEGORIES.map(cat => {
            const selected = selectedCategories.includes(cat.id);
            return (
              <button key={cat.id} onClick={() => {
                if (selected) onCategoriesChange(selectedCategories.filter(c => c !== cat.id));
                else onCategoriesChange([...selectedCategories, cat.id]);
              }}
                className={`relative h-[70px] rounded-xl overflow-hidden border transition-all ${selected ? 'border-ndfm-gold shadow-gold' : 'border-white/10 hover:border-white/20'}`}>
                <img src={cat.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0806]/90 to-[#0A0806]/40" />
                <div className="relative z-10 flex items-center justify-between h-full px-3">
                  <span className="font-sans text-[10px] font-bold text-white">{cat.label}</span>
                  {selected && <div className="w-5 h-5 rounded-full bg-ndfm-gold flex items-center justify-center"><Check size={12} className="text-ndfm-dark" /></div>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Matched Mentors */}
      <div>
        <label className="block font-sans text-[11px] text-white/50 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Users size={12} /> Mentores {selectedCategories.length > 0 ? "compatibles" : "disponibles"}
        </label>
        <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
          <button onClick={() => onMentorChange("")}
            className={`w-full p-3 rounded-xl border text-left transition-all ${!selectedMentor ? 'border-ndfm-gold bg-ndfm-gold/10' : 'border-white/10 bg-black/20 hover:border-white/20'}`}>
            <p className="font-sans font-bold text-[12px] text-white">Asignación Automática</p>
            <p className="font-sans text-[10px] text-white/40">El equipo te asignará el mejor mentor</p>
          </button>
          {matchedMentors.map(m => (
            <button key={m.user_email} onClick={() => onMentorChange(m.user_email)}
              className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${selectedMentor === m.user_email ? 'border-ndfm-gold bg-ndfm-gold/10' : 'border-white/10 bg-black/20 hover:border-white/20'}`}>
              <div className="w-10 h-10 rounded-full bg-ndfm-gold/20 border border-ndfm-gold/30 flex items-center justify-center shrink-0 overflow-hidden">
                {m.avatar_url ? <img src={m.avatar_url} className="w-full h-full object-cover" /> : <span className="font-bold text-ndfm-gold text-[14px]">{m.full_name[0]}</span>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans font-bold text-[12px] text-white truncate">{m.full_name}</p>
                <p className="font-sans text-[10px] text-ndfm-gold truncate">{m.specialties}</p>
              </div>
              {selectedMentor === m.user_email && <Check size={16} className="text-ndfm-gold shrink-0" />}
            </button>
          ))}
          {matchedMentors.length === 0 && selectedCategories.length > 0 && (
            <p className="font-sans text-[11px] text-white/25 text-center py-4">No hay mentores con esas especialidades. Intenta "Asignación Automática".</p>
          )}
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import { Star, Share2, Bell, BellOff, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const DAILY_VERSES = [
  { ref: "Salmos 119:105", text: "Lámpara es a mis pies tu palabra, Y lumbrera a mi camino." },
  { ref: "Jeremías 29:11", text: "Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis." },
  { ref: "Filipenses 4:13", text: "Todo lo puedo en Cristo que me fortalece." },
  { ref: "Proverbios 3:5-6", text: "Fíate de Jehová de todo tu corazón, Y no te apoyes en tu propia prudencia. Reconócelo en todos tus caminos, Y él enderezará tus veredas." },
  { ref: "Romanos 8:28", text: "Y sabemos que a los que aman al Padre, todas las cosas les ayudan a bien, esto es, a los que conforme a su propósito son llamados." },
  { ref: "Isaías 41:10", text: "No temas, porque yo estoy contigo; no desmayes, porque yo soy tu el Padre que te esfuerzo." },
  { ref: "Josué 1:9", text: "Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu el Padre estará contigo." },
  { ref: "Mateo 11:28", text: "Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar." },
  { ref: "Salmos 23:1", text: "Jehová es mi pastor; nada me faltará." },
  { ref: "Juan 3:16", text: "Porque de tal manera amó el Padre al mundo, que ha dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna." },
  { ref: "Salmos 46:1", text: "El Padre es nuestro amparo y fortaleza, Nuestro pronto auxilio en las tribulaciones." },
  { ref: "Isaías 40:31", text: "Los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas." },
  { ref: "Gálatas 5:22-23", text: "Mas el fruto del Espíritu es amor, gozo, paz, paciencia, benignidad, bondad, fe, mansedumbre, templanza." },
  { ref: "Hebreos 11:1", text: "Es, pues, la fe la certeza de lo que se espera, la convicción de lo que no se ve." },
  { ref: "Efesios 2:8", text: "Porque por gracia sois salvos por medio de la fe; y esto no de vosotros, pues es don del Padre." },
  { ref: "Romanos 12:2", text: "No os conforméis a este siglo, sino transformaos por medio de la renovación de vuestro entendimiento." },
  { ref: "Salmos 27:1", text: "Jehová es mi luz y mi salvación; ¿de quién temeré?" },
  { ref: "2 Timoteo 1:7", text: "Porque no nos ha dado el Padre espíritu de cobardía, sino de poder, de amor y de dominio propio." },
  { ref: "Proverbios 18:10", text: "Torre fuerte es el nombre de Jehová; A él correrá el justo, y será levantado." },
  { ref: "Salmos 37:4", text: "Deléitate asimismo en Jehová, Y él te concederá las peticiones de tu corazón." },
  { ref: "1 Corintios 10:13", text: "No os ha sobrevenido ninguna tentación que no sea humana." },
  { ref: "Santiago 1:5", text: "Y si alguno de vosotros tiene falta de sabiduría, pídala al Padre, el cual da a todos abundantemente y sin reproche." },
  { ref: "Mateo 6:33", text: "Mas buscad primeramente el reino del Padre y su justicia, y todas estas cosas os serán añadidas." },
  { ref: "Salmos 91:1", text: "El que habita al abrigo del Altísimo morará bajo la sombra del Omnipotente." },
  { ref: "Colosenses 3:23", text: "Y todo lo que hagáis, hacedlo de corazón, como para el Señor y no para los hombres." },
  { ref: "Proverbios 16:3", text: "Encomienda a Jehová tus obras, Y tus pensamientos serán afirmados." },
  { ref: "Salmos 34:18", text: "Cercano está Jehová a los quebrantados de corazón; Y salva a los contritos de espíritu." },
  { ref: "1 Pedro 5:7", text: "Echando toda vuestra ansiedad sobre él, porque él tiene cuidado de vosotros." },
  { ref: "Deuteronomio 31:6", text: "Esforzaos y cobrad ánimo; no temáis, ni tengáis miedo de ellos." },
  { ref: "Miqueas 6:8", text: "Oh hombre, él te ha declarado lo que es bueno, y qué pide Jehová de ti." },
  { ref: "Salmos 139:14", text: "Te alabaré; porque formidables, maravillosas son tus obras." },
];

export function getTodayVerse() {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return DAILY_VERSES[dayOfYear % DAILY_VERSES.length];
}

export default function VerseOfTheDay({ isDark, bgCard }) {
  const todayVerse = getTodayVerse();
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    base44.auth.me().then(me => {
      if (me?.verse_notifications) setNotifEnabled(true);
    }).catch(() => {});
  }, []);

  const toggleNotif = async () => {
    setLoading(true);
    try {
      const me = await base44.auth.me();
      if (!me) { alert("Inicia sesión para activar notificaciones."); setLoading(false); return; }
      await base44.auth.updateMe({ verse_notifications: !notifEnabled });
      setNotifEnabled(!notifEnabled);
    } catch {}
    setLoading(false);
  };

  const [shareLoading, setShareLoading] = useState(false);

  const handleShare = async () => {
    setShareLoading(true);
    try {
      const { url } = await base44.integrations.Core.GenerateImage({
        prompt: `Elegant Christian verse card with dark background (#171411), gold (#D1AB5C) decorative border, white text centered. The verse reads: "${todayVerse.text}" — ${todayVerse.ref}. Include a small QR code in the bottom-right corner linking to the NDFM app. Add "NDFM — Nación de Fe Michigan" branding at the bottom in small gold text. Sophisticated, minimalist, professional church aesthetic.`
      });
      if (navigator.share) {
        const resp = await fetch(url);
        const blob = await resp.blob();
        const file = new File([blob], "versiculo-del-dia.png", { type: "image/png" });
        await navigator.share({ title: "Versículo del Día — NDFM", text: `"${todayVerse.text}" — ${todayVerse.ref}`, files: [file] });
      } else {
        window.open(url, "_blank");
      }
    } catch {
      const text = `"${todayVerse.text}"\n— ${todayVerse.ref}`;
      if (navigator.share) navigator.share({ title: "Versículo del Día", text }).catch(() => {});
      else { navigator.clipboard.writeText(text); alert("Versículo copiado"); }
    }
    setShareLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-ndfm-dark to-[#1A1714] rounded-3xl p-6 shadow-xl text-center relative overflow-hidden">
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-ndfm-gold/20 rounded-full blur-2xl" />
      <Star className="text-ndfm-gold mx-auto mb-3" size={28} />
      <h3 className="font-serif font-bold text-white text-[18px] mb-2">Versículo del Día</h3>
      <p className="font-serif italic text-white/70 text-[14px] leading-relaxed mb-2">"{todayVerse.text}"</p>
      <p className="font-sans font-bold text-ndfm-gold text-[11px] uppercase tracking-wider mb-5">{todayVerse.ref}</p>
      <div className="flex gap-2">
        <button onClick={handleShare} disabled={shareLoading} className="flex-1 flex items-center justify-center gap-2 bg-ndfm-gold text-ndfm-dark px-4 py-2.5 rounded-xl font-sans font-bold text-[12px] hover:bg-ndfm-gold-light transition-colors disabled:opacity-60">
          {shareLoading ? <Loader2 size={13} className="animate-spin" /> : <Share2 size={13} />} {shareLoading ? "Generando..." : "Compartir"}
        </button>
        <button onClick={toggleNotif} disabled={loading} className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-sans font-bold text-[12px] transition-colors ${notifEnabled ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-white/5 text-white/50 border border-white/10 hover:text-ndfm-gold'}`}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : notifEnabled ? <Bell size={13} /> : <BellOff size={13} />}
        </button>
      </div>
    </div>
  );
}
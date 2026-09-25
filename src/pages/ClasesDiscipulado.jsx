import React, { useState, useEffect } from "react";
import Nav from "../components/Nav";

import BackButton from "../components/BackButton";
import MobileHeader from "../components/MobileHeader";
import EditableHeader from "../components/EditableHeader";
import { BookOpen, Plus, Edit, Trash2, HelpCircle } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { base44 } from "@/api/base44Client";
import ClaseCard from "../components/ClaseCard";
import ClaseModal from "../components/ClaseModal";
import AdminClaseForm from "../components/AdminClaseForm";
import ClaseProgressBar from "../components/discipulado/ClaseProgressBar";
import ClaseSearchBar from "../components/discipulado/ClaseSearchBar";
import QALeaderDashboard from "../components/discipulado/QALeaderDashboard";
import MinistryDailyQuest from "../components/ministry/MinistryDailyQuest";
import SmartSearchBar from "../components/home/SmartSearchBar";
import { toast } from "sonner";

const HARDCODED_CLASSES = [
  {
    id: "h1", level: "Fundamentos", title: "Nueva Vida en Cristo", icon: "Sparkles",
    image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=1200&q=80",
    content: `> **Idea Central**  \n> El Padre desea que todos los hombres sean salvos y vengan al conocimiento de la verdad. Hoy es el día en que tu vida comienza de nuevo.\n\n### Introducción\n\nCuando aceptamos a Jesús como nuestro Salvador, no simplemente cambiamos de religión — nacemos de nuevo. Las Escrituras del Padre nos revelan que somos hechos nuevas criaturas. Lo viejo pasó, todo es hecho nuevo. Esta clase te ayudará a entender qué significa comenzar esta nueva vida y cuáles son los primeros pasos que el Padre tiene para ti.\n\n### 📖 Versículo Clave\n\n**2 Corintios 5:17** — "De modo que si alguno está en Cristo, nueva criatura es; las cosas viejas pasaron; he aquí todas son hechas nuevas."\n\n### Explicación\n\nNacer de nuevo no es un concepto religioso, es una realidad espiritual. El Padre, por medio del Espíritu Santo, deposita Su vida dentro de nosotros. Nuestro espíritu que estaba muerto por el pecado ahora cobra vida. Esto significa que ahora tenemos acceso directo al Padre, somos parte de Su familia, y el Espíritu Santo vive en nosotros para guiarnos cada día. No se trata de ser perfectos, sino de caminar en una relación genuina con nuestro Padre celestial.\n\n### Referencias Bíblicas\n\n**Juan 3:3-7** — Jesús le explicó a Nicodemo que es necesario nacer de nuevo del agua y del Espíritu para entrar en el Reino.\n\n**Efesios 2:8-9** — Porque por gracia somos salvos por medio de la fe, y esto no es de nosotros, es don del Padre.\n\n### ✅ Puntos de Acción\n\n1. Declara en voz alta: "Soy una nueva criatura en Cristo. Mi pasado no me define."\n2. Lee Juan capítulo 3 completo esta semana y medita en el concepto de nacer de nuevo.\n3. Escribe en tu cuaderno 3 cosas que el Padre ha cambiado o está cambiando en tu vida.\n4. Comparte tu testimonio de salvación con al menos una persona esta semana.\n5. Comienza a orar cada mañana, aunque sean solo 5 minutos, agradeciéndole al Padre por tu nueva vida.\n\n### 🔥 Llamado\n\nSi nunca has tomado la decisión de entregar tu vida a Jesús, hoy es el día. No importa tu pasado ni tus errores. El Padre te ama con amor eterno y tiene un plan perfecto para ti.\n\n**Romanos 10:9** — "Si confesares con tu boca que Jesús es el Señor, y creyeres en tu corazón que el Padre le levantó de los muertos, serás salvo."\n\n### 🙏 Oración de Intercesión\n\n"Padre amado, te doy gracias porque hoy mi vida comienza de nuevo en Cristo. Declaro que soy una nueva criatura, que lo viejo ha pasado y que Tú estás haciendo todas las cosas nuevas en mí. Te pido que me guíes en estos primeros pasos de fe, que tu Espíritu Santo me enseñe a caminar contigo cada día. En el nombre de Jesús, amén."\n\n**Isaías 43:19** — "He aquí que yo hago cosa nueva; pronto saldrá a luz; ¿no la conoceréis?"`
  },
  {
    id: "h2", level: "Fundamentos", title: "La Fe que Agrada al Padre", icon: "Shield",
    image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1200&q=80",
    content: `> **Idea Central**  \n> Sin fe es imposible agradar al Padre, porque es necesario que el que se acerca a Él crea que existe y que es galardonador de los que le buscan.\n\n### Introducción\n\nLa fe no es un sentimiento ni una emoción pasajera. La fe es la sustancia de lo que esperamos, la convicción de lo que no vemos. Las Escrituras del Padre nos enseñan que la fe viene por el oír, y el oír por la Palabra de Cristo. En esta clase aprenderás a desarrollar una fe sólida que te sostenga en cualquier circunstancia.\n\n### 📖 Versículo Clave\n\n**Hebreos 11:1** — "Es, pues, la fe la certeza de lo que se espera, la convicción de lo que no se ve."\n\n### Explicación\n\nLa fe es el idioma del cielo. Cuando el Padre habla, Sus palabras tienen poder creativo. De la misma manera, cuando nosotros declaramos con fe lo que Las Escrituras del Padre dicen, activamos promesas y desatamos el poder del Padre en nuestras vidas. La fe no niega los problemas, sino que reconoce que el Padre es más grande que cualquier circunstancia.\n\n### Referencias Bíblicas\n\n**Romanos 10:17** — "Así que la fe es por el oír, y el oír, por la palabra de Cristo."\n\n**Marcos 11:22-24** — Jesús enseñó a sus discípulos sobre la fe que mueve montañas.\n\n### ✅ Puntos de Acción\n\n1. Identifica un área de tu vida donde necesitas ejercitar más fe y declara una promesa bíblica sobre ella.\n2. Lee Hebreos capítulo 11 completo — el capítulo de los héroes de la fe.\n3. Memoriza Hebreos 11:1 y Romanos 10:17 esta semana.\n4. Comparte con tu grupo cómo el Padre ha respondido a tu fe en el pasado.\n5. Ora cada noche agradeciendo al Padre por al menos una cosa que aún no ves pero crees que Él hará.\n\n### 🔥 Llamado\n\nEl Padre te invita a dar un paso de fe hoy. No esperes a entender todo — simplemente confía. Él es fiel y cumplirá cada una de Sus promesas sobre tu vida.\n\n**Mateo 17:20** — "Si tuviereis fe como un grano de mostaza, diréis a este monte: Pásate de aquí allá, y se pasará; y nada os será imposible."\n\n### 🙏 Oración de Intercesión\n\n"Padre, aumenta mi fe. Ayúdame a creer con todo mi corazón que Tú puedes hacer infinitamente más de lo que pido o entiendo. Declaro que mi fe no se basa en lo que veo, sino en quién eres Tú. Fortalece mi confianza en tus promesas y enséñame a caminar por fe y no por vista. En el nombre de Jesús, amén."\n\n**2 Corintios 5:7** — "Porque por fe andamos, no por vista."`
  },
  {
    id: "h3", level: "Fundamentos", title: "Identidad en Cristo", icon: "Star",
    image: "https://images.unsplash.com/photo-1523803326055-9729b9e02e5a?w=1200&q=80",
    content: `> **Idea Central**  \n> Somos hijos e hijas del Padre, creados con un propósito eterno y una identidad que ningún hombre puede quitar.\n\n### Introducción\n\nUna de las mayores batallas del creyente se pelea en el terreno de la identidad. El enemigo quiere que vivamos confundidos sobre quiénes somos. Pero Las Escrituras del Padre declaran con claridad que somos hijos adoptados, amados, escogidos y con un destino profético. Hoy descubrirás quién dice el Padre que eres.\n\n### 📖 Versículo Clave\n\n**Efesios 2:10** — "Porque somos hechura suya, creados en Cristo Jesús para buenas obras, las cuales el Padre preparó de antemano para que anduviésemos en ellas."\n\n### Explicación\n\nTu identidad no la define tu pasado, tu familia, tus errores ni las opiniones de los demás. Tu identidad la define el Padre. Antes de que nacieras, Él ya te conocía. Las Escrituras del Padre revelan que eres escogido, santo, amado, más que vencedor, y que tienes un propósito único en esta generación.\n\n### Referencias Bíblicas\n\n**1 Pedro 2:9** — "Mas vosotros sois linaje escogido, real sacerdocio, nación santa, pueblo adquirido por el Padre."\n\n**Jeremías 1:5** — "Antes que te formase en el vientre te conocí, y antes que nacieses te santifiqué."\n\n### ✅ Puntos de Acción\n\n1. Haz una lista de 5 declaraciones de identidad basadas en Las Escrituras del Padre y decláralas cada mañana.\n2. Lee Efesios capítulos 1 y 2 y subraya cada vez que diga "en Cristo" o "en Él".\n3. Identifica una mentira que has creído sobre ti mismo y reemplázala con la verdad del Padre.\n4. Comparte con alguien de tu grupo lo que el Padre te ha revelado sobre tu identidad.\n5. Ora pidiéndole al Espíritu Santo que te revele más de tu identidad como hijo(a) del Padre.\n\n### 🔥 Llamado\n\nDeja de vivir como huérfano. Tienes un Padre que te eligió antes de la fundación del mundo. Hoy es el día de caminar en tu verdadera identidad.\n\n**Gálatas 4:7** — "Así que ya no eres esclavo, sino hijo; y si hijo, también heredero del Padre por medio de Cristo."\n\n### 🙏 Oración de Intercesión\n\n"Padre celestial, gracias por haberme escogido y llamado hijo(a) tuyo. Rompo toda mentira del enemigo sobre mi identidad. Declaro que soy quien Tú dices que soy: amado, escogido, con propósito. Que tu Espíritu Santo me recuerde cada día quién soy en Cristo. En el nombre de Jesús, amén."\n\n**Salmos 139:14** — "Te alabo porque soy una creación admirable. ¡Tus obras son maravillosas, y esto lo sé muy bien!"`
  },
  {
    id: "h4", level: "Crecimiento", title: "Adoración: El Estilo de Vida del Hijo", icon: "Heart",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&q=80",
    content: `> **Idea Central**  \n> La adoración no es solo cantar en la iglesia — es un estilo de vida que honra al Padre en todo lo que hacemos.\n\n### Introducción\n\nMuchos creen que la adoración se limita al momento de alabanza en el templo. Pero Las Escrituras del Padre nos revelan que la verdadera adoración es un estilo de vida. Adoramos al Padre con nuestras decisiones, con nuestra obediencia, con la forma en que tratamos a los demás y con cada acto de rendición a Su voluntad.\n\n### 📖 Versículo Clave\n\n**Juan 4:23-24** — "Mas la hora viene, y ahora es, cuando los verdaderos adoradores adorarán al Padre en espíritu y en verdad; porque también el Padre tales adoradores busca que le adoren."\n\n### Explicación\n\nEl Padre busca adoradores, no adoración. Él no necesita nuestras canciones — Él desea nuestro corazón. La adoración verdadera nace de un corazón agradecido que reconoce quién es el Padre y lo que ha hecho. Cuando adoramos, entramos a Su presencia y Su presencia transforma todo a nuestro alrededor.\n\n### Referencias Bíblicas\n\n**Romanos 12:1** — "Os ruego que presentéis vuestros cuerpos en sacrificio vivo, santo, agradable al Padre, que es vuestro culto racional."\n\n**Salmos 100:4** — "Entrad por sus puertas con acción de gracias, por sus atrios con alabanza."\n\n### ✅ Puntos de Acción\n\n1. Dedica 10 minutos cada mañana a adorar al Padre antes de revisar tu teléfono.\n2. Haz una lista de 10 cosas por las que estás agradecido y declara cada una en voz alta.\n3. Busca una canción de adoración nueva esta semana y medita en la letra.\n4. Practica adorar al Padre en situaciones difíciles — agradecer cuando no entiendes.\n5. Lee Salmos 145-150 como modelo de adoración bíblica.\n\n### 🔥 Llamado\n\nHoy el Padre te invita a rendirle tu vida como un acto de adoración. No es perfección lo que Él busca, sino un corazón entregado.\n\n**Salmos 95:6** — "Venid, adoremos y postrémonos; arrodillémonos delante del Padre nuestro Hacedor."\n\n### 🙏 Oración de Intercesión\n\n"Padre, quiero ser un adorador verdadero. No quiero que mi adoración sea solo en el templo, sino que cada área de mi vida sea un altar para Ti. Enséñame a adorarte en espíritu y en verdad. Transforma mi corazón para que mi vida entera sea un canto de gratitud. En el nombre de Jesús, amén."\n\n**Salmos 34:1** — "Bendeciré al Señor en todo tiempo; su alabanza estará de continuo en mi boca."`
  },
  {
    id: "h5", level: "Crecimiento", title: "Aprendiendo a Orar", icon: "Flame",
    image: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=1200&q=80",
    content: `> **Idea Central**  \n> La oración no es un ritual religioso, es una conversación íntima con nuestro Padre celestial que transforma nuestra vida.\n\n### Introducción\n\nOrar no se trata de repetir palabras bonitas o fórmulas religiosas. Las Escrituras del Padre nos enseñan que la oración es simplemente hablar con nuestro Padre que nos ama. Jesús mismo nos enseñó a orar diciendo "Padre nuestro..." demostrando que la oración es relacional, no ritual.\n\n### 📖 Versículo Clave\n\n**Filipenses 4:6-7** — "Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante del Padre en toda oración y ruego, con acción de gracias."\n\n### Explicación\n\nLa oración es el canal de comunicación más poderoso del universo. Cuando oramos, el cielo se activa. El Padre nos invita a presentar todo ante Él: nuestras preocupaciones, sueños, dolores y alegrías. No hay nada demasiado grande ni demasiado pequeño para hablar con Él. La oración cambia atmósferas, sana corazones y desata milagros.\n\n### Referencias Bíblicas\n\n**Mateo 6:6-13** — Jesús enseña a sus discípulos el modelo de oración: el Padre Nuestro.\n\n**Santiago 5:16** — "La oración eficaz del justo puede mucho."\n\n### ✅ Puntos de Acción\n\n1. Establece un horario fijo de oración diaria (mínimo 15 minutos) y cúmplelo esta semana.\n2. Practica el modelo del Padre Nuestro: adoración, sumisión, petición, perdón, protección.\n3. Lleva un diario de oración: escribe tus peticiones y luego marca cuando el Padre responda.\n4. Ora por 3 personas específicas esta semana que necesiten un toque del Padre.\n5. Practica la oración en voz alta — declara las promesas del Padre sobre tu familia y tu futuro.\n\n### 🔥 Llamado\n\nEl Padre te está esperando. Él anhela escuchar tu voz. No necesitas palabras elaboradas — solo necesitas un corazón sincero.\n\n**Jeremías 33:3** — "Clama a mí, y yo te responderé, y te enseñaré cosas grandes y ocultas que tú no conoces."\n\n### 🙏 Oración de Intercesión\n\n"Padre, enséñame a orar. Quiero conocerte más profundamente a través de la oración. Rompo toda distracción y pereza espiritual. Declaro que soy un hombre/mujer de oración y que mi vida de comunión contigo será consistente y poderosa. En el nombre de Jesús, amén."\n\n**1 Tesalonicenses 5:17** — "Orad sin cesar."`
  },
  {
    id: "h6", level: "Crecimiento", title: "Comunión: Vivir en Familia", icon: "Users",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80",
    content: `> **Idea Central**  \n> No fuimos diseñados para caminar solos. La comunión con otros creyentes es esencial para nuestro crecimiento espiritual.\n\n### Introducción\n\nEl Padre nos creó para vivir en comunidad. Las Escrituras del Padre son claras: la iglesia no es un edificio, es una familia. En esta clase aprenderás por qué la comunión con otros creyentes no es opcional sino vital para tu crecimiento espiritual y tu bienestar emocional.\n\n### 📖 Versículo Clave\n\n**Hebreos 10:25** — "No dejando de congregarnos, como algunos tienen por costumbre, sino exhortándonos; y tanto más, cuanto veis que aquel día se acerca."\n\n### Explicación\n\nEn una cultura cada vez más individualista, el Padre nos llama a vivir en comunidad. No somos espectadores, somos familia. La comunión genuina implica ser vulnerables, rendir cuentas unos a otros, servir, amar con los defectos incluidos y caminar juntos tanto en los valles como en las cumbres.\n\n### Referencias Bíblicas\n\n**Hechos 2:42-47** — La iglesia primitiva vivía en comunión, compartiendo todo y adorando juntos diariamente.\n\n**Proverbios 27:17** — "Hierro con hierro se aguza; y así el hombre aguza el rostro de su amigo."\n\n### ✅ Puntos de Acción\n\n1. Comprométete a asistir fielmente a tu Casa de Vida cada semana.\n2. Invita a alguien nuevo a tu grupo pequeño esta semana.\n3. Llama o escribe a alguien de tu iglesia que no has visto recientemente y pregunta cómo está.\n4. Sirve en algún área del grupo sin que te lo pidan.\n5. Sé vulnerable: comparte una lucha o necesidad real con tu grupo de confianza.\n\n### 🔥 Llamado\n\nNo camines solo. El Padre te dio una familia espiritual para sostenerte, retarte y celebrar contigo. Atrévete a ser parte activa de la comunidad.\n\n**Eclesiastés 4:12** — "Y si alguno prevaleciere contra uno, dos le resistirán; y cordón de tres dobleces no se rompe pronto."\n\n### 🙏 Oración de Intercesión\n\n"Padre, gracias por la familia espiritual que me has dado. Ayúdame a ser un miembro activo y comprometido. Rompo el aislamiento y la independencia. Declaro que caminaré en comunión genuina con mis hermanos, siendo transparente, fiel y amoroso. En el nombre de Jesús, amén."\n\n**Salmos 133:1** — "¡Mirad cuán bueno y cuán delicioso es habitar los hermanos juntos en armonía!"`
  },
  {
    id: "h7", level: "Intermedio", title: "Sanidad Interior y Física", icon: "Heart",
    image: "https://images.unsplash.com/photo-1527137342181-19aab11a8ee8?w=1200&q=80",
    content: `> **Idea Central**  \n> El Padre es nuestro Sanador. Por las llagas de Jesús fuimos sanados — tanto en el cuerpo como en el alma.\n\n### Introducción\n\nMuchos creyentes viven con heridas del pasado, dolor emocional o enfermedades físicas sin saber que el Padre ya proveyó sanidad completa en la cruz. Las Escrituras del Padre revelan que la sanidad es parte integral de la obra redentora de Cristo. Hoy aprenderás a recibir y declarar sanidad.\n\n### 📖 Versículo Clave\n\n**Isaías 53:5** — "Mas él herido fue por nuestras rebeliones, molido por nuestros pecados; el castigo de nuestra paz fue sobre él, y por su llaga fuimos nosotros curados."\n\n### Explicación\n\nLa sanidad no es solo un milagro ocasional — es una promesa del Padre. Jesús sanó a todos los que venían a Él durante su ministerio terrenal, y Él es el mismo ayer, hoy y por los siglos. La sanidad interior (emociones, memorias, traumas) y la sanidad física son parte del paquete completo de la salvación.\n\n### Referencias Bíblicas\n\n**Salmos 103:2-3** — "Bendice, alma mía, al Señor... Él es quien sana todas tus dolencias."\n\n**Marcos 16:17-18** — "Sobre los enfermos pondrán sus manos, y sanarán."\n\n### ✅ Puntos de Acción\n\n1. Identifica un área donde necesitas sanidad (emocional o física) y preséntala ante el Padre en oración.\n2. Declara Isaías 53:5 sobre tu vida y la de tu familia cada día esta semana.\n3. Perdona a alguien que te haya herido — el perdón es la puerta de la sanidad interior.\n4. Busca a un líder o mentor para orar juntos por tu sanidad.\n5. Testifica de alguna sanidad que el Padre haya hecho en tu vida, por pequeña que sea.\n\n### 🔥 Llamado\n\nEl Padre quiere sanarte hoy. No solo tu cuerpo, sino tu corazón. Rinde cada herida, cada dolor, cada enfermedad ante Su presencia y permite que Su poder restaurador fluya sobre ti.\n\n**Mateo 11:28** — "Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar."\n\n### 🙏 Oración de Intercesión\n\n"Padre, Tú eres Jehová Rapha, mi Sanador. Hoy pongo ante ti cada herida de mi corazón y cada enfermedad de mi cuerpo. Creo en tu poder sanador. Declaro que por las llagas de Jesús fui sanado. Restaura mi cuerpo, mi mente y mis emociones. En el nombre de Jesús, amén."\n\n**Éxodo 15:26** — "Yo soy el Señor tu sanador."`
  },
  {
    id: "h8", level: "Intermedio", title: "Milagros y lo Sobrenatural", icon: "Zap",
    image: "https://images.unsplash.com/photo-1511895426328-dc8714191011?w=1200&q=80",
    content: `> **Idea Central**  \n> El Padre de los milagros sigue siendo el mismo. Su poder sobrenatural está disponible para cada creyente que cree.\n\n### Introducción\n\nVivimos en un tiempo donde el Padre quiere manifestar Su poder sobrenatural a través de Sus hijos. Las Escrituras del Padre están llenas de milagros que demuestran que nada es imposible para Él. Los milagros no terminaron con los apóstoles — continúan hoy para los que creen.\n\n### 📖 Versículo Clave\n\n**Juan 14:12** — "De cierto, de cierto os digo: El que en mí cree, las obras que yo hago, él las hará también; y aun mayores hará, porque yo voy al Padre."\n\n### Explicación\n\nUn milagro es una intervención sobrenatural del Padre que trasciende las leyes naturales. Jesús multiplicó panes, calmó tormentas, resucitó muertos y sanó enfermos. Y Las Escrituras del Padre dicen que nosotros haremos obras aún mayores. No por nuestro poder, sino por el Espíritu Santo que vive en nosotros.\n\n### Referencias Bíblicas\n\n**Hechos 4:29-30** — Los primeros creyentes oraban pidiendo señales y prodigios en el nombre de Jesús.\n\n**Hebreos 13:8** — "Jesucristo es el mismo ayer, y hoy, y por los siglos."\n\n### ✅ Puntos de Acción\n\n1. Lee el libro de Hechos capítulos 2-5 y marca cada milagro que encuentres.\n2. Pídele al Padre que aumente tu expectativa por lo sobrenatural en tu vida diaria.\n3. Ora con audacia por una situación imposible esta semana, esperando la intervención del Padre.\n4. Comparte un testimonio de algo sobrenatural que hayas experimentado o presenciado.\n5. Declara Juan 14:12 sobre tu vida: "Las obras que Jesús hizo, yo las haré también."\n\n### 🔥 Llamado\n\nEl Padre quiere usarte como instrumento de milagros. No te limites a lo natural. Cree en lo imposible y verás la gloria del Padre manifestarse.\n\n**Marcos 9:23** — "Si puedes creer, al que cree todo le es posible."\n\n### 🙏 Oración de Intercesión\n\n"Padre todopoderoso, creo en tu poder sobrenatural. Declaro que nada es imposible para ti. Activa los dones de tu Espíritu en mi vida. Que señales, milagros y prodigios sigan a mi fe. Úsame como instrumento de tu poder en esta generación. En el nombre de Jesús, amén."\n\n**Efesios 3:20** — "Y a Aquel que es poderoso para hacer todas las cosas mucho más abundantemente de lo que pedimos o entendemos."`
  },
  {
    id: "h9", level: "Intermedio", title: "El Espíritu Santo: Tu Compañero", icon: "Flame",
    image: "https://images.unsplash.com/photo-1504439468489-c8920d796a29?w=1200&q=80",
    content: `> **Idea Central**  \n> El Espíritu Santo no es una fuerza impersonal — es la tercera persona de la Trinidad que vive en ti, te guía, te consuela y te empodera.\n\n### Introducción\n\nDe todas las promesas que Jesús hizo, una de las más poderosas fue: "No os dejaré huérfanos — les enviaré al Consolador." Las Escrituras del Padre revelan que el Espíritu Santo es nuestro Ayudador, Maestro, Consolador y la fuente de poder sobrenatural en nuestra vida.\n\n### 📖 Versículo Clave\n\n**Hechos 1:8** — "Pero recibiréis poder, cuando haya venido sobre vosotros el Espíritu Santo, y me seréis testigos."\n\n### Explicación\n\nEl Espíritu Santo es la presencia activa del Padre en nuestra vida diaria. Él nos convence de pecado, nos enseña las verdades de Las Escrituras del Padre, nos recuerda las palabras de Jesús, nos da poder para testificar, nos consuela en el dolor y distribuye dones espirituales para edificar el cuerpo de Cristo.\n\n### Referencias Bíblicas\n\n**Juan 16:13** — "Cuando venga el Espíritu de verdad, él os guiará a toda la verdad."\n\n**Gálatas 5:22-23** — El fruto del Espíritu: amor, gozo, paz, paciencia, benignidad, bondad, fe, mansedumbre, templanza.\n\n### ✅ Puntos de Acción\n\n1. Pídele al Espíritu Santo cada mañana que te guíe y te llene de nuevo.\n2. Lee Juan 14, 15 y 16 donde Jesús habla extensamente sobre el Espíritu Santo.\n3. Identifica qué fruto del Espíritu necesitas desarrollar más y pídele ayuda.\n4. Practica ser sensible a la voz del Espíritu: cuando sientas un impulso de hacer algo bueno, hazlo.\n5. Ora en el Espíritu (si has recibido el don de lenguas) por al menos 10 minutos diarios.\n\n### 🔥 Llamado\n\nEl Espíritu Santo quiere tener comunión contigo hoy. No lo ignores ni lo apagues. Él es tu mejor amigo, tu consejero y tu fuente de poder.\n\n**Efesios 5:18** — "Sed llenos del Espíritu."\n\n### 🙏 Oración de Intercesión\n\n"Espíritu Santo, te doy la bienvenida a mi vida. Lléname de nuevo hoy. Guíame a toda verdad. Hazme sensible a tu voz y obediente a tu dirección. Quiero conocerte más y caminar en tu poder cada día. Desarrolla tu fruto en mi carácter. En el nombre de Jesús, amén."\n\n**Romanos 8:26** — "El Espíritu nos ayuda en nuestra debilidad."`
  },
  {
    id: "h10", level: "Avanzado", title: "La Cruz: El Centro de Todo", icon: "Cross",
    image: "https://images.unsplash.com/photo-1533000759938-aa0ba70beceb?w=1200&q=80",
    content: `> **Idea Central**  \n> La cruz no es solo un símbolo — es el evento más poderoso de la historia que cambió el destino eterno de la humanidad.\n\n### Introducción\n\nTodo el plan del Padre converge en la cruz. Las Escrituras del Padre nos revelan que la cruz no fue un accidente ni una derrota — fue la estrategia maestra del Padre para reconciliar al mundo consigo mismo. En la cruz, Jesús pagó el precio completo por nuestra libertad.\n\n### 📖 Versículo Clave\n\n**Gálatas 2:20** — "Con Cristo estoy juntamente crucificado, y ya no vivo yo, mas vive Cristo en mí."\n\n### Explicación\n\nEn la cruz sucedieron múltiples transacciones espirituales: nuestro pecado fue pagado, la maldición fue rota, la enfermedad fue llevada, la pobreza fue vencida, y la separación del Padre fue eliminada. La cruz es simultáneamente el acto más violento y el más amoroso de la historia.\n\n### Referencias Bíblicas\n\n**Colosenses 2:14-15** — En la cruz, Jesús anuló el acta de los decretos que había contra nosotros y despojó a los principados.\n\n**1 Corintios 1:18** — "La palabra de la cruz es locura a los que se pierden; pero a los que se salvan, es poder del Padre."\n\n### ✅ Puntos de Acción\n\n1. Medita en las 7 palabras de Jesús en la cruz y reflexiona en el significado de cada una.\n2. Lee Isaías 53 completo y conecta cada verso con lo que Jesús hizo por ti.\n3. Toma la Santa Cena esta semana con tu familia, recordando el sacrificio de Cristo.\n4. Agradécele al Padre por 5 cosas específicas que la cruz logró en tu vida.\n5. Comparte con alguien el significado de la cruz de una manera personal y relevante.\n\n### 🔥 Llamado\n\nLa cruz exige una respuesta. No podemos quedarnos neutrales ante el mayor acto de amor de la historia. Hoy, ríndete completamente al señorío de Cristo.\n\n**Romanos 5:8** — "Mas el Padre muestra su amor para con nosotros, en que siendo aún pecadores, Cristo murió por nosotros."\n\n### 🙏 Oración de Intercesión\n\n"Padre, gracias por la cruz. Gracias por enviar a tu Hijo a morir en mi lugar. Hoy recibo todo lo que la cruz logró: perdón, sanidad, libertad y reconciliación contigo. Que nunca pierda de vista el precio que se pagó por mi salvación. Vivo para honrar ese sacrificio. En el nombre de Jesús, amén."\n\n**Apocalipsis 5:12** — "El Cordero que fue inmolado es digno de tomar el poder, las riquezas, la sabiduría, la fortaleza, la honra, la gloria y la alabanza."`
  },
  {
    id: "h11", level: "Avanzado", title: "Jesús: Nuestro Salvador", icon: "Shield",
    image: "https://images.unsplash.com/photo-1548625149-fc4a29cf7092?w=1200&q=80",
    content: `> **Idea Central**  \n> Jesús no es solo un maestro ni un profeta — es el Hijo del Padre, el Salvador del mundo y el único camino de regreso al Padre.\n\n### Introducción\n\nEn un mundo lleno de opciones y caminos, Las Escrituras del Padre declaran con autoridad absoluta que hay un solo mediador entre el Padre y los hombres: Jesucristo. En esta clase profundizaremos en quién es Jesús, qué hizo y por qué cambió la historia para siempre.\n\n### 📖 Versículo Clave\n\n**Juan 14:6** — "Jesús le dijo: Yo soy el camino, y la verdad, y la vida; nadie viene al Padre, sino por mí."\n\n### Explicación\n\nJesús es completamente humano y completamente divino. Vivió la vida perfecta que nosotros no pudimos vivir y murió la muerte que nosotros merecíamos. Su resurrección demostró que el Padre aceptó Su sacrificio y que la muerte fue derrotada para siempre. Jesús no solo salva del infierno — salva para una vida abundante aquí y ahora.\n\n### Referencias Bíblicas\n\n**Hechos 4:12** — "En ningún otro hay salvación; porque no hay otro nombre bajo el cielo, dado a los hombres, en que podamos ser salvos."\n\n**Filipenses 2:9-11** — El Padre le dio a Jesús un nombre que es sobre todo nombre.\n\n### ✅ Puntos de Acción\n\n1. Lee el evangelio de Juan completo esta semana (un capítulo por día durante 21 días).\n2. Escribe una carta personal a Jesús agradeciéndole por lo que hizo por ti.\n3. Memoriza Juan 14:6 y Hechos 4:12.\n4. Comparte con alguien no creyente quién es Jesús para ti en una conversación natural.\n5. Medita en los nombres de Jesús: Emmanuel, Príncipe de Paz, Cordero del Padre, León de Judá.\n\n### 🔥 Llamado\n\nSi aún no has aceptado a Jesús como tu Señor y Salvador, hoy es tu día. Él te espera con los brazos abiertos, sin importar tu pasado.\n\n**Juan 3:16** — "Porque de tal manera amó el Padre al mundo, que ha dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna."\n\n### 🙏 Oración de Intercesión\n\n"Señor Jesús, te reconozco como el Hijo del Padre y mi Salvador personal. Gracias por dar tu vida en la cruz por mí. Hoy renuevo mi compromiso contigo. Te entrego el control total de mi vida. Sé mi Señor, mi Rey y mi todo. Declaro que en tu nombre hay salvación, sanidad y libertad. Amén."\n\n**Colosenses 1:15-17** — "Él es la imagen del Padre invisible, el primogénito de toda creación."`
  },
  {
    id: "h12", level: "Avanzado", title: "El Propósito del Padre para Tu Vida", icon: "Star",
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=80",
    content: `> **Idea Central**  \n> No estás aquí por accidente. El Padre te creó con un propósito específico y eterno que solo tú puedes cumplir.\n\n### Introducción\n\nAntes de que el mundo existiera, el Padre ya tenía un plan para tu vida. Las Escrituras del Padre revelan que fuiste creado con intención, diseñado con dones específicos y posicionado en este tiempo y lugar por una razón divina. Descubrir tu propósito es el viaje más emocionante de tu vida.\n\n### 📖 Versículo Clave\n\n**Jeremías 29:11** — "Porque yo sé los pensamientos que tengo acerca de vosotros, dice el Señor, pensamientos de paz, y no de mal, para daros el fin que esperáis."\n\n### Explicación\n\nTu propósito no es simplemente tener una carrera exitosa o acumular bienes materiales. El Padre te diseñó para reflejar Su gloria de una manera única en tu generación. Tu propósito incluye: conocer al Padre íntimamente, ser conformado a la imagen de Cristo, servir y bendecir a otros, y expandir Su reino en la tierra.\n\n### Referencias Bíblicas\n\n**Efesios 2:10** — Fuimos creados en Cristo para buenas obras que el Padre preparó de antemano.\n\n**Romanos 8:28-29** — Todas las cosas ayudan a bien para los que aman al Padre y son llamados conforme a Su propósito.\n\n### ✅ Puntos de Acción\n\n1. Pregúntale al Padre en oración: "¿Cuál es tu propósito específico para mi vida?" y escucha atentamente.\n2. Identifica tus dones, talentos y pasiones — son pistas del propósito del Padre para ti.\n3. Lee Efesios capítulos 1-3 y subraya cada propósito que el Padre revela.\n4. Busca a un mentor o líder que te ayude a discernir y desarrollar tu llamado.\n5. Sirve en un área nueva de la iglesia o comunidad para descubrir dones que no sabías que tenías.\n\n### 🔥 Llamado\n\nNo dejes que el miedo, la inseguridad o la comparación te roben tu propósito. El Padre no comete errores — tú eres Su obra maestra y el mundo necesita lo que Él puso dentro de ti.\n\n**Salmos 138:8** — "El Señor cumplirá su propósito en mí."\n\n### 🙏 Oración de Intercesión\n\n"Padre, revélame el propósito para el cual me creaste. No quiero vivir sin dirección ni propósito. Abre mis ojos espirituales para ver lo que Tú ves en mí. Dame el valor para caminar en mi llamado sin importar lo que los demás digan. Que cada día de mi vida cuente para la eternidad. En el nombre de Jesús, amén."\n\n**Proverbios 19:21** — "Muchos pensamientos hay en el corazón del hombre; mas el consejo del Señor permanecerá."`
  }
];

const LEVELS = [
  { name: "Fundamentos", color: "bg-emerald-500", desc: "Nuevos creyentes" },
  { name: "Crecimiento", color: "bg-sky-500", desc: "Prácticas esenciales" },
  { name: "Intermedio", color: "bg-amber-500", desc: "Poder y sanidad" },
  { name: "Avanzado", color: "bg-purple-500", desc: "Doctrina y propósito" },
];

export default function ClasesDiscipulado() {
  const { user } = useAuth();
  const isAdmin = isAdminRole(user);
  const [expandedId, setExpandedId] = useState(null);
  const [filterLevel, setFilterLevel] = useState("Todos");
  const [dbClasses, setDbClasses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showQADashboard, setShowQADashboard] = useState(false);
  const [completedIds, setCompletedIds] = useState(new Set());

  useEffect(() => {
    base44.entities.ClaseDiscipulado.list("order", 200).then(setDbClasses).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      base44.entities.ClaseProgreso.filter({ user_email: user.email }, "-created_date", 500)
        .then(recs => setCompletedIds(new Set(recs.map(r => r.clase_id))))
        .catch(() => {});
    }
  }, [user]);

  const allClasses = [...HARDCODED_CLASSES, ...dbClasses.map(c => ({ ...c, id: `db-${c.id}`, dbId: c.id, realDbId: c.id }))];

  const searched = searchQuery.trim()
    ? allClasses.filter(c => {
        const q = searchQuery.toLowerCase();
        return (c.title?.toLowerCase().includes(q) || c.level?.toLowerCase().includes(q) || c.content?.toLowerCase().includes(q));
      })
    : allClasses;
  const filtered = filterLevel === "Todos" ? searched : searched.filter(c => c.level === filterLevel);

  const handleToggleComplete = async (claseId) => {
    if (!user) return;
    const key = String(claseId);
    try {
      if (completedIds.has(key)) {
        const recs = await base44.entities.ClaseProgreso.filter({ user_email: user.email, clase_id: key }, "-created_date", 1);
        if (recs.length > 0) await base44.entities.ClaseProgreso.delete(recs[0].id);
        setCompletedIds(prev => { const n = new Set(prev); n.delete(key); return n; });
      } else {
        await base44.entities.ClaseProgreso.create({ user_email: user.email, clase_id: key, completed_date: new Date().toISOString() });
        setCompletedIds(prev => new Set([...prev, key]));
      }
    } catch (e) {
      console.error(e);
      toast.error("No se pudo actualizar tu progreso. Intenta de nuevo.");
    }
  };

  const handleSave = async (formData) => {
    // dbId is set for DB classes; for hardcoded classes there's no dbId
    const realDbId = editingClass?.dbId || editingClass?.realDbId;
    try {
      if (realDbId) {
        await base44.entities.ClaseDiscipulado.update(realDbId, formData);
      } else {
        await base44.entities.ClaseDiscipulado.create({ ...formData, order: allClasses.length });
      }
      const fresh = await base44.entities.ClaseDiscipulado.list("order", 200);
      setDbClasses(fresh);
      setShowForm(false);
      setEditingClass(null);
      toast.success("Clase guardada.");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo guardar la clase. Intenta de nuevo.");
    }
  };

  const handleDelete = async (dbId) => {
    if (!confirm("¿Eliminar esta clase?")) return;
    try {
      await base44.entities.ClaseDiscipulado.delete(dbId);
      setDbClasses(prev => prev.filter(c => c.id !== dbId));
      toast.success("Clase eliminada.");
    } catch (e) {
      console.error(e);
      toast.error("No se pudo eliminar la clase.");
    }
  };

  return (
    <div className="calm-space bg-calm-bg min-h-screen font-body text-calm-ink">
      <Nav />
      <MobileHeader title="Clases de Discipulado" />

      <div className="legacy-page-hero relative mx-auto mt-4 w-[calc(100%-2rem)] max-w-6xl overflow-hidden rounded-3xl bg-calm-slate px-6 py-16 text-center lg:mt-6 lg:py-24">
        <div className="relative z-10 max-w-[680px] mx-auto mb-4"><BackButton fallback="/" /></div>
        <EditableHeader
          pageId="clases-discipulado"
          icon={BookOpen}
          defaultTag="MATERIAL PARA LÍDERES"
          defaultTitle="Clases de Discipulado"
          defaultSubtitle={`${allClasses.length} clases completas ordenadas por nivel de madurez espiritual — desde nuevos creyentes hasta discipulado avanzado.`}
          defaultImage="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1600&q=80"
        />
      </div>

      <div className="embedded-space pt-8 px-4 sm:px-8 lg:px-10 max-w-6xl mx-auto">
        <SmartSearchBar />
        <MinistryDailyQuest
          ministryId="discipulado"
          questTitle="Clase del Día"
          questTitleEn="Today’s Class"
          questDescription="Completa una clase de discipulado y aplica los puntos de acción"
          questDescriptionEn="Complete a discipleship class and apply its action points"
          xpReward={35}
        />
      </div>
      <div className="py-6 px-4 sm:px-8 lg:px-10 max-w-6xl mx-auto">
        {/* Admin Buttons */}
        {isAdmin && (
          <div className="flex justify-end gap-3 mb-6">
            <button onClick={() => setShowQADashboard(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-calm-line bg-calm-paper px-5 text-sm font-semibold text-calm-ink transition-colors hover:border-calm-sage">
              <HelpCircle size={16}/> Panel Q&A
            </button>
            <button onClick={() => { setEditingClass(null); setShowForm(true); }} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-calm-ink px-5 text-sm font-semibold text-calm-paper transition-colors hover:bg-calm-sage">
              <Plus size={16}/> Crear Nueva Clase
            </button>
          </div>
        )}

        {/* Search */}
        <div className="embedded-space"><ClaseSearchBar value={searchQuery} onChange={setSearchQuery} /></div>

        {/* Progress */}
        {user && <div className="embedded-space"><ClaseProgressBar total={allClasses.length} completed={completedIds.size} /></div>}

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-10 justify-center lg:justify-start">
          <button onClick={() => setFilterLevel("Todos")} aria-pressed={filterLevel === "Todos"} className={`min-h-11 px-4 rounded-full text-xs font-semibold border transition-colors ${filterLevel === "Todos" ? "bg-calm-ink text-calm-paper border-calm-ink" : "bg-calm-paper text-calm-muted border-calm-line hover:border-calm-sage hover:text-calm-ink"}`}>
            Todas ({allClasses.length})
          </button>
          {LEVELS.map(l => {
            const count = allClasses.filter(c => c.level === l.name).length;
            return (
              <button key={l.name} onClick={() => setFilterLevel(l.name)} aria-pressed={filterLevel === l.name} className={`min-h-11 px-4 rounded-full text-xs font-semibold border transition-colors flex items-center gap-2 ${filterLevel === l.name ? "bg-calm-ink text-calm-paper border-calm-ink" : "bg-calm-paper text-calm-muted border-calm-line hover:border-calm-sage hover:text-calm-ink"}`}>
                <span className={`w-2 h-2 rounded-full ${l.color}`}/>
                {l.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cls) => (
            <div key={cls.id} className="relative group/card">
              {isAdmin && (
                <div className="absolute top-4 right-4 z-20 flex gap-2 lg:opacity-0 lg:group-hover/card:opacity-100 lg:focus-within:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingClass(cls); setShowForm(true); }} aria-label="Editar clase" className="flex h-9 w-9 items-center justify-center rounded-full bg-calm-paper/90 text-calm-ink shadow hover:text-calm-sage"><Edit size={14}/></button>
                  {cls.dbId && <button onClick={() => handleDelete(cls.dbId)} aria-label="Eliminar clase" className="flex h-9 w-9 items-center justify-center rounded-full bg-calm-paper/90 text-calm-ink shadow hover:text-red-600"><Trash2 size={14}/></button>}
                </div>
              )}
              <ClaseCard
                cls={cls}
                isOpen={false}
                onToggle={() => setExpandedId(cls.id)}
                isCompleted={completedIds.has(String(cls.dbId || cls.id))}
                onToggleComplete={() => handleToggleComplete(cls.dbId || cls.id)}
                user={user}
              />
            </div>
          ))}
        </div>

        {expandedId && (() => {
          const cls = filtered.find(c => c.id === expandedId);
          return cls ? (
            <ClaseModal
              cls={cls}
              onClose={() => setExpandedId(null)}
              isCompleted={completedIds.has(String(cls.dbId || cls.id))}
              onToggleComplete={() => handleToggleComplete(cls.dbId || cls.id)}
              user={user}
            />
          ) : null;
        })()}
      </div>

      {showForm && (
        <AdminClaseForm
          initialData={editingClass}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditingClass(null); }}
        />
      )}

      {showQADashboard && <QALeaderDashboard isOpen={showQADashboard} onClose={() => setShowQADashboard(false)} />}

    </div>
  );
}
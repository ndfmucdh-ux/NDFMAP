import { useNavigate } from "react-router-dom";
import { ChevronLeft, ArrowRight, Sparkles, Clock, Users, Star } from "lucide-react";
import { motion } from "framer-motion";

/*
 * NavModalSubSheet — rich detail card for a single item inside NavModal.
 * Full hero, tag, multi-line description, feature highlights, and gold CTA.
 */

/* ── Per-item rich metadata ── */
const ITEM_META = {
  "/virtual-tour": { tag: "Experiencia", desc: "Recorre nuestras instalaciones desde la comodidad de tu hogar. Explora cada espacio de nuestra casa apostólica con un recorrido interactivo en 360°.", features: ["Recorrido interactivo", "Vista 360°", "Información de cada espacio"], image: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=600&q=60" },
  "/equipo-ministerial": { tag: "Liderazgo", desc: "Conoce a los pastores, apóstoles y líderes que sirven en nuestra casa. Cada uno tiene una historia de fe y un llamado único al servicio.", features: ["Perfiles de líderes", "Historial ministerial", "Contacto directo"], image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=600&q=60" },
  "/directorio-talentos": { tag: "Comunidad", desc: "Descubre los dones y talentos de nuestra congregación. Conecta con músicos, artistas, técnicos y profesionales que sirven con excelencia.", features: ["Búsqueda por talento", "Perfiles detallados", "Conexión directa"], image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=60" },
  "/red-fcd": { tag: "Red Apostólica", desc: "Centro de la Red Apostólica Fuente de Cielos Abiertos. Accede a ministerios, campus globales y el liderazgo apostólico de los pastores Mojica.", features: ["Campus globales", "Liderazgo apostólico", "Recursos de la red"], image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/926cae75b_PyM19.png" },
  "/directorio-fcd": { tag: "Directorio", desc: "Directorio completo de campus y líderes de la Red FCD alrededor del mundo. Encuentra tu campus más cercano y conecta con pastores locales.", features: ["Mapa de campus", "Datos de contacto", "Información local"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/apostoles": { tag: "Apóstol", desc: "Apóstol Rafael Mojica — fundador de Fuente de Cielos Abiertos. Conoce su visión profética, sus mensajes y el legado apostólico que ha dejado.", features: ["Mensajes recientes", "Visión apostólica", "Biografía"], image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/ap-claribel-mojica": { tag: "Apóstol", desc: "Apóstol Claribel Mojica — co-fundadora de FCD. Líder profética con una palabra poderosa para esta generación. Accede a sus enseñanzas.", features: ["Palabra profética", "Enseñanzas", "Ministerio de mujeres"], image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/red-ucdh": { tag: "Red Apostólica", desc: "Hub central de la Red Apostólica Una Casa de Hijos. Explora campus, líderes, visión y los valores que nos definen como movimiento.", features: ["Red de campus", "Visión UCDH", "Liderazgo apostólico"], image: "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/fa28c407f_Me28.png" },
  "/ap-danny-soria": { tag: "Apóstol", desc: "Apóstol Danny Soria — fundador de UCDH y Nación de Fe Michigan. Su historia de fe, sus mensajes más recientes y su corazón pastoral.", features: ["Mensajes destacados", "Historia de fe", "Visión pastoral"], image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/ap-damaris-soria": { tag: "Apóstol", desc: "Apóstol Damaris Soria — co-fundadora de UCDH. Líder con un corazón maternal para las familias y una palabra que transforma.", features: ["Ministerio familiar", "Enseñanzas", "Liderazgo"], image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/planes-lectura": { tag: "Biblia", desc: "Planes de lectura bíblica diseñados para guiarte día a día. Desde 7 días hasta 30 días — cada plan con reflexiones y aplicación práctica.", features: ["Planes de 7–30 días", "Reflexiones diarias", "Progreso guardado"], image: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=600&q=60" },
  "/blog-predicaciones": { tag: "Mensajes", desc: "Accede a todos los mensajes recientes de nuestros predicadores. Cada sermón incluye resumen IA, puntos clave, video y audio para que no te pierdas nada.", features: ["Resúmenes con IA", "Video y audio", "Puntos clave del sermón"], image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/series-predicaciones": { tag: "Series", desc: "Explora nuestras series de predicación organizadas por tema y temporada. Sumérgete en estudios profundos que cambian perspectivas.", features: ["Series temáticas", "Estudio profundo", "Varios predicadores"], image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/predicadores": { tag: "Predicadores", desc: "Perfiles completos de cada predicador: biografía, mensajes, series y estilo ministerial. Encuentra tu próximo mensaje favorito.", features: ["Perfiles detallados", "Todos los mensajes", "Series por predicador"], image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=600&q=60" },
  "/audio-sermones": { tag: "Podcast", desc: "Escucha predicaciones donde quieras. Disponible en Apple Podcasts, Spotify y directamente en la app con nuestro reproductor integrado.", features: ["Apple Podcasts", "Spotify", "Reproductor integrado"], image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/galeria": { tag: "Galería", desc: "Momentos capturados en fotos y videos de servicios, eventos y la vida diaria de nuestra comunidad. Revive los mejores momentos.", features: ["Fotos de servicios", "Videos de eventos", "Álbumes organizados"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/transmision": { tag: "En Vivo", desc: "Únete a nuestra transmisión en vivo cada domingo. Desde cualquier lugar del mundo, sé parte de la experiencia de adoración.", features: ["Domingos en vivo", "Chat en tiempo real", "YouTube integrado"], image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/categorias-eventos": { tag: "Eventos", desc: "Todas las categorías de eventos: escuelas ministeriales, fellowship nights, eventos especiales, conferencias y encuentros de oración.", features: ["Escuelas de ministerios", "Fellowship", "Eventos especiales"], image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=60" },
  "/calendario": { tag: "Calendario", desc: "Calendario completo e interactivo con todos nuestros eventos, escuelas y actividades. Nunca te pierdas lo que viene.", features: ["Vista mensual y semanal", "Filtros por categoría", "Recordatorios"], image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=60" },
  "/checkin": { tag: "Check-In", desc: "Registra tu asistencia escaneando el código QR al llegar al servicio. Rápido, contactless y automático.", features: ["Escaneo QR instantáneo", "Registro automático", "Historial de asistencia"], image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=60" },
  "/superkids": { tag: "Niños", desc: "SuperKids — ministerio para niños con enseñanza bíblica creativa, actividades divertidas y un ambiente seguro para los más pequeños.", features: ["Enseñanza por edades", "Actividades creativas", "Ambiente seguro"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/youthverse": { tag: "Jóvenes", desc: "YouthVerse — ministerio juvenil con comunidad auténtica, enseñanza relevante y actividades que forman la próxima generación de líderes.", features: ["Comunidad juvenil", "Enseñanza relevante", "Eventos especiales"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/hijas-del-rey": { tag: "Mujeres", desc: "Hijas del Rey — ministerio de mujeres enfocado en crecimiento espiritual, sanidad emocional, comunidad y empoderamiento bíblico.", features: ["Encuentros mensuales", "Grupos de apoyo", "Conferencias"], image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/hijos-del-rey": { tag: "Hombres", desc: "Hijos del Rey — ministerio de hombres. Formación de carácter, liderazgo, hermandad y rendición de cuentas en un ambiente de confianza.", features: ["Desayunos de hombres", "Mentorías", "Retiros"], image: "https://images.unsplash.com/photo-1529070538774-1acc8baf8b28?w=600&q=60" },
  "/matrimonios": { tag: "Matrimonios", desc: "Ministerio de matrimonios con herramientas bíblicas para fortalecer tu relación. Talleres, retiros y comunidad de parejas.", features: ["Talleres prácticos", "Retiros de parejas", "Consejería"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/casas-de-vida": { tag: "Grupos", desc: "Casas de Vida — grupos pequeños en hogares. Comunidad íntima, estudio bíblico profundo, oración y relaciones auténticas.", features: ["Grupos semanales", "Estudio bíblico", "Comunidad cercana"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/casa-dashboard": { tag: "Líderes", desc: "Panel de control para líderes de Casas de Vida con métricas de asistencia, reportes y herramientas de gestión.", features: ["Métricas en vivo", "Reportes semanales", "Gestión de miembros"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/voluntarios": { tag: "Servir", desc: "Únete como voluntario y sirve en diferentes áreas: worship, producción, hospitalidad, kids y más. Tu servicio hace la diferencia.", features: ["Múltiples áreas", "Horarios flexibles", "Entrenamiento"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/panel-voluntarios": { tag: "Admin", desc: "Administración completa de voluntarios: turnos, asignaciones, recordatorios automáticos y reportes de servicio.", features: ["Gestión de turnos", "Recordatorios auto.", "Reportes"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/devocionales": { tag: "Devocional", desc: "Devocionales diarios escritos por nuestro equipo pastoral. Cada día incluye versículo, reflexión profunda y aplicación práctica para tu vida.", features: ["Nuevos cada día", "Reflexión + aplicación", "Categorías temáticas"], image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/rutas": { tag: "Aprendizaje", desc: "Rutas de aprendizaje estructuradas paso a paso. Desde fundamentos de fe hasta liderazgo avanzado — crece a tu propio ritmo.", features: ["Rutas progresivas", "Certificados", "A tu ritmo"], image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/retos": { tag: "Retos", desc: "Retos espirituales semanales que te desafían a poner tu fe en acción. Compite contigo mismo y crece junto a la comunidad.", features: ["Retos semanales", "Puntos y racha", "Comunidad"], image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/clases-discipulado": { tag: "Clases", desc: "Clases completas de discipulado con lecciones interactivas, material descargable, evaluaciones y certificado al completar.", features: ["Lecciones interactivas", "Material descargable", "Certificados"], image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/biblioteca": { tag: "Recursos", desc: "Biblioteca multimedia con videos, PDFs, guías de estudio y documentos descargables para profundizar en tu crecimiento.", features: ["Videos", "PDFs y guías", "Recursos gratuitos"], image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/mis-descargas": { tag: "Offline", desc: "Accede a todo el contenido que has descargado. Disponible sin conexión para que nunca pares de crecer.", features: ["Acceso offline", "Organizado", "Sincronización auto."], image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
  "/primeros-pasos-hub": { tag: "Bienvenida", desc: "Todo lo que necesitas como nuevo miembro. Desde tu primera visita hasta encontrar tu lugar de servicio — te acompañamos en cada paso.", features: ["Guía paso a paso", "Mentoría", "Conexión con grupos"], image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/onboarding": { tag: "Inicio", desc: "Proceso de bienvenida diseñado para integrarte a la familia. Conoce nuestra visión, valores y cómo puedes ser parte.", features: ["Conoce la visión", "Encuentra tu grupo", "Primeros pasos"], image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/nuevos-creyentes": { tag: "Fe", desc: "Recursos y guía para quienes acaban de tomar la decisión más importante de sus vidas. Tu camino con Cristo empieza aquí.", features: ["Guía de nuevos creyentes", "Lectura recomendada", "Mentor asignado"], image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/visita": { tag: "Visita", desc: "Planea tu primera visita a Nación de Fe. Horarios, ubicación, qué esperar y un equipo listo para recibirte con los brazos abiertos.", features: ["Horarios de servicio", "Mapa e indicaciones", "Equipo de bienvenida"], image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/mentoria": { tag: "Mentoría", desc: "Programa de mentoría personalizada con líderes experimentados. Crecimiento guiado, rendición de cuentas y apoyo continuo.", features: ["Mentoría 1-a-1", "Sesiones semanales", "Plan personalizado"], image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/ministerio-mentores": { tag: "Mentores", desc: "Conecta con mentores especializados en diferentes áreas. Desde crecimiento espiritual hasta liderazgo y ministerio.", features: ["Mentores certificados", "Áreas especializadas", "Matching con IA"], image: "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=600&q=60" },
  "/notas": { tag: "Notas", desc: "Tu espacio personal para capturar lo que Dios te habla. Guarda notas durante los servicios, organízalas y revísalas después.", features: ["Notas por servicio", "Organización fácil", "Sincronización"], image: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&q=60" },
  "/donaciones": { tag: "Generosidad", desc: "Diezmos, ofrendas y donaciones a proyectos específicos. Tu generosidad construye el reino y transforma comunidades.", features: ["Diezmos y ofrendas", "Proyectos especiales", "Recibos fiscales"], image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=60" },
  "/sanctuary": { tag: "Tienda UCDH", desc: "Sanctuary Collective — tienda oficial de UCDH. Ropa, accesorios y productos con propósito. Cada compra apoya el ministerio.", features: ["Ropa y accesorios", "Ediciones limitadas", "Impacto social"], image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=60" },
  "/tienda-fcd": { tag: "Tienda FCD", desc: "Tienda oficial de la Red FCD. Productos diseñados con propósito que representan la visión apostólica.", features: ["Productos exclusivos", "Envío internacional", "Apoya el ministerio"], image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=60" },
  "/mis-envios": { tag: "Envíos", desc: "Rastrea tus pedidos en tiempo real. Revisa el estado, historial y detalles de cada envío.", features: ["Rastreo en vivo", "Historial completo", "Notificaciones"], image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=60" },
  "/chat": { tag: "Chat", desc: "Chat comunitario en tiempo real. Conecta con otros miembros, comparte palabras de aliento y mantente al día con la comunidad.", features: ["Mensajes en vivo", "Canales temáticos", "Compartir archivos"], image: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=600&q=60" },
  "/muro-de-fe": { tag: "Muro de Fe", desc: "Comparte testimonios, palabras proféticas, alabanzas y aliento. Un espacio sagrado para celebrar lo que Dios está haciendo.", features: ["Publicaciones de fe", "Reacciones", "Compartir"], image: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=600&q=60" },
  "/testimonios": { tag: "Testimonios", desc: "Historias reales del poder de Dios. Lee, comparte y celebra los testimonios de sanidad, restauración y milagros.", features: ["Testimonios escritos", "Video testimonios", "Categorías"], image: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=600&q=60" },
  "/suscripciones": { tag: "Suscripciones", desc: "Gestiona tus suscripciones a contenido devocional, notificaciones y actualizaciones de la iglesia.", features: ["Devocional diario", "Notificaciones", "Personalizable"], image: "https://images.unsplash.com/photo-1516321165247-4aa89a48be28?w=600&q=60" },
  "/canal-oracion": { tag: "Oración en Vivo", desc: "Canal de oración en tiempo real. Intercede por otros, recibe oración y experimenta el poder de la oración comunitaria.", features: ["Oración en vivo", "Intercesión", "Notificaciones"], image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/oracion": { tag: "Muro de Oración", desc: "Muro de oración donde puedes compartir peticiones, interceder por otros y ver testimonios de oraciones contestadas.", features: ["Peticiones públicas", "Intercesión comunitaria", "Oraciones contestadas"], image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/circulos-oracion": { tag: "Círculos", desc: "Grupos pequeños de intercesores dedicados a orar juntos. Únete a un círculo o crea el tuyo propio.", features: ["Grupos de oración", "Temas específicos", "Reuniones regulares"], image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/peticiones": { tag: "Peticiones", desc: "Envía tus peticiones de oración de forma privada o pública. Nuestro equipo de intercesores ora por cada una.", features: ["Privada o pública", "Equipo intercesor", "Seguimiento"], image: "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60" },
  "/noticias": { tag: "Noticias", desc: "Últimas noticias, anuncios importantes y actualizaciones de Nación de Fe y la red apostólica.", features: ["Anuncios oficiales", "Actualizaciones", "Noticias de la red"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/directorio": { tag: "Directorio", desc: "Directorio de miembros de la congregación. Conecta con hermanos y encuentra personas con intereses similares.", features: ["Búsqueda avanzada", "Perfiles", "Conexión directa"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/encuestas": { tag: "Encuestas", desc: "Tu voz importa. Participa en encuestas del liderazgo y ayúdanos a mejorar como iglesia.", features: ["Encuestas activas", "Resultados", "Anónimo disponible"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/formularios": { tag: "Formularios", desc: "Formularios para inscripción a eventos, solicitudes de servicio, registro de grupos y más.", features: ["Inscripciones", "Solicitudes", "Registro rápido"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/chat-pastoral": { tag: "Pastoral", desc: "Comunicación directa y confidencial con el equipo pastoral. Un espacio seguro para consejería y seguimiento.", features: ["100% confidencial", "Respuesta pastoral", "Seguimiento"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/testimonios-multimedia": { tag: "Video", desc: "Testimonios en video y audio que muestran el poder transformador de Dios en las vidas de nuestra comunidad.", features: ["Video testimonios", "Audio stories", "Compartir"], image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=60" },
  "/shared-data": { tag: "Datos", desc: "Recursos y datos compartidos del equipo de liderazgo. Documentos, presentaciones y material colaborativo.", features: ["Documentos compartidos", "Colaboración", "Organizado"], image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=60" },
  "/tareas": { tag: "Tareas", desc: "Sistema de gestión de tareas del ministerio. Asigna, rastrea y completa pendientes de tu equipo.", features: ["Vista Kanban", "Asignación de equipo", "Fechas límite"], image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=600&q=60" },
  "/lumina": { tag: "IA Command", desc: "Centro de comando Lumina — inteligencia artificial diseñada para asistir en la planificación del servicio semanal con datos en tiempo real.", features: ["IA en tiempo real", "Dashboard unificado", "Sugerencias inteligentes"], image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/service-planner": { tag: "Planificador", desc: "Diseña el orden completo del servicio: alabanza, predicación, ofrendas, anuncios y transiciones con tu equipo.", features: ["Run of Show drag-drop", "Biblioteca de canciones", "Equipo asignado"], image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/av-team": { tag: "A/V", desc: "Panel del equipo de audio, video e iluminación. Checklist, asignaciones y coordinación técnica del servicio.", features: ["Checklist técnico", "Asignaciones", "Comunicación interna"], image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/production-team": { tag: "Producción", desc: "Herramientas y coordinación para el equipo de producción. Slides, media, cámaras y flujo de trabajo.", features: ["Media management", "Flujo en vivo", "Coordinación"], image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/floor-managers": { tag: "Floor", desc: "Coordinación de ujires y manejo del flujo de personas durante el servicio. Protocolos y comunicación en tiempo real.", features: ["Asignación de zonas", "Protocolos", "Walkie integrado"], image: "https://images.unsplash.com/photo-1478147427282-58a87a120781?w=600&q=60" },
  "/biblia": { tag: "Biblia", desc: "Biblia interactiva con notas personales, marcadores por color, búsqueda avanzada, comparación de versiones y herramientas de estudio bíblico.", features: ["Múltiples versiones", "Notas y marcadores", "Estudio profundo"], image: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=600&q=60" },
};

/* CTA label by route */
function getCtaLabel(href) {
  if (!href) return "Abrir";
  if (href.includes("donaciones") || href.includes("sanctuary") || href.includes("tienda")) return "Dar ahora";
  if (href.includes("transmision")) return "Ver en vivo";
  if (href.includes("checkin")) return "Escanear QR";
  if (href.includes("chat")) return "Abrir chat";
  if (href.includes("biblia")) return "Leer ahora";
  if (href.includes("devocional") || href.includes("planes")) return "Leer hoy";
  if (href.includes("oracion") || href.includes("peticion") || href.includes("canal-oracion")) return "Orar ahora";
  if (href.includes("calendario") || href.includes("evento") || href.includes("gather")) return "Ver eventos";
  if (href.includes("sermon") || href.includes("predicacion") || href.includes("audio")) return "Escuchar";
  if (href.includes("voluntar")) return "Servir";
  if (href.includes("mentori")) return "Comenzar";
  return "Explorar";
}

/* Feature icon helper */
const FEAT_ICONS = [Sparkles, Clock, Users];

export default function NavModalSubSheet({ item, onBack, onClose }) {
  const navigate = useNavigate();
  const baseHref = (item.href || "").split("?")[0];
  const meta = ITEM_META[baseHref] || {};
  const heroImg = item.image || meta.image;
  const desc = meta.desc || "Explora este recurso de Nación de Fe Michigan.";
  const tag = meta.tag || "NDFM";
  const features = meta.features || [];

  const handleGo = () => {
    onClose();
    setTimeout(() => {
      navigate(item.href);
      window.scrollTo({ top: 0 });
    }, 120);
  };

  return (
    <motion.div
      key="sub-sheet"
      initial={{ x: "100%", opacity: 0.7 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "60%", opacity: 0 }}
      transition={{ type: "spring", damping: 28, stiffness: 300, mass: 0.55 }}
      className="absolute inset-0 z-10 flex flex-col"
      style={{ background: "linear-gradient(180deg, #1C1A17 0%, #131210 100%)" }}
    >
      {/* Back bar */}
      <div className="flex items-center px-4 pt-3.5 pb-1 shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-ndfm-gold/80 font-sans text-[13px] font-semibold active:scale-95 transition-all"
          style={{ minHeight: 44, WebkitTapHighlightColor: "transparent" }}
        >
          <ChevronLeft size={18} />
          Atrás
        </button>
      </div>

      {/* Scrollable rich content */}
      <div
        className="flex-1 overflow-y-auto"
        style={{ WebkitOverflowScrolling: "touch", overscrollBehavior: "contain" }}
      >
        {/* Hero image */}
        <div className="relative mx-4 rounded-2xl overflow-hidden" style={{ height: 200 }}>
          <img
            src={heroImg || "https://images.unsplash.com/photo-1507692049790-de58290a4334?w=600&q=60"}
            alt=""
            className="w-full h-full object-cover"
            style={{ filter: "brightness(0.35) saturate(0.8)" }}
          />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to top, #131210 2%, rgba(19,18,16,0.6) 45%, rgba(19,18,16,0.1) 100%)" }}
          />
          {/* Tag pill */}
          <div className="absolute top-4 left-4">
            <span
              className="inline-flex items-center gap-1.5 font-sans text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full"
              style={{ background: "rgba(209,171,92,0.18)", color: "#D1AB5C", border: "1px solid rgba(209,171,92,0.25)", backdropFilter: "blur(8px)" }}
            >
              <Star size={10} className="text-ndfm-gold" />
              {tag}
            </span>
          </div>
          {/* Title over image */}
          <div className="absolute bottom-0 left-0 right-0 px-5 pb-5">
            <h2 className="font-serif font-black text-white text-[24px] leading-[1.1] drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
              {item.label}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 pt-5 pb-8" style={{ paddingBottom: "calc(32px + env(safe-area-inset-bottom))" }}>
          {/* Description */}
          <p className="font-sans text-[14.5px] text-white/55 leading-[1.7] mb-6">
            {desc}
          </p>

          {/* Feature highlights */}
          {features.length > 0 && (
            <div className="mb-7 space-y-2.5">
              {features.map((feat, i) => {
                const Icon = FEAT_ICONS[i % FEAT_ICONS.length];
                return (
                  <div
                    key={feat}
                    className="flex items-center gap-3 rounded-xl px-4 py-3"
                    style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: "rgba(209,171,92,0.1)" }}
                    >
                      <Icon size={14} className="text-ndfm-gold/70" />
                    </div>
                    <span className="font-sans text-[13px] text-white/70 font-medium">{feat}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Primary CTA */}
          <button
            onClick={handleGo}
            className="w-full flex items-center justify-center gap-2.5 rounded-2xl py-4 font-sans font-bold text-[15px] active:scale-[0.97] transition-all duration-150"
            style={{
              background: "linear-gradient(135deg, #D1AB5C 0%, #B8912E 100%)",
              color: "#0F0D0B",
              boxShadow: "0 6px 32px rgba(209,171,92,0.3), inset 0 1px 0 rgba(255,255,255,0.15)",
              minHeight: 54,
              WebkitTapHighlightColor: "transparent",
            }}
          >
            {getCtaLabel(item.href)}
            <ArrowRight size={17} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
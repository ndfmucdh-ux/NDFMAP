export const ES_MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
export const ES_DAYS = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
export const ES_WEEKDAYS_LONG = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];

// Muted category dots that sit quietly on the cream grid.
const CAT_DOTS = { "Adoración": "bg-[#7B6F95]", "Jóvenes": "bg-[#5E8295]", "Familia": "bg-[#A67B4E]", "Celebración": "bg-[#A0686F]", "Discipulado": "bg-[#5F7A5C]", "Matrimonios": "bg-[#9A5B5B]", "General": "bg-[#7C7F86]", "Breeze": "bg-[#5C6F95]", "Iglesia": "bg-[#5B8A86]" };
export const catDot = (cat) => CAT_DOTS[cat] || CAT_DOTS.General;
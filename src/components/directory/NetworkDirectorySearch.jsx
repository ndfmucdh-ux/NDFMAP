import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Phone, Mail, Globe, ChevronDown, Church, Users } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

const CHURCHES = [
  // Red FCD
  { name: "Nación de Fe — Main Campus", network: "FCD", leader: "Ap. Rafael & Claribel Mojica", address: "Kissimmee, FL", phone: "", lat: 28.2920, lng: -81.4068, country: "USA" },
  { name: "Nación de Fe Michigan", network: "Awaken", leader: "Ap. Danny & Damaris Soria", address: "Grandville, MI", phone: "", lat: 42.9097, lng: -85.7639, country: "USA" },
  { name: "Nación de Fe — Orlando", network: "FCD", leader: "Pastor Asociado", address: "Orlando, FL", lat: 28.5383, lng: -81.3792, country: "USA" },
  { name: "Nación de Fe — Tampa", network: "FCD", leader: "Pastor Regional", address: "Tampa, FL", lat: 27.9506, lng: -82.4572, country: "USA" },
  { name: "NDF — Puerto Rico", network: "FCD", leader: "Pastor Regional", address: "San Juan, PR", lat: 18.4655, lng: -66.1057, country: "Puerto Rico" },
  { name: "NDF — República Dominicana", network: "FCD", leader: "Pastor Regional", address: "Santo Domingo, RD", lat: 18.4861, lng: -69.9312, country: "Rep. Dominicana" },
  { name: "NDF — Colombia", network: "FCD", leader: "Pastor Regional", address: "Bogotá, Colombia", lat: 4.7110, lng: -74.0721, country: "Colombia" },
  { name: "NDF — Honduras", network: "FCD", leader: "Pastor Regional", address: "Tegucigalpa, Honduras", lat: 14.0723, lng: -87.1921, country: "Honduras" },
  { name: "Awaken — Campus West Michigan", network: "Awaken", leader: "Líder Regional", address: "West Michigan", lat: 42.96, lng: -85.67, country: "USA" },
  { name: "Awaken — Campus Grand Rapids", network: "Awaken", leader: "Líder Regional", address: "Grand Rapids, MI", lat: 42.9634, lng: -85.6681, country: "USA" },
];

export default function NetworkDirectorySearch() {
  const [search, setSearch] = useState("");
  const [networkFilter, setNetworkFilter] = useState("all");
  const [showMap, setShowMap] = useState(false);

  const filtered = CHURCHES.filter(c => {
    const matchesSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.leader.toLowerCase().includes(search.toLowerCase()) || c.address.toLowerCase().includes(search.toLowerCase());
    const matchesNetwork = networkFilter === "all" || c.network === networkFilter;
    return matchesSearch && matchesNetwork;
  });

  return (
    <section className="py-16 px-4 md:px-6">
      <div className="max-w-[1100px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
          <span className="inline-block font-sans text-[10px] font-black tracking-[4px] text-ndfm-gold uppercase mb-3">DIRECTORIO DE LA RED</span>
          <h2 className="font-serif font-black text-white text-[28px] md:text-[40px] leading-tight">Iglesias y Líderes</h2>
          <p className="font-sans text-white/40 text-[13px] mt-3 max-w-[600px] mx-auto">Encuentra iglesias y líderes por red apostólica, ubicación o nombre.</p>
          <div className="w-12 h-1 bg-ndfm-gold mx-auto mt-4 rounded-full" />
        </motion.div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mb-8">
          <div className="relative flex-1 w-full">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nombre, líder o ubicación..."
              className="w-full pl-11 pr-4 py-3.5 font-sans text-[13px] text-white bg-ndfm-surface border border-white/10 rounded-xl focus:border-ndfm-gold outline-none"
            />
          </div>
          <div className="flex gap-2 shrink-0">
            {[
              { id: "all", label: "Todas", icon: Globe },
              { id: "FCD", label: "Red FCD", icon: Church },
              { id: "Awaken", label: "Red Ap. Despertar", icon: Users },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setNetworkFilter(f.id)}
                className={`flex items-center gap-2 font-sans text-[12px] font-bold px-4 py-2.5 rounded-full transition-all ${networkFilter === f.id ? "bg-ndfm-gold text-ndfm-dark shadow-gold" : "bg-ndfm-surface border border-white/10 text-white/50 hover:text-white"}`}
              >
                <f.icon size={14} /> {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Map Toggle */}
        <button onClick={() => setShowMap(!showMap)} className="flex items-center gap-2 mb-6 font-sans text-[12px] text-ndfm-gold font-bold hover:text-ndfm-gold-light transition-colors">
          <MapPin size={14} /> {showMap ? "Ocultar Mapa" : "Ver en Mapa"}
          <ChevronDown size={14} className={`transition-transform ${showMap ? "rotate-180" : ""}`} />
        </button>

        {/* Map */}
        <AnimatePresence>
          {showMap && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 400 }} exit={{ opacity: 0, height: 0 }} className="mb-8 rounded-2xl overflow-hidden border border-white/10">
              <MapContainer center={[25, -70]} zoom={3} style={{ height: 400, width: "100%" }} scrollWheelZoom={false}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='&copy; CARTO' />
                {filtered.map(c => (
                  <Marker key={c.name} position={[c.lat, c.lng]}>
                    <Popup>
                      <div className="text-[12px]">
                        <strong>{c.name}</strong><br />
                        <span className="text-gray-600">{c.leader}</span><br />
                        <span className="text-gray-500">{c.address}</span><br />
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${c.network === "FCD" ? "bg-purple-100 text-purple-700" : "bg-sky-100 text-sky-700"}`}>
                          Red {c.network}
                        </span>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Church List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c, i) => (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="bg-ndfm-surface border border-white/8 hover:border-ndfm-gold/30 rounded-2xl p-5 transition-all duration-300 group"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.network === "FCD" ? "bg-purple-500/15" : "bg-sky-500/15"}`}>
                  <Church size={18} className={c.network === "FCD" ? "text-purple-400" : "text-sky-400"} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif font-bold text-white text-[14px] leading-tight group-hover:text-ndfm-gold transition-colors truncate">{c.name}</h4>
                  <span className={`inline-block mt-1 font-sans text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full ${c.network === "FCD" ? "bg-purple-500/15 text-purple-400" : "bg-sky-500/15 text-sky-400"}`}>
                    Red {c.network}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="flex items-center gap-2 font-sans text-[12px] text-white/50"><Users size={12} className="text-ndfm-gold/50 shrink-0" /> {c.leader}</p>
                <p className="flex items-center gap-2 font-sans text-[12px] text-white/50"><MapPin size={12} className="text-ndfm-gold/50 shrink-0" /> {c.address}</p>
                <p className="flex items-center gap-2 font-sans text-[12px] text-white/50"><Globe size={12} className="text-ndfm-gold/50 shrink-0" /> {c.country}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 bg-ndfm-surface border border-white/5 rounded-3xl">
            <Search size={40} className="text-white/15 mx-auto mb-4" />
            <p className="text-white/40 font-serif text-[16px]">No se encontraron iglesias con esos filtros.</p>
          </div>
        )}
      </div>
    </section>
  );
}
import { useState, useEffect } from "react";
import { X, MapPin, Phone, Navigation, Church } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

const MI_CENTER = [42.5, -83.5];
const DEFAULT_ZOOM = 8;

const CITY_COORDS = {
  "arboretum": [42.9360, -85.5355],
  "detroit": [42.3314, -83.0458], "grand rapids": [42.9634, -85.6681],
  "ann arbor": [42.2808, -83.7430], "lansing": [42.7325, -84.5555],
  "flint": [43.0125, -83.6875], "kalamazoo": [42.2917, -85.5872],
  "saginaw": [43.4195, -83.9508], "muskegon": [43.2342, -86.2484],
  "pontiac": [42.6389, -83.2910], "warren": [42.5145, -83.0147],
  "sterling heights": [42.5803, -83.0302], "dearborn": [42.3223, -83.1763],
  "livonia": [42.3681, -83.3527], "troy": [42.6064, -83.1497],
  "westland": [42.3242, -83.4002], "farmington hills": [42.4853, -83.3771],
  "southfield": [42.4734, -83.2219], "rochester hills": [42.6584, -83.1499],
  "taylor": [42.2409, -83.2697], "novi": [42.4806, -83.4755],
  "walled lake": [42.5378, -83.4810],
};

function getCoordsForCampus(campus) {
  if (campus.address) {
    const lower = campus.address.toLowerCase();
    for (const [city, coords] of Object.entries(CITY_COORDS)) {
      if (lower.includes(city)) return coords;
    }
  }
  const cityLower = (campus.city || "").toLowerCase().trim();
  if (CITY_COORDS[cityLower]) return CITY_COORDS[cityLower];
  return [42.33 + Math.random() * 0.05, -83.05 + Math.random() * 0.05];
}

export default function CampusMapModal({ isOpen, onClose }) {
  const [campuses, setCampuses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [mapCenter, setMapCenter] = useState(MI_CENTER);
  const [mapKey, setMapKey] = useState(0);

  useEffect(() => {
    if (isOpen) {
      base44.entities.Campus.filter({ status: "active" }, "name", 100).then(data => {
        setCampuses(data);
        if (data.length > 0) setSelected(data[0].id);
      }).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelect = (campus) => {
    setSelected(campus.id);
    setMapCenter(getCoordsForCampus(campus));
    setMapKey(k => k + 1);
  };

  const openDirections = (campus) => {
    const q = encodeURIComponent(campus.address || `${campus.name} ${campus.city} Michigan`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, "_blank");
  };

  const markers = campuses.map(c => ({ ...c, coords: getCoordsForCampus(c) }));

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" style={{ WebkitBackdropFilter: "blur(40px)" }} />
      <div
        className="relative w-full max-w-[520px] max-h-[85vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
        style={{
          borderRadius: 28,
          background: "linear-gradient(180deg, rgba(42,38,32,0.97) 0%, rgba(24,21,17,0.98) 100%)",
          boxShadow: "0 24px 80px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.05)",
          border: "0.5px solid rgba(209,171,92,0.18)",
        }}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-6 pt-5 pb-3">
          <div>
            <p className="font-sans text-[9px] font-bold tracking-[3px] text-ndfm-gold/60 uppercase">Nuestras Sedes</p>
            <h2 className="font-serif font-bold text-white text-[20px]">Encuéntranos en Michigan</h2>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white">
            <X size={16} />
          </button>
        </div>

        {/* Map */}
        <div className="mx-4 rounded-2xl overflow-hidden border border-white/10" style={{ height: 240 }}>
          {campuses.length > 0 && (
            <MapContainer key={mapKey} center={mapCenter} zoom={selected ? 11 : DEFAULT_ZOOM} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }} className="z-0">
              <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
              {markers.map(c => (
                <Marker key={c.id} position={c.coords}>
                  <Popup><strong>{c.name}</strong><br />{c.address || c.city}</Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
        </div>

        {/* Campus List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2" style={{ scrollbarWidth: "none" }}>
          {campuses.map(c => (
            <button key={c.id} onClick={() => handleSelect(c)}
              className={`w-full text-left rounded-xl p-3 flex items-center gap-3 transition-all ${selected === c.id ? "bg-ndfm-gold/10 border border-ndfm-gold/25" : "bg-white/[0.03] border border-white/[0.06]"}`}>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${selected === c.id ? "bg-ndfm-gold/20" : "bg-white/5"}`}>
                <Church size={16} className={selected === c.id ? "text-ndfm-gold" : "text-white/40"} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-sans font-bold text-[13px] truncate ${selected === c.id ? "text-ndfm-gold" : "text-white/80"}`}>{c.name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <MapPin size={9} className="text-white/30 shrink-0" />
                  <span className="font-sans text-[10px] text-white/35 truncate">{c.address || `${c.city}${c.state ? `, ${c.state}` : ""}`}</span>
                </div>
              </div>
              {selected === c.id && (
                <button onClick={(e) => { e.stopPropagation(); openDirections(c); }}
                  className="shrink-0 flex items-center gap-1 bg-ndfm-gold/15 border border-ndfm-gold/20 text-ndfm-gold font-sans font-bold text-[10px] px-3 py-1.5 rounded-full">
                  <Navigation size={10} /> Ir
                </button>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
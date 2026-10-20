import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { MapPin, Clock, Phone, ChevronRight, Church, Navigation } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

/* Default center: Michigan */
const MI_CENTER = [42.5, -83.5];
const DEFAULT_ZOOM = 8;

/* Approximate geocoding for Michigan cities */
const CITY_COORDS = {
  "arboretum": [42.9360, -85.5355],
  "detroit": [42.3314, -83.0458],
  "grand rapids": [42.9634, -85.6681],
  "ann arbor": [42.2808, -83.7430],
  "lansing": [42.7325, -84.5555],
  "flint": [43.0125, -83.6875],
  "kalamazoo": [42.2917, -85.5872],
  "saginaw": [43.4195, -83.9508],
  "muskegon": [43.2342, -86.2484],
  "pontiac": [42.6389, -83.2910],
  "warren": [42.5145, -83.0147],
  "sterling heights": [42.5803, -83.0302],
  "dearborn": [42.3223, -83.1763],
  "livonia": [42.3681, -83.3527],
  "troy": [42.6064, -83.1497],
  "westland": [42.3242, -83.4002],
  "farmington hills": [42.4853, -83.3771],
  "southfield": [42.4734, -83.2219],
  "rochester hills": [42.6584, -83.1499],
  "taylor": [42.2409, -83.2697],
  "novi": [42.4806, -83.4755],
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
  // small offset so pins don't stack
  return [42.33 + Math.random() * 0.05, -83.05 + Math.random() * 0.05];
}

function CampusCard({ campus, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-2xl border p-4 transition-colors ${
        selected ? "border-calm-sage/50 bg-calm-sand" : "border-calm-line bg-calm-paper"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-calm-sage/15">
          <Church size={18} className="text-calm-sage" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-sans text-[14px] font-bold text-calm-ink">{campus.name}</p>
          <div className="mt-1 flex items-center gap-1">
            <MapPin size={11} className="shrink-0 text-calm-muted" />
            <span className="truncate font-sans text-[11px] text-calm-muted">
              {campus.address || `${campus.city}${campus.state ? `, ${campus.state}` : ""}`}
            </span>
          </div>
          {campus.phone && (
            <div className="mt-0.5 flex items-center gap-1">
              <Phone size={11} className="shrink-0 text-calm-muted" />
              <span className="font-sans text-[11px] text-calm-muted">{campus.phone}</span>
            </div>
          )}
          {campus.pastor_name && (
            <p className="mt-1 font-sans text-[11px] text-calm-sage">Pastor: {campus.pastor_name}</p>
          )}
        </div>
        <ChevronRight size={14} className="text-calm-muted" />
      </div>
    </button>
  );
}

export default function CampusMapSection() {
  const [campuses, setCampuses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [mapCenter, setMapCenter] = useState(MI_CENTER);
  const [mapKey, setMapKey] = useState(0);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    base44.entities.Campus.filter({ status: "active" }, "name", 100).then(data => {
      setCampuses(data);
      if (data.length > 0) setSelected(data[0].id);
    }).catch(() => {});
  }, []);

  const handleSelect = (campus) => {
    setSelected(campus.id);
    const coords = getCoordsForCampus(campus);
    setMapCenter(coords);
    setMapReady(false);
    setMapKey(k => k + 1);
  };

  const openDirections = (campus) => {
    const q = encodeURIComponent(campus.address || `${campus.name} ${campus.city} Michigan`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, "_blank");
  };

  if (campuses.length === 0) return null;

  const markers = campuses.map(c => ({ ...c, coords: getCoordsForCampus(c) }));

  return (
    <section className="py-6 lg:py-10 px-4 lg:px-20 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-calm-sage">NUESTRAS SEDES</span>
        <h2 className="font-heading text-[22px] font-bold text-calm-ink lg:text-[28px] mt-1">
          Encuéntranos en Michigan
        </h2>
        <p className="font-sans text-calm-muted text-[12px] mt-1">
          {campuses.length} campus activos · Visítanos este domingo
        </p>
      </div>

      {/* Map + Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Map */}
        <div className="relative h-56 md:h-80 lg:h-96 lg:col-span-3 rounded-2xl overflow-hidden border border-calm-line bg-calm-sand">
          {!mapReady && <div className="absolute inset-0 z-10 animate-pulse rounded-2xl bg-calm-sand transition-opacity" aria-label="Cargando mapa" />}
          <MapContainer
            key={mapKey}
            center={mapCenter}
            zoom={selected ? 11 : DEFAULT_ZOOM}
            scrollWheelZoom={false}
            whenReady={() => setMapReady(true)}
            style={{ height: "100%", width: "100%", opacity: mapReady ? 1 : 0, transition: "opacity 200ms ease" }}
            className="z-0"
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
            />
            {markers.map(c => (
              <Marker key={c.id} position={c.coords}>
                <Popup>
                  <div className="text-center font-sans">
                    <strong className="text-[13px]">{c.name}</strong>
                    <br />
                    <span className="text-[11px] text-gray-600">{c.address || c.city}</span>
                    {c.pastor_name && <><br /><span className="text-[10px] text-gray-500">Pastor: {c.pastor_name}</span></>}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Campus List */}
        <div className="lg:col-span-2 space-y-2 lg:max-h-[360px] lg:overflow-y-auto lg:pr-1" style={{ scrollbarWidth: "none" }}>
          {campuses.map(c => (
            <div key={c.id}>
              <CampusCard
                campus={c}
                selected={selected === c.id}
                onClick={() => handleSelect(c)}
              />
              {selected === c.id && (
                <button
                  onClick={() => openDirections(c)}
                  className="w-full mt-1 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-calm-sage/40 bg-calm-sage/10 text-calm-sage font-sans font-bold text-[12px] transition-colors"
                >
                  <Navigation size={13} /> Cómo Llegar
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
import { useState } from "react";
import { Search, MapPin, Globe, ChevronDown, Church, Users } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import ConnectChips from "@/components/conectar/ConnectChips";
import ConnectEmpty from "@/components/conectar/ConnectEmpty";
import { calmInput, calmEyebrow } from "@/components/conectar/connectStyles";
import useTx from "@/components/conectar/useTx";

const CHURCHES = [
  { name: "Nación de Fe — Main Campus", network: "FCD", leader: "Ap. Rafael & Claribel Mojica", address: "Kissimmee, FL", lat: 28.2920, lng: -81.4068, country: "USA" },
  { name: "Nación de Fe Michigan", network: "Awaken", leader: "Ap. Danny & Damaris Soria", address: "1601 Arboretum Dr SE 304, Grand Rapids, MI 49546", lat: 42.9360, lng: -85.5355, country: "USA" },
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
  const tx = useTx();
  const [search, setSearch] = useState("");
  const [networkFilter, setNetworkFilter] = useState("all");
  const [showMap, setShowMap] = useState(false);
  const q = search.toLowerCase();
  const filtered = CHURCHES.filter(c => (!search || [c.name, c.leader, c.address].some(v => v.toLowerCase().includes(q))) && (networkFilter === "all" || c.network === networkFilter));

  return (
    <section aria-labelledby="network-directory-heading">
      <p className={calmEyebrow}>{tx("Directorio de la red", "Network directory")}</p>
      <h2 id="network-directory-heading" className="mt-2 font-display text-4xl text-calm-ink">{tx("Iglesias y líderes", "Churches and leaders")}</h2>
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-calm-muted" aria-hidden="true" />
          <input value={search} onChange={e => setSearch(e.target.value)} className={`${calmInput} pl-10`} aria-label={tx("Buscar iglesias", "Search churches")} placeholder={tx("Buscar por nombre, líder o ubicación…", "Search by name, leader, or location…")} />
        </div>
        <ConnectChips label={tx("Red", "Network")} value={networkFilter} onChange={setNetworkFilter} options={[{ id: "all", label: tx("Todas", "All") }, { id: "FCD", label: "Red FCD" }, { id: "Awaken", label: tx("Red Ap. Despertar", "Awaken Network") }]} />
      </div>
      <button type="button" onClick={() => setShowMap(!showMap)} aria-expanded={showMap} className="mt-4 inline-flex min-h-11 items-center gap-2 font-body text-sm font-semibold text-calm-sage">
        <MapPin size={15} /> {showMap ? tx("Ocultar mapa", "Hide map") : tx("Ver en mapa", "Show map")} <ChevronDown size={14} className={showMap ? "rotate-180" : ""} />
      </button>
      {showMap && (
        <div className="mt-3 h-[380px] overflow-hidden rounded-2xl border border-calm-line">
          <MapContainer center={[25, -70]} zoom={3} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" attribution="&copy; CARTO" />
            {filtered.map(c => <Marker key={c.name} position={[c.lat, c.lng]}><Popup><strong>{c.name}</strong><br />{c.leader}<br />{c.address}</Popup></Marker>)}
          </MapContainer>
        </div>
      )}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(c => (
          <article key={c.name} className="rounded-2xl border border-calm-line bg-calm-paper p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-calm-sand text-calm-sage"><Church size={17} /></span>
              <div className="min-w-0">
                <h3 className="font-heading text-base font-semibold leading-snug text-calm-ink">{c.name}</h3>
                <p className="mt-1 font-body text-xs font-semibold uppercase tracking-wider text-calm-sage">Red {c.network}</p>
              </div>
            </div>
            <div className="mt-4 space-y-1.5 font-body text-sm text-calm-muted">
              <p className="flex items-center gap-2"><Users size={13} className="shrink-0" /> {c.leader}</p>
              <p className="flex items-center gap-2"><MapPin size={13} className="shrink-0" /> {c.address}</p>
              <p className="flex items-center gap-2"><Globe size={13} className="shrink-0" /> {c.country}</p>
            </div>
          </article>
        ))}
      </div>
      {filtered.length === 0 && <div className="mt-6"><ConnectEmpty icon={Search} title={tx("No se encontraron iglesias.", "No churches found.")} /></div>}
    </section>
  );
}
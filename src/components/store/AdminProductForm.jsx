import { useState } from "react";
import NativeSelect from "@/components/ui/NativeSelect";
import { base44 } from "@/api/base44Client";
import { X, Save, Upload, Plus, Trash2, Loader2 } from "lucide-react";

const CATEGORIES = [
  { key: "apparel", label: "Ropa" },
  { key: "devotional", label: "Devocionales" },
  { key: "jewelry", label: "Joyería" },
  { key: "books", label: "Libros" },
  { key: "bundles", label: "Paquetes" },
  { key: "art", label: "Arte" },
  { key: "music", label: "Música" },
  { key: "accessories", label: "Accesorios" },
];

export default function AdminProductForm({ product, onSave, onClose }) {
  const isEditing = !!product?.id;
  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price || 0,
    compare_price: product?.compare_price || 0,
    category: product?.category || "apparel",
    images: product?.images || [],
    scripture_ref: product?.scripture_ref || "",
    story: product?.story || "",
    impact_description: product?.impact_description || "",
    tags: product?.tags || [],
    sizes: product?.sizes || [],
    colors: product?.colors || [],
    in_stock: product?.in_stock !== false,
    featured: product?.featured || false,
    limited_edition: product?.limited_edition || false,
    collection: product?.collection || "",
    ministry_fund: product?.ministry_fund || "",
    sort_order: product?.sort_order || 0,
    tithely_url: product?.tithely_url || "",
    mercantile_url: product?.mercantile_url || "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [sizeInput, setSizeInput] = useState("");
  const [colorInput, setColorInput] = useState("");

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const uploadImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    set("images", [...form.images, file_url]);
    setUploading(false);
  };

  const removeImage = (idx) => {
    set("images", form.images.filter((_, i) => i !== idx));
  };

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      set("tags", [...form.tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const addSize = () => {
    if (sizeInput.trim() && !form.sizes.includes(sizeInput.trim())) {
      set("sizes", [...form.sizes, sizeInput.trim()]);
      setSizeInput("");
    }
  };

  const addColor = () => {
    if (colorInput.trim() && !form.colors.includes(colorInput.trim())) {
      set("colors", [...form.colors, colorInput.trim()]);
      setColorInput("");
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.price) return;
    setSaving(true);
    const payload = { ...form };
    let saved;
    if (isEditing) {
      saved = await base44.entities.StoreProduct.update(product.id, payload);
    } else {
      saved = await base44.entities.StoreProduct.create(payload);
    }
    onSave(saved);
    setSaving(false);
  };

  const Field = ({ label, children }) => (
    <div>
      <label className="block font-sans text-[10px] font-bold text-white/40 uppercase tracking-wider mb-1.5">{label}</label>
      {children}
    </div>
  );

  const inputCls = "w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 font-sans text-[13px] text-white focus:border-ndfm-gold/50 outline-none";

  return (
    <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ndfm-surface border border-ndfm-gold/20 rounded-3xl max-w-[600px] w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif font-bold text-white text-[20px]">{isEditing ? "Editar Producto" : "Nuevo Producto"}</h3>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X size={20} /></button>
        </div>

        <div className="space-y-4">
          {/* Images */}
          <Field label="Imágenes">
            <div className="flex flex-wrap gap-2 mb-2">
              {form.images.map((url, i) => (
                <div key={i} className="relative group">
                  <img src={url} className="w-20 h-20 object-cover rounded-xl border border-white/10" />
                  <button onClick={() => removeImage(i)} className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <X size={10} className="text-white" />
                  </button>
                </div>
              ))}
              <label className="w-20 h-20 border border-dashed border-white/20 rounded-xl flex items-center justify-center cursor-pointer hover:border-ndfm-gold/40 transition-colors">
                {uploading ? <Loader2 size={16} className="animate-spin text-ndfm-gold" /> : <Upload size={16} className="text-white/30" />}
                <input type="file" className="hidden" accept="image/*" onChange={uploadImage} />
              </label>
            </div>
          </Field>

          {/* Basic info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nombre *">
              <input value={form.name} onChange={e => set("name", e.target.value)} className={inputCls} placeholder="Nombre del producto" />
            </Field>
            <Field label="Categoría *">
              <NativeSelect value={form.category} onChange={e => set("category", e.target.value)} className={inputCls + " bg-ndfm-surface"}>
                {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
              </NativeSelect>
            </Field>
          </div>

          <Field label="Descripción">
            <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={3} className={inputCls + " resize-none"} placeholder="Describe el producto..." />
          </Field>

          {/* Pricing */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Field label="Precio (USD) *">
              <input type="number" step="0.01" value={form.price} onChange={e => set("price", parseFloat(e.target.value) || 0)} className={inputCls} />
            </Field>
            <Field label="Precio tachado">
              <input type="number" step="0.01" value={form.compare_price} onChange={e => set("compare_price", parseFloat(e.target.value) || 0)} className={inputCls} />
            </Field>
            <Field label="Orden">
              <input type="number" value={form.sort_order} onChange={e => set("sort_order", parseInt(e.target.value) || 0)} className={inputCls} />
            </Field>
          </div>

          {/* Payment links */}
          <div className="bg-purple-500/5 border border-purple-500/15 rounded-2xl p-4 space-y-3">
            <p className="font-sans text-[11px] font-bold text-purple-300/70 uppercase tracking-wider">Links de Pago</p>
            <Field label="Link Tithe.ly">
              <input value={form.tithely_url} onChange={e => set("tithely_url", e.target.value)} className={inputCls} placeholder="https://tithe.ly/..." />
            </Field>
            <Field label="Link Mercantile">
              <input value={form.mercantile_url} onChange={e => set("mercantile_url", e.target.value)} className={inputCls} placeholder="https://mercantile..." />
            </Field>
          </div>

          {/* Sizes */}
          <Field label="Tallas">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.sizes.map(s => (
                <span key={s} className="flex items-center gap-1 bg-white/10 text-white/70 font-sans text-[11px] px-2.5 py-1 rounded-lg">
                  {s} <button onClick={() => set("sizes", form.sizes.filter(x => x !== s))}><X size={10} /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={sizeInput} onChange={e => setSizeInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSize())} className={inputCls} placeholder="Ej: S, M, L, XL" />
              <button onClick={addSize} className="shrink-0 bg-white/10 text-white/50 px-3 rounded-xl hover:bg-white/15"><Plus size={14} /></button>
            </div>
          </Field>

          {/* Colors */}
          <Field label="Colores">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.colors.map(c => (
                <span key={c} className="flex items-center gap-1 bg-white/10 text-white/70 font-sans text-[11px] px-2.5 py-1 rounded-lg">
                  {c} <button onClick={() => set("colors", form.colors.filter(x => x !== c))}><X size={10} /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={colorInput} onChange={e => setColorInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addColor())} className={inputCls} placeholder="Ej: Negro, Blanco" />
              <button onClick={addColor} className="shrink-0 bg-white/10 text-white/50 px-3 rounded-xl hover:bg-white/15"><Plus size={14} /></button>
            </div>
          </Field>

          {/* Tags */}
          <Field label="Etiquetas">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.tags.map(t => (
                <span key={t} className="flex items-center gap-1 bg-ndfm-gold/10 text-ndfm-gold/70 font-sans text-[11px] px-2.5 py-1 rounded-lg">
                  {t} <button onClick={() => set("tags", form.tags.filter(x => x !== t))}><X size={10} /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag())} className={inputCls} placeholder="Ej: fe, worship" />
              <button onClick={addTag} className="shrink-0 bg-white/10 text-white/50 px-3 rounded-xl hover:bg-white/15"><Plus size={14} /></button>
            </div>
          </Field>

          {/* Spiritual fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Versículo relacionado">
              <input value={form.scripture_ref} onChange={e => set("scripture_ref", e.target.value)} className={inputCls} placeholder="Ej: Fil 4:13" />
            </Field>
            <Field label="Colección">
              <input value={form.collection} onChange={e => set("collection", e.target.value)} className={inputCls} placeholder="Ej: New Believer Kit" />
            </Field>
          </div>

          <Field label="Historia / Testimonio">
            <textarea value={form.story} onChange={e => set("story", e.target.value)} rows={2} className={inputCls + " resize-none"} placeholder="La historia detrás de este producto..." />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Impacto de la compra">
              <input value={form.impact_description} onChange={e => set("impact_description", e.target.value)} className={inputCls} placeholder="Ej: Financia 5 comidas" />
            </Field>
            <Field label="Ministerio que recibe fondos">
              <input value={form.ministry_fund} onChange={e => set("ministry_fund", e.target.value)} className={inputCls} placeholder="Ej: Misiones" />
            </Field>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-4">
            {[
              { key: "in_stock", label: "En stock" },
              { key: "featured", label: "Destacado" },
              { key: "limited_edition", label: "Edición limitada" },
            ].map(t => (
              <label key={t.key} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form[t.key]} onChange={e => set(t.key, e.target.checked)} className="w-4 h-4 rounded border-white/20 accent-ndfm-gold" />
                <span className="font-sans text-[12px] text-white/60">{t.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={saving || !form.name || !form.price}
          className="w-full mt-6 bg-ndfm-gold text-ndfm-dark font-sans font-bold text-[14px] py-3.5 rounded-xl hover:bg-ndfm-gold-light transition-all flex items-center justify-center gap-2 shadow-gold disabled:opacity-50"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {isEditing ? "Guardar Cambios" : "Crear Producto"}
        </button>
      </div>
    </div>
  );
}
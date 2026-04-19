import { useState } from "react";
import { motion } from "framer-motion";
import { Camera, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

export default function ProfileBanner() {
  const { user, checkAppState } = useAuth();
  const bannerUrl = user?.banner_url || "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?w=1600&q=80";
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.auth.updateMe({ banner_url: file_url });
    await checkAppState();
    setUploading(false);
  };

  return (
    <div className="relative h-[180px] lg:h-[240px] rounded-b-[2rem] overflow-hidden">
      <img src={bannerUrl} alt="" className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-ndfm-dark via-ndfm-dark/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-ndfm-gold/5 to-purple-500/5" />
      {/* Top gold line */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-ndfm-gold via-amber-400 to-ndfm-gold" />
      {/* Edit banner */}
      <label className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-black/50 backdrop-blur-md border border-white/20 px-3 py-1.5 rounded-full cursor-pointer hover:bg-black/70 transition-colors">
        {uploading ? (
          <div className="w-4 h-4 border-2 border-ndfm-gold border-t-transparent rounded-full animate-spin" />
        ) : (
          <><Camera size={12} className="text-white/70" /><span className="font-sans text-[10px] font-bold text-white/70">Editar Banner</span></>
        )}
        <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
      </label>
    </div>
  );
}
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Heart, UserPlus, UserCheck, Share2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import useOptimistic from '@/hooks/useOptimistic';
import { toast } from 'sonner';

const INITIAL_LIKES = { count: 0, liked: false };

export default function ProfileSocialBar({ profileUser }) {
  const { user } = useAuth();
  const [following, setFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const { value: likeState, setValue: setLikeState, trigger: toggleLike, isPending: liking } = useOptimistic(INITIAL_LIKES);
  const { count: likesCount, liked } = likeState;
  const [likeAnim, setLikeAnim] = useState(false);

  const email = profileUser?.email;
  const myEmail = user?.email;

  useEffect(() => {
    if (!email) return;
    base44.entities.UserFollow.filter({ following_email: email }, "-created_date", 1000).then(r => setFollowersCount(r.length)).catch(() => {});
    base44.entities.UserFollow.filter({ follower_email: email }, "-created_date", 1000).then(r => setFollowingCount(r.length)).catch(() => {});
    Promise.all([
      base44.entities.ProfileLike.count({ profile_email: email }),
      myEmail ? base44.entities.ProfileLike.filter({ profile_email: email, liker_email: myEmail }, '-created_date', 1) : []
    ]).then(([count, mine]) => setLikeState({ count, liked: mine.length > 0 })).catch(() => {});
    if (myEmail && myEmail !== email) {
      base44.entities.UserFollow.filter({ follower_email: myEmail, following_email: email }, "-created_date", 1).then(r => setFollowing(r.length > 0)).catch(() => {});
    }
  }, [email, myEmail]);

  const handleFollow = async () => {
    if (!myEmail || myEmail === email) return;
    if (following) {
      const existing = await base44.entities.UserFollow.filter({ follower_email: myEmail, following_email: email }, "-created_date", 1);
      if (existing.length > 0) await base44.entities.UserFollow.delete(existing[0].id);
      setFollowing(false);
      setFollowersCount(c => Math.max(0, c - 1));
    } else {
      await base44.entities.UserFollow.create({ follower_email: myEmail, following_email: email });
      setFollowing(true);
      setFollowersCount(c => c + 1);
    }
  };

  const handleLike = async () => {
    if (!myEmail || myEmail === email || liking) return;
    const wasLiked = liked;
    if (!wasLiked) { setLikeAnim(true); setTimeout(() => setLikeAnim(false), 800); }
    const result = await toggleLike(state => ({ liked: !wasLiked, count: Math.max(0, state.count + (wasLiked ? -1 : 1)) }), async () => {
      if (wasLiked) {
        const existing = await base44.entities.ProfileLike.filter({ liker_email: myEmail, profile_email: email }, '-created_date', 1);
        if (existing.length > 0) await base44.entities.ProfileLike.delete(existing[0].id);
      } else {
        await base44.entities.ProfileLike.create({ liker_email: myEmail, profile_email: email });
      }
    });
    if (result.error) toast.error('No se pudo guardar el me gusta. Inténtalo nuevamente.');
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: `Perfil de ${profileUser?.full_name}`, url });
    } else {
      navigator.clipboard.writeText(url);
      alert("¡Enlace copiado!");
    }
  };

  const isSelf = myEmail === email;

  return (
    <div className="space-y-4">
      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Seguidores", value: followersCount },
          { label: "Siguiendo", value: followingCount },
          { label: "Likes", value: likesCount },
        ].map(s => (
          <div key={s.label} className="bg-white/[0.04] border border-white/[0.06] rounded-xl py-3 text-center">
            <p className="font-serif font-black text-white text-[20px] leading-none">{s.value}</p>
            <p className="font-sans text-[8px] text-white/35 uppercase mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Action buttons */}
      {!isSelf && myEmail && (
        <div className="flex gap-2">
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={handleFollow}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-sans text-[12px] font-bold transition-all ${
              following
                ? "bg-white/10 border border-white/15 text-white"
                : "bg-gradient-to-r from-rose-500 to-ndfm-gold text-white shadow-[0_4px_20px_rgba(209,171,92,0.3)]"
            }`}
          >
            {following ? <UserCheck size={14} /> : <UserPlus size={14} />}
            {following ? "Siguiendo" : "Seguir"}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={handleLike}
            disabled={liking}
            aria-busy={liking}
            aria-pressed={liked}
            className="relative px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] hover:bg-rose-500/15 hover:border-rose-500/30 transition-all"
          >
            <Heart size={16} className={`transition-colors ${liked ? "text-rose-400 fill-rose-400" : "text-white/50"}`} />
            <AnimatePresence>
              {likeAnim && (
                <motion.div
                  initial={{ scale: 0.5, opacity: 1, y: 0 }}
                  animate={{ scale: 1.5, opacity: 0, y: -20 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <Heart size={20} className="text-rose-400 fill-rose-400" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button whileTap={{ scale: 0.9 }} onClick={handleShare} className="px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] hover:bg-white/10 transition-all">
            <Share2 size={16} className="text-white/50" />
          </motion.button>
        </div>
      )}

      {isSelf && (
        <motion.button whileTap={{ scale: 0.95 }} onClick={handleShare} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] font-sans text-[12px] font-bold text-white/60 hover:bg-white/10 transition-all">
          <Share2 size={14} /> Compartir Mi Perfil
        </motion.button>
      )}
    </div>
  );
}
import { BRAND_ASSETS } from '@/lib/brandAssets';
export default function UcdhWatermark({ className = "" }) {
  return <img src={BRAND_ASSETS.awaken} alt="" aria-hidden="true" className={`pointer-events-none select-none object-contain opacity-30 ${className}`} loading="lazy" draggable={false} />;
}
export default function UcdhWatermark({ className = "" }) {
  return (
    <img
      src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/5a7af0af6_RedUCDHLogo19.jpg"
      alt="UCDH"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity: 0.12, mixBlendMode: 'luminosity' }}
      loading="lazy"
      draggable={false}
    />
  );
}
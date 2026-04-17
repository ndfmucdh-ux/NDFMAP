export default function UcdhWatermark({ className = "" }) {
  return (
    <img
      src="https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg"
      alt="UCDH"
      className={`pointer-events-none select-none rounded-full ${className}`}
      style={{ opacity: 0.18, width: 20, height: 20 }}
      loading="lazy"
      draggable={false}
    />
  );
}
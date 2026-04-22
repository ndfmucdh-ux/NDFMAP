import { useEffect, useRef } from "react";

/**
 * Language-safe QR code component.
 * Uses canvas-based rendering that is immune to Google Translate DOM mutations.
 * The `notranslate` class prevents Google Translate from touching the container.
 */
export default function SafeQRCode({ value, size = 200 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!value || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const moduleCount = 29; // QR v3 ~29 modules
    const cellSize = Math.floor(size / (moduleCount + 8)); // add quiet zone
    const offset = Math.floor((size - cellSize * moduleCount) / 2);
    canvas.width = size;
    canvas.height = size;

    // Simple QR encoding via external API rendered as image
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.fillStyle = "#171411";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      // Overlay NDFM logo in center
      const logo = new Image();
      logo.crossOrigin = "anonymous";
      logo.onload = () => {
        const logoSize = Math.round(size * 0.22);
        const pad = 4;
        const x = (size - logoSize) / 2;
        const y = (size - logoSize) / 2;
        // White circle background for contrast
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, logoSize / 2 + pad, 0, Math.PI * 2);
        ctx.fillStyle = "#171411";
        ctx.fill();
        ctx.strokeStyle = "#D1AB5C";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Draw logo clipped to circle
        ctx.save();
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, logoSize / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(logo, x, y, logoSize, logoSize);
        ctx.restore();
      };
      logo.src = "https://media.base44.com/images/public/69d3233a0a95b78e1102b256/d9585c218_IMG_1325.jpeg";
    };
    img.onerror = () => {
      // Fallback: render text
      ctx.fillStyle = "#171411";
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "#D1AB5C";
      ctx.font = "12px monospace";
      ctx.textAlign = "center";
      ctx.fillText("QR", size / 2, size / 2);
    };
    // Use a reliable, language-independent QR API
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&bgcolor=171411&color=D1AB5C&format=png`;
  }, [value, size]);

  return (
    <div className="notranslate flex items-center justify-center" translate="no">
      <canvas ref={canvasRef} width={size} height={size} className="rounded-xl" style={{ width: size, height: size }} />
    </div>
  );
}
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
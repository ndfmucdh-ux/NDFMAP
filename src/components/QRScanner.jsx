import React, { useEffect, useState } from 'react';

export default function QRScanner({ onScan, onClose }) {
  const [error, setError] = useState('');

  useEffect(() => {
    // Load html5-qrcode dynamically
    const script = document.createElement('script');
    script.src = "https://unpkg.com/html5-qrcode";
    script.async = true;
    
    script.onload = () => {
      if (window.Html5Qrcode) {
        const html5QrCode = new window.Html5Qrcode("qr-reader");
        html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 }
          },
          (decodedText) => {
            html5QrCode.stop().then(() => {
              onScan(decodedText);
            }).catch(err => {
              console.error(err);
            });
          },
          (errorMessage) => {
            // parse errors are normal while scanning
          }
        ).catch(err => {
          setError('No se pudo acceder a la cámara. Por favor, verifica los permisos.');
        });
      }
    };

    document.body.appendChild(script);

    return () => {
      // cleanup
      try {
        if (window.Html5Qrcode) {
           const html5QrCode = new window.Html5Qrcode("qr-reader");
           if (html5QrCode.isScanning) {
             html5QrCode.stop();
           }
        }
      } catch (e) {}
      document.body.removeChild(script);
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-ndfm-surface rounded-3xl overflow-hidden border border-white/10 relative">
        <div className="p-4 text-center border-b border-white/10">
          <h3 className="font-serif font-bold text-white text-[18px]">Escanear QR de Miembro</h3>
          <p className="font-sans text-white/50 text-[12px]">Apunta la cámara al código QR del perfil del usuario</p>
        </div>
        
        <div id="qr-reader" className="notranslate w-full bg-black min-h-[300px] flex items-center justify-center" translate="no">
          {!error && <div className="text-white/40 text-sm animate-pulse">Cargando cámara...</div>}
        </div>
        
        {error && (
          <div className="p-4 text-red-400 text-center text-sm bg-red-900/20">
            {error}
          </div>
        )}
        
        <div className="p-4 flex justify-center bg-ndfm-surface">
          <button 
            onClick={onClose}
            className="font-sans font-bold text-[14px] text-white/70 hover:text-white px-6 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-all"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
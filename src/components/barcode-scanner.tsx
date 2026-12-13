"use client";

import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { Camera, CameraOff } from "lucide-react";

export function BarcodeScanner({ onDetected }: { onDetected: (value: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!active || !videoRef.current) return;
    let stopped = false;
    let controls: { stop: () => void } | undefined;
    const reader = new BrowserMultiFormatReader();
    setError("");
    reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
      if (result && !stopped) {
        const value = result.getText().trim();
        if (value) {
          onDetected(value);
          stopped = true;
          controls?.stop();
          setActive(false);
        }
      }
    }).then((started) => {
      controls = started;
      if (stopped) started.stop();
    }).catch((cause: unknown) => {
      setError(cause instanceof Error ? cause.message : "Não foi possível acessar a câmera.");
      setActive(false);
    });
    return () => {
      stopped = true;
      controls?.stop();
    };
  }, [active, onDetected]);

  return <div className="scanner-panel">
    <button type="button" className="secondary-button" onClick={() => { setError(""); setActive(value => !value); }}>
      {active ? <CameraOff size={16} /> : <Camera size={16} />}
      {active ? "Parar câmera" : "Ler código pela câmera"}
    </button>
    {active && <video ref={videoRef} className="barcode-video" muted playsInline />}
    {error && <p className="form-message" role="alert">{error} Confira a permissão da câmera e use o site em HTTPS.</p>}
  </div>;
}

"use client";

import { useState, useEffect, useCallback } from "react";
import { CheckCircle2, RefreshCw, Smartphone, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QRUploadProps {
  onPhotosReceived: (urls: string[]) => void;
  onSkip: () => void;
}

export function QRUpload({ onPhotosReceived, onSkip }: QRUploadProps) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [uploadUrl, setUploadUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "waiting" | "done" | "error">("loading");
  const [photoCount, setPhotoCount] = useState(0);
  const [QRCode, setQRCode] = useState<React.ComponentType<{ value: string; size: number; level: string; fgColor: string }> | null>(null);

  // Lazy-load qrcode.react
  useEffect(() => {
    import("qrcode.react").then((mod) => {
      setQRCode(() => mod.QRCodeSVG as typeof QRCode);
    }).catch(() => setStatus("error"));
  }, []);

  const createSession = useCallback(async () => {
    setStatus("loading");
    try {
      const res = await fetch("/api/photo-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      setSessionId(data.session_id);
      setUploadUrl(data.upload_url);
      setStatus("waiting");
    } catch {
      setStatus("error");
    }
  }, []);

  // Create session on mount
  useEffect(() => {
    createSession();
  }, [createSession]);

  // Poll for photo uploads every 2.5 seconds
  useEffect(() => {
    if (status !== "waiting" || !sessionId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/photo-session?session=${sessionId}`);
        const data = await res.json();
        if (data.photos?.length > 0) {
          setPhotoCount(data.photos.length);
        }
        if (data.is_complete) {
          clearInterval(interval);
          setStatus("done");
          onPhotosReceived(data.photos ?? []);
        }
      } catch {
        // Silent – keep polling
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [status, sessionId, onPhotosReceived]);

  if (status === "loading" || !QRCode) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-6 px-4">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">QR-Code wird erstellt...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center gap-3 py-4 px-4 text-center">
        <p className="text-sm text-muted-foreground">QR-Code konnte nicht erstellt werden.</p>
        <Button variant="outline" size="sm" onClick={createSession} className="gap-2">
          <RefreshCw className="w-3.5 h-3.5" />
          Erneut versuchen
        </Button>
        <button onClick={onSkip} className="text-xs text-muted-foreground underline">
          Ohne Foto fortfahren
        </button>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="flex flex-col items-center gap-3 py-4 px-4 text-center">
        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6 text-green-600" />
        </div>
        <p className="text-sm font-semibold text-foreground">
          {photoCount} {photoCount === 1 ? "Foto" : "Fotos"} empfangen!
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 px-2 py-3">
      {/* Instructions */}
      <div className="flex items-center gap-2 text-center">
        <Smartphone className="w-4 h-4 text-primary flex-shrink-0" />
        <p className="text-xs text-muted-foreground leading-tight">
          QR-Code mit Ihrem Handy scannen &amp; Foto aufnehmen
        </p>
      </div>

      {/* QR Code */}
      {uploadUrl && (
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-border">
          <QRCode
            value={uploadUrl}
            size={160}
            level="M"
            fgColor="#1a1a1a"
          />
        </div>
      )}

      {/* Waiting indicator */}
      <div className="flex items-center gap-2">
        <span className="flex gap-0.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>
        <span className="text-xs text-muted-foreground">Warte auf Foto vom Handy...</span>
      </div>

      {/* Or direct upload */}
      <div className="flex items-center gap-3 w-full">
        <div className="flex-1 h-px bg-border" />
        <span className="text-[10px] text-muted-foreground">oder</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      <div className="flex gap-2 w-full">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 gap-1.5 text-xs"
          onClick={() => {
            // Direct file upload from desktop
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.multiple = true;
            input.onchange = async (e) => {
              const files = (e.target as HTMLInputElement).files;
              if (!files || !sessionId) return;
              const formData = new FormData();
              Array.from(files).forEach((f) => formData.append("files", f));
              const res = await fetch(`/api/upload?session=${sessionId}`, {
                method: "POST",
                body: formData,
              });
              if (res.ok) {
                const data = await res.json();
                setStatus("done");
                setPhotoCount(data.count);
                onPhotosReceived(data.urls);
              }
            };
            input.click();
          }}
        >
          <Camera className="w-3.5 h-3.5" />
          Direkt hochladen
        </Button>
        <button
          onClick={onSkip}
          className="text-xs text-muted-foreground underline px-2"
        >
          Überspringen
        </button>
      </div>
    </div>
  );
}

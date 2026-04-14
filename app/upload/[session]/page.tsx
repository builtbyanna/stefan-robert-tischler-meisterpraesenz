"use client";

import { useState, useRef, use } from "react";
import { Camera, CheckCircle2, Upload, X, AlertCircle, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";

interface Props {
  params: Promise<{ session: string }>;
}

export default function MobileUploadPage({ params }: Props) {
  const { session } = use(params);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const arr = Array.from(incoming);
    if (files.length + arr.length > 5) {
      setError("Maximal 5 Fotos erlaubt.");
      return;
    }
    setError(null);
    const newFiles = [...files, ...arr].slice(0, 5);
    setFiles(newFiles);
    const newPreviews = newFiles.map((f) => URL.createObjectURL(f));
    setPreviews(newPreviews);
  };

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setFiles(newFiles);
    setPreviews(newPreviews);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));

      const res = await fetch(`/api/upload?session=${session}`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Upload fehlgeschlagen");
      }

      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setUploading(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-dvh bg-background flex flex-col items-center justify-center px-6 text-center">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold font-heading text-foreground mb-3">
          {files.length === 1 ? "Foto" : `${files.length} Fotos`} übermittelt!
        </h1>
        <p className="text-muted-foreground leading-relaxed max-w-xs">
          Vielen Dank. Die Fotos wurden erfolgreich an{" "}
          <span className="font-semibold text-foreground">{siteConfig.companyName}</span> übermittelt.
          Sie können dieses Fenster nun schließen.
        </p>
        <div className="flex flex-wrap gap-2 mt-6 justify-center">
          {previews.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Foto ${i + 1}`}
              className="w-20 h-20 object-cover rounded-xl border border-border"
            />
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-6">
          Sie können zum Desktop-Chat zurückkehren — die Fotos erscheinen dort automatisch.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      {/* Header */}
      <header className="bg-primary px-5 py-5 text-primary-foreground">
        <p className="text-xs uppercase tracking-widest opacity-70 mb-1">{siteConfig.companyName}</p>
        <h1 className="text-xl font-bold font-heading leading-tight">
          Foto des Problems hochladen
        </h1>
        <p className="text-sm opacity-70 mt-1">
          Bis zu 5 Fotos – max. 10 MB pro Bild
        </p>
      </header>

      <div className="flex-1 px-5 py-6 flex flex-col gap-5">
        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 active:scale-95 transition-all"
          >
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Camera className="w-6 h-6 text-primary" />
            </div>
            <span className="text-sm font-semibold text-foreground">Foto aufnehmen</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center gap-3 p-5 rounded-2xl border-2 border-dashed border-border bg-muted/30 hover:bg-muted/60 active:scale-95 transition-all"
          >
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <ImageIcon className="w-6 h-6 text-muted-foreground" />
            </div>
            <span className="text-sm font-semibold text-foreground">Aus Galerie</span>
          </button>
        </div>

        {/* Hidden inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Previews */}
        {previews.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-foreground mb-3">
              {previews.length} {previews.length === 1 ? "Foto" : "Fotos"} ausgewählt
            </p>
            <div className="grid grid-cols-3 gap-2">
              {previews.map((src, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-border">
                  <img
                    src={src}
                    alt={`Vorschau ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => removeFile(i)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center"
                    aria-label="Foto entfernen"
                  >
                    <X className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>
              ))}
              {previews.length < 5 && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-border bg-muted/30 flex flex-col items-center justify-center gap-1 hover:bg-muted/50 transition-colors"
                >
                  <Upload className="w-5 h-5 text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground">Hinzufügen</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Upload Button */}
        <Button
          size="lg"
          onClick={handleUpload}
          disabled={files.length === 0 || uploading}
          className="w-full h-14 text-base font-bold rounded-2xl gap-3"
        >
          {uploading ? (
            <>
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Wird hochgeladen...
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              {files.length === 0
                ? "Fotos auswählen"
                : `${files.length} ${files.length === 1 ? "Foto" : "Fotos"} senden`}
            </>
          )}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Ihre Fotos werden sicher übertragen und nur für die Auftragsbearbeitung verwendet.
        </p>
      </div>
    </div>
  );
}

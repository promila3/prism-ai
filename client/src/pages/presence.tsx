import { useState, useCallback, useRef, useEffect } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Upload,
  ArrowLeft,
  Sparkles,
  Lightbulb,
  X,
  Loader2,
  CheckCircle,
  ArrowRight,
  Camera,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { PresenceAnalysis } from "@shared/schema";

const OCCASIONS = [
  "Hackathon Demo",
  "Investor Pitch",
  "Job Interview",
  "Networking Event",
  "First Date",
  "Conference Talk",
];

const PROJECTIONS = [
  "Authority",
  "Approachability",
  "Creative",
  "Polished",
  "Confident",
  "Authentic",
];

function compressImage(file: File, maxWidth = 800, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas not supported"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Presence() {
  const [image, setImage] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [occasion, setOccasion] = useState("");
  const [selectedProjections, setSelectedProjections] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PresenceAnalysis | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const openCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch {
      toast({ title: "Camera unavailable", description: "Please allow camera access or check that your device has a camera.", variant: "destructive" });
    }
  }, [toast]);

  const capturePhoto = useCallback(async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
    setImage(dataUrl);
    setImagePreview(dataUrl);
    closeCamera();
  }, []);

  const closeCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }, []);

  const processFile = useCallback(async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max file size is 10MB", variant: "destructive" });
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please upload an image", variant: "destructive" });
      return;
    }
    try {
      const compressed = await compressImage(file, 800, 0.7);
      setImage(compressed);
      setImagePreview(compressed);
    } catch {
      toast({ title: "Error", description: "Could not process image", variant: "destructive" });
    }
  }, [toast]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const clearImage = () => {
    setImage(null);
    setImagePreview(null);
    setResult(null);
  };

  const toggleProjection = (proj: string) => {
    setSelectedProjections((prev) =>
      prev.includes(proj) ? prev.filter((p) => p !== proj) : [...prev, proj]
    );
  };

  const buildContext = () => {
    let ctx = occasion.trim();
    if (selectedProjections.length > 0) {
      ctx += ` - projecting ${selectedProjections.join(", ")}`;
    }
    return ctx;
  };

  const analyze = async () => {
    const ctx = buildContext();
    if (!image || !ctx.trim()) {
      toast({ title: "Missing input", description: "Please upload an image and provide context", variant: "destructive" });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/analyze-presence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ image, context: ctx }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Analysis failed" }));
        throw new Error(err.message || "Analysis failed");
      }
      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setImage(null);
    setImagePreview(null);
    setOccasion("");
    setSelectedProjections([]);
    setResult(null);
  };

  const score = result ? Math.round(result.overallScore * 10) : 0;

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="flex items-start gap-4 mb-8">
          <Link href="/dashboard">
            <span className="mt-1 flex items-center justify-center cursor-pointer text-muted-foreground" data-testid="link-back-dashboard">
              <ArrowLeft className="h-5 w-5" />
            </span>
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-5 w-5 text-rose-500" />
              <h1 className="text-2xl font-bold tracking-tight">Presence AI</h1>
            </div>
            <p className="text-muted-foreground text-sm">
              Context-aware confidence intelligence
            </p>
          </div>
        </div>

        {!result ? (
          <div className="space-y-6">
            <div>
              {!imagePreview ? (
                cameraOpen ? (
                  <div className="space-y-3">
                    <div className="relative rounded-md overflow-hidden border bg-black">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full max-h-72 object-contain"
                        data-testid="video-camera-preview"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={capturePhoto}
                        className="flex-1 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-pink-400 text-white py-2.5 text-sm font-semibold"
                        data-testid="button-capture-photo"
                      >
                        <Camera className="h-4 w-4" />
                        Capture
                      </button>
                      <button
                        onClick={closeCamera}
                        className="flex-1 flex items-center justify-center gap-2 rounded-full border border-border text-muted-foreground py-2.5 text-sm font-medium"
                        data-testid="button-cancel-camera"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div
                      className="relative flex flex-col items-center justify-center rounded-md border border-dashed border-muted-foreground/25 bg-muted/20 p-12 cursor-pointer transition-colors"
                      onDrop={handleDrop}
                      onDragOver={(e) => e.preventDefault()}
                      data-testid="dropzone-presence"
                    >
                      <Upload className="h-10 w-10 text-muted-foreground/40 mb-3" />
                      <p className="text-sm text-muted-foreground mb-1">
                        Drop your photo here or click to upload
                      </p>
                      <p className="text-xs text-muted-foreground/60">
                        JPG, PNG up to 10MB
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={handleFileChange}
                        data-testid="input-file-presence"
                      />
                    </div>
                    <button
                      onClick={openCamera}
                      className="w-full flex items-center justify-center gap-2 rounded-full border border-rose-300 text-rose-500 py-2.5 text-sm font-medium transition-colors"
                      data-testid="button-take-photo"
                    >
                      <Camera className="h-4 w-4" />
                      Take a Photo
                    </button>
                  </div>
                )
              ) : (
                <div className="relative rounded-md overflow-hidden border">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full max-h-64 object-contain bg-muted/30"
                    data-testid="img-preview-presence"
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={clearImage}
                    data-testid="button-clear-image"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium">What's the occasion?</label>
              <Input
                placeholder="Enter occasion..."
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                data-testid="input-occasion"
              />
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setOccasion(occ)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                      occasion === occ
                        ? "bg-rose-500 text-white border-rose-500"
                        : "bg-card text-muted-foreground border-border"
                    }`}
                    data-testid={`tag-occasion-${occ.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium">What do you want to project?</label>
              <div className="flex flex-wrap gap-2">
                {PROJECTIONS.map((proj) => (
                  <button
                    key={proj}
                    type="button"
                    onClick={() => toggleProjection(proj)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                      selectedProjections.includes(proj)
                        ? "bg-rose-500 text-white border-rose-500"
                        : "bg-card text-muted-foreground border-border"
                    }`}
                    data-testid={`tag-projection-${proj.toLowerCase()}`}
                  >
                    {proj}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={analyze}
              disabled={loading || !image || !occasion.trim()}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-pink-400 text-white rounded-full py-3 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
              data-testid="button-analyze-presence"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing your presence...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Presence
                </>
              )}
            </button>

            {loading && (
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-5 rounded" />
                    <Skeleton className="h-5 w-32" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-5/6" />
                  <div className="space-y-2 pt-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="space-y-4" data-testid="presence-results">
            <Card>
              <CardContent className="p-4">
                <img
                  src={imagePreview!}
                  alt="Analyzed photo"
                  className="w-full rounded-md object-contain max-h-80"
                  data-testid="img-result-preview"
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center shrink-0">
                    <div className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 to-amber-400 text-white font-bold text-xl">
                      {score}
                    </div>
                    <span className="text-[10px] font-semibold text-muted-foreground mt-1 uppercase tracking-wider">Match</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-base mb-1" data-testid="text-presence-summary-title">Presence Summary</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-vibe-analysis">
                      {result.vibeAnalysis}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-rose-500/10 shrink-0">
                    <CheckCircle className="h-4 w-4 text-rose-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Why This Works</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-context-alignment">
                      {result.contextAlignment}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-rose-500/10 shrink-0">
                    <ArrowRight className="h-4 w-4 text-rose-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Your Archetype</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-archetype">
                      {result.archetype || (result.coachingTips?.length > 0 ? result.coachingTips[0] : "No archetype identified.")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-rose-500/10 shrink-0">
                    <Lightbulb className="h-4 w-4 text-rose-500" />
                  </div>
                  <h3 className="font-semibold text-sm mt-1">Confidence Coaching</h3>
                </div>
                <ul className="space-y-3 pl-11">
                  {(result.coachingTips || []).map((tip, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-sm text-muted-foreground"
                      data-testid={`text-coaching-tip-${i}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/10 text-xs font-semibold text-rose-500">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed pt-0.5">{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Button
              variant="outline"
              className="w-full rounded-full"
              onClick={resetForm}
              data-testid="button-analyze-another"
            >
              Analyze Another Look
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

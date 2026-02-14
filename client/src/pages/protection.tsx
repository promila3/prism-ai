import { useState, useRef, useCallback, useEffect } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  ArrowLeft,
  AlertTriangle,
  Copy,
  Loader2,
  Briefcase,
  Heart,
  MessageSquare,
  Image,
  Mic,
  Search,
  Upload,
  Video,
  MessageCircle,
  XOctagon,
  RotateCcw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ContextMode, RedFlagAnalysis, BoundaryResponse } from "@shared/schema";

type InputTab = "text" | "screenshot" | "audio-video";

const EXAMPLE_TEXT =
  "Hey, I saw your profile and you seem really special. I know you're busy but we should grab drinks tonight to talk about your startup. I have connections that could really help your career.";

export default function Protection() {
  const [message, setMessage] = useState("");
  const [contextMode, setContextMode] = useState<ContextMode>("work");
  const [inputTab, setInputTab] = useState<InputTab>("text");
  const [analyzing, setAnalyzing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [flagResult, setFlagResult] = useState<RedFlagAnalysis | null>(null);
  const [responses, setResponses] = useState<BoundaryResponse | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [audioSubMode, setAudioSubMode] = useState<"record" | "upload">("record");
  const [audioType, setAudioType] = useState<"audio" | "video">("audio");
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [editingTranscription, setEditingTranscription] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const startRecording = useCallback(async () => {
    try {
      const constraints = audioType === "video"
        ? { audio: true, video: true }
        : { audio: true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: audioType === "video" ? "video/webm" : "audio/webm",
        });
        setRecordedBlob(blob);
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        transcribeBlob(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      setTranscription("");
      setRecordedBlob(null);
      timerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    } catch {
      toast({ title: "Permission denied", description: "Please allow microphone/camera access to record.", variant: "destructive" });
    }
  }, [audioType, toast]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const transcribeBlob = useCallback(async (blob: Blob) => {
    setIsTranscribing(true);
    try {
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);

      const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognitionClass) {
        setTranscription("[Transcription not supported in this browser. Please type the message manually using the Edit button.]");
        setIsTranscribing(false);
        return;
      }

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      let fullText = "";
      recognition.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            fullText += event.results[i][0].transcript + " ";
          }
        }
      };
      recognition.onend = () => {
        const trimmed = fullText.trim();
        setTranscription(trimmed || "[No speech detected. Use Edit to type the message manually.]");
        setIsTranscribing(false);
        if (trimmed) setMessage(trimmed);
      };
      recognition.onerror = () => {
        setTranscription("[Transcription failed. Use Edit to type the message manually.]");
        setIsTranscribing(false);
      };

      recognition.start();
      audio.onended = () => {
        setTimeout(() => recognition.stop(), 1000);
      };
      audio.play();
    } catch {
      setTranscription("[Transcription error. Use Edit to type the message manually.]");
      setIsTranscribing(false);
    }
  }, []);

  const handleAudioFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 25MB", variant: "destructive" });
      return;
    }
    setRecordedBlob(file);
    setTranscription("");
    transcribeBlob(file);
  }, [toast, transcribeBlob]);

  const detectFlags = async () => {
    if (!message.trim()) {
      toast({ title: "Missing input", description: "Please paste a message to analyze", variant: "destructive" });
      return;
    }
    setAnalyzing(true);
    setFlagResult(null);
    setResponses(null);
    try {
      const res = await fetch("/api/detect-flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ message: message.trim(), contextMode }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Detection failed" }));
        throw new Error(err.message || "Detection failed");
      }
      const data = await res.json();
      setFlagResult(data);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setAnalyzing(false);
    }
  };

  const generateResponses = async () => {
    if (!flagResult) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          originalMessage: message.trim(),
          flagAnalysis: flagResult,
          contextMode,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Generation failed" }));
        throw new Error(err.message || "Generation failed");
      }
      const data = await res.json();
      setResponses(data);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "Response copied to clipboard" });
  };

  const resetForm = () => {
    setMessage("");
    setFlagResult(null);
    setResponses(null);
    setScreenshotPreview(null);
  };

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setScreenshotPreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const placeholderText = contextMode === "work"
    ? "Paste a work message here to analyze..."
    : "Paste a dating message here to analyze...";

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8">
          <Link href="/dashboard">
            <span className="inline-flex items-center gap-1 text-sm text-muted-foreground cursor-pointer mb-4" data-testid="link-back-dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back
            </span>
          </Link>
          <div className="flex items-center gap-3 mt-2">
            <div className="rounded-full bg-rose-500/10 p-2.5">
              <Shield className="h-6 w-6 text-rose-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Protection AI</h1>
              <p className="text-muted-foreground text-sm">Communication safety & boundary assistant</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setContextMode("work")}
              className={`flex items-center gap-1.5 rounded-full px-5 py-1.5 text-sm font-medium transition-colors ${
                contextMode === "work"
                  ? "bg-rose-500 text-white"
                  : "border border-border text-muted-foreground"
              }`}
              data-testid="tab-work"
            >
              <Briefcase className="h-3.5 w-3.5" />
              Work
            </button>
            <button
              onClick={() => setContextMode("dating")}
              className={`flex items-center gap-1.5 rounded-full px-5 py-1.5 text-sm font-medium transition-colors ${
                contextMode === "dating"
                  ? "bg-rose-500 text-white"
                  : "border border-border text-muted-foreground"
              }`}
              data-testid="tab-dating"
            >
              <Heart className="h-3.5 w-3.5" />
              Dating
            </button>
          </div>

          <div className="rounded-full bg-muted p-1 flex">
            {([
              { key: "text" as InputTab, label: "Text", icon: MessageSquare },
              { key: "screenshot" as InputTab, label: "Screenshot", icon: Image },
              { key: "audio-video" as InputTab, label: "Audio / Video", icon: Mic },
            ]).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setInputTab(key)}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-medium transition-all ${
                  inputTab === key
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
                data-testid={`tab-input-${key}`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {inputTab === "text" && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <label className="block text-sm font-bold">Paste the message you received</label>
                <Textarea
                  placeholder={placeholderText}
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, 1000))}
                  className="min-h-[120px] resize-none text-sm"
                  maxLength={1000}
                  data-testid="textarea-message"
                />
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">{message.length}/1000</span>
                  <button
                    onClick={() => setMessage(EXAMPLE_TEXT)}
                    className="text-xs font-medium text-rose-500"
                    data-testid="button-try-example"
                  >
                    Try example
                  </button>
                </div>
              </CardContent>
            </Card>
          )}

          {inputTab === "screenshot" && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleScreenshotUpload}
                  data-testid="input-screenshot-upload"
                />
                {screenshotPreview ? (
                  <div className="space-y-3">
                    <img
                      src={screenshotPreview}
                      alt="Screenshot preview"
                      className="rounded-md max-h-64 w-full object-contain bg-muted"
                      data-testid="img-screenshot-preview"
                    />
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setScreenshotPreview(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      data-testid="button-remove-screenshot"
                    >
                      Remove & Upload New
                    </Button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-border rounded-md py-12 flex flex-col items-center gap-2 text-muted-foreground"
                    data-testid="button-screenshot-dropzone"
                  >
                    <Upload className="h-8 w-8" />
                    <span className="text-sm font-medium">Drop screenshot here or click to upload</span>
                    <span className="text-xs">PNG, JPG up to 5MB</span>
                  </button>
                )}
                <p className="text-xs text-center text-muted-foreground">Screenshot analysis coming soon</p>
              </CardContent>
            </Card>
          )}

          {inputTab === "audio-video" && (
            <Card>
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => { setAudioSubMode("record"); }}
                    className={`flex-1 rounded-full py-2 text-sm font-medium text-center transition-colors ${
                      audioSubMode === "record"
                        ? "bg-gradient-to-r from-rose-500 to-pink-400 text-white"
                        : "border border-border text-muted-foreground"
                    }`}
                    data-testid="button-record-new"
                  >
                    Record New
                  </button>
                  <button
                    onClick={() => { setAudioSubMode("upload"); }}
                    className={`flex-1 rounded-full py-2 text-sm font-medium text-center transition-colors ${
                      audioSubMode === "upload"
                        ? "bg-gradient-to-r from-rose-500 to-pink-400 text-white"
                        : "border border-border text-muted-foreground"
                    }`}
                    data-testid="button-upload-file"
                  >
                    Upload File
                  </button>
                </div>

                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => setAudioType("audio")}
                    className={`rounded-full px-4 py-1 text-sm font-medium transition-colors ${
                      audioType === "audio"
                        ? "bg-rose-500 text-white"
                        : "text-muted-foreground"
                    }`}
                    data-testid="button-audio-toggle"
                  >
                    Audio
                  </button>
                  <button
                    onClick={() => setAudioType("video")}
                    className={`rounded-full px-4 py-1 text-sm font-medium transition-colors ${
                      audioType === "video"
                        ? "bg-rose-500 text-white"
                        : "text-muted-foreground"
                    }`}
                    data-testid="button-video-toggle"
                  >
                    Video
                  </button>
                </div>

                {audioSubMode === "record" && (
                  <div className="flex flex-col items-center gap-3 py-4">
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`h-20 w-20 rounded-full flex items-center justify-center transition-all ${
                        isRecording
                          ? "bg-red-500 animate-pulse"
                          : "bg-gradient-to-br from-rose-500 to-pink-400"
                      }`}
                      data-testid="button-record-toggle"
                    >
                      {audioType === "audio" ? (
                        <Mic className="h-8 w-8 text-white" />
                      ) : (
                        <Video className="h-8 w-8 text-white" />
                      )}
                    </button>
                    {isRecording ? (
                      <>
                        <p className="text-sm font-medium text-red-500">Recording... {formatTime(recordingTime)}</p>
                        <p className="text-xs text-muted-foreground text-center">Tap to stop recording</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-medium">Tap to record {audioType}</p>
                        <p className="text-xs text-muted-foreground text-center">
                          Describe the situation or read the message aloud
                        </p>
                      </>
                    )}
                  </div>
                )}

                {audioSubMode === "upload" && (
                  <div className="flex flex-col items-center gap-3 py-4">
                    <button
                      onClick={() => audioFileInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-border rounded-md py-8 flex flex-col items-center gap-2 text-muted-foreground"
                      data-testid="button-audio-upload-zone"
                    >
                      <Upload className="h-8 w-8" />
                      <span className="text-sm font-medium">Click to upload {audioType} file</span>
                      <span className="text-xs">MP3, WAV, MP4, WebM up to 25MB</span>
                    </button>
                    <input
                      ref={audioFileInputRef}
                      type="file"
                      accept={audioType === "video" ? "video/*" : "audio/*"}
                      className="hidden"
                      onChange={handleAudioFileUpload}
                      data-testid="input-audio-file"
                    />
                    {recordedBlob && (
                      <p className="text-xs text-muted-foreground">
                        File loaded ({(recordedBlob.size / 1024 / 1024).toFixed(1)} MB)
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm font-medium">Transcription</span>
                    <button
                      className="text-xs font-medium text-rose-500"
                      data-testid="button-edit-transcription"
                      onClick={() => setEditingTranscription(!editingTranscription)}
                    >
                      {editingTranscription ? "Done" : "Edit"}
                    </button>
                  </div>
                  <Card>
                    <CardContent className="p-3">
                      {isTranscribing ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
                          <p className="text-sm text-muted-foreground">Transcribing...</p>
                        </div>
                      ) : editingTranscription ? (
                        <Textarea
                          value={transcription}
                          onChange={(e) => {
                            setTranscription(e.target.value);
                            setMessage(e.target.value);
                          }}
                          placeholder="Type or edit the transcription here..."
                          className="min-h-[80px] text-sm border-0 focus-visible:ring-0 p-0"
                          data-testid="textarea-transcription-edit"
                        />
                      ) : transcription ? (
                        <p className="text-sm text-foreground" data-testid="text-transcription">
                          {transcription}
                        </p>
                      ) : (
                        <p className="text-sm text-muted-foreground italic" data-testid="text-transcription-placeholder">
                          Record or upload audio to see the transcription here...
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          )}

          <button
            onClick={detectFlags}
            disabled={analyzing || !message.trim() || (inputTab === "screenshot" && !screenshotPreview)}
            className="w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-pink-400 text-white py-3 text-sm font-semibold disabled:opacity-50 transition-opacity"
            data-testid="button-detect-flags"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Detect Red Flags
              </>
            )}
          </button>

          {analyzing && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          )}

          {flagResult && (
            <div className="space-y-4" data-testid="flag-results">
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center gap-1">
                      {flagResult.status === "RED_FLAG" ? (
                        <>
                          <div className="h-10 w-10 rounded-full bg-red-500 flex items-center justify-center">
                            <span className="text-white font-bold text-lg">!</span>
                          </div>
                          <span className="text-xs font-medium text-red-500">Red Flag</span>
                        </>
                      ) : flagResult.status === "CAUTION" ? (
                        <>
                          <div className="h-10 w-10 flex items-center justify-center">
                            <AlertTriangle className="h-8 w-8 text-amber-500 fill-amber-500" />
                          </div>
                          <span className="text-xs font-medium text-amber-500">Caution</span>
                        </>
                      ) : (
                        <>
                          <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center">
                            <span className="text-white font-bold text-sm">OK</span>
                          </div>
                          <span className="text-xs font-medium text-green-500">Safe</span>
                        </>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-base mb-1" data-testid="text-vibe-check-heading">Vibe Check</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-flag-summary">
                        {flagResult.summary}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {flagResult.patterns.length > 0 && (
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-bold text-sm mb-3" data-testid="text-risk-markers-heading">Risk Markers Detected</h3>
                    <div className="flex flex-wrap gap-2">
                      {flagResult.patterns.map((p, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="border-rose-300 text-rose-500 dark:border-rose-500/50 dark:text-rose-400 no-default-hover-elevate no-default-active-elevate"
                          data-testid={`badge-pattern-${i}`}
                        >
                          {p}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {flagResult.flaggedPhrases.length > 0 && (
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-bold text-sm mb-3" data-testid="text-flagged-phrases-heading">Flagged Phrases</h3>
                    <div className="space-y-3">
                      {flagResult.flaggedPhrases.map((fp, i) => (
                        <div key={i} className="flex items-start gap-3" data-testid={`flagged-phrase-${i}`}>
                          <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-destructive">
                              &ldquo;{fp.phrase}&rdquo;
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">{fp.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {(flagResult.status === "CAUTION" || flagResult.status === "RED_FLAG") && !responses && (
                <>
                  <button
                    onClick={generateResponses}
                    disabled={generating}
                    className="w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 text-white dark:text-gray-900 py-3 text-sm font-semibold disabled:opacity-50 transition-opacity"
                    data-testid="button-generate-response"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating Responses...
                      </>
                    ) : (
                      <>
                        <Shield className="h-4 w-4" />
                        Generate Boundary Responses
                      </>
                    )}
                  </button>
                  <Button
                    variant="outline"
                    className="w-full rounded-full"
                    onClick={resetForm}
                    data-testid="button-analyze-another"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Analyze Another Message
                  </Button>
                </>
              )}
            </div>
          )}

          {generating && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          )}

          {responses && (
            <div className="space-y-4" data-testid="response-results">
              <h2 className="text-lg font-bold" data-testid="text-boundary-builder-heading">Boundary Builder</h2>

              {[
                {
                  tier: responses.tier1,
                  icon: MessageCircle,
                  label: "The Pivot",
                  subtitle: "Friendly but redirecting",
                },
                {
                  tier: responses.tier2,
                  icon: Shield,
                  label: "Firm Boundary",
                  subtitle: "Clear, assertive, concise",
                },
                {
                  tier: responses.tier3,
                  icon: XOctagon,
                  label: "Shutdown",
                  subtitle: "Final boundary before disengagement",
                },
              ].map(({ tier, icon: Icon, label, subtitle }, i) => (
                <Card key={i}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-rose-500" />
                        <div>
                          <h3 className="font-bold text-sm">{label}</h3>
                          <p className="text-xs text-muted-foreground">{subtitle}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyText(tier.response)}
                        data-testid={`button-copy-tier-${i + 1}`}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="rounded-md bg-muted/50 p-3">
                      <p className="text-sm leading-relaxed" data-testid={`text-response-tier-${i + 1}`}>
                        {tier.response}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                variant="outline"
                className="w-full rounded-full"
                onClick={resetForm}
                data-testid="button-analyze-another"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Analyze Another Message
              </Button>
            </div>
          )}

          <p className="text-xs text-center text-muted-foreground pt-4 pb-8" data-testid="text-disclaimer">
            Communication pattern detection — not a diagnosis. Does not replace professional advice. We do not store uploaded messages, images, audio, or video.
          </p>
        </div>
      </main>
    </div>
  );
}

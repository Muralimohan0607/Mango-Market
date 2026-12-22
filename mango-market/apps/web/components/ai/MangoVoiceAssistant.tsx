"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  AudioLines,
  Bell,
  Check,
  Copy,
  Globe,
  Loader2,
  Mic,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Sprout,
  Square,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LOCALE_MAP, SUPPORTED_LOCALES, type LocaleCode } from "@/lib/i18n/locales";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type GeminiVoiceName = "Kore" | "Zephyr" | "Puck" | "Charon" | "Fenrir";

const NATURAL_VOICES: { id: GeminiVoiceName; label: string; tone: string }[] = [
  { id: "Kore", label: "Kore", tone: "Warm Female" },
  { id: "Zephyr", label: "Zephyr", tone: "Bright Female" },
  { id: "Puck", label: "Puck", tone: "Friendly Male" },
  { id: "Charon", label: "Charon", tone: "Calm Male" },
  { id: "Fenrir", label: "Fenrir", tone: "Energetic Male" },
];

const VOICE_STORAGE_KEY = "mango-mitr-voice-v1";

type VoiceAssistantAction =
  | {
      type: "create_price_alert";
      variety: string;
      state: string;
      targetPricePerKg: number;
      direction: "below" | "above";
    }
  | {
      type: "open_crop_care";
      tab: "scanner" | "organic" | "calendar" | "liquids" | "calculator";
      label?: string;
    };

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  locale: LocaleCode;
  voice?: GeminiVoiceName;
  engineMode?: string;
  action?: VoiceAssistantAction | null;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface MicIssueState {
  title: string;
  detail: string;
  inIframe: boolean;
}

interface MangoVoiceAssistantProps {
  embedded?: boolean;
  geminiConfigured?: boolean | null;
  onSelectLocale?: (code: LocaleCode) => void;
}

const QUICK_PROMPTS = [
  "Alert me if Alphonso in Maharashtra drops below ₹240/kg.",
  "What is the fungal outbreak risk if humidity is 82% at 28°C?",
  "Compare Alphonso and Kesar rates and best grade for export.",
  "Which organic liquid stops powdery mildew during flowering?",
];

export function MangoVoiceAssistant({
  embedded = false,
  geminiConfigured: geminiConfiguredProp = null,
  onSelectLocale,
}: MangoVoiceAssistantProps) {
  const pathname = usePathname();
  const { locale: appLocale } = useI18n();
  const { marketPrices, listings, user, cart, addPriceAlert, pushToast } = useStore();

  const [open, setOpen] = useState(embedded);
  const [selectedLocale, setSelectedLocale] = useState<LocaleCode>(appLocale);
  const [autoDetectLang, setAutoDetectLang] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState<GeminiVoiceName>("Kore");
  const [handsFree, setHandsFree] = useState(false);

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [langQuery, setLangQuery] = useState("");
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(
    geminiConfiguredProp
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [micIssue, setMicIssue] = useState<MicIssueState | null>(null);

  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);

  // Voice capture state
  const [recordingAudio, setRecordingAudio] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [waveLevels, setWaveLevels] = useState<number[]>([0.2, 0.35, 0.25, 0.4, 0.3, 0.2, 0.3]);
  const [hasMediaRecorder, setHasMediaRecorder] = useState(false);
  const [hasSpeechApi, setHasSpeechApi] = useState(false);
  const [liveMicBlocked, setLiveMicBlocked] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRafRef = useRef<number | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const cancelledRef = useRef(false);
  const handsFreeRef = useRef(handsFree);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const langPopoverRef = useRef<HTMLDivElement | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);
  const startListeningRef = useRef<(() => Promise<void>) | null>(null);

  const langMeta = LOCALE_MAP[selectedLocale] ?? LOCALE_MAP.en;

  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);

  useEffect(() => {
    setSelectedLocale(appLocale);
  }, [appLocale]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VOICE_STORAGE_KEY) as GeminiVoiceName | null;
      if (saved && NATURAL_VOICES.some((v) => v.id === saved)) {
        setSelectedVoice(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (geminiConfiguredProp !== null) {
      setGeminiConfigured(geminiConfiguredProp);
    }
  }, [geminiConfiguredProp]);

  useEffect(() => {
    setHasSpeechApi(Boolean(getSpeechRecognitionCtor()));
    setHasMediaRecorder(
      typeof window !== "undefined" &&
        typeof MediaRecorder !== "undefined" &&
        Boolean(navigator.mediaDevices?.getUserMedia)
    );

    if (typeof navigator === "undefined" || !navigator.permissions?.query) return;
    let active = true;
    let permStatus: PermissionStatus | null = null;
    navigator.permissions
      .query({ name: "microphone" as PermissionName })
      .then((status) => {
        if (!active) return;
        permStatus = status;
        setLiveMicBlocked(status.state === "denied");
        status.onchange = () => {
          if (!active) return;
          setLiveMicBlocked(status.state === "denied");
          if (status.state === "granted") {
            setMicIssue(null);
          }
        };
      })
      .catch(() => {
        // browsers like Safari may not support querying microphone permission
      });

    return () => {
      active = false;
      if (permStatus) permStatus.onchange = null;
    };
  }, []);

  useEffect(() => {
    if (!open || geminiConfigured !== null) return;
    let cancelled = false;
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then((data: { geminiConfigured?: boolean }) => {
        if (!cancelled) setGeminiConfigured(Boolean(data.geminiConfigured));
      })
      .catch(() => {
        if (!cancelled) setGeminiConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, geminiConfigured]);

  useEffect(() => {
    if (!langMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (langPopoverRef.current && !langPopoverRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [langMenuOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, transcribing, recordingAudio, micIssue]);

  const stopMetering = useCallback(() => {
    if (analyserRafRef.current !== null) {
      cancelAnimationFrame(analyserRafRef.current);
      analyserRafRef.current = null;
    }
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => t.stop());
      audioStreamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      try {
        mediaRecorderRef.current?.stop();
      } catch {
        // ignore
      }
      stopMetering();
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopMetering]);

  const filteredLocales = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return SUPPORTED_LOCALES;
    return SUPPORTED_LOCALES.filter(
      (l) =>
        l.englishName.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.script.toLowerCase().includes(q)
    );
  }, [langQuery]);

  const marketSummary = useMemo(
    () =>
      marketPrices
        .slice(0, 10)
        .map((m) => {
          const prev = m.previousModalPerQuintal || m.modalPricePerQuintal;
          const pct = prev ? Math.round(((m.modalPricePerQuintal - prev) / prev) * 1000) / 10 : 0;
          const trend = pct > 0 ? `+${pct}% rising` : pct < 0 ? `${pct}% down` : "flat";
          return `${m.variety} at ${m.market} (${m.state}): ₹${Math.round(
            m.modalPricePerQuintal / 100
          )}/kg (prev ₹${Math.round(prev / 100)}/kg, ${trend})`;
        })
        .join("\n"),
    [marketPrices]
  );

  const activeListingsSummary = useMemo(
    () =>
      listings
        .filter((l) => l.status === "active")
        .slice(0, 8)
        .map(
          (l) =>
            `${l.variety} (${l.grade}, ${l.district}, ${l.state}): ₹${l.pricePerKg}/kg, ${l.availableQuantityKg} kg available`
        )
        .join("\n"),
    [listings]
  );

  const stopPlayback = useCallback(() => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const speakWithBrowserVoice = useCallback(
    (msg: ChatMessage, onFinish?: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        pushToast({ title: "Voice playback is not supported in this browser", variant: "error" });
        onFinish?.();
        return;
      }
      stopPlayback();
      const targetMeta = LOCALE_MAP[msg.locale] ?? LOCALE_MAP.en;
      const targetCode = targetMeta.code.toLowerCase();
      const targetIntl = targetMeta.intlLocale.toLowerCase();
      const targetName = targetMeta.englishName.toLowerCase();

      const voices = window.speechSynthesis.getVoices();
      // Never route non-English Unicode text to an English voice (causes silent playback).
      const exactVoice =
        voices.find((v) => v.lang.toLowerCase() === targetIntl) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(`${targetCode}-`)) ??
        voices.find((v) => v.lang.toLowerCase() === targetCode) ??
        voices.find((v) => v.name.toLowerCase().includes(targetName)) ??
        (targetCode === "en"
          ? voices.find((v) => v.lang.toLowerCase().includes("en-in")) ??
            voices.find((v) => v.lang.toLowerCase().startsWith("en"))
          : undefined);

      if (!exactVoice && targetCode !== "en") {
        setTtsNotice(
          `${targetMeta.englishName} (${targetMeta.nativeName}) voice is not installed in this browser right now. Please wait a minute and tap Listen again.`
        );
        setSpeakingId(null);
        onFinish?.();
        return;
      }

      const utter = new SpeechSynthesisUtterance(msg.content);
      utter.lang = exactVoice?.lang ?? targetMeta.intlLocale;
      utter.rate = 0.94;
      if (exactVoice) utter.voice = exactVoice;
      utter.onend = () => {
        setSpeakingId(null);
        onFinish?.();
      };
      utter.onerror = () => {
        setSpeakingId(null);
        onFinish?.();
      };
      setSpeakingId(msg.id);
      window.speechSynthesis.speak(utter);
    },
    [pushToast, stopPlayback]
  );

  const speakWithGemini = useCallback(
    async (msg: ChatMessage, allowBrowserFallback = true, continueHandsFree = false) => {
      stopPlayback();
      setTtsNotice(null);
      setSpeakingId(msg.id);

      const triggerNextTurn = () => {
        if (continueHandsFree && handsFreeRef.current && startListeningRef.current) {
          window.setTimeout(() => {
            if (handsFreeRef.current) void startListeningRef.current?.();
          }, 350);
        }
      };

      try {
        const res = await fetch("/api/ai/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: msg.content,
            locale: msg.locale,
            voice: msg.voice ?? selectedVoice,
          }),
        });
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          notice?: string;
          error?: string;
          code?: string;
        };

        if (!res.ok || !data.audioBase64) {
          setSpeakingId(null);
          if (allowBrowserFallback && typeof window !== "undefined" && "speechSynthesis" in window) {
            speakWithBrowserVoice(msg, triggerNextTurn);
          } else {
            setTtsNotice(data.error || "Could not play regional voice right now.");
            triggerNextTurn();
          }
          return;
        }

        if (data.notice) {
          setTtsNotice(data.notice);
        }
        const binary = window.atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
          bytes[i] = binary.charCodeAt(i);
        }
        const objectUrl = URL.createObjectURL(
          new Blob([bytes], { type: data.mimeType ?? "audio/mpeg" })
        );
        const audio = new Audio(objectUrl);
        audioPlayerRef.current = audio;
        audio.onended = () => {
          URL.revokeObjectURL(objectUrl);
          setSpeakingId(null);
          audioPlayerRef.current = null;
          triggerNextTurn();
        };
        audio.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          setSpeakingId(null);
          audioPlayerRef.current = null;
          setTtsNotice("Audio playback failed in this browser.");
          triggerNextTurn();
        };
        await audio.play();
      } catch {
        setSpeakingId(null);
        setTtsNotice("Unable to reach Gemini natural voice right now.");
        triggerNextTurn();
      }
    },
    [selectedVoice, speakWithBrowserVoice, stopPlayback]
  );

  const sendMessage = useCallback(
    async (rawText: string, fromVoice = false) => {
      const text = rawText.trim();
      if (!text || sending) return;

      setErrorBanner(null);
      setTtsNotice(null);
      setInput("");

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: text,
        locale: selectedLocale,
      };
      setMessages((prev) => [...prev, userMsg]);
      setSending(true);

      try {
        const historyPayload = messages.slice(-6).map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const res = await fetch("/api/ai/voice-assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            locale: selectedLocale,
            autoDetect: autoDetectLang,
            history: historyPayload,
            context: {
              userRole: user.role,
              marketSummary,
              activeListingsSummary,
            },
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          action?: VoiceAssistantAction | null;
          error?: string;
          code?: string;
          engineMode?: string;
        };

        if (!res.ok || !data.reply) {
          if (data.code === "KEY_MISSING" || data.code === "KEY_INVALID") {
            setGeminiConfigured(false);
          }
          setErrorBanner(data.error || "Unable to get a response from Mango Mitr right now.");
          return;
        }

        setGeminiConfigured(true);

        if (data.action?.type === "create_price_alert") {
          addPriceAlert({
            variety: data.action.variety,
            state: data.action.state,
            targetPricePerKg: data.action.targetPricePerKg,
            direction: data.action.direction,
          });
          pushToast({
            title: `Price alert saved: ${data.action.variety} ${data.action.direction} ₹${data.action.targetPricePerKg}/kg`,
            description: `${data.action.state} added to your Mandi Watchlist.`,
            variant: "success",
          });
        }

        const assistantMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          locale: selectedLocale,
          voice: selectedVoice,
          engineMode: data.engineMode,
          action: data.action ?? null,
        };
        setMessages((prev) => [...prev, assistantMsg]);

        if (autoSpeak || fromVoice) {
          void speakWithGemini(assistantMsg, true, fromVoice && handsFreeRef.current);
        }
      } catch {
        setErrorBanner("Network error reaching the AI voice assistant. Please try again.");
      } finally {
        setSending(false);
      }
    },
    [
      activeListingsSummary,
      addPriceAlert,
      autoDetectLang,
      autoSpeak,
      marketSummary,
      messages,
      pushToast,
      selectedLocale,
      selectedVoice,
      sending,
      speakWithGemini,
      user.role,
    ]
  );

  const transcribeAudioFile = useCallback(
    async (file: File) => {
      setErrorBanner(null);
      setMicIssue(null);
      setTranscribing(true);
      try {
        const fd = new FormData();
        fd.append("audio", file);
        fd.append("locale", selectedLocale);
        fd.append("autoDetect", String(autoDetectLang));

        const res = await fetch("/api/ai/transcribe", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json()) as {
          transcript?: string;
          error?: string;
          code?: string;
        };

        if (!res.ok) {
          if (data.code === "KEY_MISSING" || data.code === "KEY_INVALID") {
            setGeminiConfigured(false);
          }
          setErrorBanner(data.error || "Could not understand the audio clip. Please try again.");
          return;
        }

        setGeminiConfigured(true);
        const transcript = (data.transcript ?? "").trim();
        if (!transcript) {
          setErrorBanner("No clear speech was heard in that audio. Please try again.");
          return;
        }
        await sendMessage(transcript, true);
      } catch {
        setErrorBanner("Could not upload audio for transcription. Please try again.");
      } finally {
        setTranscribing(false);
      }
    },
    [autoDetectLang, selectedLocale, sendMessage]
  );

  const stopRecording = useCallback(
    (cancel = false) => {
      cancelledRef.current = cancel;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      setRecordingAudio(false);
      stopMetering();
    },
    [stopMetering]
  );

  const classifyMicError = useCallback((err: unknown): MicIssueState => {
    const inIframe = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();
    const errName = (err as { name?: string })?.name ?? "";

    if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
      return {
        title: "No microphone detected",
        detail:
          "We could not find an active microphone on this device. You can upload or record an audio clip below, or type in any of the 23 Indian languages.",
        inIframe,
      };
    }
    if (errName === "NotReadableError" || errName === "TrackStartError") {
      return {
        title: "Microphone is busy",
        detail:
          "Another app or tab may be using your microphone right now. Close it and tap Retry Mic, or upload an audio clip below.",
        inIframe,
      };
    }
    if (errName === "SecurityError" || inIframe) {
      return {
        title: "Live mic is blocked in this preview",
        detail:
          "Browser security restricts live microphones inside embedded preview frames. Tap Record / Upload Audio to speak in any of the 23 Indian languages, or copy this link into a browser tab for live mic.",
        inIframe,
      };
    }
    return {
      title: "Microphone permission is turned off",
      detail:
        "Allow microphone access using the lock/site-settings icon in your browser address bar, then tap Retry Mic — or tap Record / Upload Audio below.",
      inIframe,
    };
  }, []);

  const copyPageLink = useCallback(async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedLink(true);
      pushToast({
        title: "Link copied — paste it into a browser tab for live mic",
        variant: "success",
      });
      window.setTimeout(() => setCopiedLink(false), 2500);
    } else {
      pushToast({
        title: "Copy the page URL from your browser bar to open directly",
        variant: "info",
      });
    }
  }, [pushToast]);

  const tryBrowserDictation = useCallback(() => {
    if (dictating) {
      recognitionRef.current?.stop();
      setDictating(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      pushToast({
        title: "Browser dictation unavailable — use Upload / Record Audio",
        variant: "info",
      });
      return;
    }

    stopPlayback();
    setErrorBanner(null);
    setMicIssue(null);

    try {
      const rec = new Ctor();
      rec.lang = langMeta.intlLocale;
      rec.continuous = false;
      rec.interimResults = true;
      let latestFinal = "";

      rec.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const chunk = result[0]?.transcript ?? "";
          if (result.isFinal) {
            latestFinal += chunk;
          } else {
            interim += chunk;
          }
        }
        setInput((latestFinal + interim).trim());
      };

      rec.onerror = (ev) => {
        setDictating(false);
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setMicIssue(classifyMicError({ name: "NotAllowedError" }));
        } else if (ev.error && ev.error !== "no-speech" && ev.error !== "aborted") {
          setErrorBanner(
            `Browser dictation could not recognize ${langMeta.englishName} (${ev.error}). Try Upload / Record Audio instead.`
          );
        }
      };

      rec.onend = () => {
        setDictating(false);
        if (latestFinal.trim()) {
          void sendMessage(latestFinal.trim(), true);
        }
      };

      recognitionRef.current = rec;
      rec.start();
      setDictating(true);
    } catch (err) {
      setDictating(false);
      setMicIssue(classifyMicError(err));
    }
  }, [classifyMicError, dictating, langMeta.englishName, langMeta.intlLocale, pushToast, sendMessage, stopPlayback]);

  const startNaturalListening = useCallback(async () => {
    if (recordingAudio) {
      stopRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMicIssue({
        title: "Live recording not supported in this browser",
        detail: "Use Upload / Record Audio below to speak in all 23 Indian languages, or type your question.",
        inIframe: false,
      });
      return;
    }

    stopPlayback();
    setErrorBanner(null);
    setMicIssue(null);
    setTtsNotice(null);
    cancelledRef.current = false;

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch (constraintErr) {
        const errName = (constraintErr as { name?: string })?.name ?? "";
        if (
          errName === "NotAllowedError" ||
          errName === "PermissionDeniedError" ||
          errName === "SecurityError"
        ) {
          throw constraintErr;
        }
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      setLiveMicBlocked(false);
      audioStreamRef.current = stream;

      const preferredTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg", "audio/mp4"];
      const chosenType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
      const recorder = chosenType
        ? new MediaRecorder(stream, { mimeType: chosenType })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stopMetering();
        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        audioChunksRef.current = [];
        setRecordingAudio(false);
        setRecordSeconds(0);

        if (cancelledRef.current || blob.size < 400) return;

        const ext = mimeType.includes("ogg") ? "ogg" : mimeType.includes("mp4") ? "m4a" : "webm";
        const file = new File([blob], `voice.${ext}`, { type: mimeType });
        await transcribeAudioFile(file);
      };

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        const startedAt = Date.now();
        let heardSpeech = false;
        let lastLoudAt = Date.now();

        const tick = () => {
          if (!audioContextRef.current || recorder.state === "inactive") return;
          analyser.getByteFrequencyData(freqData);
          const bars: number[] = [];
          let sum = 0;
          for (let i = 0; i < 7; i += 1) {
            const raw = freqData[i * 2] ?? 0;
            sum += raw;
            bars.push(Math.max(0.18, Math.min(1, raw / 190)));
          }
          const avg = sum / 7;
          setWaveLevels(bars);

          const now = Date.now();
          if (avg > 22) {
            heardSpeech = true;
            lastLoudAt = now;
          }

          if (heardSpeech && now - lastLoudAt > 1900 && now - startedAt > 1200) {
            stopRecording(false);
            return;
          }
          if (now - startedAt > 25000) {
            stopRecording(false);
            return;
          }
          analyserRafRef.current = requestAnimationFrame(tick);
        };
        analyserRafRef.current = requestAnimationFrame(tick);
      }

      setRecordSeconds(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingAudio(true);
    } catch (err) {
      stopMetering();
      setHandsFree(false);
      const errName = (err as { name?: string })?.name ?? "";
      if (
        errName === "NotAllowedError" ||
        errName === "PermissionDeniedError" ||
        errName === "SecurityError"
      ) {
        setLiveMicBlocked(true);
      }
      setMicIssue(classifyMicError(err));
    }
  }, [
    classifyMicError,
    recordingAudio,
    stopMetering,
    stopPlayback,
    stopRecording,
    transcribeAudioFile,
  ]);

  useEffect(() => {
    startListeningRef.current = startNaturalListening;
  }, [startNaturalListening]);

  const handleSelectLanguage = (code: LocaleCode) => {
    setSelectedLocale(code);
    setLangMenuOpen(false);
    setLangQuery("");
    onSelectLocale?.(code);
  };

  const handleSelectVoice = (voice: GeminiVoiceName) => {
    setSelectedVoice(voice);
    try {
      window.localStorage.setItem(VOICE_STORAGE_KEY, voice);
    } catch {
      // ignore
    }
  };

  if (!embedded && (pathname === "/ai-studio" || pathname === "/mobile")) {
    return null;
  }

  const formatDuration = (secs: number) =>
    `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;

  const panelBody = (
    <div
      className={cn(
        "flex flex-col overflow-hidden bg-white",
        embedded
          ? "rounded-3xl border border-mango-200 shadow-card"
          : "h-[min(80vh,650px)] w-[min(94vw,440px)] rounded-3xl border border-mango-200 shadow-2xl"
      )}
    >
      {/* Hidden OS Audio Recorder / File Picker fallback (works even if iframe blocks mic) */}
      <input
        ref={audioFileInputRef}
        type="file"
        accept="audio/*"
        capture="user"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void transcribeAudioFile(file);
        }}
      />

      {/* Warm Alphonso Mango Header */}
      <div className="relative bg-mango-sunset px-4 py-3.5 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/95 text-mango-700 shadow-sm">
              <AudioLines className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate font-display text-base font-extrabold leading-tight text-white">
                  Mango Mitr Voice
                </h2>
                <span className="shrink-0 text-[11px] font-medium text-mango-200">
                  · 23 Languages
                </span>
              </div>
              <p className="truncate text-[11px] font-medium text-white/80">
                Natural listen &amp; speak · {autoDetectLang ? "Auto-detect" : langMeta.nativeName} ·{" "}
                {geminiConfigured ? `${selectedVoice} Live` : "Ready"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                if (autoSpeak) stopPlayback();
                setAutoSpeak((v) => !v);
              }}
              aria-label={autoSpeak ? "Mute natural voice replies" : "Enable natural voice replies"}
              title={autoSpeak ? "Voice reply ON" : "Voice reply OFF"}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 text-orchard-950 transition hover:bg-white"
            >
              {autoSpeak ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            {!embedded && (
              <button
                type="button"
                onClick={() => {
                  stopRecording(true);
                  stopPlayback();
                  setHandsFree(false);
                  setOpen(false);
                }}
                aria-label="Close voice assistant"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 text-orchard-950 transition hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Language + Voice + Auto-Detect Controls */}
        <div className="relative mt-3 flex flex-wrap items-center gap-2" ref={langPopoverRef}>
          <button
            type="button"
            onClick={() => setLangMenuOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-2.5 py-1.5 text-[11px] font-bold text-orchard-950 shadow-sm transition hover:bg-white"
          >
            <Globe className="h-3.5 w-3.5 text-mango-700" />
            <span>{langMeta.nativeName}</span>
            <span className="font-medium text-orchard-900/55">({langMeta.englishName})</span>
          </button>

          <select
            aria-label="Choose natural Indian voice"
            value={selectedVoice}
            onChange={(e) => handleSelectVoice(e.target.value as GeminiVoiceName)}
            className="rounded-xl bg-white/95 px-2.5 py-1.5 text-[11px] font-bold text-orchard-950 shadow-sm outline-none transition hover:bg-white"
          >
            {NATURAL_VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} · {v.tone}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setAutoDetectLang((v) => !v)}
            className={cn(
              "rounded-xl px-2.5 py-1.5 text-[10px] font-bold transition",
              autoDetectLang
                ? "bg-mango-400 text-orchard-950"
                : "bg-white/20 text-white hover:bg-white/30"
            )}
            title="Automatically detect which of the 23 Indian languages you speak"
          >
            {autoDetectLang ? "Auto-Detect ON" : "Auto-Detect OFF"}
          </button>

          {langMenuOpen && (
            <div className="absolute left-0 top-10 z-50 w-72 max-w-[85vw] overflow-hidden rounded-2xl border border-mango-200 bg-white text-orchard-950 shadow-xl">
              <div className="flex items-center gap-2 border-b border-mango-100 px-3 py-2">
                <Search className="h-3.5 w-3.5 text-mango-600" />
                <input
                  value={langQuery}
                  onChange={(e) => setLangQuery(e.target.value)}
                  placeholder="Search 23 Indian languages…"
                  className="w-full text-xs text-orchard-950 outline-none placeholder:text-orchard-900/45"
                  autoFocus
                />
              </div>
              <div className="max-h-60 overflow-y-auto p-1.5">
                {filteredLocales.map((loc) => {
                  const active = loc.code === selectedLocale;
                  return (
                    <button
                      key={loc.code}
                      type="button"
                      onClick={() => handleSelectLanguage(loc.code)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition",
                        active
                          ? "bg-mango-100 font-bold text-orchard-950"
                          : "text-orchard-900 hover:bg-mango-50"
                      )}
                    >
                      <span dir={loc.dir}>{loc.nativeName}</span>
                      <span className="text-[11px] font-medium text-orchard-900/55">
                        {loc.englishName}
                      </span>
                    </button>
                  );
                })}
                {filteredLocales.length === 0 && (
                  <p className="px-3 py-4 text-center text-xs text-orchard-900/50">
                    No matching language found
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div
        ref={scrollRef}
        className={cn(
          "flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-mango-50/50 to-white p-4",
          embedded ? "min-h-[240px] max-h-[380px]" : "min-h-[190px]"
        )}
      >
        {messages.length === 0 && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-mango-200/80 bg-white p-3.5 text-xs text-orchard-900/80 shadow-soft">
              <p className="flex items-center gap-1.5 font-bold text-orchard-950">
                <Sparkles className="h-3.5 w-3.5 text-mango-600" />
                Just tap the mic and speak naturally
              </p>
              <p className="mt-1 leading-relaxed">
                Speak or upload voice in Hindi, Kannada, Telugu, Tamil, Malayalam, Marathi, Bengali,
                Gujarati, Punjabi, Odia, Assamese, Urdu, Konkani, Manipuri, Nepali, Sanskrit,
                Sindhi, Kashmiri, Maithili, Dogri, Bodo, Santali, or Indian English.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q, false)}
                  className="rounded-xl border border-mango-200 bg-mango-50/60 px-3 py-2 text-left text-[11px] font-semibold text-orchard-900 transition hover:border-mango-400 hover:bg-mango-100/70"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => {
          const msgMeta = LOCALE_MAP[msg.locale] ?? LOCALE_MAP.en;
          const isSpeaking = speakingId === msg.id;
          return (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col",
                msg.role === "user" ? "items-end" : "items-start"
              )}
            >
              <div
                dir={msgMeta.dir}
                className={cn(
                  "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-soft",
                  msg.role === "user"
                    ? "bg-orchard-700 text-white"
                    : "border border-mango-200 bg-white text-orchard-950"
                )}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
              {msg.role === "assistant" && msg.action && (
                <div className="mt-1.5 px-1">
                  {msg.action.type === "create_price_alert" ? (
                    <Link
                      href="/market-prices"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-orchard-200 bg-orchard-50 px-2.5 py-1 text-[11px] font-bold text-orchard-900 transition hover:bg-orchard-100"
                    >
                      <Bell className="h-3 w-3 text-mango-700" />
                      Alert saved: {msg.action.variety} ({msg.action.state}) {msg.action.direction} ₹
                      {msg.action.targetPricePerKg}/kg
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ) : (
                    <Link
                      href={`/crop-care#${msg.action.tab}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-mango-300 bg-mango-50 px-2.5 py-1 text-[11px] font-bold text-orchard-950 transition hover:bg-mango-100"
                    >
                      <Sprout className="h-3 w-3 text-orchard-700" />
                      {msg.action.label ||
                        `Open Crop Care (${msg.action.tab.charAt(0).toUpperCase()}${msg.action.tab.slice(1)})`}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              )}
              {msg.role === "assistant" && (
                <div className="mt-1 flex flex-wrap items-center gap-2 px-1 text-[10px] text-orchard-900/55">
                  <button
                    type="button"
                    onClick={() =>
                      isSpeaking ? stopPlayback() : void speakWithGemini(msg, true, false)
                    }
                    className="inline-flex items-center gap-1 font-semibold text-mango-700 hover:underline"
                  >
                    {isSpeaking ? (
                      <>
                        <Square className="h-2.5 w-2.5 fill-current" /> Stop voice
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3 w-3" /> Listen ({msg.voice ?? selectedVoice})
                      </>
                    )}
                  </button>
                  {msg.engineMode && <span>· {msg.engineMode}</span>}
                </div>
              )}
            </div>
          );
        })}

        {/* Active Live Listening Waveform Card */}
        {recordingAudio && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-mango-400 bg-mango-50 px-4 py-3 shadow-soft">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-7 items-center gap-1">
                {waveLevels.map((lvl, idx) => (
                  <span
                    key={idx}
                    className="w-1 rounded-full bg-mango-600 transition-all duration-100"
                    style={{ height: `${Math.round(lvl * 26)}px` }}
                  />
                ))}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-orchard-950">
                  Listening naturally ({formatDuration(recordSeconds)})…
                </p>
                <p className="truncate text-[10px] text-orchard-900/65">
                  Pause when done — auto-sends in all 23 Indian languages
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => stopRecording(true)}
              className="rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-orchard-900 shadow-sm hover:bg-mango-100"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Helpful Mic Permission Recovery Card */}
        {micIssue && (
          <div className="space-y-2.5 rounded-2xl border border-mango-300 bg-mango-50 p-3.5 text-xs text-orchard-950">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-mango-700" />
                <div>
                  <p className="font-bold text-orchard-950">{micIssue.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-orchard-900/80">
                    {micIssue.detail}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMicIssue(null)}
                aria-label="Dismiss microphone message"
                className="rounded-lg p-1 text-orchard-900/50 hover:bg-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => audioFileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orchard-700 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-orchard-800"
              >
                <Upload className="h-3.5 w-3.5" /> Record / Upload Audio
              </button>
              <button
                type="button"
                onClick={() => void startNaturalListening()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-mango-300 bg-white px-3 py-1.5 text-[11px] font-bold text-orchard-900 transition hover:bg-mango-100"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Retry Mic
              </button>
              {hasSpeechApi && !micIssue.inIframe && (
                <button
                  type="button"
                  onClick={tryBrowserDictation}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-mango-300 bg-white px-3 py-1.5 text-[11px] font-bold text-orchard-900 transition hover:bg-mango-100"
                >
                  <Mic className="h-3.5 w-3.5" /> Try Browser Dictation
                </button>
              )}
              {micIssue.inIframe && (
                <button
                  type="button"
                  onClick={() => void copyPageLink()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-mango-300 bg-white px-3 py-1.5 text-[11px] font-bold text-orchard-900 transition hover:bg-mango-100"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-orchard-700" /> Link Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy Link
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {(sending || transcribing) && (
          <div className="flex w-fit items-center gap-2 rounded-2xl border border-mango-200 bg-white px-3.5 py-2.5 text-xs font-medium text-orchard-900/80">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-mango-600" />
            <span>
              {transcribing
                ? "Understanding your voice…"
                : "Preparing natural voice reply…"}
            </span>
          </div>
        )}

        {errorBanner && (
          <div className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-[11px] text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p className="leading-relaxed">{errorBanner}</p>
          </div>
        )}

        {ttsNotice && (
          <p className="rounded-xl bg-mango-50 px-3 py-1.5 text-[10px] font-medium text-mango-900">
            {ttsNotice}
          </p>
        )}
      </div>

      {/* Primary Natural Voice Controls + Audio Upload Fallback + Text Composer */}
      <div className="space-y-2.5 border-t border-mango-100 bg-white p-3">
        <div className="flex items-center gap-2">
          {hasMediaRecorder && !liveMicBlocked ? (
            <>
              <button
                type="button"
                onClick={() => void startNaturalListening()}
                disabled={transcribing || sending || dictating}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold shadow-sm transition disabled:opacity-50",
                  recordingAudio
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-gradient-to-r from-mango-400 via-mango-500 to-saffron-500 text-orchard-950 hover:brightness-105 active:scale-[0.99]"
                )}
              >
                {recordingAudio ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" /> Tap to Finish Speaking
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    Tap to Speak · {autoDetectLang ? "Any Indian Language" : langMeta.nativeName}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => audioFileInputRef.current?.click()}
                disabled={transcribing || sending || recordingAudio}
                title="Upload or record an audio clip (works even if live mic is blocked)"
                aria-label="Upload or record audio clip"
                className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-mango-200 bg-mango-50/70 px-3 text-[11px] font-bold text-orchard-900 transition hover:bg-mango-100 disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5 text-mango-700" />
                <span className="hidden sm:inline">Audio</span>
              </button>

              <button
                type="button"
                onClick={() => setHandsFree((v) => !v)}
                title="Hands-free conversation automatically listens again after Mango Mitr finishes speaking"
                className={cn(
                  "h-10 shrink-0 rounded-2xl border px-2.5 text-[11px] font-bold transition",
                  handsFree
                    ? "border-orchard-700 bg-orchard-700 text-white"
                    : "border-mango-200 bg-mango-50/70 text-orchard-900 hover:bg-mango-100"
                )}
              >
                {handsFree ? "Hands-Free ON" : "Hands-Free"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => audioFileInputRef.current?.click()}
                disabled={transcribing || sending || recordingAudio}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-mango-400 via-mango-500 to-saffron-500 px-4 py-2.5 text-xs font-extrabold text-orchard-950 shadow-sm transition hover:brightness-105 active:scale-[0.99] disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                Record / Upload Audio · {autoDetectLang ? "Any Indian Language" : langMeta.nativeName}
              </button>
              {hasMediaRecorder && (
                <button
                  type="button"
                  onClick={() => void startNaturalListening()}
                  disabled={transcribing || sending || recordingAudio}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-mango-200 bg-mango-50/70 px-3 text-[11px] font-bold text-orchard-900 transition hover:bg-mango-100 disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-mango-700" />
                  <span>Retry Mic</span>
                </button>
              )}
            </>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input, false);
          }}
          className="flex items-center gap-2"
        >
          <input
            dir={langMeta.dir}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Or type in ${langMeta.englishName} (${langMeta.nativeName})…`}
            className="input flex-1 py-2 text-xs"
            disabled={sending || transcribing || recordingAudio}
          />
          <button
            type="submit"
            disabled={!input.trim() || sending || transcribing || recordingAudio}
            aria-label="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orchard-700 text-white transition hover:bg-orchard-800 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );

  if (embedded) {
    return panelBody;
  }

  const hasCartBar =
    cart.length > 0 && pathname !== "/cart" && pathname !== "/checkout";

  return (
    <div
      className={cn(
        "fixed right-4 z-50 flex flex-col items-end gap-3",
        hasCartBar ? "bottom-[8.25rem] md:bottom-[5.25rem]" : "bottom-20 md:bottom-6"
      )}
    >
      {open && panelBody}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Mango Mitr natural AI voice assistant for all 23 Indian languages"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-mango-400 via-mango-500 to-saffron-500 px-4 py-3 text-xs font-extrabold text-orchard-950 shadow-mango ring-2 ring-white/80 transition hover:scale-105 active:scale-95"
        >
          <Mic className="h-4 w-4 text-orchard-950" />
          <span className="hidden sm:inline">AI Voice · 23 Langs</span>
          <span className="sm:hidden">AI Voice</span>
        </button>
      )}
    </div>
  );
}

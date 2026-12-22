"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Sparkles, Square, Volume2, X } from "lucide-react";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { useI18n } from "@/lib/i18n";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import { cn } from "@/lib/utils";

interface ReadInLanguageBarProps {
  title: string;
  readText: string;
  /** Optional already-translated native text for the current locale. Skips auto-translation API calls when provided. */
  nativeText?: string;
  /** Automatically display translated text on screen whenever a non-English language is selected. Defaults to true. */
  autoTranslate?: boolean;
  className?: string;
  compact?: boolean;
  showLanguagePicker?: boolean;
}

// Client-side cache so switching back to Kannada or another language shows translated text instantly
const translatedTextCache = new Map<string, string>();

function base64ToAudioBlobUrl(base64: string, mimeType: string): string {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}

function waitForVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return Promise.resolve([]);
  }
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      resolve(window.speechSynthesis.getVoices());
    }, 350);
    window.speechSynthesis.addEventListener(
      "voiceschanged",
      () => {
        window.clearTimeout(timer);
        resolve(window.speechSynthesis.getVoices());
      },
      { once: true }
    );
  });
}

export function ReadInLanguageBar({
  title,
  readText,
  nativeText,
  autoTranslate = true,
  className,
  compact = false,
  showLanguagePicker = true,
}: ReadInLanguageBarProps) {
  const { locale, meta } = useI18n();
  const pack = getFeaturesHubPack(locale);

  const [explaining, setExplaining] = useState(false);
  const [explainedText, setExplainedText] = useState<string | null>(null);
  const [explainNotice, setExplainNotice] = useState<string | null>(null);
  const [explainError, setExplainError] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [dismissedForKey, setDismissedForKey] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const activeKey = `${locale}||${title}||${readText.slice(0, 320)}`;

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setLoadingAudio(false);
  }, []);

  // Reset audio when language or text changes
  useEffect(() => {
    setExplainError(null);
    setVoiceNotice(null);
    setExplainNotice(null);
    setExplainedText(null);
    stopAudio();
  }, [activeKey, stopAudio]);

  // Automatically show the information in the user's selected Indian language when no nativeText is supplied
  useEffect(() => {
    if (locale === "en" || !autoTranslate || nativeText || dismissedForKey === activeKey) {
      return;
    }

    const cached = translatedTextCache.get(activeKey);
    if (cached) {
      setExplainedText(cached);
      return;
    }

    let cancelled = false;
    setExplaining(true);
    setExplainError(null);

    fetch("/api/ai/translate-explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        text: readText,
        locale,
        mode: "translate",
      }),
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          text?: string;
          notice?: string;
          error?: string;
        };
        if (cancelled) return;
        if (res.ok && data.text) {
          translatedTextCache.set(activeKey, data.text);
          setExplainedText(data.text);
          if (data.notice) setExplainNotice(data.notice);
        }
      })
      .catch(() => {
        // Silently ignore auto-translate network hiccup; user can still click Explain Simply
      })
      .finally(() => {
        if (!cancelled) setExplaining(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeKey, autoTranslate, dismissedForKey, locale, nativeText, readText, title]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  const speakBrowserFallback = useCallback(
    async (textToSpeak: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setVoiceNotice(`Voice playback is not supported in this browser for ${meta.englishName}.`);
        setSpeaking(false);
        setLoadingAudio(false);
        return;
      }

      const voices = await waitForVoices();
      const targetCode = meta.code.toLowerCase();
      const targetIntl = meta.intlLocale.toLowerCase();
      const targetName = meta.englishName.toLowerCase();

      // Never route non-English Unicode script to an English voice (causes silent playback).
      const exactMatch =
        voices.find((v) => v.lang.toLowerCase() === targetIntl) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(`${targetCode}-`)) ??
        voices.find((v) => v.lang.toLowerCase() === targetCode) ??
        voices.find((v) => v.name.toLowerCase().includes(targetName)) ??
        (targetCode === "en"
          ? voices.find((v) => v.lang.toLowerCase().includes("en-in")) ??
            voices.find((v) => v.lang.toLowerCase().startsWith("en"))
          : undefined);

      if (!exactMatch && targetCode !== "en") {
        setVoiceNotice(
          `${meta.englishName} (${meta.nativeName}) voice is not installed in this browser right now.`
        );
        setSpeaking(false);
        setLoadingAudio(false);
        return;
      }

      const utter = new SpeechSynthesisUtterance(textToSpeak);
      utter.lang = exactMatch?.lang ?? meta.intlLocale;
      if (exactMatch) utter.voice = exactMatch;
      utter.rate = 0.94;
      utter.onend = () => {
        setSpeaking(false);
        setLoadingAudio(false);
      };
      utter.onerror = () => {
        setSpeaking(false);
        setLoadingAudio(false);
        setVoiceNotice(`Could not play ${meta.englishName} audio in this browser.`);
      };
      setLoadingAudio(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utter);
    },
    [meta.code, meta.englishName, meta.intlLocale, meta.nativeName]
  );

  const handleListen = async (overrideText?: string) => {
    if (speaking || loadingAudio) {
      stopAudio();
      return;
    }
    const textToSpeak = (overrideText ?? explainedText ?? nativeText ?? readText).trim();
    if (!textToSpeak) return;

    setLoadingAudio(true);
    setExplainError(null);
    setVoiceNotice(null);

    try {
      // Fetch native regional language audio directly from /api/ai/tts
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToSpeak.slice(0, 900),
          locale,
          voice: "Kore",
        }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        notice?: string;
      };
      if (!res.ok || !data.audioBase64) {
        await speakBrowserFallback(textToSpeak);
        return;
      }

      const mimeType = data.mimeType ?? "audio/mpeg";
      const objectUrl = base64ToAudioBlobUrl(data.audioBase64, mimeType);
      blobUrlRef.current = objectUrl;

      const audio = new Audio(objectUrl);
      audioRef.current = audio;
      audio.onended = () => {
        stopAudio();
      };
      audio.onerror = () => {
        stopAudio();
        void speakBrowserFallback(textToSpeak);
      };
      if (data.notice) setVoiceNotice(data.notice);
      setLoadingAudio(false);
      setSpeaking(true);
      await audio.play();
    } catch {
      await speakBrowserFallback(textToSpeak);
    }
  };

  const handleExplain = async () => {
    if (explaining) return;
    setDismissedForKey(null);
    setExplaining(true);
    setExplainError(null);
    setExplainNotice(null);

    try {
      const res = await fetch("/api/ai/translate-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          text: nativeText ?? readText,
          locale,
          mode: "simplify",
        }),
      });
      const data = (await res.json()) as {
        text?: string;
        notice?: string;
        error?: string;
      };
      if (!res.ok || !data.text) {
        setExplainError(data.error || "Could not explain right now.");
        return;
      }
      translatedTextCache.set(activeKey, data.text);
      setExplainedText(data.text);
      if (data.notice) setExplainNotice(data.notice);
    } catch {
      setExplainError("Network error while preparing explanation.");
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div className={cn("space-y-2.5", className)}>
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-mango-200/80 bg-mango-50/50 px-3.5 py-2.5",
          compact && "px-3 py-2"
        )}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {showLanguagePicker && (
            <div className="w-44 sm:w-52">
              <LanguageSelector />
            </div>
          )}
          {!compact && (
            <span className="hidden text-xs font-medium text-orchard-900/65 md:inline">
              {pack.chooseLangHint}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleExplain()}
            disabled={explaining}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-orchard-200 bg-white px-3 text-xs font-bold text-orchard-900 transition hover:bg-orchard-50 disabled:opacity-50 whitespace-nowrap"
          >
            {explaining ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-mango-700" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-mango-700" />
            )}
            <span>
              {pack.explainLabel} · {meta.nativeName}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleListen()}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-extrabold transition whitespace-nowrap",
              speaking || loadingAudio
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-orchard-700 text-white hover:bg-orchard-800"
            )}
          >
            {loadingAudio ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : speaking ? (
              <Square className="h-3 w-3 fill-current" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
            <span>{speaking ? pack.stopLabel : pack.listenLabel}</span>
          </button>
        </div>
      </div>

      {explainError && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
          {explainError}
        </p>
      )}

      {voiceNotice && !explainedText && (
        <p className="rounded-xl border border-orchard-200/80 bg-orchard-50/70 px-3 py-2 text-xs text-orchard-900">
          {voiceNotice}
        </p>
      )}

      {explaining && !explainedText && locale !== "en" && (
        <div
          dir={meta.dir}
          className="flex items-center gap-2 rounded-2xl border border-orchard-200/70 bg-white px-4 py-3 text-xs font-medium text-orchard-800 shadow-soft"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin text-mango-700" />
          <span>
            {meta.nativeName} ({meta.englishName})…
          </span>
        </div>
      )}

      {explainedText && (
        <div
          dir={meta.dir}
          className="flex items-start justify-between gap-3 rounded-2xl border border-orchard-200 bg-white p-4 shadow-soft"
        >
          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] font-bold text-orchard-800">
              {meta.nativeName} ({meta.englishName})
            </p>
            <p className="text-sm leading-relaxed text-orchard-950">{explainedText}</p>
            {(explainNotice || voiceNotice) && (
              <p className="text-[11px] text-orchard-900/55">{voiceNotice ?? explainNotice}</p>
            )}
            <button
              type="button"
              onClick={() => void handleListen(explainedText)}
              className="inline-flex items-center gap-1 pt-0.5 text-xs font-bold text-mango-700 hover:underline"
            >
              {speaking ? (
                <>
                  <Square className="h-2.5 w-2.5 fill-current" /> {pack.stopLabel}
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" /> {pack.listenLabel} ({meta.nativeName})
                </>
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setDismissedForKey(activeKey);
              setExplainedText(null);
              setExplainNotice(null);
              setVoiceNotice(null);
            }}
            aria-label="Close explanation"
            className="rounded-lg p-1 text-orchard-900/50 hover:bg-orchard-50 hover:text-orchard-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

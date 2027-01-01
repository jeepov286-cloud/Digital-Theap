"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CurrencyCode,
  GiftMethod,
  Guest,
  InvitationEvent,
  Language,
  RsvpStatus,
  Wish,
} from "@/types/theap";
import { CATEGORY_META, t } from "@/lib/i18n";
import {
  KbachBorderStrip,
  KbachCorner,
  KbachDivider,
  KhmerPrasatArch,
  LotusLogo,
  ThemePalette,
} from "./KhmerMotifs";
import { QrCodeBox } from "./QrCodeBox";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gift,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageSquareHeart,
  Pause,
  Play,
  QrCode,
  Send,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

interface DigitalTheapCardProps {
  event: InvitationEvent;
  initialWishes: Wish[];
  matchedGuest?: Guest | null;
  guestNameQuery?: string;
  previewMode?: boolean;
}

export function DigitalTheapCard({
  event,
  initialWishes,
  matchedGuest = null,
  guestNameQuery = "",
  previewMode = false,
}: DigitalTheapCardProps) {
  const [lang, setLang] = useState<Language>("km");
  const [opened, setOpened] = useState(previewMode);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [autoScrolling, setAutoScrolling] = useState(false);
  const [wishes, setWishes] = useState<Wish[]>(initialWishes);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  const [rsvpName, setRsvpName] = useState(matchedGuest?.name || guestNameQuery || "");
  const [rsvpPhone, setRsvpPhone] = useState(matchedGuest?.phone || "");
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatus>(
    matchedGuest?.rsvpStatus === "declined" ? "declined" : "attending"
  );
  const [rsvpPax, setRsvpPax] = useState(matchedGuest?.pax || 1);
  const [rsvpNote, setRsvpNote] = useState(matchedGuest?.note || "");
  const [rsvpSaving, setRsvpSaving] = useState(false);
  const [rsvpResultGuest, setRsvpResultGuest] = useState<Guest | null>(matchedGuest);
  const [rsvpDone, setRsvpDone] = useState(false);

  const [wishName, setWishName] = useState(matchedGuest?.name || guestNameQuery || "");
  const [wishMsg, setWishMsg] = useState("");
  const [wishSending, setWishSending] = useState(false);
  const [wishDone, setWishDone] = useState(false);

  const [giftName, setGiftName] = useState(matchedGuest?.name || guestNameQuery || "");
  const [giftAmount, setGiftAmount] = useState("50");
  const [giftCurrency, setGiftCurrency] = useState<CurrencyCode>("USD");
  const [giftMethod, setGiftMethod] = useState<GiftMethod>("KHQR");
  const [giftSending, setGiftSending] = useState(false);
  const [giftDone, setGiftDone] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const copy = t(lang);
  const palette = ThemePalette(event.theme);
  const gold = palette.gold;
  const royalBg = palette.royalBg;
  const accent =
    event.accentColor && event.accentColor !== "#A67C2E"
      ? event.accentColor
      : palette.accent;
  const displayGuestName =
    rsvpResultGuest?.name || matchedGuest?.name || guestNameQuery || "";

  useEffect(() => {
    const updateTimer = () => {
      const target = new Date(event.eventDateISO).getTime();
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    };
    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [event.eventDateISO]);

  const stopSynth = () => {
    if (synthIntervalRef.current) {
      clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
  };

  const startMusic = () => {
    if (event.musicUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(event.musicUrl);
        audioRef.current.loop = true;
      }
      audioRef.current.play().catch(() => {});
      setMusicPlaying(true);
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      let step = 0;
      const playNote = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = pentatonic[step % pentatonic.length];
        step = (step + 2) % pentatonic.length;
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + 1.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.85);
      };
      playNote();
      stopSynth();
      synthIntervalRef.current = setInterval(playNote, 1900);
      setMusicPlaying(true);
    } catch {
      setMusicPlaying(false);
    }
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      audioRef.current?.pause();
      stopSynth();
      setMusicPlaying(false);
    } else {
      startMusic();
    }
  };

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      stopSynth();
    };
  }, []);

  useEffect(() => {
    if (!autoScrolling || !opened) return;
    const id = setInterval(() => {
      if (previewMode && scrollContainerRef.current) {
        scrollContainerRef.current.scrollBy({ top: 1, behavior: "auto" });
      } else {
        window.scrollBy({ top: 1, behavior: "auto" });
      }
    }, 35);
    return () => clearInterval(id);
  }, [autoScrolling, opened, previewMode]);

  const handleOpenEnvelope = () => {
    setOpened(true);
    if (!musicPlaying && !previewMode) {
      startMusic();
    }
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setRsvpSaving(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug: event.slug,
          guestToken: rsvpResultGuest?.qrToken || matchedGuest?.qrToken,
          name: rsvpName,
          phone: rsvpPhone,
          rsvpStatus,
          pax: rsvpPax,
          note: rsvpNote,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { guest: Guest };
        setRsvpResultGuest(data.guest);
        setRsvpDone(true);
      }
    } finally {
      setRsvpSaving(false);
    }
  };

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishName.trim() || !wishMsg.trim()) return;
    setWishSending(true);
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug: event.slug,
          guestName: wishName,
          message: wishMsg,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { wish: Wish };
        setWishes((prev) => [data.wish, ...prev]);
        setWishMsg("");
        setWishDone(true);
        setTimeout(() => setWishDone(false), 3500);
      }
    } finally {
      setWishSending(false);
    }
  };

  const handleSubmitGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftName.trim() || !Number(giftAmount)) return;
    setGiftSending(true);
    try {
      const res = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug: event.slug,
          guestName: giftName,
          amount: Number(giftAmount),
          currency: giftCurrency,
          method: giftMethod,
          note: "Submitted via Digital Theap card",
        }),
      });
      if (res.ok) {
        setGiftDone(true);
        setTimeout(() => setGiftDone(false), 4000);
      }
    } finally {
      setGiftSending(false);
    }
  };

  const catMeta = CATEGORY_META[event.category];

  return (
    <div
      className={
        previewMode
          ? "h-full w-full overflow-y-auto bg-[#230E14]"
          : "min-h-screen bg-gradient-to-b from-[#230D14] via-[#2D1810] to-[#1A0D0A] py-0 sm:py-6"
      }
      ref={scrollContainerRef}
    >
      {/* Mobile 9:16 Ceremonial Khmer Card Container */}
      <div
        className={`relative mx-auto overflow-hidden bg-gradient-to-b ${palette.bgGradient} bg-khmer-silk khmer-royal-frame ${
          previewMode
            ? "min-h-full w-full"
            : "min-h-screen w-full max-w-[440px] sm:min-h-[840px] sm:rounded-[36px] sm:border-[6px] sm:border-[#D4AF5A]/80 sm:shadow-[0_25px_70px_rgba(0,0,0,0.6)]"
        }`}
      >
        {/* Top Traditional Khmer Pka Chan Border */}
        <KbachBorderStrip color={gold} bgColor={royalBg} />

        {/* Top Floating Controls */}
        <div className="sticky top-0 z-30 flex items-center justify-between bg-gradient-to-b from-black/30 via-black/10 to-transparent px-4 py-3 backdrop-blur-[2px]">
          {!previewMode ? (
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-[#D4AF5A]/50 bg-[#FFFDF8]/95 px-3 py-1.5 text-[11px] font-bold text-[#2D2A26] shadow-md"
            >
              <ArrowLeft className="h-3.5 w-3.5" style={{ color: accent }} />
              {lang === "km" ? "ទំព័រដើម" : "Home"}
            </Link>
          ) : (
            <span
              className="rounded-full border border-[#D4AF5A]/60 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm"
              style={{ backgroundColor: royalBg }}
            >
              LIVE PREVIEW
            </span>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMusic}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-[#FFFDF8]/95 shadow-md"
              style={{ color: accent }}
              title={event.musicTitle || "Toggle Music"}
            >
              {musicPlaying ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
            {opened && (
              <button
                type="button"
                onClick={() => setAutoScrolling((v) => !v)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF5A]/50 shadow-md"
                style={{
                  backgroundColor: autoScrolling ? royalBg : "#FFFDF8",
                  color: autoScrolling ? "#FCE9B8" : "#2D2A26",
                }}
                title="Auto-scroll"
              >
                {autoScrolling ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setLang(lang === "km" ? "en" : "km")}
              className="rounded-full border border-[#D4AF5A]/50 bg-[#FFFDF8]/95 px-2.5 py-1.5 text-[11px] font-bold text-[#2D2A26] shadow-md"
            >
              {lang === "km" ? "EN" : "ខ្មែរ"}
            </button>
            {!previewMode && (
              <Link
                href={`/admin?slug=${event.slug}`}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-[#FFFDF8]/95 text-[#2D2A26] shadow-md"
                title="Edit in Full-Control Studio"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: accent }} />
              </Link>
            )}
          </div>
        </div>

        {/* SCREEN 1: TRADITIONAL KHMER KBACH COVER */}
        {!opened ? (
          <div className="relative flex min-h-[770px] flex-col items-center justify-between px-6 pb-10 pt-2 text-center select-none">
            {/* 4 Intricate Kbach Khmer Corners */}
            <KbachCorner
              color={gold}
              secondaryColor={royalBg}
              className="pointer-events-none absolute left-2.5 top-2 h-20 w-20"
            />
            <KbachCorner
              color={gold}
              secondaryColor={royalBg}
              className="pointer-events-none absolute right-2.5 top-2 h-20 w-20 rotate-90"
            />
            <KbachCorner
              color={gold}
              secondaryColor={royalBg}
              className="pointer-events-none absolute bottom-3 left-2.5 h-20 w-20 -rotate-90"
            />
            <KbachCorner
              color={gold}
              secondaryColor={royalBg}
              className="pointer-events-none absolute bottom-3 right-2.5 h-20 w-20 rotate-180"
            />

            {/* Top Prasat Arch + Category Ribbon */}
            <div className="relative z-10 mt-1 w-full">
              <KhmerPrasatArch
                goldColor={gold}
                accentColor={royalBg}
                className="mx-auto h-16 w-64"
              />
              <div
                className="mx-auto -mt-2 inline-flex items-center gap-1.5 rounded-full border-2 px-5 py-1.5 text-xs font-bold tracking-wider shadow-md"
                style={{
                  backgroundColor: royalBg,
                  borderColor: gold,
                  color: "#FCE9B8",
                }}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F0CE7B]" />
                <span className={lang === "km" ? "font-khmer-display text-[11px]" : "uppercase"}>
                  {lang === "km" ? catMeta.nameKm : catMeta.nameEn}
                </span>
                <Sparkles className="h-3.5 w-3.5 text-[#F0CE7B]" />
              </div>
            </div>

            {/* Center Royal Medallion, Monogram & Guest Plaque */}
            <div className="relative z-10 my-auto w-full max-w-[320px] space-y-3.5">
              {/* Glowing Halo behind Lotus / Cover Image */}
              <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
                <div
                  className="absolute inset-0 rounded-full opacity-30 blur-xl"
                  style={{ backgroundColor: gold }}
                />
                <div
                  className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 bg-[#FFFDF8]/90 p-2 shadow-lg"
                  style={{ borderColor: gold }}
                >
                  {event.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={event.coverImageUrl}
                      alt={event.titleEn}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <LotusLogo className="h-20 w-20" />
                  )}
                </div>
              </div>

              {/* Monogram */}
              <div
                className="font-serif-display text-4xl font-bold tracking-widest drop-shadow-xs"
                style={{ color: accent }}
              >
                {event.monogram}
              </div>

              <KbachDivider
                color={gold}
                accentColor={royalBg}
                className="mx-auto h-6 w-52"
              />

              {/* Event Title */}
              <h1
                className={`text-xl font-extrabold leading-snug ${
                  lang === "km" ? "font-khmer-display text-[17px]" : ""
                }`}
                style={{ color: royalBg }}
              >
                {lang === "km" ? event.titleKm : event.titleEn}
              </h1>

              {/* Date & Venue Pill */}
              <div
                className="mx-auto inline-flex flex-col items-center rounded-2xl border px-4 py-2 text-[11px] font-semibold shadow-2xs"
                style={{
                  borderColor: `${gold}80`,
                  backgroundColor: "rgba(255, 253, 248, 0.85)",
                  color: "#4A3B2C",
                }}
              >
                <span>{lang === "km" ? event.displayDateKm : event.displayDateEn}</span>
                <span className="mt-0.5 text-[10px]" style={{ color: accent }}>
                  {lang === "km" ? event.venueNameKm : event.venueNameEn}
                </span>
              </div>

              {/* Ornate Khmer Guest Plaque */}
              <div
                className="relative mt-3 overflow-hidden rounded-2xl border-2 bg-[#FFFDF9]/95 px-5 py-4 shadow-lg"
                style={{ borderColor: gold }}
              >
                <div
                  className="mx-auto -mt-4 mb-2.5 w-fit rounded-b-xl px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-[#FCE9B8] shadow-xs"
                  style={{ backgroundColor: royalBg }}
                >
                  {copy.invite.honoredGuest}
                </div>
                <div className="text-base font-extrabold text-[#2D2A26]">
                  {displayGuestName ||
                    (lang === "km"
                      ? "ភ្ញៀវកិត្តិយសដ៏ឧត្ដុង្គឧត្ដម"
                      : "Dearest Honored Guest")}
                </div>
              </div>
            </div>

            {/* Bottom Open Button */}
            <div className="relative z-10 space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="gold-gradient-btn animate-pulse-gold inline-flex items-center gap-2 rounded-full border-2 border-[#FCE9B8] px-8 py-3.5 text-sm font-extrabold text-white shadow-xl transition-transform hover:scale-105"
              >
                <Play className="h-4 w-4 fill-white" />
                {copy.invite.openCard}
              </button>
              <p className="text-[11px] font-medium" style={{ color: accent }}>
                {lang === "km"
                  ? "ចុចដើម្បីបើកធៀបអញ្ជើញ និងបើកភ្លេងប្រពៃណី"
                  : "Tap to open card & ceremonial music"}
              </p>
            </div>
          </div>
        ) : (
          /* SCREEN 2+: FULL TRADITIONAL KHMER INVITATION CONTENT */
          <div className="space-y-6 px-4 pb-24 pt-3">
            {/* SAVE THE DATE & COUNTDOWN */}
            <section
              className={`relative overflow-hidden rounded-3xl border-2 ${palette.cardBg} p-6 text-center shadow-md`}
              style={{ borderColor: gold }}
            >
              <KbachCorner
                color={gold}
                secondaryColor={royalBg}
                className="pointer-events-none absolute left-1.5 top-1.5 h-14 w-14"
              />
              <KbachCorner
                color={gold}
                secondaryColor={royalBg}
                className="pointer-events-none absolute right-1.5 top-1.5 h-14 w-14 rotate-90"
              />
              <KhmerPrasatArch
                goldColor={gold}
                accentColor={royalBg}
                className="mx-auto h-14 w-56"
              />
              <div
                className="mx-auto mt-1 inline-block rounded-full px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-[#FCE9B8]"
                style={{ backgroundColor: royalBg }}
              >
                {copy.invite.saveTheDate}
              </div>
              <div
                className="font-serif-display mt-3 text-4xl font-bold select-none"
                style={{ color: accent }}
              >
                {event.monogram}
              </div>
              <h1
                className={`mt-2 text-lg font-extrabold ${
                  lang === "km" ? "font-khmer-display" : ""
                }`}
                style={{ color: royalBg }}
              >
                {lang === "km" ? event.titleKm : event.titleEn}
              </h1>
              {displayGuestName && (
                <div
                  className="mt-3 inline-block rounded-full border px-4 py-1 text-xs font-bold"
                  style={{
                    borderColor: gold,
                    backgroundColor: palette.royalLight,
                    color: royalBg,
                  }}
                >
                  {copy.invite.honoredGuest}: {displayGuestName}
                </div>
              )}

              {/* Countdown */}
              <div className="mt-5 grid grid-cols-4 gap-2">
                {[
                  { val: countdown.days, label: copy.invite.days },
                  { val: countdown.hours, label: copy.invite.hours },
                  { val: countdown.mins, label: copy.invite.mins },
                  { val: countdown.secs, label: copy.invite.secs },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border-2 py-2.5 shadow-2xs"
                    style={{
                      borderColor: `${gold}80`,
                      backgroundColor: palette.royalLight,
                    }}
                  >
                    <div
                      className="text-xl font-extrabold"
                      style={{ color: royalBg }}
                    >
                      {String(c.val).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] font-bold" style={{ color: accent }}>
                      {c.label}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* PARENTS & FORMAL INVITATION WORDING */}
            <section
              className={`relative overflow-hidden rounded-3xl border-2 ${palette.cardBg} p-6 text-center shadow-md`}
              style={{ borderColor: gold }}
            >
              <KbachCorner
                color={gold}
                secondaryColor={royalBg}
                className="pointer-events-none absolute left-1 top-1 h-11 w-11"
              />
              <KbachCorner
                color={gold}
                secondaryColor={royalBg}
                className="pointer-events-none absolute right-1 top-1 h-11 w-11 rotate-90"
              />

              <div className="grid grid-cols-2 gap-3 text-xs font-bold text-[#2D2A26]">
                <div
                  className="rounded-2xl border p-3"
                  style={{
                    borderColor: `${gold}66`,
                    backgroundColor: palette.royalLight,
                  }}
                >
                  {lang === "km" ? event.parentsLeftKm : event.parentsLeftEn}
                </div>
                <div
                  className="rounded-2xl border p-3"
                  style={{
                    borderColor: `${gold}66`,
                    backgroundColor: palette.royalLight,
                  }}
                >
                  {lang === "km" ? event.parentsRightKm : event.parentsRightEn}
                </div>
              </div>

              <KbachDivider
                color={gold}
                accentColor={royalBg}
                className="mx-auto my-4 h-6 w-48"
              />

              <p className="text-sm leading-relaxed text-[#2D2A26]">
                {lang === "km" ? event.greetingKm : event.greetingEn}
              </p>

              <div className="mt-4 flex flex-col items-center gap-1.5">
                <div
                  className={`text-lg font-extrabold ${
                    lang === "km" ? "font-khmer-display text-base" : ""
                  }`}
                  style={{ color: royalBg }}
                >
                  {lang === "km" ? event.hostPrimaryKm : event.hostPrimaryEn}
                </div>
                {event.hostSecondaryEn && (
                  <>
                    <Heart className="h-4 w-4 fill-current" style={{ color: gold }} />
                    <div
                      className={`text-lg font-extrabold ${
                        lang === "km" ? "font-khmer-display text-base" : ""
                      }`}
                      style={{ color: royalBg }}
                    >
                      {lang === "km" ? event.hostSecondaryKm : event.hostSecondaryEn}
                    </div>
                  </>
                )}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#6B6661]">
                {lang === "km" ? event.ceremonyNoteKm : event.ceremonyNoteEn}
              </p>
            </section>

            {/* SCHEDULE */}
            <section
              id="section-schedule"
              className={`rounded-3xl border-2 ${palette.cardBg} p-6 shadow-md`}
              style={{ borderColor: gold }}
            >
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold text-[#FCE9B8]"
                style={{ backgroundColor: royalBg }}
              >
                <Calendar className="h-3.5 w-3.5 text-[#F0CE7B]" />
                {copy.invite.schedule}
              </div>
              <div className="mt-2.5 text-xs font-bold" style={{ color: accent }}>
                {lang === "km" ? event.displayDateKm : event.displayDateEn}
              </div>

              <div
                className="mt-4 space-y-3.5 border-l-2 pl-4"
                style={{ borderColor: gold }}
              >
                {event.schedule.map((item) => (
                  <div key={item.id} className="relative">
                    <span
                      className="absolute -left-[22px] top-1.5 h-3 w-3 rounded-full border-2 border-white shadow-2xs"
                      style={{ backgroundColor: royalBg }}
                    />
                    <div
                      className="flex items-center gap-1.5 text-xs font-bold"
                      style={{ color: accent }}
                    >
                      <Clock className="h-3 w-3" />
                      {lang === "km" ? item.timeKm : item.timeEn}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#2D2A26]">
                      {lang === "km" ? item.titleKm : item.titleEn}
                    </div>
                    {(item.descriptionKm || item.descriptionEn) && (
                      <p className="mt-0.5 text-xs text-[#6B6661]">
                        {lang === "km" ? item.descriptionKm : item.descriptionEn}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* VENUE & MAP */}
            <section
              id="section-map"
              className={`rounded-3xl border-2 ${palette.cardBg} p-6 shadow-md`}
              style={{ borderColor: gold }}
            >
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold text-[#FCE9B8]"
                style={{ backgroundColor: royalBg }}
              >
                <MapPin className="h-3.5 w-3.5 text-[#F0CE7B]" />
                {copy.invite.venueMap}
              </div>
              <div className="mt-3 text-sm font-extrabold text-[#2D2A26]">
                {lang === "km" ? event.venueNameKm : event.venueNameEn}
              </div>
              <p className="mt-1 text-xs text-[#6B6661]">
                {lang === "km" ? event.addressKm : event.addressEn}
              </p>
              <a
                href={event.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="gold-gradient-btn mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#FCE9B8] py-2.5 text-xs font-bold text-white shadow-sm"
              >
                <MapPin className="h-3.5 w-3.5" />
                {copy.invite.openMap}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </section>

            {/* PHOTO GALLERY */}
            {event.galleryImages.length > 0 && (
              <section
                id="section-gallery"
                className={`rounded-3xl border-2 ${palette.cardBg} p-6 shadow-md`}
                style={{ borderColor: gold }}
              >
                <div
                  className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold text-[#FCE9B8]"
                  style={{ backgroundColor: royalBg }}
                >
                  <ImageIcon className="h-3.5 w-3.5 text-[#F0CE7B]" />
                  {copy.invite.gallery}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {event.galleryImages.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setLightboxImg(img)}
                      className="group relative aspect-[4/3] overflow-hidden rounded-2xl border-2 shadow-2xs"
                      style={{ borderColor: `${gold}80` }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={`Gallery ${i + 1}`}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* PERSONAL QR ENTRANCE PASS */}
            {event.enableQrPass && (
              <section
                className={`rounded-3xl border-2 ${palette.cardBg} p-6 text-center shadow-md`}
                style={{ borderColor: gold }}
              >
                <div
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold text-[#FCE9B8]"
                  style={{ backgroundColor: royalBg }}
                >
                  <QrCode className="h-3.5 w-3.5 text-[#F0CE7B]" />
                  {copy.invite.qrPassTitle}
                </div>
                <p className="mt-2 text-xs text-[#6B6661]">{copy.invite.qrPassSub}</p>
                <div className="mt-4">
                  <QrCodeBox
                    value={rsvpResultGuest?.qrToken || `EVENT:${event.slug}`}
                    size={145}
                    darkColor="#2D2A26"
                    label={
                      rsvpResultGuest?.qrToken ||
                      (lang === "km"
                        ? "សំបុត្រទូទៅ (បំពេញ RSVP ដើម្បីទទួល QR)"
                        : "General Pass (Submit RSVP for personal QR)")
                    }
                  />
                </div>
              </section>
            )}

            {/* ONLINE RSVP */}
            {event.enableRsvp && (
              <section
                id="section-rsvp"
                className={`rounded-3xl border-2 ${palette.cardBg} p-6 shadow-md`}
                style={{ borderColor: gold }}
              >
                <div
                  className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold text-[#FCE9B8]"
                  style={{ backgroundColor: royalBg }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#F0CE7B]" />
                  {copy.invite.rsvpTitle}
                </div>

                <form onSubmit={handleSubmitRsvp} className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("attending")}
                      className={`rounded-xl border-2 py-2.5 text-xs font-bold transition-colors ${
                        rsvpStatus === "attending"
                          ? "bg-[#FAF6EE]"
                          : "border-[#E8E2D8] bg-white text-[#6B6661]"
                      }`}
                      style={
                        rsvpStatus === "attending"
                          ? { borderColor: gold, color: royalBg }
                          : undefined
                      }
                    >
                      ✓ {copy.invite.rsvpYes}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("declined")}
                      className={`rounded-xl border-2 py-2.5 text-xs font-bold transition-colors ${
                        rsvpStatus === "declined"
                          ? "bg-[#FAF6EE]"
                          : "border-[#E8E2D8] bg-white text-[#6B6661]"
                      }`}
                      style={
                        rsvpStatus === "declined"
                          ? { borderColor: gold, color: royalBg }
                          : undefined
                      }
                    >
                      ✕ {copy.invite.rsvpNo}
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder={copy.invite.nameLabel}
                    className="w-full rounded-xl border border-[#DFC287] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#A67C2E]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder={copy.invite.phoneLabel}
                      className="w-full rounded-xl border border-[#DFC287] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#A67C2E]"
                    />
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={rsvpPax}
                      onChange={(e) => setRsvpPax(Number(e.target.value))}
                      placeholder={copy.invite.paxLabel}
                      className="w-full rounded-xl border border-[#DFC287] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#A67C2E]"
                    />
                  </div>
                  <input
                    type="text"
                    value={rsvpNote}
                    onChange={(e) => setRsvpNote(e.target.value)}
                    placeholder={copy.invite.noteLabel}
                    className="w-full rounded-xl border border-[#DFC287] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#A67C2E]"
                  />

                  <button
                    type="submit"
                    disabled={rsvpSaving}
                    className="gold-gradient-btn w-full rounded-full border border-[#FCE9B8] py-2.5 text-xs font-bold text-white disabled:opacity-60"
                  >
                    {rsvpSaving ? "..." : copy.invite.submitRsvp}
                  </button>

                  {rsvpDone && (
                    <div className="rounded-xl bg-emerald-50 p-2.5 text-center text-xs font-semibold text-emerald-700">
                      {copy.invite.rsvpSuccess}
                    </div>
                  )}
                </form>
              </section>
            )}

            {/* KHQR DIGITAL GIFT */}
            {event.enableKhqr && (
              <section
                id="section-khqr"
                className={`rounded-3xl border-2 ${palette.cardBg} p-6 shadow-md`}
                style={{ borderColor: gold }}
              >
                <div
                  className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold text-[#FCE9B8]"
                  style={{ backgroundColor: royalBg }}
                >
                  <Gift className="h-3.5 w-3.5 text-[#F0CE7B]" />
                  {copy.invite.khqrTitle}
                </div>
                <p className="mt-2 text-xs text-[#6B6661]">{copy.invite.khqrSub}</p>

                {/* Bakong-style Crimson & Gold KHQR Card */}
                <div className="mt-4 overflow-hidden rounded-2xl border-2 border-[#DFC287] bg-white shadow-sm">
                  <div className="bg-[#C01925] px-4 py-2 text-center text-xs font-extrabold tracking-widest text-white">
                    KHQR
                  </div>
                  <div className="p-4 text-center">
                    <div className="text-xs font-bold" style={{ color: accent }}>
                      {event.khqrBankName}
                    </div>
                    <div className="mt-0.5 text-sm font-extrabold text-[#2D2A26]">
                      {event.khqrAccountName}
                    </div>
                    <div className="font-mono text-xs text-[#6B6661]">
                      {event.khqrAccountNumber}
                    </div>

                    <div className="mt-3 flex justify-center">
                      {event.khqrImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={event.khqrImageUrl}
                          alt="KHQR"
                          className="h-44 w-44 rounded-2xl border border-[#E8E2D8] bg-white object-contain p-2"
                        />
                      ) : (
                        <QrCodeBox
                          value={`KHQR|${event.khqrBankName}|${event.khqrAccountName}|${event.khqrAccountNumber}`}
                          size={140}
                          darkColor="#9B1C1C"
                          label="Scan with ABA / Bakong"
                        />
                      )}
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSubmitGift} className="mt-4 space-y-2.5">
                  <input
                    type="text"
                    required
                    value={giftName}
                    onChange={(e) => setGiftName(e.target.value)}
                    placeholder={copy.invite.nameLabel}
                    className="w-full rounded-xl border border-[#DFC287] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#A67C2E]"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      required
                      min={1}
                      value={giftAmount}
                      onChange={(e) => setGiftAmount(e.target.value)}
                      className="rounded-xl border border-[#DFC287] bg-white px-3 py-2 text-xs outline-none focus:border-[#A67C2E]"
                    />
                    <select
                      value={giftCurrency}
                      onChange={(e) => setGiftCurrency(e.target.value as CurrencyCode)}
                      className="rounded-xl border border-[#DFC287] bg-white px-2.5 py-2 text-xs outline-none"
                    >
                      <option value="USD">$ USD</option>
                      <option value="KHR">៛ KHR</option>
                    </select>
                    <select
                      value={giftMethod}
                      onChange={(e) => setGiftMethod(e.target.value as GiftMethod)}
                      className="rounded-xl border border-[#DFC287] bg-white px-2.5 py-2 text-xs outline-none"
                    >
                      <option value="KHQR">KHQR</option>
                      <option value="ABA">ABA</option>
                      <option value="ACLEDA">ACLEDA</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={giftSending}
                    className="w-full rounded-full border-2 py-2 text-xs font-bold transition-colors"
                    style={{
                      borderColor: gold,
                      backgroundColor: palette.royalLight,
                      color: royalBg,
                    }}
                  >
                    {giftSending ? "..." : copy.invite.recordGift}
                  </button>
                  {giftDone && (
                    <div className="rounded-xl bg-emerald-50 p-2 text-center text-xs font-semibold text-emerald-700">
                      {lang === "km"
                        ? "សូមអរគុណ! ចំណងដៃត្រូវបានកត់ត្រា។"
                        : "Thank you! Gift contribution logged."}
                    </div>
                  )}
                </form>
              </section>
            )}

            {/* GUEST WISHES WALL */}
            {event.enableWishes && (
              <section
                id="section-wishes"
                className={`rounded-3xl border-2 ${palette.cardBg} p-6 shadow-md`}
                style={{ borderColor: gold }}
              >
                <div
                  className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold text-[#FCE9B8]"
                  style={{ backgroundColor: royalBg }}
                >
                  <MessageSquareHeart className="h-3.5 w-3.5 text-[#F0CE7B]" />
                  {copy.invite.wishesTitle}
                </div>

                <form onSubmit={handleSubmitWish} className="mt-4 space-y-2.5">
                  <input
                    type="text"
                    required
                    value={wishName}
                    onChange={(e) => setWishName(e.target.value)}
                    placeholder={copy.invite.nameLabel}
                    className="w-full rounded-xl border border-[#DFC287] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#A67C2E]"
                  />
                  <textarea
                    rows={3}
                    required
                    value={wishMsg}
                    onChange={(e) => setWishMsg(e.target.value)}
                    placeholder={copy.invite.wishPlaceholder}
                    className="w-full rounded-xl border border-[#DFC287] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#A67C2E]"
                  />
                  <button
                    type="submit"
                    disabled={wishSending}
                    className="gold-gradient-btn inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#FCE9B8] py-2.5 text-xs font-bold text-white"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {wishSending ? "..." : copy.invite.sendWish}
                  </button>
                  {wishDone && (
                    <div className="rounded-xl bg-emerald-50 p-2 text-center text-xs font-semibold text-emerald-700">
                      {copy.invite.wishSuccess}
                    </div>
                  )}
                </form>

                <div className="mt-5 max-h-64 space-y-2.5 overflow-y-auto pr-1">
                  {wishes.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-2xl border border-[#DFC287]/70 bg-[#FDFBF7] p-3.5"
                    >
                      <div className="text-xs font-bold" style={{ color: royalBg }}>
                        {w.guestName}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#2D2A26]">
                        {w.message}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* THANK YOU FOOTER */}
            <section className="py-4 text-center">
              <LotusLogo className="mx-auto h-11 w-11" />
              <KbachDivider
                color={gold}
                accentColor={royalBg}
                className="mx-auto my-2 h-5 w-44"
              />
              <div
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: royalBg }}
              >
                {copy.invite.thankYou}
              </div>
              <p className="mt-1 text-xs text-[#6B6661]">
                {lang === "km" ? event.thankYouKm : event.thankYouEn}
              </p>
            </section>
          </div>
        )}

        {/* Bottom Khmer Pka Chan Border */}
        <KbachBorderStrip color={gold} bgColor={royalBg} />

        {/* FLOATING BOTTOM NAVIGATION BAR (once opened) */}
        {opened && !previewMode && (
          <div
            className="sticky bottom-3 z-30 mx-auto flex w-[92%] items-center justify-around rounded-full border-2 px-3 py-2 shadow-2xl backdrop-blur-md"
            style={{
              backgroundColor: `${royalBg}F2`,
              borderColor: gold,
            }}
          >
            <a
              href="#section-schedule"
              className="flex flex-col items-center text-[10px] font-bold text-[#FCE9B8] hover:text-white"
            >
              <Calendar className="h-4 w-4 text-[#F0CE7B]" />
              {lang === "km" ? "កម្មវិធី" : "Schedule"}
            </a>
            <a
              href="#section-map"
              className="flex flex-col items-center text-[10px] font-bold text-[#FCE9B8] hover:text-white"
            >
              <MapPin className="h-4 w-4 text-[#F0CE7B]" />
              {lang === "km" ? "ផែនទី" : "Map"}
            </a>
            <a
              href="#section-rsvp"
              className="flex flex-col items-center text-[10px] font-bold text-[#FCE9B8] hover:text-white"
            >
              <CheckCircle2 className="h-4 w-4 text-[#F0CE7B]" />
              RSVP
            </a>
            {event.enableKhqr && (
              <a
                href="#section-khqr"
                className="flex flex-col items-center text-[10px] font-bold text-[#FCE9B8] hover:text-white"
              >
                <Gift className="h-4 w-4 text-[#F0CE7B]" />
                KHQR
              </a>
            )}
            <a
              href="#section-wishes"
              className="flex flex-col items-center text-[10px] font-bold text-[#FCE9B8] hover:text-white"
            >
              <MessageSquareHeart className="h-4 w-4 text-[#F0CE7B]" />
              {lang === "km" ? "ជូនពរ" : "Wishes"}
            </a>
          </div>
        )}
      </div>

      {/* LIGHTBOX */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white"
            aria-label="Close image"
          >
            <X className="h-6 w-6" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxImg}
            alt="Expanded gallery"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import { Guest, GuestSide, InvitationEvent, Language } from "@/types/theap";
import { QrCodeBox } from "../QrCodeBox";
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  QrCode,
  RotateCcw,
  Send,
  UserPlus,
  X,
} from "lucide-react";

interface SendInvitationModalProps {
  lang: Language;
  events: InvitationEvent[];
  initialEventSlug: string;
  recentGuests: Guest[];
  onClose: () => void;
  onGuestCreated: (guest: Guest) => void;
  onToast: (msg: string) => void;
}

export function SendInvitationModal({
  lang,
  events,
  initialEventSlug,
  recentGuests,
  onClose,
  onGuestCreated,
  onToast,
}: SendInvitationModalProps) {
  const [selectedSlug, setSelectedSlug] = useState(initialEventSlug);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [recipientGroup, setRecipientGroup] = useState("VIP");
  const [recipientSide, setRecipientSide] = useState<GuestSide>("vip");
  const [recipientPax, setRecipientPax] = useState(2);
  const [customNote, setCustomNote] = useState("");
  const [messageLang, setMessageLang] = useState<Language>(lang);
  const [saving, setSaving] = useState(false);
  const [generatedGuest, setGeneratedGuest] = useState<Guest | null>(null);
  const [copiedKey, setCopiedKey] = useState<"link" | "msg" | null>(null);

  const activeEvent = useMemo(
    () => events.find((e) => e.slug === selectedSlug) || events[0],
    [events, selectedSlug]
  );

  const eventRecipients = useMemo(
    () => recentGuests.filter((g) => g.eventSlug === selectedSlug).slice(0, 6),
    [recentGuests, selectedSlug]
  );

  const origin =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  const personalUrl = useMemo(() => {
    if (generatedGuest) {
      return `${origin}/invite/${selectedSlug}?g=${encodeURIComponent(
        generatedGuest.qrToken
      )}`;
    }
    if (recipientName.trim()) {
      return `${origin}/invite/${selectedSlug}?guest=${encodeURIComponent(
        recipientName.trim()
      )}`;
    }
    return `${origin}/invite/${selectedSlug}`;
  }, [generatedGuest, origin, recipientName, selectedSlug]);

  const formattedMessage = useMemo(() => {
    if (!activeEvent) return "";
    const nameDisplay =
      generatedGuest?.name ||
      recipientName.trim() ||
      (messageLang === "km" ? "ភ្ញៀវកិត្តិយស" : "Honored Guest");

    if (messageLang === "km") {
      return [
        `✨ សូមគោរពអញ្ជើញ៖ ${nameDisplay}`,
        `🎊 កម្មវិធី៖ ${activeEvent.titleKm}`,
        `📅 កាលបរិច្ឆេទ៖ ${activeEvent.displayDateKm}`,
        `📍 ទីតាំង៖ ${activeEvent.venueNameKm}`,
        customNote.trim() ? `💌 សារបន្ថែម៖ ${customNote.trim()}` : "",
        `👉 សូមចុចបើកធៀបអញ្ជើញផ្ទាល់ខ្លួនរបស់អ្នក៖`,
        personalUrl,
      ]
        .filter(Boolean)
        .join("\n");
    }

    return [
      `✨ Respectfully Inviting: ${nameDisplay}`,
      `🎊 Event: ${activeEvent.titleEn}`,
      `📅 Date: ${activeEvent.displayDateEn}`,
      `📍 Venue: ${activeEvent.venueNameEn}`,
      customNote.trim() ? `💌 Note: ${customNote.trim()}` : "",
      `👉 Open your personalized digital invitation:`,
      personalUrl,
    ]
      .filter(Boolean)
      .join("\n");
  }, [activeEvent, customNote, generatedGuest, messageLang, personalUrl, recipientName]);

  const handleSaveAndGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug: selectedSlug,
          name: recipientName.trim(),
          phone: recipientPhone.trim(),
          group: recipientGroup.trim() || "General",
          side: recipientSide,
          pax: recipientPax,
          note: customNote.trim(),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { guests: Guest[] };
        const created = data.guests[0];
        if (created) {
          setGeneratedGuest(created);
          onGuestCreated(created);
          onToast(
            lang === "km"
              ? `បានបង្កើតធៀបផ្ទាល់ខ្លួនសម្រាប់ ${created.name}`
              : `Personalized invite ready for ${created.name}`
          );
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = (text: string, type: "link" | "msg") => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(type);
    setTimeout(() => setCopiedKey(null), 2000);
    onToast(type === "link" ? "Personalized link copied!" : "Full message copied!");
  };

  const handleResetForAnother = () => {
    setGeneratedGuest(null);
    setRecipientName("");
    setRecipientPhone("");
    setCustomNote("");
  };

  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(
    personalUrl
  )}&text=${encodeURIComponent(formattedMessage)}`;

  const whatsappShareUrl = `https://wa.me/${recipientPhone.replace(
    /[^0-9]/g,
    ""
  )}?text=${encodeURIComponent(formattedMessage)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E8E2D8] bg-[#FDFBF7] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E8E2D8] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#A67C2E]">
              <Send className="h-3.5 w-3.5" />
              {lang === "km"
                ? "ផ្ញើធៀបឌីជីថលជូនអ្នកណាម្នាក់"
                : "SEND PERSONALIZED INVITATION"}
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-[#2D2A26]">
              {lang === "km"
                ? "ផ្ញើធៀបជូនភ្ញៀវ ឬបង្កើតតំណភ្ជាប់ផ្ទាល់ខ្លួន"
                : "Send Theap to a Specific Recipient"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#E8E2D8] bg-white p-2 text-[#6B6661] hover:text-[#2D2A26]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* Left: Recipient Form */}
          <form
            onSubmit={handleSaveAndGenerate}
            className="space-y-3.5 rounded-2xl border border-[#E8E2D8] bg-white p-4 lg:col-span-6"
          >
            <div>
              <label className="text-[11px] font-bold text-[#6B6661]">
                {lang === "km" ? "ជ្រើសរើសធៀបកម្មវិធី" : "Select Invitation Card"}
              </label>
              <select
                value={selectedSlug}
                onChange={(e) => {
                  setSelectedSlug(e.target.value);
                  setGeneratedGuest(null);
                }}
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-[#FAF6EE] px-3 py-2 text-xs font-bold"
              >
                {events.map((ev) => (
                  <option key={ev.slug} value={ev.slug}>
                    {lang === "km" ? ev.titleKm : ev.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#6B6661]">
                {lang === "km"
                  ? "ឈ្មោះអ្នកទទួល (នឹងបង្ហាញលើគម្របធៀប) *"
                  : "Recipient Name (Shown on Cover) *"}
              </label>
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => {
                  setRecipientName(e.target.value);
                  if (generatedGuest) setGeneratedGuest(null);
                }}
                placeholder="ឧ. លោក តារា និងភរិយា / Mr. Dara"
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] px-3.5 py-2.5 text-xs outline-none focus:border-[#A67C2E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-[#6B6661]">
                  {lang === "km" ? "លេខទូរស័ព្ទ / Telegram" : "Phone / WhatsApp"}
                </label>
                <input
                  type="text"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="012 345 678"
                  className="mt-1 w-full rounded-xl border border-[#E8E2D8] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#6B6661]">
                  {lang === "km" ? "តុ / ក្រុម" : "Table / Group"}
                </label>
                <input
                  type="text"
                  value={recipientGroup}
                  onChange={(e) => setRecipientGroup(e.target.value)}
                  placeholder="VIP Table 1"
                  className="mt-1 w-full rounded-xl border border-[#E8E2D8] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-[#6B6661]">
                  {lang === "km" ? "ភាគី / ប្រភេទភ្ញៀវ" : "Guest Side"}
                </label>
                <select
                  value={recipientSide}
                  onChange={(e) => setRecipientSide(e.target.value as GuestSide)}
                  className="mt-1 w-full rounded-xl border border-[#E8E2D8] px-3 py-2 text-xs"
                >
                  <option value="vip">VIP</option>
                  <option value="bride">Bride Side</option>
                  <option value="groom">Groom Side</option>
                  <option value="family">Family</option>
                  <option value="friend">Friend</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#6B6661]">
                  {lang === "km" ? "ចំនួនភ្ញៀវ (Pax)" : "Invited Pax"}
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={recipientPax}
                  onChange={(e) => setRecipientPax(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#E8E2D8] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#6B6661]">
                {lang === "km"
                  ? "សារផ្ទាល់ខ្លួនបន្ថែម (ជាជម្រើស)"
                  : "Personal Greeting Note (Optional)"}
              </label>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="សូមគោរពអញ្ជើញចូលរួមដោយក្ដីរីករាយ..."
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                disabled={saving || !recipientName.trim()}
                className="gold-gradient-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {saving
                  ? "..."
                  : lang === "km"
                    ? "រក្សាទុក & បង្កើត QR ផ្ញើ"
                    : "Save Guest & Generate QR"}
              </button>
              {generatedGuest && (
                <button
                  type="button"
                  onClick={handleResetForAnother}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E8E2D8] bg-[#FAF6EE] px-3.5 py-2.5 text-xs font-bold text-[#2D2A26]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {lang === "km" ? "ផ្ញើអ្នកផ្សេង" : "Another"}
                </button>
              )}
            </div>

            {/* Recently sent recipients for quick resend */}
            {eventRecipients.length > 0 && (
              <div className="border-t border-[#F3EFE8] pt-3">
                <div className="text-[11px] font-bold text-[#6B6661]">
                  {lang === "km" ? "ភ្ញៀវដែលបានបង្កើតថ្មីៗ៖" : "Quick Select Saved Guests:"}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {eventRecipients.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setGeneratedGuest(g);
                        setRecipientName(g.name);
                        setRecipientPhone(g.phone);
                        setRecipientGroup(g.group);
                        setRecipientSide(g.side);
                      }}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        generatedGuest?.id === g.id
                          ? "border-[#A67C2E] bg-[#FAF6EE] text-[#A67C2E]"
                          : "border-[#E8E2D8] bg-[#FDFBF7] text-[#2D2A26] hover:border-[#A67C2E]"
                      }`}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>

          {/* Right: Ready-to-Send Preview & Share Channels */}
          <div className="space-y-4 rounded-2xl border border-[#E8E2D8] bg-white p-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#2D2A26]">
                {lang === "km"
                  ? "ទម្រង់សារ និងតំណភ្ជាប់សម្រាប់ផ្ញើ"
                  : "Ready-to-Send Invite Preview"}
              </span>
              <div className="inline-flex rounded-full border border-[#E8E2D8] bg-[#FAF6EE] p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setMessageLang("km")}
                  className={`rounded-full px-2.5 py-1 ${
                    messageLang === "km" ? "bg-[#A67C2E] text-white" : "text-[#6B6661]"
                  }`}
                >
                  ខ្មែរ
                </button>
                <button
                  type="button"
                  onClick={() => setMessageLang("en")}
                  className={`rounded-full px-2.5 py-1 ${
                    messageLang === "en" ? "bg-[#A67C2E] text-white" : "text-[#6B6661]"
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            {/* Link Box */}
            <div className="rounded-xl border border-[#E6D5B3] bg-[#FDFBF7] p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#A67C2E]">
                {generatedGuest
                  ? `Personal QR Link (${generatedGuest.qrToken})`
                  : "Instant Personalized Link"}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="truncate text-[11px] text-[#2D2A26]">{personalUrl}</code>
                <button
                  type="button"
                  onClick={() => handleCopy(personalUrl, "link")}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#A67C2E] border border-[#E8E2D8]"
                >
                  {copiedKey === "link" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy
                </button>
              </div>
            </div>

            {/* Message Preview */}
            <div className="rounded-xl border border-[#E8E2D8] bg-[#FAF6EE]/60 p-3">
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#2D2A26]">
                {formattedMessage}
              </pre>
            </div>

            {/* Action Share Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleCopy(formattedMessage, "msg")}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E8E2D8] bg-white py-2 text-xs font-bold text-[#2D2A26] hover:border-[#A67C2E]"
              >
                {copiedKey === "msg" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#A67C2E]" />
                )}
                {lang === "km" ? "ចម្លងសារទាំងមូល" : "Copy Message"}
              </button>

              <a
                href={personalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E8E2D8] bg-white py-2 text-xs font-bold text-[#2D2A26] hover:border-[#A67C2E]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#A67C2E]" />
                {lang === "km" ? "បើកមើលជាភ្ញៀវ" : "Preview as Guest"}
              </a>

              <a
                href={telegramShareUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-sky-600 py-2.5 text-xs font-bold text-white hover:bg-sky-700"
              >
                <Send className="h-3.5 w-3.5" />
                Telegram
              </a>

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>

            {/* Recipient QR Pass if saved */}
            {generatedGuest && (
              <div className="flex items-center justify-between rounded-2xl border border-[#E6D5B3] bg-[#FDFBF7] p-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#A67C2E]">
                    <QrCode className="h-4 w-4" />
                    {lang === "km" ? "QR ចូលរួមសម្រាប់ភ្ញៀវ" : "Guest Entrance QR Pass"}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-[#2D2A26]">
                    {generatedGuest.name}
                  </div>
                  <div className="font-mono text-[11px] text-[#6B6661]">
                    {generatedGuest.qrToken}
                  </div>
                </div>
                <QrCodeBox value={generatedGuest.qrToken} size={86} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

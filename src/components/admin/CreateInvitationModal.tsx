"use client";

import React, { useState } from "react";
import {
  EventCategoryId,
  InvitationEvent,
  Language,
  TemplatePreset,
} from "@/types/theap";
import { CATEGORY_META } from "@/lib/i18n";
import { Sparkles, X } from "lucide-react";

interface CreateInvitationModalProps {
  lang: Language;
  templates: TemplatePreset[];
  initialTemplateId?: string;
  onClose: () => void;
  onCreated: (event: InvitationEvent, nextAction: "builder" | "send" | "list") => void;
}

export function CreateInvitationModal({
  lang,
  templates,
  initialTemplateId,
  onClose,
  onCreated,
}: CreateInvitationModalProps) {
  const defaultTpl =
    templates.find((t) => t.id === initialTemplateId) || templates[0];

  const [category, setCategory] = useState<EventCategoryId>(
    defaultTpl?.category || "wedding"
  );
  const [templateId, setTemplateId] = useState<string>(
    defaultTpl?.id || "tpl-t01"
  );
  const [titleEn, setTitleEn] = useState("");
  const [titleKm, setTitleKm] = useState("");
  const [slug, setSlug] = useState("");
  const [monogram, setMonogram] = useState("");
  const [hostPrimaryEn, setHostPrimaryEn] = useState("");
  const [hostPrimaryKm, setHostPrimaryKm] = useState("");
  const [hostSecondaryEn, setHostSecondaryEn] = useState("");
  const [hostSecondaryKm, setHostSecondaryKm] = useState("");
  const [parentsLeftKm, setParentsLeftKm] = useState("");
  const [parentsRightKm, setParentsRightKm] = useState("");
  const [eventDate, setEventDate] = useState("2027-04-15");
  const [eventTime, setEventTime] = useState("17:00");
  const [venueNameEn, setVenueNameEn] = useState("");
  const [venueNameKm, setVenueNameKm] = useState("");
  const [addressEn, setAddressEn] = useState("");
  const [mapUrl, setMapUrl] = useState("");
  const [khqrBankName, setKhqrBankName] = useState("ABA Bank / Bakong KHQR");
  const [khqrAccountName, setKhqrAccountName] = useState("");
  const [khqrAccountNumber, setKhqrAccountNumber] = useState("");
  const [greetingKm, setGreetingKm] = useState("");
  const [greetingEn, setGreetingEn] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleTemplateChange = (id: string) => {
    setTemplateId(id);
    const tpl = templates.find((t) => t.id === id);
    if (tpl) setCategory(tpl.category);
  };

  const handleSubmit = async (
    e: React.FormEvent,
    nextAction: "builder" | "send" | "list"
  ) => {
    e.preventDefault();
    if (!titleEn.trim() && !titleKm.trim()) {
      setError(
        lang === "km"
          ? "សូមបញ្ចូលចំណងជើងកម្មវិធីយ៉ាងតិចមួយ"
          : "Please enter at least an English or Khmer event title."
      );
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const tpl = templates.find((t) => t.id === templateId) || templates[0];
      const isoDate = `${eventDate || "2027-04-15"}T${eventTime || "17:00"}:00+07:00`;
      const formattedDateEn = new Date(isoDate).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const autoMonogram =
        monogram.trim() ||
        [hostPrimaryEn, hostSecondaryEn]
          .filter(Boolean)
          .map((s) => s.trim()[0]?.toUpperCase())
          .join(" & ") ||
        "E & T";

      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slug.trim() || undefined,
          category,
          templateId: tpl?.id || "tpl-t01",
          theme: tpl?.theme || "khmer-royal-gold",
          accentColor: tpl?.accentColor || "#A67C2E",
          titleEn: titleEn.trim() || titleKm.trim(),
          titleKm: titleKm.trim() || titleEn.trim(),
          monogram: autoMonogram,
          hostPrimaryEn: hostPrimaryEn.trim() || "Host One",
          hostPrimaryKm: hostPrimaryKm.trim() || hostPrimaryEn.trim() || "ម្ចាស់កម្មវិធីទី១",
          hostSecondaryEn: hostSecondaryEn.trim(),
          hostSecondaryKm: hostSecondaryKm.trim() || hostSecondaryEn.trim(),
          parentsLeftKm: parentsLeftKm.trim() || "គ្រួសារម្ចាស់កម្មវិធី",
          parentsRightKm: parentsRightKm.trim() || "ភ្ញៀវកិត្តិយស",
          eventDateISO: isoDate,
          displayDateEn: `${formattedDateEn} • ${eventTime}`,
          displayDateKm: `ថ្ងៃទី ${eventDate} • ម៉ោង ${eventTime}`,
          venueNameEn: venueNameEn.trim() || "Phnom Penh Convention Hall",
          venueNameKm: venueNameKm.trim() || venueNameEn.trim() || "មជ្ឈមណ្ឌលភ្នំពេញ",
          addressEn: addressEn.trim() || "Phnom Penh, Cambodia",
          addressKm: addressEn.trim() || "រាជធានីភ្នំពេញ កម្ពុជា",
          mapUrl:
            mapUrl.trim() ||
            `https://maps.google.com/?q=${encodeURIComponent(
              venueNameEn.trim() || "Phnom Penh"
            )}`,
          khqrBankName: khqrBankName.trim() || "ABA / Bakong KHQR",
          khqrAccountName: khqrAccountName.trim() || hostPrimaryEn.trim() || "HOST ACCOUNT",
          khqrAccountNumber: khqrAccountNumber.trim() || "001 234 567",
          greetingKm:
            greetingKm.trim() ||
            "សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសចូលរួមអបអរសាទរក្នុងកម្មវិធីសិរីមង្គលរបស់យើងខ្ញុំ។",
          greetingEn:
            greetingEn.trim() ||
            "Together with our families, we joyfully invite you to celebrate this special occasion.",
        }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Failed to create invitation.");
        return;
      }

      const data = (await res.json()) as { event: InvitationEvent };
      onCreated(data.event, nextAction);
    } catch {
      setError("Network error while creating invitation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E8E2D8] bg-[#FDFBF7] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E8E2D8] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#A67C2E]">
              <Sparkles className="h-3.5 w-3.5" />
              {lang === "km" ? "បង្កើតធៀបអញ្ជើញថ្មី" : "NEW DIGITAL THEAP"}
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-[#2D2A26]">
              {lang === "km"
                ? "បង្កើត Invitation Theap ថ្មី"
                : "Create Digital Invitation"}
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

        <form onSubmit={(e) => handleSubmit(e, "send")} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {/* Category & Template */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ប្រភេទកម្មវិធី" : "Event Category"}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategoryId)}
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2.5 text-xs font-semibold"
              >
                {(Object.keys(CATEGORY_META) as EventCategoryId[]).map((catId) => (
                  <option key={catId} value={catId}>
                    {lang === "km"
                      ? `${CATEGORY_META[catId].nameKm} (${CATEGORY_META[catId].nameEn})`
                      : `${CATEGORY_META[catId].nameEn} — ${CATEGORY_META[catId].nameKm}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ជ្រើសរើសគំរូធៀប" : "Design Template"}
              </label>
              <select
                value={templateId}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2.5 text-xs font-semibold"
              >
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.code} — {tpl.nameEn} ({tpl.nameKm})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Titles */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ចំណងជើងកម្មវិធី (ខ្មែរ) *" : "Event Title (Khmer)"}
              </label>
              <input
                type="text"
                value={titleKm}
                onChange={(e) => setTitleKm(e.target.value)}
                placeholder="ឧ. សិរីមង្គលអាពាហ៍ពិពាហ៍ សុខា & តារា"
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#A67C2E]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ចំណងជើងកម្មវិធី (អង់គ្លេស) *" : "Event Title (English) *"}
              </label>
              <input
                type="text"
                required={!titleKm.trim()}
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g. Sokha & Dara Wedding"
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#A67C2E]"
              />
            </div>
          </div>

          {/* Couple / Hosts */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ឈ្មោះកូនកំលោះ / ម្ចាស់កម្មវិធី ១" : "Groom / Host 1 (EN & KM)"}
              </label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={hostPrimaryEn}
                  onChange={(e) => setHostPrimaryEn(e.target.value)}
                  placeholder="Sokha (EN)"
                  className="rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={hostPrimaryKm}
                  onChange={(e) => setHostPrimaryKm(e.target.value)}
                  placeholder="សុខា (KM)"
                  className="rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ឈ្មោះកូនក្រមុំ / ម្ចាស់កម្មវិធី ២" : "Bride / Host 2 (EN & KM)"}
              </label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={hostSecondaryEn}
                  onChange={(e) => setHostSecondaryEn(e.target.value)}
                  placeholder="Dara (EN)"
                  className="rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={hostSecondaryKm}
                  onChange={(e) => setHostSecondaryKm(e.target.value)}
                  placeholder="តារា (KM)"
                  className="rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Parents & Monogram / Slug */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-bold text-[#6B6661]">Monogram</label>
              <input
                type="text"
                value={monogram}
                onChange={(e) => setMonogram(e.target.value)}
                placeholder="S & D"
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ថ្ងៃប្រារព្ធពិធី" : "Event Date"}
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ម៉ោង" : "Start Time"}
              </label>
              <input
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Venue & Slug */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ទីតាំងកម្មវិធី (ខ្មែរ)" : "Venue Name (Khmer)"}
              </label>
              <input
                type="text"
                value={venueNameKm}
                onChange={(e) => setVenueNameKm(e.target.value)}
                placeholder="មជ្ឈមណ្ឌលជ្រោយចង្វារ"
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ទីតាំងកម្មវិធី (អង់គ្លេស)" : "Venue Name (English)"}
              </label>
              <input
                type="text"
                value={venueNameEn}
                onChange={(e) => setVenueNameEn(e.target.value)}
                placeholder="Chroy Changvar Convention Center"
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "តំណភ្ជាប់ Slug ផ្ទាល់ខ្លួន" : "Custom URL Slug (optional)"}
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="sokha-dara-wedding"
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">Google Maps URL</label>
              <input
                type="text"
                value={mapUrl}
                onChange={(e) => setMapUrl(e.target.value)}
                placeholder="https://maps.google.com/?q=..."
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Parents & KHQR */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "មាតាបិតាខាងប្រុស" : "Parents Side A (KM)"}
              </label>
              <input
                type="text"
                value={parentsLeftKm}
                onChange={(e) => setParentsLeftKm(e.target.value)}
                placeholder="លោក ... និងលោកស្រី ..."
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "មាតាបិតាខាងស្រី" : "Parents Side B (KM)"}
              </label>
              <input
                type="text"
                value={parentsRightKm}
                onChange={(e) => setParentsRightKm(e.target.value)}
                placeholder="លោក ... និងលោកស្រី ..."
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">KHQR Bank / Name</label>
              <input
                type="text"
                value={khqrAccountName}
                onChange={(e) => setKhqrAccountName(e.target.value)}
                placeholder="Account Holder Name"
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                KHQR Account Number
              </label>
              <input
                type="text"
                value={khqrAccountNumber}
                onChange={(e) => setKhqrAccountNumber(e.target.value)}
                placeholder="001 234 567"
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Greeting */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ពាក្យគោរពអញ្ជើញ (ខ្មែរ)" : "Greeting (Khmer)"}
              </label>
              <textarea
                rows={2}
                value={greetingKm}
                onChange={(e) => setGreetingKm(e.target.value)}
                placeholder="សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស..."
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#6B6661]">
                {lang === "km" ? "ពាក្យគោរពអញ្ជើញ (អង់គ្លេស)" : "Greeting (English)"}
              </label>
              <textarea
                rows={2}
                value={greetingEn}
                onChange={(e) => setGreetingEn(e.target.value)}
                placeholder="We joyfully invite you to celebrate..."
                className="mt-1 w-full rounded-xl border border-[#E8E2D8] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E8E2D8] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#E8E2D8] bg-white px-4 py-2 text-xs font-bold text-[#6B6661]"
            >
              {lang === "km" ? "បោះបង់" : "Cancel"}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={(e) => handleSubmit(e, "builder")}
              className="rounded-full border border-[#A67C2E] bg-[#FAF6EE] px-4 py-2 text-xs font-bold text-[#A67C2E] hover:bg-[#EFE4CF] disabled:opacity-60"
            >
              {lang === "km" ? "បង្កើត & កែសម្រួលលម្អិត" : "Create & Edit Card"}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="gold-gradient-btn rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-60"
            >
              {submitting
                ? "..."
                : lang === "km"
                  ? "បង្កើត & ផ្ញើជូនភ្ញៀវភ្លាម"
                  : "Create & Send to Guest"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  Menu,
  MessageSquare,
  Minus,
  Phone,
  Search,
  Star,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

const NAV_LINKS = [
  "Home",
  "Floor Plans",
  "Fee Guide",
  "Photos",
  "Amenities",
  "Neighborhood",
  "FAQs",
];

const HERO_IMAGES = [
  {
    src: "https://medialibrarycfo.entrata.com/2695/MLv3/9/36/2024/11/06/031139/672be99b3a8999.86337961640.jpg",
    alt: "Illuminated apartment courtyard with string lights and lush greenery",
  },
  {
    src: "https://medialibrarycfo.entrata.com/2695/MLv3/9/36/2024/11/06/031217/672be9c0c3f258.80871714243.jpg",
    alt: "Elegant apartment complex with illuminated outdoor pool",
  },
  {
    src: "https://medialibrarycfo.entrata.com/2695/MLv3/9/36/2024/11/06/031252/672be9e3f10b17.20023339902.jpg",
    alt: "Sleek kitchen with stainless steel appliances",
  },
];

const LOGO_SVG =
  "https://medialibrarycf.entrata.com/2695/MLv3/9/36/2025/08/15/010236/689f83f71a407354.svg";

const ABOUT_IMAGE =
  "https://medialibrarycfo.entrata.com/2695/MLv3/9/36/2024/11/06/031519/672bea76e1c986.87378379333.jpg";

const KITCHEN_IMAGE =
  "https://medialibrarycfo.entrata.com/2695/MLv3/9/36/2024/11/06/025936/672be6c88a7602.88986443778.jpg";

const REVIEW_IMAGE =
  "https://medialibrarycfo.entrata.com/2695/MLv3/9/36/2024/11/06/031217/672be9c0c3f258.80871714243.jpg";

const RATING_IMAGE =
  "https://medialibrarycfo.entrata.com/2695/MLv3/9/36/2024/11/06/031139/672be99b3a8999.86337961640.jpg";

const REVIEWS = [
  {
    date: "Oct 20, 2026",
    stars: 5,
    text: "Wonderful community, clean grounds, work orders handled on time, clear communication and very pet...",
  },
  {
    date: "Sep 15, 2026",
    stars: 5,
    text: "Great location, friendly staff, and beautiful amenities. I love living here and would recommend it...",
  },
  {
    date: "Aug 3, 2026",
    stars: 4,
    text: "Really enjoy the renovated apartments. The new countertops and floors look amazing. Pool area is...",
  },
];

/* ------------------------------------------------------------------ */
/*  HELPER COMPONENTS                                                  */
/* ------------------------------------------------------------------ */

function Stars({ count, size = 16 }: { count: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={i < count ? "fill-amber-400 text-amber-400" : "text-gray-500"}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SCHEDULE-A-TOUR WIDGET                                             */
/* ------------------------------------------------------------------ */

const TOUR_TYPES = [
  {
    id: "agent",
    label: "Agent-Accompanied",
    desc: "Please schedule a tour for a team member to tour the property with you.",
  },
  {
    id: "virtual",
    label: "Virtual",
    desc: "Schedule a time for a virtual tour with a leasing agent who will walk you through the property and answer any questions you may have.",
  },
  {
    id: "self",
    label: "Self-Guided",
    desc: "Tour the property at your own pace. You'll receive a code to access the community and select units.",
  },
];

const TIME_SLOTS_MORNING = [
  "10:00 - 10:30",
  "10:30 - 11:00",
  "11:00 - 11:30",
  "11:30 - 12:00",
];
const TIME_SLOTS_AFTERNOON = [
  "12:00 - 12:30",
  "1:00 - 1:30",
  "1:30 - 2:00",
  "2:00 - 2:30",
  "3:00 - 3:30",
];

const HOW_HEARD_OPTIONS = [
  "Internet Search",
  "Social Media",
  "Friend or Family",
  "Drive By",
  "Apartment Listing Site",
  "Other",
];

function getDaysPage(startDate: Date) {
  const days: Date[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    days.push(d);
  }
  return days;
}

const SHORT_DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTH = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatDateRange(days: Date[]) {
  const first = days[0];
  const last = days[days.length - 1];
  const m1 = SHORT_MONTH[first.getMonth()];
  const m2 = SHORT_MONTH[last.getMonth()];
  const y1 = first.getFullYear();
  const y2 = last.getFullYear();
  if (m1 === m2 && y1 === y2) {
    return `${m1} ${first.getDate()}, ${y1} - ${m1} ${last.getDate()}, ${y1}`;
  }
  return `${m1} ${first.getDate()}, ${y1} - ${m2} ${last.getDate()}, ${y2}`;
}

function isToday(d: Date) {
  const now = new Date();
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
}

type TourStep = "type" | "datetime" | "contact" | "schedule" | "confirm";

function ScheduleTourWidget({
  open,
  onClose,
  simulateIdvFail = false,
}: {
  open: boolean;
  onClose: () => void;
  simulateIdvFail?: boolean;
}) {
  const [minimized, setMinimized] = useState(false);
  const [step, setStep] = useState<TourStep>("type");
  const [tourType, setTourType] = useState<string | null>(null);

  /* Day & time state */
  const [pageOffset, setPageOffset] = useState(0);
  const baseDate = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const daysPage = useMemo(() => {
    const start = new Date(baseDate);
    start.setDate(start.getDate() + pageOffset * 5);
    return getDaysPage(start);
  }, [baseDate, pageOffset]);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [period, setPeriod] = useState<"morning" | "afternoon">("morning");
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  /* Contact form state */
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [howHeard, setHowHeard] = useState("");
  const [showHowHeardDrop, setShowHowHeardDrop] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  /* Plaid identity verification state (self-guided only) */
  const [idvStatus, setIdvStatus] = useState<
    "idle" | "loading" | "verifying" | "verified" | "failed"
  >("idle");
  const [idvStep, setIdvStep] = useState(0);
  const [idvCountry, setIdvCountry] = useState("United States");
  const [idvPhone, setIdvPhone] = useState("");
  const [idvDob, setIdvDob] = useState("");
  const [idvRemember, setIdvRemember] = useState<boolean | null>(null);

  /* Reset on open */
  useEffect(() => {
    if (open) {
      setStep("type");
      setTourType(null);
      setSelectedDay(null);
      setSelectedTime(null);
      setPageOffset(0);
      setPeriod("morning");
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setHowHeard("");
      setSubmitted(false);
      setMinimized(false);
      setIdvStatus("idle");
      setIdvStep(0);
      setIdvCountry("United States");
      setIdvPhone("");
      setIdvDob("");
      setIdvRemember(null);
    }
  }, [open]);

  if (!open) return null;

  const title =
    step === "type"
      ? "Tour Type"
      : step === "datetime"
        ? "Day & Time Picker"
        : step === "contact"
          ? "Contact Form"
          : step === "schedule"
            ? "Schedule a Tour"
            : "Confirmation";

  const stepLabel =
    step === "datetime"
      ? "Step 1/3"
      : step === "contact"
        ? "Step 2/3"
        : step === "schedule"
          ? "Step 3/3"
          : null;

  const canGoBack = step !== "type";

  function goBack() {
    if (step === "datetime") setStep("type");
    else if (step === "contact") setStep("datetime");
    else if (step === "schedule") setStep("contact");
    else if (step === "confirm") setStep("schedule");
  }

  const contactValid =
    firstName.trim() && lastName.trim() && email.trim() && howHeard;

  return (
    <div className="fixed top-16 right-4 z-[60] w-[320px] shadow-2xl rounded-lg overflow-hidden border border-gray-200 bg-white text-[#1a1a1a] text-sm flex flex-col">
      {/* ---- Header bar ---- */}
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-200 bg-white">
        {canGoBack && (
          <button
            onClick={goBack}
            className="text-gray-600 hover:text-gray-900 transition"
            aria-label="Back"
          >
            <ArrowLeft size={16} />
          </button>
        )}
        <span className="font-semibold text-sm flex-1 truncate">
          {title}
          {stepLabel && (
            <span className="font-normal text-gray-500 ml-1.5 text-xs">
              - {stepLabel}
            </span>
          )}
        </span>
        <button
          onClick={() => setMinimized(!minimized)}
          className="text-gray-400 hover:text-gray-700 transition p-0.5"
          aria-label="Minimize"
        >
          <Minus size={15} />
        </button>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-700 transition p-0.5"
          aria-label="Close"
        >
          <X size={15} />
        </button>
      </div>

      {/* ---- Body (collapsible) ---- */}
      {!minimized && (
        <div className="flex flex-col max-h-[520px] overflow-y-auto">
          {/* ======== STEP: Tour Type ======== */}
          {step === "type" && (
            <div className="p-4 space-y-3">
              <p className="text-gray-600 text-xs">
                Which type of tour would you like to schedule?
              </p>
              {TOUR_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTourType(t.id);
                    setStep("datetime");
                  }}
                  className={`w-full text-left border rounded-lg p-3.5 transition ${
                    tourType === t.id
                      ? "border-gray-900 bg-gray-50"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <span className="font-semibold text-sm block mb-1">
                    {t.label}
                  </span>
                  <span className="text-xs text-gray-500 leading-snug block">
                    {t.desc}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* ======== STEP: Day & Time Picker ======== */}
          {step === "datetime" && (
            <div className="p-4 space-y-4">
              <p className="text-gray-600 text-xs">
                Select from available days &amp; times
              </p>

              {/* Date range + pagination */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#8a6d50] font-medium">
                  {formatDateRange(daysPage)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPageOffset((p) => Math.max(0, p - 1))}
                    disabled={pageOffset === 0}
                    className="text-gray-400 hover:text-gray-700 disabled:opacity-30 transition"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    onClick={() => setPageOffset((p) => p + 1)}
                    className="text-gray-400 hover:text-gray-700 transition"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              {/* Day columns */}
              <div className="grid grid-cols-5 gap-1.5">
                {daysPage.map((d) => {
                  const sel =
                    selectedDay &&
                    d.getDate() === selectedDay.getDate() &&
                    d.getMonth() === selectedDay.getMonth();
                  return (
                    <button
                      key={d.toISOString()}
                      onClick={() => {
                        setSelectedDay(d);
                        setSelectedTime(null);
                      }}
                      className={`flex flex-col items-center py-2.5 rounded-md border text-xs transition ${
                        sel
                          ? "bg-[#5b9bd5] text-white border-[#5b9bd5]"
                          : "border-gray-200 hover:border-gray-400 text-gray-700"
                      }`}
                    >
                      <span className="font-medium text-[11px]">
                        {isToday(d) ? "Today" : SHORT_DOW[d.getDay()]}
                      </span>
                      <span className="text-base font-semibold mt-0.5">
                        {d.getDate()}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Page dots */}
              <div className="flex justify-center gap-1.5 pt-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full ${
                      i === pageOffset ? "bg-[#8a6d50]" : "bg-gray-300"
                    }`}
                  />
                ))}
              </div>

              {/* Time slots (only when day selected) */}
              {selectedDay && (
                <>
                  {/* Morning / Afternoon toggle */}
                  <div className="flex rounded-md border border-gray-200 overflow-hidden">
                    <button
                      onClick={() => {
                        setPeriod("morning");
                        setSelectedTime(null);
                      }}
                      className={`flex-1 py-2 text-xs font-medium transition ${
                        period === "morning"
                          ? "bg-[#3a3a3a] text-white"
                          : "bg-white text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      Morning
                    </button>
                    <button
                      onClick={() => {
                        setPeriod("afternoon");
                        setSelectedTime(null);
                      }}
                      className={`flex-1 py-2 text-xs font-medium transition ${
                        period === "afternoon"
                          ? "bg-[#3a3a3a] text-white"
                          : "bg-white text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      Afternoon
                    </button>
                  </div>

                  {/* Slots grid */}
                  <div className="flex flex-wrap gap-2">
                    {(period === "morning"
                      ? TIME_SLOTS_MORNING
                      : TIME_SLOTS_AFTERNOON
                    ).map((slot) => (
                      <button
                        key={slot}
                        onClick={() => setSelectedTime(slot)}
                        className={`px-3 py-2 rounded border text-xs transition ${
                          selectedTime === slot
                            ? "bg-[#5b9bd5] text-white border-[#5b9bd5]"
                            : "border-gray-300 text-gray-700 hover:border-gray-500"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* NEXT button */}
              <button
                disabled={!selectedDay || !selectedTime}
                onClick={() => setStep("contact")}
                className="w-full bg-[#8a6d50] hover:bg-[#7a5e44] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold tracking-wider uppercase py-3 rounded transition"
              >
                Next
              </button>
            </div>
          )}

          {/* ======== STEP: Contact Form ======== */}
          {step === "contact" && (
            <div className="p-4 space-y-4">
              <p className="text-gray-600 text-xs">
                Please fill out contact information
              </p>
              <p className="text-xs">
                <span className="text-red-500">*</span>{" "}
                <span className="text-gray-400">indicates a required field</span>
              </p>

              {/* Name row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-gray-500">
                    First Name<span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full border-b border-gray-300 focus:border-[#8a6d50] outline-none py-1.5 text-sm bg-transparent"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-gray-500">
                    Last Name<span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full border-b border-gray-300 focus:border-[#8a6d50] outline-none py-1.5 text-sm bg-transparent"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-[11px] text-gray-500">
                  Email address<span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-b border-gray-300 focus:border-[#8a6d50] outline-none py-1.5 text-sm bg-transparent"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="text-[11px] text-gray-500">
                  Phone <span className="text-gray-400">optional</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border-b border-gray-300 focus:border-[#8a6d50] outline-none py-1.5 text-sm bg-transparent"
                />
              </div>

              {/* How did you hear about us */}
              <div className="relative">
                <label className="text-[11px] text-gray-500">
                  How did you hear about us?
                  <span className="text-red-500">*</span>
                </label>
                <button
                  onClick={() => setShowHowHeardDrop(!showHowHeardDrop)}
                  className="w-full flex items-center justify-between border-b border-gray-300 py-1.5 text-sm text-left"
                >
                  <span className={howHeard ? "text-gray-900" : "text-gray-400"}>
                    {howHeard || "Select..."}
                  </span>
                  <ChevronDown size={14} className="text-gray-400" />
                </button>
                {showHowHeardDrop && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded shadow-lg z-10 max-h-40 overflow-y-auto">
                    {HOW_HEARD_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setHowHeard(opt);
                          setShowHowHeardDrop(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-gray-100 transition"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Legal text */}
              <p className="text-[10px] text-gray-400 leading-relaxed">
                If you provide your phone number, you agree to receive marketing
                messages (including using an autodialer or artificial/prerecorded
                voice) about our properties at the number you provided, and you
                agree to our{" "}
                <a href="#" className="underline">
                  Terms
                </a>{" "}
                and{" "}
                <a href="#" className="underline">
                  Privacy Policy
                </a>
                . Consent is not a condition of purchase. Text HELP for info and
                STOP to cancel. Message frequency varies. Message and data rates
                may apply.
              </p>

              {/* NEXT button */}
              <button
                disabled={!contactValid}
                onClick={() => {
                  setSubmitted(true);
                  if (contactValid) setStep("schedule");
                }}
                className="w-full bg-[#8a6d50] hover:bg-[#7a5e44] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold tracking-wider uppercase py-3 rounded transition"
              >
                Next
              </button>

              {submitted && !contactValid && (
                <p className="text-red-500 text-[11px]">
                  Complete the required fields to continue.
                </p>
              )}
            </div>
          )}

          {/* ======== STEP: Schedule a Tour (summary) ======== */}
          {step === "schedule" && (
            <div className="p-4 space-y-4">
              <h3 className="font-semibold text-sm">
                {TOUR_TYPES.find((t) => t.id === tourType)?.label}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed border-l-2 border-gray-200 pl-3">
                {TOUR_TYPES.find((t) => t.id === tourType)?.desc}
              </p>

              {/* ---- Plaid Identity Verification (Self-Guided only) ---- */}
              {tourType === "self" && (
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  {/* IDV header bar */}
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border-b border-gray-200">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#111]" fill="currentColor">
                      <path d="M20.33 6.55 13.1 2.14a2.2 2.2 0 0 0-2.2 0L3.67 6.55A2.2 2.2 0 0 0 2.57 8.5v8.42c0 .78.42 1.5 1.1 1.89l7.23 4.41a2.2 2.2 0 0 0 2.2 0l7.23-4.41a2.19 2.19 0 0 0 1.1-1.89V8.5c0-.78-.42-1.5-1.1-1.95Z" />
                    </svg>
                    <span className="text-xs font-semibold text-gray-800">Identity Verification</span>
                    <span className="text-[10px] text-gray-400 ml-auto">powered by Plaid</span>
                  </div>

                  {/* IDV body — multi-screen Plaid simulation */}
                  <div className="bg-white">

                    {/* --- Screen 0: Welcome / Intro --- */}
                    {idvStatus === "idle" && (
                      <div className="p-5 space-y-4">
                        <div className="flex justify-center">
                          <div className="w-14 h-14 rounded-full bg-[#ef4444] flex items-center justify-center">
                            <svg viewBox="0 0 24 24" className="w-7 h-7" fill="white">
                              <path d="M20.33 6.55 13.1 2.14a2.2 2.2 0 0 0-2.2 0L3.67 6.55A2.2 2.2 0 0 0 2.57 8.5v8.42c0 .78.42 1.5 1.1 1.89l7.23 4.41a2.2 2.2 0 0 0 2.2 0l7.23-4.41a2.19 2.19 0 0 0 1.1-1.89V8.5c0-.78-.42-1.5-1.1-1.95Z" />
                            </svg>
                          </div>
                        </div>
                        <div className="text-center">
                          <h4 className="text-sm font-bold text-gray-900">To continue, we need to verify your identity</h4>
                        </div>
                        <div className="space-y-3 text-xs text-gray-600">
                          <div className="flex gap-2.5">
                            <span className="text-[#ef4444] mt-0.5">⚡</span>
                            <div>
                              <p className="font-semibold text-gray-800">Fast and secure</p>
                              <p className="text-[11px] text-gray-500">The process usually takes just a few minutes and is encrypted.</p>
                            </div>
                          </div>
                          <div className="flex gap-2.5">
                            <span className="text-[#ef4444] mt-0.5">🔒</span>
                            <div>
                              <p className="font-semibold text-gray-800">How we verify you</p>
                              <p className="text-[11px] text-gray-500">Our identity verification provider carefully checks your identity and consent. For more info, see their Privacy Statement.</p>
                            </div>
                          </div>
                        </div>
                        <p className="text-[9px] text-gray-400 text-center">
                          By continuing, I agree to the <span className="underline">Entrata Privacy Policy</span>
                        </p>
                        <button
                          onClick={() => {
                            setIdvStatus("loading");
                            setTimeout(() => { setIdvStatus("verifying"); setIdvStep(0); }, 1200);
                          }}
                          className="w-full bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-semibold py-3 rounded-lg transition"
                        >
                          Continue
                        </button>
                      </div>
                    )}

                    {/* --- Loading spinner --- */}
                    {idvStatus === "loading" && (
                      <div className="p-8 text-center space-y-3">
                        <div className="w-8 h-8 mx-auto border-2 border-gray-200 border-t-[#ef4444] rounded-full animate-spin" />
                        <p className="text-xs text-gray-500">Connecting to Plaid…</p>
                      </div>
                    )}

                    {/* --- Verifying screens --- */}
                    {idvStatus === "verifying" && (
                      <div className="p-5 space-y-4">
                        {/* Top label */}
                        <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Basic info needed</p>

                        {/* Screen 1: Where do you live? */}
                        {idvStep === 0 && (
                          <>
                            <div>
                              <h4 className="text-sm font-bold text-gray-900 mb-1">Where do you live?</h4>
                              <p className="text-[11px] text-gray-500">This information is required by our verification provider.</p>
                            </div>
                            <div>
                              <label className="text-[11px] font-medium text-gray-700 mb-1 block">Country</label>
                              <select
                                value={idvCountry}
                                onChange={(e) => setIdvCountry(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#ef4444]"
                              >
                                <option>United States</option>
                                <option>Canada</option>
                                <option>United Kingdom</option>
                                <option>Other</option>
                              </select>
                            </div>
                          </>
                        )}

                        {/* Screen 2: Phone number */}
                        {idvStep === 1 && (
                          <>
                            <div>
                              <h4 className="text-sm font-bold text-gray-900 mb-1">Phone number</h4>
                              <p className="text-[11px] text-gray-500">We&apos;ll text a one-time code to verify your phone number.</p>
                            </div>
                            <div className="flex border border-gray-300 rounded-lg overflow-hidden focus-within:border-[#ef4444]">
                              <div className="flex items-center gap-1 px-3 bg-gray-50 border-r border-gray-200 text-xs text-gray-600 shrink-0">
                                <span>🇺🇸</span>
                                <span>+1</span>
                              </div>
                              <input
                                type="tel"
                                value={idvPhone}
                                onChange={(e) => setIdvPhone(e.target.value)}
                                placeholder="(000) 000-0000"
                                className="flex-1 px-3 py-2.5 text-xs text-gray-800 focus:outline-none"
                              />
                            </div>
                          </>
                        )}

                        {/* Screen 3: Date of birth */}
                        {idvStep === 2 && (
                          <>
                            <div>
                              <h4 className="text-sm font-bold text-gray-900 mb-1">Date of birth</h4>
                              <p className="text-[11px] text-gray-500">Required for identity verification.</p>
                            </div>
                            <div className="flex justify-center">
                              <input
                                type="date"
                                value={idvDob}
                                onChange={(e) => setIdvDob(e.target.value)}
                                className="border border-gray-300 rounded-lg px-4 py-3 text-lg text-gray-800 text-center focus:outline-none focus:border-[#ef4444] w-full"
                              />
                            </div>
                          </>
                        )}

                        {/* Screen 4: Selfie — camera preview */}
                        {idvStep === 3 && (
                          <>
                            <div>
                              <h4 className="text-sm font-bold text-gray-900 mb-1">Selfie</h4>
                              <p className="text-[11px] text-gray-500">We need a quick selfie to match your photo ID.</p>
                            </div>
                            <div className="flex flex-col items-center gap-3">
                              <div className="w-28 h-28 rounded-full bg-gray-900 border-4 border-gray-200 flex items-center justify-center overflow-hidden">
                                <svg className="w-16 h-16 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0" />
                                </svg>
                              </div>
                              <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                                </svg>
                                Align your face with the frame
                              </div>
                            </div>
                          </>
                        )}

                        {/* Screen 5: Remember me */}
                        {idvStep === 4 && (
                          <>
                            <div>
                              <h4 className="text-sm font-bold text-gray-900 mb-1">Remember me next time?</h4>
                              <p className="text-[11px] text-gray-500">Learn more about Remember Me</p>
                            </div>
                            <div className="border border-[#ef4444] rounded-lg p-3 bg-red-50 space-y-2">
                              <p className="text-xs font-semibold text-gray-800">Remember me</p>
                              <p className="text-[10px] text-gray-500 leading-relaxed">
                                A linked token is registered to your account so that the same device can be recognized by Plaid and verification can be faster. For more information, see the Privacy Statement.
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                setIdvRemember(true);
                                setIdvStep(5);
                                setTimeout(() => setIdvStatus(simulateIdvFail ? "failed" : "verified"), 1200);
                              }}
                              className="w-full bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-semibold py-3 rounded-lg transition"
                            >
                              Remember me
                            </button>
                            <button
                              onClick={() => {
                                setIdvRemember(false);
                                setIdvStep(5);
                                setTimeout(() => setIdvStatus(simulateIdvFail ? "failed" : "verified"), 1200);
                              }}
                              className="w-full text-xs text-gray-500 hover:text-gray-700 py-1 transition"
                            >
                              Not now
                            </button>
                          </>
                        )}

                        {/* Screen 5: Processing... (brief) */}
                        {idvStep === 5 && (
                          <div className="py-6 text-center space-y-3">
                            <div className="w-8 h-8 mx-auto border-2 border-gray-200 border-t-[#ef4444] rounded-full animate-spin" />
                            <p className="text-xs text-gray-500">Verifying your identity…</p>
                          </div>
                        )}

                        {/* Progress dots (screens 0-4) */}
                        {idvStep <= 4 && (
                          <>
                            <button
                              onClick={() => {
                                if (idvStep < 4) {
                                  setIdvStep(idvStep + 1);
                                }
                              }}
                              className="w-full bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-semibold py-3 rounded-lg transition"
                              style={{ display: idvStep === 4 ? "none" : undefined }}
                            >
                              Continue
                            </button>
                            <div className="flex justify-center gap-1.5 pt-1">
                              {[0, 1, 2, 3, 4].map((i) => (
                                <div
                                  key={i}
                                  className={`w-1.5 h-1.5 rounded-full transition ${
                                    i === idvStep ? "bg-gray-800" : "bg-gray-300"
                                  }`}
                                />
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* --- Verified screen --- */}
                    {idvStatus === "verified" && (
                      <div className="p-5 text-center space-y-3">
                        <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Verification complete</p>
                        <div className="flex justify-center">
                          <div className="w-16 h-16 rounded-full border-2 border-[#ef4444] flex items-center justify-center">
                            <svg className="w-8 h-8 text-[#ef4444]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                            </svg>
                          </div>
                        </div>
                        <h4 className="text-sm font-bold text-gray-900">Successfully verified</h4>
                        <p className="text-[11px] text-gray-500">You&apos;re all set.</p>
                        <button
                          onClick={() => {/* already verified, button is decorative */}}
                          className="w-full bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-semibold py-3 rounded-lg transition"
                        >
                          Finish
                        </button>
                      </div>
                    )}

                    {/* --- Failed screen --- */}
                    {idvStatus === "failed" && (
                      <div className="p-5 text-center space-y-3">
                        <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Action required</p>
                        <div className="flex justify-center">
                          <div className="w-16 h-16 rounded-full border-2 border-[#ef4444] flex items-center justify-center">
                            <X size={28} className="text-[#ef4444]" />
                          </div>
                        </div>
                        <h4 className="text-sm font-bold text-gray-900">Unable to verify your identity</h4>
                        <p className="text-[11px] text-gray-500 leading-relaxed">
                          We were unable to verify your identity for a self-guided tour.
                          Please contact our leasing office to schedule an accompanied tour instead.
                        </p>
                        <div className="bg-gray-50 rounded-lg p-3 space-y-1">
                          <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Leasing Office</p>
                          <a
                            href="tel:+17373583885"
                            className="flex items-center justify-center gap-2 text-sm font-semibold text-[#8a6d50] hover:text-[#7a5e44] transition"
                          >
                            <Phone size={14} />
                            (737) 358-3885
                          </a>
                          <p className="text-[10px] text-gray-400">M–F 8am–6pm · S–Su 10am–6pm</p>
                        </div>
                        <button
                          onClick={() => {
                            setIdvStatus("idle");
                            setIdvStep(0);
                            setIdvPhone("");
                            setIdvDob("");
                            setIdvRemember(null);
                          }}
                          className="w-full bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-semibold py-3 rounded-lg transition"
                        >
                          Try again
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button
                onClick={() => setStep("confirm")}
                disabled={tourType === "self" && idvStatus !== "verified"}
                className="w-full bg-[#8a6d50] hover:bg-[#7a5e44] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold tracking-wider uppercase py-3 rounded transition"
              >
                Schedule Tour
              </button>

              {tourType === "self" && idvStatus !== "verified" && (
                <p className="text-[11px] text-gray-400 text-center">
                  Complete identity verification to schedule your tour.
                </p>
              )}
            </div>
          )}

          {/* ======== STEP: Confirmation ======== */}
          {step === "confirm" && (
            <div className="p-5 space-y-4 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-green-100 flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-base">Tour Scheduled!</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Your{" "}
                <span className="font-medium text-gray-700">
                  {tourType === "agent"
                  ? "agent-accompanied"
                  : tourType === "virtual"
                    ? "virtual"
                    : "self-guided"}
                </span>{" "}
                tour is booked for{" "}
                <span className="font-medium text-gray-700">
                  {selectedDay &&
                    `${SHORT_DOW[selectedDay.getDay()]}, ${SHORT_MONTH[selectedDay.getMonth()]} ${selectedDay.getDate()}`}
                </span>{" "}
                at{" "}
                <span className="font-medium text-gray-700">
                  {selectedTime}
                </span>
                .
              </p>
              <p className="text-xs text-gray-500">
                A confirmation has been sent to{" "}
                <span className="font-medium text-gray-700">{email}</span>.
              </p>
              <button
                onClick={onClose}
                className="w-full bg-[#8a6d50] hover:bg-[#7a5e44] text-white text-xs font-semibold tracking-wider uppercase py-3 rounded transition mt-2"
              >
                Done
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function KeysOnThirdPage() {
  /* Carousel */
  const [slide, setSlide] = useState(0);
  const prev = useCallback(
    () => setSlide((s) => (s === 0 ? HERO_IMAGES.length - 1 : s - 1)),
    []
  );
  const next = useCallback(
    () => setSlide((s) => (s === HERO_IMAGES.length - 1 ? 0 : s + 1)),
    []
  );

  useEffect(() => {
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [next]);

  /* Reviews */
  const [reviewIdx, setReviewIdx] = useState(0);

  /* Mobile nav */
  const [mobileNav, setMobileNav] = useState(false);

  /* Tour scheduler */
  const [tourOpen, setTourOpen] = useState(false);

  /* Demo controls */
  const [demoOpen, setDemoOpen] = useState(false);
  const [simulateIdvFail, setSimulateIdvFail] = useState(false);

  /* Date input */
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white font-sans">
      {/* ============================================================ */}
      {/*  TOP BAR                                                     */}
      {/* ============================================================ */}
      <div className="bg-[#1a1a1a] border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-2">
          {/* Contact icons (left) */}
          <div className="flex items-center gap-4">
            <button
              title="Schedule a Tour"
              className="text-white/70 hover:text-white transition"
              onClick={() => setTourOpen(true)}
            >
              <Calendar size={18} />
            </button>
            <button title="Text Us" className="text-white/70 hover:text-white transition">
              <MessageSquare size={18} />
            </button>
            <button title="Email Us" className="text-white/70 hover:text-white transition">
              <Mail size={18} />
            </button>
            <a
              href="tel:+17373583885"
              title="Call Us"
              className="text-white/70 hover:text-white transition"
            >
              <Phone size={18} />
            </a>
          </div>

          {/* Logo (center) */}
          <div className="absolute left-1/2 -translate-x-1/2">
            <img
              src={LOGO_SVG}
              alt="Keys on Third"
              className="h-10 w-auto brightness-0 invert"
            />
          </div>

          {/* Hamburger (mobile) */}
          <button
            className="md:hidden text-white/70 hover:text-white"
            onClick={() => setMobileNav(!mobileNav)}
          >
            {mobileNav ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div className="hidden md:block" /> {/* spacer */}
        </div>
      </div>

      {/* ============================================================ */}
      {/*  NAVIGATION                                                  */}
      {/* ============================================================ */}
      <nav className="bg-[#b08968] sticky top-0 z-50">
        {/* Desktop nav */}
        <ul className="hidden md:flex items-center justify-center gap-6 py-3 text-xs font-medium tracking-[0.15em] uppercase">
          {NAV_LINKS.map((link) => (
            <li key={link}>
              <a href="#" className="text-white hover:text-white/70 transition">
                {link}
              </a>
            </li>
          ))}
        </ul>

        {/* Mobile nav */}
        {mobileNav && (
          <ul className="md:hidden flex flex-col items-center gap-3 py-4 text-xs font-medium tracking-[0.15em] uppercase">
            {NAV_LINKS.map((link) => (
              <li key={link}>
                <a
                  href="#"
                  className="text-white hover:text-white/70 transition"
                  onClick={() => setMobileNav(false)}
                >
                  {link}
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>

      {/* ============================================================ */}
      {/*  HERO CAROUSEL                                               */}
      {/* ============================================================ */}
      <section className="relative w-full aspect-[16/9] max-h-[75vh] overflow-hidden">
        {HERO_IMAGES.map((img, i) => (
          <img
            key={i}
            src={img.src}
            alt={img.alt}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
              i === slide ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        {/* Logo overlay */}
        <div className="absolute inset-0 flex items-end justify-center pb-[18%] pointer-events-none">
          <div className="border-2 border-white/80 px-8 py-4 backdrop-blur-sm bg-black/20">
            <img
              src={LOGO_SVG}
              alt="Keys on Third"
              className="h-24 md:h-32 w-auto brightness-0 invert"
            />
          </div>
        </div>

        {/* Carousel controls */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 text-white/80 text-xs">
          <button onClick={prev} className="hover:text-white transition" aria-label="Previous slide">
            <ChevronLeft size={16} />
          </button>
          <span>
            {slide + 1} of {HERO_IMAGES.length}
          </span>
          <button onClick={next} className="hover:text-white transition" aria-label="Next slide">
            <ChevronRight size={16} />
          </button>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  WELCOME SECTION                                             */}
      {/* ============================================================ */}
      <section className="bg-[#1a1a1a] py-14 text-center px-4">
        <h2 className="text-3xl md:text-4xl font-serif italic mb-3">
          Welcome Home to Keys on Third
        </h2>
        <p className="text-white/60 italic text-sm max-w-xl mx-auto mb-8">
          Our beautiful apartments have quality options to make you feel at home.
        </p>

        {/* Move-in date + search */}
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <div className="relative">
            <input
              type="date"
              defaultValue={today}
              className="bg-transparent border border-white/30 rounded px-4 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#b08968] w-52"
            />
          </div>
          <button className="bg-[#b08968] hover:bg-[#9a7555] text-white text-sm font-medium tracking-wider uppercase px-6 py-2 rounded transition flex items-center gap-2">
            <Search size={14} />
            Search
          </button>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  ABOUT SECTION                                               */}
      {/* ============================================================ */}
      <section className="bg-[#242424] border-t border-b border-white/10">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2">
          {/* Image */}
          <div className="aspect-[4/3] md:aspect-auto overflow-hidden">
            <img
              src={ABOUT_IMAGE}
              alt="Chic urban courtyard with a dog enjoying the open space"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Copy */}
          <div className="flex flex-col justify-center px-8 md:px-14 py-12">
            <h1 className="text-2xl md:text-3xl font-serif italic mb-6">Your New Home Awaits</h1>
            <div className="text-white/70 text-sm leading-relaxed space-y-4">
              <p>
                Did someone say family and pet-friendly community? That&apos;s right, you heard us
                correctly. At Keys on Third, you and the ones you love are our top priority.
              </p>
              <p>
                With newly updated, roomy floor plans and stunning amenities, including a dog park
                and sensory playground for your kids, you&apos;ll feel right at home.
              </p>
              <p>
                Just minutes from the city, our family will have the time of their lives spending
                time in the pool or driving into town to catch a movie, walking along the river, or
                getting a bite to eat.
              </p>
              <p>
                There&apos;s nothing quite like a life at Keys on Third. Want to be among the first
                to enjoy the newly renovated apartments, with new granite countertops and hardwood
                floors? Connect with us today to check out your new home.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  RESIDENT LOGIN                                              */}
      {/* ============================================================ */}
      <section className="bg-[#1a1a1a] py-12 px-4 border-b border-white/10">
        <div className="max-w-3xl mx-auto flex flex-col md:flex-row items-center gap-6">
          <h2 className="text-2xl font-serif italic shrink-0">Resident</h2>
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <input
              type="email"
              placeholder="email"
              className="bg-transparent border border-white/30 rounded px-4 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#b08968] w-44"
            />
            <input
              type="password"
              placeholder="password"
              className="bg-transparent border border-white/30 rounded px-4 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#b08968] w-44"
            />
            <button className="bg-[#b08968] hover:bg-[#9a7555] text-white text-xs font-semibold tracking-wider uppercase px-5 py-2.5 rounded transition">
              Login
            </button>
          </div>
        </div>
        <div className="max-w-3xl mx-auto flex justify-center gap-4 mt-3 text-xs text-white/50">
          <a href="#" className="hover:text-white/80 transition underline">
            Forgot password?
          </a>
          <a href="#" className="hover:text-white/80 transition underline">
            Enroll now!
          </a>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  RATINGS & REVIEWS                                           */}
      {/* ============================================================ */}
      <section className="bg-[#242424] py-0">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3">
          {/* Review card */}
          <div className="bg-white text-[#1a1a1a] flex flex-col">
            <div className="relative overflow-hidden h-40">
              <img
                src={REVIEW_IMAGE}
                alt="Bright modern living room"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-6 text-center">
              <p className="text-xs text-gray-500 mb-1">{REVIEWS[reviewIdx].date}</p>
              <Stars count={REVIEWS[reviewIdx].stars} />
              <p className="text-sm text-gray-700 mt-3 leading-relaxed">
                {REVIEWS[reviewIdx].text}
              </p>
            </div>
            <button
              onClick={() => setReviewIdx((i) => (i + 1) % REVIEWS.length)}
              className="bg-[#b08968] hover:bg-[#9a7555] text-white text-xs font-semibold tracking-wider uppercase py-3 transition"
            >
              Next
            </button>
          </div>

          {/* Center image */}
          <div className="hidden md:block overflow-hidden">
            <img
              src={KITCHEN_IMAGE}
              alt="Stylish modern kitchen"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Overall rating card */}
          <div className="flex flex-col">
            <div className="relative overflow-hidden h-40">
              <img
                src={RATING_IMAGE}
                alt="Community event"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-6 text-center bg-white text-[#1a1a1a]">
              <h3 className="text-sm font-semibold mb-2">Overall rating</h3>
              <Stars count={4} />
              <p className="text-xs text-gray-600 mt-3 leading-relaxed max-w-[220px]">
                The Keys on Third has been reviewed by 77 resident(s), and is{" "}
                <strong>recommended</strong> by <strong>93.51%</strong> of reviewers.
              </p>
            </div>
            <button className="bg-[#1a1a1a] hover:bg-black text-white text-xs font-semibold tracking-wider uppercase py-3 transition">
              See Ratings
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  SOCIAL MEDIA                                                */}
      {/* ============================================================ */}
      <section className="bg-[#1a1a1a] py-10 border-t border-white/10">
        <div className="flex items-center justify-center gap-6">
          <a href="#" className="text-white/60 hover:text-white transition" aria-label="Facebook">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
          </a>
          <a href="#" className="text-white/60 hover:text-white transition" aria-label="Twitter / X">
            <X size={20} />
          </a>
          <a href="#" className="text-white/60 hover:text-white transition" aria-label="YouTube">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>
          </a>
          <a href="#" className="text-white/60 hover:text-white transition" aria-label="Instagram">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
          </a>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  FOOTER                                                      */}
      {/* ============================================================ */}
      <footer className="bg-[#1a1a1a] border-t border-white/10 pt-10 pb-6 px-4">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-3 gap-8 text-sm">
          {/* Contact */}
          <div>
            <h3 className="font-serif italic text-lg mb-3">Contact Us</h3>
            <p className="text-white/60 leading-relaxed">
              986 W 3rd. St.
              <br />
              Austin, TX 78703
            </p>
            <a href="tel:+17373583885" className="text-white/60 hover:text-white transition mt-1 inline-block">
              p: (737) 358-3885
            </a>
          </div>

          {/* Office Hours */}
          <div>
            <h3 className="font-serif italic text-lg mb-3">Office Hours</h3>
            <ul className="text-white/60 space-y-1">
              <li>M - F: &nbsp;8:00 am - 6:00 pm</li>
              <li>S - Su: &nbsp;10:00 am - 6:00 pm</li>
            </ul>
          </div>

          {/* More Info */}
          <div>
            <h3 className="font-serif italic text-lg mb-3">More Info</h3>
            <a href="#" className="text-white/60 hover:text-white transition underline">
              Ratings &amp; Reviews
            </a>
          </div>
        </div>

        {/* Legal */}
        <div className="max-w-5xl mx-auto mt-10 pt-6 border-t border-white/10 text-center">
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-white/40 mb-4">
            <a href="#" className="hover:text-white/70 transition">
              Translate
            </a>
            <a href="#" className="hover:text-white/70 transition">
              Entrata&apos;s Privacy Policy
            </a>
            <a href="#" className="hover:text-white/70 transition">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-white/70 transition">
              Cookie Preferences
            </a>
            <a href="#" className="hover:text-white/70 transition">
              Entrata&apos;s Accessibility Statement
            </a>
            <a href="#" className="hover:text-white/70 transition">
              Entrata Terms of Use
            </a>
          </div>
          <p className="text-xs text-white/30">©2026 Entrata, Inc. All rights reserved.</p>
        </div>
      </footer>

      {/* ============================================================ */}
      {/*  CHAT BUTTON                                                 */}
      {/* ============================================================ */}
      {/* ============================================================ */}
      {/*  CHAT BUTTON                                                 */}
      {/* ============================================================ */}
      <button
        className="fixed bottom-6 right-6 bg-[#b08968] hover:bg-[#9a7555] text-white rounded-full px-5 py-3 shadow-xl flex items-center gap-2 text-sm font-medium transition z-50"
        aria-label="Chat with us"
      >
        <MessageSquare size={18} />
        Chat with us
      </button>

      {/* ============================================================ */}
      {/*  SCHEDULE-A-TOUR WIDGET                                      */}
      {/* ============================================================ */}
      <ScheduleTourWidget
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        simulateIdvFail={simulateIdvFail}
      />

      {/* ---- Demo Controls (fixed bottom-left) ---- */}
      <div className="fixed bottom-4 left-4 z-[60]">
        <button
          onClick={() => setDemoOpen((v) => !v)}
          className="bg-gray-900/90 hover:bg-black text-white text-[10px] font-mono px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm transition flex items-center gap-1.5"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          </svg>
          Demo
        </button>
        {demoOpen && (
          <div className="mt-2 bg-gray-900/95 backdrop-blur-sm text-white rounded-lg shadow-2xl p-3 w-56 space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Demo Controls</p>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-xs">Simulate IDV failure</span>
              <button
                role="switch"
                aria-checked={simulateIdvFail}
                onClick={() => setSimulateIdvFail((v) => !v)}
                className={`relative w-9 h-5 rounded-full transition-colors ${
                  simulateIdvFail ? "bg-[#ef4444]" : "bg-gray-600"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                    simulateIdvFail ? "translate-x-4" : ""
                  }`}
                />
              </button>
            </label>
            {simulateIdvFail && (
              <p className="text-[10px] text-red-400 leading-relaxed">
                IDV will fail after the &quot;Remember me&quot; step — prospect will be directed to call the leasing office.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

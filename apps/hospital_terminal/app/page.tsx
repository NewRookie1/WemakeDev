"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import {
  ArrowRight,
  ChevronDown,
  FlaskConical,
  HeartPulse,
  Hospital,
  MapPin,
  Menu,
  MessageCircle,
  Pill,
  Search,
  ShieldCheck,
  X,
} from "lucide-react"
import { homeForRole } from "@/lib/route-home"

type CategoryId = "triage" | "hospitals" | "clinics" | "labs" | "pharmacy"

interface CategoryConfig {
  id: CategoryId
  label: string
  icon: typeof MessageCircle
  field1Label: string
  field1Placeholder: string
  field2Label: string
  field2Placeholder: string
  targetHref: string
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: "triage",
    label: "AI Triage",
    icon: MessageCircle,
    field1Label: "City or area",
    field1Placeholder: "Your city or pincode",
    field2Label: "Symptoms, concern or specialty",
    field2Placeholder: "Describe symptoms for AI triage",
    targetHref: "/customer/chat",
  },
  {
    id: "hospitals",
    label: "Hospitals",
    icon: Hospital,
    field1Label: "City or region",
    field1Placeholder: "Search city or neighborhood",
    field2Label: "Hospital name, emergency or bed care",
    field2Placeholder: "Find hospitals & emergency care",
    targetHref: "/customer/map",
  },
  {
    id: "clinics",
    label: "Clinics & OPD",
    icon: HeartPulse,
    field1Label: "City or area",
    field1Placeholder: "Search local area",
    field2Label: "Doctor specialty or OPD clinic",
    field2Placeholder: "Search nearby clinics & doctors",
    targetHref: "/customer/nearby",
  },
  {
    id: "labs",
    label: "Lab Tests",
    icon: FlaskConical,
    field1Label: "Facility or city",
    field1Placeholder: "Lab location",
    field2Label: "Diagnostic test or lab portal",
    field2Placeholder: "Access lab appointments & results",
    targetHref: "/facility/login?type=lab",
  },
  {
    id: "pharmacy",
    label: "Pharmacy",
    icon: Pill,
    field1Label: "Branch or city",
    field1Placeholder: "Pharmacy location",
    field2Label: "Prescriptions & pharmacy desk",
    field2Placeholder: "Open pharmacy terminal",
    targetHref: "/facility/login?type=pharmacy",
  },
]

const NAV_LINKS = [
  { label: "AI Triage", href: "/customer/chat" },
  { label: "Facilities Map", href: "/customer/map" },
  { label: "Nearby Care", href: "/customer/nearby" },
  { label: "Register", href: "/register" },
]

const FAQS = [
  {
    q: "How do patients start AI symptom triage on Swasthara?",
    a: "Select AI Triage above or visit the Customer Panel—no login is required. Describe your symptoms in plain language to receive urgency guidance and nearby hospital or clinic recommendations.",
  },
  {
    q: "How do doctors, lab technicians, and pharmacists log in?",
    a: "Click Facility Login in the navigation bar and choose Private Lab, Clinic / OPD, or Hospital. Enter your facility MPIN to be routed directly to your role's clinical workspace.",
  },
  {
    q: "How do I register a new hospital, doctor, or staff member?",
    a: "Open Register from the top bar or footer to onboard a new facility (hospital, clinic, or lab), register an independent or facility doctor, or add pharmacists, lab techs, receptionists, and HR staff.",
  },
  {
    q: "Are prescriptions, lab orders, and referrals connected?",
    a: "Yes. Swasthara shares one unified clinical data layer—referrals from AI triage carry into facility login, doctor prescriptions appear at the pharmacy desk, and lab results sync back to patient cases.",
  },
]

const FOOTER_COLUMNS = [
  {
    heading: "Patient Care",
    links: [
      { label: "AI Symptom Chat", href: "/customer/chat" },
      { label: "Facilities Map", href: "/customer/map" },
      { label: "Nearby Healthcare", href: "/customer/nearby" },
      { label: "Customer Panel", href: "/customer" },
    ],
  },
  {
    heading: "Clinical Terminals",
    links: [
      { label: "Facility Login", href: "/facility/login" },
      { label: "Hospital Portal", href: "/facility/login?type=hospital" },
      { label: "Clinic / OPD", href: "/facility/login?type=clinic" },
      { label: "Lab & Pharmacy", href: "/facility/login?type=lab" },
    ],
  },
  {
    heading: "Onboarding",
    links: [
      { label: "All Registration", href: "/register" },
      { label: "Register Facility", href: "/register/facility" },
      { label: "Register Doctor", href: "/register/doctor" },
      { label: "Register Staff", href: "/register/staff" },
    ],
  },
  {
    heading: "Support & Compliance",
    links: [
      { label: "FAQ", href: "#faq" },
      { label: "Care Routing Guide", href: "#features" },
      { label: "Terms of Use", href: "#terms" },
      { label: "Privacy Policy", href: "#privacy" },
      { label: "Clinical Data Security", href: "#security" },
      { label: "Accessibility Statement", href: "#accessibility" },
    ],
  },
]

function RegionFlagIcon() {
  return (
    <svg
      width="20"
      height="14"
      viewBox="0 0 20 14"
      fill="none"
      aria-hidden="true"
      className="rounded-[2px] shadow-xs ring-1 ring-slate-200 shrink-0"
    >
      <rect width="20" height="4.67" fill="#FF9933" />
      <rect y="4.67" width="20" height="4.66" fill="#FFFFFF" />
      <rect y="9.33" width="20" height="4.67" fill="#138808" />
      <circle cx="10" cy="7" r="1.7" stroke="#000080" strokeWidth="0.8" />
    </svg>
  )
}

function TriageIllustration() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#EFF6FF" />
      <rect x="16" y="18" width="32" height="28" rx="8" fill="url(#triageGrad)" />
      <path
        d="M22 32H27L30 25L34 39L37 32H42"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="18" r="6" fill="#10B981" />
      <path d="M43.5 18H48.5M46 15.5V20.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <defs>
        <linearGradient id="triageGrad" x1="16" y1="18" x2="48" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="1" stopColor="#082F54" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function TerminalShieldIllustration() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#ECFDF5" />
      <path
        d="M32 13L48 19.5V31.5C48 41.5 41.2 49.4 32 52C22.8 49.4 16 41.5 16 31.5V19.5L32 13Z"
        fill="url(#termShieldGrad)"
      />
      <path
        d="M25.5 32.5L30 37L39.5 27.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="47" cy="18" r="5" fill="#38BDF8" />
      <defs>
        <linearGradient id="termShieldGrad" x1="16" y1="13" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10B981" />
          <stop offset="1" stopColor="#047857" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function OnboardingBadgeIllustration() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#F5F3FF" />
      <rect x="19" y="15" width="26" height="34" rx="6" fill="url(#onboardGrad)" />
      <rect x="26" y="12" width="12" height="6" rx="3" fill="#082F54" />
      <path d="M26 28H38M26 35H35" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="45" cy="44" r="6" fill="#F59E0B" />
      <path d="M42.5 44L44.2 45.7L47.5 42.3" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="onboardGrad" x1="19" y1="15" x2="45" y2="49" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#4338CA" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default function LandingPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [activeCategory, setActiveCategory] = useState<CategoryId>("triage")
  const [cityQuery, setCityQuery] = useState("")
  const [careQuery, setCareQuery] = useState("")
  const [region, setRegion] = useState("IN · EN")
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const user = session?.user
  const role = user?.role as string | undefined
  const facilityType = (user as { facilityType?: string } | undefined)?.facilityType
  const myHome = user ? homeForRole(role, facilityType) : null

  const currentTab = CATEGORIES.find((c) => c.id === activeCategory) ?? CATEGORIES[0]

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (cityQuery.trim()) params.set("location", cityQuery.trim())
    if (careQuery.trim()) params.set("q", careQuery.trim())
    const query = params.toString()
    if (query && !currentTab.targetHref.includes("?")) {
      router.push(`${currentTab.targetHref}?${query}`)
      return
    }
    router.push(currentTab.targetHref)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans antialiased">
        {/* 1. Top Navigation Bar */}
        <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-18 flex items-center justify-between gap-4">
            {/* Left: Swasthara Logo */}
            <Link
              href="/"
              className="flex items-center shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A2540]"
            >
              <Image
                src="/logo_name.png"
                alt="Swasthara"
                width={156}
                height={40}
                priority
                className="h-9 w-auto object-contain"
              />
            </Link>

            {/* Center: Navigation links */}
            <nav aria-label="Primary" className="hidden md:flex items-center gap-7 lg:gap-9">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-sm font-medium text-slate-600 hover:text-[#0A2540] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Right: Region selector, Verified badge, Facility Login / Continue, Avatar */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <label className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 cursor-pointer rounded-full px-2.5 py-1.5 hover:bg-slate-100 transition-colors">
                <RegionFlagIcon />
                <select
                  aria-label="Select region and language"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="IN · EN">IN · EN</option>
                  <option value="IN · HI">IN · HI</option>
                  <option value="GLOBAL">GLOBAL</option>
                </select>
              </label>

              <Link
                href="/customer"
                aria-label="Patient care panel"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <ShieldCheck size={14} className="text-emerald-600" aria-hidden="true" />
                <span>24/7 Care</span>
              </Link>

              <Link
                href={myHome ?? "/facility/login"}
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2540] hover:text-blue-700 transition-colors whitespace-nowrap"
              >
                <span>{myHome ? "My Panel" : "Facility Login"}</span>
                {myHome && <ArrowRight size={14} aria-hidden="true" />}
              </Link>

              <Link
                href={myHome ?? "/facility/login"}
                aria-label={myHome ? "Open your clinical panel" : "Facility login"}
                className="h-9 w-9 rounded-full overflow-hidden ring-2 ring-slate-200 hover:ring-[#0A2540]/40 transition-all shrink-0"
              >
                <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
                  <rect width="36" height="36" fill="#0A2540" />
                  <circle cx="18" cy="14" r="6" fill="#93C5FD" />
                  <path d="M6 34C7.5 26 12 23 18 23C24 23 28.5 26 30 34" fill="#60A5FA" />
                </svg>
              </Link>

              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg text-slate-700 hover:bg-slate-100"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* Mobile Nav Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="md:hidden overflow-hidden border-t border-slate-100 bg-white px-4 py-3"
              >
                <div className="flex flex-col gap-2">
                  {NAV_LINKS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2 text-sm font-medium text-slate-700 hover:text-[#0A2540]"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    href={myHome ?? "/facility/login"}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-sm font-semibold text-[#0A2540]"
                  >
                    {myHome ? "Continue to my panel →" : "Facility Login"}
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <main className="flex-1">
          {/* 2. Hero Section */}
          <section className="relative w-full min-h-[540px] lg:min-h-[580px] flex items-center justify-center overflow-hidden bg-[#0A2540] px-4 sm:px-6 py-16">
            {/* High-resolution mountain / alpine horizon background */}
            <motion.img
              initial={{ scale: 1.06, opacity: 0.85 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              src="https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2200&q=85"
              alt="Serene snow-capped mountain horizon at dawn"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            {/* Dark/blue gradient overlay for text legibility */}
            <div
              className="absolute inset-0 bg-gradient-to-b from-[#061830]/70 via-[#0A2540]/55 to-[#061830]/80"
              aria-hidden="true"
            />

            <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center">
              <motion.div
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-3xl"
              >
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white drop-shadow-sm">
                  Care &amp; Triage, Connected
                </h1>
                <p className="mt-4 text-base sm:text-lg md:text-xl text-white/90 font-normal">
                  Start AI symptom triage, find nearby hospitals, or open your clinical terminal in seconds.
                </p>
              </motion.div>

              {myHome && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.12 }}
                  className="mt-5"
                >
                  <Link
                    href={myHome}
                    className="inline-flex items-center gap-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 px-5 py-2 text-sm font-semibold text-white transition-colors"
                  >
                    <span>Continue to my panel</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </motion.div>
              )}

              {/* 3. Category Tabs & Search Bar Widget */}
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="mt-9 w-full max-w-4xl flex flex-col items-center"
              >
                {/* Category Tabs Row */}
                <div
                  role="tablist"
                  aria-label="Swasthara care and terminal categories"
                  className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-4"
                >
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon
                    const isActive = cat.id === activeCategory
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                          isActive
                            ? "text-white"
                            : "bg-white/80 backdrop-blur-sm text-slate-700 hover:bg-white/95"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="swasthara-active-tab"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-[#082F54] shadow-md"
                            aria-hidden="true"
                          />
                        )}
                        <Icon size={16} className="relative z-10" aria-hidden="true" />
                        <span className="relative z-10">{cat.label}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Search Bar Container */}
                <form
                  onSubmit={handleSearch}
                  className="w-full bg-white rounded-2xl md:rounded-full shadow-[0_18px_45px_rgba(6,24,48,0.28)] p-2 sm:p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-0 border border-white/60"
                >
                  {/* Field 1 (Left) */}
                  <div className="flex-1 flex items-center gap-3 px-4 py-2 text-left min-w-0">
                    <MapPin size={20} className="text-[#082F54] shrink-0" aria-hidden="true" />
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor="swasthara-city-input"
                        className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 truncate"
                      >
                        {currentTab.field1Label}
                      </label>
                      <input
                        id="swasthara-city-input"
                        type="text"
                        value={cityQuery}
                        onChange={(e) => setCityQuery(e.target.value)}
                        placeholder={currentTab.field1Placeholder}
                        className="w-full bg-transparent text-sm sm:text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Vertical Divider */}
                  <div className="hidden md:block h-9 w-px bg-slate-200 shrink-0" aria-hidden="true" />
                  <div className="md:hidden h-px w-full bg-slate-100" aria-hidden="true" />

                  {/* Field 2 (Right) */}
                  <div className="flex-[1.35] flex items-center gap-3 px-4 py-2 text-left min-w-0">
                    <Search size={20} className="text-[#082F54] shrink-0" aria-hidden="true" />
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor="swasthara-care-input"
                        className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 truncate"
                      >
                        {currentTab.field2Label}
                      </label>
                      <input
                        id="swasthara-care-input"
                        type="text"
                        value={careQuery}
                        onChange={(e) => setCareQuery(e.target.value)}
                        placeholder={currentTab.field2Placeholder}
                        className="w-full bg-transparent text-sm sm:text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    aria-label={`Open ${currentTab.label}`}
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    className="h-12 w-full md:w-12 md:h-12 rounded-xl md:rounded-full bg-[#082F54] hover:bg-[#0A3A68] text-white flex items-center justify-center shrink-0 shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082F54]"
                  >
                    <Search size={20} aria-hidden="true" />
                    <span className="md:hidden ml-2 text-sm font-semibold">Go to {currentTab.label}</span>
                  </motion.button>
                </form>
              </motion.div>
            </div>
          </section>

          {/* 4. Feature Highlights Section */}
          <section id="features" className="w-full bg-white py-16 sm:py-20 px-4 sm:px-6 lg:px-10">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: 0 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  href="/customer"
                  className="h-full flex items-start gap-4 p-6 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md hover:border-blue-100 transition-all"
                >
                  <div className="shrink-0">
                    <TriageIllustration />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0A2540]">AI Symptom Triage</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      Instant clinical triage, urgency assessment, and live hospital routing—no patient login needed.
                    </p>
                  </div>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  href="/facility/login"
                  className="h-full flex items-start gap-4 p-6 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md hover:border-emerald-100 transition-all"
                >
                  <div className="shrink-0">
                    <TerminalShieldIllustration />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0A2540]">Facility MPIN Terminal</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      Role-based access for hospitals, OPD clinics, diagnostic labs, pharmacies, and doctors.
                    </p>
                  </div>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  href="/register"
                  className="h-full flex items-start gap-4 p-6 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md hover:border-violet-100 transition-all"
                >
                  <div className="shrink-0">
                    <OnboardingBadgeIllustration />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#0A2540]">Unified Care Onboarding</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      Register new facilities, doctors, and clinical staff onto one connected referral network.
                    </p>
                  </div>
                </Link>
              </motion.div>
            </div>
          </section>

          {/* 5. FAQ Accordion Section */}
          <section
            id="faq"
            className="w-full bg-gradient-to-b from-[#EDF2FF] to-[#E0EAFF] py-16 sm:py-20 px-4 sm:px-6 lg:px-10"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
              className="max-w-3xl mx-auto"
            >
              <h2 className="text-2xl sm:text-3xl font-bold text-center text-[#0A2540] mb-10">
                Frequently Asked Questions
              </h2>

              <div className="divide-y divide-blue-200/70 rounded-2xl bg-white/85 backdrop-blur-sm border border-blue-100 shadow-xs px-6 sm:px-8">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx
                  return (
                    <div key={item.q} className="py-5">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] rounded-md"
                      >
                        <span className="text-base font-semibold text-slate-900">{item.q}</span>
                        <ChevronDown
                          size={20}
                          className={`text-blue-600 shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180" : "rotate-0"
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.24, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <p className="pt-3 pr-8 text-sm leading-relaxed text-slate-600">{item.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          </section>
        </main>

        {/* 6. Dark Navy Multi-Column Footer */}
        <footer className="w-full bg-[#19224D] pt-16 pb-10 px-4 sm:px-6 lg:px-10 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-10">
              {FOOTER_COLUMNS.map((col) => (
                <div key={col.heading}>
                  <h3 className="font-semibold text-white mb-4 text-sm tracking-wide">
                    {col.heading}
                  </h3>
                  <ul className="space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-slate-200 hover:text-white text-sm transition-colors"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {/* Far Right Column: Social Media Icons */}
              <div className="col-span-2 sm:col-span-1 flex lg:justify-end items-start gap-4">
                <a
                  href="#facebook"
                  aria-label="Swasthara on Facebook"
                  className="p-2 rounded-full text-white/90 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H16.8V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.3v3h2.8v8h3.4Z" />
                  </svg>
                </a>
                <a
                  href="#instagram"
                  aria-label="Swasthara on Instagram"
                  className="p-2 rounded-full text-white/90 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a
                  href="#twitter"
                  aria-label="Swasthara on X (Twitter)"
                  className="p-2 rounded-full text-white/90 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
                  </svg>
                </a>
              </div>
            </div>

            <div className="mt-14 pt-6 border-t border-white/10 text-center">
              <p className="text-xs text-slate-400">
                Copyright © 2026 Swasthara. All rights reserved
              </p>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  )
}

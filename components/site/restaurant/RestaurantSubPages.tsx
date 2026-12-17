"use client";

import { copyText } from "@/lib/site/copy";
import * as React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  ImagePlus,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  Star,
  Utensils,
  X,
} from "lucide-react";
import type { SectionId, WebsiteConfig } from "@/lib/ai/schema";
import type { GroupedHoursRow } from "@/lib/site/hours";
import type { SiteLocale } from "@/lib/site/languages";
import { getSiteStrings, type SiteStringTable } from "@/lib/site/strings";
import type { PlaceDetails } from "@/lib/places/types";
import { EnquiryForm } from "../EnquiryForm";
import { GoogleMapCard } from "../GoogleMapCard";
import {
  buildOpenInMapsUrl,
  buildPageHref,
  type GalleryEntry,
  type RestaurantPage,
  type ReviewEntry,
} from "./types";

interface SubpageLabels {
  all: string;
  searchDishes: string;
  menuSubtitle: (name: string) => string;
  gallerySubtitle: (name: string) => string;
  noPhotos: string;
  uploadPhotos: string;
  fiveStars: string;
  fourPlusStars: string;
  ourHeritage: string;
  aboutTitle: (name: string) => string;
  directLine: string;
  callDirectly: string;
  whatsappDetail: string;
  startChat: string;
  email: string;
  emailDetail: string;
  contactSubtitle: (name: string) => string;
}

const SUBPAGE_LABELS: Record<SiteLocale, SubpageLabels> = {
  en: {
    all: "All",
    searchDishes: "Search dishes...",
    menuSubtitle: (n) => `Handpicked dishes and house specialties shared by ${n}.`,
    gallerySubtitle: (n) => `Dishes, dining atmosphere, and moments from ${n}.`,
    noPhotos: "No photos added yet. Upload restaurant and dish photos to showcase your kitchen.",
    uploadPhotos: "Upload photos",
    fiveStars: "5 stars",
    fourPlusStars: "4+ stars",
    ourHeritage: "Our Heritage & Philosophy",
    aboutTitle: (n) => `About ${n}`,
    directLine: "Direct Line",
    callDirectly: "Call directly during operating hours for enquiries.",
    whatsappDetail: "Message our team directly on WhatsApp.",
    startChat: "Start Chat",
    email: "Email",
    emailDetail: "Send us an email enquiry directly.",
    contactSubtitle: (n) => `Reach ${n} directly by phone, message, or visit us using the map below.`,
  },
  kn: {
    all: "ಎಲ್ಲಾ",
    searchDishes: "ಖಾದ್ಯಗಳನ್ನು ಹುಡುಕಿ...",
    menuSubtitle: (n) => `${n} ಹಂಚಿಕೊಂಡ ವಿಶೇಷ ಖಾದ್ಯಗಳು ಮತ್ತು ಮನೆ ವಿಶೇಷತೆಗಳು.`,
    gallerySubtitle: (n) => `${n} ನ ಖಾದ್ಯಗಳು, ಊಟದ ವಾತಾವರಣ ಮತ್ತು ಕ್ಷಣಗಳು.`,
    noPhotos: "ಇನ್ನೂ ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಲಾಗಿಲ್ಲ. ನಿಮ್ಮ ಅಡುಗೆಮನೆಯನ್ನು ತೋರಿಸಲು ಫೋಟೋಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    uploadPhotos: "ಫೋಟೋಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    fiveStars: "5 ನಕ್ಷತ್ರಗಳು",
    fourPlusStars: "4+ ನಕ್ಷತ್ರಗಳು",
    ourHeritage: "ನಮ್ಮ ಪರಂಪರೆ ಮತ್ತು ತತ್ವ",
    aboutTitle: (n) => `${n} ಬಗ್ಗೆ`,
    directLine: "ನೇರ ಸಂಪರ್ಕ",
    callDirectly: "ವಿಚಾರಣೆಗಾಗಿ ವ್ಯವಹಾರದ ಸಮಯದಲ್ಲಿ ನೇರವಾಗಿ ಕರೆ ಮಾಡಿ.",
    whatsappDetail: "WhatsApp ನಲ್ಲಿ ನಮ್ಮ ತಂಡಕ್ಕೆ ನೇರವಾಗಿ ಸಂದೇಶ ಕಳುಹಿಸಿ.",
    startChat: "ಚಾಟ್ ಪ್ರಾರಂಭಿಸಿ",
    email: "ಇಮೇಲ್",
    emailDetail: "ನಮಗೆ ನೇರವಾಗಿ ಇಮೇಲ್ ವಿಚಾರಣೆ ಕಳುಹಿಸಿ.",
    contactSubtitle: (n) => `ಫೋನ್, ಸಂದೇಶ ಅಥವಾ ಕೆಳಗಿನ ನಕ್ಷೆಯ ಮೂಲಕ ${n} ಅನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.`,
  },
  hi: {
    all: "सभी",
    searchDishes: "व्यंजन खोजें...",
    menuSubtitle: (n) => `${n} द्वारा साझा किए गए चुनिंदा व्यंजन और खास स्वाद।`,
    gallerySubtitle: (n) => `${n} के व्यंजन, डाइनिंग माहौल और झलकियाँ।`,
    noPhotos: "अभी तक कोई फ़ोटो नहीं जोड़ी गई है। फ़ोटो अपलोड करें।",
    uploadPhotos: "फ़ोटो अपलोड करें",
    fiveStars: "5 स्टार",
    fourPlusStars: "4+ स्टार",
    ourHeritage: "हमारी विरासत और दर्शन",
    aboutTitle: (n) => `${n} के बारे में`,
    directLine: "सीधी लाइन",
    callDirectly: "पूछताछ के लिए खुलने के समय में सीधे कॉल करें।",
    whatsappDetail: "WhatsApp पर हमारी टीम को सीधे संदेश भेजें।",
    startChat: "चैट शुरू करें",
    email: "ईमेल",
    emailDetail: "हमें सीधे ईमेल द्वारा पूछताछ भेजें।",
    contactSubtitle: (n) => `फ़ोन, संदेश या नीचे दिए गए मानचित्र के माध्यम से ${n} से सीधे जुड़ें।`,
  },
  ta: {
    all: "அனைத்தும்",
    searchDishes: "உணவுகளைத் தேடுங்கள்...",
    menuSubtitle: (n) => `${n} வழங்கும் சிறப்பு உணவுகள் மற்றும் விருப்பத் தேர்வுகள்.`,
    gallerySubtitle: (n) => `${n} உணவுகள், உணவக சூழல் மற்றும் தருணங்கள்.`,
    noPhotos: "இன்னும் புகைப்படங்கள் சேர்க்கப்படவில்லை. புகைப்படங்களைப் பதிவேற்றவும்.",
    uploadPhotos: "புகைப்படங்களைப் பதிவேற்றவும்",
    fiveStars: "5 நட்சத்திரங்கள்",
    fourPlusStars: "4+ நட்சத்திரங்கள்",
    ourHeritage: "எங்கள் பாரம்பரியம் மற்றும் தத்துவம்",
    aboutTitle: (n) => `${n} பற்றி`,
    directLine: "நேரடி அழைப்பு",
    callDirectly: "விசாரணைகளுக்கு வேலை நேரத்தில் நேரடியாக அழைக்கவும்.",
    whatsappDetail: "WhatsApp மூலம் எங்கள் குழுவிற்கு நேரடியாகச் செய்தி அனுப்பவும்.",
    startChat: "அரட்டை தொடங்கு",
    email: "மின்னஞ்சல்",
    emailDetail: "எங்களுக்கு நேரடியாக மின்னஞ்சல் அனுப்புங்கள்.",
    contactSubtitle: (n) => `தொலைபேசி, செய்தி அல்லது கீழே உள்ள வரைபடம் வழியாக ${n}-ஐத் தொடர்பு கொள்ளவும்.`,
  },
  te: {
    all: "అన్నీ",
    searchDishes: "వంటకాలను శోధించండి...",
    menuSubtitle: (n) => `${n} అందించే ప్రత్యేక వంటకాలు మరియు రుచులు.`,
    gallerySubtitle: (n) => `${n} వంటకాలు, డైనింగ్ వాతావరణం మరియు దృశ్యాలు.`,
    noPhotos: "ఇంకా ఫోటోలు జోడించబడలేదు. ఫోటోలను అప్‌లోడ్ చేయండి.",
    uploadPhotos: "ఫోటోలు అప్‌లోడ్ చేయండి",
    fiveStars: "5 నక్షత్రాలు",
    fourPlusStars: "4+ నక్షత్రాలు",
    ourHeritage: "మా వారసత్వం & తత్వం",
    aboutTitle: (n) => `${n} గురించి`,
    directLine: "నేరుగా కాల్",
    callDirectly: "విచారణల కోసం పని వేళల్లో నేరుగా కాల్ చేయండి.",
    whatsappDetail: "WhatsApp లో మా బృందానికి నేరుగా సందేశం పంపండి.",
    startChat: "చాట్ ప్రారంభించండి",
    email: "ఇమెయిల్",
    emailDetail: "మాకు నేరుగా ఇమెయిల్ పంపండి.",
    contactSubtitle: (n) => `ఫోన్, సందేశం లేదా దిగువ మ్యాప్ ద్వారా ${n} ను నేరుగా సంప్రదించండి.`,
  },
  de: {
    all: "Alle",
    searchDishes: "Gerichte suchen...",
    menuSubtitle: (n) => `Ausgewählte Gerichte und Spezialitäten von ${n}.`,
    gallerySubtitle: (n) => `Gerichte, Atmosphäre und Eindrücke von ${n}.`,
    noPhotos: "Noch keine Fotos hinzugefügt. Laden Sie Fotos hoch, um Ihre Küche zu zeigen.",
    uploadPhotos: "Fotos hochladen",
    fiveStars: "5 Sterne",
    fourPlusStars: "4+ Sterne",
    ourHeritage: "Unsere Tradition & Philosophie",
    aboutTitle: (n) => `Über ${n}`,
    directLine: "Direktwahl",
    callDirectly: "Rufen Sie während der Öffnungszeiten direkt für Anfragen an.",
    whatsappDetail: "Schreiben Sie unserem Team direkt über WhatsApp.",
    startChat: "Chat starten",
    email: "E-Mail",
    emailDetail: "Senden Sie uns direkt eine E-Mail-Anfrage.",
    contactSubtitle: (n) => `Erreichen Sie ${n} direkt per Telefon, Nachricht oder über die Karte unten.`,
  },
  fr: {
    all: "Tous",
    searchDishes: "Rechercher des plats...",
    menuSubtitle: (n) => `Plats sélectionnés et spécialités de ${n}.`,
    gallerySubtitle: (n) => `Plats, ambiance et moments de ${n}.`,
    noPhotos: "Aucune photo ajoutée pour le moment. Téléversez des photos pour présenter votre cuisine.",
    uploadPhotos: "Téléverser des photos",
    fiveStars: "5 étoiles",
    fourPlusStars: "4+ étoiles",
    ourHeritage: "Notre héritage et philosophie",
    aboutTitle: (n) => `À propos de ${n}`,
    directLine: "Ligne directe",
    callDirectly: "Appelez directement pendant les heures d'ouverture pour toute demande.",
    whatsappDetail: "Envoyez un message direct à notre équipe sur WhatsApp.",
    startChat: "Démarrer le chat",
    email: "E-mail",
    emailDetail: "Envoyez-nous une demande par e-mail.",
    contactSubtitle: (n) => `Contactez ${n} directement par téléphone, message ou via la carte ci-dessous.`,
  },
};

function subLabels(locale: SiteLocale): SubpageLabels {
  return SUBPAGE_LABELS[locale] ?? SUBPAGE_LABELS.en;
}

interface CommonSubPageProps {
  place: PlaceDetails;
  config: WebsiteConfig;
  strings?: SiteStringTable;
  siteLocale?: SiteLocale;
  siteSlug?: string;
  businessName: string;
  address: string;
  phone: string;
  telHref: string | null;
  directionsUrl: string;
  whatsappEnabled: boolean;
  whatsappDigits: string;
  whatsappHref?: string | null;
  ownerEmail: string;
  websiteUri?: string;
  groupedHours: GroupedHoursRow[];
  heroPhotoUrl: string | null;
  aboutPhotoUrl: string | null;
  galleryItems: GalleryEntry[];
  realReviews: ReviewEntry[];
  accent: string;
  accentText: string;
  labelAccent: string;
  fontHeading: string;
  basePath?: string;
  previewQuery?: boolean;
  onNavigatePage?: (page: RestaurantPage) => void;
  onSelectSection?: (sectionId: SectionId) => void;
  onUploadGalleryClick?: () => void;
}

/* -------------------------------- MENU PAGE ------------------------------- */
export function RestaurantMenuPage({
  config,
  strings: stringsProp,
  siteLocale = "en",
  businessName,
  telHref,
  directionsUrl,
  accent,
  accentText,
  labelAccent,
  fontHeading,
  basePath,
  previewQuery,
  onNavigatePage,
  onSelectSection,
}: CommonSubPageProps) {
  const strings = stringsProp ?? getSiteStrings("en", config.template);
  const [query, setQuery] = React.useState("");
  const services = config.services;
  const policies = config.ownerInputs?.policies ?? [];

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description ?? "").toLowerCase().includes(q)
    );
  }, [services, query]);

  return (
    <div
      onClick={() => onSelectSection?.("services")}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-10"
    >
      {/* Top Split Header (03-menu) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <span
            className="text-xs font-semibold uppercase tracking-widest block"
            style={{ color: labelAccent }}
          >
            {strings.nav.menu}
          </span>
          <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
            {copyText(config.copy, "services", "title", strings.headings.services)}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-[#4E4541] max-w-md leading-relaxed">
          {subLabels(siteLocale).menuSubtitle(config.seo.title.split("—")[0]?.trim() || businessName)}
        </p>
      </div>

      {/* Filter / Search Bar */}
      {services.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E8DDD0]">
          <div className="inline-flex items-center gap-2">
            <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#1E1410] text-white">
              {subLabels(siteLocale).all} ({services.length})
            </span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#807571] absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              placeholder={subLabels(siteLocale).searchDishes}
              className="w-full pl-9 pr-3 py-2 bg-[#EFE9E4] border border-[#E8DDD0] rounded-lg text-sm text-[#1D1B1B] placeholder:text-[#807571] focus:outline-none focus:border-[#914D00]"
            />
          </div>
        </div>
      )}

      {services.length === 0 ? (
        <div className="bg-white border border-[#E8DDD0] rounded-xl p-10 text-center space-y-4">
          <p className="text-sm text-[#4E4541]">
            No menu items have been added yet.
          </p>
          {onNavigatePage || !basePath ? (
            <button
              type="button"
              onClick={() => onNavigatePage?.("home")}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold"
              style={{ backgroundColor: accent, color: accentText }}
            >
              Back to Home
            </button>
          ) : (
            <Link
              href={buildPageHref(basePath, "home", previewQuery)}
              className="inline-block px-5 py-2.5 rounded-lg text-sm font-semibold"
              style={{ backgroundColor: accent, color: accentText }}
            >
              Back to Home
            </Link>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E8DDD0] rounded-xl p-8 text-center text-sm text-[#4E4541]">
          No dishes match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((srv, idx) => {
            const dishPhoto = srv.photoUrl || undefined;
            return (
              <div
                key={`${srv.name}-${idx}`}
                className="bg-white rounded-xl border border-[#E8DDD0] overflow-hidden shadow-sm flex flex-col justify-between"
              >
                {dishPhoto && (
                  <div className="h-48 overflow-hidden">
                    <img
                      src={dishPhoto}
                      alt={srv.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                  <div className="space-y-2">
                    <h2 className={`${fontHeading} text-xl font-medium text-[#1D1B1B]`}>
                      {srv.name}
                    </h2>
                    {srv.description && (
                      <p className="text-sm text-[#4E4541] leading-relaxed">
                        {srv.description}
                      </p>
                    )}
                  </div>
                  {telHref ? (
                    <a
                      href={telHref}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                      style={{ backgroundColor: "#914D00", color: "#FFFFFF" }}
                    >
                      <Phone className="w-4 h-4" strokeWidth={1.5} />
                      <span>{strings.actions.callNow}</span>
                    </a>
                  ) : (
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold border border-[#E8DDD0] text-[#1D1B1B] inline-flex items-center justify-center gap-2 hover:bg-[#F8F1E7]"
                    >
                      <Navigation className="w-4 h-4" strokeWidth={1.5} />
                      <span>Visit to order</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {policies.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className={`${fontHeading} text-2xl font-semibold text-[#1D1B1B]`}>
            Dining Notes &amp; Policies
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {policies.map((p, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E8DDD0] rounded-xl p-5 space-y-1.5"
              >
                <h3 className="text-sm font-semibold text-[#1D1B1B]">{p.question}</h3>
                <p className="text-sm text-[#4E4541]">{p.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {services.length > 0 && (
        <p className="text-center text-xs italic text-[#807571]">
          Seasonal items and availability may vary. Please confirm by phone.
        </p>
      )}
    </div>
  );
}

/* ------------------------------ GALLERY PAGE ------------------------------ */
export function RestaurantGalleryPage({
  config,
  strings: stringsProp,
  siteLocale = "en",
  businessName,
  galleryItems,
  accent,
  accentText,
  labelAccent,
  fontHeading,
  onSelectSection,
  onUploadGalleryClick,
}: CommonSubPageProps) {
  const strings = stringsProp ?? getSiteStrings("en", config.template);
  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);

  return (
    <div
      onClick={() => onSelectSection?.("gallery")}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-10"
    >
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span
          className="text-xs font-semibold uppercase tracking-widest block"
          style={{ color: labelAccent }}
        >
          {strings.headings.galleryDefaultTitle}
        </span>
        <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
          {copyText(config.copy, "gallery", "title", strings.nav.gallery)}
        </h1>
        <p className="text-sm sm:text-base text-[#4E4541] leading-relaxed">
          {subLabels(siteLocale).gallerySubtitle(businessName)}
        </p>
      </div>

      {galleryItems.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-[#E8DDD0] rounded-2xl p-10 text-center space-y-3 max-w-2xl mx-auto">
          <p className="text-sm text-[#4E4541]">
            {subLabels(siteLocale).noPhotos}
          </p>
          {onUploadGalleryClick && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUploadGalleryClick();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
              style={{ backgroundColor: accent, color: accentText }}
            >
              <ImagePlus className="w-4 h-4" strokeWidth={1.5} />
              <span>{subLabels(siteLocale).uploadPhotos}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {galleryItems.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(idx);
              }}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E8DDD0] bg-[#EFE9E4] shadow-sm text-left"
            >
              <img
                src={item.url}
                alt={item.caption || `${businessName} photo ${idx + 1}`}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              {(item.caption || item.attribution?.displayName) && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 py-3 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.caption || `${strings.status.photoAttributionPrefix} ${item.attribution?.displayName}`}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxIdx !== null && galleryItems[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            aria-label="Close lightbox"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>

          {galleryItems.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(
                    (lightboxIdx - 1 + galleryItems.length) % galleryItems.length
                  );
                }}
                className="absolute left-3 sm:left-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % galleryItems.length);
                }}
                className="absolute right-3 sm:right-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={galleryItems[lightboxIdx].url}
              alt={galleryItems[lightboxIdx].caption || `${businessName} photo`}
              className="max-h-[80vh] w-auto max-w-full rounded-lg object-contain"
            />
            {(galleryItems[lightboxIdx].caption ||
              galleryItems[lightboxIdx].attribution?.displayName) && (
              <p className="text-sm text-white/85 text-center">
                {galleryItems[lightboxIdx].caption ||
                  `${strings.status.photoAttributionPrefix} ${galleryItems[lightboxIdx].attribution?.displayName} (Google)`}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ REVIEWS PAGE ------------------------------ */
export function RestaurantReviewsPage({
  place,
  config,
  strings: stringsProp,
  directionsUrl,
  realReviews,
  labelAccent,
  fontHeading,
  siteLocale = "en",
  onSelectSection,
}: CommonSubPageProps) {
  const strings = stringsProp ?? getSiteStrings("en", config.template);
  const [filter, setFilter] = React.useState<"all" | "5" | "4">("all");

  const filtered = React.useMemo(() => {
    if (filter === "5") {
      return realReviews.filter(({ r }) => (r.rating ?? 0) >= 5);
    }
    if (filter === "4") {
      return realReviews.filter(({ r }) => (r.rating ?? 0) >= 4);
    }
    return realReviews;
  }, [realReviews, filter]);

  return (
    <div
      onClick={() => onSelectSection?.("reviews")}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-10"
    >
      {/* Header Split (01-reviews) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-widest block"
            style={{ color: labelAccent }}
          >
            {strings.headings.reviews}
          </span>
          <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
            {strings.headings.reviewsDefaultTitle}
          </h1>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="px-5 py-3 rounded-lg text-sm font-medium bg-[#1E1410] text-white hover:opacity-90 inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
          <span>{strings.actions.viewOnGoogleMaps}</span>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Summary Card */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E8DDD0] p-7 shadow-sm space-y-5">
          {place.rating && (
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className={`${fontHeading} text-5xl font-bold text-[#1D1B1B]`}>
                  {place.rating.toFixed(1)}
                </span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(place.rating ?? 0)
                          ? "fill-[#F28C28] text-[#F28C28]"
                          : "text-slate-300"
                      }`}
                      strokeWidth={1.5}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-[#4E4541]">
                {place.userRatingCount
                  ? strings.status.reviewsCount.replace(
                      "{count}",
                      place.userRatingCount.toLocaleString()
                    )
                  : strings.status.googleRating}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-[#E8DDD0] space-y-1.5">
            <div className="text-sm font-semibold text-[#1D1B1B]">
              {strings.status.googleRating}
            </div>
            <p className="text-xs text-[#4E4541] leading-relaxed">
              {strings.status.noReviewsYet}
            </p>
          </div>
        </div>

        {/* Right Review List */}
        <div className="lg:col-span-8 space-y-5">
          {realReviews.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: subLabels(siteLocale).all },
                  { id: "5", label: subLabels(siteLocale).fiveStars },
                  { id: "4", label: subLabels(siteLocale).fourPlusStars },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFilter(tab.id);
                  }}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    filter === tab.id
                      ? "bg-[#1E1410] text-white"
                      : "bg-white border border-[#E8DDD0] text-[#4E4541] hover:text-[#1D1B1B]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E8DDD0] rounded-xl p-8 text-center text-sm text-[#4E4541]">
              No reviews match this filter yet.
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map(({ r, idx }) => {
                const name = r.authorAttribution?.displayName || "Google User";
                const text = r.text?.text || r.originalText?.text || "";
                const initials =
                  name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() ?? "")
                    .join("") || "GU";
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-xl border border-[#E8DDD0] p-6 shadow-sm space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                          style={{ backgroundColor: "#FFDCC3", color: labelAccent }}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1D1B1B] truncate">
                            {name}
                          </div>
                          {r.relativePublishTimeDescription && (
                            <div className="text-xs text-[#807571]">
                              {r.relativePublishTimeDescription}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded bg-[#F2EDEB] text-[#4E4541] shrink-0">
                        Google
                      </span>
                    </div>

                    {typeof r.rating === "number" && (
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-4 h-4 ${
                              starIdx < Math.round(r.rating ?? 0)
                                ? "fill-[#F28C28] text-[#F28C28]"
                                : "text-slate-300"
                            }`}
                            strokeWidth={1.5}
                          />
                        ))}
                      </div>
                    )}

                    <p className="text-sm sm:text-base text-[#1D1B1B] leading-relaxed">
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- ABOUT PAGE ------------------------------- */
export function RestaurantAboutPage({
  place,
  config,
  strings: stringsProp,
  siteLocale = "en",
  businessName,
  address,
  directionsUrl,
  groupedHours,
  heroPhotoUrl,
  aboutPhotoUrl,
  galleryItems,
  accent,
  accentText,
  labelAccent,
  fontHeading,
  basePath,
  previewQuery,
  onNavigatePage,
  onSelectSection,
}: CommonSubPageProps) {
  const strings = stringsProp ?? getSiteStrings("en", config.template);
  const leadPhoto = aboutPhotoUrl;
  const secondaryPhoto =
    galleryItems.find((g) => g.url !== leadPhoto && g.url !== heroPhotoUrl)?.url ||
    galleryItems.find((g) => g.url !== leadPhoto)?.url ||
    null;
  const hasMenu = config.services.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-16">
      {/* Top Heritage Split (06-menu / About) */}
      <section
        onClick={() => onSelectSection?.("about")}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
      >
        <div className={`${leadPhoto ? "lg:col-span-7" : "lg:col-span-12 max-w-3xl"} space-y-5`}>
          <span
            className="text-xs font-semibold uppercase tracking-widest inline-flex items-center gap-1.5"
            style={{ color: labelAccent }}
          >
            <Utensils className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{subLabels(siteLocale).ourHeritage}</span>
          </span>
          <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
            {subLabels(siteLocale).aboutTitle(businessName)}
          </h1>
          <h2 className={`${fontHeading} text-xl font-medium text-[#4E4541]`}>
            {config.about.heading}
          </h2>
          <p className="text-base text-[#4E4541] leading-relaxed">
            {config.about.body}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {hasMenu &&
              (onNavigatePage || !basePath ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigatePage?.("menu");
                  }}
                  className="px-6 py-3 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                  style={{ backgroundColor: "#914D00" }}
                >
                  Explore Menu
                </button>
              ) : (
                <Link
                  href={buildPageHref(basePath, "menu", previewQuery)}
                  className="px-6 py-3 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                  style={{ backgroundColor: "#914D00" }}
                >
                  Explore Menu
                </Link>
              ))}

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-6 py-3 rounded-lg text-sm font-semibold border border-[#E8DDD0] bg-white text-[#1D1B1B] hover:bg-[#F2EAE0]"
            >
              {strings.actions.directions}
            </a>
          </div>
        </div>

        {leadPhoto && (
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#E8DDD0] shadow-md aspect-[4/3] lg:aspect-[4/4]">
              <img
                src={leadPhoto}
                alt={businessName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
      </section>

      {/* Core Pillars from Evidenced Highlights */}
      {config.highlights.length > 0 && (
        <section
          onClick={() => onSelectSection?.("highlights")}
          className="space-y-8"
        >
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span
              className="text-xs font-semibold uppercase tracking-widest block"
              style={{ color: labelAccent }}
            >
              Our Core Pillars
            </span>
            <h2 className={`${fontHeading} text-2xl sm:text-4xl font-semibold text-[#1D1B1B]`}>
              What Guides Our Kitchen
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {config.highlights.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="bg-white border border-[#E8DDD0] rounded-xl p-7 shadow-sm space-y-3"
              >
                <div
                  className="w-11 h-11 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "#FFDCC3", color: labelAccent }}
                >
                  <Utensils className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className={`${fontHeading} text-xl font-medium text-[#1D1B1B]`}>
                  {item.label}
                </h3>
                {item.description && (
                  <p className="text-sm text-[#4E4541] leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Opening Hours & Schedule Split */}
      <section
        onClick={() => onSelectSection?.("hours")}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-1.5">
            <span
              className="text-xs font-semibold uppercase tracking-widest block"
              style={{ color: labelAccent }}
            >
              {strings.headings.visitUs}
            </span>
            <h2 className={`${fontHeading} text-2xl sm:text-3xl font-semibold text-[#1D1B1B]`}>
              {strings.headings.hours}
            </h2>
          </div>
          {address && (
            <p className="text-sm text-[#4E4541] leading-relaxed">{address}</p>
          )}
          <div className="bg-white border border-[#E8DDD0] rounded-xl p-6 divide-y divide-[#E8DDD0] shadow-sm">
            {groupedHours.length > 0 ? (
              groupedHours.map((row) => (
                <div
                  key={row.days}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-sm"
                >
                  <span className="font-medium text-[#1D1B1B]">{row.days}</span>
                  <span className="text-[#4E4541] text-right">{row.hours}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#4E4541]">
                {strings.status.hoursUnavailable}
              </p>
            )}
          </div>
          <a
            href={buildOpenInMapsUrl(place)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: "#914D00" }}
          >
            <Navigation className="w-4 h-4" strokeWidth={1.5} />
            <span>{strings.actions.openInMaps}</span>
          </a>
        </div>

        <div className="lg:col-span-6">
          {secondaryPhoto ? (
            <div className="rounded-xl overflow-hidden border border-[#E8DDD0] shadow-sm min-h-[320px]">
              <img
                src={secondaryPhoto}
                alt={`${businessName} interior`}
                className="w-full h-[360px] object-cover"
              />
            </div>
          ) : (
            <GoogleMapCard
              place={place}
              businessName={businessName}
              address={address}
              streetViewEnabled={Boolean(config.ownerInputs?.streetViewEnabled)}
              heightClass="h-[320px] sm:h-[360px]"
              labels={{
                openInMaps: strings.actions.openInMaps,
                directions: strings.actions.directions,
                fallbackNotice: strings.status.mapFallbackNotice,
                streetViewTitle: strings.actions.streetViewTitle,
              }}
              theme={{
                surface: "#FFFFFF",
                surfaceAlt: "#FBF7F2",
                text: "#1D1B1B",
                muted: "#4E4541",
                border: "#E8DDD0",
                accent,
                onAccent: accentText,
                radiusClass: "rounded-xl",
                btnRadiusClass: "rounded-lg",
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------ CONTACT PAGE ------------------------------ */
export function RestaurantContactPage({
  place,
  config,
  strings: stringsProp,
  siteLocale = "en",
  siteSlug,
  businessName,
  address,
  phone,
  telHref,
  directionsUrl,
  whatsappEnabled,
  whatsappDigits,
  whatsappHref,
  ownerEmail,
  groupedHours,
  accent,
  accentText,
  labelAccent,
  fontHeading,
  onSelectSection,
}: CommonSubPageProps) {
  const strings = stringsProp ?? getSiteStrings(siteLocale, config.template);
  const contactCards: Array<{
    key: string;
    icon: React.ReactNode;
    title: string;
    detail: string;
    actionLabel?: string;
    actionHref?: string;
    external?: boolean;
  }> = [];

  if (phone && telHref) {
    contactCards.push({
      key: "phone",
      icon: <Phone className="w-5 h-5" strokeWidth={1.5} />,
      title: subLabels(siteLocale).directLine,
      detail: subLabels(siteLocale).callDirectly,
      actionLabel: `${phone} →`,
      actionHref: telHref,
    });
  }

  if (whatsappEnabled && (whatsappHref || whatsappDigits)) {
    contactCards.push({
      key: "whatsapp",
      icon: <MessageCircle className="w-5 h-5" strokeWidth={1.5} />,
      title: strings.actions.whatsappLabel,
      detail: subLabels(siteLocale).whatsappDetail,
      actionLabel: subLabels(siteLocale).startChat,
      actionHref: whatsappHref || `https://wa.me/${whatsappDigits}`,
      external: true,
    });
  } else if (ownerEmail) {
    contactCards.push({
      key: "email",
      icon: <Mail className="w-5 h-5" strokeWidth={1.5} />,
      title: subLabels(siteLocale).email,
      detail: subLabels(siteLocale).emailDetail,
      actionLabel: ownerEmail,
      actionHref: `mailto:${ownerEmail}`,
    });
  }

  if (address) {
    contactCards.push({
      key: "location",
      icon: <MapPin className="w-5 h-5" strokeWidth={1.5} />,
      title: strings.headings.location,
      detail: address,
      actionLabel: `${strings.actions.openInMaps} →`,
      actionHref: directionsUrl,
      external: true,
    });
  }

  if (groupedHours.length > 0) {
    contactCards.push({
      key: "hours",
      icon: <Clock className="w-5 h-5" strokeWidth={1.5} />,
      title: strings.headings.hours,
      detail: groupedHours.map((r) => `${r.days}: ${r.hours}`).join(" • "),
    });
  }

  const colsClass =
    contactCards.length >= 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : contactCards.length === 3
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2";

  return (
    <div
      onClick={() => onSelectSection?.("contact")}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 space-y-12"
    >
      {/* Top Header (04-contact) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <span
            className="text-xs font-semibold uppercase tracking-widest block"
            style={{ color: labelAccent }}
          >
            {strings.headings.contact}
          </span>
          <h1 className={`${fontHeading} text-3xl sm:text-5xl font-semibold text-[#1D1B1B]`}>
            {strings.headings.visitUs}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-[#4E4541] max-w-md leading-relaxed">
          {subLabels(siteLocale).contactSubtitle(businessName)}
        </p>
      </div>

      {/* Contact Cards */}
      {contactCards.length > 0 && (
        <div className={`grid ${colsClass} gap-5`}>
          {contactCards.map((c) => (
            <div
              key={c.key}
              className="bg-white border border-[#E8DDD0] rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-[#1E1410] text-white flex items-center justify-center">
                  {c.icon}
                </div>
                <h2 className={`${fontHeading} text-xl font-medium text-[#1D1B1B]`}>
                  {c.title}
                </h2>
                <p className="text-sm text-[#4E4541] leading-relaxed break-words">
                  {c.detail}
                </p>
              </div>
              {c.actionLabel && c.actionHref && (
                <a
                  href={c.actionHref}
                  target={c.external ? "_blank" : undefined}
                  rel={c.external ? "noopener noreferrer" : undefined}
                  onClick={(e) => e.stopPropagation()}
                  className="text-sm font-semibold hover:underline break-words"
                  style={{ color: labelAccent }}
                >
                  {c.actionLabel}
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Map Banner with Floating Direction Card (04-contact) */}
      <GoogleMapCard
        place={place}
        businessName={businessName}
        address={address}
        streetViewEnabled={Boolean(config.ownerInputs?.streetViewEnabled)}
        heightClass="h-[340px] sm:h-[400px]"
        labels={{
          openInMaps: strings.actions.openInMaps,
          directions: strings.actions.directions,
          fallbackNotice: strings.status.mapFallbackNotice,
          streetViewTitle: strings.actions.streetViewTitle,
        }}
        theme={{
          surface: "#FFFFFF",
          surfaceAlt: "#FBF7F2",
          text: "#1D1B1B",
          muted: "#4E4541",
          border: "#E8DDD0",
          accent,
          onAccent: accentText,
          radiusClass: "rounded-2xl",
          btnRadiusClass: "rounded-lg",
        }}
      />

      {Boolean(config.ownerInputs?.enquiryFormEnabled) && (
        <EnquiryForm
          siteSlug={siteSlug}
          category={config.category}
          businessName={businessName}
          phone={phone}
          telHref={telHref}
          locale={siteLocale}
          theme={{
            surface: "#FFFFFF",
            surfaceAlt: "#FBF7F2",
            text: "#1D1B1B",
            muted: "#4E4541",
            border: "#E8DDD0",
            accent,
            onAccent: accentText,
            radiusClass: "rounded-2xl",
            btnRadiusClass: "rounded-lg",
          }}
        />
      )}
    </div>
  );
}

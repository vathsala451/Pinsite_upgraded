export interface EnquiryStrings {
  heading: string;
  subheading: string;
  nameLabel: string;
  namePlaceholder: string;
  contactMethodNote: string;
  phoneLabel: string;
  phonePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  dateLabel: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitLabel: string;
  submittingLabel: string;
  successTitle: string;
  successMessage: string;
  savedWithoutEmailMessage: string;
  failurePrefix: string;
  callSuggestionPrefix: string;
  callActionLabel: string;
  sendAnotherLabel: string;
  privacyNotePrefix: string;
  privacyLinkLabel: string;
  previewDisabledNote: string;
  validationNameRequired: string;
  validationContactRequired: string;
  validationPhoneInvalid: string;
  validationEmailInvalid: string;
  validationMessageRequired: string;
  validationGenericError: string;
}

export interface SiteNavStrings {
  home: string;
  menu: string;
  about: string;
  gallery: string;
  reviews: string;
  hours: string;
  location: string;
  contact: string;
  openMenu: string;
  closeMenu: string;
  languageLabel: string;
}

export interface SiteActionStrings {
  call: string;
  callNow: string;
  directions: string;
  viewMenu: string;
  enquire: string;
  book: string;
  chatOnWhatsapp: string;
  whatsappLabel: string;
  openInMaps: string;
  viewOnGoogleMaps: string;
  streetViewTitle: string;
  emailUs: string;
  visitWebsite: string;
}

export interface SiteStatusStrings {
  openNow: string;
  closedNow: string;
  today: string;
  reviewsCount: string;
  googleRating: string;
  noReviewsYet: string;
  hoursUnavailable: string;
  mapFallbackNotice: string;
  photoAttributionPrefix: string;
}

export interface SiteHeadingStrings {
  highlights: string;
  about: string;
  services: string;
  gallery: string;
  reviews: string;
  hours: string;
  location: string;
  contact: string;
  quickLinks: string;
  visitUs: string;
  policiesFaq: string;
  galleryDefaultTitle: string;
  reviewsDefaultTitle: string;
  hoursDefaultTitle: string;
}

export interface SiteDefaultStrings {
  whatsappDefaultMessage: string;
  builtWithPinsite: string;
  allRightsReserved: string;
}

export interface SiteStringTable {
  locale: string;
  nav: SiteNavStrings;
  actions: SiteActionStrings;
  status: SiteStatusStrings;
  headings: SiteHeadingStrings;
  defaults: SiteDefaultStrings;
  enquiry: EnquiryStrings;
}

const TEMPLATE_SERVICES_LABEL: Record<string, Record<string, string>> = {
  "modern-cafe": {
    en: "Menu",
    kn: "ಮೆನು",
    hi: "मेनू",
    ta: "மெனு",
    te: "మెనూ",
    de: "Speisekarte",
    fr: "Carte",
  },
  "heritage-stay": {
    en: "Rooms",
    kn: "ಕೊಠಡಿಗಳು",
    hi: "कमरे",
    ta: "அறைகள்",
    te: "గదులు",
    de: "Zimmer",
    fr: "Chambres",
  },
  "atelier-beauty": {
    en: "Treatments",
    kn: "ಸೇವೆಗಳು",
    hi: "सेवाएं",
    ta: "சிகிச்சைகள்",
    te: "సేవలు",
    de: "Behandlungen",
    fr: "Soins",
  },
  "clearcare-clinic": {
    en: "Services",
    kn: "ಸೇವೆಗಳು",
    hi: "सेवाएं",
    ta: "சேவைகள்",
    te: "సేవలు",
    de: "Leistungen",
    fr: "Services",
  },
  "iron-pulse": {
    en: "Programs",
    kn: "ಕಾರ್ಯಕ್ರಮಗಳು",
    hi: "प्रोग्राम्स",
    ta: "பயிற்சிகள்",
    te: "ప్రోగ్రామ్‌లు",
    de: "Programme",
    fr: "Programmes",
  },
  "fixit-pro": {
    en: "Services",
    kn: "ಸೇವೆಗಳು",
    hi: "सेवाएं",
    ta: "சேவைகள்",
    te: "సేవలు",
    de: "Leistungen",
    fr: "Services",
  },
  "curate-store": {
    en: "Collection",
    kn: "ಸಂಗ್ರಹ",
    hi: "कलेक्शन",
    ta: "தொகுப்பு",
    te: "కలెక్షన్",
    de: "Kollektion",
    fr: "Collection",
  },
  "meridian-firm": {
    en: "Practice Areas",
    kn: "ಸೇವಾ ಕ್ಷೇತ್ರಗಳು",
    hi: "सेवा क्षेत्र",
    ta: "சேவைத் துறைகள்",
    te: "సేవా రంగాలు",
    de: "Fachgebiete",
    fr: "Domaines",
  },
  "local-pro": {
    en: "Services",
    kn: "ಸೇವೆಗಳು",
    hi: "सेवाएं",
    ta: "சேவைகள்",
    te: "సేవలు",
    de: "Leistungen",
    fr: "Services",
  },
};

const TEMPLATE_PRIMARY_ACTION: Record<string, Record<string, string>> = {
  "modern-cafe": {
    en: "View menu",
    kn: "ಮೆನು ನೋಡಿ",
    hi: "मेनू देखें",
    ta: "மெனு பார்க்க",
    te: "మెనూ చూడండి",
    de: "Speisekarte ansehen",
    fr: "Voir la carte",
  },
  "heritage-stay": {
    en: "Enquire",
    kn: "ವಿಚಾರಿಸಿ",
    hi: "पूछताछ करें",
    ta: "விசாரிக்க",
    te: "విచారించండి",
    de: "Anfragen",
    fr: "Demander",
  },
  "atelier-beauty": {
    en: "Book",
    kn: "ಬುಕ್ ಮಾಡಿ",
    hi: "बुक करें",
    ta: "முன்பதிவு",
    te: "బుక్ చేయండి",
    de: "Buchen",
    fr: "Réserver",
  },
};

const EN_STRINGS: SiteStringTable = {
  locale: "en",
  nav: {
    home: "Home",
    menu: "Menu",
    about: "About",
    gallery: "Gallery",
    reviews: "Reviews",
    hours: "Hours",
    location: "Location",
    contact: "Contact",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    languageLabel: "Language",
  },
  actions: {
    call: "Call",
    callNow: "Call now",
    directions: "Directions",
    viewMenu: "View menu",
    enquire: "Enquire",
    book: "Book",
    chatOnWhatsapp: "Chat on WhatsApp",
    whatsappLabel: "WhatsApp",
    openInMaps: "Open in Google Maps",
    viewOnGoogleMaps: "View on Google Maps",
    streetViewTitle: "Street View",
    emailUs: "Email us",
    visitWebsite: "Visit website",
  },
  status: {
    openNow: "Open now",
    closedNow: "Closed now",
    today: "Today",
    reviewsCount: "({count} reviews)",
    googleRating: "Google Rating",
    noReviewsYet: "Reviews will appear here once synced from Google.",
    hoursUnavailable: "Opening hours not listed on Google.",
    mapFallbackNotice: "Interactive map preview is unavailable right now.",
    photoAttributionPrefix: "Photo by",
  },
  headings: {
    highlights: "Highlights",
    about: "About",
    services: "Services & Info",
    gallery: "Gallery",
    reviews: "Reviews",
    hours: "Hours",
    location: "Location",
    contact: "Contact",
    quickLinks: "Quick links",
    visitUs: "Visit us",
    policiesFaq: "Policies & FAQ",
    galleryDefaultTitle: "A look inside",
    reviewsDefaultTitle: "What people say",
    hoursDefaultTitle: "When to visit",
  },
  defaults: {
    whatsappDefaultMessage: "Hi, I found you on Google and would like to know more.",
    builtWithPinsite: "Built with Pinsite",
    allRightsReserved: "All rights reserved.",
  },
  enquiry: {
    heading: "Send an enquiry",
    subheading: "Share a few details and the business will reply directly.",
    nameLabel: "Your name",
    namePlaceholder: "e.g., Asha Rao",
    contactMethodNote: "Provide a phone number, email address, or both.",
    phoneLabel: "Phone number",
    phonePlaceholder: "e.g., +91 98765 43210",
    emailLabel: "Email address",
    emailPlaceholder: "you@example.com",
    dateLabel: "Preferred date (optional)",
    messageLabel: "Message",
    messagePlaceholder: "How can we help you?",
    submitLabel: "Send enquiry",
    submittingLabel: "Sending enquiry…",
    successTitle: "Enquiry received",
    successMessage: "Thanks, we'll get back to you",
    savedWithoutEmailMessage:
      "Thanks, we'll get back to you. Your message was saved for the owner, though email alerts are currently delayed.",
    failurePrefix: "We couldn't send your enquiry right now.",
    callSuggestionPrefix: "For a faster response, please call us directly:",
    callActionLabel: "Call now",
    sendAnotherLabel: "Send another enquiry",
    privacyNotePrefix: "Enquiry details are sent only to this business owner.",
    privacyLinkLabel: "Privacy notice",
    previewDisabledNote: "Preview mode: enquiries are enabled on your live /s/{slug} site.",
    validationNameRequired: "Please enter your name.",
    validationContactRequired: "Please enter a phone number or an email address.",
    validationPhoneInvalid: "Please enter a valid phone number.",
    validationEmailInvalid: "Please enter a valid email address.",
    validationMessageRequired: "Please enter a brief message (at least 10 characters).",
    validationGenericError:
      "Unable to send your enquiry right now. Please try again later or call us directly.",
  },
};

const KN_STRINGS: SiteStringTable = {
  locale: "kn",
  nav: {
    home: "ಮುಖಪುಟ",
    menu: "ಮೆನು",
    about: "ನಮ್ಮ ಬಗ್ಗೆ",
    gallery: "ಗ್ಯಾಲರಿ",
    reviews: "ವಿಮರ್ಶೆಗಳು",
    hours: "ಸಮಯ",
    location: "ಸ್ಥಳ",
    contact: "ಸಂಪರ್ಕ",
    openMenu: "ಮೆನು ತೆರೆಯಿರಿ",
    closeMenu: "ಮೆನು ಮುಚ್ಚಿ",
    languageLabel: "ಭಾಷೆ",
  },
  actions: {
    call: "ಕರೆ ಮಾಡಿ",
    callNow: "ಈಗ ಕರೆ ಮಾಡಿ",
    directions: "ದಿಕ್ಕುಗಳು",
    viewMenu: "ಮೆನು ನೋಡಿ",
    enquire: "ವಿಚಾರಿಸಿ",
    book: "ಬುಕ್ ಮಾಡಿ",
    chatOnWhatsapp: "WhatsApp ನಲ್ಲಿ ಚಾಟ್ ಮಾಡಿ",
    whatsappLabel: "WhatsApp",
    openInMaps: "Google Maps ನಲ್ಲಿ ತೆರೆಯಿರಿ",
    viewOnGoogleMaps: "Google Maps ನಲ್ಲಿ ನೋಡಿ",
    streetViewTitle: "Street View",
    emailUs: "ಇಮೇಲ್ ಮಾಡಿ",
    visitWebsite: "ವೆಬ್‌ಸೈಟ್ ನೋಡಿ",
  },
  status: {
    openNow: "ಈಗ ತೆರೆದಿದೆ",
    closedNow: "ಈಗ ಮುಚ್ಚಿದೆ",
    today: "ಇಂದು",
    reviewsCount: "({count} ವಿಮರ್ಶೆಗಳು)",
    googleRating: "Google ರೇಟಿಂಗ್",
    noReviewsYet: "Google ನಿಂದ ಸಿಂಕ್ ಆದ ನಂತರ ವಿಮರ್ಶೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
    hoursUnavailable: "ತೆರೆಯುವ ಸಮಯವನ್ನು Google ನಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಲಾಗಿಲ್ಲ.",
    mapFallbackNotice: "ಸಂವಾದಾತ್ಮಕ ನಕ್ಷೆ ಪೂರ್ವವೀಕ್ಷಣೆ ಸದ್ಯಕ್ಕೆ ಲಭ್ಯವಿಲ್ಲ.",
    photoAttributionPrefix: "ಫೋಟೋ:",
  },
  headings: {
    highlights: "ಮುಖ್ಯಾಂಶಗಳು",
    about: "ನಮ್ಮ ಬಗ್ಗೆ",
    services: "ಸೇವೆಗಳು ಮತ್ತು ಮಾಹಿತಿ",
    gallery: "ಗ್ಯಾಲರಿ",
    reviews: "ವಿಮರ್ಶೆಗಳು",
    hours: "ತೆರೆಯುವ ಸಮಯ",
    location: "ಸ್ಥಳ",
    contact: "ಸಂಪರ್ಕಿಸಿ",
    quickLinks: "ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು",
    visitUs: "ನಮ್ಮನ್ನು ಭೇಟಿ ಮಾಡಿ",
    policiesFaq: "ನಿಯಮಗಳು ಮತ್ತು ಪ್ರಶ್ನೋತ್ತರ",
    galleryDefaultTitle: "ಒಳನೋಟ",
    reviewsDefaultTitle: "ಜನರು ಏನು ಹೇಳುತ್ತಾರೆ",
    hoursDefaultTitle: "ಭೇಟಿ ನೀಡುವ ಸಮಯ",
  },
  defaults: {
    whatsappDefaultMessage: "ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮನ್ನು Google ನಲ್ಲಿ ಕಂಡುಕೊಂಡೆ ಮತ್ತು ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ತಿಳಿಯಲು ಬಯಸುತ್ತೇನೆ.",
    builtWithPinsite: "Pinsite ನಿಂದ ನಿರ್ಮಿಸಲಾಗಿದೆ",
    allRightsReserved: "ಎಲ್ಲಾ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲ್ಪಟ್ಟಿವೆ.",
  },
  enquiry: {
    heading: "ವಿಚಾರಣೆ ಕಳುಹಿಸಿ",
    subheading: "ಕೆಲವು ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ, ವ್ಯಾಪಾರವು ನೇರವಾಗಿ ಉತ್ತರಿಸುತ್ತದೆ.",
    nameLabel: "ನಿಮ್ಮ ಹೆಸರು",
    namePlaceholder: "ಉದಾ. ಆಶಾ ರಾವ್",
    contactMethodNote: "ಫೋನ್ ಸಂಖ್ಯೆ, ಇಮೇಲ್ ವಿಳಾಸ ಅಥವಾ ಎರಡನ್ನೂ ನೀಡಿ.",
    phoneLabel: "ಫೋನ್ ಸಂಖ್ಯೆ",
    phonePlaceholder: "ಉದಾ. +91 98765 43210",
    emailLabel: "ಇಮೇಲ್ ವಿಳಾಸ",
    emailPlaceholder: "you@example.com",
    dateLabel: "ಆದ್ಯತೆಯ ದಿನಾಂಕ (ಐಚ್ಛಿಕ)",
    messageLabel: "ಸಂದೇಶ",
    messagePlaceholder: "ನಾವು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
    submitLabel: "ವಿಚಾರಣೆ ಕಳುಹಿಸಿ",
    submittingLabel: "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…",
    successTitle: "ವಿಚಾರಣೆ ಸ್ವೀಕರಿಸಲಾಗಿದೆ",
    successMessage: "ಧನ್ಯವಾದಗಳು, ನಾವು ಶೀಘ್ರದಲ್ಲಿ ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುತ್ತೇವೆ",
    savedWithoutEmailMessage:
      "ಧನ್ಯವಾದಗಳು, ನಾವು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುತ್ತೇವೆ. ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಮಾಲೀಕರಿಗಾಗಿ ಉಳಿಸಲಾಗಿದೆ.",
    failurePrefix: "ಸದ್ಯಕ್ಕೆ ನಿಮ್ಮ ವಿಚಾರಣೆಯನ್ನು ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    callSuggestionPrefix: "ತ್ವರಿತ ಪ್ರತಿಕ್ರಿಯೆಗಾಗಿ ದಯವಿಟ್ಟು ನೇರವಾಗಿ ಕರೆ ಮಾಡಿ:",
    callActionLabel: "ಈಗ ಕರೆ ಮಾಡಿ",
    sendAnotherLabel: "ಮತ್ತೊಂದು ವಿಚಾರಣೆ ಕಳುಹಿಸಿ",
    privacyNotePrefix: "ವಿಚಾರಣೆ ವಿವರಗಳನ್ನು ಈ ವ್ಯಾಪಾರದ ಮಾಲೀಕರಿಗೆ ಮಾತ್ರ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.",
    privacyLinkLabel: "ಗೌಪ್ಯತೆ ಸೂಚನೆ",
    previewDisabledNote: "ಪೂರ್ವವೀಕ್ಷಣೆ ಮೋಡ್: ಲೈವ್ /s/{slug} ಸೈಟ್‌ನಲ್ಲಿ ವಿಚಾರಣೆಗಳು ಸಕ್ರಿಯವಾಗಿರುತ್ತವೆ.",
    validationNameRequired: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.",
    validationContactRequired: "ದಯವಿಟ್ಟು ಫೋನ್ ಸಂಖ್ಯೆ ಅಥವಾ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.",
    validationPhoneInvalid: "ದಯವಿಟ್ಟು ಮಾನ್ಯ ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.",
    validationEmailInvalid: "ದಯವಿಟ್ಟು ಮಾನ್ಯ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.",
    validationMessageRequired: "ದಯವಿಟ್ಟು ಕನಿಷ್ಠ 10 ಅಕ್ಷರಗಳ ಸಣ್ಣ ಸಂದೇಶ ನಮೂದಿಸಿ.",
    validationGenericError: "ಸದ್ಯಕ್ಕೆ ವಿಚಾರಣೆ ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಕರೆ ಮಾಡಿ.",
  },
};

const HI_STRINGS: SiteStringTable = {
  locale: "hi",
  nav: {
    home: "होम",
    menu: "मेनू",
    about: "हमारे बारे में",
    gallery: "गैलरी",
    reviews: "समीक्षाएं",
    hours: "समय",
    location: "स्थान",
    contact: "संपर्क",
    openMenu: "मेनू खोलें",
    closeMenu: "मेनू बंद करें",
    languageLabel: "भाषा",
  },
  actions: {
    call: "कॉल करें",
    callNow: "अभी कॉल करें",
    directions: "दिशा-निर्देश",
    viewMenu: "मेनू देखें",
    enquire: "पूछताछ करें",
    book: "बुक करें",
    chatOnWhatsapp: "WhatsApp पर चैट करें",
    whatsappLabel: "WhatsApp",
    openInMaps: "Google Maps में खोलें",
    viewOnGoogleMaps: "Google Maps पर देखें",
    streetViewTitle: "Street View",
    emailUs: "ईमेल करें",
    visitWebsite: "वेबसाइट देखें",
  },
  status: {
    openNow: "अभी खुला है",
    closedNow: "अभी बंद है",
    today: "आज",
    reviewsCount: "({count} समीक्षाएं)",
    googleRating: "Google रेटिंग",
    noReviewsYet: "Google से सिंक होने के बाद समीक्षाएं यहाँ दिखेंगी।",
    hoursUnavailable: "Google पर खुलने का समय सूचीबद्ध नहीं है।",
    mapFallbackNotice: "इंटरैक्टिव मैप प्रीव्यू अभी उपलब्ध नहीं है।",
    photoAttributionPrefix: "फ़ोटो:",
  },
  headings: {
    highlights: "मुख्य बिंदु",
    about: "हमारे बारे में",
    services: "सेवाएं और जानकारी",
    gallery: "गैलरी",
    reviews: "समीक्षाएं",
    hours: "खुलने का समय",
    location: "स्थान",
    contact: "संपर्क करें",
    quickLinks: "त्वरित लिंक",
    visitUs: "हमसे मिलें",
    policiesFaq: "नियम और सवाल-जवाब",
    galleryDefaultTitle: "अंदर की एक झलक",
    reviewsDefaultTitle: "लोग क्या कहते हैं",
    hoursDefaultTitle: "आने का समय",
  },
  defaults: {
    whatsappDefaultMessage: "नमस्ते, मैंने आपको Google पर देखा और अधिक जानकारी चाहता हूँ।",
    builtWithPinsite: "Pinsite द्वारा निर्मित",
    allRightsReserved: "सर्वाधिकार सुरक्षित।",
  },
  enquiry: {
    heading: "पूछताछ भेजें",
    subheading: "कुछ विवरण साझा करें और व्यवसाय आपको सीधे उत्तर देगा।",
    nameLabel: "आपका नाम",
    namePlaceholder: "जैसे आशा राव",
    contactMethodNote: "फ़ोन नंबर, ईमेल पता या दोनों दर्ज करें।",
    phoneLabel: "फ़ोन नंबर",
    phonePlaceholder: "जैसे +91 98765 43210",
    emailLabel: "ईमेल पता",
    emailPlaceholder: "you@example.com",
    dateLabel: "पसंदीदा तारीख (वैकल्पिक)",
    messageLabel: "संदेश",
    messagePlaceholder: "हम आपकी कैसे मदद कर सकते हैं?",
    submitLabel: "पूछताछ भेजें",
    submittingLabel: "भेजा जा रहा है…",
    successTitle: "पूछताछ प्राप्त हुई",
    successMessage: "धन्यवाद, हम जल्द ही आपसे संपर्क करेंगे",
    savedWithoutEmailMessage:
      "धन्यवाद, हम आपसे संपर्क करेंगे। आपका संदेश मालिक के लिए सहेजा गया है।",
    failurePrefix: "हम अभी आपकी पूछताछ नहीं भेज सके।",
    callSuggestionPrefix: "तेज़ उत्तर के लिए कृपया हमें सीधे कॉल करें:",
    callActionLabel: "अभी कॉल करें",
    sendAnotherLabel: "एक और पूछताछ भेजें",
    privacyNotePrefix: "पूछताछ विवरण केवल इस व्यवसाय के मालिक को भेजे जाते हैं।",
    privacyLinkLabel: "गोपनीयता सूचना",
    previewDisabledNote: "प्रीव्यू मोड: लाइव /s/{slug} साइट पर पूछताछ सक्रिय रहती है।",
    validationNameRequired: "कृपया अपना नाम दर्ज करें।",
    validationContactRequired: "कृपया फ़ोन नंबर या ईमेल पता दर्ज करें।",
    validationPhoneInvalid: "कृपया मान्य फ़ोन नंबर दर्ज करें।",
    validationEmailInvalid: "कृपया मान्य ईमेल पता दर्ज करें।",
    validationMessageRequired: "कृपया कम से कम 10 अक्षरों का संक्षिप्त संदेश लिखें।",
    validationGenericError: "अभी पूछताछ भेजने में असमर्थ। कृपया सीधे कॉल करें।",
  },
};

const TA_STRINGS: SiteStringTable = {
  locale: "ta",
  nav: {
    home: "முகப்பு",
    menu: "மெனு",
    about: "எங்களைப் பற்றி",
    gallery: "படங்கள்",
    reviews: "மதிப்புரைகள்",
    hours: "நேரங்கள்",
    location: "இடம்",
    contact: "தொடர்பு",
    openMenu: "மெனுவைத் திற",
    closeMenu: "மெனுவை மூடு",
    languageLabel: "மொழி",
  },
  actions: {
    call: "அழைக்கவும்",
    callNow: "இப்போது அழைக்கவும்",
    directions: "வழிசெலுத்தல்",
    viewMenu: "மெனு பார்க்க",
    enquire: "விசாரிக்க",
    book: "முன்பதிவு",
    chatOnWhatsapp: "WhatsApp-இல் உரையாடுங்கள்",
    whatsappLabel: "WhatsApp",
    openInMaps: "Google Maps-இல் திறக்கவும்",
    viewOnGoogleMaps: "Google Maps-இல் பார்க்கவும்",
    streetViewTitle: "Street View",
    emailUs: "மின்னஞ்சல் அனுப்பவும்",
    visitWebsite: "இணையதளம் பார்க்க",
  },
  status: {
    openNow: "இப்போது திறந்துள்ளது",
    closedNow: "இப்போது மூடப்பட்டுள்ளது",
    today: "இன்று",
    reviewsCount: "({count} மதிப்புரைகள்)",
    googleRating: "Google மதிப்பீடு",
    noReviewsYet: "Google உடன் இணைந்ததும் மதிப்புரைகள் இங்கே தோன்றும்.",
    hoursUnavailable: "திறக்கும் நேரங்கள் Google-இல் இல்லை.",
    mapFallbackNotice: "வரைபட முன்னோட்டம் தற்போது கிடைக்கவில்லை.",
    photoAttributionPrefix: "புகைப்படம்:",
  },
  headings: {
    highlights: "சிறப்பம்சங்கள்",
    about: "எங்களைப் பற்றி",
    services: "சேவைகள் & தகவல்",
    gallery: "படத்தொகுப்பு",
    reviews: "மதிப்புரைகள்",
    hours: "திறக்கும் நேரங்கள்",
    location: "இடம்",
    contact: "தொடர்பு கொள்ள",
    quickLinks: "விரைவு இணைப்புகள்",
    visitUs: "நேரில் வாருங்கள்",
    policiesFaq: "விதிகள் & கேள்வி-பதில்",
    galleryDefaultTitle: "உள்ளே ஒரு பார்வை",
    reviewsDefaultTitle: "மக்கள் என்ன சொல்கிறார்கள்",
    hoursDefaultTitle: "வருகை தரும் நேரம்",
  },
  defaults: {
    whatsappDefaultMessage: "வணக்கம், Google-இல் உங்களைப் பார்த்தேன். மேலும் விவரங்கள் அறிய விரும்புகிறேன்.",
    builtWithPinsite: "Pinsite மூலம் உருவாக்கப்பட்டது",
    allRightsReserved: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
  },
  enquiry: {
    heading: "விசாரணை அனுப்பவும்",
    subheading: "சில விவரங்களைப் பகிருங்கள், வணிகம் நேரடியாக பதிலளிக்கும்.",
    nameLabel: "உங்கள் பெயர்",
    namePlaceholder: "எ.கா. ஆஷா ராவ்",
    contactMethodNote: "தொலைபேசி எண், மின்னஞ்சல் அல்லது இரண்டையும் உள்ளிடவும்.",
    phoneLabel: "தொலைபேசி எண்",
    phonePlaceholder: "எ.கா. +91 98765 43210",
    emailLabel: "மின்னஞ்சல் முகவரி",
    emailPlaceholder: "you@example.com",
    dateLabel: "விரும்பிய தேதி (விருப்பத்தேர்வு)",
    messageLabel: "செய்தி",
    messagePlaceholder: "நாங்கள் உங்களுக்கு எவ்வாறு உதவலாம்?",
    submitLabel: "விசாரணை அனுப்பு",
    submittingLabel: "அனுப்புகிறது…",
    successTitle: "விசாரணை பெறப்பட்டது",
    successMessage: "நன்றி, விரைவில் உங்களைத் தொடர்பு கொள்வோம்",
    savedWithoutEmailMessage: "நன்றி, விரைவில் தொடர்பு கொள்வோம். உங்கள் செய்தி சேமிக்கப்பட்டது.",
    failurePrefix: "தற்போது உங்கள் விசாரணையை அனுப்ப முடியவில்லை.",
    callSuggestionPrefix: "விரைவான பதிலுக்கு நேரடியாக அழைக்கவும்:",
    callActionLabel: "இப்போது அழைக்கவும்",
    sendAnotherLabel: "மற்றொரு விசாரணை அனுப்பவும்",
    privacyNotePrefix: "விசாரணை விவரங்கள் இந்த வணிக உரிமையாளருக்கு மட்டுமே அனுப்பப்படும்.",
    privacyLinkLabel: "தனியுரிமை அறிவிப்பு",
    previewDisabledNote: "முன்னோட்ட நிலை: நேரலை /s/{slug} தளத்தில் விசாரணைகள் செயல்படும்.",
    validationNameRequired: "தயவுசெய்து உங்கள் பெயரை உள்ளிடவும்.",
    validationContactRequired: "தொலைபேசி எண் அல்லது மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
    validationPhoneInvalid: "சரியான தொலைபேசி எண்ணை உள்ளிடவும்.",
    validationEmailInvalid: "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
    validationMessageRequired: "குறைந்தது 10 எழுத்துகள் கொண்ட செய்தியை உள்ளிடவும்.",
    validationGenericError: "தற்போது அனுப்ப முடியவில்லை. தயவுசெய்து அழைக்கவும்.",
  },
};

const TE_STRINGS: SiteStringTable = {
  locale: "te",
  nav: {
    home: "హోమ్",
    menu: "మెనూ",
    about: "మా గురించి",
    gallery: "గ్యాలరీ",
    reviews: "సమీక్షలు",
    hours: "సమయాలు",
    location: "స్థానం",
    contact: "సంప్రదింపు",
    openMenu: "మెనూ తెరువు",
    closeMenu: "మెనూ మూసివేయి",
    languageLabel: "భాష",
  },
  actions: {
    call: "కాల్ చేయండి",
    callNow: "ఇప్పుడే కాల్ చేయండి",
    directions: "దిశలు",
    viewMenu: "మెనూ చూడండి",
    enquire: "విచారించండి",
    book: "బుక్ చేయండి",
    chatOnWhatsapp: "WhatsApp లో చాట్ చేయండి",
    whatsappLabel: "WhatsApp",
    openInMaps: "Google Maps లో తెరవండి",
    viewOnGoogleMaps: "Google Maps లో చూడండి",
    streetViewTitle: "Street View",
    emailUs: "ఇమెయిల్ చేయండి",
    visitWebsite: "వెబ్‌సైట్ చూడండి",
  },
  status: {
    openNow: "ఇప్పుడు తెరిచి ఉంది",
    closedNow: "ఇప్పుడు మూసి ఉంది",
    today: "ఈ రోజు",
    reviewsCount: "({count} సమీక్షలు)",
    googleRating: "Google రేటింగ్",
    noReviewsYet: "Google తో సింక్ అయిన తర్వాత సమీక్షలు ఇక్కడ కనిపిస్తాయి.",
    hoursUnavailable: "తెరిచే సమయాలు Google లో అందుబాటులో లేవు.",
    mapFallbackNotice: "ఇంటరాక్టివ్ మ్యాప్ ప్రివ్యూ ప్రస్తుతం అందుబాటులో లేదు.",
    photoAttributionPrefix: "ఫోటో:",
  },
  headings: {
    highlights: "విశేషాలు",
    about: "మా గురించి",
    services: "సేవలు & సమాచారం",
    gallery: "గ్యాలరీ",
    reviews: "సమీక్షలు",
    hours: "తెరిచే సమయాలు",
    location: "స్థానం",
    contact: "సంప్రదించండి",
    quickLinks: "త్వరిత లింక్‌లు",
    visitUs: "మమ్మల్ని సందర్శించండి",
    policiesFaq: "నియమాలు & ప్రశ్నలు",
    galleryDefaultTitle: "లోపలి దృశ్యం",
    reviewsDefaultTitle: "ప్రజలు ఏమంటున్నారు",
    hoursDefaultTitle: "సందర్శించే సమయాలు",
  },
  defaults: {
    whatsappDefaultMessage: "నమస్కారం, నేను మిమ్మల్ని Google లో చూశాను మరియు మరిన్ని వివరాలు తెలుసుకోవాలనుకుంటున్నాను.",
    builtWithPinsite: "Pinsite ద్వారా నిర్మించబడింది",
    allRightsReserved: "అన్ని హక్కులు ప్రత్యేకించబడినవి.",
  },
  enquiry: {
    heading: "విచారణ పంపండి",
    subheading: "కొన్ని వివరాలను పంచుకోండి, వ్యాపారం నేరుగా సమాధానం ఇస్తుంది.",
    nameLabel: "మీ పేరు",
    namePlaceholder: "ఉదా. ఆశా రావు",
    contactMethodNote: "ఫోన్ నంబర్, ఇమెయిల్ చిరునామా లేదా రెండూ ఇవ్వండి.",
    phoneLabel: "ఫోన్ నంబర్",
    phonePlaceholder: "ఉదా. +91 98765 43210",
    emailLabel: "ఇమెయిల్ చిరునామా",
    emailPlaceholder: "you@example.com",
    dateLabel: "కోరుకున్న తేదీ (ఐచ్ఛికం)",
    messageLabel: "సందేశం",
    messagePlaceholder: "మేము మీకు ఎలా సహాయపడగలము?",
    submitLabel: "విచారణ పంపండి",
    submittingLabel: "పంపుతోంది…",
    successTitle: "విచారణ అందింది",
    successMessage: "ధన్యవాదాలు, మేము త్వరలో మిమ్మల్ని సంప్రదిస్తాము",
    savedWithoutEmailMessage: "ధన్యవాదాలు, మేము సంప్రదిస్తాము. మీ సందేశం సేవ్ చేయబడింది.",
    failurePrefix: "ప్రస్తుతం మీ విచారణను పంపలేకపోయాము.",
    callSuggestionPrefix: "వేగవంతమైన సమాధానం కోసం దయచేసి నేరుగా కాల్ చేయండి:",
    callActionLabel: "ఇప్పుడే కాల్ చేయండి",
    sendAnotherLabel: "మరో విచారణ పంపండి",
    privacyNotePrefix: "విచారణ వివరాలు ఈ వ్యాపార యజమానికి మాత్రమే పంపబడతాయి.",
    privacyLinkLabel: "గోప్యతా సూచన",
    previewDisabledNote: "ప్రివ్యూ మోడ్: లైవ్ /s/{slug} సైట్‌లో విచారణలు పనిచేస్తాయి.",
    validationNameRequired: "దయచేసి మీ పేరును నమోదు చేయండి.",
    validationContactRequired: "దయచేసి ఫోన్ నంబర్ లేదా ఇమెయిల్ చిరునామా నమోదు చేయండి.",
    validationPhoneInvalid: "దయచేసి సరైన ఫోన్ నంబర్ నమోదు చేయండి.",
    validationEmailInvalid: "దయచేసి సరైన ఇమెయిల్ చిరునామా నమోదు చేయండి.",
    validationMessageRequired: "కనీసం 10 అక్షరాల చిన్న సందేశం రాయండి.",
    validationGenericError: "ప్రస్తుతం పంపలేకపోతున్నాము. దయచేసి కాల్ చేయండి.",
  },
};

const DE_STRINGS: SiteStringTable = {
  locale: "de",
  nav: {
    home: "Startseite",
    menu: "Speisekarte",
    about: "Über uns",
    gallery: "Galerie",
    reviews: "Bewertungen",
    hours: "Öffnungszeiten",
    location: "Standort",
    contact: "Kontakt",
    openMenu: "Menü öffnen",
    closeMenu: "Menü schließen",
    languageLabel: "Sprache",
  },
  actions: {
    call: "Anrufen",
    callNow: "Jetzt anrufen",
    directions: "Route",
    viewMenu: "Speisekarte ansehen",
    enquire: "Anfragen",
    book: "Buchen",
    chatOnWhatsapp: "Auf WhatsApp chatten",
    whatsappLabel: "WhatsApp",
    openInMaps: "In Google Maps öffnen",
    viewOnGoogleMaps: "Auf Google Maps ansehen",
    streetViewTitle: "Street View",
    emailUs: "E-Mail senden",
    visitWebsite: "Website besuchen",
  },
  status: {
    openNow: "Jetzt geöffnet",
    closedNow: "Derzeit geschlossen",
    today: "Heute",
    reviewsCount: "({count} Bewertungen)",
    googleRating: "Google-Bewertung",
    noReviewsYet: "Bewertungen erscheinen hier nach der Synchronisierung mit Google.",
    hoursUnavailable: "Öffnungszeiten sind bei Google nicht aufgeführt.",
    mapFallbackNotice: "Die interaktive Kartenvorschau ist derzeit nicht verfügbar.",
    photoAttributionPrefix: "Foto von",
  },
  headings: {
    highlights: "Highlights",
    about: "Über uns",
    services: "Leistungen & Infos",
    gallery: "Galerie",
    reviews: "Bewertungen",
    hours: "Öffnungszeiten",
    location: "Standort",
    contact: "Kontakt",
    quickLinks: "Schnelllinks",
    visitUs: "Besuchen Sie uns",
    policiesFaq: "Richtlinien & FAQ",
    galleryDefaultTitle: "Einblicke",
    reviewsDefaultTitle: "Was Gäste sagen",
    hoursDefaultTitle: "Öffnungszeiten",
  },
  defaults: {
    whatsappDefaultMessage: "Hallo, ich habe Sie über Google gefunden und möchte mehr erfahren.",
    builtWithPinsite: "Erstellt mit Pinsite",
    allRightsReserved: "Alle Rechte vorbehalten.",
  },
  enquiry: {
    heading: "Anfrage senden",
    subheading: "Teilen Sie ein paar Details mit, das Unternehmen antwortet direkt.",
    nameLabel: "Ihr Name",
    namePlaceholder: "z. B. Lukas Weber",
    contactMethodNote: "Geben Sie eine Telefonnummer, eine E-Mail-Adresse oder beides an.",
    phoneLabel: "Telefonnummer",
    phonePlaceholder: "z. B. +49 170 1234567",
    emailLabel: "E-Mail-Adresse",
    emailPlaceholder: "sie@beispiel.de",
    dateLabel: "Wunschdatum (optional)",
    messageLabel: "Nachricht",
    messagePlaceholder: "Wie können wir Ihnen helfen?",
    submitLabel: "Anfrage senden",
    submittingLabel: "Anfrage wird gesendet…",
    successTitle: "Anfrage erhalten",
    successMessage: "Vielen Dank, wir melden uns bei Ihnen",
    savedWithoutEmailMessage:
      "Vielen Dank, wir melden uns bei Ihnen. Ihre Nachricht wurde gespeichert, E-Mail-Benachrichtigungen sind jedoch derzeit verzögert.",
    failurePrefix: "Ihre Anfrage konnte gerade nicht gesendet werden.",
    callSuggestionPrefix: "Für eine schnellere Antwort rufen Sie uns bitte direkt an:",
    callActionLabel: "Jetzt anrufen",
    sendAnotherLabel: "Weitere Anfrage senden",
    privacyNotePrefix: "Anfragedaten werden nur an den Inhaber dieses Unternehmens gesendet.",
    privacyLinkLabel: "Datenschutzhinweis",
    previewDisabledNote: "Vorschaumodus: Anfragen sind auf Ihrer Live-Website /s/{slug} aktiv.",
    validationNameRequired: "Bitte geben Sie Ihren Namen ein.",
    validationContactRequired: "Bitte geben Sie eine Telefonnummer oder E-Mail-Adresse ein.",
    validationPhoneInvalid: "Bitte geben Sie eine gültige Telefonnummer ein.",
    validationEmailInvalid: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    validationMessageRequired: "Bitte schreiben Sie eine kurze Nachricht (mindestens 10 Zeichen).",
    validationGenericError:
      "Anfrage kann derzeit nicht gesendet werden. Bitte versuchen Sie es später erneut oder rufen Sie uns an.",
  },
};

const FR_STRINGS: SiteStringTable = {
  locale: "fr",
  nav: {
    home: "Accueil",
    menu: "Carte",
    about: "À propos",
    gallery: "Galerie",
    reviews: "Avis",
    hours: "Horaires",
    location: "Adresse",
    contact: "Contact",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    languageLabel: "Langue",
  },
  actions: {
    call: "Appeler",
    callNow: "Appeler maintenant",
    directions: "Itinéraire",
    viewMenu: "Voir la carte",
    enquire: "Demander",
    book: "Réserver",
    chatOnWhatsapp: "Discuter sur WhatsApp",
    whatsappLabel: "WhatsApp",
    openInMaps: "Ouvrir dans Google Maps",
    viewOnGoogleMaps: "Voir sur Google Maps",
    streetViewTitle: "Street View",
    emailUs: "Envoyer un e-mail",
    visitWebsite: "Visiter le site web",
  },
  status: {
    openNow: "Ouvert maintenant",
    closedNow: "Fermé actuellement",
    today: "Aujourd'hui",
    reviewsCount: "({count} avis)",
    googleRating: "Note Google",
    noReviewsYet: "Les avis apparaîtront ici après synchronisation avec Google.",
    hoursUnavailable: "Horaires d'ouverture non indiqués sur Google.",
    mapFallbackNotice: "L'aperçu de la carte interactive est indisponible pour le moment.",
    photoAttributionPrefix: "Photo par",
  },
  headings: {
    highlights: "Points forts",
    about: "À propos",
    services: "Services & Infos",
    gallery: "Galerie",
    reviews: "Avis",
    hours: "Horaires",
    location: "Adresse",
    contact: "Contact",
    quickLinks: "Liens rapides",
    visitUs: "Nous rendre visite",
    policiesFaq: "Infos & FAQ",
    galleryDefaultTitle: "En images",
    reviewsDefaultTitle: "Ce que disent nos clients",
    hoursDefaultTitle: "Horaires d'ouverture",
  },
  defaults: {
    whatsappDefaultMessage: "Bonjour, je vous ai trouvé sur Google et j'aimerais en savoir plus.",
    builtWithPinsite: "Créé avec Pinsite",
    allRightsReserved: "Tous droits réservés.",
  },
  enquiry: {
    heading: "Envoyer une demande",
    subheading: "Partagez quelques détails et l'établissement vous répondra directement.",
    nameLabel: "Votre nom",
    namePlaceholder: "ex. Camille Laurent",
    contactMethodNote: "Indiquez un numéro de téléphone, une adresse e-mail, ou les deux.",
    phoneLabel: "Numéro de téléphone",
    phonePlaceholder: "ex. +33 6 12 34 56 78",
    emailLabel: "Adresse e-mail",
    emailPlaceholder: "vous@exemple.fr",
    dateLabel: "Date souhaitée (facultatif)",
    messageLabel: "Message",
    messagePlaceholder: "Comment pouvons-nous vous aider ?",
    submitLabel: "Envoyer la demande",
    submittingLabel: "Envoi en cours…",
    successTitle: "Demande reçue",
    successMessage: "Merci, nous vous répondrons rapidement",
    savedWithoutEmailMessage:
      "Merci, nous vous répondrons rapidement. Votre message a été enregistré, mais les alertes par e-mail sont actuellement retardées.",
    failurePrefix: "Impossible d'envoyer votre demande pour le moment.",
    callSuggestionPrefix: "Pour une réponse plus rapide, appelez-nous directement :",
    callActionLabel: "Appeler maintenant",
    sendAnotherLabel: "Envoyer une autre demande",
    privacyNotePrefix: "Les informations sont transmises uniquement au propriétaire de l'établissement.",
    privacyLinkLabel: "Confidentialité",
    previewDisabledNote: "Mode aperçu : les demandes sont actives sur votre site /s/{slug}.",
    validationNameRequired: "Veuillez saisir votre nom.",
    validationContactRequired: "Veuillez saisir un numéro de téléphone ou une adresse e-mail.",
    validationPhoneInvalid: "Veuillez saisir un numéro de téléphone valide.",
    validationEmailInvalid: "Veuillez saisir une adresse e-mail valide.",
    validationMessageRequired: "Veuillez saisir un court message (au moins 10 caractères).",
    validationGenericError:
      "Impossible d'envoyer votre demande pour le moment. Veuillez réessayer plus tard ou nous appeler.",
  },
};

const TABLES: Record<string, SiteStringTable> = {
  en: EN_STRINGS,
  kn: KN_STRINGS,
  hi: HI_STRINGS,
  ta: TA_STRINGS,
  te: TE_STRINGS,
  de: DE_STRINGS,
  fr: FR_STRINGS,
};

export function getSiteStrings(
  locale?: string | null,
  templateId?: string | null
): SiteStringTable {
  const cleanLoc = locale && locale in TABLES ? locale : "en";
  const base = TABLES[cleanLoc] ?? EN_STRINGS;
  const tplMenu = templateId
    ? TEMPLATE_SERVICES_LABEL[templateId]?.[cleanLoc]
    : undefined;
  const tplAction = templateId
    ? TEMPLATE_PRIMARY_ACTION[templateId]?.[cleanLoc]
    : undefined;

  if (!tplMenu && !tplAction) return base;

  return {
    ...base,
    nav: {
      ...base.nav,
      ...(tplMenu ? { menu: tplMenu } : {}),
    },
    actions: {
      ...base.actions,
      ...(tplAction ? { viewMenu: tplAction } : {}),
    },
  };
}

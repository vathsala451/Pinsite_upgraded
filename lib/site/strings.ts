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

export interface SiteStringTable {
  locale: string;
  enquiry: EnquiryStrings;
}

const EN_STRINGS: SiteStringTable = {
  locale: "en",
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

const TABLES: Record<string, SiteStringTable> = {
  en: EN_STRINGS,
};

export function getSiteStrings(locale?: string | null): SiteStringTable {
  if (locale && locale in TABLES) {
    return TABLES[locale]!;
  }
  return EN_STRINGS;
}

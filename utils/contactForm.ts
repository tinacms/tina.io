// Shared by components/modals/ContactForm.tsx and app/api/contact/route.ts.

export const PARTNER_APPLICATION = 'Partner application';

// A field hidden from people. Bots fill in every field, so a value here means
// the submission is dropped. The name avoids words browsers autofill.
export const HONEYPOT_FIELD = 'leaveBlank';

import sgMail from '@sendgrid/mail';
import { type NextRequest, NextResponse } from 'next/server';
import {
  HONEYPOT_FIELD,
  PARTNER_APPLICATION,
  TINACLOUD_REQUIRED_MESSAGE,
} from '@/utils/contactForm';
import {
  detectLogoType,
  LOGO_MIME_TYPES,
  type LogoErrorReason,
  logoFileName,
  MAX_LOGO_BYTES,
} from '@/utils/logoUpload';
import { sanitizeSvgLogo } from '@/utils/sanitizeSvgLogo';

// The endpoint is unauthenticated, so anything that lands in the subject line
// has to come off a known list rather than straight from the request body.
const INQUIRY_TYPES = [PARTNER_APPLICATION];

interface LogoAttachment {
  content: string;
  filename: string;
  type: string;
  disposition: 'attachment';
  sizeLabel: string;
}

type LogoResult =
  | { ok: true; attachment: LogoAttachment }
  | { ok: false; reason: LogoErrorReason };

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const prepareLogo = async (
  file: File,
  applicantName: string,
): Promise<LogoResult> => {
  if (file.size > MAX_LOGO_BYTES) {
    return { ok: false, reason: 'too-large' };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectLogoType(bytes);
  if (!type) {
    return { ok: false, reason: 'unsupported-type' };
  }

  let content = Buffer.from(bytes);
  if (type === 'svg') {
    let source: string;
    try {
      source = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      return { ok: false, reason: 'unreadable-svg' };
    }
    // Loaded only when an SVG arrives, so the rest of the form never depends
    // on jsdom.
    const { JSDOM } = await import('jsdom');
    const { window } = new JSDOM('');
    try {
      const result = sanitizeSvgLogo(source, window);
      // `=== false` because strictNullChecks is off, and `!result.ok` then
      // doesn't narrow the union.
      if (result.ok === false) {
        return result;
      }
      // Attach the cleaned file, never the original.
      content = Buffer.from(result.svg, 'utf8');
    } finally {
      window.close();
    }
  }

  return {
    ok: true,
    attachment: {
      content: content.toString('base64'),
      filename: logoFileName(applicantName, type),
      type: LOGO_MIME_TYPES[type],
      disposition: 'attachment',
      sizeLabel: formatSize(content.length),
    },
  };
};

export async function POST(request: NextRequest) {
  let body: FormData;
  try {
    body = await request.formData();
  } catch {
    return NextResponse.json(
      { error: true, message: 'Invalid form submission.' },
      { status: 400 },
    );
  }

  const field = (name: string) => {
    const value = body.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };

  if (field(HONEYPOT_FIELD)) {
    console.warn('Contact form: honeypot field filled, not sending');
    // Look like success so the bot doesn't try again.
    return NextResponse.json({ success: true }, { status: 200 });
  }

  try {
    const firstName = field('firstName');
    const lastName = field('lastName');
    const email = field('email');
    const phone = field('phone');
    const company = field('company');
    const partnerType = field('partnerType');
    const portfolioUrl = field('portfolioUrl');
    const githubUrl = field('githubUrl');
    const agencySize = field('agencySize');
    const availability = field('availability');
    const tinaSites = field('tinaSites');
    const tinaExperience = field('tinaExperience');
    const referralSource = field('referralSource');
    const message = field('message');
    const inquiryType = field('inquiryType');

    if (!email || !message) {
      return NextResponse.json(
        { error: true, message: 'Email and message are required.' },
        { status: 400 },
      );
    }

    const applicantName = [firstName, lastName].filter(Boolean).join(' ');
    const fullName = applicantName || 'N/A';
    const safeInquiryType = INQUIRY_TYPES.includes(inquiryType)
      ? inquiryType
      : null;

    // The form won't submit without it; this stops a direct POST.
    if (
      safeInquiryType === PARTNER_APPLICATION &&
      field('usesTinaCloud') !== 'true'
    ) {
      return NextResponse.json(
        { error: true, message: TINACLOUD_REQUIRED_MESSAGE },
        { status: 400 },
      );
    }

    // Only partner applications take a logo; anything else is ignored.
    const logoFile = body.get('logo');
    let logo: LogoAttachment | null = null;
    if (
      safeInquiryType === PARTNER_APPLICATION &&
      logoFile &&
      typeof logoFile !== 'string' &&
      logoFile.size > 0
    ) {
      const result = await prepareLogo(logoFile, company || applicantName);
      if (result.ok === false) {
        return NextResponse.json(
          { error: true, logoError: result.reason },
          { status: 400 },
        );
      }
      logo = result.attachment;
    }

    const { SENDGRID_API_KEY, SENDGRID_FROM_EMAIL, CONTACT_FORM_TO } =
      process.env;

    if (!SENDGRID_API_KEY || !SENDGRID_FROM_EMAIL || !CONTACT_FORM_TO) {
      console.error('Missing required SendGrid environment variables');
      return NextResponse.json(
        { error: true, message: 'Server configuration error.' },
        { status: 500 },
      );
    }

    sgMail.setApiKey(SENDGRID_API_KEY);

    await sgMail.send({
      from: SENDGRID_FROM_EMAIL,
      to: CONTACT_FORM_TO,
      replyTo: email,
      subject: `TinaCMS ${safeInquiryType || 'Contact Form'}: ${fullName}`,
      text: [
        ...(safeInquiryType ? [`Type: ${safeInquiryType}`, ''] : []),
        `Name: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone || 'N/A'}`,
        `Company: ${company || 'N/A'}`,
        ...(partnerType ? [`Sole developer or agency: ${partnerType}`] : []),
        ...(portfolioUrl
          ? [
              `${partnerType === 'Agency' ? 'Agency website' : 'Portfolio/website'}: ${portfolioUrl}`,
            ]
          : []),
        ...(githubUrl ? [`GitHub: ${githubUrl}`] : []),
        ...(agencySize ? [`Team size: ${agencySize}`] : []),
        ...(availability ? [`Availability: ${availability}`] : []),
        ...(tinaSites ? [`Sites built with TinaCMS: ${tinaSites}`] : []),
        ...(tinaExperience ? [`TinaCMS experience: ${tinaExperience}`] : []),
        ...(logo
          ? [`Logo: attached (${logo.filename}, ${logo.sizeLabel})`]
          : []),
        `How did you hear about us: ${referralSource || 'N/A'}`,
        '',
        `Message:`,
        message,
      ].join('\n'),
      ...(logo
        ? {
            attachments: [
              {
                content: logo.content,
                filename: logo.filename,
                type: logo.type,
                disposition: logo.disposition,
              },
            ],
          }
        : {}),
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: true, message: 'Failed to send message.' },
      { status: 500 },
    );
  }
}

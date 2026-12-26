import {
  resolveCourseCertificatePartner,
  type CourseCertificatePartner,
} from "./certificate-partners";

import type { SupportedLanguages } from "../constants/languages";

export interface CertificateRenderTheme {
  titleColor: string;
  certifyTextColor: string;
  nameColor: string;
  courseNameColor: string;
  bodyTextColor: string;
  labelTextColor: string;
  lineColor: string;
  logoColor: string;
}

export const DEFAULT_CERTIFICATE_FONT_COLOR = "#000000";

export const defaultCertificateRenderTheme: CertificateRenderTheme = {
  titleColor: DEFAULT_CERTIFICATE_FONT_COLOR,
  certifyTextColor: DEFAULT_CERTIFICATE_FONT_COLOR,
  nameColor: DEFAULT_CERTIFICATE_FONT_COLOR,
  courseNameColor: DEFAULT_CERTIFICATE_FONT_COLOR,
  bodyTextColor: DEFAULT_CERTIFICATE_FONT_COLOR,
  labelTextColor: DEFAULT_CERTIFICATE_FONT_COLOR,
  lineColor: "#9ca3af",
  logoColor: DEFAULT_CERTIFICATE_FONT_COLOR,
};

export type BuildCertificateMarkupOptions = {
  studentName?: string;
  courseName?: string;
  completionDate?: string;
  expiryDate?: string;
  platformLogoUrl?: string | null;
  signatureImageUrl?: string | null;
  backgroundImageUrl?: string | null;
  platformName?: string;
  lang?: SupportedLanguages;
  colorTheme?: CertificateRenderTheme;
  isModal?: boolean;
  isDownload?: boolean;
  certificateKind?: CertificateKind;
  certificateId?: string;
  partnerOverride?: CourseCertificatePartner | null;
};

export const CERTIFICATE_KIND = {
  COURSE: "course",
  LEARNING_PATH: "learningPath",
} as const;

export type CertificateKind = (typeof CERTIFICATE_KIND)[keyof typeof CERTIFICATE_KIND];

const certificateTranslations = {
  pl: {
    documentTitle: "Certyfikat ukończenia",
    fileName: "Certyfikat",
    certificate: "CERTYFIKAT",
    courseCompletion: "UKOŃCZENIA KURSU",
    certifyThat: "NINIEJSZYM ZAŚWIADCZA SIĘ, ŻE",
    successfulCompletion: {
      [CERTIFICATE_KIND.COURSE]: "ukończył/a kurs",
      [CERTIFICATE_KIND.LEARNING_PATH]: "ukończył/a ścieżkę rozwoju",
    },
    confirmation: "potwierdzając tym samym realizację programu szkoleniowego.",
    date: "Data",
    expiryDate: "Wygasa",
    signature: "Podpis",
    certificateId: "ID certyfikatu",
  },
  en: {
    documentTitle: "Certificate of completion",
    fileName: "Certificate",
    certificate: "CERTIFICATE",
    courseCompletion: "OF COURSE COMPLETION",
    certifyThat: "THIS IS TO CERTIFY THAT",
    successfulCompletion: {
      [CERTIFICATE_KIND.COURSE]: "has successfully completed the course",
      [CERTIFICATE_KIND.LEARNING_PATH]: "has successfully completed the development path",
    },
    confirmation: "thereby confirming participation in the full training program.",
    date: "Date",
    expiryDate: "Expires",
    signature: "Signature",
    certificateId: "Certificate ID",
  },
  de: {
    documentTitle: "Abschlusszertifikat",
    fileName: "Zertifikat",
    certificate: "ZERTIFIKAT",
    courseCompletion: "KURSABSCHLUSS",
    certifyThat: "HIERMIT WIRD BESTÄTIGT, DASS",
    successfulCompletion: {
      [CERTIFICATE_KIND.COURSE]: "hat den Kurs erfolgreich abgeschlossen",
      [CERTIFICATE_KIND.LEARNING_PATH]: "hat den Entwicklungspfad erfolgreich abgeschlossen",
    },
    confirmation: "und bestätigt damit die Teilnahme am gesamten Schulungsprogramm.",
    date: "Datum",
    expiryDate: "Läuft ab",
    signature: "Unterschrift",
    certificateId: "Zertifikat-ID",
  },
  lt: {
    documentTitle: "Baigimo sertifikatas",
    fileName: "Sertifikatas",
    certificate: "SERTIFIKATAS",
    courseCompletion: "KURSO PABAIGOS",
    certifyThat: "ŠIUO PATVIRTINAMA, KAD",
    successfulCompletion: {
      [CERTIFICATE_KIND.COURSE]: "sėkmingai baigė kursą",
      [CERTIFICATE_KIND.LEARNING_PATH]: "sėkmingai baigė tobulėjimo kelią",
    },
    confirmation: "taip patvirtindamas dalyvavimą visoje mokymo programoje.",
    date: "Data",
    expiryDate: "Galioja iki",
    signature: "Parašas",
    certificateId: "Sertifikato ID",
  },
  cs: {
    documentTitle: "Certifikát o absolvování",
    fileName: "Certifikát",
    certificate: "CERTIFIKÁT",
    courseCompletion: "UKONČENÍ KURZU",
    certifyThat: "TÍMTO SE POTVRZUJE, ŽE",
    successfulCompletion: {
      [CERTIFICATE_KIND.COURSE]: "úspěšně absolvoval/a kurz",
      [CERTIFICATE_KIND.LEARNING_PATH]: "úspěšně dokončil/a rozvojovou cestu",
    },
    confirmation: "čímž potvrzuje účast na celém školicím programu.",
    date: "Datum",
    expiryDate: "Platí do",
    signature: "Podpis",
    certificateId: "ID certifikátu",
  },
  es: {
    documentTitle: "Certificado de finalización",
    fileName: "Certificado",
    certificate: "CERTIFICADO",
    courseCompletion: "DE FINALIZACIÓN DEL CURSO",
    certifyThat: "SE CERTIFICA QUE",
    successfulCompletion: {
      [CERTIFICATE_KIND.COURSE]: "ha completado correctamente el curso",
      [CERTIFICATE_KIND.LEARNING_PATH]: "ha completado correctamente la ruta de desarrollo",
    },
    confirmation: "confirmando así su participación en todo el programa formativo.",
    date: "Fecha",
    expiryDate: "Caduca",
    signature: "Firma",
    certificateId: "ID del certificado",
  },
  fr: {
    documentTitle: "Certificat de réussite",
    fileName: "Certificat",
    certificate: "CERTIFICAT",
    courseCompletion: "DE RÉUSSITE DU COURS",
    certifyThat: "CECI CERTIFIE QUE",
    successfulCompletion: {
      [CERTIFICATE_KIND.COURSE]: "a terminé avec succès le cours",
      [CERTIFICATE_KIND.LEARNING_PATH]: "a terminé avec succès le parcours de développement",
    },
    confirmation: "confirmant ainsi sa participation à l'ensemble du programme de formation.",
    date: "Date",
    expiryDate: "Expire le",
    signature: "Signature",
    certificateId: "ID du certificat",
  },
};

export function buildCertificateMarkup(options: BuildCertificateMarkupOptions): string {
  const {
    studentName = "",
    courseName = "",
    completionDate = "",
    expiryDate = "",
    platformLogoUrl,
    signatureImageUrl,
    backgroundImageUrl,
    lang = "en",
    colorTheme = defaultCertificateRenderTheme,
    isDownload = false,
    certificateKind = CERTIFICATE_KIND.COURSE,
    certificateId = "",
    partnerOverride,
  } = options;

  const t = certificateTranslations[lang];
  const partner =
    partnerOverride !== undefined ? partnerOverride : resolveCourseCertificatePartner(courseName);

  const resolveColor = (key: keyof CertificateRenderTheme) =>
    normalizeCertificateColor(colorTheme[key], defaultCertificateRenderTheme[key]);

  const safeTheme: CertificateRenderTheme = {
    titleColor: resolveColor("titleColor"),
    certifyTextColor: resolveColor("certifyTextColor"),
    nameColor: resolveColor("nameColor"),
    courseNameColor: resolveColor("courseNameColor"),
    bodyTextColor: resolveColor("bodyTextColor"),
    labelTextColor: resolveColor("labelTextColor"),
    lineColor: resolveColor("lineColor"),
    logoColor: resolveColor("logoColor"),
  };

  const isDefaultBlackTheme = safeTheme.titleColor.toLowerCase() === "#000000";
  const effectiveTitleColor = isDefaultBlackTheme ? "#2E1C2E" : safeTheme.titleColor;
  const effectiveCertifyColor = isDefaultBlackTheme ? "#6C5CFF" : safeTheme.certifyTextColor;
  const effectiveNameColor = isDefaultBlackTheme ? "#2E1C2E" : safeTheme.nameColor;
  const effectiveCourseColor = isDefaultBlackTheme ? "#3C22A9" : safeTheme.courseNameColor;
  const effectiveBodyColor = isDefaultBlackTheme ? "#473A4A" : safeTheme.bodyTextColor;
  const effectiveLabelColor = isDefaultBlackTheme ? "#6B5A70" : safeTheme.labelTextColor;
  const effectiveLineColor = isDefaultBlackTheme ? "#D8CCF2" : safeTheme.lineColor;

  const partnerRoleLabel = partner
    ? lang === "pl"
      ? partner.roleLabelPl
      : partner.roleLabelEn
    : "";

  const partnerBadgeMarkup = partner
    ? `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
        <span style="font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#6C5CFF;">
          ${escapeHtml(partnerRoleLabel)}
        </span>
        <div style="display:inline-flex;align-items:center;justify-content:center;height:52px;padding:8px 18px;border-radius:12px;${
          partner.pillTone === "dark"
            ? "background-color:#2E1C2E;border:1px solid rgba(255,166,204,0.35);box-shadow:0 4px 14px rgba(46,28,46,0.18);"
            : "background-color:#FFFFFF;border:1px solid #E5DDF5;box-shadow:0 4px 14px rgba(46,28,46,0.08);"
        }">
          <img src="${escapeHtml(partner.logoDataUri)}" alt="${escapeHtml(partner.name)}" style="max-height:34px;max-width:190px;width:auto;height:auto;object-fit:contain;display:block;" />
        </div>
      </div>`
    : `<div style="display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:9999px;background:linear-gradient(135deg,#2E1C2E 0%,#3A2046 55%,#3C22A9 100%);color:#FFFFFF;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;box-shadow:0 4px 12px rgba(60,34,169,0.2);">
        <span style="display:inline-block;width:8px;height:8px;border-radius:9999px;background-color:#FFA6CC;"></span>
        <span>${lang === "pl" ? "Kształtujemy Nowe Pokolenie Liderów" : "Shaping the Next Generation of Leaders"}</span>
      </div>`;

  const logoMarkup = platformLogoUrl
    ? `<img src="${escapeHtml(platformLogoUrl)}" alt="Liderzy Jutra" style="height:48px;width:auto;display:block;object-fit:contain;" />`
    : `<div style="height:48px;display:flex;align-items:center;color:${escapeHtml(safeTheme.logoColor)};">${MENTINGO_LOGO_SVG}</div>`;

  const coBrandHeaderMarkup = `<div style="display:flex;align-items:center;justify-content:space-between;width:100%;padding-bottom:16px;border-bottom:1px solid #ECE6F6;">
    <div style="display:flex;flex-direction:column;align-items:flex-start;gap:4px;">
      ${logoMarkup}
      <span style="font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#6B5A70;">
        ${lang === "pl" ? "Ogólnopolski projekt edukacyjny" : "National Youth Leadership Initiative"}
      </span>
    </div>
    ${
      partner
        ? `<div style="display:flex;align-items:center;gap:14px;">
            <span style="display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background-color:#FAF6FA;border:1px solid #E5DDF5;color:#6C5CFF;font-size:15px;font-weight:800;">×</span>
            ${partnerBadgeMarkup}
          </div>`
        : partnerBadgeMarkup
    }
  </div>`;

  const sealSvg = `<svg width="92" height="92" viewBox="0 0 92 92" xmlns="http://www.w3.org/2000/svg" style="display:block;flex-shrink:0;">
    <defs>
      <linearGradient id="ljSealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2E1C2E"/>
        <stop offset="55%" stop-color="#6C5CFF"/>
        <stop offset="100%" stop-color="#FFA6CC"/>
      </linearGradient>
    </defs>
    <circle cx="46" cy="46" r="43" fill="url(#ljSealGrad)"/>
    <circle cx="46" cy="46" r="37" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.85"/>
    <circle cx="46" cy="46" r="31" fill="#2E1C2E"/>
    <polygon points="46,24 49.4,33.6 59.6,33.8 51.4,39.9 54.4,49.6 46,43.8 37.6,49.6 40.6,39.9 32.4,33.8 42.6,33.6" fill="#FFA6CC"/>
    <text x="46" y="61" text-anchor="middle" fill="#FFFFFF" font-size="6.8" font-weight="800" letter-spacing="1.2" font-family="ui-sans-serif, system-ui, sans-serif">LIDERZY JUTRA</text>
    <text x="46" y="70" text-anchor="middle" fill="#FFA6CC" font-size="5.6" font-weight="700" letter-spacing="1.1" font-family="ui-sans-serif, system-ui, sans-serif">ZWERYFIKOWANY</text>
  </svg>`;

  const hasSeparatePartnerAuthor =
    Boolean(partner?.authorName) && partner?.authorName !== "Tyberiusz Wylon";

  const signatureBlockMarkup = signatureImageUrl
    ? `<img src="${escapeHtml(signatureImageUrl)}" alt="${escapeHtml(t.signature)}" style="display:block;margin-bottom:6px;height:58px;width:100%;object-fit:contain;" />`
    : `<div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-height:52px;padding-bottom:6px;text-align:center;">
        <p style="font-size:16px;font-weight:800;color:#2E1C2E;letter-spacing:0.02em;line-height:1.25;">Tyberiusz Wylon</p>
        <p style="font-size:11px;font-weight:600;color:#6C5CFF;line-height:1.25;">${lang === "pl" ? "Założyciel · Liderzy Jutra" : "Founder · Liderzy Jutra"}</p>
        ${
          hasSeparatePartnerAuthor && partner
            ? `<p style="font-size:11px;font-weight:600;color:#6B5A70;margin-top:3px;line-height:1.2;">${escapeHtml(partner.authorName)} · ${escapeHtml(partner.name)}</p>`
            : ""
        }
      </div>`;

  const expiryDateMarkup = expiryDate
    ? `<div style="display:flex;width:190px;flex-direction:column;align-items:center;">
        <p style="font-size:16px;font-weight:700;color:${escapeHtml(effectiveBodyColor)};margin-bottom:6px;">
          ${escapeHtml(expiryDate)}
        </p>
        <div style="width:100%;height:1px;background-color:${escapeHtml(effectiveLineColor)};margin-bottom:6px;"></div>
        <p style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${escapeHtml(effectiveLabelColor)};">
          ${escapeHtml(t.expiryDate)}
        </p>
      </div>`
    : "";

  const footerMetaText = certificateId
    ? `${t.certificateId}: ${certificateId}  ·  liderzyjutra.com`
    : "liderzyjutra.com  ·  Kształtujemy Nowe Pokolenie Liderów";

  const constellationOverlaySvg = `<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0.22;" viewBox="0 0 1200 848" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#6C5CFF" stroke-width="1" fill="none">
      <line x1="40" y1="70" x2="120" y2="115"/>
      <line x1="120" y1="115" x2="85" y2="195"/>
      <line x1="1160" y1="780" x2="1080" y2="730"/>
      <line x1="1080" y1="730" x2="1120" y2="650"/>
    </g>
    <g fill="#FFA6CC">
      <circle cx="40" cy="70" r="3.5"/>
      <circle cx="120" cy="115" r="2.5"/>
      <circle cx="85" cy="195" r="3"/>
      <circle cx="1160" cy="780" r="3.5"/>
      <circle cx="1080" cy="730" r="2.5"/>
      <circle cx="1120" cy="650" r="3"/>
    </g>
  </svg>`;

  const outerStyle = backgroundImageUrl
    ? `position:relative;width:100%;height:100%;padding:28px;background-image:url("${escapeCssUrl(backgroundImageUrl)}");background-size:100% 100%;background-position:center;background-repeat:no-repeat;display:flex;align-items:stretch;justify-content:center;`
    : `position:relative;width:100%;height:100%;padding:26px;background:linear-gradient(135deg,#2E1C2E 0%,#3A2046 52%,#3C22A9 100%);display:flex;align-items:stretch;justify-content:center;`;

  const innerCardStyle = backgroundImageUrl
    ? "position:relative;width:100%;height:100%;border-radius:18px;background-color:rgba(255,255,255,0.92);border:1.5px solid rgba(108,92,255,0.28);padding:34px 52px 24px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;"
    : "position:relative;width:100%;height:100%;border-radius:20px;background-color:#FFFFFF;border:2px solid rgba(255,166,204,0.55);box-shadow:0 24px 60px rgba(15,8,28,0.35);padding:34px 54px 24px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;";

  const certificateBodyMarkup = `<div style="${escapeHtml(outerStyle)}">
    ${backgroundImageUrl ? "" : constellationOverlaySvg}
    <div style="${escapeHtml(innerCardStyle)}">
      <div style="position:absolute;top:0;left:0;right:0;height:7px;background:linear-gradient(90deg,#FFA6CC 0%,#6C5CFF 52%,#3C22A9 100%);"></div>

      ${coBrandHeaderMarkup}

      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px 16px;">
        <div style="display:inline-flex;align-items:center;gap:8px;padding:5px 16px;border-radius:9999px;background-color:#FAF6FA;border:1px solid #E5DDF5;margin-bottom:10px;">
          <span style="display:inline-block;width:7px;height:7px;border-radius:9999px;background-color:#6C5CFF;"></span>
          <span style="font-size:12px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:${escapeHtml(effectiveCertifyColor)};">
            ${escapeHtml(t.courseCompletion)}
          </span>
        </div>

        <p style="font-size:56px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;line-height:1.05;color:${escapeHtml(effectiveTitleColor)};margin-bottom:8px;">
          ${escapeHtml(t.certificate)}
        </p>

        <div style="width:96px;height:4px;border-radius:9999px;background:linear-gradient(90deg,#FFA6CC 0%,#6C5CFF 100%);margin-bottom:18px;"></div>

        <p style="font-size:14px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:${escapeHtml(effectiveLabelColor)};margin-bottom:10px;">
          ${escapeHtml(t.certifyThat)}
        </p>

        <p style="font-size:44px;font-weight:800;letter-spacing:0.02em;line-height:1.15;color:${escapeHtml(effectiveNameColor)};margin-bottom:14px;">
          ${escapeHtml(studentName)}
        </p>

        <p style="font-size:17px;color:${escapeHtml(effectiveBodyColor)};margin-bottom:10px;">
          ${escapeHtml(t.successfulCompletion[certificateKind])}
        </p>

        <div style="display:inline-block;max-width:860px;padding:10px 26px;border-radius:14px;background-color:#FAF6FA;border:1px solid #E5DDF5;border-left:5px solid ${escapeHtml(partner?.accentHex ?? "#6C5CFF")};margin-bottom:12px;">
          <p style="font-size:23px;font-weight:800;line-height:1.3;color:${escapeHtml(effectiveCourseColor)};">
            „${escapeHtml(courseName)}”
          </p>
        </div>

        <p style="font-size:15px;color:${escapeHtml(effectiveBodyColor)};max-width:740px;">
          ${escapeHtml(t.confirmation)}${
            partner
              ? lang === "pl"
                ? ` Program zrealizowany we współpracy z partnerem: ${escapeHtml(partner.name)}.`
                : ` Program delivered in partnership with ${escapeHtml(partner.name)}.`
              : ""
          }
        </p>
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding-top:8px;">
          <div style="display:flex;width:230px;flex-direction:column;align-items:center;">
            <p style="font-size:17px;font-weight:700;color:${escapeHtml(effectiveBodyColor)};margin-bottom:8px;">
              ${escapeHtml(completionDate)}
            </p>
            <div style="width:100%;height:1px;background-color:${escapeHtml(effectiveLineColor)};margin-bottom:6px;"></div>
            <p style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:${escapeHtml(effectiveLabelColor)};">
              ${escapeHtml(t.date)}
            </p>
          </div>

          ${expiryDateMarkup}

          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
            ${sealSvg}
          </div>

          <div style="display:flex;width:270px;flex-direction:column;align-items:center;">
            ${signatureBlockMarkup}
            <div style="width:100%;height:1px;background-color:${escapeHtml(effectiveLineColor)};margin-bottom:6px;"></div>
            <p style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:${escapeHtml(effectiveLabelColor)};">
              ${escapeHtml(t.signature)}
            </p>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:center;padding-top:4px;border-top:1px solid #F1ECF9;">
          <p style="font-size:11px;font-weight:600;letter-spacing:0.08em;color:#82728A;text-align:center;white-space:nowrap;">
            ${escapeHtml(footerMetaText)}
          </p>
        </div>
      </div>
    </div>
  </div>`;

  if (!isDownload) return certificateBodyMarkup;

  return `<div class="mx-auto h-[210mm] w-[297mm] overflow-hidden">${certificateBodyMarkup}</div>`;
}

export type CertificateDocumentOptions = {
  lang?: SupportedLanguages;
  courseName?: string;
  studentName?: string;
};

// File systems cap names at 255 UTF-8 bytes; the slack leaves room for a browser " (1)" suffix.
const MAX_CERTIFICATE_FILENAME_BYTES = 200;
const CERTIFICATE_FILENAME_SEPARATOR = " - ";
const CERTIFICATE_FILENAME_EXTENSION = ".pdf";
const FALLBACK_CERTIFICATE_FILENAME = "certificate.pdf";

export function buildCertificateDocumentTitle({
  lang = "en",
  courseName = "",
}: CertificateDocumentOptions = {}): string {
  const { documentTitle } = certificateTranslations[lang];
  const trimmedCourseName = courseName.trim();

  return trimmedCourseName ? `${documentTitle} – ${trimmedCourseName}` : documentTitle;
}

const sanitizeFilenamePart = (part: string) =>
  part
    // Bidi controls are invisible and can make a name display a fake extension.
    .replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/[<>:"/\\|?*\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const utf8ByteLength = (text: string) => new TextEncoder().encode(text).length;

const truncateFilenamePart = (part: string, maxBytes: number) => {
  let truncatedPart = "";
  let byteLength = 0;

  for (const codePoint of part) {
    byteLength += utf8ByteLength(codePoint);
    if (byteLength > maxBytes) break;
    truncatedPart += codePoint;
  }

  return truncatedPart.replace(/[\s.\-–]+$/, "");
};

const joinFilenameParts = (parts: string[]) =>
  parts.filter(Boolean).join(CERTIFICATE_FILENAME_SEPARATOR);

export function buildCertificatePdfFilename({
  lang = "en",
  courseName = "",
  studentName = "",
}: CertificateDocumentOptions = {}): string {
  const translatedWord = sanitizeFilenamePart(certificateTranslations[lang].fileName);
  const learnerName = sanitizeFilenamePart(studentName);
  // Only the course name is shortened, so the translated word and the learner name always survive.
  const courseBudget =
    MAX_CERTIFICATE_FILENAME_BYTES -
    utf8ByteLength(
      `${joinFilenameParts([translatedWord, learnerName])}${CERTIFICATE_FILENAME_SEPARATOR}${CERTIFICATE_FILENAME_EXTENSION}`,
    );
  const coursePart = truncateFilenamePart(sanitizeFilenamePart(courseName), courseBudget);
  // Safety net for a learner name that alone exceeds the limit.
  const baseName = truncateFilenamePart(
    joinFilenameParts([translatedWord, coursePart, learnerName]),
    MAX_CERTIFICATE_FILENAME_BYTES - utf8ByteLength(CERTIFICATE_FILENAME_EXTENSION),
  );

  return `${baseName}${CERTIFICATE_FILENAME_EXTENSION}`;
}

// Letters that NFD does not split into an ASCII base letter plus a combining mark.
const NON_DECOMPOSING_LETTERS: Record<string, string> = {
  Ł: "L",
  ł: "l",
  ß: "ss",
  Ø: "O",
  ø: "o",
  Đ: "D",
  đ: "d",
  Æ: "AE",
  æ: "ae",
  Œ: "OE",
  œ: "oe",
};
const NON_DECOMPOSING_LETTER_PATTERN = new RegExp(
  `[${Object.keys(NON_DECOMPOSING_LETTERS).join("")}]`,
  "g",
);

const toAsciiFilenamePart = (part: string) =>
  part
    .normalize("NFD")
    .replace(NON_DECOMPOSING_LETTER_PATTERN, (letter) => NON_DECOMPOSING_LETTERS[letter] ?? "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/["\\]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const toAsciiCertificateFilename = (filename: string) => {
  const asciiBaseName = filename
    .replace(/\.pdf$/i, "")
    .split(CERTIFICATE_FILENAME_SEPARATOR)
    .map(toAsciiFilenamePart)
    .filter(Boolean)
    .join(CERTIFICATE_FILENAME_SEPARATOR);

  return /[a-z0-9]/i.test(asciiBaseName)
    ? `${asciiBaseName}${CERTIFICATE_FILENAME_EXTENSION}`
    : FALLBACK_CERTIFICATE_FILENAME;
};

// RFC 5987 attr-char excludes the sub-delims that encodeURIComponent leaves unescaped.
const encodeRfc5987Value = (value: string) =>
  encodeURIComponent(value).replace(
    /['()*!]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );

export function buildCertificateContentDisposition(filename: string): string {
  return `attachment; filename="${toAsciiCertificateFilename(filename)}"; filename*=UTF-8''${encodeRfc5987Value(filename)}`;
}

export function buildCertificateHtmlDocument(
  html: string,
  options: CertificateDocumentOptions = {},
): string {
  // Chromium copies <html lang> and <title> into the PDF /Lang and /Title entries.
  return `<!DOCTYPE html>
<html lang="${options.lang ?? "en"}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      html, body {
        width: 297mm;
        height: 210mm;
        overflow: hidden;
        background-color: white;
      }
      body > * {
        width: 297mm;
        height: 210mm;
        transform-origin: top left;
      }
    </style>
    <title>${escapeHtml(buildCertificateDocumentTitle(options))}</title>
    <style>${CERTIFICATE_STYLES}</style>
    ${CERTIFICATE_CONTENT_SECURITY_POLICY}
  </head>
  <body>
    ${html}
  </body>
</html>`;
}

/** The Liderzy Jutra wordmark, shown wherever a tenant has not uploaded its own logo. */
export const LIDERZY_JUTRA_LOGO_SVG = `<svg style="height:100%;width:auto;display:block;" xmlns="http://www.w3.org/2000/svg" viewBox="201.27 195.16 984.81 318.29" fill="none"><title>Liderzy Jutra</title><path fill-rule="evenodd" fill="#6C5CFF" d="M412.97 486.73C386.22 486.51 387.66 486.68 386.82 483.60C386.26 481.54 386.60 477.49 387.62 474.04C389.96 466.19 390.10 465.30 389.05 465.38C388.70 465.41 386.62 466.56 384.42 467.94C376.12 473.14 369.49 475.35 361.28 475.64C356.12 475.82 354.15 475.60 349.16 474.26C345.27 473.21 344.37 473.42 335.89 477.25C335.05 477.63 333.66 478.13 332.79 478.37C331.93 478.60 330.14 479.14 328.83 479.56C325.53 480.62 316.61 482.41 312.05 482.93C299.62 484.34 287.89 483.49 278.75 480.50C268.97 477.31 259.36 471.85 251.27 464.90C238.72 454.12 230.60 438.00 228.50 419.70C227.79 413.46 228.24 402.75 229.44 397.53C232.33 384.97 238.52 373.85 247.79 364.59C257.56 354.82 270.56 349.64 285.26 349.66C293.14 349.67 300.95 351.51 306.55 354.67C322.97 363.93 331.28 378.40 331.31 397.74C331.32 404.24 330.96 406.74 329.21 412.13C324.83 425.67 312.21 437.02 298.66 439.62C283.12 442.60 267.02 433.86 262.06 419.73C260.07 414.08 259.67 405.68 261.10 399.92C263.10 391.91 269.07 384.21 275.50 381.37C280.27 379.25 286.48 378.91 291.22 380.50C296.21 382.17 300.47 385.63 302.51 389.67C303.51 391.62 304.66 396.44 304.65 398.58C304.65 400.44 303.61 404.50 302.59 406.64C300.34 411.35 294.76 414.49 290.01 413.71C287.20 413.25 286.10 412.43 286.10 410.79C286.10 409.61 286.31 409.34 287.90 408.36C290.81 406.58 291.77 405.70 292.39 404.23C295.11 397.79 289.20 391.95 282.75 394.72C278.63 396.49 276.25 400.70 276.25 406.22C276.25 411.31 278.07 415.37 281.62 418.23C291.34 426.07 306.42 419.15 310.20 405.12C311.02 402.10 311.03 394.18 310.23 391.30C309.10 387.20 308.52 385.96 306.09 382.37C303.01 377.83 297.57 374.09 291.78 372.53C288.30 371.60 280.70 371.57 277.39 372.48C267.43 375.21 259.12 383.25 254.86 394.26C252.59 400.14 252.20 402.45 252.20 410.05C252.20 417.33 252.45 419.04 254.33 424.74C258.10 436.18 266.32 444.95 277.78 449.79C291.42 455.54 305.39 454.23 318.86 445.93C322.92 443.43 325.05 441.75 329.03 437.91C332.80 434.27 341.78 423.16 341.78 422.14C341.78 421.97 341.34 421.36 340.79 420.80C340.10 420.07 339.88 419.55 340.06 418.99C340.35 418.09 344.81 414.16 348.02 411.98L350.20 410.51L348.83 409.26C348.08 408.57 347.46 407.86 347.46 407.68C347.46 406.60 353.07 402.81 357.34 401.01C358.71 400.43 360.33 399.54 360.94 399.04L362.04 398.12L360.62 396.89C359.84 396.21 359.20 395.46 359.20 395.21C359.20 394.44 362.29 392.23 365.64 390.59C368.55 389.18 372.02 387.97 377.11 386.60C378.10 386.33 379.04 385.98 379.19 385.83C379.34 385.67 378.64 384.81 377.63 383.92C375.32 381.88 375.40 381.21 378.14 379.87C383.11 377.43 389.18 376.16 395.82 376.16C399.45 376.16 399.99 375.74 399.11 373.65C398.31 371.73 398.45 370.89 399.63 370.43C401.03 369.88 408.86 369.88 411.47 370.42C420.45 372.30 420.72 372.28 420.15 369.80C419.53 367.13 419.57 367.07 422.00 367.07C424.77 367.07 428.76 368.10 434.44 370.30C436.89 371.25 439.10 371.94 439.36 371.83C439.68 371.71 439.76 371.21 439.62 370.31C439.19 367.68 440.61 367.33 444.42 369.10C447.46 370.51 454.82 374.79 455.51 375.55C455.88 375.96 456.28 376.73 456.40 377.27C456.52 377.80 456.77 378.84 456.95 379.56C457.14 380.29 457.30 381.10 457.30 381.36C457.30 382.10 454.98 381.94 450.59 380.88C436.67 377.53 421.74 377.27 408.44 380.17C404.25 381.08 397.24 383.28 394.42 384.57C393.07 385.19 391.31 385.93 390.51 386.22C389.71 386.51 387.49 387.63 385.58 388.71C383.68 389.78 381.52 391.00 380.80 391.40C378.17 392.88 370.35 398.64 366.67 401.81C359.50 407.98 353.47 414.44 346.29 423.66C339.29 432.65 338.38 433.79 336.24 436.26C330.13 443.33 322.70 449.05 314.80 452.76C296.54 461.35 273.88 456.95 259.96 442.12C258.13 440.17 256.54 438.74 256.41 438.94C256.10 439.45 258.73 443.34 261.28 446.12C267.76 453.21 275.79 457.63 286.29 459.90C287.70 460.21 291.22 460.39 295.57 460.39C301.59 460.38 303.03 460.26 305.80 459.54C320.50 455.68 330.17 448.21 347.82 427.09C360.02 412.48 369.69 403.22 379.33 396.90C398.49 384.34 417.32 380.09 441.01 382.95C446.96 383.67 457.28 385.78 458.85 386.59C459.46 386.90 461.02 388.19 462.32 389.45C467.26 394.22 470.68 395.86 476.24 396.12C479.37 396.27 480.25 396.16 483.05 395.27C488.51 393.55 488.84 393.57 493.61 395.99C501.71 400.10 506.73 401.61 513.92 402.09C516.70 402.27 518.77 402.17 521.69 401.70C523.87 401.35 528.14 400.93 531.16 400.77C534.18 400.61 537.16 400.31 537.79 400.11C541.11 399.03 544.92 396.17 545.79 394.08C547.38 390.26 545.01 385.56 540.92 384.46C539.54 384.09 538.95 384.17 536.11 385.08C531.51 386.55 530.15 387.31 527.49 389.84C524.11 393.06 523.37 393.30 516.38 393.34C510.99 393.37 510.22 393.29 506.92 392.31C500.74 390.48 495.55 387.68 495.55 386.18C495.55 385.88 496.06 384.10 496.69 382.21C499.94 372.42 495.88 361.69 486.97 356.56C485.54 355.74 484.08 354.96 483.72 354.83C481.12 353.91 487.66 351.07 492.47 351.04L494.88 351.02L497.01 348.16C500.01 344.15 504.85 339.40 507.15 338.23C510.70 336.42 513.72 335.90 519.04 336.18C522.53 336.37 524.71 336.28 527.37 335.85C533.45 334.86 540.20 335.15 548.77 336.78C549.81 336.98 551.51 337.23 552.56 337.34L554.45 337.55L551.99 336.56C545.55 333.99 536.93 332.79 529.95 333.49C527.59 333.73 523.11 333.88 519.98 333.82C513.31 333.69 510.82 334.10 506.93 335.93C503.92 337.34 500.51 340.43 497.07 344.83C495.08 347.38 493.65 348.15 488.92 349.28C487.05 349.72 483.53 350.77 481.09 351.60C478.66 352.44 476.28 353.06 475.80 352.99C475.33 352.92 474.67 352.39 474.35 351.80C473.81 350.80 473.82 350.70 474.64 350.03C475.51 349.31 479.80 347.89 486.65 346.05C492.03 344.60 492.40 344.43 493.76 342.69C494.43 341.83 496.30 339.72 497.92 338.00C499.53 336.27 500.86 334.55 500.86 334.17C500.86 333.12 495.92 327.65 493.01 325.46C486.65 320.69 479.69 319.97 474.50 323.54C468.19 327.89 466.90 338.13 471.18 350.03C472.83 354.64 473.62 355.57 476.10 355.88C481.78 356.58 484.78 357.66 488.08 360.17C493.27 364.10 495.99 370.31 495.44 376.91C495.25 379.21 494.84 380.67 493.16 385.05C492.68 386.31 492.66 386.70 493.06 387.33C494.56 389.66 502.81 393.64 508.81 394.93C513.63 395.96 523.52 395.37 526.38 393.88C526.82 393.66 527.99 392.57 528.98 391.47C531.02 389.20 534.22 387.42 537.42 386.76C541.13 385.99 543.57 387.49 543.94 390.77C544.22 393.25 543.37 394.67 540.61 396.30C537.39 398.21 533.76 399.12 531.65 398.56C529.39 397.95 528.88 397.99 524.14 399.06C519.16 400.19 512.85 400.34 508.43 399.42C505.63 398.84 499.13 396.78 498.39 396.24C498.18 396.09 496.74 395.28 495.17 394.44C493.61 393.60 491.66 392.54 490.84 392.08C489.03 391.06 487.77 391.16 483.81 392.67C480.08 394.09 474.64 394.21 471.25 392.94C467.03 391.36 463.56 388.36 461.29 384.30C459.48 381.07 458.81 378.45 458.81 374.56C458.81 370.54 459.69 367.58 461.87 364.20C462.77 362.82 463.36 361.45 463.36 360.76C463.36 360.13 462.69 357.67 461.88 355.29C458.15 344.43 458.02 336.51 461.44 329.03C463.65 324.20 468.13 319.61 473.03 317.16C477.19 315.08 480.46 314.32 485.31 314.28C493.90 314.21 498.73 316.53 506.47 324.42C511.71 329.77 512.59 330.12 519.98 329.81C538.08 329.05 537.37 329.04 543.28 330.12C550.31 331.41 556.44 333.31 561.46 335.75C564.63 337.30 565.94 338.20 567.94 340.21C571.20 343.48 572.06 345.93 572.06 351.89C572.06 361.09 569.30 370.15 563.60 379.70C562.53 381.50 555.47 390.88 552.33 394.69C551.05 396.25 550.19 397.58 550.42 397.66C551.38 397.98 557.44 394.19 559.90 391.73C562.48 389.15 567.53 381.35 573.67 370.48C574.08 369.75 575.06 368.04 575.84 366.69C579.93 359.60 588.47 341.62 590.17 336.50C590.98 334.05 591.09 330.25 590.44 326.17C589.40 319.53 589.33 317.80 590.01 314.76C591.22 309.40 593.78 305.98 596.48 306.12C598.64 306.23 598.86 306.10 600.26 303.70C603.32 298.47 607.24 295.81 609.88 297.17C610.52 297.51 611.23 298.11 611.44 298.51C612.03 299.61 611.90 302.14 611.06 305.72C609.18 313.80 609.02 315.63 610.00 317.56C610.54 318.61 611.92 318.34 614.14 316.76C618.20 313.86 619.77 313.47 621.94 314.80C623.37 315.67 623.80 317.25 623.41 320.19C622.96 323.60 620.65 327.00 616.48 330.41C611.47 334.50 608.30 339.61 604.66 349.46C603.58 352.38 602.38 355.61 602.00 356.66C601.61 357.70 600.41 360.93 599.33 363.85C598.25 366.77 596.63 371.11 595.73 373.51C594.83 375.90 593.47 379.56 592.70 381.65C586.60 398.22 584.62 402.06 579.28 407.77C572.22 415.32 546.66 432.84 529.37 441.99C526.71 443.40 524.04 444.87 523.44 445.26C521.80 446.34 519.04 452.75 519.04 455.47C519.04 457.15 519.21 457.27 528.69 462.30C530.57 463.29 534.63 465.46 537.72 467.11C546.38 471.76 549.78 472.71 557.59 472.72C569.27 472.72 577.30 476.89 579.29 483.99C580.11 486.92 581.00 486.79 561.07 486.74C551.42 486.72 542.83 486.54 541.98 486.35C538.64 485.58 506.31 474.55 503.61 473.25C497.46 470.30 493.65 467.07 491.12 462.67C490.20 461.06 489.39 460.11 488.83 459.97C488.34 459.85 486.37 460.26 484.28 460.93C479.29 462.51 472.68 464.22 468.09 465.11C453.05 468.03 448.34 468.73 439.88 469.32C437.27 469.50 430.88 469.66 425.67 469.68C420.46 469.69 415.53 469.86 414.70 470.05C413.12 470.42 412.23 471.27 412.23 472.40C412.23 473.03 412.58 473.06 416.87 472.86C420.40 472.68 422.11 472.77 424.01 473.22C429.33 474.48 433.70 477.15 436.48 480.83C438.93 484.07 439.25 486.38 437.31 486.78C436.95 486.85 426.00 486.83 412.97 486.73ZM432.09 482.22C432.37 481.77 430.02 479.74 428.08 478.75C425.93 477.65 421.90 476.88 418.07 476.83C413.55 476.76 413.19 477.42 417.45 477.97C421.68 478.51 425.06 479.61 427.54 481.24C429.40 482.46 431.64 482.95 432.09 482.22ZM411.78 463.15C415.45 455.80 417.36 446.73 416.23 441.94C415.59 439.23 414.78 437.80 413.01 436.29C408.11 432.10 399.73 432.92 384.69 439.08C379.87 441.06 378.04 442.24 380.46 441.82C381.16 441.70 382.16 441.45 382.68 441.27C384.42 440.65 392.20 438.58 393.99 438.26C402.40 436.75 403.24 436.66 405.56 437.12C408.69 437.74 410.51 438.74 411.85 440.60C413.48 442.85 413.86 444.67 413.62 449.05C413.43 452.52 412.29 459.06 411.47 461.36C411.03 462.61 410.61 464.76 410.81 464.76C410.90 464.76 411.33 464.04 411.78 463.15ZM533.43 413.02C543.47 409.97 554.20 404.74 561.08 399.55C563.89 397.42 567.32 393.75 569.85 390.17C574.06 384.18 588.07 358.12 590.61 351.54C591.05 350.40 591.64 348.95 591.92 348.32C592.77 346.45 595.05 340.15 595.77 337.72C596.78 334.29 596.69 329.55 595.49 323.97C594.94 321.41 594.38 319.21 594.26 319.08C593.85 318.67 594.02 323.30 594.48 324.85C595.50 328.30 594.79 335.69 592.94 340.94C590.84 346.91 583.74 361.06 576.79 373.13C574.45 377.19 572.19 381.11 571.78 381.84C567.00 390.22 565.72 391.99 562.25 394.98C557.05 399.49 548.39 404.43 534.56 410.80C530.92 412.48 527.60 414.07 527.18 414.34C526.51 414.76 526.58 414.79 527.75 414.58C528.48 414.45 531.03 413.75 533.43 413.02ZM239.14 385.28C239.14 384.66 244.10 377.54 246.56 374.64C249.11 371.62 253.55 367.63 256.86 365.37C259.52 363.55 265.85 360.58 269.63 359.37C271.29 358.84 274.70 358.05 277.20 357.62C294.53 354.65 309.87 360.74 319.93 374.58C321.40 376.61 322.32 377.58 322.39 377.20C322.54 376.41 321.72 374.82 319.22 371.04C313.48 362.38 304.64 356.68 293.30 354.34C288.84 353.42 279.81 353.39 275.66 354.29C269.59 355.59 262.99 358.35 257.69 361.80C249.94 366.84 243.19 374.63 239.45 382.87C238.25 385.50 238.22 385.62 238.76 385.62C238.96 385.62 239.14 385.47 239.14 385.28ZM528.58 382.95C536.32 381.38 544.57 377.22 551.04 371.63C553.79 369.25 566.67 356.28 567.60 354.95C568.37 353.85 568.49 352.30 567.80 352.31C567.02 352.33 564.77 354.20 559.27 359.39C549.71 368.42 547.77 369.94 540.39 374.16C535.81 376.77 532.25 378.25 527.94 379.31C524.17 380.24 522.14 380.42 516.21 380.38C511.41 380.34 510.63 380.41 511.10 380.85C511.71 381.42 515.93 382.85 517.71 383.09C520.17 383.41 526.68 383.33 528.58 382.95ZM507.30 379.19C508.53 377.53 508.73 377.08 508.24 376.98C507.25 376.77 506.59 377.19 505.78 378.51C505.00 379.80 504.75 381.62 505.38 381.39C505.58 381.33 506.44 380.33 507.30 379.19ZM487.77 369.59C486.30 366.72 483.28 363.80 480.87 362.90C476.63 361.31 472.02 362.21 468.81 365.25C466.90 367.05 466.06 368.38 466.53 368.85C466.65 368.97 467.35 368.53 468.09 367.88C470.69 365.60 472.31 364.99 475.86 365.00C478.63 365.00 479.34 365.14 480.97 366.01C484.45 367.88 486.20 370.00 488.21 374.83C488.45 375.40 488.56 375.08 488.65 373.56C488.75 371.96 488.57 371.14 487.77 369.59ZM454.11 372.95C450.42 368.11 451.50 363.07 457.14 358.71L459.22 357.11L460.15 357.99C461.30 359.07 461.37 360.68 460.32 362.16C458.91 364.14 457.20 368.25 456.58 371.14C456.25 372.72 455.78 374.08 455.55 374.15C455.32 374.23 454.68 373.69 454.11 372.95ZM520.57 370.32C525.01 369.15 528.24 366.36 530.27 361.92C531.11 360.09 531.28 359.19 531.28 356.49C531.27 352.69 530.39 350.09 528.20 347.38C526.36 345.11 526.07 344.88 523.20 343.48C520.96 342.38 520.42 342.27 517.12 342.27C513.76 342.27 513.33 342.36 510.99 343.54C507.85 345.13 505.37 347.47 504.03 350.10C503.19 351.75 502.98 352.75 502.85 355.71C502.71 358.87 502.80 359.57 503.60 361.50C505.34 365.69 508.92 368.94 513.16 370.15C516.00 370.96 517.92 371.01 520.57 370.32ZM659.13 362.70C659.11 362.50 659.12 362.16 659.17 361.96C659.88 358.90 661.05 330.76 661.06 316.79C661.07 306.65 661.16 304.53 661.60 304.36C662.31 304.09 664.82 305.41 665.99 306.67C666.94 307.69 666.94 307.70 666.86 314.73C666.74 326.33 664.97 341.78 662.59 352.11C661.04 358.81 660.14 362.04 659.70 362.51C659.41 362.82 659.15 362.90 659.13 362.70ZM668.98 361.94C668.87 361.10 669.08 356.50 669.59 348.51C669.88 343.83 670.40 334.37 670.73 327.50C671.49 311.92 671.57 311.03 672.28 311.03C673.39 311.03 675.35 312.10 676.20 313.16C677.01 314.18 677.05 314.49 676.86 318.22C676.65 322.22 675.89 329.16 674.87 336.21C673.27 347.30 669.31 364.60 668.98 361.94ZM518.42 357.19C516.57 356.65 514.49 353.45 514.49 351.13C514.49 347.63 518.52 344.42 521.87 345.26C523.12 345.57 523.07 345.91 521.66 346.71C520.69 347.26 520.52 347.57 520.62 348.59C520.70 349.46 521.04 349.98 521.76 350.39C522.71 350.92 522.87 350.90 523.85 350.17C524.43 349.74 524.97 349.06 525.04 348.66C525.29 347.31 525.80 347.27 526.58 348.56C528.25 351.28 527.13 355.42 524.35 356.84C522.77 357.64 520.46 357.78 518.42 357.19ZM631.61 354.50C631.31 354.21 631.15 352.76 631.14 350.43C631.14 345.92 629.26 330.42 627.31 318.78C626.61 314.63 627.45 312.59 630.23 311.64C631.79 311.11 631.93 311.12 632.27 311.75C633.28 313.65 633.75 335.80 633.03 347.29C632.60 354.01 632.36 355.25 631.61 354.50ZM640.47 348.80C640.38 348.33 640.02 344.20 639.68 339.62C639.02 330.70 638.61 326.38 637.76 319.14C636.47 308.19 636.54 307.08 638.63 305.99C639.20 305.69 640.18 305.17 640.80 304.84C641.57 304.42 642.05 304.35 642.31 304.62C642.90 305.21 642.80 336.08 642.19 342.64C641.62 348.86 641.48 349.65 640.99 349.65C640.79 349.65 640.56 349.27 640.47 348.80ZM556.73 346.83C558.14 346.24 558.47 345.31 557.37 345.02C555.95 344.65 554.23 346.02 554.85 347.03C555.13 347.48 555.19 347.48 556.73 346.83ZM651.22 343.69C651.22 343.28 651.05 340.75 650.85 338.06C648.88 312.40 648.35 301.56 648.97 300.35C650.12 298.10 652.37 297.54 654.14 299.07L655.20 299.99L655.10 306.74C654.96 315.69 654.16 326.57 652.91 336.40C652.61 338.79 652.36 341.37 652.36 342.12C652.36 342.88 652.10 343.71 651.79 343.97C651.32 344.36 651.22 344.31 651.22 343.69ZM624.33 304.68C624.33 303.69 629.33 283.38 630.56 279.41C630.88 278.37 631.14 276.71 631.14 275.72C631.15 273.67 632.59 275.05 616.56 261.78C611.98 257.98 608.10 254.66 607.94 254.39C607.78 254.12 607.83 253.79 608.03 253.66C608.54 253.35 618.75 252.51 632.72 251.61C640.04 251.15 638.99 252.40 645.73 236.03C649.36 227.22 651.60 222.23 651.94 222.23C652.72 222.23 652.47 221.68 658.22 236.05C663.49 249.24 664.00 250.31 665.20 250.79C665.74 251.01 668.82 251.36 672.05 251.58C690.92 252.83 694.82 253.15 695.84 253.52C696.67 253.83 696.53 254.01 693.57 256.54C691.84 258.02 690.00 259.60 689.48 260.05C688.95 260.49 685.46 263.39 681.71 266.49C677.96 269.59 674.42 272.65 673.85 273.29C672.60 274.69 672.56 275.64 673.58 279.47C674.01 281.06 675.21 285.79 676.24 289.97C677.28 294.16 678.57 299.26 679.12 301.30C679.82 303.93 679.99 305.13 679.71 305.42C679.29 305.84 679.32 305.85 661.31 294.61C656.57 291.66 652.63 289.44 652.10 289.44C651.18 289.44 649.89 290.20 635.50 299.23C627.27 304.39 625.05 305.71 624.61 305.72C624.46 305.72 624.33 305.26 624.33 304.68ZM636.34 293.94C638.79 292.46 643.05 289.82 645.78 288.07C649.54 285.68 651.08 284.90 652.06 284.90C653.06 284.90 655.00 285.92 660.53 289.36C664.47 291.82 668.74 294.46 670.02 295.23C672.27 296.59 673.57 296.99 673.57 296.31C673.57 295.75 669.11 278.35 668.67 277.21C668.07 275.62 668.18 273.49 668.93 272.31C669.29 271.73 671.81 269.46 674.51 267.26C681.90 261.26 686.50 257.16 686.17 256.86C685.89 256.62 682.46 256.31 669.02 255.32C665.79 255.08 662.71 254.67 662.18 254.39C661.38 253.99 660.45 252.06 656.92 243.50C652.35 232.41 652.15 231.97 651.78 232.34C651.52 232.60 649.19 238.13 646.24 245.52C643.52 252.31 643.03 253.30 641.99 254.12C641.18 254.75 639.95 254.93 633.54 255.35C625.84 255.84 618.37 256.65 617.99 257.03C617.62 257.40 618.66 258.35 626.40 264.73C635.10 271.90 635.69 272.47 635.69 273.79C635.69 274.32 634.50 279.57 633.04 285.47C631.58 291.36 630.39 296.28 630.39 296.41C630.39 297.15 632.41 296.31 636.34 293.94ZM635.11 290.55C634.82 290.09 636.13 284.15 637.66 278.89C638.91 274.62 638.92 272.50 637.71 270.65C637.36 270.11 635.52 268.51 633.63 267.09C628.85 263.49 624.80 259.69 625.28 259.23C625.63 258.89 638.10 257.62 641.03 257.63C643.58 257.64 644.67 256.44 646.74 251.39C647.77 248.89 648.75 246.50 648.92 246.08C649.09 245.67 649.70 244.22 650.26 242.87C650.83 241.51 651.45 240.24 651.63 240.05C652.15 239.51 652.83 240.65 654.65 245.11C655.54 247.31 656.64 249.97 657.09 251.01C657.54 252.05 658.22 253.62 658.59 254.50C659.78 257.27 659.71 257.25 669.47 258.07C674.33 258.47 678.44 258.95 678.62 259.12C678.79 259.30 678.73 259.76 678.48 260.15C678.02 260.86 673.59 264.67 668.55 268.69C664.41 272.00 664.49 271.35 666.95 281.16C668.11 285.77 669.00 289.83 668.93 290.16C668.78 290.90 667.76 290.77 666.41 289.84C662.77 287.33 652.73 281.49 652.04 281.49C651.58 281.49 647.93 283.50 643.92 285.96C636.00 290.82 635.45 291.11 635.11 290.55Z"/><g transform="translate(728.499 298.600) scale(1.71344) translate(-259.950 -252.760)"><path fill-rule="evenodd" fill="#2E1C2E" d="M273.34 345.45C273.15 345.37 272.73 345.29 272.40 345.28C272.07 345.28 270.76 344.93 269.49 344.51C267.35 343.81 267.05 343.65 265.55 342.51C264.65 341.83 263.76 341.10 263.57 340.88C262.79 340.02 261.28 337.31 260.75 335.82C260.20 334.31 260.18 334.14 260.07 330.87C259.95 327.68 259.96 327.45 260.29 326.82C260.83 325.75 261.47 325.60 265.19 325.61C268.66 325.63 269.27 325.75 269.83 326.57C270.15 327.04 270.18 327.26 270.10 328.62C270.01 330.22 270.27 332.29 270.69 333.33C271.12 334.39 272.27 335.13 274.35 335.70C276.05 336.17 277.13 336.05 278.71 335.21C279.71 334.68 279.94 334.48 280.30 333.75L280.72 332.91L280.84 323.68C280.96 314.74 280.95 314.42 280.63 313.80C280.12 312.79 279.64 312.64 276.81 312.60C274.71 312.57 274.23 312.52 273.59 312.22C272.92 311.91 272.81 311.77 272.62 311.08C272.49 310.60 272.41 309.19 272.41 307.45C272.41 304.16 272.54 303.75 273.67 303.34C274.30 303.12 276.34 302.85 277.29 302.87C277.52 302.87 280.35 302.91 283.59 302.95C290.17 303.02 291.08 303.13 291.57 303.95C291.98 304.61 292.07 309.40 291.92 322.91L291.80 333.92L291.33 335.44C291.08 336.27 290.65 337.36 290.37 337.86C289.74 339.02 287.96 341.01 286.63 342.05C285.29 343.10 281.33 345.03 280.04 345.25C278.65 345.50 273.75 345.64 273.34 345.45ZM314.01 345.42C313.55 345.34 312.72 345.21 312.16 345.13C311.61 345.05 310.74 344.81 310.23 344.60C309.72 344.39 309.00 344.10 308.63 343.95C308.27 343.81 307.70 343.49 307.37 343.25C307.05 343.01 306.37 342.57 305.86 342.28C304.82 341.70 304.29 341.17 303.02 339.49C301.98 338.12 301.23 336.67 301.07 335.76C301.00 335.40 300.84 334.68 300.69 334.17C300.44 333.26 300.32 329.80 300.34 323.16C300.34 321.77 300.33 319.43 300.32 317.95C300.23 309.91 300.41 304.61 300.78 303.95C300.90 303.74 301.32 303.41 301.71 303.21C302.38 302.87 302.56 302.86 305.56 302.96C309.06 303.09 309.69 303.25 310.25 304.12C310.55 304.60 310.58 304.83 310.48 305.93C310.33 307.54 310.36 315.96 310.54 325.18C310.69 333.24 310.67 333.12 311.88 334.21C313.24 335.44 314.48 335.87 316.70 335.88C319.85 335.91 321.76 334.98 322.71 332.95C323.26 331.79 323.34 330.84 323.33 325.85C323.32 323.54 323.33 317.83 323.34 313.17C323.37 303.56 323.36 303.64 324.54 303.17C325.53 302.77 330.45 302.79 331.83 303.21C332.83 303.50 332.84 303.51 333.14 304.42C333.41 305.24 333.43 306.01 333.41 311.81C333.39 315.37 333.38 318.78 333.39 319.38C333.47 324.68 333.41 330.42 333.26 332.46C333.10 334.72 333.03 335.03 332.52 336.11C332.21 336.75 331.90 337.47 331.83 337.70C331.76 337.94 331.54 338.31 331.33 338.55C331.13 338.78 330.80 339.23 330.61 339.55C330.24 340.17 328.27 342.03 327.23 342.74C325.70 343.78 323.72 344.59 320.94 345.28C319.91 345.54 319.10 345.60 317.24 345.59C315.93 345.57 314.48 345.50 314.01 345.42ZM377.13 344.95C376.03 344.73 375.55 344.38 375.31 343.67C374.99 342.68 374.89 336.68 374.91 319.81C374.93 306.89 374.97 304.93 375.20 304.24C375.64 302.92 375.50 302.94 385.35 302.92L393.82 302.91L396.44 303.42C398.08 303.74 399.46 304.11 400.11 304.41C401.44 305.02 404.19 307.05 404.70 307.80C404.92 308.11 405.30 308.60 405.55 308.90C406.39 309.87 407.50 312.51 407.88 314.40C408.36 316.84 408.36 320.14 407.88 321.80C407.25 323.95 405.78 326.73 404.62 327.95C403.15 329.51 402.96 329.86 403.07 330.80C403.16 331.58 404.38 333.92 405.34 335.18C405.59 335.49 405.98 336.08 406.21 336.47C407.50 338.66 407.85 339.24 408.57 340.31C409.88 342.27 410.28 343.19 410.16 343.92C410.06 344.54 410.03 344.56 409.10 344.75C407.88 344.98 401.42 344.98 400.02 344.74C399.07 344.58 398.86 344.47 398.08 343.70C397.60 343.22 397.01 342.49 396.77 342.08C396.53 341.66 395.84 340.49 395.22 339.47C394.61 338.45 393.98 337.28 393.82 336.86C393.53 336.10 392.46 334.54 391.52 333.54C390.85 332.82 389.76 332.50 388.37 332.60C386.81 332.72 386.12 333.06 385.90 333.81C385.80 334.17 385.71 335.98 385.71 338.13C385.71 340.16 385.70 342.16 385.69 342.57C385.67 344.57 384.95 344.94 381.08 344.92C379.69 344.91 378.37 344.95 378.14 344.99C377.91 345.03 377.45 345.02 377.13 344.95ZM417.22 344.94C415.28 344.88 413.56 344.78 413.41 344.70C412.54 344.30 413.21 340.92 414.52 339.13C414.72 338.86 415.26 337.68 415.71 336.53C416.16 335.37 416.92 333.71 417.39 332.83C417.87 331.95 418.35 330.97 418.45 330.64C418.56 330.32 418.84 329.68 419.07 329.23C419.30 328.77 419.49 328.29 419.49 328.16C419.49 328.04 419.71 327.50 419.99 326.97C421.06 324.91 423.69 319.44 423.69 319.27C423.69 319.17 423.80 318.87 423.93 318.60C424.06 318.34 424.67 316.98 425.29 315.59C425.90 314.21 427.31 311.25 428.41 309.01C429.51 306.78 430.41 304.83 430.41 304.68C430.41 304.12 431.57 303.10 432.63 302.75C433.61 302.42 433.70 302.41 434.72 302.67C435.57 302.89 435.91 303.07 436.38 303.59C436.70 303.95 436.97 304.37 436.97 304.52C436.97 304.67 437.15 305.14 437.37 305.57C438.52 307.79 440.65 312.35 440.92 313.16C441.09 313.67 441.40 314.40 441.61 314.80C441.82 315.19 442.08 315.80 442.19 316.14C442.30 316.49 442.71 317.38 443.11 318.12C443.50 318.86 443.87 319.65 443.92 319.89C443.97 320.12 444.44 321.09 444.95 322.03C445.46 322.97 445.88 323.79 445.88 323.85C445.88 323.96 446.67 325.80 447.60 327.87C447.90 328.52 448.27 329.25 448.44 329.50C448.61 329.74 448.93 330.45 449.16 331.07C449.40 331.69 449.73 332.47 449.91 332.80C450.50 333.92 451.71 336.62 451.83 337.11C451.90 337.38 452.09 337.79 452.25 338.03C452.42 338.27 452.65 338.76 452.77 339.13C452.89 339.50 453.16 340.03 453.37 340.31C454.13 341.33 454.60 343.05 454.38 344.06C454.19 344.90 453.75 345.00 449.83 345.02C446.55 345.03 446.24 345.01 445.46 344.67C444.18 344.11 443.32 343.11 442.80 341.54C442.65 341.09 441.40 340.27 440.44 339.99C439.21 339.63 427.18 339.61 426.34 339.97C425.60 340.28 424.82 341.13 424.27 342.22C423.48 343.80 421.91 345.17 421.00 345.07C420.86 345.05 419.16 344.99 417.22 344.94ZM350.13 344.68C349.02 344.19 349.05 344.67 349.08 328.83C349.11 314.62 349.11 314.58 348.75 313.89C348.56 313.50 348.13 313.02 347.80 312.82C347.22 312.46 347.06 312.45 343.71 312.50C341.80 312.53 340.06 312.50 339.85 312.42C339.64 312.35 339.28 311.99 339.05 311.63C338.65 311.00 338.64 310.88 338.64 307.87C338.64 305.27 338.69 304.66 338.93 304.15C339.49 302.97 338.79 303.03 354.44 302.99C369.95 302.95 369.27 302.90 369.80 304.02C370.22 304.91 370.16 310.60 369.72 311.49C369.30 312.34 368.70 312.47 364.76 312.55C361.76 312.61 361.31 312.65 360.71 312.96C360.26 313.19 359.98 313.47 359.89 313.78C359.81 314.04 359.73 319.28 359.71 325.43C359.69 331.58 359.66 336.88 359.65 337.20C359.63 337.52 359.63 339.05 359.65 340.59C359.68 343.78 359.55 344.28 358.60 344.57C358.30 344.67 356.39 344.78 354.35 344.83C351.44 344.89 350.55 344.86 350.13 344.68ZM436.55 329.88C437.38 329.48 437.42 328.84 436.70 327.30C436.39 326.62 436.13 325.96 436.13 325.83C436.13 325.70 435.91 325.20 435.64 324.71C435.37 324.23 435.02 323.39 434.85 322.85C434.21 320.79 433.28 321.20 432.02 324.09C431.38 325.56 431.19 325.99 430.59 327.35C429.94 328.81 430.01 329.55 430.81 329.90C431.60 330.24 435.81 330.22 436.55 329.88ZM393.15 322.76C395.28 322.58 395.91 322.18 396.77 320.50C397.28 319.49 397.36 319.14 397.43 317.76C397.51 316.26 397.49 316.13 397.00 315.13C396.54 314.21 396.35 314.01 395.42 313.47C394.18 312.77 392.49 312.48 389.49 312.48C387.33 312.48 386.46 312.80 385.91 313.81C385.60 314.38 385.58 314.64 385.66 317.78C385.78 322.35 385.95 322.68 388.31 322.92C389.47 323.04 389.94 323.03 393.15 322.76ZM324.77 294.99C324.40 294.91 323.82 294.84 323.48 294.84C322.55 294.82 322.01 294.51 321.63 293.76C321.29 293.10 321.29 292.81 321.23 273.84L321.18 254.60L321.55 254.11C321.75 253.84 322.16 253.46 322.47 253.26C323.03 252.92 323.12 252.92 331.72 253.03C336.50 253.09 340.86 253.22 341.41 253.31C342.73 253.53 345.92 254.58 346.87 255.11C349.39 256.49 352.99 259.68 353.77 261.21C353.98 261.62 354.44 262.39 354.80 262.92C355.57 264.05 356.39 266.09 356.64 267.51C356.74 268.06 357.03 269.35 357.27 270.37C357.70 272.12 357.71 272.34 357.58 274.65C357.41 277.87 356.70 281.49 356.05 282.47C355.92 282.67 355.73 283.13 355.63 283.50C355.38 284.42 353.78 286.92 352.45 288.45C351.58 289.45 350.76 290.12 348.76 291.48C346.61 292.94 345.94 293.30 344.64 293.71C341.83 294.60 341.04 294.68 333.85 294.84C330.15 294.92 326.75 295.02 326.28 295.06C325.82 295.11 325.14 295.07 324.77 294.99ZM386.80 294.99C385.96 294.92 381.09 294.89 375.96 294.92C367.14 294.96 366.60 294.95 366.02 294.65C365.68 294.48 365.24 294.06 365.04 293.73C364.72 293.18 364.70 293.01 364.85 292.16C364.96 291.56 364.97 290.25 364.89 288.59C364.81 287.15 364.81 285.11 364.88 284.06C364.94 283.00 364.97 282.09 364.93 282.02C364.89 281.96 364.85 275.79 364.84 268.31C364.83 253.03 364.78 253.66 365.98 253.29C366.83 253.03 372.84 252.80 376.12 252.90C377.55 252.94 381.07 252.98 383.94 252.98C389.91 252.97 390.36 253.04 390.91 254.12C391.17 254.64 391.19 254.88 391.05 255.74C390.94 256.41 390.95 257.15 391.07 257.97C391.46 260.60 391.18 261.69 389.99 262.26C389.46 262.51 388.70 262.55 383.71 262.55C378.99 262.55 377.88 262.59 377.12 262.82C376.62 262.96 376.12 263.15 376.02 263.23C375.70 263.50 375.39 264.79 375.43 265.73C375.48 266.83 375.77 267.43 376.52 268.01L377.09 268.44L382.62 268.46C388.89 268.48 388.91 268.49 389.50 269.82C389.78 270.45 389.82 270.89 389.78 273.44C389.74 276.68 389.64 277.07 388.66 277.67C388.03 278.06 388.49 278.04 380.62 278.02C377.49 278.01 377.27 278.03 376.75 278.37C375.94 278.90 375.62 279.82 375.62 281.56C375.62 283.45 375.97 284.65 376.64 285.06C377.10 285.34 377.65 285.37 383.04 285.38C388.51 285.40 389.01 285.42 389.97 285.74C391.52 286.26 391.59 286.45 391.59 290.06C391.59 292.63 391.54 293.09 391.25 293.73C390.73 294.88 389.51 295.23 386.80 294.99ZM262.77 294.63C262.33 294.41 262.17 294.18 262.02 293.62C261.79 292.69 261.63 281.65 261.64 266.60C261.65 252.79 261.53 253.67 263.36 253.11C264.35 252.81 264.62 252.79 265.81 252.96C266.74 253.08 267.29 253.09 267.61 252.97C267.86 252.87 268.63 252.79 269.32 252.79C270.39 252.79 270.67 252.86 271.23 253.23C271.99 253.74 272.43 254.68 272.39 255.74C272.38 256.11 272.38 262.52 272.39 269.98C272.41 285.15 272.38 284.71 273.51 285.08C273.83 285.18 275.17 285.26 276.56 285.26C277.93 285.25 280.15 285.28 281.49 285.32C282.83 285.36 284.41 285.33 285.01 285.26C287.25 284.99 287.71 285.84 287.70 290.23C287.69 293.30 287.48 294.11 286.56 294.67C286.03 294.99 285.71 295.00 274.67 294.96C264.35 294.92 263.28 294.89 262.77 294.63ZM298.89 294.83C296.02 294.77 293.52 294.67 293.32 294.60C292.59 294.33 292.41 293.53 292.41 290.41C292.41 287.60 292.43 287.49 292.83 286.89C293.21 286.34 293.45 286.21 295.20 285.64C297.83 284.77 297.82 284.79 297.81 280.82C297.80 279.23 297.81 277.70 297.81 277.43C297.82 277.15 297.81 273.99 297.78 270.40L297.73 263.89L297.30 263.38C296.98 263.00 296.45 262.74 295.19 262.32C292.76 261.52 292.75 261.49 292.75 257.72C292.75 255.18 292.79 254.72 293.07 254.17C293.70 252.95 293.59 252.96 302.74 252.96C307.21 252.96 310.97 252.99 311.10 253.04C311.22 253.08 311.65 253.20 312.04 253.30C313.16 253.59 313.30 254.08 313.27 257.66C313.24 260.27 313.20 260.66 312.91 261.14C312.48 261.83 311.55 262.38 310.80 262.38C310.48 262.38 309.92 262.53 309.56 262.72C308.33 263.34 308.38 262.89 308.36 273.97C308.35 285.91 308.08 284.71 310.93 285.56C312.37 285.99 312.95 286.25 313.30 286.62L313.76 287.10L313.76 290.20C313.76 293.71 313.63 294.17 312.50 294.71C311.85 295.02 310.06 295.04 298.89 294.83ZM400.41 294.60C399.90 294.32 399.71 294.08 399.55 293.53C399.35 292.86 399.09 285.37 399.17 282.64C399.19 281.99 399.20 281.27 399.19 281.04C399.18 280.81 399.19 279.71 399.20 278.60C399.21 277.49 399.22 275.72 399.22 274.65C399.21 273.59 399.20 269.58 399.18 265.74C399.15 258.29 399.24 254.90 399.51 254.01C399.85 252.89 399.73 252.91 409.66 252.90L418.56 252.89L421.09 253.43C422.95 253.83 423.91 254.13 424.77 254.59C426.10 255.29 428.65 257.20 428.92 257.70C429.02 257.88 429.35 258.31 429.65 258.65C430.37 259.45 431.86 262.68 432.10 263.98C432.21 264.53 432.33 266.23 432.38 267.75C432.48 271.13 432.33 271.82 430.86 274.82C430.05 276.48 429.63 277.12 428.88 277.85C427.56 279.15 427.18 279.88 427.32 280.84C427.43 281.59 428.64 283.89 429.55 285.08C430.02 285.69 430.83 286.99 431.55 288.27C431.79 288.69 432.33 289.56 432.76 290.21C434.05 292.15 434.45 292.93 434.45 293.51C434.44 294.74 434.06 294.83 428.84 294.83C423.90 294.83 423.30 294.72 422.23 293.61C421.85 293.22 421.22 292.37 420.83 291.72C419.51 289.55 418.28 287.35 418.01 286.67C417.74 285.99 416.10 283.70 415.52 283.21C414.72 282.52 412.13 282.30 411.03 282.83C409.96 283.34 409.89 283.72 409.93 288.67C409.98 293.95 409.93 294.19 408.76 294.55C408.22 294.72 406.88 294.83 404.52 294.89C401.19 294.97 401.03 294.96 400.41 294.60ZM489.41 294.83C488.36 294.67 487.86 294.40 487.50 293.77C487.22 293.28 487.18 292.69 487.13 286.84C487.09 283.33 487.03 279.85 486.98 279.11C486.83 276.90 486.46 276.03 483.90 272.02C482.61 270.00 481.31 267.89 481.00 267.34C480.69 266.78 479.00 264.06 477.25 261.30C475.50 258.53 473.93 255.95 473.76 255.58C473.59 255.20 473.45 254.54 473.45 254.11L473.44 253.33L474.24 253.15C474.68 253.06 476.73 252.93 478.79 252.86C482.18 252.76 482.61 252.78 483.24 253.05C484.70 253.68 485.44 254.31 485.98 255.39C486.26 255.95 487.21 257.66 488.10 259.19C488.99 260.73 489.80 262.28 489.90 262.65C490.06 263.24 491.54 265.89 491.94 266.31C492.01 266.39 492.25 266.41 492.47 266.36C492.92 266.24 494.73 263.36 495.28 261.87C495.47 261.37 495.90 260.57 496.23 260.11C496.56 259.65 497.09 258.74 497.41 258.09C499.06 254.75 499.74 253.83 500.99 253.26C501.65 252.96 502.16 252.92 506.09 252.88C511.19 252.83 511.35 252.87 511.47 254.02C511.52 254.52 511.46 254.86 511.25 255.16C511.09 255.39 510.76 256.03 510.51 256.58C510.27 257.13 509.93 257.74 509.77 257.92C509.52 258.20 506.86 262.50 505.71 264.48C504.30 266.91 502.60 269.61 501.78 270.69C501.24 271.41 500.55 272.50 500.25 273.11C499.95 273.73 499.33 274.88 498.88 275.66C498.42 276.45 497.99 277.24 497.92 277.43C497.85 277.61 497.76 281.20 497.72 285.41C497.64 294.41 497.69 294.12 496.16 294.55C495.12 294.84 490.71 295.02 489.41 294.83ZM438.62 294.71C438.24 294.65 438.14 294.52 438.00 293.85C437.80 292.93 437.98 292.49 440.05 288.94C442.07 285.47 443.90 282.22 444.63 280.79C446.63 276.86 447.38 275.48 448.00 274.57C448.37 274.01 449.03 272.83 449.45 271.93C449.87 271.04 450.44 269.98 450.71 269.58C450.99 269.18 451.61 268.06 452.09 267.10C452.57 266.14 453.15 265.06 453.37 264.71C453.60 264.36 453.78 263.81 453.78 263.49C453.78 262.96 453.73 262.91 453.05 262.74C452.62 262.63 450.02 262.54 446.64 262.51C438.88 262.46 439.27 262.70 439.21 257.79C439.17 253.79 439.22 253.64 440.74 253.21C441.66 252.95 443.09 252.92 455.63 252.90C471.16 252.88 470.37 252.82 470.62 254.04C470.77 254.73 470.88 254.48 468.03 259.69C467.80 260.10 466.95 261.66 466.14 263.14C465.33 264.61 464.26 266.54 463.78 267.42C463.29 268.30 462.70 269.50 462.46 270.08C462.23 270.66 461.81 271.42 461.54 271.76C461.26 272.11 460.73 273.03 460.36 273.82C459.99 274.60 459.42 275.70 459.10 276.25C454.28 284.64 454.38 284.41 455.38 284.90C455.99 285.21 463.41 285.48 466.76 285.33C468.70 285.24 468.98 285.27 469.74 285.59C470.98 286.13 471.26 286.70 471.28 288.75C471.32 293.27 471.22 293.80 470.14 294.51C469.68 294.81 469.05 294.83 454.37 294.80C445.95 294.79 438.87 294.75 438.62 294.71ZM339.93 284.71C342.02 284.18 342.94 283.57 344.38 281.77C346.94 278.57 347.56 275.29 346.54 270.40C346.25 269.03 346.07 268.58 345.44 267.65C343.01 264.10 341.02 262.96 336.91 262.76C334.53 262.65 333.18 262.96 332.49 263.77L332.08 264.25L332.05 272.27C332.03 276.68 332.01 280.97 332.00 281.80C331.99 284.96 332.40 285.28 336.20 285.14C337.77 285.08 339.02 284.94 339.93 284.71ZM418.31 272.62C419.37 272.45 419.85 272.14 420.62 271.14C421.35 270.19 421.69 268.97 421.69 267.31C421.68 265.15 420.99 264.02 419.10 263.09C418.56 262.82 417.79 262.69 415.81 262.54C411.90 262.23 410.92 262.45 410.20 263.77C409.82 264.46 409.81 264.56 409.90 267.84C410.02 272.25 410.19 272.58 412.34 272.82C413.51 272.96 416.96 272.84 418.31 272.62Z"/></g></svg>`;
export const MENTINGO_LOGO_SVG = LIDERZY_JUTRA_LOGO_SVG;
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeCssUrl(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[\u0000-\u001f\u007f]/g, "");
}

export function normalizeCertificateColor(
  value: string | null | undefined,
  fallback = "#1f2937",
): string {
  return value && /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value)
    ? value
    : fallback;
}

export const CERTIFICATE_CONTENT_SECURITY_POLICY = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; font-src data: blob:; frame-src 'none'; base-uri 'none'; form-action 'none'" />`;

export const CERTIFICATE_STYLES = `
  *, ::before, ::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
  html { line-height: 1.5; font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"; -webkit-text-size-adjust: 100%; }
  img, svg { display: block; vertical-align: middle; }
  img { max-width: 100%; height: auto; }
  hr { height: 0; color: inherit; border-top-width: 1px; }
  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .items-center { align-items: center; }
  .items-end { align-items: flex-end; }
  .justify-center { justify-content: center; }
  .h-full { height: 100%; }
  .w-full { width: 100%; }
  .h-11 { height: 2.75rem; }
  .h-16 { height: 4rem; }
  .h-20 { height: 5rem; }
  .w-\\[280px\\] { width: 280px; }
  .h-\\[210mm\\] { height: 210mm; }
  .w-\\[297mm\\] { width: 297mm; }
  .aspect-auto { aspect-ratio: auto; }
  .object-contain { object-fit: contain; }
  .mx-auto { margin-inline: auto; }
  .mb-2 { margin-bottom: .5rem; }
  .mb-3 { margin-bottom: .75rem; }
  .mb-4 { margin-bottom: 1rem; }
  .mt-2 { margin-top: .5rem; }
  .px-14 { padding-inline: 3.5rem; }
  .py-12 { padding-block: 3rem; }
  .gap-y-4 { row-gap: 1rem; }
  .gap-y-10 { row-gap: 2.5rem; }
  .gap-y-12 { row-gap: 3rem; }
  .gap-x-12 { column-gap: 3rem; }
  .gap-x-16 { column-gap: 4rem; }
  .gap-x-52 { column-gap: 13rem; }
  .text-\\[16px\\] { font-size: 16px; }
  .text-\\[17px\\] { font-size: 17px; }
  .text-\\[18px\\] { font-size: 18px; }
  .text-\\[24px\\] { font-size: 24px; }
  .text-\\[44px\\] { font-size: 44px; }
  .text-\\[62px\\] { font-size: 62px; }
  .font-black { font-weight: 900; }
  .font-semibold { font-weight: 600; }
  .uppercase { text-transform: uppercase; }
  .tracking-wider { letter-spacing: .05em; }
  .tracking-\\[0\\.2em\\] { letter-spacing: .2em; }
  .text-gray-600 { color: #4b5563; }
  .text-gray-800 { color: #1f2937; }
  .text-center { text-align: center; }
  .whitespace-nowrap { white-space: nowrap; }
  .overflow-hidden { overflow: hidden; }
`;

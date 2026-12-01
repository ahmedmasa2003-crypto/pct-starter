// Draws the PCT "Certificate of Completion" as an SVG image (a text-based
// image format every browser can show, save and print — no extra library
// needed on the server).
//
// IMPORTANT: this is PCT's OWN certificate design. It must never copy a
// provider's certificate, logo or layout, and it always says it is not an
// official certification from that provider.

export interface CertificateData {
  studentName: string;
  certificationName: string;
  provider: string;
  completedAt: Date | string | null;
  verificationCode: string;
}

// Student names are typed by users, so every value is escaped before it goes
// into the SVG — otherwise a name like "<script>…" could break the image or
// run code when the file is opened in a browser.
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Splits a long certification name over up to 3 centred lines.
function wrap(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export function formatCertificateDate(value: Date | string | null): string {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

const GREEN = '#15803D';
const DARK = '#14532D';
const GREY = '#4B5563';

export function renderCertificateSvg(data: CertificateData): string {
  const name = escapeXml(data.studentName);
  const provider = escapeXml(data.provider);
  const code = escapeXml(data.verificationCode);
  const date = escapeXml(formatCertificateDate(data.completedAt));
  const courseLines = wrap(data.certificationName, 46).map(escapeXml);
  const courseY = 505;
  const course = courseLines
    .map((line, i) => `<text x="600" y="${courseY + i * 40}" class="course">${line}</text>`)
    .join('');
  const afterCourseY = courseY + courseLines.length * 40;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850" role="img" aria-label="PCT certificate of completion for ${name}">
  <style>
    text { font-family: 'Segoe UI', Arial, Helvetica, sans-serif; text-anchor: middle; }
    .brand { font-size: 22px; font-weight: 700; fill: ${GREEN}; letter-spacing: 2px; }
    .title { font-size: 46px; font-weight: 700; fill: ${DARK}; letter-spacing: 3px; }
    .ar { font-size: 26px; fill: ${GREEN}; }
    .small { font-size: 20px; fill: ${GREY}; }
    .name { font-size: 50px; font-weight: 700; fill: #111827; }
    .course { font-size: 32px; font-weight: 600; fill: ${DARK}; }
    .code { font-size: 26px; font-weight: 700; fill: #111827; font-family: Consolas, 'Courier New', monospace; letter-spacing: 2px; }
    .note { font-size: 15px; fill: ${GREY}; }
  </style>
  <rect width="1200" height="850" fill="#FFFFFF"/>
  <rect x="24" y="24" width="1152" height="802" fill="none" stroke="${GREEN}" stroke-width="10" rx="18"/>
  <rect x="48" y="48" width="1104" height="754" fill="none" stroke="${GREEN}" stroke-width="2" rx="10"/>

  <!-- PCT badge: a check mark inside a circle (the app's own simple logo) -->
  <circle cx="600" cy="120" r="38" fill="${GREEN}"/>
  <path d="M582 121 L596 135 L620 107" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="600" y="192" class="brand">PCT — CERTIFICATION TRACKER</text>

  <text x="600" y="262" class="title">CERTIFICATE OF COMPLETION</text>
  <text x="600" y="300" class="ar" direction="rtl">شهادة إتمام</text>

  <text x="600" y="350" class="small">This certifies that</text>
  <text x="600" y="410" class="name">${name}</text>
  <text x="600" y="${courseY - 45}" class="small">has completed the PCT study track for</text>
  ${course}
  <text x="600" y="${afterCourseY + 10}" class="small">Provider: ${provider}${date ? ` · Completed on ${date}` : ''}</text>

  <text x="600" y="${afterCourseY + 70}" class="small">Verification code</text>
  <text x="600" y="${afterCourseY + 106}" class="code">${code}</text>
  <text x="600" y="${afterCourseY + 138}" class="note">Check it in the PCT app: "Verify a certificate".</text>

  <text x="600" y="768" class="note">Issued by PCT for completing study on the platform. This is not an official ${provider} certification;</text>
  <text x="600" y="790" class="note">official certifications are awarded only by ${provider} after passing its exam.</text>
</svg>
`;
}

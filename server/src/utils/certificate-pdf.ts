import PDFDocument from 'pdfkit';

import { formatCertificateDate, type CertificateData } from './certificate-svg';

// The same PCT certificate as a PDF file (A4 landscape), so it is easy to
// save, print and share. Drawn with the PDF's built-in Helvetica font, which
// only has Latin letters: any other character in a name is replaced by "?".
const GREEN = '#15803D';
const DARK = '#14532D';
const GREY = '#4B5563';
const INK = '#111827';

const latinOnly = (text: string): string => [...text].map((c) => (c.charCodeAt(0) <= 0xff ? c : '?')).join('');

export function renderCertificatePdf(data: CertificateData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const { width, height } = doc.page;
    const centred = (text: string, y: number, size: number, font: string, color: string, spacing = 0) => {
      doc.font(font).fontSize(size).fillColor(color).text(latinOnly(text), 60, y, {
        width: width - 120,
        align: 'center',
        characterSpacing: spacing,
      });
    };

    // Double green border.
    doc.roundedRect(18, 18, width - 36, height - 36, 12).lineWidth(6).strokeColor(GREEN).stroke();
    doc.roundedRect(34, 34, width - 68, height - 68, 8).lineWidth(1.5).strokeColor(GREEN).stroke();

    // Badge: a check mark inside a circle.
    doc.circle(width / 2, 95, 26).fill(GREEN);
    doc
      .lineWidth(5)
      .lineCap('round')
      .lineJoin('round')
      .moveTo(width / 2 - 12, 96)
      .lineTo(width / 2 - 3, 106)
      .lineTo(width / 2 + 14, 84)
      .strokeColor('#FFFFFF')
      .stroke();

    centred('PCT - CERTIFICATION TRACKER', 138, 13, 'Helvetica-Bold', GREEN, 1.5);
    centred('CERTIFICATE OF COMPLETION', 170, 30, 'Helvetica-Bold', DARK, 2);
    centred('This certifies that', 236, 14, 'Helvetica', GREY);
    centred(data.studentName, 262, 34, 'Helvetica-Bold', INK);
    centred('has completed the PCT study track for', 318, 14, 'Helvetica', GREY);
    centred(data.certificationName, 344, 22, 'Helvetica-Bold', DARK);

    const date = formatCertificateDate(data.completedAt);
    centred(`Provider: ${data.provider}${date ? `  |  Completed on ${date}` : ''}`, 420, 13, 'Helvetica', GREY);
    centred('Verification code', 474, 13, 'Helvetica', GREY);
    centred(data.verificationCode, 494, 20, 'Courier-Bold', INK, 2);

    doc.end();
  });
}

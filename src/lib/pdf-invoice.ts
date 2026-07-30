import PDFDocument from "pdfkit";
import { createWriteStream, mkdirSync, existsSync } from "fs";
import path from "path";

export type InvoiceOrder = {
  orderNumber: string;
  name: string;
  phone: string;
  email: string;
  company?: string | null;
  inn?: string | null;
  total: number;
  createdAt: Date | string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
};

function formatRub(n: number): string {
  return (
    new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(n) +
    " руб."
  );
}

/** Prefer a TTF with Cyrillic glyphs (Helvetica has none). */
function resolveCyrillicFont(): {
  regular: string;
  bold: string;
} | null {
  const pairs: Array<{ regular: string; bold: string }> = [
    {
      regular: path.join(process.cwd(), "public", "fonts", "DejaVuSans.ttf"),
      bold: path.join(process.cwd(), "public", "fonts", "DejaVuSans-Bold.ttf"),
    },
    {
      regular: "C:\\Windows\\Fonts\\arial.ttf",
      bold: "C:\\Windows\\Fonts\\arialbd.ttf",
    },
    {
      regular: "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
      bold: "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    },
    {
      regular: "/System/Library/Fonts/Supplemental/Arial.ttf",
      bold: "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    },
  ];

  for (const pair of pairs) {
    if (existsSync(pair.regular)) {
      return {
        regular: pair.regular,
        bold: existsSync(pair.bold) ? pair.bold : pair.regular,
      };
    }
  }
  return null;
}

/**
 * Generates a simple invoice PDF and saves it to public/invoices/.
 * Returns a public path like /invoices/invoice-SL-123.pdf
 */
export async function generateInvoicePdf(
  order: InvoiceOrder,
): Promise<string> {
  const invoicesDir = path.join(process.cwd(), "public", "invoices");
  if (!existsSync(invoicesDir)) {
    mkdirSync(invoicesDir, { recursive: true });
  }

  const fileName = `invoice-${order.orderNumber}.pdf`;
  const filePath = path.join(invoicesDir, fileName);
  const publicPath = `/invoices/${fileName}`;

  const companyName = process.env.COMPANY_NAME || "ООО «Сладкая лавка»";
  const companyInn = process.env.COMPANY_INN || "";
  const companyAddress = process.env.COMPANY_ADDRESS || "";
  const companyBank = process.env.COMPANY_BANK || "";
  const companyBik = process.env.COMPANY_BIK || "";
  const companyRs = process.env.COMPANY_RS || "";
  const companyKs = process.env.COMPANY_KS || "";

  const createdAt =
    typeof order.createdAt === "string"
      ? new Date(order.createdAt)
      : order.createdAt;

  const fonts = resolveCyrillicFont();

  await new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const stream = createWriteStream(filePath);
    doc.pipe(stream);

    const fontRegular = fonts ? "Regular" : "Helvetica";
    const fontBold = fonts ? "Bold" : "Helvetica-Bold";

    if (fonts) {
      doc.registerFont("Regular", fonts.regular);
      doc.registerFont("Bold", fonts.bold);
    }

    doc.font(fontBold).fontSize(18).text("СЧЁТ НА ОПЛАТУ", { align: "center" });
    doc.moveDown(0.5);
    doc.font(fontRegular).fontSize(12).text(`№ ${order.orderNumber}`, {
      align: "center",
    });
    doc
      .fontSize(10)
      .text(`от ${createdAt.toLocaleDateString("ru-RU")}`, { align: "center" });
    doc.moveDown();

    doc.font(fontBold).fontSize(11).text("Поставщик:");
    doc.font(fontRegular).fontSize(10).text(companyName);
    if (companyInn) doc.text(`ИНН: ${companyInn}`);
    if (companyAddress) doc.text(`Адрес: ${companyAddress}`);
    if (companyBank) doc.text(`Банк: ${companyBank}`);
    if (companyBik) doc.text(`БИК: ${companyBik}`);
    if (companyRs) doc.text(`р/с: ${companyRs}`);
    if (companyKs) doc.text(`к/с: ${companyKs}`);
    doc.moveDown();

    doc.font(fontBold).fontSize(11).text("Покупатель:");
    doc.font(fontRegular).fontSize(10).text(order.name);
    if (order.company) doc.text(`Компания: ${order.company}`);
    if (order.inn) doc.text(`ИНН: ${order.inn}`);
    doc.text(`Телефон: ${order.phone}`);
    doc.text(`Email: ${order.email}`);
    doc.moveDown();

    doc.font(fontBold).fontSize(11).text("Позиции:");
    doc.moveDown(0.3);

    const tableTop = doc.y;
    const colX = [50, 280, 340, 420];

    doc.font(fontBold).fontSize(9);
    doc.text("Наименование", colX[0], tableTop);
    doc.text("Кол-во", colX[1], tableTop);
    doc.text("Цена", colX[2], tableTop);
    doc.text("Сумма", colX[3], tableTop);
    doc
      .moveTo(50, tableTop + 14)
      .lineTo(545, tableTop + 14)
      .stroke();

    doc.font(fontRegular).fontSize(9);
    let y = tableTop + 20;

    for (const item of order.items) {
      const lineTotal = item.price * item.quantity;
      doc.text(item.name, colX[0], y, { width: 220 });
      doc.text(String(item.quantity), colX[1], y);
      doc.text(formatRub(item.price), colX[2], y);
      doc.text(formatRub(lineTotal), colX[3], y);
      y += 20;
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
    }

    doc.moveTo(50, y).lineTo(545, y).stroke();
    y += 12;
    doc.font(fontBold).fontSize(12);
    doc.text(`Итого к оплате: ${formatRub(order.total)}`, 50, y);

    doc.moveDown(3);
    doc.font(fontRegular).fontSize(9);
    doc.text(
      "Счёт действителен в течение 5 банковских дней. Оплата означает согласие с условиями поставки.",
      { width: 495 },
    );

    doc.end();
    stream.on("finish", () => resolve());
    stream.on("error", reject);
  });

  return publicPath;
}

import PDFDocument from "pdfkit";
import path from "path";
import { existsSync } from "fs";

const IDEAS = [
  "Ностальгический бокс со сладостями 90-х — эмоции сильнее брендированной ручки.",
  "Набор с фирменной открыткой от руководителя — личное обращение запоминается.",
  "Мини-набор «комплимент» к 8 Марта или 23 Февраля — бюджетно и тепло.",
  "Корпоративный VIP-бокс для ключевых клиентов и топ-менеджеров.",
  "Конструктор: сотрудники выбирают сладости сами — выше вовлечённость.",
  "Новогодний сет с таймлайном доставки по офисам и филиалам.",
  "Подарок учителю / воспитателю от компании-партнёра школы или сада.",
  "Лёгкий фруктово-сладкий набор для летних ивентов и тимбилдингов.",
  "Брендированная упаковка + логотип на карточке без перегруза дизайна.",
  "Набор «первый день» для новых сотрудников — welcome-бокс с историей бренда.",
];

function resolveFont(): { regular: string; bold: string } | null {
  const localRegular = path.join(process.cwd(), "public", "fonts", "DejaVuSans.ttf");
  const localBold = path.join(process.cwd(), "public", "fonts", "DejaVuSans-Bold.ttf");
  if (existsSync(localRegular) && existsSync(localBold)) {
    return { regular: localRegular, bold: localBold };
  }
  const winRegular = "C:\\Windows\\Fonts\\arial.ttf";
  const winBold = "C:\\Windows\\Fonts\\arialbd.ttf";
  if (existsSync(winRegular) && existsSync(winBold)) {
    return { regular: winRegular, bold: winBold };
  }
  return null;
}

export const LEAD_MAGNET_PDF_NAME = "10-idey-korporativnyh-podarkov.pdf";

export async function buildLeadMagnetPdf(): Promise<Buffer> {
  const fonts = resolveFont();

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    if (fonts) {
      doc.registerFont("Body", fonts.regular);
      doc.registerFont("Heading", fonts.bold);
      doc.font("Heading");
    }

    doc.fontSize(20).text("Сладкая лавка", { align: "left" });
    doc.moveDown(0.4);
    doc.fontSize(16).text("10 идей корпоративных подарков,", { align: "left" });
    doc.text("которые сотрудники действительно запоминают");
    doc.moveDown();

    if (fonts) doc.font("Body");
    doc.fontSize(11).fillColor("#333333");

    IDEAS.forEach((idea, i) => {
      doc.text(`${i + 1}. ${idea}`, { align: "left" });
      doc.moveDown(0.6);
    });

    doc.moveDown();
    doc.fontSize(10).fillColor("#666666");
    doc.text(
      "Нужен расчёт под ваш бюджет и сроки? Напишите нам или пройдите конфигуратор на сайте.",
    );
    doc.text("https://sladkaya-lavka.vercel.app/configurator");

    doc.end();
  });
}

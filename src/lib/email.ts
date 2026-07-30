import nodemailer from "nodemailer";

export type OrderEmailPayload = {
  orderNumber: string;
  name: string;
  phone: string;
  email: string;
  company?: string | null;
  inn?: string | null;
  total: number;
  comment?: string | null;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
};

function formatRub(n: number): string {
  return (
    new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(n) +
    " ₽"
  );
}

async function sendMail(opts: {
  to?: string;
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
}): Promise<void> {
  const adminEmail =
    process.env.ADMIN_EMAIL || "aleksey.the.first@gmail.com";
  const from = process.env.EMAIL_FROM || "noreply@sladkaya-lavka.ru";
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = opts.to || adminEmail;

  if (!host || !user || !pass) {
    console.log("[email] SMTP not configured — preview:", {
      to,
      subject: opts.subject,
      attachments: opts.attachments?.map((a) => a.filename),
    });
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    replyTo: opts.replyTo,
    subject: opts.subject,
    html: opts.html,
    attachments: opts.attachments,
  });
}

export async function sendOrderEmail(order: OrderEmailPayload): Promise<void> {
  const itemsHtml = order.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:6px 8px;border-bottom:1px solid #eee">${item.name}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right">${formatRub(item.price)}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right">${formatRub(item.price * item.quantity)}</td>
        </tr>`,
    )
    .join("");

  const html = `
    <h2>Новый заказ №${order.orderNumber}</h2>
    <p><strong>Клиент:</strong> ${order.name}</p>
    <p><strong>Телефон:</strong> ${order.phone}</p>
    <p><strong>Email:</strong> ${order.email}</p>
    ${order.company ? `<p><strong>Компания:</strong> ${order.company}</p>` : ""}
    ${order.inn ? `<p><strong>ИНН:</strong> ${order.inn}</p>` : ""}
    ${order.comment ? `<p><strong>Комментарий:</strong> ${order.comment}</p>` : ""}
    <table style="width:100%;border-collapse:collapse;margin-top:16px">
      <thead>
        <tr>
          <th style="text-align:left;padding:6px 8px;border-bottom:2px solid #ccc">Товар</th>
          <th style="padding:6px 8px;border-bottom:2px solid #ccc">Кол-во</th>
          <th style="text-align:right;padding:6px 8px;border-bottom:2px solid #ccc">Цена</th>
          <th style="text-align:right;padding:6px 8px;border-bottom:2px solid #ccc">Сумма</th>
        </tr>
      </thead>
      <tbody>${itemsHtml}</tbody>
    </table>
    <p style="margin-top:16px;font-size:18px"><strong>Итого: ${formatRub(order.total)}</strong></p>
  `;

  await sendMail({
    subject: `[Сладкая лавка] Новый заказ №${order.orderNumber}`,
    html,
    replyTo: order.email,
  });
}

export async function sendConfiguratorLeadEmail(data: {
  name: string;
  phone: string;
  company: string;
  email: string;
  recipientType: string;
  occasion: string;
  employeeCount: string;
  budget: string;
  needLogo: string;
  needCard: string;
  needDelivery: string;
  deadline: string;
}): Promise<void> {
  const rows = [
    ["Для кого", data.recipientType],
    ["Повод", data.occasion],
    ["Количество", data.employeeCount],
    ["Бюджет", data.budget],
    ["Логотип", data.needLogo],
    ["Открытка", data.needCard],
    ["Доставка", data.needDelivery],
    ["Срок", data.deadline],
    ["Имя", data.name],
    ["Компания", data.company],
    ["Телефон", data.phone],
    ["Email", data.email],
  ]
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 8px;border-bottom:1px solid #eee"><b>${k}</b></td><td style="padding:6px 8px;border-bottom:1px solid #eee">${v}</td></tr>`,
    )
    .join("");

  await sendMail({
    subject: "Новая заявка с конфигуратора",
    replyTo: data.email,
    html: `
      <h2>Новая заявка с конфигуратора</h2>
      <table style="width:100%;border-collapse:collapse">${rows}</table>
    `,
  });
}

export async function sendLeadMagnetToUser(opts: {
  name: string;
  email: string;
  pdf: Buffer;
  pdfName: string;
}): Promise<void> {
  await sendMail({
    to: opts.email,
    subject: "Ваш PDF: 10 идей корпоративных подарков — Сладкая лавка",
    html: `
      <p>Здравствуйте${opts.name ? `, ${opts.name}` : ""}!</p>
      <p>Спасибо за интерес. Во вложении — PDF «10 идей корпоративных подарков, которые сотрудники действительно запоминают».</p>
      <p>Готовы подобрать набор под ваш бюджет? <a href="https://sladkaya-lavka.vercel.app/configurator">Конфигуратор</a></p>
      <p>— команда «Сладкая лавка»</p>
    `,
    attachments: [
      {
        filename: opts.pdfName,
        content: opts.pdf,
        contentType: "application/pdf",
      },
    ],
  });
}

export async function sendLeadMagnetAdminEmail(opts: {
  name: string;
  email: string;
  source: string;
}): Promise<void> {
  await sendMail({
    subject: "[Сладкая лавка] Скачивание лид-магнита",
    replyTo: opts.email,
    html: `
      <h2>Новое скачивание PDF</h2>
      <p><strong>Имя:</strong> ${opts.name}</p>
      <p><strong>Email:</strong> ${opts.email}</p>
      <p><strong>Источник:</strong> ${opts.source}</p>
    `,
  });
}

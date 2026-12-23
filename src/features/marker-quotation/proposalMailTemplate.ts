import type { Mail } from "./proposalDelivery";

const contactEmail = "info@marker.com.mx";
const phone = "+52 999 331 4062";
const phoneUrl = "tel:+529993314062";
const palette = {
  background: "#f0f0f0", paper: "#ffffff", ink: "#2f3c40", muted: "#525f62",
  dark: "#161a1c", light: "#ebebeb", blue: "#064478", paleBlue: "#9dbbd4",
  red: "#c80025", rule: "#e0e0e0",
};

type Link = { label: string; url: string };
export type MailSection = {
  title: string;
  paragraphs?: string[];
  rows?: MailRow[];
  groups?: MailSection[];
};
export type MailRow = { label: string; value: string; detail?: string };
type MailContent = {
  locale: "es" | "en";
  subject: string;
  preheader: string;
  heading: string;
  metadata: MailRow[];
  introduction?: string[];
  investment: MailSection & { highlight?: MailRow };
  sections: MailSection[];
  action?: { title: string; description: string; primary: Link; secondary: Link };
  footer: { signature: string; site: Link; privacy: Link; reason?: string };
  logoUrl: string;
};

const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char] ?? char);
const escapedLines = (value: string) => escape(value).replace(/\r\n?|\n/g, "<br>");
const paragraph = (value: string) =>
  `<p style="margin:0 0 10px;line-height:1.55;overflow-wrap:anywhere;word-wrap:break-word">${escapedLines(value)}</p>`;
const anchor = ({url, label}: Link) =>
  `<a href="${escape(url)}" style="color:${palette.blue};text-decoration:underline">${escape(label)}</a>`;
const rowText = ({label, value, detail}: MailRow) =>
  `${label}: ${value}${detail ? ` (${detail})` : ""}`;
const linkText = ({label, url}: Link) => `${label}: ${url}`;

function rowsHtml(rows: MailRow[], dark = false) {
  if (!rows.length) return "";
  const rule = dark ? palette.muted : palette.rule;
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout:fixed;margin:0 0 12px">${rows.map(({label, value, detail}) =>
    `<tr><td width="46%" valign="top" style="padding:9px 8px 9px 0;border-bottom:1px solid ${rule};line-height:1.45;word-wrap:break-word">${escape(label)}${detail ? `<br><small style="color:${dark ? palette.paleBlue : palette.muted}">${escape(detail)}</small>` : ""}</td><td valign="top" style="padding:9px 0;border-bottom:1px solid ${rule};line-height:1.45;word-wrap:break-word;overflow-wrap:anywhere">${escapedLines(value)}</td></tr>`,
  ).join("")}</table>`;
}

function sectionHtml(section: MailSection, nested = false, dark = false): string {
  const heading = nested ? "h3" : "h2";
  return `<${heading} style="margin:0 0 12px;color:${dark ? palette.light : palette.blue};font-size:${nested ? 17 : 21}px;line-height:1.25">${escape(section.title)}</${heading}>
${section.paragraphs?.map(paragraph).join("") ?? ""}
${rowsHtml(section.rows ?? [], dark)}
${section.groups?.map((group) => `<div style="margin:20px 0">${sectionHtml(group, true, dark)}</div>`).join("") ?? ""}`;
}

function sectionText(section: MailSection): string {
  return [
    section.title, ...(section.paragraphs ?? []), ...(section.rows ?? []).map(rowText),
    ...(section.groups ?? []).map((group) => `\n${sectionText(group)}`),
  ].join("\n");
}

export function renderProposalMail(content: MailContent): Mail {
  const { locale, subject, preheader, heading, metadata, introduction = [], investment, sections, action, footer, logoUrl } = content;
  const investmentText = [
    investment.title, ...(investment.highlight ? [rowText(investment.highlight)] : []),
    sectionText({ ...investment, title: "" }).trimStart(),
  ].filter(Boolean).join("\n");
  const html = `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${escape(subject)}</title>
<style>@media screen and (max-width:480px){.mail-gutter{padding-left:16px!important;padding-right:16px!important}.mail-heading{font-size:26px!important}}</style></head>
<body style="margin:0;padding:0;background-color:${palette.background};color:${palette.ink};font-family:Arial,Helvetica,sans-serif;font-size:15px">
<div style="display:none;visibility:hidden;mso-hide:all;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent">${escape(preheader)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${palette.background}"><tr><td align="center" style="padding:16px 8px">
<!--[if mso]><table role="presentation" width="620" cellspacing="0" cellpadding="0" align="center"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${palette.paper}" style="max-width:620px;background-color:${palette.paper};color:${palette.ink};text-align:left">
<tr><td class="mail-gutter" style="padding:26px 32px 14px;border-top:4px solid ${palette.blue}">
<img src="${escape(logoUrl)}" width="150" height="27" alt="Marker" style="display:block;width:150px;height:27px;margin:0 0 18px;color:${palette.ink};font-size:20px;font-weight:bold;border:0">
${rowsHtml(metadata)}</td></tr>
<tr><td class="mail-gutter" style="padding:8px 32px 24px">
<h1 class="mail-heading" style="margin:0 0 16px;font-size:34px;line-height:1.12;color:${palette.ink}">${escape(heading)}</h1>
${introduction.map(paragraph).join("")}</td></tr>
<tr><td class="mail-gutter" bgcolor="${palette.dark}" style="padding:24px 32px;background-color:${palette.dark};color:${palette.light};border-top:4px solid ${palette.red}">
<h2 style="margin:0 0 16px;font-size:21px;line-height:1.25;color:${palette.light}">${escape(investment.title)}</h2>
${investment.highlight ? `<p style="margin:0 0 18px;line-height:1.2;color:${palette.paleBlue}">${escape(investment.highlight.label)}<br><strong style="font-size:30px;color:${palette.light}">${escape(investment.highlight.value)}</strong></p>` : ""}
${investment.paragraphs?.map(paragraph).join("") ?? ""}
${rowsHtml(investment.rows ?? [], true)}
${investment.groups?.map((group) => sectionHtml(group, true, true)).join("") ?? ""}</td></tr>
${sections.map((section) => `<tr><td class="mail-gutter" style="padding:24px 32px;border-bottom:1px solid ${palette.rule}">${sectionHtml(section)}</td></tr>`).join("")}
${action ? `<tr><td class="mail-gutter" style="padding:26px 32px">
<h2 style="margin:0 0 12px;color:${palette.blue};font-size:22px">${escape(action.title)}</h2>${paragraph(action.description)}
<table role="presentation" cellspacing="0" cellpadding="0" style="margin:16px 0"><tr><td bgcolor="${palette.red}" style="background-color:${palette.red};border-radius:24px">
<a href="${escape(action.primary.url)}" style="display:inline-block;padding:12px 20px;color:#ffffff;font-weight:bold;text-decoration:none">${escape(action.primary.label)}</a>
</td></tr></table>${anchor(action.secondary)}</td></tr>` : ""}
<tr><td class="mail-gutter" bgcolor="${palette.background}" style="padding:24px 32px;background-color:${palette.background};color:${palette.ink};font-size:13px;line-height:1.5">
<p style="margin:0 0 10px"><strong>Marker Branding</strong><br>${escape(footer.signature)}</p>
<p style="margin:0 0 10px">${anchor(footer.site)}<br>${anchor({label:contactEmail,url:`mailto:${contactEmail}`})}<br>${anchor({label:phone,url:phoneUrl})}<br>${anchor(footer.privacy)}</p>
${footer.reason ? paragraph(footer.reason) : ""}</td></tr>
</table><!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  const text = [
    heading, metadata.map(rowText).join("\n"), ...introduction, investmentText, ...sections.map(sectionText),
    ...(action ? [[action.title, action.description, linkText(action.primary), linkText(action.secondary)].join("\n")] : []),
    ["Marker Branding", footer.signature, linkText(footer.site), contactEmail, phone, linkText(footer.privacy), footer.reason].filter(Boolean).join("\n"),
  ].filter(Boolean).join("\n\n");
  return { subject, text, html };
}

import { getTranslations } from "next-intl/server";
import { Resend } from "resend";
import { createProposalDelivery } from "@/features/marker-quotation/proposalDelivery";
import { buildProposalMail } from "@/features/marker-quotation/proposalMail";
import { getQuotePrivacyUrl } from "@/features/marker-quotation/quotePrivacy";

export const runtime = "nodejs";

const maxBodyBytes = 16_384;
const json = (body: object, status: number) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
function sameOrigin(request: Request) {
  try {
    const origin = new URL(request.headers.get("origin") ?? "");
    return (origin.protocol === "https:" || origin.protocol === "http:")
      && (origin.origin === new URL(request.url).origin || origin.host === request.headers.get("host"));
  } catch {
    return false;
  }
}

async function readPayload(request: Request): Promise<unknown> {
  if (!request.body || Number(request.headers.get("content-length")) > maxBodyBytes) throw new RangeError();
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let payload = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBodyBytes) {
      await reader.cancel();
      throw new RangeError();
    }
    payload += decoder.decode(value, { stream: true });
  }
  return JSON.parse(payload + decoder.decode());
}

let delivery: ReturnType<typeof createProposalDelivery> | undefined;

function configuredDelivery() {
  if (delivery) return delivery;
  const noticeUrl = getQuotePrivacyUrl();
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const recipients = process.env.QUOTE_RECEIVER_EMAIL?.split(",").map((email) => email.trim()).filter(Boolean);
  if (!noticeUrl || !apiKey || !from || !recipients?.length) return undefined;

  const resend = new Resend(apiKey);
  delivery = createProposalDelivery({
    now: () => new Date(),
    noticeUrl,
    async prepare(proposal) {
      const locale = proposal.request.locale;
      const [t, knowledge] = await Promise.all([
        getTranslations({ locale, namespace: "MarkerQuotation" }),
        getTranslations({ locale }),
      ]);
      return buildProposalMail(proposal, t, knowledge);
    },
    async send(channel, message, { request }, idempotencyKey) {
      const isProspect = channel === "prospect";
      const result = await resend.emails.send({
        ...message,
        from,
        to: isProspect ? request.contact.email : recipients,
        replyTo: isProspect ? "info@marker.com.mx" : request.contact.email,
      }, { idempotencyKey });
      return Boolean(result.data?.id && !result.error);
    },
  });
  return delivery;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ code: "origin" }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return json({ code: "invalid" }, 415);
  }
  const deliver = configuredDelivery();
  if (!deliver) return json({ code: "unavailable" }, 503);

  let payload: unknown;
  try {
    payload = await readPayload(request);
  } catch (error) {
    return json({ code: "invalid" }, error instanceof RangeError ? 413 : 400);
  }

  const source = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const { status, body } = await deliver(payload, source);
  return json(body, status);
}

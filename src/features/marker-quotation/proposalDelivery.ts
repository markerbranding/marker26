import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { catalogVersion } from "../marker-knowledge/catalog";
import { calculateQuote } from "./calculateQuote";
import { proposalRequestSchema, type DeliveryStatus, type ProposalRequest } from "./submission";
import type { Quote } from "./types";

export type IssuedProposal = {
  id: string;
  issuedAt: string;
  issueDate: string;
  validThrough: string;
  quote: Quote;
  request: ProposalRequest;
  consentContext: { purpose: "marker-commercial-communications"; noticeUrl: string; capturedAt: string };
};

export type Mail = { subject: string; text: string; html: string };
type Channel = "prospect" | "internal";

type Dependencies = {
  now: () => Date;
  noticeUrl: (locale: ProposalRequest["locale"]) => string;
  prepare: (proposal: IssuedProposal) => Promise<Record<Channel, Mail>>;
  send: (channel: Channel, mail: Mail, proposal: IssuedProposal, idempotencyKey: string) => Promise<boolean>;
};

type Receipt = {
  fingerprint: string;
  providerKey: string;
  expires: number;
  id: string;
  issuedAt: string;
  prospect: boolean;
  internal: boolean;
  busy: boolean;
};

const versionEnvelope = z.object({ configuration: z.object({ catalogVersion: z.string() }) });
const minute = 60_000;
const receiptLifetime = 24 * 60 * minute;
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const issueFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Merida", year: "numeric", month: "2-digit", day: "2-digit",
});

function calendarDates(issuedAt: string, validityDays: number) {
  const issueDate = issueFormatter.format(new Date(issuedAt));
  const expiration = new Date(`${issueDate}T00:00:00Z`);
  expiration.setUTCDate(expiration.getUTCDate() + validityDays);
  return { issueDate, validThrough: expiration.toISOString().slice(0, 10) };
}

export function createProposalDelivery({ now, noticeUrl, prepare, send }: Dependencies) {
  const receipts = new Map<string, Receipt>();
  const limits = new Map<string, { count: number; expires: number }>();

  function allow(key: string, limit: number, timestamp: number) {
    for (const [id, entry] of limits) if (entry.expires <= timestamp) limits.delete(id);
    const entry = limits.get(key);
    if (entry) return ++entry.count <= limit;
    if (limits.size >= 2000) return false;
    limits.set(key, { count: 1, expires: timestamp + 15 * minute });
    return true;
  }

  return async function deliver(input: unknown, source: string): Promise<{
    status: number;
    body: DeliveryStatus | { code: string };
  }> {
    const timestamp = now().getTime();
    if (!allow(`source:${hash(source)}`, 20, timestamp)) return { status: 429, body: { code: "rate_limit" } };
    const version = versionEnvelope.safeParse(input);
    if (version.success && version.data.configuration.catalogVersion !== catalogVersion) {
      return { status: 409, body: { code: "catalog_changed" } };
    }
    const parsed = proposalRequestSchema.safeParse(input);
    if (!parsed.success) return { status: 400, body: { code: "invalid" } };
    const request = parsed.data;
    const result = calculateQuote(request.configuration);
    if (!result.ok) return result.errors.some(({ code }) => code === "catalog-version-mismatch")
      ? { status: 409, body: { code: "catalog_changed" } }
      : { status: 400, body: { code: "invalid" } };

    if (!result.quote.amounts && request.contact.budget) return { status: 400, body: { code: "invalid" } };

    for (const [key, receipt] of receipts) if (!receipt.busy && receipt.expires <= timestamp) receipts.delete(key);
    const { requestKey, ...content } = request;
    const fingerprint = hash(JSON.stringify(content));
    let receipt = receipts.get(requestKey);
    if (receipt && receipt.fingerprint !== fingerprint) return { status: 409, body: { code: "request_changed" } };
    receipt ??= [...receipts.values()].find((entry) => entry.fingerprint === fingerprint
      && (entry.busy || timestamp - Date.parse(entry.issuedAt) <= 15 * minute));
    if (receipt?.busy) return { status: 409, body: { code: "in_progress" } };
    if (!receipt) {
      if (receipts.size >= 2000 || !allow(`email:${hash(request.contact.email.toLowerCase())}`, 3, timestamp)) {
        return { status: 429, body: { code: "rate_limit" } };
      }
      receipt = {
        id: randomUUID(),
        fingerprint,
        providerKey: requestKey,
        issuedAt: new Date(timestamp).toISOString(),
        expires: timestamp + receiptLifetime,
        busy: false,
        prospect: false,
        internal: false,
      };
      receipts.set(requestKey, receipt);
    }

    const outcome = () => ({
      status: receipt.prospect ? 200 : 502,
      body: { id: receipt.id, prospect: receipt.prospect, internal: receipt.internal },
    });
    if (receipt.prospect && receipt.internal) return outcome();

    const proposal: IssuedProposal = {
      id: receipt.id,
      issuedAt: receipt.issuedAt,
      ...calendarDates(receipt.issuedAt, result.quote.validity.calendarDays),
      quote: result.quote,
      request,
      consentContext: { purpose: "marker-commercial-communications", noticeUrl: noticeUrl(request.locale), capturedAt: receipt.issuedAt },
    };

    receipt.busy = true;
    try {
      const messages = await prepare(proposal);
      const channels = (["prospect", "internal"] as const).filter((channel) => !receipt[channel]);
      await Promise.all(channels.map(async (channel) => {
        try {
          receipt[channel] = await send(channel, messages[channel], proposal, `marker-quote/${receipt.providerKey}/${channel}`);
        } catch {
          // Leave just this channel retryable.
        }
      }));
    } catch {
      // Template failures leave both channels retryable.
    } finally {
      receipt.busy = false;
    }
    return outcome();
  };
}

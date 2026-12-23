import { getTranslations } from "next-intl/server";
import type { IssuedProposal } from "./proposalDelivery";
import { buildProposalMail, type MailAudience } from "./proposalMail";

export async function localizedProposalMail(proposal: IssuedProposal, audience: MailAudience, preview = false) {
  const locale = audience === "internal" ? "es" : proposal.request.locale;
  const [t, knowledge] = await Promise.all([
    getTranslations({ locale, namespace: "MarkerQuotation" }),
    getTranslations({ locale }),
  ]);
  return buildProposalMail(proposal, audience, t, knowledge, preview);
}

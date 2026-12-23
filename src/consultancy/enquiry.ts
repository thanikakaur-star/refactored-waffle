// Validation and email rendering for consultancy enquiries (workshops, audits, discovery calls).
// Pure functions so they are easy to test. Never logs or stores the enquirer's details.

export const ENQUIRY_SERVICES = ["workshop", "start-small", "retainer", "audit", "partner", "other"] as const;
export type EnquiryService = (typeof ENQUIRY_SERVICES)[number];

export interface Enquiry {
  name: string;
  email: string;
  company: string;
  teamSize: string;
  service: EnquiryService;
  message: string;
}

export type ParsedEnquiry =
  | { ok: true; spam: false; data: Enquiry }
  | { ok: true; spam: true }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

const TEAM_SIZES = ["1 to 49", "50 to 199", "200 to 499", "500 or more", "Not an employer"];

function clean(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  // Strip control characters (including CR/LF) so values can't break out of headers or layout.
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
}

// Single-line fields (name, company, email...) must not contain line breaks.
function line(v: unknown, max: number): string {
  return clean(v, max).replace(/\s*[\r\n]+\s*/g, " ");
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function parseEnquiry(body: unknown): ParsedEnquiry {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  // Honeypot: real people never fill the hidden field. Pretend success, send nothing.
  if (clean(b.website, 200)) return { ok: true, spam: true };

  const name = line(b.name, 120);
  const email = line(b.email, 254).toLowerCase();
  const company = line(b.company, 160);
  const message = clean(b.message, 4000);
  const teamSizeRaw = line(b.teamSize, 40);
  const serviceRaw = line(b.service, 20);

  if (!name) return { ok: false, error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid work email address." };
  if (!company) return { ok: false, error: "Please enter your company name." };

  const service: EnquiryService = (ENQUIRY_SERVICES as readonly string[]).includes(serviceRaw)
    ? (serviceRaw as EnquiryService)
    : "other";
  const teamSize = TEAM_SIZES.includes(teamSizeRaw) ? teamSizeRaw : "";

  return { ok: true, spam: false, data: { name, email, company, teamSize, service, message } };
}

const SERVICE_LABEL: Record<EnquiryService, string> = {
  workshop: "Corporate workshop and toolkit",
  "start-small": "Start small (lunch and learn, pilot, call bundle or toolkit)",
  retainer: "Ongoing staff support",
  audit: "Health equity and pathway audit",
  partner: "Partnership (community, charity or university)",
  other: "Something else",
};

export function enquirySubject(e: Enquiry): string {
  return `New enquiry: ${SERVICE_LABEL[e.service]} (${e.company})`.slice(0, 200);
}

export function enquiryEmailHtml(e: Enquiry): string {
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#5b635d;vertical-align:top"><b>${k}</b></td><td style="padding:6px 0">${escapeHtml(v) || "-"}</td></tr>`;
  return `<div style="font-family:Arial,sans-serif;color:#2D5A47;font-size:15px">
<h2 style="margin:0 0 12px">New consultancy enquiry</h2>
<table>${row("Name", e.name)}${row("Work email", e.email)}${row("Company", e.company)}${row("Team size", e.teamSize)}${row("Service", SERVICE_LABEL[e.service])}${row("Message", e.message).replace("<td style=\"padding:6px 0\">", "<td style=\"padding:6px 0;white-space:pre-wrap\">")}</table>
<p style="color:#5b635d;font-size:13px;margin-top:16px">Reply directly to ${escapeHtml(e.email)}.</p></div>`;
}

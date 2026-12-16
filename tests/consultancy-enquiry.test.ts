import { describe, it, expect } from "vitest";
import { parseEnquiry, enquiryEmailHtml, enquirySubject } from "../src/consultancy/enquiry.js";

describe("parseEnquiry", () => {
  it("accepts a valid enquiry and normalises it", () => {
    const r = parseEnquiry({ name: " Sam ", email: "Sam@Example.com", company: "Acme", teamSize: "50 to 199", service: "audit", message: "Hi" });
    expect(r.ok).toBe(true);
    if (r.ok && !r.spam) {
      expect(r.data.email).toBe("sam@example.com");
      expect(r.data.name).toBe("Sam");
      expect(r.data.service).toBe("audit");
    }
  });

  it("falls back to 'other' for an unknown service and drops an unknown team size", () => {
    const r = parseEnquiry({ name: "A", email: "a@b.co", company: "C", teamSize: "huge", service: "hack" });
    expect(r.ok && !r.spam && r.data.service).toBe("other");
    expect(r.ok && !r.spam && r.data.teamSize).toBe("");
  });

  it("flags the honeypot as spam", () => {
    const r = parseEnquiry({ name: "A", email: "a@b.co", company: "C", website: "x" });
    expect(r).toEqual({ ok: true, spam: true });
  });

  it("strips line breaks from single-line fields", () => {
    const r = parseEnquiry({ name: "A\r\nBcc: x@y.z", email: "a@b.co", company: "C\nD" });
    expect(r.ok && !r.spam && r.data.name).toBe("A Bcc: x@y.z");
  });
});

describe("enquiry email", () => {
  it("escapes HTML in user content", () => {
    const r = parseEnquiry({ name: "<b>x</b>", email: "a@b.co", company: "C", message: "<script>alert(1)</script>" });
    if (!(r.ok && !r.spam)) throw new Error("expected valid");
    const html = enquiryEmailHtml(r.data);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(enquirySubject(r.data)).toContain("C");
  });
});

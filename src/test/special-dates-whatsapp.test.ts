import { describe, expect, it } from "vitest";

import {
  normalizeWhatsAppNumber,
  specialDayWhatsappHref,
  specialDayWhatsappMessage,
} from "@/lib/special-dates";

describe("normalizeWhatsAppNumber", () => {
  it("prefixes 91 to a plain 10-digit Indian mobile", () => {
    expect(normalizeWhatsAppNumber("98300 12345")).toBe("919830012345");
  });

  it("strips a leading trunk zero", () => {
    expect(normalizeWhatsAppNumber("09830012345")).toBe("919830012345");
  });

  it("keeps an explicit 91 country code", () => {
    expect(normalizeWhatsAppNumber("+91 98300 12345")).toBe("919830012345");
    expect(normalizeWhatsAppNumber("919830012345")).toBe("919830012345");
  });

  it("rejects numbers that are too short to dial", () => {
    expect(normalizeWhatsAppNumber("12345")).toBeNull();
    expect(normalizeWhatsAppNumber("")).toBeNull();
    expect(normalizeWhatsAppNumber("   ")).toBeNull();
  });
});

describe("specialDayWhatsappMessage", () => {
  it("greets a birthday by client name and signs the firm", () => {
    const message = specialDayWhatsappMessage({ clientName: "Asha Devi", occasion: "Birthday" });
    expect(message).toContain("Happy Birthday, Asha Devi!");
    expect(message).toContain("Warm regards,");
    expect(message).toContain("Arindam Maitra Tax Consulting Unit");
  });

  it("greets an anniversary by client name", () => {
    const message = specialDayWhatsappMessage({
      clientName: "Ramesh Kumar",
      occasion: "Anniversary",
    });
    expect(message).toContain("Happy Anniversary, Ramesh Kumar!");
    expect(message).not.toContain("Happy Birthday");
  });
});

describe("specialDayWhatsappHref", () => {
  it("builds a wa.me link carrying the encoded template", () => {
    const href = specialDayWhatsappHref(
      { clientName: "Asha Devi", occasion: "Birthday" },
      "98300 12345",
    );
    expect(href).not.toBeNull();
    expect(href).toMatch(/^https:\/\/wa\.me\/919830012345\?text=/);
    const text = decodeURIComponent(String(href).split("?text=")[1] ?? "");
    expect(text).toContain("Happy Birthday, Asha Devi!");
    expect(text).toContain("Arindam Maitra Tax Consulting Unit");
  });

  it("returns null when the client has no usable mobile number", () => {
    expect(
      specialDayWhatsappHref({ clientName: "Asha Devi", occasion: "Birthday" }, ""),
    ).toBeNull();
    expect(
      specialDayWhatsappHref({ clientName: "Asha Devi", occasion: "Anniversary" }, "n/a"),
    ).toBeNull();
  });
});

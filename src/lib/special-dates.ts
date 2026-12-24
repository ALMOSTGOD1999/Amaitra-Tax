import { useEffect, useMemo, useState } from "react";

import type { ClientRecord } from "@/lib/client-store";
import { business } from "@/lib/site";

export type SpecialDateEntry = {
  clientId: string;
  clientName: string;
  occasion: "Birthday" | "Anniversary";
  occurrence: Date;
  dayOffset: number;
};

function monthDay(value: string): { month: number; day: number } | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (iso) return { month: Number(iso[2]), day: Number(iso[3]) };
  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(trimmed);
  if (dmy) return { month: Number(dmy[2]), day: Number(dmy[1]) };
  const ymd = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(trimmed);
  if (ymd) return { month: Number(ymd[2]), day: Number(ymd[3]) };
  return null;
}

function msUntilNextMidnight(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 5);
  return Math.max(next.getTime() - now.getTime(), 1000);
}

export function specialDatesForNextThreeDays(
  clients: ClientRecord[],
  now: Date = new Date(),
): SpecialDateEntry[] {
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const entries: SpecialDateEntry[] = [];

  for (const client of clients) {
    const occasions: { occasion: "Birthday" | "Anniversary"; value: string }[] = [
      { occasion: "Birthday", value: client.dateOfBirth },
      { occasion: "Anniversary", value: client.anniversaryDate },
    ];
    for (const { occasion, value } of occasions) {
      const md = monthDay(value);
      if (!md) continue;
      for (let offset = 0; offset < 3; offset += 1) {
        const occurrence = new Date(
          startOfDay.getFullYear(),
          startOfDay.getMonth(),
          startOfDay.getDate() + offset,
        );
        if (occurrence.getMonth() + 1 === md.month && occurrence.getDate() === md.day) {
          entries.push({
            clientId: client.id,
            clientName: client.clientName,
            occasion,
            occurrence,
            dayOffset: offset,
          });
          break;
        }
      }
    }
  }

  return entries.sort(
    (a, b) =>
      a.dayOffset - b.dayOffset ||
      a.occasion.localeCompare(b.occasion) ||
      a.clientName.localeCompare(b.clientName),
  );
}

export function specialDayLabel(entry: { dayOffset: number; occurrence: Date }): string {
  if (entry.dayOffset === 0) return "Today";
  if (entry.dayOffset === 1) return "Tomorrow";
  return entry.occurrence.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function groupSpecialDates(
  entries: SpecialDateEntry[],
): { dayOffset: number; label: string; entries: SpecialDateEntry[] }[] {
  const groups: { dayOffset: number; label: string; entries: SpecialDateEntry[] }[] = [];
  for (const entry of entries) {
    const existing = groups.find((group) => group.dayOffset === entry.dayOffset);
    if (existing) {
      existing.entries.push(entry);
    } else {
      groups.push({
        dayOffset: entry.dayOffset,
        label: specialDayLabel(entry),
        entries: [entry],
      });
    }
  }
  return groups;
}

export function useSpecialDates(clients: ClientRecord[]): SpecialDateEntry[] {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), msUntilNextMidnight(new Date()));
    return () => clearTimeout(timer);
  }, [now]);

  return useMemo(() => specialDatesForNextThreeDays(clients, now), [clients, now]);
}

/**
 * Normalize a stored mobile number into the digit-only international format
 * WhatsApp expects for wa.me links (Indian numbers get the 91 country code).
 * Returns null when the number cannot be trusted enough to dial.
 */
export function normalizeWhatsAppNumber(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length === 13 && digits.startsWith("091")) return digits.slice(1);
  if (digits.length >= 12) return digits;
  return null;
}

export function specialDayWhatsappMessage(entry: {
  clientName: string;
  occasion: SpecialDateEntry["occasion"];
}): string {
  const greeting =
    entry.occasion === "Birthday"
      ? `Happy Birthday, ${entry.clientName}! 🎂\n\nWishing you a year filled with good health, happiness and success.`
      : `Happy Anniversary, ${entry.clientName}! 🎉\n\nWishing you many more years of togetherness and joy.`;
  return `${greeting}\n\nWarm regards,\n${business.name}`;
}

/**
 * Build a wa.me link pre-filled with the congratulation template. The link
 * opens WhatsApp on the sender's own device, so the message is sent from
 * their personal WhatsApp account after they confirm it.
 */
export function specialDayWhatsappHref(
  entry: { clientName: string; occasion: SpecialDateEntry["occasion"] },
  mobileNo: string,
): string | null {
  const number = normalizeWhatsAppNumber(mobileNo);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(specialDayWhatsappMessage(entry))}`;
}

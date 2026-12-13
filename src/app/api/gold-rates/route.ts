import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import type { GoldRatesConfig } from "@store/lib/goldPricing";

const RATES_FILE = path.resolve(process.cwd(), "..", "Jewellery_FrontEnd", "src", "data", "gold-rates.json");

export async function GET() {
  try {
    const raw = await readFile(RATES_FILE, "utf8");
    const data = JSON.parse(raw) as GoldRatesConfig;
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unable to read gold rates config" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as {
      gold24kPer10g?: number;
      gold18kPer10g?: number;
      gold14kPer10g?: number;
      updatedBy?: string;
    };

    const gold24kPer10g = Math.round(Number(body.gold24kPer10g));
    const gold18kPer10g = Math.round(Number(body.gold18kPer10g));
    const gold14kPer10g = Math.round(Number(body.gold14kPer10g));

    if (
      !Number.isFinite(gold24kPer10g) ||
      gold24kPer10g <= 0 ||
      !Number.isFinite(gold18kPer10g) ||
      gold18kPer10g <= 0 ||
      !Number.isFinite(gold14kPer10g) ||
      gold14kPer10g <= 0
    ) {
      return NextResponse.json({ error: "Valid positive prices are required for 24K, 18K, and 14K." }, { status: 400 });
    }

    let existing: GoldRatesConfig | null = null;
    try {
      const raw = await readFile(RATES_FILE, "utf8");
      existing = JSON.parse(raw) as GoldRatesConfig;
    } catch {
      existing = null;
    }

    const updatedBy = typeof body.updatedBy === "string" && body.updatedBy.trim() ? body.updatedBy.trim() : "Admin";
    const now = new Date();
    const formattedDate = new Intl.DateTimeFormat("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(now);

    const gold22kPer10g = Math.round(gold24kPer10g * (22 / 24));
    const nextConfig: GoldRatesConfig = {
      city: existing?.city ?? "Lucknow",
      gold24kPer10g,
      gold22kPer10g,
      gold18kPer10g,
      gold14kPer10g,
      silver999Per10g: existing?.silver999Per10g ?? 1020,
      silver925Per10g: existing?.silver925Per10g ?? 945,
      platinum950Per10g: existing?.platinum950Per10g ?? 34800,
      updatedBy,
      updatedAt: now.toISOString(),
      history: [
        {
          date: formattedDate,
          gold24kPer10g,
          gold22kPer10g,
          gold18kPer10g,
          gold14kPer10g,
          silver999Per10g: existing?.silver999Per10g ?? 1020,
          platinum950Per10g: existing?.platinum950Per10g ?? 34800,
          updatedBy,
        },
        ...(existing?.history ?? []),
      ].slice(0, 30),
    };

    await writeFile(RATES_FILE, `${JSON.stringify(nextConfig, null, 2)}\n`, "utf8");
    return NextResponse.json(nextConfig);
  } catch {
    return NextResponse.json({ error: "Unable to save gold rates" }, { status: 500 });
  }
}

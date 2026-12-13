import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export type BannerSlide = {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  background: string;
  image?: string;
  active: boolean;
};

const FRONTEND_DIR = path.resolve(process.cwd(), "..", "Jewellery_FrontEnd");
const BANNERS_FILE = path.join(FRONTEND_DIR, "src", "data", "banners.json");
const FRONTEND_BANNERS_DIR = path.join(FRONTEND_DIR, "public", "Banners");

async function listBannerImages(): Promise<string[]> {
  try {
    const files = await readdir(FRONTEND_BANNERS_DIR);
    return files
      .filter((name) => /\.(jpe?g|png|webp|avif)$/i.test(name))
      .sort()
      .map((name) => `/Banners/${name}`);
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    const [raw, library] = await Promise.all([readFile(BANNERS_FILE, "utf8"), listBannerImages()]);
    const slides = JSON.parse(raw) as BannerSlide[];
    return NextResponse.json({ slides, library }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Failed to read banner configuration" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as { slides?: BannerSlide[] };
    if (!Array.isArray(body.slides)) {
      return NextResponse.json({ error: "Invalid slides payload" }, { status: 400 });
    }

    const sanitized: BannerSlide[] = body.slides.map((slide, index) => ({
      id: typeof slide.id === "string" && slide.id.trim() ? slide.id.trim() : `banner-${index + 1}`,
      eyebrow: typeof slide.eyebrow === "string" ? slide.eyebrow.trim() : "",
      title: typeof slide.title === "string" ? slide.title.trim() : `Banner ${index + 1}`,
      text: typeof slide.text === "string" ? slide.text.trim() : "",
      cta: typeof slide.cta === "string" ? slide.cta.trim() : "Shop now",
      href: typeof slide.href === "string" && slide.href.trim() ? slide.href.trim() : "/products",
      background:
        typeof slide.background === "string" && slide.background.trim()
          ? slide.background.trim()
          : "from-[#f3e7d3] via-[#ead9bb] to-[#d9c19a]",
      image: typeof slide.image === "string" && slide.image.trim() ? slide.image.trim() : undefined,
      active: Boolean(slide.active),
    }));

    await writeFile(BANNERS_FILE, `${JSON.stringify(sanitized, null, 2)}\n`, "utf8");
    const library = await listBannerImages();
    return NextResponse.json({ slides: sanitized, library });
  } catch {
    return NextResponse.json({ error: "Failed to save banner configuration" }, { status: 500 });
  }
}

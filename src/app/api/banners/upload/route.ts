import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpeg",
  "image/jpg": ".jpeg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json({ error: "Unsupported format. Use JPG, PNG, WEBP, or AVIF." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image must be under 10 MB." }, { status: 400 });
    }

    const baseName = file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .slice(0, 40);
    const filename = `${baseName || "Banner"}_${Date.now()}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const frontendDir = path.resolve(process.cwd(), "..", "Jewellery_FrontEnd", "public", "Banners");
    const dashboardDir = path.join(process.cwd(), "public", "Banners");

    await Promise.all([mkdir(frontendDir, { recursive: true }), mkdir(dashboardDir, { recursive: true })]);
    await Promise.all([
      writeFile(path.join(frontendDir, filename), buffer),
      writeFile(path.join(dashboardDir, filename), buffer),
    ]);

    return NextResponse.json({ image: `/Banners/${filename}` });
  } catch {
    return NextResponse.json({ error: "Failed to upload banner image" }, { status: 500 });
  }
}

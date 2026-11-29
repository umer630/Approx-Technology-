import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSiteSettings } from "@/lib/data";

export const revalidate = 3600;

/** Default Open Graph image. Overridden by "Open Graph image" in Admin → Website Settings. */
export async function GET() {
  const site = await getSiteSettings();
  const logo = await readFile(path.join(process.cwd(), "public", "brand", "logo-256.png"))
    .then((b) => `data:image/png;base64,${b.toString("base64")}`)
    .catch(() => null);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #ffffff 0%, #f1fbf2 60%, #ddf6e0 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} width={128} height={128} alt="" />
        )}
        <div style={{ fontSize: 72, fontWeight: 800, color: "#0f1d16", marginTop: 32, letterSpacing: -2 }}>
          {site.companyName}
        </div>
        <div style={{ fontSize: 34, color: "#188a2e", marginTop: 12, fontWeight: 600 }}>
          {site.tagline || "AI • Software • Automation"}
        </div>
        <div style={{ fontSize: 26, color: "#4a5a51", marginTop: 28, maxWidth: 900 }}>
          We understand your requirements and build the technology around you.
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

import { describe, expect, it } from "vitest";
import {
  contactInputSchema,
  customRequestInputSchema,
  homepageSettingsSchema,
  linkSchema,
  productSchema,
  slugify,
} from "@/lib/content/schemas";
import { parseVideoUrl } from "@/lib/utils";

describe("validation", () => {
  it("accepts safe links and rejects dangerous ones", () => {
    for (const ok of ["", "/products/x", "#builder", "https://example.com/a.png"]) expect(linkSchema.safeParse(ok).success).toBe(true);
    for (const bad of ["javascript:alert(1)", "data:text/html,hi", "//evil.com", "ftp://x"]) expect(linkSchema.safeParse(bad).success).toBe(false);
  });

  it("fills product defaults and keeps new products as drafts", () => {
    const p = productSchema.parse({ name: "New Product", slug: "new-product" });
    expect(p.status).toBe("draft");
    expect(p.features).toEqual([]);
    expect(p.showOnHomepage).toBe(true);
  });

  it("rejects invalid slugs", () => {
    expect(productSchema.safeParse({ name: "x", slug: "Bad Slug!" }).success).toBe(false);
    expect(slugify("Smart Food — Pro!")).toBe("smart-food-pro");
  });

  it("validates contact submissions", () => {
    expect(contactInputSchema.safeParse({ name: "A", email: "x", message: "short" }).success).toBe(false);
    const ok = contactInputSchema.safeParse({ name: "Ali Khan", email: "ali@example.com", message: "We need a CRM for our team." });
    expect(ok.success).toBe(true);
  });

  it("validates package requests and strips unknown fields", () => {
    const parsed = customRequestInputSchema.parse({
      name: "Sara",
      email: "sara@example.com",
      phone: "+92 300 1234567",
      selections: { platforms: ["a"] },
      isAdmin: true,
    });
    expect("isAdmin" in parsed).toBe(false);
    expect(parsed.selections.ai).toEqual([]);
    expect(customRequestInputSchema.safeParse({ name: "Sara", email: "sara@example.com", phone: "abc", selections: {} }).success).toBe(false);
  });

  it("defaults homepage sections to visible", () => {
    const h = homepageSettingsSchema.parse({ sections: { videos: false } });
    expect(h.sections.videos).toBe(false);
    expect(h.sections.hero).toBe(true);
  });

  it("parses video sources", () => {
    expect(parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ").kind).toBe("youtube");
    expect(parseVideoUrl("https://youtu.be/dQw4w9WgXcQ").kind).toBe("youtube");
    expect(parseVideoUrl("https://vimeo.com/76979871").kind).toBe("vimeo");
    expect(parseVideoUrl("/videos/a.mp4")).toEqual({ kind: "file", src: "/videos/a.mp4" });
    expect(parseVideoUrl("").kind).toBe("none");
  });
});

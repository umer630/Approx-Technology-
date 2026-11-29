export function whatsappLink(number: string, text?: string): string {
  const digits = number.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Parse a video URL into a renderable source. Supports MP4/WebM files, YouTube and Vimeo. */
export type VideoSource =
  | { kind: "file"; src: string }
  | { kind: "youtube"; id: string; embed: string }
  | { kind: "vimeo"; id: string; embed: string }
  | { kind: "none" };

export function parseVideoUrl(url: string | undefined | null): VideoSource {
  if (!url) return { kind: "none" };
  try {
    const u = new URL(url, "http://local");
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be" || host === "youtube-nocookie.com") {
      const id =
        host === "youtu.be"
          ? u.pathname.slice(1)
          : u.searchParams.get("v") || u.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] || "";
      if (/^[\w-]{6,20}$/.test(id)) return { kind: "youtube", id, embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1` };
      return { kind: "none" };
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = u.pathname.match(/(\d{6,12})/)?.[1];
      if (id) return { kind: "vimeo", id, embed: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1` };
      return { kind: "none" };
    }
    return { kind: "file", src: url };
  } catch {
    return { kind: "none" };
  }
}

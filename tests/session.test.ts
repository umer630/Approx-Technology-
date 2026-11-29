import { describe, expect, it } from "vitest";
import { sha256Hex, signSession, verifySession } from "@/lib/server/session-token";

const secret = "x".repeat(40);

describe("session tokens", () => {
  it("round-trips a valid token", async () => {
    const exp = Math.floor(Date.now() / 1000) + 60;
    const token = await signSession({ sid: "abc", exp }, secret);
    expect(await verifySession(token, secret)).toEqual({ sid: "abc", exp });
  });

  it("rejects tampered tokens", async () => {
    const token = await signSession({ sid: "abc", exp: Math.floor(Date.now() / 1000) + 60 }, secret);
    const [body, sig] = token.split(".");
    const forgedBody = Buffer.from(JSON.stringify({ sid: "admin", exp: 9999999999 })).toString("base64url");
    expect(await verifySession(`${forgedBody}.${sig}`, secret)).toBeNull();
    expect(await verifySession(`${body}.${sig}x`, secret)).toBeNull();
    expect(await verifySession(token, "y".repeat(40))).toBeNull();
  });

  it("rejects expired and malformed tokens", async () => {
    const token = await signSession({ sid: "abc", exp: Math.floor(Date.now() / 1000) - 1 }, secret);
    expect(await verifySession(token, secret)).toBeNull();
    expect(await verifySession(undefined, secret)).toBeNull();
    expect(await verifySession("garbage", secret)).toBeNull();
  });

  it("hashes deterministically", async () => {
    expect(await sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});

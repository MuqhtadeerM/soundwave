import { describe, expect, it } from "vitest";
import { matchesQuery, normalize, search, suggest } from "./search";

describe("matching", () => {
  it("needs every word, ignoring case and accents", () => {
    expect(matchesQuery("Echo Harbor – Harbor Lights", "harbor echo")).toBe(
      true,
    );
    expect(matchesQuery("Echo Harbor", "ECHO zzz")).toBe(false);
    expect(normalize("Café")).toBe("cafe");
  });
});

describe("search", () => {
  it("finds artists and tracks by genre", () => {
    const r = search("synthwave", []);
    expect(r.artists.map((a) => a.name)).toContain("Velvet Static");
    expect(r.tracks.length).toBeGreaterThan(0);
  });

  it("ranks an exact title match first", () => {
    expect(search("tidal", []).tracks[0]?.title).toBe("Tidal");
  });

  it("returns nothing for a blank query", () => {
    expect(search("   ", []).total).toBe(0);
  });
});

describe("suggest", () => {
  it("puts prefix matches first and never repeats the exact query", () => {
    expect(suggest("ech")[0]).toBe("Echo Harbor");
    expect(suggest("echo harbor")).not.toContain("Echo Harbor");
  });
});

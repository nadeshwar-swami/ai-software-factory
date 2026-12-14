import { describe, expect, it } from "vitest";
import { categories, locations } from "../data/campus";
import { filterLocations, searchLocations } from "./search";

describe("campus search", () => {
  it("finds names and ranks exact matches first", () => {
    expect(searchLocations("library", locations)[0].id).toBe("learning-library");
    expect(searchLocations("learning", locations).map((place) => place.id)).toContain("learning-library");
  });

  it("matches aliases without case sensitivity", () => {
    expect(searchLocations("  COFFEE ", locations)[0].id).toBe("garden-cafe");
    expect(searchLocations("hostel", locations)[0].id).toBe("maple-residence");
  });

  it("searches the updated categories", () => {
    expect(searchLocations("cafeteria", locations).map((place) => place.category)).toEqual(["Cafeteria"]);
    expect(searchLocations("student facilities", locations).length).toBeGreaterThan(0);
  });

  it("returns no results for a blank or unrelated query", () => {
    expect(searchLocations("  ", locations)).toEqual([]);
    expect(searchLocations("airport", locations)).toEqual([]);
  });
});

describe("category filtering", () => {
  it("covers the exact requested 12-category set with explicitly demo-only places", () => {
    expect(categories).toEqual([
      "Academic Blocks",
      "Departments",
      "Library",
      "Cafeteria",
      "Laboratories",
      "Auditorium",
      "Sports Facilities",
      "Hostels",
      "Parking",
      "Administration",
      "Washrooms",
      "Student Facilities",
    ]);
    expect(locations.every((place) => place.dataStatus === "demo")).toBe(true);
    expect(locations.every((place) => /(fictional|made-up|placeholder|pretend|invented)/i.test(place.description))).toBe(true);
    expect(categories.every((category) => filterLocations(locations, category).length > 0)).toBe(true);
  });

  it("returns all locations or only the selected category", () => {
    expect(filterLocations(locations, "All")).toHaveLength(locations.length);
    expect(filterLocations(locations, "Academic Blocks").every((place) => place.category === "Academic Blocks")).toBe(true);
  });
});

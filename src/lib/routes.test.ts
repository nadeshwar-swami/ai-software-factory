import { describe, expect, it } from "vitest";
import { walkEdges, walkNodes } from "../data/campus";
import { findWalkingRoute } from "./routes";

describe("walking routes", () => {
  it("finds a shortest path using only pedestrian graph edges and returns demo metrics", () => {
    const route = findWalkingRoute("n1", "n9", walkNodes, walkEdges);
    expect(route).not.toBeNull();
    expect(route?.nodeIds[0]).toBe("n1");
    expect(route?.nodeIds.at(-1)).toBe("n9");
    expect(route?.distanceMeters).toBeGreaterThan(0);
    expect(route?.durationMinutes).toBeGreaterThan(0);
    for (let index = 1; index < (route?.nodeIds.length ?? 0); index += 1) {
      const previous = route!.nodeIds[index - 1];
      const current = route!.nodeIds[index];
      expect(walkEdges.some((edge) => (edge.from === previous && edge.to === current) || (edge.to === previous && edge.from === current))).toBe(true);
    }
  });

  it("returns null for disconnected nodes or unknown destinations", () => {
    expect(findWalkingRoute("a", "b", [{ id: "a", coordinates: [0, 0] }, { id: "b", coordinates: [4, 4] }], [])).toBeNull();
    expect(findWalkingRoute("n1", "missing", walkNodes, walkEdges)).toBeNull();
  });

  it("returns a zero-distance route for the same start and destination", () => {
    expect(findWalkingRoute("n1", "n1", walkNodes, walkEdges)?.distanceMeters).toBe(0);
  });

  it("generates directional turn instructions from the routed graph", () => {
    const route = findWalkingRoute(
      "start",
      "end",
      [
        { id: "start", coordinates: [0, 0] },
        { id: "corner", coordinates: [1, 0] },
        { id: "end", coordinates: [1, 1] },
      ],
      [
        { from: "start", to: "corner" },
        { from: "corner", to: "end" },
      ],
    );

    expect(route?.instructions).toEqual([
      "Head east along the marked demo walkway.",
      "Turn left north along the marked demo walkway.",
    ]);
  });
});

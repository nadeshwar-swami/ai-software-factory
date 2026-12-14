import type { WalkEdge, WalkNode } from "../data/campus";

export interface RouteResult {
  nodeIds: string[];
  coordinates: [number, number][];
  distanceMeters: number;
  durationMinutes: number;
  instructions: string[];
}

const DEMO_METERS_PER_GRID_UNIT = 34;
const DEMO_WALKING_METERS_PER_MINUTE = 78;

export function findWalkingRoute(
  startId: string,
  endId: string,
  nodes: WalkNode[],
  edges: WalkEdge[],
): RouteResult | null {
  const coordinates = new Map(nodes.map((node) => [node.id, node.coordinates]));
  if (!coordinates.has(startId) || !coordinates.has(endId)) return null;
  if (startId === endId) return { nodeIds: [startId], coordinates: [coordinates.get(startId)!], distanceMeters: 0, durationMinutes: 0, instructions: ["You are already at your destination."] };

  const graph = new Map<string, { id: string; weight: number }[]>();
  for (const edge of edges) {
    const from = coordinates.get(edge.from);
    const to = coordinates.get(edge.to);
    if (!from || !to) continue;
    const weight = Math.hypot(to[0] - from[0], to[1] - from[1]);
    graph.set(edge.from, [...(graph.get(edge.from) ?? []), { id: edge.to, weight }]);
    graph.set(edge.to, [...(graph.get(edge.to) ?? []), { id: edge.from, weight }]);
  }

  const distances = new Map<string, number>([[startId, 0]]);
  const previous = new Map<string, string>();
  const pending = new Set([startId]);
  const visited = new Set<string>();

  while (pending.size) {
    let current: string | undefined;
    for (const id of pending) {
      if (current === undefined || (distances.get(id) ?? Infinity) < (distances.get(current) ?? Infinity)) current = id;
    }
    if (!current || current === endId) break;
    pending.delete(current);
    visited.add(current);
    for (const neighbor of graph.get(current) ?? []) {
      if (visited.has(neighbor.id)) continue;
      const nextDistance = (distances.get(current) ?? Infinity) + neighbor.weight;
      if (nextDistance < (distances.get(neighbor.id) ?? Infinity)) {
        distances.set(neighbor.id, nextDistance);
        previous.set(neighbor.id, current);
        pending.add(neighbor.id);
      }
    }
  }
  if (!distances.has(endId)) return null;

  const nodeIds = [endId];
  while (nodeIds[0] !== startId) {
    const parent = previous.get(nodeIds[0]);
    if (!parent) return null;
    nodeIds.unshift(parent);
  }
  const routeCoordinates = nodeIds.map((id) => coordinates.get(id)!);
  const distanceMeters = Math.round((distances.get(endId) ?? 0) * DEMO_METERS_PER_GRID_UNIT);
  const durationMinutes = Math.max(1, Math.ceil(distanceMeters / DEMO_WALKING_METERS_PER_MINUTE));

  return {
    nodeIds,
    coordinates: routeCoordinates,
    distanceMeters,
    durationMinutes,
    instructions: createInstructions(routeCoordinates),
  };
}

function createInstructions(coordinates: [number, number][]): string[] {
  if (coordinates.length < 2) return ["You are already at your destination."];
  return coordinates.slice(1).map((point, index) => {
    const from = coordinates[index];
    const deltaX = point[0] - from[0];
    const deltaY = point[1] - from[1];
    const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
    const direction = angle >= -22.5 && angle < 22.5 ? "east"
      : angle >= 22.5 && angle < 67.5 ? "north-east"
        : angle >= 67.5 && angle < 112.5 ? "north"
          : angle >= 112.5 && angle < 157.5 ? "north-west"
            : angle >= 157.5 || angle < -157.5 ? "west"
              : angle >= -157.5 && angle < -112.5 ? "south-west"
                : angle >= -112.5 && angle < -67.5 ? "south"
                  : "south-east";
    if (index === 0) return `Head ${direction} along the marked demo walkway.`;

    const before = coordinates[index - 1];
    const previousX = from[0] - before[0];
    const previousY = from[1] - before[1];
    const turn = previousX * deltaY - previousY * deltaX;
    const dot = previousX * deltaX + previousY * deltaY;
    const angleChange = Math.atan2(turn, dot) * (180 / Math.PI);
    const maneuver = Math.abs(angleChange) < 22.5 ? "Continue" : angleChange > 0 ? "Turn left" : "Turn right";
    return `${maneuver} ${direction} along the marked demo walkway.`;
  });
}

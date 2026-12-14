import type { Category, Location } from "../data/campus";

export function searchLocations(query: string, locations: Location[]): Location[] {
  const normalized = normalize(query);
  if (!normalized) return [];
  return locations
    .map((location) => {
      const name = normalize(location.name);
      const category = normalize(location.category);
      const aliases = location.aliases.map(normalize);
      const score = name === normalized ? 0
        : aliases.includes(normalized) ? 1
          : name.startsWith(normalized) ? 2
            : aliases.some((alias) => alias.startsWith(normalized)) ? 3
              : name.includes(normalized) || aliases.some((alias) => alias.includes(normalized)) ? 4
                : category.includes(normalized) ? 5 : Number.POSITIVE_INFINITY;
      return { location, score };
    })
    .filter((entry) => Number.isFinite(entry.score))
    .sort((a, b) => a.score - b.score || a.location.name.localeCompare(b.location.name))
    .map(({ location }) => location);
}

export function filterLocations(locations: Location[], category: Category | "All"): Location[] {
  return category === "All" ? [...locations] : locations.filter((place) => place.category === category);
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase().replace(/[\s-]+/g, " ");
}

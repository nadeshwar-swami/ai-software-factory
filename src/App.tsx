import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl, { type Map as MapLibreMap, type StyleSpecification } from "maplibre-gl";
import {
  ArrowDownUp, ArrowRight, Bath, BedDouble, BookOpen, BriefcaseBusiness, Building2,
  CarFront, ChevronDown, Clock3, Compass, Crosshair, Dumbbell, FlaskConical,
  Footprints, Heart, Info, Layers2, LocateFixed, MapPin, Menu, Mic2, Navigation,
  Search, ShieldCheck, SlidersHorizontal, Sparkles, Utensils, UsersRound, X, ZoomIn, ZoomOut,
} from "lucide-react";
import { buildings, categories, greenSpaces, locations, walkEdges, walkNodes, type Category, type Location } from "./data/campus";
import { filterLocations, searchLocations } from "./lib/search";
import { findWalkingRoute, type RouteResult } from "./lib/routes";
import type { CSSProperties } from "react";
import "maplibre-gl/dist/maplibre-gl.css";

type MapTheme = "Sage" | "Paper" | "Night";
type PanelTab = "explore" | "directions" | "saved";
const DEMO_MAP_BOUNDS: [[number, number], [number, number]] = [[0, 0], [95, 85]];
const GEOLOCATION_PERMISSION_DENIED = 1;
const GEOLOCATION_TIMEOUT = 3;

const themeColors: Record<MapTheme, { background: string; park: string; building: string; outline: string; walkway: string; text: string; muted: string }> = {
  Sage: { background: "#edf2e8", park: "#dce9d5", building: "#faf9f2", outline: "#d5d9cd", walkway: "#ffffff", text: "#4b5c53", muted: "#849187" },
  Paper: { background: "#f4efe5", park: "#e5ead7", building: "#fffdf8", outline: "#ded6c9", walkway: "#ffffff", text: "#66594e", muted: "#988a7c" },
  Night: { background: "#1d2b2c", park: "#263d38", building: "#344344", outline: "#435656", walkway: "#667a73", text: "#d8e4de", muted: "#9bb0a6" },
};

function collection(features: { type: "Feature"; geometry: { type: string; coordinates: unknown }; properties?: Record<string, unknown> }[]) {
  return { type: "FeatureCollection", features } as GeoJSON.FeatureCollection;
}

function createMapStyle(theme: MapTheme): StyleSpecification {
  const colors = themeColors[theme];
  const walkwayFeatures = walkEdges.map((edge) => {
    const from = walkNodes.find((node) => node.id === edge.from)!;
    const to = walkNodes.find((node) => node.id === edge.to)!;
    return { type: "Feature" as const, geometry: { type: "LineString" as const, coordinates: [from.coordinates, to.coordinates] }, properties: {} };
  });
  const buildingsFeatures = buildings.map((building) => ({
    type: "Feature" as const,
    geometry: { type: "Polygon" as const, coordinates: [[...building.coordinates, building.coordinates[0]]] },
    properties: { name: building.name },
  }));
  const greenFeatures = greenSpaces.map((polygon) => ({
    type: "Feature" as const,
    geometry: { type: "Polygon" as const, coordinates: [[...polygon, polygon[0]]] },
    properties: {},
  }));
  const placeFeatures = locations.map((place) => {
    const node = walkNodes.find((entry) => entry.id === place.nodeId)!;
    return { type: "Feature" as const, geometry: { type: "Point" as const, coordinates: node.coordinates }, properties: { id: place.id, name: place.name, category: place.category, color: place.accent } };
  });

  return {
    version: 8,
    name: `Fictional demo map · ${theme}`,
    sources: {
      walkways: { type: "geojson", data: collection(walkwayFeatures) },
      blocks: { type: "geojson", data: collection(buildingsFeatures) },
      greens: { type: "geojson", data: collection(greenFeatures) },
      places: { type: "geojson", data: collection(placeFeatures) },
      route: { type: "geojson", data: collection([]) },
    },
    layers: [
      { id: "background", type: "background", paint: { "background-color": colors.background } },
      { id: "green-spaces", type: "fill", source: "greens", paint: { "fill-color": colors.park, "fill-opacity": 0.95 } },
      { id: "walkways-base", type: "line", source: "walkways", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": colors.walkway, "line-width": 9, "line-opacity": 0.95 } },
      { id: "walkways-center", type: "line", source: "walkways", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": colors.outline, "line-width": 1.2, "line-dasharray": [1.5, 2] } },
      { id: "building-fill", type: "fill", source: "blocks", paint: { "fill-color": colors.building, "fill-opacity": 0.98 } },
      { id: "building-outline", type: "line", source: "blocks", paint: { "line-color": colors.outline, "line-width": 1.4 } },
      { id: "route-halo", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#ffffff", "line-width": 11, "line-opacity": 0.94 } },
      { id: "route-line", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#27745f", "line-width": 6 } },
      { id: "place-points", type: "circle", source: "places", paint: { "circle-radius": ["case", ["boolean", ["feature-state", "selected"], false], 10, 7], "circle-color": ["get", "color"], "circle-stroke-color": "#ffffff", "circle-stroke-width": 2.5 } },
      { id: "place-labels", type: "symbol", source: "places", layout: { "text-field": ["get", "name"], "text-size": 11, "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"], "text-offset": [0, 1.3], "text-anchor": "top", "text-allow-overlap": false }, paint: { "text-color": colors.text, "text-halo-color": colors.background, "text-halo-width": 2 } },
      { id: "block-labels", type: "symbol", source: "blocks", layout: { "text-field": ["get", "name"], "text-size": 10, "text-font": ["Open Sans Regular", "Arial Unicode MS Regular"], "text-allow-overlap": false }, paint: { "text-color": colors.muted } },
    ],
  };
}

function App() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const appliedTheme = useRef<MapTheme>(initialTheme());
  const [theme, setTheme] = useState<MapTheme>(initialTheme);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [tab, setTab] = useState<PanelTab>("explore");
  const [recent, setRecent] = useState<string[]>(() => readLocal<string[]>("wayfinder-recent", []));
  const [favorites, setFavorites] = useState<string[]>(() => readLocal<string[]>("wayfinder-favorites", ["learning-library", "garden-cafe"]));
  const [startId, setStartId] = useState("");
  const [endId, setEndId] = useState("");
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [routeError, setRouteError] = useState("");
  const [locationStatus, setLocationStatus] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const selected = locations.find((place) => place.id === selectedId) ?? null;
  const relatedPlaces = useMemo(() => {
    if (!selected) return [];
    return locations
      .filter((place) => place.id !== selected.id)
      .map((place) => ({
        place,
        distance: findWalkingRoute(selected.nodeId, place.nodeId, walkNodes, walkEdges)?.distanceMeters ?? Infinity,
      }))
      .filter(({ distance }) => Number.isFinite(distance))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3)
      .map(({ place }) => place);
  }, [selected]);
  const visibleLocations = useMemo(() => filterLocations(locations, activeCategory), [activeCategory]);
  const latestMapData = useRef({ selectedId, route, activeCategory });
  latestMapData.current = { selectedId, route, activeCategory };
  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    return searchLocations(query, visibleLocations).slice(0, 5);
  }, [query, visibleLocations]);
  const listedLocations = tab === "saved"
    ? visibleLocations.filter((place) => favorites.includes(place.id))
    : visibleLocations;

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: createMapStyle(theme),
      center: [50, 45],
      zoom: 3.3,
      minZoom: 2,
      maxZoom: 7.5,
      attributionControl: false,
      renderWorldCopies: false,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false, showZoom: false }), "top-right");
    map.on("click", "place-points", (event) => {
      const feature = event.features?.[0];
      const id = feature?.properties?.id;
      if (typeof id === "string") {
        setSelectedId(id);
        const found = locations.find((place) => place.id === id);
        if (found) setRecentSearch(found.id);
      }
    });
    map.on("mouseenter", "place-points", () => { map.getCanvas().style.cursor = "pointer"; });
    map.on("mouseleave", "place-points", () => { map.getCanvas().style.cursor = ""; });
    map.once("load", () => {
      const current = latestMapData.current;
      updateMapData(map, current.selectedId, current.route, current.activeCategory);
      map.fitBounds(DEMO_MAP_BOUNDS, {
        padding: { top: 90, right: 40, bottom: 60, left: 40 },
        maxZoom: 1.8,
        duration: 0,
      });
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // The map instance is mounted once; changing content is handled in the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || appliedTheme.current === theme) return;
    appliedTheme.current = theme;
    map.setStyle(createMapStyle(theme));
    map.once("style.load", () => {
      const current = latestMapData.current;
      updateMapData(map, current.selectedId, current.route, current.activeCategory);
    });
  }, [theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (map && map.isStyleLoaded()) updateMapData(map, selectedId, route, activeCategory);
  }, [selectedId, route, activeCategory]);

  useEffect(() => {
    window.localStorage.setItem("wayfinder-recent", JSON.stringify(recent));
  }, [recent]);

  useEffect(() => {
    window.localStorage.setItem("wayfinder-favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  function setRecentSearch(id: string) {
    setRecent((current) => [id, ...current.filter((item) => item !== id)].slice(0, 5));
  }

  function chooseLocation(place: Location) {
    setSelectedId(place.id);
    setQuery("");
    setSearchOpen(false);
    setRecentSearch(place.id);
    mapRef.current?.flyTo({ center: walkNodes.find((node) => node.id === place.nodeId)!.coordinates, zoom: 4.7, duration: 700 });
  }

  function calculateRoute() {
    setRouteError("");
    if (!startId || !endId) {
      setRoute(null);
      setRouteError("Choose both a start and a destination to find a walking route.");
      return;
    }
    const result = findWalkingRoute(
      locations.find((place) => place.id === startId)!.nodeId,
      locations.find((place) => place.id === endId)!.nodeId,
      walkNodes,
      walkEdges,
    );
    setRoute(result);
    if (!result) setRouteError("No demo walking path connects those places.");
    else {
      setTab("directions");
      const all = result.coordinates;
      mapRef.current?.fitBounds([
        [Math.min(...all.map(([x]) => x)) - 8, Math.min(...all.map(([, y]) => y)) - 8],
        [Math.max(...all.map(([x]) => x)) + 8, Math.max(...all.map(([, y]) => y)) + 8],
      ], { padding: 80, duration: 600, maxZoom: 5.2 });
    }
  }

  function toggleFavorite(id: string) {
    setFavorites((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  function setStartForPlace(place: Location) {
    setStartId(place.id);
    setTab("directions");
  }

  function setDestinationForPlace(place: Location) {
    setEndId(place.id);
    setTab("directions");
    if (!startId) setStartId(locations.find((entry) => entry.id !== place.id)?.id ?? "");
  }

  function clearRoute() {
    setRoute(null);
    setRouteError("");
    setStartId("");
    setEndId("");
  }

  function requestCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationStatus("This browser does not support device location. The demo map remains synthetic.");
      return;
    }

    setLocationStatus("Checking browser location permission…");
    navigator.geolocation.getCurrentPosition(
      () => {
        // Intentionally ignore the success payload: this schematic cannot place real device coordinates.
        setLocationStatus("Permission granted, but your location cannot be placed on this synthetic demo map. Coordinates were not read, stored, or sent.");
      },
      (error) => {
        const message = error.code === GEOLOCATION_PERMISSION_DENIED
          ? "Location permission was denied. No coordinates were accessed."
          : error.code === GEOLOCATION_TIMEOUT
            ? "The location permission check timed out. No coordinates were accessed."
            : "Device location is unavailable. No coordinates were accessed.";
        setLocationStatus(message);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 },
    );
  }

  return (
    <div className="app-frame">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true"><Compass size={21} strokeWidth={2.2} /></div>
          <div><div className="brand-name">CampusMaps</div><div className="brand-subtitle">GURU NANAK CAMPUS · HYDERABAD</div></div>
        </div>
        <div className="topbar-center"><span className="demo-pill"><span /> DEMO MAP · FICTIONAL DATA</span></div>
        <div className="topbar-actions">
          <button className="icon-button desktop-sidebar-toggle" aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!sidebarCollapsed} onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}><Menu size={18} /></button>
          <button className="icon-button mobile-menu-button" aria-label="Toggle menu" onClick={() => setMobileMenuOpen((open) => !open)}><Menu size={19} /></button>
          <button className="about-button" onClick={() => window.alert("Demo-only wayfinding prototype. All locations, illustrations, coordinates, paths, and route metrics are fictional—not verified campus information.")}><Info size={16} /><span>About this demo</span></button>
          <div className="avatar" aria-label="Demo profile">G</div>
        </div>
      </header>

      <main className={`workspace ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        <aside className={`side-panel ${mobileMenuOpen ? "menu-open" : ""}`}>
          <section className="panel-heading">
            <div className="eyebrow"><Sparkles size={13} /> YOUR CAMPUS, MADE SIMPLE</div>
            <h1>Find your<br /><span>way around.</span></h1>
            <p>Explore a fictional campus map built for this demo.</p>
          </section>

          <div className="search-wrap">
            <Search size={18} className="search-icon" aria-hidden="true" />
            <input
              ref={searchInput}
              aria-label="Search places"
              placeholder="Search places, services..."
              value={query}
              onChange={(event) => { setQuery(event.target.value); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearchOpen(false);
                if (event.key === "Enter" && suggestions[0]) chooseLocation(suggestions[0]);
              }}
            />
            {query && <button className="search-clear" aria-label="Clear search" onClick={() => { setQuery(""); setSearchOpen(false); }}><X size={15} /></button>}
            {!query && <kbd>Ctrl K</kbd>}
            {searchOpen && query && <div className="suggestions" role="listbox" aria-label="Search suggestions">
              {suggestions.length > 0 ? suggestions.map((place) => <button key={place.id} role="option" aria-selected={place.id === selectedId} onClick={() => chooseLocation(place)}>
                <span className="suggestion-dot" style={{ background: place.accent }}><MapPin size={14} /></span><span className="suggestion-copy"><strong>{place.name}</strong><small>{place.category}</small></span><ArrowRight size={15} className="suggestion-arrow" />
              </button>) : <div className="empty-search">No demo places match “{query}”.</div>}
            </div>}
          </div>

          {!query && recent.length > 0 && tab === "explore" && <div className="recent-row"><Clock3 size={13} /><span>RECENT</span>{recent.slice(0, 2).map((id) => {
            const place = locations.find((item) => item.id === id);
            return place && <button key={id} onClick={() => chooseLocation(place)}>{place.name}</button>;
          })}</div>}

          {tab === "directions" ? (
            <section className="directions-panel" aria-label="Walking directions">
              <div className="section-title-row"><div><div className="section-kicker">GETTING AROUND</div><h2>Walking route</h2></div><button className="subtle-icon" aria-label="Clear route" onClick={clearRoute}><X size={16} /></button></div>
              <div className="route-inputs">
                <div className="route-line-art"><span /><i /></div>
                <label className="route-select"><span className="sr-only">Starting point</span><MapPin size={15} /><select aria-label="Starting point" value={startId} onChange={(event) => setStartId(event.target.value)}><option value="">Choose starting point</option>{locations.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}</select></label>
                <button className="swap-button" aria-label="Swap start and destination" onClick={() => { setStartId(endId); setEndId(startId); }}><ArrowDownUp size={15} /></button>
                <label className="route-select destination"><span className="sr-only">Destination</span><MapPin size={15} /><select aria-label="Destination" value={endId} onChange={(event) => setEndId(event.target.value)}><option value="">Choose destination</option>{locations.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}</select></label>
              </div>
              <button className="route-submit" onClick={calculateRoute}><Footprints size={17} /> Find walking route <ArrowRight size={16} /></button>
              {routeError && <p className="route-error" role="alert">{routeError}</p>}
              {route && <>
                <div className="route-summary"><div className="route-metric"><strong>{route.distanceMeters} <small>m</small></strong><span>DEMO DISTANCE</span></div><div className="metric-divider" /><div className="route-metric"><strong>~{route.durationMinutes} <small>min</small></strong><span>AT WALKING PACE</span></div></div>
                <p className="estimate-note"><Info size={13} /> Estimates use fictional map units, not surveyed distances.</p>
                <ol className="instruction-list">{route.instructions.map((instruction, index) => <li key={`${instruction}-${index}`}><span>{index === 0 ? <Navigation size={13} /> : <Footprints size={13} />}</span>{instruction}</li>)}</ol>
                <button className="text-button" onClick={clearRoute}>Clear route</button>
              </>}
              {!route && !routeError && <p className="route-hint">Paths follow the demo pedestrian network shown on the map.</p>}
            </section>
          ) : (
            <>
              <div className="categories-heading"><div><div className="section-kicker">BROWSE PLACES</div><h2>{tab === "saved" ? "Saved places" : "Explore categories"}</h2></div><button className="filter-button" aria-label="Show all categories" onClick={() => setActiveCategory("All")}><SlidersHorizontal size={15} /></button></div>
              {tab === "explore" && <div className="category-grid" aria-label="Filter by category">
                <button className={`category-chip ${activeCategory === "All" ? "active" : ""}`} onClick={() => setActiveCategory("All")}><span className="category-symbol all"><Layers2 size={15} /></span>All places</button>
                {categories.map((category) => <button key={category} className={`category-chip ${activeCategory === category ? "active" : ""}`} onClick={() => setActiveCategory(category)}><span className={`category-symbol ${categoryClass(category)}`}>{categoryIcon(category)}</span>{category}</button>)}
              </div>}
              <div className="place-list-header"><span>{tab === "saved" ? "YOUR SHORTLIST" : "PLACES ON THIS DEMO MAP"}</span><span>{listedLocations.length} PLACES</span></div>
              <div className="place-list">
                {listedLocations.length ? listedLocations.map((place) => <PlaceRow key={place.id} place={place} selected={selectedId === place.id} favorite={favorites.includes(place.id)} onSelect={() => chooseLocation(place)} onFavorite={() => toggleFavorite(place.id)} />) :
                  <div className="empty-list"><Heart size={18} /><strong>No saved places yet</strong><span>Tap the heart on a place to keep it here.</span></div>}
              </div>
            </>
          )}

          {selected && <section className="selected-card" aria-label={`${selected.name} details`}>
            <button className="close-details" aria-label="Close place details" onClick={() => setSelectedId(null)}><X size={15} /></button>
            <div className="place-illustration" style={{ "--place-accent": selected.accent } as CSSProperties}>
              <div className="illustration-sun" /><div className="illustration-building"><i /><i /><i /></div><div className="illustration-ground" />
              <span className="illustration-label">DEMO ILLUSTRATION<br />NOT A CAMPUS PHOTO</span>
            </div>
            <div className="selected-copy"><div className="selected-category">{selected.category.toUpperCase()} · {selected.dataStatus.toUpperCase()} PLACE</div><h3>{selected.name}</h3><p>{selected.description}</p>
              <div className="selected-hours"><Clock3 size={14} />{selected.hours}</div>
              <div className="selected-actions"><button onClick={() => setStartForPlace(selected)}><MapPin size={14} />Set as start</button><button className="primary-small" onClick={() => setDestinationForPlace(selected)}><Footprints size={14} />Directions</button><button aria-label={`Save ${selected.name}`} className={`favorite-detail ${favorites.includes(selected.id) ? "saved" : ""}`} onClick={() => toggleFavorite(selected.id)}><Heart size={16} fill={favorites.includes(selected.id) ? "currentColor" : "none"} /></button></div>
              {relatedPlaces.length > 0 && <div className="related-places"><span>RELATED DEMO PLACES</span><div>{relatedPlaces.map((place) => <button key={place.id} onClick={() => chooseLocation(place)}>{place.name}<ArrowRight size={12} /></button>)}</div></div>}
            </div>
          </section>}

          <div className="panel-footer"><ShieldCheck size={14} /> Fictional demo content · Not for navigation</div>
        </aside>

        <section className="map-stage" aria-label="Fictional campus map">
          <div ref={mapContainer} className="map-canvas" />
          <div className="map-top-note"><span className="map-status-dot" />SYNTHETIC SCHEMATIC<span className="note-divider" />Not georeferenced</div>
          <div className="map-tools">
            <label className="map-style-select"><Layers2 size={15} /><select aria-label="Map style" value={theme} onChange={(event) => setTheme(event.target.value as MapTheme)}><option>Sage</option><option>Paper</option><option>Night</option></select><ChevronDown size={13} /></label>
            <div className="tool-divider" />
            <button aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn({ duration: 250 })}><ZoomIn size={17} /></button>
            <button aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut({ duration: 250 })}><ZoomOut size={17} /></button>
            <button aria-label="Check current-location permission" title="Check current-location permission" onClick={requestCurrentLocation}><Crosshair size={16} /></button>
            <button aria-label="Reset map view" onClick={() => mapRef.current?.fitBounds(DEMO_MAP_BOUNDS, { padding: { top: 90, right: 40, bottom: 60, left: 40 }, maxZoom: 1.8, duration: 550 })}><LocateFixed size={16} /></button>
          </div>
          {locationStatus && <div className="location-status" role="status" aria-live="polite"><Info size={14} /><span>{locationStatus}</span><button aria-label="Dismiss location status" onClick={() => setLocationStatus("")}><X size={14} /></button></div>}
          <div className="map-legend"><span className="legend-walk" />Demo walking path <span className="legend-divider" />{route ? <><span className="legend-route" />Selected route</> : <><span className="legend-place" />Demo places</>}</div>
          {route && <div className="map-route-card"><div className="route-card-icon"><Footprints size={17} /></div><div><strong>{locations.find((place) => place.id === startId)?.name} <ArrowRight size={12} /> {locations.find((place) => place.id === endId)?.name}</strong><small>{route.distanceMeters} demo m · about {route.durationMinutes} min</small></div><button aria-label="Clear route" onClick={clearRoute}><X size={15} /></button></div>}
          <div className="map-attribution">No real campus basemap or external tile service is used.</div>
        </section>
      </main>
      <nav className="mobile-tabs" aria-label="Main navigation">
        <button className={tab === "explore" ? "active" : ""} onClick={() => setTab("explore")}><Compass size={18} />Explore</button>
        <button className={tab === "directions" ? "active" : ""} onClick={() => setTab("directions")}><Footprints size={18} />Route</button>
        <button className={tab === "saved" ? "active" : ""} onClick={() => setTab("saved")}><Heart size={18} />Saved</button>
      </nav>
    </div>
  );
}

function updateMapData(map: MapLibreMap, selectedId: string | null, route: RouteResult | null, activeCategory: Category | "All") {
  if (!map.isStyleLoaded() || !map.getSource("places")) return;
  const visible = filterLocations(locations, activeCategory);
  const geojson = collection(visible.map((place) => {
    const node = walkNodes.find((entry) => entry.id === place.nodeId)!;
    return { type: "Feature" as const, geometry: { type: "Point" as const, coordinates: node.coordinates }, properties: { id: place.id, name: place.name, category: place.category, color: place.accent } };
  }));
  (map.getSource("places") as maplibregl.GeoJSONSource).setData(geojson);
  const routeGeo = route && route.coordinates.length > 1
    ? collection([{ type: "Feature" as const, geometry: { type: "LineString" as const, coordinates: route.coordinates }, properties: {} }])
    : collection([]);
  (map.getSource("route") as maplibregl.GeoJSONSource).setData(routeGeo);
  if (map.getLayer("place-points")) {
    map.setPaintProperty("place-points", "circle-radius", ["case", ["==", ["get", "id"], selectedId ?? ""], 10, 7]);
  }
}

function categoryClass(category: Category) {
  return category.toLowerCase().replace(/[^a-z]+/g, "-");
}

function categoryIcon(category: Category) {
  switch (category) {
    case "Academic Blocks": return <Building2 size={14} />;
    case "Departments": return <BookOpen size={14} />;
    case "Library": return <BookOpen size={14} />;
    case "Cafeteria": return <Utensils size={14} />;
    case "Laboratories": return <FlaskConical size={14} />;
    case "Auditorium": return <Mic2 size={14} />;
    case "Sports Facilities": return <Dumbbell size={14} />;
    case "Hostels": return <BedDouble size={14} />;
    case "Parking": return <CarFront size={14} />;
    case "Administration": return <BriefcaseBusiness size={14} />;
    case "Washrooms": return <Bath size={14} />;
    case "Student Facilities": return <UsersRound size={14} />;
    default: return <MapPin size={14} />;
  }
}

function PlaceRow({ place, selected, favorite, onSelect, onFavorite }: {
  place: Location; selected: boolean; favorite: boolean; onSelect: () => void; onFavorite: () => void;
}) {
  return <div className={`place-row ${selected ? "selected" : ""}`}>
    <button className="place-row-main" onClick={onSelect}>
      <span className="place-icon" style={{ "--place-accent": place.accent } as CSSProperties}>{categoryIcon(place.category)}</span>
      <span className="place-row-copy"><strong>{place.name}</strong><small>{place.category}</small></span>
      <ArrowRight size={15} className="row-arrow" />
    </button>
    <button className={`row-favorite ${favorite ? "saved" : ""}`} aria-label={`${favorite ? "Remove" : "Save"} ${place.name}`} onClick={onFavorite}><Heart size={15} fill={favorite ? "currentColor" : "none"} /></button>
  </div>;
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function initialTheme(): MapTheme {
  const configured = import.meta.env.VITE_DEFAULT_MAP_THEME;
  return configured === "Paper" || configured === "Night" || configured === "Sage" ? configured : "Sage";
}

export default App;

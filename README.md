# CampusMaps · Guru Nanak Campus demo

A responsive, frontend-only wayfinding prototype scoped to **Guru Nanak Campus, Hyderabad**.

> **DEMO ONLY — NOT FOR REAL-WORLD NAVIGATION.** Every location, campus feature, image illustration, coordinate, path, opening time, service, distance, and travel-time estimate in this application is fictional and unverified. The map is a synthetic schematic in a local coordinate grid; it is not placed over a real campus basemap. Do not rely on it for directions or campus information.

## What works

- Search/autocomplete by fictional place name, category, or alias; recent selections are stored locally.
- Filter by Academic Blocks, Departments, Library, Cafeteria, Laboratories, Auditorium, Sports Facilities, Hostels, Parking, Administration, Washrooms, and Student Facilities.
- Select map markers or list results to see a clearly labelled demo illustration and fictional details.
- Check browser location permission honestly. Even when permission is granted, device coordinates are ignored because the demo map is not georeferenced; they are never plotted, stored, transmitted, or compared with the map.
- Browse related places in the selected-place details panel.
- Save places, choose a start and destination, swap them, clear a route, and receive a no-path message when applicable.
- Walking routes use Dijkstra's shortest-path search over the pedestrian graph. The drawn line follows those graph edges; demo distance and duration are rough synthetic estimates.
- Pan, zoom, reset the view, and switch between Sage, Paper, and Night local map styles.
- Responsive explore, route, and saved-place navigation.

No backend, account, tile service, map token, or API key is needed. The map renders its own GeoJSON shapes and styles locally and makes no external map-tile requests.

## Windows setup

Install Node.js 22 (or a compatible current LTS release), open PowerShell in this folder, then:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Use `npm.cmd` in PowerShell to avoid local script-execution-policy restrictions on `npm.ps1`. Vite 8 serves this Windows worktree even when its path contains `~`; filesystem strictness remains enabled and the only allowed directory is the exact project root in `vite.config.ts`. No checkout move or broad filesystem allowance is needed. To expose the server on your local network, run `npm.cmd run dev -- --host 0.0.0.0`. Stop it with Ctrl+C.

### Optional configuration

No environment variables are required. The initial local map palette can be selected using:

```powershell
$env:VITE_DEFAULT_MAP_THEME = "Paper" # Sage (default), Paper, or Night
npm.cmd run dev
```

This setting changes only the built-in schematic style. External MapLibre styles are not configured or loaded by this app.

## Checks

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

The root CI also runs `npm ci`, then lint, typecheck, tests, and build.

## Data limitations and later verified data

`src/data/campus.ts` is the isolated demo data source. It contains invented places and a synthetic walk graph, not information from a campus survey. `src/lib/routes.ts` uses that graph only. There are no real campus photos; the place detail art is generated with CSS and marked “DEMO ILLUSTRATION — NOT A CAMPUS PHOTO.”

For a future verified deployment, gather written authorization and a documented survey first. Replace or adapt the contents of `src/data/campus.ts` from reviewed GeoJSON in a dedicated data-import module: preserve stable feature IDs; validate place properties, pedestrian graph connectivity, and coordinate reference system; and build routable edges from verified pedestrian paths. Keep the synthetic demo dataset available separately for tests and previews. Do not feed real survey coordinates into this demo schematic or overlay them on the local grid. Any later real map mode must be an explicit, reviewed product change with an approved basemap/provider and its licensing, privacy, and accessibility requirements documented. Never silently enable third-party map tiles.

All labels, opening hours, route distances, durations, directions, and map features in the current app are placeholders and must be replaced with verified information before real-world use.

## AI Engineering Team

This repository is also a GitHub Copilot multi-agent engineering framework.

### Agents

- Orchestrator
- Architect
- Frontend
- Backend
- Database
- QA
- Security
- DevOps

### Workflow

1. Define requirements.
2. Approve architecture.
3. Create GitHub issues.
4. Delegate to specialists.
5. Develop through isolated sessions.
6. Review pull requests.
7. Run CI.
8. Deploy staging.
9. Approve production deployment.

Custom agent files define agent behavior; they do not automatically launch or dispatch agents. Configure GitHub repository protection and environment reviewers before using production deployment. Deployment commands are provider-specific and must be implemented in `package.json`.

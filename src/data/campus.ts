export type Category =
  | "Academic Blocks"
  | "Departments"
  | "Library"
  | "Cafeteria"
  | "Laboratories"
  | "Auditorium"
  | "Sports Facilities"
  | "Hostels"
  | "Parking"
  | "Administration"
  | "Washrooms"
  | "Student Facilities";

export interface Location {
  id: string;
  name: string;
  category: Category;
  description: string;
  nodeId: string;
  aliases: string[];
  hours: string;
  accent: string;
  dataStatus: "demo";
}

export interface WalkNode {
  id: string;
  coordinates: [number, number];
}

export interface WalkEdge {
  from: string;
  to: string;
}

// Entirely fictional entries on a local map grid. These are not surveyed or real campus places.
export const locations: Location[] = [
  { id: "north-hall", name: "North Learning Hall", category: "Academic Blocks", description: "A fictional teaching space created only for this CampusMaps demo.", nodeId: "n1", aliases: ["north block", "classrooms", "lecture hall"], hours: "Demo hours · 8:00 AM – 6:00 PM", accent: "#4b8b72", dataStatus: "demo" },
  { id: "design-department", name: "Design Department", category: "Departments", description: "A made-up department entry; it does not identify a real campus building.", nodeId: "n2", aliases: ["creative studio", "art studio", "studio"], hours: "Demo hours · 9:00 AM – 5:00 PM", accent: "#9272bf", dataStatus: "demo" },
  { id: "learning-library", name: "Learning Commons", category: "Library", description: "A fictional library and quiet study destination.", nodeId: "n3", aliases: ["library", "study room", "reading room"], hours: "Demo hours · 8:30 AM – 7:00 PM", accent: "#d69142", dataStatus: "demo" },
  { id: "garden-cafe", name: "Garden Café", category: "Cafeteria", description: "A fictional café entry with no real food-service information.", nodeId: "n4", aliases: ["cafe", "coffee", "food", "canteen"], hours: "Demo hours · 9:00 AM – 4:00 PM", accent: "#dc7859", dataStatus: "demo" },
  { id: "student-hub", name: "Student Hub", category: "Student Facilities", description: "A fictional student support and information point.", nodeId: "n5", aliases: ["help desk", "student services", "information"], hours: "Demo hours · 9:00 AM – 5:00 PM", accent: "#5c84ca", dataStatus: "demo" },
  { id: "campus-office", name: "Campus Office", category: "Administration", description: "A placeholder administrative destination, not a real building.", nodeId: "n6", aliases: ["administration", "office", "records"], hours: "Demo hours · 9:30 AM – 4:30 PM", accent: "#8d7b6b", dataStatus: "demo" },
  { id: "discovery-lab", name: "Applied Discovery Lab", category: "Laboratories", description: "A fictional laboratory marker used to demonstrate category filters.", nodeId: "n17", aliases: ["lab", "laboratory", "science lab"], hours: "Demo hours · 10:00 AM – 4:00 PM", accent: "#7b72b6", dataStatus: "demo" },
  { id: "forum-auditorium", name: "Forum Auditorium", category: "Auditorium", description: "A made-up event-space destination on the synthetic grid.", nodeId: "n14", aliases: ["auditorium", "events", "assembly hall"], hours: "Demo access · Event schedule not available", accent: "#bf6c75", dataStatus: "demo" },
  { id: "open-air-court", name: "Open-Air Court", category: "Sports Facilities", description: "A fictional outdoor recreation area on the schematic.", nodeId: "n8", aliases: ["court", "sports", "playground"], hours: "Demo access · Daylight hours", accent: "#68a36b", dataStatus: "demo" },
  { id: "maple-residence", name: "Maple Residence", category: "Hostels", description: "A completely invented residence marker; no accommodation details are real.", nodeId: "n15", aliases: ["hostel", "residence", "dorm"], hours: "Demo information · Not a real residence", accent: "#9b7460", dataStatus: "demo" },
  { id: "visitor-parking", name: "Visitor Loop Parking", category: "Parking", description: "A fictional parking-area marker with no real access or capacity details.", nodeId: "n16", aliases: ["parking", "car park", "vehicle"], hours: "Demo information · Not real parking guidance", accent: "#56889a", dataStatus: "demo" },
  { id: "garden-washrooms", name: "Garden Washroom Pavilion", category: "Washrooms", description: "A fictional washroom marker that must not be used for real navigation.", nodeId: "n18", aliases: ["washroom", "restroom", "toilet"], hours: "Demo access · Unverified", accent: "#5c8c9a", dataStatus: "demo" },
  { id: "makers-corner", name: "Makers Corner", category: "Student Facilities", description: "A pretend student workshop and equipment desk.", nodeId: "n12", aliases: ["maker space", "workshop"], hours: "Demo hours · 10:00 AM – 5:00 PM", accent: "#ce8e4d", dataStatus: "demo" },
  { id: "access-lounge", name: "Access Lounge", category: "Student Facilities", description: "A placeholder rest point for interaction testing, not verified accessibility information.", nodeId: "n10", aliases: ["accessible entrance", "quiet space", "step free"], hours: "Demo access · Always shown open", accent: "#536eaa", dataStatus: "demo" },
  { id: "south-hall", name: "South Seminar House", category: "Academic Blocks", description: "A fictional seminar destination in the demo campus.", nodeId: "n11", aliases: ["south block", "seminar"], hours: "Demo hours · 8:00 AM – 6:00 PM", accent: "#4b8b72", dataStatus: "demo" },
  { id: "garden-steps", name: "Garden Steps", category: "Sports Facilities", description: "A fictional landscaped pause point on the walking network.", nodeId: "n13", aliases: ["garden", "green", "outdoors"], hours: "Demo access · Daylight hours", accent: "#68a36b", dataStatus: "demo" },
];

export const categories: Category[] = [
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
];

// Synthetic x/y-like values for a standalone schematic, not latitude/longitude.
export const walkNodes: WalkNode[] = [
  { id: "n1", coordinates: [48, 73] }, { id: "n2", coordinates: [30, 63] },
  { id: "n3", coordinates: [66, 66] }, { id: "n4", coordinates: [69, 42] },
  { id: "n5", coordinates: [45, 50] }, { id: "n6", coordinates: [23, 45] },
  { id: "n7", coordinates: [81, 57] }, { id: "n8", coordinates: [50, 31] },
  { id: "n9", coordinates: [87, 30] }, { id: "n10", coordinates: [31, 31] },
  { id: "n11", coordinates: [21, 17] }, { id: "n12", coordinates: [64, 18] },
  { id: "n13", coordinates: [44, 13] },
  { id: "n14", coordinates: [85, 71] }, { id: "n15", coordinates: [9, 28] },
  { id: "n16", coordinates: [88, 13] }, { id: "n17", coordinates: [77, 46] },
  { id: "n18", coordinates: [16, 54] },
  { id: "p1", coordinates: [48, 62] }, { id: "p2", coordinates: [52, 48] },
  { id: "p3", coordinates: [70, 56] }, { id: "p4", coordinates: [34, 46] },
  { id: "p5", coordinates: [36, 27] }, { id: "p6", coordinates: [75, 29] },
  { id: "p7", coordinates: [31, 14] },
];

export const walkEdges: WalkEdge[] = [
  { from: "n1", to: "p1" }, { from: "p1", to: "n2" }, { from: "p1", to: "n3" },
  { from: "n3", to: "p3" }, { from: "p3", to: "n7" }, { from: "p3", to: "n4" },
  { from: "n4", to: "p2" }, { from: "p2", to: "n5" }, { from: "n5", to: "p4" },
  { from: "p4", to: "n6" }, { from: "p4", to: "n10" }, { from: "n10", to: "p5" },
  { from: "p5", to: "n11" }, { from: "p5", to: "n8" }, { from: "n8", to: "p2" },
  { from: "n8", to: "p6" }, { from: "p6", to: "n9" }, { from: "p6", to: "n12" },
  { from: "n12", to: "n13" }, { from: "n13", to: "p7" }, { from: "p7", to: "n11" },
  { from: "p2", to: "p3" },
  { from: "p3", to: "n14" }, { from: "p4", to: "n15" }, { from: "p6", to: "n16" },
  { from: "p3", to: "n17" }, { from: "p4", to: "n18" },
];

export const greenSpaces = [
  [[35, 38], [45, 36], [45, 42], [35, 44]],
  [[56, 23], [60, 22], [60, 26], [56, 27]],
  [[73, 72], [85, 72], [85, 79], [73, 79]],
];

export const buildings = [
  { name: "Learning Wing A", coordinates: [[40, 70], [46, 70], [46, 76], [40, 76]] },
  { name: "Studio Wing", coordinates: [[26, 60], [33, 60], [33, 66], [26, 66]] },
  { name: "Commons Wing", coordinates: [[62, 63], [70, 63], [70, 69], [62, 69]] },
  { name: "Welcome Pavilion", coordinates: [[41, 46], [49, 46], [49, 53], [41, 53]] },
  { name: "Garden Café", coordinates: [[67, 39], [72, 39], [72, 45], [67, 45]] },
  { name: "South Learning Wing", coordinates: [[17, 14], [25, 14], [25, 20], [17, 20]] },
  { name: "Workshop Wing", coordinates: [[61, 15], [67, 15], [67, 21], [61, 21]] },
  { name: "Forum Wing", coordinates: [[81, 68], [88, 68], [88, 74], [81, 74]] },
  { name: "Residence Wing", coordinates: [[6, 25], [13, 25], [13, 31], [6, 31]] },
];

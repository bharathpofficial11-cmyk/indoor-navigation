/* =========================================================
   INDOOR NAVIGATION JAVASCRIPT
   Visual Route Drawing System with Dijkstra Backend Integration
   Interactive Coordinate Placement & Calibration Tool
========================================================= */

// =========================================================
// DOM ELEMENTS
// =========================================================
const startLocation = document.getElementById("startLocation");
const destinationLocation = document.getElementById("destinationLocation");
const swapLocations = document.getElementById("swapLocations");
const startNavigation = document.getElementById("startNavigation");
const navigationMap = document.getElementById("navigationMap");
const routeStatus = document.getElementById("routeStatus");
const routeText = document.getElementById("routeText");
const distanceText = document.getElementById("distanceText");
const floorChangeText = document.getElementById("floorChangeText");
const directionsText = document.getElementById("directionsText");
const floorButtons = document.querySelectorAll(".floor-btn");
const routeLayer = document.getElementById("routeLayer");
const mapCanvas = document.getElementById("mapCanvas");

// Calibration Elements
const calibrateToggle = document.getElementById("calibrateToggle");
const calibrationToolbar = document.getElementById("calibrationToolbar");
const calRoomSelect = document.getElementById("calRoomSelect");
const calCursorCoords = document.getElementById("calCursorCoords");
const calSelectedCoords = document.getElementById("calSelectedCoords");
const calCopyBtn = document.getElementById("calCopyBtn");
const calResetBtn = document.getElementById("calResetBtn");

// =========================================================
// APPLICATION & CALIBRATION STATE
// =========================================================
var activeFloor = "ground";
var activePath = [];
var activeDirections = [];

// Calibration State
var isCalibrating = false;
var selectedCalRoom = null;
var isDraggingNode = false;
var isDraggingAccessPoint = false;
var draggedLocation = null;

// SVG Element Creation Helper
function svgElement(type, attributes = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", type);
    Object.entries(attributes).forEach(([key, value]) => {
        el.setAttribute(key, value);
    });
    return el;
}

// =========================================================
// FLOOR MAP CONFIGURATION
// =========================================================
const floorMaps = {
    ground: {
        image: "GroundFloor.jpg",
        name: "Ground Floor"
    },
    first: {
        image: "FirstFloor.jpg",
        name: "First Floor"
    },
    second: {
        image: "SecondFloor.jpg",
        name: "Second Floor"
    }
};

// =========================================================
// MAP NODE COORDINATES (0 - 1000 SCALE)
// Pixel-accurate coordinates centered directly over room names
// =========================================================
const defaultCoordinates = {
    // -----------------------------------------------------
    // GROUND FLOOR
    // -----------------------------------------------------
    "Ladies Rest Room ITP-008": { floor: "ground", x: 238, y: 312, access: { x: 275, y: 312 } },
    "Lecture Hall ITP-009": { floor: "ground", x: 370, y: 150, access: { x: 370, y: 230 } },
    "Lecture Hall ITP-010": { floor: "ground", x: 690, y: 170, access: { x: 690, y: 230 } },
    "Lecture Hall ITP-011": { floor: "ground", x: 820, y: 170, access: { x: 720, y: 230 } },
    "Lecture Hall ITP-012": { floor: "ground", x: 950, y: 170, access: { x: 720, y: 230 } },
    "Faculty Room ITP-013": { floor: "ground", x: 970, y: 170, access: { x: 720, y: 230 } },
    "Gents Rest Room ITP-014": { floor: "ground", x: 950, y: 130, access: { x: 720, y: 230 } },

    "Stairs G to F(2)": { floor: "ground", x: 235, y: 180, access: { x: 275, y: 230 } },
    "Stairs G to F(3)": { floor: "ground", x: 760, y: 180, access: { x: 720, y: 230 } },
    "Faculty Room ITP-022": { floor: "ground", x: 820, y: 280, access: { x: 720, y: 280 } },
    "Lecture Hall ITP-007": { floor: "ground", x: 240, y: 365, access: { x: 275, y: 365 } },
    "Faculty Room ITP-015": { floor: "ground", x: 780, y: 320, access: { x: 720, y: 320 } },

    "ITP 018 Training Cell": { floor: "ground", x: 490, y: 150, access: { x: 490, y: 230 } },
    "Lecture Hall ITP-006": { floor: "ground", x: 280, y: 260, access: { x: 280, y: 230 } },
    "Faculty Room ITP-019": { floor: "ground", x: 390, y: 350, access: { x: 390, y: 440 } },
    "Faculty Room ITP-017": { floor: "ground", x: 585, y: 350, access: { x: 585, y: 440 } },
    "HoD Room(IT) ITP-016": { floor: "ground", x: 700, y: 230, access: { x: 700, y: 230 } },

    "Stairs G to F(1)": { floor: "ground", x: 810, y: 550, access: { x: 760, y: 460 } },
    "Faculty Room ITP-005": { floor: "ground", x: 255, y: 560, access: { x: 255, y: 460 } },
    "Lecture Hall ITP-004": { floor: "ground", x: 320, y: 560, access: { x: 320, y: 460 } },
    "Mini Conference Hall ITP-003": { floor: "ground", x: 400, y: 560, access: { x: 400, y: 460 } },
    "Entrance": { floor: "ground", x: 490, y: 560, access: { x: 490, y: 460 } },
    "Innovation Hub ITP-002": { floor: "ground", x: 580, y: 560, access: { x: 580, y: 460 } },
    "Lecture Hall ITP-001": { floor: "ground", x: 650, y: 560, access: { x: 650, y: 460 } },
    "Student Amenity Centre": { floor: "ground", x: 740, y: 560, access: { x: 740, y: 460 } },

    // -----------------------------------------------------
    // FIRST FLOOR
    // -----------------------------------------------------
    "Ladies Rest Room ITP-F09": { floor: "first", x: 238, y: 312, access: { x: 275, y: 312 } },
    "CC 05 IPT-F08": { floor: "first", x: 370, y: 150, access: { x: 370, y: 230 } },
    "CC 04 IPT-F10": { floor: "first", x: 690, y: 170, access: { x: 690, y: 230 } },
    "CC 03 IPT-F12": { floor: "first", x: 820, y: 170, access: { x: 720, y: 230 } },
    "CC 02 IPT-F13": { floor: "first", x: 950, y: 170, access: { x: 720, y: 230 } },
    "CC 01 IPT-F15": { floor: "first", x: 970, y: 170, access: { x: 720, y: 230 } },
    "Gents Rest Room ITP-F16": { floor: "first", x: 950, y: 130, access: { x: 720, y: 230 } },

    "Stairs F to S(2)": { floor: "first", x: 235, y: 180, access: { x: 275, y: 230 } },
    "Stairs F to S(3)": { floor: "first", x: 760, y: 180, access: { x: 720, y: 230 } },
    "ITP 124 Multimedia Lab": { floor: "first", x: 820, y: 280, access: { x: 720, y: 280 } },
    "Lab Incharge ITP-F07": { floor: "first", x: 240, y: 365, access: { x: 275, y: 365 } },
    "Faculty Room ITP-F17": { floor: "first", x: 780, y: 320, access: { x: 720, y: 320 } },

    "ITP 123 Multimedia Lab": { floor: "first", x: 490, y: 150, access: { x: 490, y: 230 } },
    "CC 06 IPT-F06": { floor: "first", x: 280, y: 260, access: { x: 280, y: 230 } },
    "Lab Incharge ITP-F11": { floor: "first", x: 390, y: 350, access: { x: 390, y: 440 } },
    "Lab Incharge ITP-F14": { floor: "first", x: 585, y: 350, access: { x: 585, y: 440 } },
    "Lunch Hall ITP-F18": { floor: "first", x: 700, y: 230, access: { x: 700, y: 230 } },
    "HoD Room(CSE) ITP-F19": { floor: "first", x: 700, y: 230, access: { x: 700, y: 230 } },

    "Stairs F to S(1)": { floor: "first", x: 810, y: 550, access: { x: 760, y: 460 } },
    "Faculty Room ITP-F05": { floor: "first", x: 255, y: 560, access: { x: 255, y: 460 } },
    "Lecture Hall ITP-F04": { floor: "first", x: 320, y: 560, access: { x: 320, y: 460 } },
    "Library ITP-F03": { floor: "first", x: 400, y: 560, access: { x: 400, y: 460 } },
    "CC 08 ITP-F02": { floor: "first", x: 580, y: 560, access: { x: 580, y: 460 } },
    "Lab Incharge ITP-F01": { floor: "first", x: 650, y: 560, access: { x: 650, y: 460 } },
    "CC 07 ITP-F22": { floor: "first", x: 740, y: 560, access: { x: 740, y: 460 } },

    // -----------------------------------------------------
    // SECOND FLOOR (Third Floor in building)
    // -----------------------------------------------------
    "Ladies Rest Room ITP-S11": { floor: "second", x: 238, y: 312, access: { x: 275, y: 312 } },
    "Lecture Hall ITP-S09": { floor: "second", x: 370, y: 150, access: { x: 370, y: 230 } },
    "Lecture Hall ITP-S10": { floor: "second", x: 690, y: 170, access: { x: 690, y: 230 } },
    "Lecture Hall ITP-S12": { floor: "second", x: 820, y: 170, access: { x: 720, y: 230 } },
    "Lecture Hall ITP-S13": { floor: "second", x: 910, y: 170, access: { x: 720, y: 230 } },
    "Lecture Hall ITP-S14": { floor: "second", x: 950, y: 170, access: { x: 720, y: 230 } },
    "Lecture Hall ITP-S15": { floor: "second", x: 970, y: 170, access: { x: 720, y: 230 } },
    "Faculty Room ITP-S17": { floor: "second", x: 950, y: 130, access: { x: 720, y: 230 } },
    "Gents Rest Room ITP-S17": { floor: "second", x: 950, y: 130, access: { x: 720, y: 230 } },

    "Lecture Hall ITP-S26": { floor: "second", x: 240, y: 365, access: { x: 275, y: 365 } },
    "Faculty Room ITP-S08": { floor: "second", x: 280, y: 260, access: { x: 280, y: 230 } },
    "Faculty Room ITP-S16": { floor: "second", x: 780, y: 320, access: { x: 720, y: 320 } },
    "Faculty Room ITP-S18": { floor: "second", x: 700, y: 230, access: { x: 700, y: 230 } },
    "Faculty Room ITP-S19": { floor: "second", x: 700, y: 230, access: { x: 700, y: 230 } },
    "ITP 221 Class Room (PG)": { floor: "second", x: 390, y: 350, access: { x: 390, y: 440 } },

    "Faculty Room ITP-S07": { floor: "second", x: 255, y: 560, access: { x: 255, y: 460 } },
    "Faculty Room ITP-S06": { floor: "second", x: 320, y: 560, access: { x: 320, y: 460 } },
    "Lecture Hall ITP-S05": { floor: "second", x: 400, y: 560, access: { x: 400, y: 460 } },
    "CC 16 ITP-S04": { floor: "second", x: 580, y: 560, access: { x: 580, y: 460 } },
    "Lecture Hall ITP-S03": { floor: "second", x: 650, y: 560, access: { x: 650, y: 460 } },
    "Lecture Hall ITP-S02": { floor: "second", x: 740, y: 560, access: { x: 740, y: 460 } },
    "Faculty Room ITP-S01": { floor: "second", x: 740, y: 560, access: { x: 740, y: 460 } }
};

const baseLocationCoordinates = JSON.parse(JSON.stringify(defaultCoordinates));

// Dynamic loader for custom coordinates
function loadCustomCoordinates() {
    try {
        const saved = localStorage.getItem("customIndoorCoordinates");
        if (saved) {
            const parsed = JSON.parse(saved);
            Object.keys(parsed).forEach(k => {
                if (parsed[k] && typeof parsed[k].x === "number" && typeof parsed[k].y === "number") {
                    baseLocationCoordinates[k] = {
                        floor: parsed[k].floor || (defaultCoordinates[k] ? defaultCoordinates[k].floor : "ground"),
                        x: parsed[k].x,
                        y: parsed[k].y,
                        access: (parsed[k].access && typeof parsed[k].access.x === "number" && typeof parsed[k].access.y === "number")
                            ? { x: parsed[k].access.x, y: parsed[k].access.y }
                            : (defaultCoordinates[k] && defaultCoordinates[k].access ? { ...defaultCoordinates[k].access } : { x: parsed[k].x, y: parsed[k].y })
                    };
                }
            });
        }
    } catch (e) {
        console.warn("Could not load custom coordinates:", e);
    }
}
loadCustomCoordinates();

// Aliases mapping to exact same live coordinate object
const locationCoordinates = new Proxy(baseLocationCoordinates, {
    get(target, prop) {
        if (typeof prop === "string") {
            if (target[prop]) return target[prop];
            // Normalize "Rooom" with 3 o's to "Room"
            const norm1 = prop.replace(/Rooom/g, "Room");
            if (target[norm1]) return target[norm1];
            // Normalize "Room" with 2 o's to "Rooom"
            const norm2 = prop.replace(/Room/g, "Rooom");
            if (target[norm2]) return target[norm2];
            // Normalize Rest Room hyphen
            const norm3 = prop.replace(/Ladies Rest Room-008/, "Ladies Rest Room ITP-008");
            if (target[norm3]) return target[norm3];
            const norm4 = prop.replace(/IPT-/, "ITP-");
            if (target[norm4]) return target[norm4];
        }
        return target[prop];
    },
    set(target, prop, value) {
        target[prop] = value;
        return true;
    }
});

const initialCoordinatesBackup = JSON.parse(JSON.stringify(defaultCoordinates));

// =========================================================
// BLUEPRINT ROOM LABELS
// =========================================================

// Blueprint Display Room Labels (Matching blueprint room text)
const blueprintRoomLabels = {
    // GROUND FLOOR
    "Lecture Hall ITP-001": "ITP-001",
    "Innovation Hub ITP-002": "ITP-002",
    "Mini Conference Hall ITP-003": "ITP-003",
    "Lecture Hall ITP-004": "ITP-004",
    "Faculty Room ITP-005": "ITP-005",
    "Faculty Rooom ITP-005": "ITP-005",
    "Lecture Hall ITP-006": "ITP-006",
    "Lecture Hall ITP-007": "ITP-007",
    "Ladies Rest Room ITP-008": "ITP-008",
    "Ladies Rest Room-008": "ITP-008",
    "Lecture Hall ITP-009": "ITP-009",
    "Lecture Hall ITP-010": "ITP-010",
    "Lecture Hall ITP-011": "ITP-011",
    "Lecture Hall ITP-012": "ITP-012",
    "Faculty Room ITP-013": "ITP-013",
    "Faculty Rooom ITP-013": "ITP-013",
    "Gents Rest Room ITP-014": "ITP-014",
    "Faculty Room ITP-015": "ITP-015",
    "Faculty Rooom ITP-015": "ITP-015",
    "HoD Room(IT) ITP-016": "ITP-016",
    "Faculty Room ITP-017": "ITP-017",
    "Faculty Rooom ITP-017": "ITP-017",
    "ITP 018 Training Cell": "ITP-018",
    "Faculty Room ITP-019": "ITP-019",
    "Faculty Rooom ITP-019": "ITP-019",
    "Faculty Room ITP-022": "ITP-022",
    "Faculty Rooom ITP-022": "ITP-022",
    "Entrance": "ENT",
    "Student Amenity Centre": "AMENITY",
    "Stairs G to F(1)": "STAIR 1",
    "Stairs G to F(2)": "STAIR 2",
    "Stairs G to F(3)": "STAIR 3",

    // FIRST FLOOR (Blueprint room numbers ITP 101 to ITP 124)
    "Lab Incharge ITP-F01": "ITP 101 (CC8)",
    "CC 08 ITP-F02": "ITP 102 (CC8)",
    "Library ITP-F03": "LIBRARY",
    "Lecture Hall ITP-F04": "ITP 106",
    "Faculty Room ITP-F05": "ITP 107",
    "CC 06 IPT-F06": "ITP 108 (CC6)",
    "CC 06 ITP-F06": "ITP 108 (CC6)",
    "Lab Incharge ITP-F07": "ITP 110 (CC5)",
    "CC 05 IPT-F08": "ITP 110 (CC5)",
    "CC 05 ITP-F08": "ITP 110 (CC5)",
    "Ladies Rest Room ITP-F09": "ITP 111 (TOILET)",
    "CC 04 IPT-F10": "ITP 112 (CC4)",
    "CC 04 ITP-F10": "ITP 112 (CC4)",
    "Lab Incharge ITP-F11": "LAB INCHARGE",
    "CC 03 IPT-F12": "ITP 114 (CC3)",
    "CC 03 ITP-F12": "ITP 114 (CC3)",
    "CC 02 IPT-F13": "ITP 115 (CC2)",
    "CC 02 ITP-F13": "ITP 115 (CC2)",
    "Lab Incharge ITP-F14": "LAB INCHARGE",
    "CC 01 IPT-F15": "ITP 117 (CC1)",
    "CC 01 ITP-F15": "ITP 117 (CC1)",
    "Gents Rest Room ITP-F16": "ITP 118 (TOILET)",
    "Faculty Room ITP-F17": "ITP 119",
    "Lunch Hall ITP-F18": "ITP 120 (COMMON)",
    "HoD Room(CSE) ITP-F19": "ITP 121 (HOD)",
    "CC 07 ITP-F22": "ITP 001 (CC7)",
    "ITP 123 Multimedia Lab": "ITP 123 (LAB)",
    "ITP 124 Multimedia Lab": "ITP 124 (LAB)",
    "Stairs F to S(1)": "STAIR 1",
    "Stairs F to S(2)": "STAIR 2",
    "Stairs F to S(3)": "STAIR 3",

    // SECOND FLOOR (Blueprint room numbers ITP 201 to ITP 226)
    "Faculty Room ITP-S01": "ITP 201",
    "Lecture Hall ITP-S02": "ITP 202",
    "Lecture Hall ITP-S03": "ITP 203",
    "CC 16 ITP-S04": "ITP 204 (CC16)",
    "Lecture Hall ITP-S05": "ITP 205",
    "Faculty Room ITP-S06": "ITP 206",
    "Faculty Room ITP-S07": "ITP 207",
    "Faculty Room ITP-S08": "ITP 208",
    "Lecture Hall ITP-S09": "ITP 209",
    "Lecture Hall ITP-S10": "ITP 210",
    "Ladies Rest Room ITP-S11": "ITP 211 (TOILET)",
    "Lecture Hall ITP-S12": "ITP 212",
    "Lecture Hall ITP-S13": "ITP 214",
    "Lecture Hall ITP-S14": "ITP 215",
    "Lecture Hall ITP-S15": "ITP 217",
    "Faculty Room ITP-S16": "ITP 219",
    "Faculty Room ITP-S17": "ITP 218",
    "Gents Rest Room ITP-S17": "ITP 218",
    "Faculty Room ITP-S18": "ITP 221",
    "Faculty Room ITP-S19": "ITP 224",
    "ITP 221 Class Room (PG)": "ITP 221 (PG)",
    "Lecture Hall ITP-S26": "ITP 226"
};

// =========================================================
// SHORT NODE LABEL GENERATOR
// =========================================================
function shortNodeLabel(location) {
    if (!location) return "";
    if (blueprintRoomLabels[location]) {
        return blueprintRoomLabels[location];
    }
    if (location === "Entrance") return "ENTRANCE";

    // Staircase labels
    if (location.includes("Stairs") || location.includes("Staircase")) {
        if (location.includes("(1)")) return "STAIR 1";
        if (location.includes("(2)")) return "STAIR 2";
        if (location.includes("(3)")) return "STAIR 3";
        return "STAIRS";
    }

    const match = location.match(/I[TP]{2}[-\s]?([FS]?\d+[A-Z]?)/i);
    if (match) {
        return `ITP-${match[1].toUpperCase()}`;
    }

    const ccMatch = location.match(/(CC\s*\d+)/i);
    if (ccMatch) {
        return ccMatch[1];
    }

    return location.length > 10 ? location.slice(0, 9) + "…" : location;
}

// =========================================================
// CLEAR ROUTE
// =========================================================
function clearRoute() {
    activePath = [];
    activeDirections = [];
    if (routeText) routeText.textContent = "No route selected";
    if (distanceText) distanceText.textContent = "—";
    if (floorChangeText) floorChangeText.textContent = "—";
    if (directionsText) {
        directionsText.innerHTML = "Select a route to see navigation directions.";
    }
    renderMap();
}

// =========================================================
// CORRIDOR PATHWAY ROUTING ENGINE
// =========================================================
// VERANDA & CORRIDOR NETWORK GRID
// =========================================================
// CORRIDOR PATHWAY ROUTING ENGINE
// =========================================================
// VERANDA & CORRIDOR NETWORK GRID (3.15M Wide Continuous Hallways)
// =========================================================
const verandaGrid = [
    // North C8 Main Corridor (3.05M/3.15M Wide Corridor)
    { x1: 50, y1: 275, x2: 920, y2: 275 },
    // South C3 Main Corridor (3.05M/3.15M Wide Corridor)
    { x1: 40, y1: 710, x2: 900, y2: 710 },
    // West Main Corridor C10 (3.05M Wide Corridor)
    { x1: 245, y1: 275, x2: 245, y2: 710 },
    // Center Veranda Walkway
    { x1: 455, y1: 275, x2: 455, y2: 710 },
    // East Main Corridor C7 (3.05M Wide Corridor)
    { x1: 580, y1: 275, x2: 580, y2: 710 },
    // Middle Cross Veranda Passage
    { x1: 245, y1: 420, x2: 580, y2: 420 }
];

function drawVerandaNetwork() {
    // Disabled - background corridor guide lines removed from map
}

// =========================================================
// CORRIDOR PATHWAY ROUTING ENGINE
// Connects start/destination strictly along hallway corridors
// =========================================================
function getCorridorWaypoints(fromNode, toNode) {
    const p1 = fromNode.access ? { x: fromNode.access.x, y: fromNode.access.y } : { x: fromNode.x, y: fromNode.y };
    const p2 = toNode.access ? { x: toNode.access.x, y: toNode.access.y } : { x: toNode.x, y: toNode.y };

    if (Math.abs(p1.x - p2.x) < 4 && Math.abs(p1.y - p2.y) < 4) {
        return [p1, p2];
    }

    // 1. Both access points on the same horizontal corridor (e.g. South Corridor C3 or North Corridor C8)
    if (Math.abs(p1.y - p2.y) <= 45) {
        const midY = (p1.y + p2.y) / 2;
        return [p1, { x: p1.x, y: midY }, { x: p2.x, y: midY }, p2];
    }

    // 2. Both access points on the same vertical corridor (e.g. West C10 or East C7)
    if (Math.abs(p1.x - p2.x) <= 45) {
        const midX = (p1.x + p2.x) / 2;
        return [p1, { x: midX, y: p1.y }, { x: midX, y: p2.y }, p2];
    }

    // 3. Different corridors: pick the nearest vertical connector (West, Center, or East)
    const westX = 275;
    const centerX = 490;
    const eastX = 720;

    let connectorX = centerX;
    const avgX = (p1.x + p2.x) / 2;
    if (avgX < 380) {
        connectorX = westX;
    } else if (avgX > 600) {
        connectorX = eastX;
    } else {
        connectorX = centerX;
    }

    return [
        p1,
        { x: connectorX, y: p1.y },
        { x: connectorX, y: p2.y },
        p2
    ];
}

// =========================================================
// DRAW PATHWAY ROUTE & ROOM CONNECTORS
// =========================================================
function drawFloorRoute(floorPathNodes) {
    if (!routeLayer || !Array.isArray(floorPathNodes) || floorPathNodes.length === 0) {
        return;
    }

    if (floorPathNodes.length === 1) {
        return;
    }

    const firstNode = floorPathNodes[0];
    const lastNode = floorPathNodes[floorPathNodes.length - 1];

    const allWaypoints = [];

    // 1. Start inside first room center
    allWaypoints.push({ x: firstNode.x, y: firstNode.y });

    // 2. If firstNode has access point, step out through doorway into corridor
    if (firstNode.access) {
        allWaypoints.push({ x: firstNode.access.x, y: firstNode.access.y });
    }

    // 3. Corridor waypoints
    const corridorWaypoints = getCorridorWaypoints(firstNode, lastNode);
    corridorWaypoints.forEach(pt => allWaypoints.push(pt));

    // 4. If lastNode has access point, step in through doorway
    if (lastNode.access) {
        allWaypoints.push({ x: lastNode.access.x, y: lastNode.access.y });
    }

    // 5. End inside destination room center
    allWaypoints.push({ x: lastNode.x, y: lastNode.y });

    // Clean duplicate consecutive points
    const cleanedWaypoints = [];
    for (let i = 0; i < allWaypoints.length; i++) {
        const pt = allWaypoints[i];
        if (
            cleanedWaypoints.length === 0 ||
            Math.abs(cleanedWaypoints[cleanedWaypoints.length - 1].x - pt.x) > 2 ||
            Math.abs(cleanedWaypoints[cleanedWaypoints.length - 1].y - pt.y) > 2
        ) {
            cleanedWaypoints.push(pt);
        }
    }

    if (cleanedWaypoints.length < 2) {
        return;
    }

    let pathData = `M ${cleanedWaypoints[0].x} ${cleanedWaypoints[0].y}`;
    for (let i = 1; i < cleanedWaypoints.length; i++) {
        pathData += ` L ${cleanedWaypoints[i].x} ${cleanedWaypoints[i].y}`;
    }

    const casing = svgElement("path", {
        d: pathData,
        class: "route-line-bg",
        fill: "none"
    });
    routeLayer.appendChild(casing);

    const line = svgElement("path", {
        d: pathData,
        class: "route-line",
        fill: "none"
    });
    routeLayer.appendChild(line);
}

function isSameRoom(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    return String(a).toLowerCase().replace(/rooom/g, "room").replace(/[^a-z0-9]/g, "") ===
           String(b).toLowerCase().replace(/rooom/g, "room").replace(/[^a-z0-9]/g, "");
}

// =========================================================
// CREATE MAP NODES (BLOCKS)
// =========================================================
function createMapNodes() {
    if (!routeLayer) return;

    const processedLocations = new Set();

    Object.keys(baseLocationCoordinates).forEach(location => {
        const node = locationCoordinates[location];
        if (!node || processedLocations.has(location)) {
            return;
        }

        const isStairMatch = (
            (location.includes("Stairs F to S") && (activeFloor === "first" || activeFloor === "second")) ||
            (location.includes("Stairs G to F") && (activeFloor === "ground" || activeFloor === "first"))
        );

        if (node.floor !== activeFloor && !isStairMatch) {
            return;
        }
        processedLocations.add(location);

        const group = svgElement("g", {
            class: "map-node",
            transform: `translate(${node.x} ${node.y})`,
            "data-location": location
        });

        const isStart = activePath.length > 0 && isSameRoom(activePath[0], location);
        const isDestination = activePath.length > 0 && isSameRoom(activePath[activePath.length - 1], location);
        const isRouteNode = activePath.some(p => isSameRoom(p, location)) && !isStart && !isDestination;
        const isCalSelected = isCalibrating && selectedCalRoom === location;

        if (isStart) {
            group.classList.add("map-node--start");
        } else if (isDestination) {
            group.classList.add("map-node--destination");
        } else if (isRouteNode) {
            group.classList.add("map-node--route");
        }

        if (isCalSelected) {
            group.classList.add("map-node--cal-selected");
        }

        // Draw dynamically sized node block rectangle
        const labelText = shortNodeLabel(location);
        const rectWidth = Math.max(54, labelText.length * 7.2 + 14);
        const rectHeight = 22;
        group.appendChild(
            svgElement("rect", {
                x: -rectWidth / 2,
                y: -rectHeight / 2,
                width: rectWidth,
                height: rectHeight,
                rx: 5,
                ry: 5
            })
        );

        // Centered label text
        const label = svgElement("text", {
            x: 0,
            y: 0,
            "text-anchor": "middle",
            "dominant-baseline": "central",
            class: "map-node-label"
        });
        label.textContent = labelText;
        group.appendChild(label);

        // Clean UI - No orange dots or orange spoke lines rendered on the map

        // Source / Destination Badges
        if (isStart) {
            const badgeBg = svgElement("rect", {
                x: -21,
                y: -24,
                width: 42,
                height: 12,
                class: "map-node-badge-bg"
            });
            const badgeText = svgElement("text", {
                x: 0,
                y: -18,
                "text-anchor": "middle",
                "dominant-baseline": "central",
                class: "map-node-badge"
            });
            badgeText.textContent = "START";
            group.appendChild(badgeBg);
            group.appendChild(badgeText);
        } else if (isDestination) {
            const badgeBg = svgElement("rect", {
                x: -33,
                y: -24,
                width: 66,
                height: 12,
                class: "map-node-badge-bg"
            });
            const badgeText = svgElement("text", {
                x: 0,
                y: -18,
                "text-anchor": "middle",
                "dominant-baseline": "central",
                class: "map-node-badge"
            });
            badgeText.textContent = "DESTINATION";
            group.appendChild(badgeBg);
            group.appendChild(badgeText);
        }

        // Interaction (Calibration vs Navigation Selection)
        group.addEventListener("click", (e) => {
            if (isCalibrating) {
                e.stopPropagation();
                selectCalRoom(location);
                return;
            }

            if (!startLocation.value) {
                startLocation.value = location;
            } else if (!destinationLocation.value && startLocation.value !== location) {
                destinationLocation.value = location;
            }
        });

        // Drag node in calibration mode
        group.addEventListener("mousedown", (e) => {
            if (!isCalibrating) return;
            e.stopPropagation();
            isDraggingNode = true;
            draggedLocation = location;
            selectCalRoom(location);
        });

        routeLayer.appendChild(group);
    });
}

// =========================================================
// RENDER MAP
// =========================================================
function renderMap() {
    if (!routeLayer) return;

    routeLayer.innerHTML = "";

    // Draw architectural veranda pathway tracks
    drawVerandaNetwork();

    if (Array.isArray(activePath) && activePath.length > 1) {
        let currentSubPath = [];

        for (let i = 0; i < activePath.length; i++) {
            const node = locationCoordinates[activePath[i]];
            if (node && node.floor === activeFloor) {
                currentSubPath.push(node);
            } else {
                if (currentSubPath.length > 1) {
                    drawFloorRoute(currentSubPath);
                }
                currentSubPath = [];
            }
        }

        if (currentSubPath.length > 1) {
            drawFloorRoute(currentSubPath);
        }
    }

    createMapNodes();
}

// =========================================================
// DRAW ROUTE
// =========================================================
function drawRoute(path) {
    activePath = Array.isArray(path) ? path : [];

    const missingNodes = activePath.filter(location => !locationCoordinates[location]);

    if (missingNodes.length > 0) {
        if (routeStatus) {
            routeStatus.textContent =
                `Route found, but map coordinates are not configured for ${missingNodes.join(", ")}.`;
        }
    }

    renderMap();
}

// =========================================================
// FLOOR SWITCHING
// =========================================================
function changeFloor(floor, showMessage = true) {
    if (!floorMaps[floor]) return;

    activeFloor = floor;

    if (navigationMap) {
        navigationMap.src = floorMaps[floor].image;
        navigationMap.alt = `${floorMaps[floor].name} Map`;
    }

    floorButtons.forEach(button => {
        button.classList.toggle("active", button.dataset.floor === floor);
    });

    populateCalRooms();
    renderMap();

    if (showMessage && activePath.length === 0 && routeStatus) {
        routeStatus.textContent = `${floorMaps[floor].name} selected.`;
    }
}

// =========================================================
function getFloorNumber(floor) {
    if (floor === "ground") return 0;
    if (floor === "first") return 1;
    if (floor === "second") return 2;
    return 0;
}

// =========================================================
// DIRECTION INSTRUCTIONS BUILDER
// Format: Move from <from> ➜ <to> (<direction>)
// =========================================================
function createNavigationInstructions(path, directions) {
    const instructions = [];

    for (let i = 0; i < path.length - 1; i++) {
        const fromName = path[i];
        const toName = path[i + 1];
        const dir = (directions[i] || "Forward").trim();
        const dirLower = dir.toLowerCase();

        let icon = "fa-arrow-right";
        let isStairs = false;

        if (dirLower === "north") {
            icon = "fa-arrow-up";
        } else if (dirLower === "south") {
            icon = "fa-arrow-down";
        } else if (dirLower === "east") {
            icon = "fa-arrow-right";
        } else if (dirLower === "west") {
            icon = "fa-arrow-left";
        } else if (dirLower === "north-east" || dirLower === "north-west") {
            icon = "fa-arrow-trend-up";
        } else if (dirLower === "south-east" || dirLower === "south-west") {
            icon = "fa-arrow-trend-down";
        } else if (dirLower === "upward" || dirLower === "downward") {
            icon = "fa-stairs";
            isStairs = true;
        }

        instructions.push({
            text: `Move from ${fromName} ➜ ${toName} (${dir})`,
            subtitle: `Heading ${dir}`,
            icon: icon,
            isStairs: isStairs
        });
    }

    if (path.length > 0) {
        instructions.push({
            text: `You have arrived at ${path[path.length - 1]}.`,
            subtitle: `Destination reached`,
            icon: "fa-flag-checkered",
            isArrival: true
        });
    }

    return instructions;
}

// =========================================================
// DISPLAY DIRECTIONS
// =========================================================
function showDirections(instructions) {
    if (!directionsText) return;

    if (!instructions || instructions.length === 0) {
        directionsText.innerHTML = "Select a route to see navigation directions.";
        return;
    }

    const list = document.createElement("div");
    list.className = "directions-list";

    instructions.forEach((instruction, idx) => {
        const item = document.createElement("div");
        item.className = "direction-item";
        if (instruction.isStairs) item.classList.add("is-stairs");
        if (instruction.isArrival) item.classList.add("is-arrival");

        const indexBadge = document.createElement("span");
        indexBadge.className = "direction-item-index";
        indexBadge.textContent = idx + 1;

        const icon = document.createElement("i");
        icon.className = `fa-solid ${instruction.icon} direction-item-icon`;

        const contentContainer = document.createElement("div");
        contentContainer.className = "direction-item-content";

        const textSpan = document.createElement("span");
        textSpan.className = "direction-item-text";
        textSpan.textContent = instruction.text;
        contentContainer.appendChild(textSpan);

        if (instruction.subtitle) {
            const subSpan = document.createElement("span");
            subSpan.className = "direction-item-sub";
            subSpan.textContent = instruction.subtitle;
            contentContainer.appendChild(subSpan);
        }

        item.appendChild(indexBadge);
        item.appendChild(icon);
        item.appendChild(contentContainer);
        list.appendChild(item);
    });

    directionsText.innerHTML = "";
    directionsText.appendChild(list);
}

// =========================================================
// CLIENT-SIDE DIJKSTRA ROUTER (Resilient Fallback Engine)
// =========================================================
const navigationGraphEdges = [
    // Ground Floor
    { from: "Lecture Hall ITP-001", to: "Innovation Hub ITP-002", weight: 1, dir: "East" },
    { from: "Innovation Hub ITP-002", to: "Faculty Room ITP-017", weight: 1, dir: "South" },
    { from: "Entrance", to: "Mini Conference Hall ITP-003", weight: 1, dir: "East" },
    { from: "Innovation Hub ITP-002", to: "Entrance", weight: 1, dir: "East" },
    { from: "Entrance", to: "Stairs G to F(1)", weight: 1, dir: "Upward" },
    { from: "Stairs G to F(1)", to: "Library ITP-F03", weight: 1, dir: "North" },
    { from: "Stairs G to F(1)", to: "CC 07 ITP-F22", weight: 1, dir: "South" },
    { from: "Stairs G to F(1)", to: "Stairs F to S(1)", weight: 1, dir: "Upward" },
    { from: "Library ITP-F03", to: "Stairs F to S(1)", weight: 1, dir: "South" },
    { from: "Stairs F to S(1)", to: "CC 16 ITP-S04", weight: 1, dir: "North" },
    { from: "Mini Conference Hall ITP-003", to: "Faculty Room ITP-019", weight: 1, dir: "South" },
    { from: "Mini Conference Hall ITP-003", to: "Lecture Hall ITP-004", weight: 1, dir: "East" },
    { from: "Lecture Hall ITP-004", to: "Faculty Room ITP-005", weight: 1, dir: "East" },
    { from: "Lecture Hall ITP-004", to: "Lecture Hall ITP-006", weight: 1, dir: "South" },
    { from: "Faculty Room ITP-005", to: "Lecture Hall ITP-006", weight: 1, dir: "South" },
    { from: "Lecture Hall ITP-006", to: "Lecture Hall ITP-007", weight: 1, dir: "South" },
    { from: "Lecture Hall ITP-007", to: "Ladies Rest Room ITP-008", weight: 1, dir: "South" },
    { from: "Lecture Hall ITP-007", to: "Lecture Hall ITP-009", weight: 1, dir: "South" },
    { from: "Ladies Rest Room ITP-008", to: "Lecture Hall ITP-009", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-009", to: "Lecture Hall ITP-010", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-010", to: "Lecture Hall ITP-011", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-010", to: "Stairs G to F(2)", weight: 1, dir: "North" },
    { from: "Stairs G to F(2)", to: "Lab Incharge ITP-F11", weight: 1, dir: "South" },
    { from: "Lab Incharge ITP-F11", to: "Stairs F to S(2)", weight: 1, dir: "North" },
    { from: "Stairs F to S(2)", to: "Lecture Hall ITP-S13", weight: 1, dir: "South-West" },
    { from: "Stairs G to F(2)", to: "Stairs F to S(2)", weight: 1, dir: "Upward" },
    { from: "Lecture Hall ITP-011", to: "Lecture Hall ITP-012", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-011", to: "Faculty Room ITP-022", weight: 1, dir: "North" },
    { from: "Lecture Hall ITP-012", to: "Faculty Room ITP-013", weight: 1, dir: "West" },
    { from: "Faculty Room ITP-013", to: "Gents Rest Room ITP-014", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-012", to: "Faculty Room ITP-015", weight: 1, dir: "North" },
    { from: "Lecture Hall ITP-012", to: "Stairs G to F(3)", weight: 1, dir: "North" },
    { from: "Stairs G to F(3)", to: "Lab Incharge ITP-F14", weight: 1, dir: "South" },
    { from: "Lab Incharge ITP-F14", to: "Stairs F to S(3)", weight: 1, dir: "North" },
    { from: "Stairs G to F(3)", to: "Stairs F to S(3)", weight: 1, dir: "Upward" },
    { from: "Stairs F to S(3)", to: "Lecture Hall ITP-S15", weight: 1, dir: "South" },
    { from: "Faculty Room ITP-013", to: "Faculty Room ITP-015", weight: 1, dir: "North" },
    { from: "Faculty Room ITP-015", to: "HoD Room(IT) ITP-016", weight: 2, dir: "North" },
    { from: "HoD Room(IT) ITP-016", to: "Lecture Hall ITP-001", weight: 1, dir: "North" },

    // First Floor
    { from: "Lab Incharge ITP-F01", to: "CC 08 ITP-F02", weight: 1, dir: "East" },
    { from: "Lab Incharge ITP-F01", to: "Library ITP-F03", weight: 1, dir: "East" },
    { from: "Library ITP-F03", to: "Lecture Hall ITP-F04", weight: 2, dir: "East" },
    { from: "Lecture Hall ITP-F04", to: "Faculty Room ITP-F05", weight: 1, dir: "East" },
    { from: "Lecture Hall ITP-F04", to: "Lab Incharge ITP-F07", weight: 2, dir: "South" },
    { from: "Faculty Room ITP-F05", to: "Lab Incharge ITP-F07", weight: 2, dir: "South" },
    { from: "Lab Incharge ITP-F07", to: "CC 06 IPT-F06", weight: 1, dir: "North" },
    { from: "Lab Incharge ITP-F07", to: "CC 05 IPT-F08", weight: 1, dir: "South" },
    { from: "Lab Incharge ITP-F07", to: "Ladies Rest Room ITP-F09", weight: 2, dir: "South" },
    { from: "Ladies Rest Room ITP-F09", to: "Lab Incharge ITP-F11", weight: 2, dir: "West" },
    { from: "Lab Incharge ITP-F07", to: "Lab Incharge ITP-F11", weight: 2, dir: "South" },
    { from: "Lab Incharge ITP-F11", to: "CC 04 IPT-F10", weight: 1, dir: "East" },
    { from: "Lab Incharge ITP-F11", to: "CC 03 IPT-F12", weight: 1, dir: "West" },
    { from: "Lab Incharge ITP-F11", to: "Lab Incharge ITP-F14", weight: 2, dir: "West" },
    { from: "Lab Incharge ITP-F14", to: "CC 02 IPT-F13", weight: 1, dir: "East" },
    { from: "Lab Incharge ITP-F14", to: "CC 01 IPT-F15", weight: 1, dir: "West" },
    { from: "Lab Incharge ITP-F14", to: "Gents Rest Room ITP-F16", weight: 2, dir: "West" },
    { from: "Lab Incharge ITP-F14", to: "Faculty Room ITP-F17", weight: 2, dir: "North" },
    { from: "Gents Rest Room ITP-F16", to: "Faculty Room ITP-F17", weight: 1, dir: "North" },
    { from: "Faculty Room ITP-F17", to: "Lunch Hall ITP-F18", weight: 1, dir: "North-West" },
    { from: "Lunch Hall ITP-F18", to: "HoD Room(CSE) ITP-F19", weight: 1, dir: "East-North" },
    { from: "Faculty Room ITP-F17", to: "HoD Room(CSE) ITP-F19", weight: 2, dir: "North" },
    { from: "HoD Room(CSE) ITP-F19", to: "Lab Incharge ITP-F01", weight: 2, dir: "North-West" },
    { from: "HoD Room(CSE) ITP-F19", to: "Library ITP-F03", weight: 2, dir: "North-East" },

    // Second Floor
    { from: "Faculty Room ITP-S01", to: "Lecture Hall ITP-S02", weight: 1, dir: "East" },
    { from: "Lecture Hall ITP-S02", to: "Lecture Hall ITP-S03", weight: 1, dir: "East" },
    { from: "Lecture Hall ITP-S03", to: "CC 16 ITP-S04", weight: 1, dir: "East" },
    { from: "CC 16 ITP-S04", to: "Lecture Hall ITP-S05", weight: 1, dir: "East" },
    { from: "Lecture Hall ITP-S05", to: "Faculty Room ITP-S06", weight: 1, dir: "East" },
    { from: "Faculty Room ITP-S06", to: "Faculty Room ITP-S07", weight: 1, dir: "East" },
    { from: "Lecture Hall ITP-S05", to: "Faculty Room ITP-S08", weight: 1, dir: "South" },
    { from: "Faculty Room ITP-S06", to: "Faculty Room ITP-S08", weight: 1, dir: "South" },
    { from: "Faculty Room ITP-S08", to: "Lecture Hall ITP-S09", weight: 1, dir: "South" },
    { from: "Lecture Hall ITP-S09", to: "Lecture Hall ITP-S10", weight: 1, dir: "South" },
    { from: "Lecture Hall ITP-S10", to: "Ladies Rest Room ITP-S11", weight: 1, dir: "South" },
    { from: "Ladies Rest Room ITP-S11", to: "Lecture Hall ITP-S12", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-S10", to: "Lecture Hall ITP-S12", weight: 1, dir: "South" },
    { from: "Lecture Hall ITP-S12", to: "Lecture Hall ITP-S13", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-S13", to: "Lecture Hall ITP-S14", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-S14", to: "Lecture Hall ITP-S26", weight: 1, dir: "North" },
    { from: "Lecture Hall ITP-S14", to: "Lecture Hall ITP-S15", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-S15", to: "Faculty Room ITP-S16", weight: 1, dir: "West" },
    { from: "Faculty Room ITP-S16", to: "Gents Rest Room ITP-S17", weight: 1, dir: "West" },
    { from: "Lecture Hall ITP-S15", to: "Faculty Room ITP-S18", weight: 1, dir: "North" },
    { from: "Faculty Room ITP-S16", to: "Faculty Room ITP-S18", weight: 1, dir: "North" },
    { from: "Faculty Room ITP-S18", to: "Faculty Room ITP-S19", weight: 2, dir: "North" },
    { from: "Faculty Room ITP-S19", to: "Faculty Room ITP-S01", weight: 1, dir: "North-West" },
    { from: "Faculty Room ITP-S19", to: "Lecture Hall ITP-S02", weight: 1, dir: "North" }
];

function getOppositeDir(dir) {
    const map = {
        "north": "South", "south": "North", "east": "West", "west": "East",
        "north-east": "South-West", "north-west": "South-East",
        "south-east": "North-West", "south-west": "North-East",
        "upward": "Downward", "downward": "Upward"
    };
    return map[String(dir).toLowerCase().trim()] || "Unknown";
}

function resolveNodeName(adj, name) {
    if (!name) return null;
    if (adj[name]) return name;
    const clean = name.toLowerCase().replace(/rooom/g, "room").replace(/[^a-z0-9]/g, "");
    for (const key of Object.keys(adj)) {
        const keyClean = key.toLowerCase().replace(/rooom/g, "room").replace(/[^a-z0-9]/g, "");
        if (keyClean === clean) return key;
    }
    return null;
}

function runClientDijkstra(start, destination) {
    const adj = {};
    navigationGraphEdges.forEach(e => {
        if (!adj[e.from]) adj[e.from] = [];
        if (!adj[e.to]) adj[e.to] = [];

        adj[e.from].push({ to: e.to, weight: e.weight, dir: e.dir });
        adj[e.to].push({ to: e.from, weight: e.weight, dir: getOppositeDir(e.dir) });
    });

    const realStart = resolveNodeName(adj, start);
    const realDest = resolveNodeName(adj, destination);

    if (!realStart || !realDest) {
        return null;
    }

    const distances = {};
    const previous = {};
    const edgeDir = {};
    const unvisited = new Set(Object.keys(adj));

    Object.keys(adj).forEach(node => {
        distances[node] = Infinity;
    });

    distances[realStart] = 0;

    while (unvisited.size > 0) {
        let current = null;
        let lowestDist = Infinity;

        unvisited.forEach(node => {
            if (distances[node] < lowestDist) {
                lowestDist = distances[node];
                current = node;
            }
        });

        if (current === null || distances[current] === Infinity) break;
        if (current === destination) break;

        unvisited.delete(current);

        (adj[current] || []).forEach(edge => {
            if (unvisited.has(edge.to)) {
                const alt = distances[current] + edge.weight;
                if (alt < distances[edge.to]) {
                    distances[edge.to] = alt;
                    previous[edge.to] = current;
                    edgeDir[`${current}->${edge.to}`] = edge.dir;
                }
            }
        });
    }

    if (distances[destination] === Infinity) {
        return null;
    }

    const path = [];
    let curr = destination;
    while (curr) {
        path.unshift(curr);
        curr = previous[curr];
    }

    const directions = [];
    for (let i = 0; i < path.length - 1; i++) {
        const key = `${path[i]}->${path[i + 1]}`;
        directions.push(edgeDir[key] || "Unknown");
    }

    return { path, directions };
}

// =========================================================
// BACKEND CONNECTIVITY CHECK
// =========================================================
async function checkBackendConnection() {
    const badge = document.getElementById("backendStatusBadge");
    const text = document.getElementById("backendStatusText");
    const dot = badge ? badge.querySelector(".status-dot") : null;

    if (!badge || !text) return;

    try {
        const res = await fetch("http://localhost:8080/api/navigation/status", {
            signal: AbortSignal.timeout ? AbortSignal.timeout(1500) : undefined
        });

        if (res.ok) {
            badge.style.background = "#ecfdf5";
            badge.style.color = "#047857";
            badge.style.borderColor = "#a7f3d0";
            if (dot) dot.style.background = "#10b981";
            text.innerHTML = "🟢 Spring Boot Backend: <b>Connected (Port 8080)</b>";
            return true;
        }
    } catch (e) {
        // Offline / Standalone
    }

    badge.style.background = "#fef3c7";
    badge.style.color = "#b45309";
    badge.style.borderColor = "#fde68a";
    if (dot) dot.style.background = "#f59e0b";
    text.innerHTML = "🟡 Standalone Mode (Local Dijkstra Active)";
    return false;
}

// =========================================================
// START NAVIGATION / ROUTE REQUEST
// =========================================================
async function requestNavigation() {
    const start = (startLocation ? startLocation.value : "").trim();
    const destination = (destinationLocation ? destinationLocation.value : "").trim();

    console.log("Start Navigation triggered:", { start, destination });

    clearRoute();

    if (!start || !destination) {
        if (routeStatus) routeStatus.textContent = "Please select both starting location and destination.";
        return;
    }

    if (start === destination) {
        if (routeStatus) routeStatus.textContent = "Starting location and destination must be different.";
        return;
    }

    if (routeStatus) routeStatus.textContent = `Finding shortest route from ${start} to ${destination}...`;

    let path = null;
    let directions = [];
    let usedBackend = false;

    // 1. Try Java Spring Boot REST Backend
    try {
        const params = new URLSearchParams({ start, destination });
        const response = await fetch(`http://localhost:8080/api/navigation/route?${params}`, {
            signal: AbortSignal.timeout ? AbortSignal.timeout(3000) : undefined
        });

        if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data.path) && data.message === "Route found") {
                path = data.path;
                directions = Array.isArray(data.directions) ? data.directions : [];
                usedBackend = true;
            }
        }
    } catch (e) {
        console.warn("Backend request failed, falling back to local Dijkstra routing engine:", e);
    }

    // 2. Seamless in-browser Dijkstra fallback
    if (!path) {
        const localResult = runClientDijkstra(start, destination);
        if (localResult) {
            path = localResult.path;
            directions = localResult.directions;
        }
    }

    if (!path || path.length === 0) {
        if (routeStatus) routeStatus.textContent = "No route found between selected locations.";
        if (routeText) routeText.textContent = "No route available";
        if (distanceText) distanceText.textContent = "—";
        if (floorChangeText) floorChangeText.textContent = "—";
        if (directionsText) {
            directionsText.innerHTML = "Navigation instructions unavailable.";
        }
        return;
    }

    activePath = path;
    activeDirections = directions;

    const startNode = locationCoordinates[activePath[0]];
    if (startNode) {
        changeFloor(startNode.floor, false);
    }

    if (routeStatus) {
        if (usedBackend) {
            routeStatus.innerHTML = `✅ Route calculated by <b>Spring Boot Backend API</b>: <i>${start}</i> ➔ <i>${destination}</i>`;
        } else {
            routeStatus.innerHTML = `Route found from <i>${start}</i> ➔ <i>${destination}</i>`;
        }
    }

    if (routeText) routeText.textContent = activePath.join(" → ");
    if (distanceText) distanceText.textContent = `${activePath.length - 1} step${activePath.length - 1 === 1 ? "" : "s"}`;

    const floorChanges = activeDirections.filter(dir =>
        /^(upward|downward)$/i.test(String(dir).trim())
    ).length;

    if (floorChangeText) {
        floorChangeText.textContent = floorChanges > 0
            ? `${floorChanges} floor change${floorChanges > 1 ? "s" : ""}`
            : "No floor change";
    }

    const instructions = createNavigationInstructions(activePath, activeDirections);
    showDirections(instructions);

    drawRoute(activePath);
    if (typeof updateFavoriteButtonState === "function") {
        updateFavoriteButtonState(start, destination);
    }
    if (typeof recordRecentNavTrip === "function") {
        recordRecentNavTrip(start, destination);
    }
}

// =========================================================
// CALIBRATION & COORDINATE PLACEMENT SYSTEM
// =========================================================
function getMapRelativeCoords(event) {
    if (!mapCanvas) return { x: 0, y: 0 };
    const rect = mapCanvas.getBoundingClientRect();
    const clientX = event.clientX;
    const clientY = event.clientY;

    const x = Math.round(((clientX - rect.left) / rect.width) * 1000);
    const y = Math.round(((clientY - rect.top) / rect.height) * 1000);

    return {
        x: Math.max(0, Math.min(1000, x)),
        y: Math.max(0, Math.min(1000, y))
    };
}

function populateCalRooms() {
    if (!calRoomSelect) return;
    calRoomSelect.innerHTML = "";

    const roomsOnFloor = Object.keys(baseLocationCoordinates)
        .filter(loc => locationCoordinates[loc] && locationCoordinates[loc].floor === activeFloor);

    roomsOnFloor.forEach(loc => {
        const opt = document.createElement("option");
        opt.value = loc;
        opt.textContent = `${loc} (${shortNodeLabel(loc)})`;
        calRoomSelect.appendChild(opt);
    });

    if (roomsOnFloor.length > 0) {
        selectedCalRoom = roomsOnFloor[0];
        updateCalSelectionInfo();
    }
}

function selectCalRoom(location) {
    if (!locationCoordinates[location]) return;
    selectedCalRoom = location;
    if (calRoomSelect) calRoomSelect.value = location;
    updateCalSelectionInfo();
    renderMap();
}

function updateCalSelectionInfo() {
    if (!calSelectedCoords) return;
    const node = locationCoordinates[selectedCalRoom];
    if (node) {
        calSelectedCoords.textContent = `X: ${node.x}, Y: ${node.y} (Access: ${node.access ? node.access.x + ',' + node.access.y : '—'})`;
    } else {
        calSelectedCoords.textContent = "X: —, Y: —";
    }
}

if (calibrateToggle) {
    calibrateToggle.addEventListener("click", () => {
        isCalibrating = !isCalibrating;
        calibrateToggle.classList.toggle("active", isCalibrating);
        if (calibrationToolbar) {
            calibrationToolbar.style.display = isCalibrating ? "flex" : "none";
        }
        if (mapCanvas) {
            mapCanvas.classList.toggle("calibration-active", isCalibrating);
        }
        if (isCalibrating) {
            populateCalRooms();
            if (routeStatus) routeStatus.textContent = "Calibration Mode Active: Click on map to place room, or drag room badges!";
        } else {
            if (routeStatus) routeStatus.textContent = "Calibration closed. Normal navigation active.";
        }
        renderMap();
    });
}

if (calRoomSelect) {
    calRoomSelect.addEventListener("change", (e) => {
        selectedCalRoom = e.target.value;
        updateCalSelectionInfo();
        renderMap();
    });
}

if (mapCanvas) {
    // Live coordinate tracker
    mapCanvas.addEventListener("mousemove", (e) => {
        const coords = getMapRelativeCoords(e);
        if (calCursorCoords) {
            calCursorCoords.textContent = `X: ${coords.x}, Y: ${coords.y}`;
        }

        // Handle live dragging of room center
        if (isDraggingNode && draggedLocation && locationCoordinates[draggedLocation]) {
            locationCoordinates[draggedLocation].x = coords.x;
            locationCoordinates[draggedLocation].y = coords.y;
            updateCalSelectionInfo();
            renderMap();
        } else if (isDraggingAccessPoint && draggedLocation && locationCoordinates[draggedLocation]) {
            if (!locationCoordinates[draggedLocation].access) {
                locationCoordinates[draggedLocation].access = {};
            }
            locationCoordinates[draggedLocation].access.x = coords.x;
            locationCoordinates[draggedLocation].access.y = coords.y;
            updateCalSelectionInfo();
            renderMap();
        }
    });

    // Click to place
    mapCanvas.addEventListener("click", (e) => {
        if (!isCalibrating || !selectedCalRoom || !locationCoordinates[selectedCalRoom]) return;

        const coords = getMapRelativeCoords(e);
        const mode = document.querySelector('input[name="calMode"]:checked')?.value || "center";

        if (mode === "center") {
            locationCoordinates[selectedCalRoom].x = coords.x;
            locationCoordinates[selectedCalRoom].y = coords.y;
        } else if (mode === "access") {
            if (!locationCoordinates[selectedCalRoom].access) {
                locationCoordinates[selectedCalRoom].access = {};
            }
            locationCoordinates[selectedCalRoom].access.x = coords.x;
            locationCoordinates[selectedCalRoom].access.y = coords.y;
        }

        try {
            localStorage.setItem("customIndoorCoordinates", JSON.stringify(baseLocationCoordinates));
        } catch (err) {}

        updateCalSelectionInfo();
        renderMap();
    });

    window.addEventListener("mouseup", () => {
        if (isDraggingNode || isDraggingAccessPoint) {
            isDraggingNode = false;
            isDraggingAccessPoint = false;
            draggedLocation = null;
            try {
                localStorage.setItem("customIndoorCoordinates", JSON.stringify(baseLocationCoordinates));
            } catch (e) {}
        }
    });
}

// Copy Code Button
if (calCopyBtn) {
    calCopyBtn.addEventListener("click", () => {
        const code = JSON.stringify(baseLocationCoordinates, null, 4);
        navigator.clipboard.writeText(code).then(() => {
            const prevText = calCopyBtn.innerHTML;
            calCopyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied to Clipboard!';
            setTimeout(() => {
                calCopyBtn.innerHTML = prevText;
            }, 2500);
        }).catch(err => {
            console.error("Clipboard copy failed:", err);
            prompt("Copy updated coordinates JSON:", code);
        });
    });
}

// Reset Coordinates Button
if (calResetBtn) {
    calResetBtn.addEventListener("click", () => {
        if (confirm("Reset all coordinates back to initial defaults?")) {
            localStorage.removeItem("customIndoorCoordinates");
            Object.keys(baseLocationCoordinates).forEach(k => delete baseLocationCoordinates[k]);
            Object.assign(baseLocationCoordinates, JSON.parse(JSON.stringify(initialCoordinatesBackup)));
            updateCalSelectionInfo();
            renderMap();
            if (routeStatus) routeStatus.textContent = "Coordinates reset to defaults.";
        }
    });
}

// =========================================================
// EVENT LISTENERS
// =========================================================
if (swapLocations) {
    swapLocations.addEventListener("click", () => {
        const temp = startLocation.value;
        startLocation.value = destinationLocation.value;
        destinationLocation.value = temp;
    });
}

if (startNavigation) {
    startNavigation.addEventListener("click", requestNavigation);
}
window.requestNavigation = requestNavigation;

floorButtons.forEach(button => {
    button.addEventListener("click", () => {
        changeFloor(button.dataset.floor);
    });
});

if (navigationMap) {
    navigationMap.addEventListener("load", renderMap);
}

// Initial render and backend connection check
changeFloor("ground", false);
checkBackendConnection();
setInterval(checkBackendConnection, 4000);

// =========================================================
// FAVORITES & RECENT TRIP PERSISTENCE
// =========================================================
function updateFavoriteButtonState(start, destination) {
    const favBtn = document.getElementById("saveCurrentRouteFavBtn");
    if (!favBtn) return;
    if (!start || !destination || start === destination) {
        favBtn.style.display = "none";
        return;
    }
    favBtn.style.display = "inline-flex";
    try {
        const stored = JSON.parse(localStorage.getItem("indoorNavFavoriteRoutes_v1") || "[]");
        const exists = stored.some(r => r.start === start && r.destination === destination);
        if (exists) {
            favBtn.innerHTML = '<i class="fa-solid fa-star"></i> <span>Saved to Favorites</span>';
            favBtn.style.background = '#fef3c7';
            favBtn.style.color = '#d97706';
            favBtn.style.borderColor = '#f59e0b';
        } else {
            favBtn.innerHTML = '<i class="fa-regular fa-star"></i> <span>Favorite Route</span>';
            favBtn.style.background = '#ffffff';
            favBtn.style.color = '#5c798f';
            favBtn.style.borderColor = '#e2edf2';
        }
    } catch(e){}
}

function recordRecentNavTrip(start, destination) {
    if (!start || !destination || start === destination) return;
    try {
        let history = JSON.parse(localStorage.getItem("indoorNavRecentHistory_v1") || "[]");
        history = history.filter(h => !(h.start === start && h.destination === destination));
        history.unshift({ start, destination, timestamp: Date.now() });
        if (history.length > 15) history.pop();
        localStorage.setItem("indoorNavRecentHistory_v1", JSON.stringify(history));
    } catch(e){}
}

function showNavToast(msg) {
    const toast = document.getElementById("navToast");
    const toastMsg = document.getElementById("navToastMsg");
    if (!toast || !toastMsg) return;
    toastMsg.textContent = msg;
    toast.style.transform = "translateY(0)";
    toast.style.opacity = "1";
    setTimeout(() => {
        toast.style.transform = "translateY(100px)";
        toast.style.opacity = "0";
    }, 2800);
}

const saveFavBtn = document.getElementById("saveCurrentRouteFavBtn");
if (saveFavBtn) {
    saveFavBtn.addEventListener("click", () => {
        const start = startLocation ? startLocation.value : "";
        const destination = destinationLocation ? destinationLocation.value : "";
        if (!start || !destination || start === destination) return;
        try {
            let stored = JSON.parse(localStorage.getItem("indoorNavFavoriteRoutes_v1") || "[]");
            const existingIdx = stored.findIndex(r => r.start === start && r.destination === destination);
            if (existingIdx >= 0) {
                stored.splice(existingIdx, 1);
                localStorage.setItem("indoorNavFavoriteRoutes_v1", JSON.stringify(stored));
                updateFavoriteButtonState(start, destination);
                showNavToast("Removed route from Favorites.");
            } else {
                stored.unshift({
                    id: "fav_route_" + Date.now(),
                    name: `${start} ➜ ${destination}`,
                    start: start,
                    destination: destination,
                    dateAdded: Date.now()
                });
                localStorage.setItem("indoorNavFavoriteRoutes_v1", JSON.stringify(stored));
                updateFavoriteButtonState(start, destination);
                showNavToast("Route saved to Favorites! ⭐");
            }
        } catch(e){}
    });
}

// URL Query Parameter Auto-Navigator
function handleUrlQueryParams() {
    try {
        const params = new URLSearchParams(window.location.search);
        const startParam = params.get("start");
        const destParam = params.get("destination") || params.get("dest");
        if (destParam) {
            if (startLocation && startParam) {
                startLocation.value = startParam;
            } else if (startLocation) {
                startLocation.value = "Entrance";
            }
            if (destinationLocation) {
                destinationLocation.value = destParam;
            }
            setTimeout(() => {
                requestNavigation();
            }, 300);
        }
    } catch (e) {
        console.error("URL Params Parse Error:", e);
    }
}
handleUrlQueryParams();
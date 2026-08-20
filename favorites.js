/**
 * =========================================================
 * INDOORNAV - FAVORITES CONTROLLER (favorites.js)
 * High-performance state management, search, filtering,
 * modal dialogs, and instant navigation launcher.
 * =========================================================
 */

(function () {
    "use strict";

    // Storage Keys
    var STORAGE_KEY_PLACES = "indoorNavFavoritePlaces_v1";
    var STORAGE_KEY_ROUTES = "indoorNavFavoriteRoutes_v1";
    var STORAGE_KEY_HISTORY = "indoorNavRecentHistory_v1";

    // Pre-populated Default Campus Landmarks
    var DEFAULT_FAVORITE_PLACES = [
        {
            id: "fav_innovation_hub",
            room: "Innovation Hub ITP-002",
            nickname: "Innovation & Research Hub",
            category: "lab",
            floor: "ground",
            badge: "ITP-002",
            color: "gold",
            dateAdded: Date.now() - 3600000 * 24 * 3
        },
        {
            id: "fav_library",
            room: "Library ITP-F03",
            nickname: "Central Department Library",
            category: "amenity",
            floor: "first",
            badge: "LIBRARY",
            color: "cyan",
            dateAdded: Date.now() - 3600000 * 24 * 5
        },
        {
            id: "fav_multimedia_lab",
            room: "ITP 124 Multimedia Lab",
            nickname: "Advanced Multimedia & AI Lab",
            category: "lab",
            floor: "first",
            badge: "ITP 124",
            color: "emerald",
            dateAdded: Date.now() - 3600000 * 24 * 2
        },
        {
            id: "fav_hod_cse",
            room: "HoD Room(CSE) ITP-F19",
            nickname: "CSE Department HoD Cabin",
            category: "faculty",
            floor: "first",
            badge: "ITP 121 (HOD)",
            color: "indigo",
            dateAdded: Date.now() - 3600000 * 24 * 6
        },
        {
            id: "fav_mini_conf",
            room: "Mini Conference Hall ITP-003",
            nickname: "Seminar & Meeting Hall",
            category: "classroom",
            floor: "ground",
            badge: "ITP-003",
            color: "cyan",
            dateAdded: Date.now() - 3600000 * 24 * 8
        },
        {
            id: "fav_cc16",
            room: "CC 16 ITP-S04",
            nickname: "Computing Center 16",
            category: "lab",
            floor: "second",
            badge: "ITP 204 (CC16)",
            color: "purple",
            dateAdded: Date.now() - 3600000 * 24 * 1
        },
        {
            id: "fav_student_amenity",
            room: "Student Amenity Centre",
            nickname: "Student Refreshment & Amenity",
            category: "amenity",
            floor: "ground",
            badge: "AMENITY",
            color: "rose",
            dateAdded: Date.now() - 3600000 * 24 * 10
        },
        {
            id: "fav_faculty_218",
            room: "Faculty Room ITP-S17",
            nickname: "Faculty Chamber ITP 218",
            category: "faculty",
            floor: "second",
            badge: "ITP 218",
            color: "gold",
            dateAdded: Date.now() - 3600000 * 24 * 4
        }
    ];

    // Pre-populated Default Favorite Routes
    var DEFAULT_FAVORITE_ROUTES = [
        {
            id: "route_ent_to_hub",
            name: "Morning Entry to Innovation Hub",
            start: "Entrance",
            destination: "Innovation Hub ITP-002",
            startFloor: "ground",
            destFloor: "ground",
            dateAdded: Date.now() - 3600000 * 24 * 2
        },
        {
            id: "route_ent_to_library",
            name: "Direct Route to Department Library",
            start: "Entrance",
            destination: "Library ITP-F03",
            startFloor: "ground",
            destFloor: "first",
            dateAdded: Date.now() - 3600000 * 24 * 4
        },
        {
            id: "route_ent_to_cc16",
            name: "Main Entrance to CC 16 Lab (2nd Floor)",
            start: "Entrance",
            destination: "CC 16 ITP-S04",
            startFloor: "ground",
            destFloor: "second",
            dateAdded: Date.now() - 3600000 * 24 * 1
        }
    ];

    // Room Database by Floor for Modal Selector
    var CAMPUS_ROOMS = {
        ground: [
            "Entrance",
            "Lecture Hall ITP-001",
            "Innovation Hub ITP-002",
            "Mini Conference Hall ITP-003",
            "Lecture Hall ITP-004",
            "Faculty Room ITP-005",
            "Lecture Hall ITP-006",
            "Lecture Hall ITP-007",
            "Ladies Rest Room ITP-008",
            "Lecture Hall ITP-009",
            "Lecture Hall ITP-010",
            "Lecture Hall ITP-011",
            "Lecture Hall ITP-012",
            "Faculty Room ITP-013",
            "Gents Rest Room ITP-014",
            "Faculty Room ITP-015",
            "HoD Room(IT) ITP-016",
            "Faculty Room ITP-017",
            "Faculty Room ITP-019",
            "Faculty Room ITP-022",
            "Student Amenity Centre",
            "Stairs G to F(1)",
            "Stairs G to F(2)",
            "Stairs G to F(3)"
        ],
        first: [
            "Lab Incharge ITP-F01",
            "CC 08 ITP-F02",
            "Library ITP-F03",
            "Lecture Hall ITP-F04",
            "Faculty Room ITP-F05",
            "CC 06 IPT-F06",
            "Lab Incharge ITP-F07",
            "CC 05 IPT-F08",
            "Ladies Rest Room ITP-F09",
            "CC 04 IPT-F10",
            "Lab Incharge ITP-F11",
            "CC 03 IPT-F12",
            "CC 02 IPT-F13",
            "Lab Incharge ITP-F14",
            "CC 01 IPT-F15",
            "Gents Rest Room ITP-F16",
            "Faculty Room ITP-F17",
            "Lunch Hall ITP-F18",
            "HoD Room(CSE) ITP-F19",
            "CC 07 ITP-F22",
            "ITP 123 Multimedia Lab",
            "ITP 124 Multimedia Lab",
            "Stairs F to S(1)",
            "Stairs F to S(2)",
            "Stairs F to S(3)"
        ],
        second: [
            "Faculty Room ITP-S01",
            "Lecture Hall ITP-S02",
            "Lecture Hall ITP-S03",
            "CC 16 ITP-S04",
            "Lecture Hall ITP-S05",
            "Faculty Room ITP-S06",
            "Faculty Room ITP-S07",
            "Faculty Room ITP-S08",
            "Lecture Hall ITP-S09",
            "Lecture Hall ITP-S10",
            "Ladies Rest Room ITP-S11",
            "Lecture Hall ITP-S12",
            "Lecture Hall ITP-S13",
            "Lecture Hall ITP-S14",
            "Lecture Hall ITP-S15",
            "Faculty Room ITP-S16",
            "Faculty Room ITP-S17",
            "Gents Rest Room ITP-S17",
            "Faculty Room ITP-S18",
            "Faculty Room ITP-S19",
            "ITP 221 Class Room (PG)",
            "Lecture Hall ITP-S26",
            "Stairs F to S(1)",
            "Stairs F to S(2)",
            "Stairs F to S(3)"
        ]
    };

    // State Variables
    var favoritePlaces = [];
    var favoriteRoutes = [];
    var recentHistory = [];
    var currentFilter = "all";
    var currentSort = "recent";
    var searchQuery = "";
    var isListView = false;

    // DOM Elements
    var placesGridContainer = document.getElementById("placesGridContainer");
    var routesGridContainer = document.getElementById("routesGridContainer");
    var historyListContainer = document.getElementById("historyListContainer");
    var favRoutesSection = document.getElementById("favRoutesSection");
    var favPlacesSection = document.getElementById("favPlacesSection");
    var recentHistorySection = document.getElementById("recentHistorySection");
    var favEmptyState = document.getElementById("favEmptyState");
    var emptyStateResetBtn = document.getElementById("emptyStateResetBtn");

    var favSearchInput = document.getElementById("favSearchInput");
    var favSearchClear = document.getElementById("favSearchClear");
    var favSortSelect = document.getElementById("favSortSelect");
    var viewGridBtn = document.getElementById("viewGridBtn");
    var viewListBtn = document.getElementById("viewListBtn");
    var filterPills = document.querySelectorAll(".filter-pill");

    var statTotalPlaces = document.getElementById("statTotalPlaces");
    var statTotalRoutes = document.getElementById("statTotalRoutes");
    var clearHistoryBtn = document.getElementById("clearHistoryBtn");

    // Modal Elements
    var favModalOverlay = document.getElementById("favModalOverlay");
    var modalCloseBtn = document.getElementById("modalCloseBtn");
    var modalCancelBtn = document.getElementById("modalCancelBtn");
    var modalRouteCancelBtn = document.getElementById("modalRouteCancelBtn");
    var openAddPlaceModalBtn = document.getElementById("openAddPlaceModalBtn");
    var openAddRouteModalBtn = document.getElementById("openAddRouteModalBtn");
    var addNewPlaceQuickBtn = document.getElementById("addNewPlaceQuickBtn");
    var addNewRouteQuickBtn = document.getElementById("addNewRouteQuickBtn");

    var tabPlaceBtn = document.getElementById("tabPlaceBtn");
    var tabRouteBtn = document.getElementById("tabRouteBtn");
    var addPlaceForm = document.getElementById("addPlaceForm");
    var addRouteForm = document.getElementById("addRouteForm");
    var placeFloorSelect = document.getElementById("placeFloorSelect");
    var placeRoomSelect = document.getElementById("placeRoomSelect");
    var routeStartSelect = document.getElementById("routeStartSelect");
    var routeDestSelect = document.getElementById("routeDestSelect");

    var favToast = document.getElementById("favToast");
    var favToastTitle = document.getElementById("favToastTitle");
    var favToastMsg = document.getElementById("favToastMsg");
    var favToastIcon = document.getElementById("favToastIcon");

    // Toast Timer
    var toastTimeout = null;

    /**
     * Show Toast Notification
     */
    function showToast(title, message, iconClass, isSuccess) {
        if (!favToast) return;
        if (iconClass === undefined) iconClass = "fa-circle-check";
        if (isSuccess === undefined) isSuccess = true;
        if (toastTimeout) clearTimeout(toastTimeout);

        favToastTitle.textContent = title;
        favToastMsg.textContent = message;
        favToastIcon.className = "fa-solid " + iconClass + " fav-toast-icon";
        favToastIcon.style.color = isSuccess ? "#10b981" : "#ef4444";

        favToast.classList.add("show");
        toastTimeout = setTimeout(function () {
            favToast.classList.remove("show");
        }, 3200);
    }

    /**
     * Load Data from LocalStorage with defaults
     */
    function loadData() {
        try {
            var savedPlaces = localStorage.getItem(STORAGE_KEY_PLACES);
            favoritePlaces = savedPlaces ? JSON.parse(savedPlaces) : DEFAULT_FAVORITE_PLACES.slice();
            if (!savedPlaces) {
                localStorage.setItem(STORAGE_KEY_PLACES, JSON.stringify(favoritePlaces));
            }
        } catch (e) {
            favoritePlaces = DEFAULT_FAVORITE_PLACES.slice();
        }

        try {
            var savedRoutes = localStorage.getItem(STORAGE_KEY_ROUTES);
            favoriteRoutes = savedRoutes ? JSON.parse(savedRoutes) : DEFAULT_FAVORITE_ROUTES.slice();
            if (!savedRoutes) {
                localStorage.setItem(STORAGE_KEY_ROUTES, JSON.stringify(favoriteRoutes));
            }
        } catch (e) {
            favoriteRoutes = DEFAULT_FAVORITE_ROUTES.slice();
        }

        try {
            var savedHistory = localStorage.getItem(STORAGE_KEY_HISTORY);
            recentHistory = savedHistory ? JSON.parse(savedHistory) : [];
        } catch (e) {
            recentHistory = [];
        }
    }

    /**
     * Save Data to LocalStorage
     */
    function persistData() {
        try {
            localStorage.setItem(STORAGE_KEY_PLACES, JSON.stringify(favoritePlaces));
            localStorage.setItem(STORAGE_KEY_ROUTES, JSON.stringify(favoriteRoutes));
            localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(recentHistory));
        } catch (e) {
            console.error("Storage save failed:", e);
        }
        updateStatsAndBadges();
    }

    /**
     * Determine Floor from Room Name
     */
    function getFloorFromRoom(roomName) {
        if (!roomName) return "ground";
        if (roomName.indexOf("-F") !== -1 || roomName.indexOf(" 1") !== -1 || roomName.indexOf("Library") !== -1 || roomName.indexOf("CC 08") !== -1 || roomName.indexOf("CC 06") !== -1 || roomName.indexOf("CC 05") !== -1 || roomName.indexOf("CC 04") !== -1 || roomName.indexOf("CC 03") !== -1 || roomName.indexOf("CC 02") !== -1 || roomName.indexOf("CC 01") !== -1) {
            return "first";
        }
        if (roomName.indexOf("-S") !== -1 || roomName.indexOf(" 2") !== -1 || roomName.indexOf("CC 16") !== -1) {
            return "second";
        }
        return "ground";
    }

    /**
     * Format Floor Display Text
     */
    function formatFloorText(floor) {
        if (floor === "second") return "2nd Floor (Top Level)";
        if (floor === "first") return "1st Floor (Middle)";
        return "Ground Floor";
    }

    /**
     * Generate Room Badge Label
     */
    function getRoomBadge(roomName) {
        if (!roomName) return "ROOM";
        if (roomName === "Entrance") return "ENTRANCE";
        if (roomName.indexOf("Library") !== -1) return "LIBRARY";
        if (roomName.indexOf("Amenity") !== -1) return "AMENITY";
        if (roomName.indexOf("Innovation") !== -1) return "ITP-002";
        if (roomName.indexOf("Multimedia Lab") !== -1) return "ITP 124";

        var match = roomName.match(/ITP[-\s]?([FS]?\d+[A-Z]?)/i);
        if (match) return "ITP-" + match[1].toUpperCase();

        var cc = roomName.match(/(CC\s*\d+)/i);
        if (cc) return cc[1];

        return roomName.length > 9 ? roomName.slice(0, 8) + "…" : roomName;
    }

    /**
     * Update Counter Badges & Stats
     */
    function updateStatsAndBadges() {
        var totalPlaces = favoritePlaces.length;
        var totalRoutes = favoriteRoutes.length;

        if (statTotalPlaces) statTotalPlaces.textContent = totalPlaces;
        if (statTotalRoutes) statTotalRoutes.textContent = totalRoutes;

        var countAll = document.getElementById("countAll");
        var countRoutes = document.getElementById("countRoutes");
        var countLabs = document.getElementById("countLabs");
        var countClassrooms = document.getElementById("countClassrooms");
        var countFaculty = document.getElementById("countFaculty");
        var countAmenities = document.getElementById("countAmenities");
        var countGround = document.getElementById("countGround");
        var countFirst = document.getElementById("countFirst");
        var countSecond = document.getElementById("countSecond");

        if (countAll) countAll.textContent = totalPlaces + totalRoutes;
        if (countRoutes) countRoutes.textContent = totalRoutes;

        if (countLabs) countLabs.textContent = favoritePlaces.filter(function (p) { return p.category === "lab"; }).length;
        if (countClassrooms) countClassrooms.textContent = favoritePlaces.filter(function (p) { return p.category === "classroom"; }).length;
        if (countFaculty) countFaculty.textContent = favoritePlaces.filter(function (p) { return p.category === "faculty"; }).length;
        if (countAmenities) countAmenities.textContent = favoritePlaces.filter(function (p) { return p.category === "amenity"; }).length;

        if (countGround) countGround.textContent = favoritePlaces.filter(function (p) { return p.floor === "ground"; }).length;
        if (countFirst) countFirst.textContent = favoritePlaces.filter(function (p) { return p.floor === "first"; }).length;
        if (countSecond) countSecond.textContent = favoritePlaces.filter(function (p) { return p.floor === "second"; }).length;
    }

    /**
     * Filter & Sort Functions
     */
    function getFilteredPlaces() {
        var list = favoritePlaces.slice();

        // Search query filter
        if (searchQuery.trim() !== "") {
            var q = searchQuery.toLowerCase().trim();
            list = list.filter(function (p) {
                return p.room.toLowerCase().indexOf(q) !== -1 ||
                    (p.nickname && p.nickname.toLowerCase().indexOf(q) !== -1) ||
                    (p.category && p.category.toLowerCase().indexOf(q) !== -1) ||
                    (p.badge && p.badge.toLowerCase().indexOf(q) !== -1);
            });
        }

        // Category / Floor Filter
        if (currentFilter === "routes") {
            return [];
        } else if (currentFilter === "lab") {
            list = list.filter(function (p) { return p.category === "lab"; });
        } else if (currentFilter === "classroom") {
            list = list.filter(function (p) { return p.category === "classroom"; });
        } else if (currentFilter === "faculty") {
            list = list.filter(function (p) { return p.category === "faculty"; });
        } else if (currentFilter === "amenity") {
            list = list.filter(function (p) { return p.category === "amenity"; });
        } else if (currentFilter === "ground") {
            list = list.filter(function (p) { return p.floor === "ground"; });
        } else if (currentFilter === "first") {
            list = list.filter(function (p) { return p.floor === "first"; });
        } else if (currentFilter === "second") {
            list = list.filter(function (p) { return p.floor === "second"; });
        }

        // Sorting
        if (currentSort === "name-asc") {
            list.sort(function (a, b) { return a.room.localeCompare(b.room); });
        } else if (currentSort === "floor-asc") {
            var floorOrder = { ground: 1, first: 2, second: 3 };
            list.sort(function (a, b) { return (floorOrder[a.floor] || 0) - (floorOrder[b.floor] || 0); });
        } else if (currentSort === "category") {
            list.sort(function (a, b) { return (a.category || "").localeCompare(b.category || ""); });
        } else {
            // Recent
            list.sort(function (a, b) { return (b.dateAdded || 0) - (a.dateAdded || 0); });
        }

        return list;
    }

    function getFilteredRoutes() {
        if (currentFilter !== "all" && currentFilter !== "routes") {
            return [];
        }

        var list = favoriteRoutes.slice();
        if (searchQuery.trim() !== "") {
            var q = searchQuery.toLowerCase().trim();
            list = list.filter(function (r) {
                return r.name.toLowerCase().indexOf(q) !== -1 ||
                    r.start.toLowerCase().indexOf(q) !== -1 ||
                    r.destination.toLowerCase().indexOf(q) !== -1;
            });
        }

        // Sorting
        if (currentSort === "name-asc") {
            list.sort(function (a, b) { return a.name.localeCompare(b.name); });
        } else {
            list.sort(function (a, b) { return (b.dateAdded || 0) - (a.dateAdded || 0); });
        }

        return list;
    }

    /**
     * Render Saved Routes
     */
    function renderRoutes() {
        if (!routesGridContainer) return;
        routesGridContainer.innerHTML = "";

        var routes = getFilteredRoutes();

        if (routes.length === 0 || currentFilter !== "all" && currentFilter !== "routes") {
            favRoutesSection.style.display = currentFilter === "routes" ? "block" : "none";
            if (currentFilter === "routes" && routes.length === 0) {
                routesGridContainer.innerHTML = '<p class="text-muted" style="grid-column: 1/-1; text-align: center; padding: 24px;">No custom routes match your search.</p>';
            }
            return;
        }

        favRoutesSection.style.display = "block";

        routes.forEach(function (route) {
            var card = document.createElement("div");
            card.className = "route-card";

            var startFloorText = formatFloorText(route.startFloor || getFloorFromRoom(route.start));
            var destFloorText = formatFloorText(route.destFloor || getFloorFromRoom(route.destination));

            card.innerHTML =
                '<div>' +
                    '<div class="route-card-header">' +
                        '<span class="route-badge-title">' +
                            '<i class="fa-solid fa-diamond-turn-right"></i> ' +
                            escapeHtml(route.name || "Quick Route") +
                        '</span>' +
                        '<button type="button" class="route-delete-btn" title="Delete route" data-id="' + route.id + '">' +
                            '<i class="fa-regular fa-trash-can"></i>' +
                        '</button>' +
                    '</div>' +

                    '<div class="route-stepper">' +
                        '<div class="route-step">' +
                            '<div class="step-marker marker-start">' +
                                '<i class="fa-solid fa-circle-dot"></i>' +
                            '</div>' +
                            '<div class="step-info">' +
                                '<strong>' + escapeHtml(route.start) + '</strong>' +
                                '<span>' + startFloorText + '</span>' +
                            '</div>' +
                        '</div>' +

                        '<div class="route-step">' +
                            '<div class="step-marker marker-dest">' +
                                '<i class="fa-solid fa-flag-checkered"></i>' +
                            '</div>' +
                            '<div class="step-info">' +
                                '<strong>' + escapeHtml(route.destination) + '</strong>' +
                                '<span>' + destFloorText + '</span>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>' +

                '<div class="route-card-actions">' +
                    '<button type="button" class="btn-launch-route" data-start="' + escapeHtml(route.start) + '" data-dest="' + escapeHtml(route.destination) + '">' +
                        '<i class="fa-solid fa-location-arrow"></i> ' +
                        '<span>Start Navigation</span>' +
                    '</button>' +
                '</div>';

            var deleteBtn = card.querySelector(".route-delete-btn");
            deleteBtn.addEventListener("click", function (e) {
                e.stopPropagation();
                deleteRoute(route.id);
            });

            var launchBtn = card.querySelector(".btn-launch-route");
            launchBtn.addEventListener("click", function () {
                launchNavigation(route.start, route.destination);
            });

            routesGridContainer.appendChild(card);
        });
    }

    /**
     * Render Saved Places
     */
    function renderPlaces() {
        if (!placesGridContainer) return;
        placesGridContainer.innerHTML = "";

        var places = getFilteredPlaces();
        var routes = getFilteredRoutes();

        // Check empty state
        if (places.length === 0 && routes.length === 0) {
            favPlacesSection.style.display = "block";
            favEmptyState.style.display = "block";
            return;
        }

        favEmptyState.style.display = "none";
        favPlacesSection.style.display = (currentFilter === "routes") ? "none" : "block";

        placesGridContainer.className = isListView ? "places-cards-grid list-view" : "places-cards-grid";

        places.forEach(function (place) {
            var card = document.createElement("div");
            card.className = "place-card";

            var floorClass = "badge-" + (place.floor || 'ground');
            var floorName = formatFloorText(place.floor);
            var badgeCode = place.badge || getRoomBadge(place.room);

            var nicknameHtml = place.nickname ? '<span class="place-nickname"><i class="fa-solid fa-tag"></i> ' + escapeHtml(place.nickname) + '</span>' : '';

            card.innerHTML =
                '<div>' +
                    '<div class="place-card-top">' +
                        '<span class="room-badge ' + floorClass + '">' +
                            '<i class="fa-solid fa-door-open" style="margin-right: 6px;"></i> ' +
                            badgeCode +
                        '</span>' +
                        '<div class="place-card-actions-top">' +
                            '<button type="button" class="btn-star-fav" title="Remove from favorites" data-id="' + place.id + '">' +
                                '<i class="fa-solid fa-star"></i>' +
                            '</button>' +
                        '</div>' +
                    '</div>' +

                    '<div class="place-card-body">' +
                        '<h3>' + escapeHtml(place.room) + '</h3>' +
                        nicknameHtml +

                        '<div class="place-details">' +
                            '<div class="detail-row">' +
                                '<i class="fa-solid fa-layer-group"></i>' +
                                '<span>' + floorName + '</span>' +
                            '</div>' +
                            '<div class="detail-row">' +
                                '<i class="fa-solid fa-arrows-split-up-and-left"></i>' +
                                '<span>Corridor Waypoint Access</span>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>' +

                '<div class="place-card-footer">' +
                    '<button type="button" class="btn-navigate-direct" data-dest="' + escapeHtml(place.room) + '">' +
                        '<i class="fa-solid fa-diamond-turn-right"></i> ' +
                        '<span>Navigate Here</span>' +
                    '</button>' +
                    '<button type="button" class="btn-explore-map" title="Explore on Map" data-dest="' + escapeHtml(place.room) + '" data-floor="' + place.floor + '">' +
                        '<i class="fa-regular fa-map"></i>' +
                    '</button>' +
                '</div>';

            var starBtn = card.querySelector(".btn-star-fav");
            starBtn.addEventListener("click", function (e) {
                e.stopPropagation();
                deletePlace(place.id);
            });

            var navBtn = card.querySelector(".btn-navigate-direct");
            navBtn.addEventListener("click", function () {
                launchNavigation("Entrance", place.room);
            });

            var exploreBtn = card.querySelector(".btn-explore-map");
            exploreBtn.addEventListener("click", function () {
                window.location.href = "explore.html#floor-" + place.floor;
            });

            placesGridContainer.appendChild(card);
        });
    }

    /**
     * Render Recent Navigation History
     */
    function renderHistory() {
        if (!historyListContainer) return;
        historyListContainer.innerHTML = "";

        if (recentHistory.length === 0) {
            recentHistorySection.style.display = "none";
            return;
        }

        recentHistorySection.style.display = "block";

        recentHistory.slice(0, 5).forEach(function (item) {
            var row = document.createElement("div");
            row.className = "history-item";

            var timeFormatted = item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Recently";
            var isAlreadyRoute = favoriteRoutes.some(function (r) { return r.start === item.start && r.destination === item.destination; });

            var saveRouteBtnHtml = !isAlreadyRoute ?
                '<button type="button" class="btn-outline-small btn-save-history-fav" title="Save this route" data-start="' + escapeHtml(item.start) + '" data-dest="' + escapeHtml(item.destination) + '">' +
                    '<i class="fa-regular fa-star"></i> ' +
                    '<span>Save Route</span>' +
                '</button>' : '';

            row.innerHTML =
                '<div class="history-left">' +
                    '<div class="history-route-path">' +
                        '<span>' + escapeHtml(item.start) + '</span>' +
                        '<i class="fa-solid fa-arrow-right history-arrow"></i>' +
                        '<span>' + escapeHtml(item.destination) + '</span>' +
                    '</div>' +
                    '<span class="history-meta">• ' + timeFormatted + '</span>' +
                '</div>' +

                '<div class="history-actions">' +
                    saveRouteBtnHtml +
                    '<button type="button" class="btn-primary" style="padding: 8px 18px; font-size: 12.5px;" data-start="' + escapeHtml(item.start) + '" data-dest="' + escapeHtml(item.destination) + '">' +
                        '<i class="fa-solid fa-location-arrow"></i> ' +
                        '<span>Go</span>' +
                    '</button>' +
                '</div>';

            var goBtn = row.querySelector(".btn-primary");
            goBtn.addEventListener("click", function () {
                launchNavigation(item.start, item.destination);
            });

            var saveBtn = row.querySelector(".btn-save-history-fav");
            if (saveBtn) {
                saveBtn.addEventListener("click", function () {
                    addRoute({
                        name: item.start + " ➜ " + item.destination,
                        start: item.start,
                        destination: item.destination
                    });
                    renderAll();
                    showToast("Route Saved", "Added to your favorite routes! ⭐");
                });
            }

            historyListContainer.appendChild(row);
        });
    }

    /**
     * Render All Components
     */
    function renderAll() {
        renderRoutes();
        renderPlaces();
        renderHistory();
        updateStatsAndBadges();
    }

    /**
     * Launch Navigation to Navigation.html
     */
    function launchNavigation(start, destination) {
        recordHistory(start, destination);

        showToast("Starting Navigation 🚀", "Routing " + start + " ➜ " + destination + "...");
        setTimeout(function () {
            var startEncoded = encodeURIComponent(start);
            var destEncoded = encodeURIComponent(destination);
            window.location.href = "navigation.html?start=" + startEncoded + "&destination=" + destEncoded;
        }, 350);
    }

    /**
     * Add to Recent History
     */
    function recordHistory(start, destination) {
        if (!start || !destination || start === destination) return;
        recentHistory = recentHistory.filter(function (h) { return !(h.start === start && h.destination === destination); });
        recentHistory.unshift({
            start: start,
            destination: destination,
            timestamp: Date.now()
        });
        if (recentHistory.length > 15) recentHistory.pop();
        persistData();
    }

    /**
     * Add New Favorite Place
     */
    function addPlace(placeData) {
        var id = "fav_place_" + Date.now();
        var newPlace = {
            id: id,
            room: placeData.room,
            nickname: placeData.nickname || "",
            category: placeData.category || "general",
            floor: placeData.floor || getFloorFromRoom(placeData.room),
            badge: getRoomBadge(placeData.room),
            color: placeData.color || "cyan",
            dateAdded: Date.now()
        };

        var existingIdx = favoritePlaces.findIndex(function (p) { return p.room === newPlace.room; });
        if (existingIdx >= 0) {
            favoritePlaces[existingIdx] = newPlace;
            showToast("Favorite Updated", newPlace.room + " updated successfully! ⭐");
        } else {
            favoritePlaces.unshift(newPlace);
            showToast("Added to Favorites", newPlace.room + " saved to your favorites! ⭐");
        }

        persistData();
        renderAll();
    }

    /**
     * Delete Favorite Place
     */
    function deletePlace(id) {
        var item = favoritePlaces.find(function (p) { return p.id === id; });
        favoritePlaces = favoritePlaces.filter(function (p) { return p.id !== id; });
        persistData();
        renderAll();
        showToast("Removed", item ? item.room + " removed from favorites." : "Place removed.", "fa-trash", false);
    }

    /**
     * Add New Favorite Route
     */
    function addRoute(routeData) {
        var id = "fav_route_" + Date.now();
        var newRoute = {
            id: id,
            name: routeData.name || (routeData.start + " ➜ " + routeData.destination),
            start: routeData.start,
            destination: routeData.destination,
            startFloor: getFloorFromRoom(routeData.start),
            destFloor: getFloorFromRoom(routeData.destination),
            dateAdded: Date.now()
        };

        favoriteRoutes.unshift(newRoute);
        persistData();
        renderAll();
        showToast("Route Saved", "Custom quick route saved successfully! 🛣️");
    }

    /**
     * Delete Favorite Route
     */
    function deleteRoute(id) {
        favoriteRoutes = favoriteRoutes.filter(function (r) { return r.id !== id; });
        persistData();
        renderAll();
        showToast("Route Deleted", "Custom route removed from favorites.", "fa-trash", false);
    }

    /**
     * Populate Modal Selectors
     */
    function populateModalRoomSelectors() {
        if (!placeFloorSelect || !placeRoomSelect) return;

        function updateRoomsForFloor(floor) {
            var rooms = CAMPUS_ROOMS[floor] || [];
            placeRoomSelect.innerHTML = "";
            rooms.forEach(function (room) {
                var opt = document.createElement("option");
                opt.value = room;
                opt.textContent = room + " [" + getRoomBadge(room) + "]";
                placeRoomSelect.appendChild(opt);
            });
        }

        placeFloorSelect.addEventListener("change", function () {
            updateRoomsForFloor(placeFloorSelect.value);
        });
        updateRoomsForFloor(placeFloorSelect.value);

        if (routeStartSelect && routeDestSelect) {
            routeStartSelect.innerHTML = "";
            routeDestSelect.innerHTML = "";

            var allRooms = [].concat(CAMPUS_ROOMS.ground, CAMPUS_ROOMS.first, CAMPUS_ROOMS.second);

            allRooms.forEach(function (room) {
                var opt1 = document.createElement("option");
                opt1.value = room;
                opt1.textContent = room;
                routeStartSelect.appendChild(opt1);

                var opt2 = document.createElement("option");
                opt2.value = room;
                opt2.textContent = room;
                routeDestSelect.appendChild(opt2);
            });

            routeStartSelect.value = "Entrance";
            if (CAMPUS_ROOMS.ground.length > 1) {
                routeDestSelect.value = CAMPUS_ROOMS.ground[1];
            }
        }
    }

    /**
     * Modal Event Listeners
     */
    function initModal() {
        function openModal(type) {
            if (type === undefined) type = "place";
            favModalOverlay.classList.add("active");
            favModalOverlay.setAttribute("aria-hidden", "false");
            if (type === "place") {
                tabPlaceBtn.click();
            } else {
                tabRouteBtn.click();
            }
        }

        function closeModal() {
            favModalOverlay.classList.remove("active");
            favModalOverlay.setAttribute("aria-hidden", "true");
        }

        if (openAddPlaceModalBtn) openAddPlaceModalBtn.addEventListener("click", function () { openModal("place"); });
        if (openAddRouteModalBtn) openAddRouteModalBtn.addEventListener("click", function () { openModal("route"); });
        if (addNewPlaceQuickBtn) addNewPlaceQuickBtn.addEventListener("click", function () { openModal("place"); });
        if (addNewRouteQuickBtn) addNewRouteQuickBtn.addEventListener("click", function () { openModal("route"); });

        if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
        if (modalCancelBtn) modalCancelBtn.addEventListener("click", closeModal);
        if (modalRouteCancelBtn) modalRouteCancelBtn.addEventListener("click", closeModal);

        favModalOverlay.addEventListener("click", function (e) {
            if (e.target === favModalOverlay) closeModal();
        });

        // Tab Switching
        tabPlaceBtn.addEventListener("click", function () {
            tabPlaceBtn.classList.add("active");
            tabRouteBtn.classList.remove("active");
            addPlaceForm.style.display = "block";
            addRouteForm.style.display = "none";
        });

        tabRouteBtn.addEventListener("click", function () {
            tabRouteBtn.classList.add("active");
            tabPlaceBtn.classList.remove("active");
            addPlaceForm.style.display = "none";
            addRouteForm.style.display = "block";
        });

        // Place Form Submit
        addPlaceForm.addEventListener("submit", function (e) {
            e.preventDefault();
            var floor = placeFloorSelect.value;
            var room = placeRoomSelect.value;
            var nickname = document.getElementById("placeNicknameInput").value.trim();
            var category = document.getElementById("placeCategorySelect").value;
            var color = document.getElementById("placeColorSelect").value;

            if (!room) return;

            addPlace({ floor: floor, room: room, nickname: nickname, category: category, color: color });
            closeModal();
            addPlaceForm.reset();
        });

        // Route Form Submit
        addRouteForm.addEventListener("submit", function (e) {
            e.preventDefault();
            var start = routeStartSelect.value;
            var destination = routeDestSelect.value;
            var name = document.getElementById("routeNameInput").value.trim();

            if (!start || !destination) return;
            if (start === destination) {
                alert("Start and destination cannot be the same room!");
                return;
            }

            addRoute({ start: start, destination: destination, name: name });
            closeModal();
            addRouteForm.reset();
        });
    }

    /**
     * Escape HTML Utility
     */
    function escapeHtml(str) {
        if (!str) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    /**
     * Initialize Application
     */
    function init() {
        loadData();
        populateModalRoomSelectors();
        initModal();

        // Search Input Listener
        if (favSearchInput) {
            favSearchInput.addEventListener("input", function () {
                searchQuery = favSearchInput.value;
                if (favSearchClear) {
                    favSearchClear.style.display = searchQuery ? "flex" : "none";
                }
                renderAll();
            });
        }

        if (favSearchClear) {
            favSearchClear.addEventListener("click", function () {
                favSearchInput.value = "";
                searchQuery = "";
                favSearchClear.style.display = "none";
                renderAll();
                favSearchInput.focus();
            });
        }

        // Sort Select Listener
        if (favSortSelect) {
            favSortSelect.addEventListener("change", function () {
                currentSort = favSortSelect.value;
                renderAll();
            });
        }

        // Filter Pills
        filterPills.forEach(function (pill) {
            pill.addEventListener("click", function () {
                filterPills.forEach(function (p) { p.classList.remove("active"); });
                pill.classList.add("active");
                currentFilter = pill.dataset.filter || "all";
                renderAll();
            });
        });

        // Layout Toggle
        if (viewGridBtn && viewListBtn) {
            viewGridBtn.addEventListener("click", function () {
                viewGridBtn.classList.add("active");
                viewListBtn.classList.remove("active");
                isListView = false;
                renderPlaces();
            });

            viewListBtn.addEventListener("click", function () {
                viewListBtn.classList.add("active");
                viewGridBtn.classList.remove("active");
                isListView = true;
                renderPlaces();
            });
        }

        // Reset Filter Empty State Button
        if (emptyStateResetBtn) {
            emptyStateResetBtn.addEventListener("click", function () {
                currentFilter = "all";
                searchQuery = "";
                if (favSearchInput) favSearchInput.value = "";
                if (favSearchClear) favSearchClear.style.display = "none";
                filterPills.forEach(function (p) { p.classList.toggle("active", p.dataset.filter === "all"); });
                renderAll();
            });
        }

        // Clear History
        if (clearHistoryBtn) {
            clearHistoryBtn.addEventListener("click", function () {
                if (confirm("Clear your recent navigation history?")) {
                    recentHistory = [];
                    persistData();
                    renderHistory();
                    showToast("History Cleared", "Navigation history was wiped.");
                }
            });
        }

        // Render Initial UI
        renderAll();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();

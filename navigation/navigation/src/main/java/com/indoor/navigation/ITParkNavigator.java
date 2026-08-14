package com.indoor.navigation;

import java.util.*;

public class ITParkNavigator {

    // Graph storing connections between rooms
    private final Map<String, List<Edge>> graph = new HashMap<>();

    // Represents one connection between two locations
    static class Edge {
        String to;
        int weight;
        String direction;

        Edge(String to, int weight, String direction) {
            this.to = to;
            this.weight = weight;
            this.direction = direction;
        }
    }

    public ITParkNavigator() {
        buildGraph();
    }

    // Adds a connection in both directions
    private void addEdge(String from, String to, int weight, String direction) {

        graph.putIfAbsent(from, new ArrayList<>());
        graph.putIfAbsent(to, new ArrayList<>());

        graph.get(from).add(
                new Edge(to, weight, direction)
        );

        String opposite = getOppositeDirection(direction);

        graph.get(to).add(
                new Edge(from, weight, opposite)
        );
    }

    // Finds the opposite direction
    private String getOppositeDirection(String direction) {

        switch (direction.toLowerCase()) {

            case "north":
                return "South";

            case "south":
                return "North";

            case "east":
                return "West";

            case "west":
                return "East";

            case "north-east":
                return "South-West";

            case "north-west":
                return "South-East";

            case "south-east":
                return "North-West";

            case "south-west":
                return "North-East";

            case "upward":
                return "Downward";

            case "downward":
                return "Upward";

            default:
                return "Unknown";
        }
    }

    // =========================================
    // BUILD GRAPH
    // =========================================

    // =========================================
    // BUILD GRAPH
    // =========================================

    private void buildGraph() {
        //ground floor rooms
        addEdge("Lecture Hall ITP-001", "Innovation Hub ITP-002", 1, "East");
        addEdge("Innovation Hub ITP-002", "Faculty Rooom ITP-017", 1, "South");
        addEdge("Entrance", "Mini Conference Hall ITP-003", 1, "East");
        addEdge("Innovation Hub ITP-002", "Entrance", 1, "East");
        addEdge("Entrance", "Stairs G to F(1)", 1, "Upward");
        addEdge("Stairs G to F(1)", "Library ITP-F03", 1, "North");
        addEdge("Stairs G to F(1)", "CC 07 ITP-F22", 1, "South");
        addEdge("Stairs G to F(1)", "Stairs F to S(1)", 1, "Upward");
        addEdge("Library ITP-F03", "Stairs F to S(1)", 1,"South");
        addEdge("Stairs F to S(1)", "CC 16 ITP-S04", 1,"North");
        addEdge("Mini Conference Hall ITP-003", "Faculty Rooom ITP-019", 1,  "South");
        addEdge("Mini Conference Hall ITP-003", "Lecture Hall ITP-004", 1, "East");
        addEdge("Lecture Hall ITP-004", "Faculty Rooom ITP-005", 1, "East");
        addEdge("Lecture Hall ITP-004", "Lecture Hall ITP-006", 1, "South");
        addEdge("Faculty Rooom ITP-005", "Lecture Hall ITP-006", 1,  "South");
        addEdge("Lecture Hall ITP-006", "Lecture Hall ITP-007",1, "South");
        addEdge("Lecture Hall ITP-007", "Ladies Rest Room ITP-008", 1,  "South");
        addEdge("Lecture Hall ITP-007", "Lecture Hall ITP-009", 1, "South");
        addEdge("Ladies Rest Room-008", "Lecture Hall ITP-009", 1, "West");
        addEdge("Lecture Hall ITP-009", "Lecture Hall ITP-010", 1, "West");
        addEdge("Lecture Hall ITP-010", "Lecture Hall ITP-011", 1, "West");
        addEdge("Lecture Hall ITP-010", "Stairs G to F(2)", 1, "North");
        addEdge("Stairs G to F(2)", "Lab Incharge ITP-F11",1 ,"South");
        addEdge("Lab Incharge ITP-F11", "Stairs F to S(2)",1 ,"North");
        addEdge("Stairs F to S(2)", "Lecture Hall ITP-S13",1 ,"South-West");
        addEdge("Stairs G to F(2)", "Stairs F to S(2)", 1, "Upward");
        addEdge("Lecture Hall ITP-011", "Lecture Hall ITP-012",1 , "West");
        addEdge("Lecture Hall ITP-011", "Faculty Rooom ITP-022", 1 , "North");
        addEdge("Lecture Hall ITP-012", "Faculty Rooom ITP-013", 1, "West");
        addEdge("Faculty Rooom ITP-013", "Gents Rest Room ITP-014",1, "West");
        addEdge("Lecture Hall ITP-012", "Faculty Rooom ITP-015", 1, "North");
        addEdge("Lecture Hall ITP-012", "Stairs G to F(3)",1, "North");
        addEdge("Stairs G to F(3)", "Lab Incharge ITP-F14", 1 , "South");
        addEdge("Lab Incharge ITP-F14", "Stairs F to S(3)", 1 , "North");
        addEdge("Stairs G to F(3)", "Stairs F to S(3)", 1, "Upward");
        addEdge("Stairs F to S(3)", "Lecture Hall ITP-S15", 1, "South");
        addEdge("Faculty Rooom ITP-013", "Faculty Rooom ITP-015",1, "North");
        addEdge("Faculty Rooom ITP-015", "HoD Room(IT) ITP-016",2 , "North");
        addEdge("HoD Room(IT) ITP-016", "Lecture Hall ITP-001",1, "North");

        //first floor rooms
        addEdge("Lab Incharge ITP-F01", "CC 08 ITP-F02", 1, "East");
        addEdge("Lab Incharge ITP-F01", "Library ITP-F03", 1, "East");
        addEdge("Library ITP-F03", "Lecture Hall ITP-F04", 2, "East");
        addEdge("Lecture Hall ITP-F04", "Faculty Room ITP-F05", 1, "East");
        addEdge("Lecture Hall ITP-F04", "Lab Incharge ITP-F07", 2, "South");
        addEdge("Faculty Room ITP-F05", "Lab Incharge ITP-F07", 2, "South");
        addEdge("Lab Incharge ITP-F07", "CC 06 IPT-F06", 1, "North");
        addEdge("Lab Incharge ITP-F07", "CC 05 IPT-F08", 1, "South");
        addEdge("Lab Incharge ITP-F07", "Ladies Rest Room ITP-F09",2 ,"South");
        addEdge("Ladies Rest Room ITP-F09", "Lab Incharge ITP-F11",2 ,"West");
        addEdge("Lab Incharge ITP-F07", "Lab Incharge ITP-F11", 2, "South");
        addEdge("Lab Incharge ITP-F11", "CC 04 IPT-F10", 1, "East");
        addEdge("Lab Incharge ITP-F11", "CC 03 IPT-F12", 1, "West");
        addEdge("Lab Incharge ITP-F11", "Lab Incharge ITP-F14", 2, "West");
        addEdge("Lab Incharge ITP-F14", "CC 02 IPT-F13", 1, "East");
        addEdge("Lab Incharge ITP-F14", "CC 01 IPT-F15", 1, "West");
        addEdge("Lab Incharge ITP-F14", "Gents Rest Room ITP-F16", 2, "West");
        addEdge("Lab Incharge ITP-F14", "Faculty Room ITP-F17", 2, "North");
        addEdge("Gents Rest Room ITP-F16", "Faculty Room ITP-F17", 1, "North");
        addEdge("Faculty Room ITP-F17", "Lunch Hall ITP-F18", 1, "North-West");
        addEdge("Lunch Hall ITP-F18", "HoD Room(CSE) ITP-F19", 1, "East-North");
        addEdge("Faculty Room ITP-F17", "HoD Room(CSE) ITP-F19", 2, "North");
        addEdge("HoD Room(CSE) ITP-F19", "Lab Incharge ITP-F01", 2, "North-West");
        addEdge("HoD Room(CSE) ITP-F19", "Library ITP-F03", 2, "North-East");

        //second floor rooms
        addEdge("Faculty Room ITP-S01", "Lecture Hall ITP-S02", 1, "East");
        addEdge("Lecture Hall ITP-S02", "Lecture Hall ITP-S03", 1, "East");
        addEdge("Lecture Hall ITP-S03", "CC 16 ITP-S04", 1, "East");
        addEdge("CC 16 ITP-S04", "Lecture Hall ITP-S05", 1, "East");
        addEdge("Lecture Hall ITP-S05", "Faculty Room ITP-S06",1, "East");
        addEdge("Faculty Room ITP-S06", "Faculty Room ITP-S07", 1, "East");
        addEdge("Lecture Hall ITP-S05", "Faculty Room ITP-S08", 1 , "South");
        addEdge("Faculty Room ITP-S06", "Faculty Room ITP-S08", 1, "South");
        addEdge("Faculty Room ITP-S08", "Lecture Hall ITP-S09", 1 , "South");
        addEdge("Lecture Hall ITP-S09", "Lecture Hall ITP-S10", 1, "South");
        addEdge("Lecture Hall ITP-S10", "Ladies Rest Room ITP-S11", 1, "South");
        addEdge("Ladies Rest Room ITP-S11", "Lecture Hall ITP-S12", 1, "West");
        addEdge("Lecture Hall ITP-S10", "Lecture Hall ITP-S12", 1, "South");
        addEdge("Lecture Hall ITP-S12", "Lecture Hall ITP-S13", 1, "West");
        addEdge("Lecture Hall ITP-S13", "Lecture Hall ITP-S14", 1, "West");
        addEdge("Lecture Hall ITP-S14", "Lecture Hall ITP-S26", 1, "North");
        addEdge("Lecture Hall ITP-S14", "Lecture Hall ITP-S15", 1, "West");
        addEdge("Lecture Hall ITP-S15", "Faculty Room ITP-S16", 1, "West");
        addEdge("Faculty Room ITP-S16", "Gents Rest Room ITP-S17", 1, "West");
        addEdge("Lecture Hall ITP-S15", "Faculty Room ITP-S18", 1, "North");
        addEdge("Faculty Room ITP-S16", "Faculty Room ITP-S18", 1, "North");
        addEdge("Faculty Room ITP-S18", "Faculty Room ITP-S19", 2, "North");
        addEdge("Faculty Room ITP-S19", "Faculty Room ITP-S01", 1, "North-West");
        addEdge("Faculty Room ITP-S19", "Lecture Hall ITP-S02", 1, "North");
    }

    public String resolveNodeName(String name) {
        if (name == null) return null;
        if (graph.containsKey(name)) return name;
        String clean = name.toLowerCase().replaceAll("rooom", "room").replaceAll("[^a-z0-9]", "");
        for (String key : graph.keySet()) {
            String keyClean = key.toLowerCase().replaceAll("rooom", "room").replaceAll("[^a-z0-9]", "");
            if (keyClean.equals(clean)) return key;
        }
        return null;
    }

    // =========================================
    // DIJKSTRA SHORTEST PATH
    // =========================================

    public List<String> findShortestPath(String start, String end) {

        String realStart = resolveNodeName(start);
        String realEnd = resolveNodeName(end);

        if (realStart == null || realEnd == null) {
            return null;
        }

        start = realStart;
        end = realEnd;

        Map<String, Integer> distance = new HashMap<>();
        Map<String, String> parent = new HashMap<>();
        Set<String> visited = new HashSet<>();

        // Initially, every location has infinite distance
        for (String node : graph.keySet()) {
            distance.put(node, Integer.MAX_VALUE);
        }

        // Distance from start to itself is 0
        distance.put(start, 0);

        PriorityQueue<String> pq =
                new PriorityQueue<>(Comparator.comparingInt(distance::get));

        pq.offer(start);

        while (!pq.isEmpty()) {

            String current = pq.poll();

            if (visited.contains(current)) {
                continue;
            }

            visited.add(current);

            // Destination reached
            if (current.equals(end)) {
                break;
            }

            for (Edge edge : graph.getOrDefault(
                    current, new ArrayList<>())) {

                int newDistance =
                        distance.get(current) + edge.weight;

                if (newDistance < distance.get(edge.to)) {

                    distance.put(edge.to, newDistance);

                    parent.put(edge.to, current);

                    pq.offer(edge.to);
                }
            }
        }

        // No route found
        if (!start.equals(end) && !parent.containsKey(end)) {
            return null;
        }

        // Reconstruct shortest path
        List<String> path = new ArrayList<>();

        for (String at = end;
             at != null;
             at = parent.get(at)) {

            path.add(at);
        }

        Collections.reverse(path);

        return path;
    }

    // =========================================
    // GET CARDINAL DIRECTIONS
    // =========================================

    public List<String> getDirections(List<String> path) {

        List<String> directions = new ArrayList<>();

        if (path == null || path.size() < 2) {
            return directions;
        }

        for (int i = 0; i < path.size() - 1; i++) {

            String from = path.get(i);
            String to = path.get(i + 1);

            for (Edge edge : graph.getOrDefault(
                    from, new ArrayList<>())) {

                if (edge.to.equals(to)) {
                    directions.add(edge.direction);
                    break;
                }
            }
        }

        return directions;
    }

    // ✅ Print only direction between each pair in the path (no weights)
    public static void printDirections(List<String> path, Map<String, List<Edge>> graphRef) {
        if (path == null || path.size() < 2) {
            System.out.println("You are already at your destination.");
            return;
        }

        for (int i = 0; i < path.size() - 1; i++) {
            String from = path.get(i);
            String to = path.get(i + 1);

            for (Edge e : graphRef.getOrDefault(from, Collections.emptyList())) {
                if (e.to.equals(to)) {
                    System.out.println("➡️ Move from " + from + " ➜ " + to +
                            " (" + e.direction + ")");
                    break;
                }
            }
        }
    }
}

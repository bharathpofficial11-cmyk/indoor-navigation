package com.indoor.navigation;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/navigation")
@CrossOrigin(origins = "*")
public class NavigationController {

    private final ITParkNavigator navigator;

    public NavigationController() {
        this.navigator = new ITParkNavigator();
    }

    @GetMapping("/status")
    public java.util.Map<String, Object> getStatus() {
        java.util.Map<String, Object> res = new java.util.HashMap<>();
        res.put("status", "connected");
        res.put("service", "IT Park Indoor Navigation API");
        res.put("port", 8080);
        return res;
    }

    @GetMapping("/route")
    public RouteResponse getRoute(
            @RequestParam String start,
            @RequestParam String destination) {

        List<String> path =
                navigator.findShortestPath(start, destination);

        if (path == null) {
            return new RouteResponse(
                    start,
                    destination,
                    null,
                    null,
                    "No route found"
            );
        }

        List<String> directions =
                navigator.getDirections(path);

        return new RouteResponse(
                start,
                destination,
                path,
                directions,
                "Route found"
        );
    }

    static class RouteResponse {

        public String start;
        public String destination;
        public List<String> path;
        public List<String> directions;
        public String message;

        public RouteResponse(
                String start,
                String destination,
                List<String> path,
                List<String> directions,
                String message) {

            this.start = start;
            this.destination = destination;
            this.path = path;
            this.directions = directions;
            this.message = message;
        }
    }
}
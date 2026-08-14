package com.indoor.navigation;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class NavigationApplicationTests {

	@Test
	void contextLoads() {
	}

	@Test
	void testRouteCalculation() {
		ITParkNavigator navigator = new ITParkNavigator();

		// Test direct route on Ground Floor
		List<String> path1 = navigator.findShortestPath("Entrance", "Mini Conference Hall ITP-003");
		assertNotNull(path1);
		assertEquals(List.of("Entrance", "Mini Conference Hall ITP-003"), path1);
		List<String> directions1 = navigator.getDirections(path1);
		assertEquals(List.of("East"), directions1);

		// Test multi-step route on Ground Floor
		List<String> path2 = navigator.findShortestPath("Entrance", "Lecture Hall ITP-001");
		assertNotNull(path2);
		assertTrue(path2.contains("Innovation Hub ITP-002"));

		// Test cross-floor route (Ground to First)
		List<String> path3 = navigator.findShortestPath("Entrance", "Library ITP-F03");
		assertNotNull(path3);
		assertTrue(path3.contains("Stairs G to F(1)"));
		List<String> directions3 = navigator.getDirections(path3);
		assertTrue(directions3.contains("Upward"));
	}

}

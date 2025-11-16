import { describe, it, expect, vi } from "vitest";
import { GET } from "./route";
import { NextRequest } from "next/server";

// Helper function to create a mock NextRequest
function createMockRequest(searchParams: Record<string, string> = {}) {
  const url = new URL("http://localhost:3000/api/search");
  Object.entries(searchParams).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  return new NextRequest(url);
}

describe("GET /api/search", () => {
  describe("successful requests", () => {
    it("should return search results with default parameters", async () => {
      const request = createMockRequest();
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data).toHaveProperty("results");
      expect(data).toHaveProperty("total");
      expect(data).toHaveProperty("limit");
      expect(data).toHaveProperty("offset");
      expect(Array.isArray(data.results)).toBe(true);
    });

    it("should handle search query parameter", async () => {
      const request = createMockRequest({ q: "react" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.total).toBeGreaterThanOrEqual(0);
    });

    it("should handle category parameter", async () => {
      const request = createMockRequest({ category: "AI" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      data.results.forEach((item: any) => {
        expect(item.category).toBe("AI");
      });
    });

    it("should handle limit parameter", async () => {
      const request = createMockRequest({ limit: "5" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.limit).toBe(5);
      expect(data.results.length).toBeLessThanOrEqual(5);
    });

    it("should handle offset parameter", async () => {
      const request = createMockRequest({ offset: "2" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.offset).toBe(2);
    });

    it("should handle multiple parameters", async () => {
      const request = createMockRequest({
        q: "api",
        category: "Backend",
        limit: "3",
        offset: "0",
      });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.limit).toBe(3);
      expect(data.offset).toBe(0);
    });

    it("should return empty results for non-matching query", async () => {
      const request = createMockRequest({ q: "nonexistentquery12345" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.total).toBe(0);
      expect(data.results).toEqual([]);
    });
  });

  describe("validation errors", () => {
    it("should return 400 for negative limit", async () => {
      const request = createMockRequest({ limit: "-5" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toHaveProperty("error");
      expect(data.error).toContain("limit");
    });

    it("should return 400 for negative offset", async () => {
      const request = createMockRequest({ offset: "-10" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toHaveProperty("error");
      expect(data.error).toContain("offset");
    });

    it("should return 400 for non-numeric limit", async () => {
      const request = createMockRequest({ limit: "abc" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toHaveProperty("error");
    });

    it("should return 400 for non-numeric offset", async () => {
      const request = createMockRequest({ offset: "xyz" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toHaveProperty("error");
    });
  });

  describe("edge cases", () => {
    it("should handle limit of 0", async () => {
      const request = createMockRequest({ limit: "0" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.limit).toBe(0);
      expect(data.results.length).toBe(0);
    });

    it("should handle very large limit", async () => {
      const request = createMockRequest({ limit: "1000" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.limit).toBe(1000);
    });

    it("should handle offset beyond total results", async () => {
      const request = createMockRequest({ offset: "1000" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.offset).toBe(1000);
      expect(data.results.length).toBe(0);
    });

    it("should handle empty query string", async () => {
      const request = createMockRequest({ q: "" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.total).toBeGreaterThan(0); // Should return all items
    });

    it("should handle whitespace-only query", async () => {
      const request = createMockRequest({ q: "   " });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
    });

    it("should handle empty category", async () => {
      const request = createMockRequest({ category: "" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
    });

    it("should handle decimal string limit (should parse)", async () => {
      const request = createMockRequest({ limit: "5.7" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.limit).toBe(5); // Should be floored
    });

    it("should handle decimal string offset (should parse)", async () => {
      const request = createMockRequest({ offset: "3.9" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.offset).toBe(3); // Should be floored
    });
  });

  describe("response structure", () => {
    it("should return correct response structure", async () => {
      const request = createMockRequest({ q: "react", limit: "5" });
      const response = await GET(request);
      const data = await response.json();

      expect(data).toHaveProperty("results");
      expect(data).toHaveProperty("total");
      expect(data).toHaveProperty("limit");
      expect(data).toHaveProperty("offset");

      if (data.results.length > 0) {
        const item = data.results[0];
        expect(item).toHaveProperty("id");
        expect(item).toHaveProperty("title");
        expect(item).toHaveProperty("description");
        expect(item).toHaveProperty("category");
        expect(item).toHaveProperty("tags");
        expect(Array.isArray(item.tags)).toBe(true);
      }
    });

    it("should return total count independent of limit", async () => {
      const request1 = createMockRequest({ limit: "5" });
      const request2 = createMockRequest({ limit: "10" });

      const response1 = await GET(request1);
      const response2 = await GET(request2);

      const data1 = await response1.json();
      const data2 = await response2.json();

      expect(data1.total).toBe(data2.total);
    });

    it("should set correct content type header", async () => {
      const request = createMockRequest();
      const response = await GET(request);

      const contentType = response.headers.get("content-type");
      expect(contentType).toContain("application/json");
    });
  });

  describe("special characters and encoding", () => {
    it("should handle special characters in search query", async () => {
      const request = createMockRequest({ q: "node.js" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
    });

    it("should handle URL-encoded characters", async () => {
      const url = new URL("http://localhost:3000/api/search?q=REST%20API");
      const request = new NextRequest(url);
      const response = await GET(request);

      expect(response.status).toBe(200);
    });
  });

  describe("error handling", () => {
    it("should return 500 when an unexpected error occurs", async () => {
      // Mock console.error to suppress error logs during test
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      // Create a request that will cause searchItems to be called
      // We'll mock the searchItems module to throw an error
      const { searchItems } = await import("@/lib/search/search");
      const searchItemsSpy = vi
        .spyOn(await import("@/lib/search/search"), "searchItems")
        .mockImplementation(() => {
          throw new Error("Database connection failed");
        });

      const request = createMockRequest({ q: "test" });
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toHaveProperty("error");
      expect(data.error).toBe("Internal server error");
      expect(consoleErrorSpy).toHaveBeenCalled();

      // Restore the original implementations
      searchItemsSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });
  });
});

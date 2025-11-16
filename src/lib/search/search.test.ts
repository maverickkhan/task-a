import { describe, it, expect } from "vitest";
import { searchItems, getCategories } from "./search";

describe("searchItems", () => {
  describe("basic search functionality", () => {
    it("should return all items when no search params provided", () => {
      const result = searchItems({});

      expect(result.total).toBe(12); // Based on the dataset
      expect(result.results.length).toBe(10); // Default limit
      expect(result.limit).toBe(10);
      expect(result.offset).toBe(0);
    });

    it("should apply default pagination values", () => {
      const result = searchItems({});

      expect(result.limit).toBe(10);
      expect(result.offset).toBe(0);
    });

    it("should return empty results when search query has no matches", () => {
      const result = searchItems({ q: "nonexistentquery123" });

      expect(result.total).toBe(0);
      expect(result.results.length).toBe(0);
    });
  });

  describe("text search with query parameter", () => {
    it("should find items by title", () => {
      const result = searchItems({ q: "Next.js" });

      expect(result.total).toBeGreaterThan(0);
      expect(result.results[0].title).toContain("Next.js");
    });

    it("should find items by description", () => {
      const result = searchItems({ q: "embeddings" });

      expect(result.total).toBeGreaterThan(0);
      const found = result.results.some((item) =>
        item.description.toLowerCase().includes("embeddings")
      );
      expect(found).toBe(true);
    });

    it("should find items by tags", () => {
      const result = searchItems({ q: "typescript" });

      expect(result.total).toBeGreaterThan(0);
      const found = result.results.some((item) =>
        item.tags.some((tag) => tag.toLowerCase().includes("typescript"))
      );
      expect(found).toBe(true);
    });

    it("should be case insensitive", () => {
      const result1 = searchItems({ q: "react" });
      const result2 = searchItems({ q: "REACT" });
      const result3 = searchItems({ q: "React" });

      expect(result1.total).toBe(result2.total);
      expect(result2.total).toBe(result3.total);
    });

    it("should trim whitespace from query", () => {
      const result1 = searchItems({ q: "react" });
      const result2 = searchItems({ q: "  react  " });

      expect(result1.total).toBe(result2.total);
    });
  });

  describe("relevance scoring", () => {
    it("should prioritize title matches over description matches", () => {
      const result = searchItems({ q: "API" });

      expect(result.total).toBeGreaterThan(0);
      // Items with "API" in the title should appear first
      const firstItem = result.results[0];
      expect(firstItem.title.toLowerCase()).toContain("api");
    });

    it("should rank items with multiple matches higher", () => {
      const result = searchItems({ q: "react" });

      if (result.total > 1) {
        // First result should have "react" in title since it gets highest score
        const firstItem = result.results[0];
        expect(
          firstItem.title.toLowerCase().includes("react") ||
          firstItem.tags.some((tag) => tag.toLowerCase().includes("react"))
        ).toBe(true);
      }
    });
  });

  describe("category filtering", () => {
    it("should filter by category", () => {
      const result = searchItems({ category: "AI" });

      expect(result.total).toBeGreaterThan(0);
      result.results.forEach((item) => {
        expect(item.category).toBe("AI");
      });
    });

    it("should be case insensitive for categories", () => {
      const result1 = searchItems({ category: "AI" });
      const result2 = searchItems({ category: "ai" });

      expect(result1.total).toBe(result2.total);
    });

    it("should combine search query and category filter", () => {
      const result = searchItems({
        q: "search",
        category: "AI",
      });

      result.results.forEach((item) => {
        expect(item.category).toBe("AI");
      });
    });

    it("should return empty results for non-existent category", () => {
      const result = searchItems({ category: "NonExistentCategory" });

      expect(result.total).toBe(0);
      expect(result.results.length).toBe(0);
    });
  });

  describe("pagination", () => {
    it("should respect custom limit", () => {
      const result = searchItems({ limit: 5 });

      expect(result.results.length).toBeLessThanOrEqual(5);
      expect(result.limit).toBe(5);
    });

    it("should respect custom offset", () => {
      const result = searchItems({ limit: 5, offset: 5 });

      expect(result.offset).toBe(5);
      // Results should be different from first page
      const firstPage = searchItems({ limit: 5, offset: 0 });
      if (result.results.length > 0 && firstPage.results.length > 0) {
        expect(result.results[0].id).not.toBe(firstPage.results[0].id);
      }
    });

    it("should handle offset beyond total results", () => {
      const result = searchItems({ offset: 1000 });

      expect(result.results.length).toBe(0);
      expect(result.total).toBe(12); // Total count should still be accurate
    });

    it("should validate negative limit to 0", () => {
      const result = searchItems({ limit: -5 });

      expect(result.limit).toBe(0);
      expect(result.results.length).toBe(0);
    });

    it("should validate negative offset to 0", () => {
      const result = searchItems({ offset: -10 });

      expect(result.offset).toBe(0);
    });

    it("should floor decimal limit values", () => {
      const result = searchItems({ limit: 5.7 });

      expect(result.limit).toBe(5);
    });

    it("should floor decimal offset values", () => {
      const result = searchItems({ offset: 3.9 });

      expect(result.offset).toBe(3);
    });

    it("should return correct total count independent of pagination", () => {
      const result1 = searchItems({ limit: 5 });
      const result2 = searchItems({ limit: 10 });
      const result3 = searchItems({ limit: 20 });

      expect(result1.total).toBe(result2.total);
      expect(result2.total).toBe(result3.total);
    });
  });

  describe("combined search scenarios", () => {
    it("should handle search query, category, and pagination together", () => {
      const result = searchItems({
        q: "api",
        category: "Backend",
        limit: 5,
        offset: 0,
      });

      expect(result.limit).toBe(5);
      expect(result.offset).toBe(0);
      result.results.forEach((item) => {
        expect(item.category).toBe("Backend");
      });
    });

    it("should maintain relevance sorting with pagination", () => {
      const fullResults = searchItems({ q: "development" });
      const paginatedResults = searchItems({
        q: "development",
        limit: 5,
        offset: 0,
      });

      if (fullResults.total >= 5) {
        // First 5 items should match
        for (let i = 0; i < 5; i++) {
          expect(paginatedResults.results[i].id).toBe(fullResults.results[i].id);
        }
      }
    });
  });

  describe("edge cases", () => {
    it("should handle empty string query", () => {
      const result = searchItems({ q: "" });

      expect(result.total).toBe(12); // Should return all items
    });

    it("should handle whitespace-only query", () => {
      const result = searchItems({ q: "   " });

      expect(result.total).toBe(12); // Should return all items
    });

    it("should handle empty category string", () => {
      const result1 = searchItems({ category: "" });
      const result2 = searchItems({});

      expect(result1.total).toBe(result2.total);
    });

    it("should handle limit of 0", () => {
      const result = searchItems({ limit: 0 });

      expect(result.results.length).toBe(0);
      expect(result.total).toBe(12); // Total should still be calculated
    });
  });
});

describe("getCategories", () => {
  it("should return all unique categories", () => {
    const categories = getCategories();

    expect(categories.length).toBeGreaterThan(0);
    expect(Array.isArray(categories)).toBe(true);
  });

  it("should return sorted categories", () => {
    const categories = getCategories();
    const sorted = [...categories].sort();

    expect(categories).toEqual(sorted);
  });

  it("should not contain duplicates", () => {
    const categories = getCategories();
    const uniqueCategories = [...new Set(categories)];

    expect(categories.length).toBe(uniqueCategories.length);
  });

  it("should contain expected categories from dataset", () => {
    const categories = getCategories();

    expect(categories).toContain("Web Development");
    expect(categories).toContain("AI");
    expect(categories).toContain("Backend");
  });
});

import { SearchItem, SearchParams, SearchResult } from "./types";
import datasetJson from "./data.json";

const dataset: SearchItem[] = datasetJson as SearchItem[];

/**
 * Pure search function that filters and paginates items from the dataset
 *
 * @param params - Search parameters including query, category filter, and pagination
 * @returns SearchResult containing filtered results, total count, and pagination info
 */
export function searchItems(params: SearchParams): SearchResult {
  const {
    q = "",
    category,
    limit = 10,
    offset = 0,
  } = params;

  // Validate pagination parameters
  const validLimit = Math.max(0, Math.floor(limit));
  const validOffset = Math.max(0, Math.floor(offset));

  let filteredItems = [...dataset];

  // Apply category filter if provided
  if (category && category.trim() !== "") {
    filteredItems = filteredItems.filter(
      (item) => item.category.toLowerCase() === category.toLowerCase()
    );
  }

  // Apply text search with relevance scoring if query is provided
  if (q && q.trim() !== "") {
    const searchQuery = q.toLowerCase().trim();

    // Create items with scores
    type ScoredItem = { item: SearchItem; score: number };
    const scoredItems: ScoredItem[] = [];

    filteredItems.forEach((item) => {
      let score = 0;

      // Title match gets highest score (3 points)
      if (item.title.toLowerCase().includes(searchQuery)) {
        score += 3;
      }

      // Description match gets medium score (2 points)
      if (item.description.toLowerCase().includes(searchQuery)) {
        score += 2;
      }

      // Tag match gets lowest score (1 point)
      if (item.tags.some((tag) => tag.toLowerCase().includes(searchQuery))) {
        score += 1;
      }

      // Only include items that matched
      if (score > 0) {
        scoredItems.push({ item, score });
      }
    });

    // Sort by score descending (highest score first)
    scoredItems.sort((a, b) => b.score - a.score);

    // Extract the sorted items
    filteredItems = scoredItems.map((scored) => scored.item);
  }

  const total = filteredItems.length;

  // Apply pagination
  const paginatedResults = filteredItems.slice(
    validOffset,
    validOffset + validLimit
  );

  return {
    results: paginatedResults,
    total,
    limit: validLimit,
    offset: validOffset,
  };
}

/**
 * Get all unique categories from the dataset
 * Useful for populating category filter dropdown
 */
export function getCategories(): string[] {
  const categories = new Set<string>();
  dataset.forEach((item) => categories.add(item.category));
  return Array.from(categories).sort();
}

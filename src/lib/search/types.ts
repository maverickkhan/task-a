/**
 * Represents a single searchable item in the dataset
 */
export type SearchItem = {
  id: number;
  title: string;
  description: string;
  category: string;
  tags: string[];
};

/**
 * Parameters for search query
 */
export type SearchParams = {
  q?: string;           // Search query string
  category?: string;    // Filter by category
  limit?: number;       // Number of results per page
  offset?: number;      // Pagination offset
};

/**
 * Search result response structure
 */
export type SearchResult = {
  results: SearchItem[];  // Array of matching items
  total: number;          // Total count before pagination
  limit: number;          // Applied limit
  offset: number;         // Applied offset
};

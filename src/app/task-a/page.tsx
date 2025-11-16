"use client";

import { useState, useEffect } from "react";
import { SearchResult, SearchItem } from "@/lib/search/types";

// Available categories (hardcoded based on dataset)
const CATEGORIES = [
  "All",
  "Web Development",
  "AI",
  "Data Engineering",
  "Backend",
  "Mobile Development",
  "DevOps",
];

const ITEMS_PER_PAGE = 10;

export default function TaskAPage() {
  // State management
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentOffset, setCurrentOffset] = useState(0);
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Perform search
  const handleSearch = async () => {
    setIsLoading(true);
    setError(null);
    setCurrentOffset(0); // Reset to first page on new search

    try {
      // Build query params
      const params = new URLSearchParams();
      if (searchQuery.trim()) {
        params.append("q", searchQuery.trim());
      }
      if (selectedCategory !== "All") {
        params.append("category", selectedCategory);
      }
      params.append("limit", ITEMS_PER_PAGE.toString());
      params.append("offset", "0");

      // Call API
      const response = await fetch(`/api/search?${params.toString()}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Search failed");
      }

      const data: SearchResult = await response.json();
      setSearchResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setSearchResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Load results with current offset (for pagination)
  const loadPage = async (offset: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) {
        params.append("q", searchQuery.trim());
      }
      if (selectedCategory !== "All") {
        params.append("category", selectedCategory);
      }
      params.append("limit", ITEMS_PER_PAGE.toString());
      params.append("offset", offset.toString());

      const response = await fetch(`/api/search?${params.toString()}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Search failed");
      }

      const data: SearchResult = await response.json();
      setSearchResults(data);
      setCurrentOffset(offset);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle pagination
  const handlePrevious = () => {
    const newOffset = Math.max(0, currentOffset - ITEMS_PER_PAGE);
    loadPage(newOffset);
  };

  const handleNext = () => {
    const newOffset = currentOffset + ITEMS_PER_PAGE;
    loadPage(newOffset);
  };

  // Debounced search effect - triggers automatically as user types
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      handleSearch();
    }, 500); // 500ms debounce delay

    return () => clearTimeout(debounceTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, selectedCategory]);

  const hasResults = searchResults && searchResults.results.length > 0;
  const showNoResults =
    !isLoading &&
    searchResults &&
    searchResults.results.length === 0 &&
    (searchQuery.trim() || selectedCategory !== "All");

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <p className="text-sm text-blue-600 font-semibold uppercase tracking-wide">
              Developer Assessment - Abdul Hai
            </p>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Task A: Mini Full-Stack Search
          </h1>
          <p className="text-lg text-gray-600 mb-2">
            A compact search UI connected to a backend route that retrieves and displays results from a local JSON dataset.
          </p>
          <p className="text-sm text-gray-500">
            Features: Real-time debounced search, category filtering, pagination, and type-safe API with TypeScript
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1">
              <label
                htmlFor="search-input"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Search
              </label>
              <input
                id="search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, description, or tags..."
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div className="md:w-64">
              <label
                htmlFor="category-select"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Category
              </label>
              <select
                id="category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Button */}
            <div className="md:self-end">
              <button
                onClick={handleSearch}
                disabled={isLoading}
                className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">
              <span className="font-semibold">Error:</span> {error}
            </p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading results...</p>
          </div>
        )}

        {/* No Results */}
        {showNoResults && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
            <p className="text-yellow-800">
              No results found for &ldquo;{searchQuery}&rdquo;
              {selectedCategory !== "All" && ` in category "${selectedCategory}"`}
            </p>
          </div>
        )}

        {/* Results */}
        {hasResults && (
          <>
            {/* Results Info */}
            <div className="mb-4 text-sm text-gray-600">
              Showing {currentOffset + 1}-
              {Math.min(currentOffset + ITEMS_PER_PAGE, searchResults.total)} of{" "}
              {searchResults.total} results
            </div>

            {/* Results Grid */}
            <div className="grid gap-4 mb-6">
              {searchResults.results.map((item: SearchItem) => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {item.title}
                    </h3>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full whitespace-nowrap ml-4">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-3">{item.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-4">
              <button
                onClick={handlePrevious}
                disabled={currentOffset === 0 || isLoading}
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="text-gray-600">
                Page {Math.floor(currentOffset / ITEMS_PER_PAGE) + 1} of{" "}
                {Math.ceil(searchResults.total / ITEMS_PER_PAGE)}
              </span>
              <button
                onClick={handleNext}
                disabled={
                  currentOffset + ITEMS_PER_PAGE >= searchResults.total ||
                  isLoading
                }
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

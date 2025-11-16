import { NextRequest, NextResponse } from "next/server";
import { searchItems } from "@/lib/search/search";
import { SearchParams } from "@/lib/search/types";

/**
 * GET /api/search
 * Search endpoint that accepts query parameters and returns filtered results
 *
 * Query Parameters:
 * - q: Search query string (optional)
 * - category: Filter by category (optional)
 * - limit: Number of results per page (optional, default: 10)
 * - offset: Pagination offset (optional, default: 0)
 */
export async function GET(request: NextRequest) {
  try {
    // Parse query parameters from URL
    const { searchParams } = new URL(request.url);

    const q = searchParams.get("q") || undefined;
    const category = searchParams.get("category") || undefined;
    const limitParam = searchParams.get("limit");
    const offsetParam = searchParams.get("offset");

    // Parse and validate limit
    let limit: number | undefined = undefined;
    if (limitParam !== null) {
      const parsedLimit = parseInt(limitParam, 10);
      if (isNaN(parsedLimit) || parsedLimit < 0) {
        return NextResponse.json(
          { error: "Invalid query params: limit must be a non-negative integer" },
          { status: 400 }
        );
      }
      limit = parsedLimit;
    }

    // Parse and validate offset
    let offset: number | undefined = undefined;
    if (offsetParam !== null) {
      const parsedOffset = parseInt(offsetParam, 10);
      if (isNaN(parsedOffset) || parsedOffset < 0) {
        return NextResponse.json(
          { error: "Invalid query params: offset must be a non-negative integer" },
          { status: 400 }
        );
      }
      offset = parsedOffset;
    }

    // Build search parameters
    const params: SearchParams = {
      q,
      category,
      limit,
      offset,
    };

    // Execute search
    const result = searchItems(params);

    // Return successful response
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    // Log error server-side
    console.error("Error in /api/search:", error);

    // Return generic error to client
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

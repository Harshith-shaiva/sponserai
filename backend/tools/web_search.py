"""
Web Search MCP Tool — searches for potential sponsors via Tavily API.
Falls back to realistic mock data if TAVILY_API_KEY is not set.
"""
from typing import List
from config import get_settings

settings = get_settings()


def search_sponsors(query: str, num_results: int = 5) -> List[dict]:
    """
    Search for companies that might sponsor events matching the query.

    Returns list of dicts with: title, url, snippet
    """
    if settings.tavily_api_key:
        return _tavily_search(query, num_results)
    return _mock_search(query)


def _tavily_search(query: str, num_results: int) -> List[dict]:
    """Live search using Tavily API."""
    try:
        import httpx
        response = httpx.post(
            "https://api.tavily.com/search",
            json={
                "api_key": settings.tavily_api_key,
                "query": f"companies that sponsor {query} hackathons events",
                "search_depth": "basic",
                "max_results": num_results,
            },
            timeout=10,
        )
        data = response.json()
        return [
            {"title": r.get("title", ""), "url": r.get("url", ""), "snippet": r.get("content", "")}
            for r in data.get("results", [])
        ]
    except Exception as e:
        print(f"[WebSearch] Tavily error: {e}, falling back to mock")
        return _mock_search(query)


def _mock_search(query: str) -> List[dict]:
    """Mock search results for development without API key."""
    return [
        {
            "title": "Google Developer Programs",
            "url": "https://developers.google.com",
            "snippet": "Google sponsors hackathons and developer events globally to support the next generation of innovators.",
        },
        {
            "title": "Microsoft for Startups",
            "url": "https://microsoft.com/startups",
            "snippet": "Microsoft provides funding, Azure credits, and mentorship for tech events and hackathons.",
        },
        {
            "title": "GitHub Education",
            "url": "https://education.github.com",
            "snippet": "GitHub sponsors student hackathons with free tools, GitHub Pro, and event support.",
        },
        {
            "title": "AWS Activate",
            "url": "https://aws.amazon.com/activate",
            "snippet": "Amazon Web Services offers cloud credits and sponsorship for tech competitions and student events.",
        },
        {
            "title": "JetBrains All Products Pack",
            "url": "https://jetbrains.com/community/education",
            "snippet": "JetBrains sponsors hackathons with free IDE licenses and developer tool access for participants.",
        },
    ]

const URL_PATTERN = /https?:\/\/[^\s<>"')\]]+/g;

function cleanUrl(url) {
  return url.replace(/[.,;:!?*]+$/, "");
}

// URLs that Tavily actually returned during this run.
export function retrievedUrls(searchCalls) {
  const urls = new Set();
  for (const call of searchCalls) {
    try {
      const parsed = JSON.parse(call.output);
      for (const result of parsed.results ?? []) {
        if (typeof result.url === "string") urls.add(result.url);
      }
    } catch {
      // Non-JSON output means the search failed; nothing to collect.
    }
  }
  return urls;
}

export function urlsInText(text) {
  return [...new Set((text.match(URL_PATTERN) ?? []).map(cleanUrl))];
}

// Did at least one search come back with real results?
export function searchSucceeded(searchCalls) {
  return retrievedUrls(searchCalls).size > 0;
}

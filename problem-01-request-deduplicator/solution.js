
/**
 * Problem 01: Request Deduplicator
 *
 * Creates a request deduplicator that prevents duplicate in-flight requests.
 * If a request for a key is already in progress, returns the existing Promise
 * instead of triggering a new request.
 *
 * Key behaviors:
 * - Concurrent requests for the same key return the same Promise
 * - After a request completes (success or failure), new requests trigger new fetches
 * - Different keys are handled independently
 * - No caching of results - only deduplication of in-flight requests
 *
 * @param {Function} fetcher - Async function that performs the actual fetch.
 *                             Signature: (key: string) => Promise<any>
 * @returns {Function} - Deduplicated fetch function with signature:
 *                       (key: string) => Promise<any>
 *
 * @example
 * const dedupedFetch = createRequestDeduplicator(async (key) => {
 *   const response = await fetch(`/api/${key}`);
 *   return response.json();
 * });
 *
 * // These return the same Promise if called while first is in-flight
 * const p1 = dedupedFetch('users');
 * const p2 = dedupedFetch('users');
 * console.log(p1 === p2); // true
 */
function createRequestDeduplicator(fetcher) {
  // TODO: Implement the request deduplicator
  //
  // Hints:
  // - What data structure would you use to track in-flight requests?
  // - How do you ensure cleanup happens for both success and failure?
  // - The returned function should return a Promise

  return (key) => {
    // TODO: Return existing promise if one is in-flight for this key,
    // otherwise start a new request and track it
  };
}

module.exports = { createRequestDeduplicator };

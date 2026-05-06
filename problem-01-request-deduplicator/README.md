# Problem 01: Request Deduplicator

## Difficulty: Medium | Time Target: 25-30 minutes

---

## Context

You're building a data fetching layer for a frontend application. Users can trigger multiple requests to the same endpoint rapidly (e.g., clicking a button multiple times, multiple components requesting the same data on mount, or scroll events triggering duplicate fetches).

Making duplicate network requests is wasteful and can cause:
- Unnecessary server load
- Wasted bandwidth
- Race conditions where responses arrive out of order
- Inconsistent UI states

Your task is to implement a **request deduplicator** that ensures only one request is in-flight for a given key at any time. If a request for the same key is already in progress, callers should receive the same Promise instead of triggering a new request.

---

## Problem Statement

Implement a `createRequestDeduplicator` function that:

1. **Deduplicates concurrent requests**: If a request for a key is already in-flight, return the existing Promise
2. **Allows new requests after completion**: Once a request completes (success or failure), subsequent requests for that key should trigger new fetches
3. **Handles both success and failure**: The deduplication should work regardless of whether the request succeeds or fails
4. **Cleans up properly**: In-flight requests should be removed from tracking after they complete

### Function Signature

```javascript
/**
 * Creates a request deduplicator that prevents duplicate in-flight requests.
 *
 * @param {Function} fetcher - Async function that performs the actual fetch.
 *                             Signature: (key: string) => Promise<any>
 * @returns {Function} - Deduplicated fetch function with signature:
 *                       (key: string) => Promise<any>
 */
function createRequestDeduplicator(fetcher) {
  // Your implementation here
}
```

---

## Examples

### Example 1: Basic Deduplication

```javascript
let callCount = 0;
const mockFetcher = async (key) => {
  callCount++;
  await delay(100);
  return `data-for-${key}`;
};

const dedupedFetch = createRequestDeduplicator(mockFetcher);

// These two calls happen simultaneously
const promise1 = dedupedFetch('user-123');
const promise2 = dedupedFetch('user-123');

// Both promises should be the same reference
console.log(promise1 === promise2); // true

const [result1, result2] = await Promise.all([promise1, promise2]);
console.log(result1); // 'data-for-user-123'
console.log(result2); // 'data-for-user-123'
console.log(callCount); // 1 (fetcher only called once!)
```

### Example 2: Different Keys Are Not Deduplicated

```javascript
let callCount = 0;
const mockFetcher = async (key) => {
  callCount++;
  await delay(100);
  return `data-for-${key}`;
};

const dedupedFetch = createRequestDeduplicator(mockFetcher);

// Different keys should trigger separate requests
const promise1 = dedupedFetch('user-123');
const promise2 = dedupedFetch('user-456');

console.log(promise1 === promise2); // false

await Promise.all([promise1, promise2]);
console.log(callCount); // 2 (two different keys = two requests)
```

### Example 3: Requests After Completion Trigger New Fetch

```javascript
let callCount = 0;
const mockFetcher = async (key) => {
  callCount++;
  await delay(100);
  return `data-${callCount}`;
};

const dedupedFetch = createRequestDeduplicator(mockFetcher);

// First request
const result1 = await dedupedFetch('key');
console.log(result1); // 'data-1'
console.log(callCount); // 1

// After completion, a new request should trigger a new fetch
const result2 = await dedupedFetch('key');
console.log(result2); // 'data-2'
console.log(callCount); // 2
```

### Example 4: Error Handling

```javascript
let callCount = 0;
const failingFetcher = async (key) => {
  callCount++;
  await delay(100);
  throw new Error('Network error');
};

const dedupedFetch = createRequestDeduplicator(failingFetcher);

// Both concurrent requests should receive the same error
const promise1 = dedupedFetch('key');
const promise2 = dedupedFetch('key');

console.log(promise1 === promise2); // true
console.log(callCount); // 1

try {
  await promise1;
} catch (e) {
  console.log(e.message); // 'Network error'
}

// After failure, new request should trigger new fetch
callCount = 0;
const promise3 = dedupedFetch('key');
console.log(callCount); // 1 (new fetch triggered)
```

---

## Constraints

- Keys are non-empty strings
- The fetcher function is always async and returns a Promise
- The fetcher may succeed with any value or reject with an Error
- There's no limit on concurrent different keys
- You should not add caching - only deduplicate in-flight requests
- Memory should be cleaned up after requests complete

---

## Success Criteria

1. **Correctness**: Concurrent requests for the same key return the same Promise
2. **Cleanup**: In-flight map is cleaned up after requests complete
3. **Error handling**: Both success and failure cases are handled correctly
4. **No caching**: Completed requests don't return cached results
5. **Independence**: Different keys are processed independently

---

## Notes

- This is a common pattern in production frontend code
- Think about what data structure would be best for tracking in-flight requests
- Consider using `finally()` for cleanup to handle both success and failure
- The returned function should work with any async fetcher

---

## Testing Your Solution

```bash
# Run tests for this problem only
npm run test:1

# Or use the test runner
./run-tests.sh 1
```

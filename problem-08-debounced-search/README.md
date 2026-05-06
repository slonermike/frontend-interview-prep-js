# Problem 08: Debounced Search

## Difficulty: Medium | Time Target: 25-30 minutes

---

## Context

Search-as-you-type features need to avoid firing a network request on every single keystroke. A user typing "javascript" would otherwise fire 10 requests ("j", "ja", "jav", "java", "javas", "javasc", "javascr", "javascri", "javascrip", "javascript") — most of which are wasted work.

**Debouncing** solves this by waiting until the user pauses typing before sending the request. If a new keystroke arrives before the delay expires, the timer resets.

Your task is to implement a **debounced search** function that:
1. Only calls the underlying search function after a quiet period
2. Returns Promises so callers can await results
3. Properly rejects stale promises when superseded by newer searches
4. Supports an explicit `cancel()` method

---

## Problem Statement

Implement `createDebouncedSearch(searchFn, delay)` that returns a `{ search, cancel }` object:

- **`search(query)`** — Debounces calls to `searchFn`. Returns a Promise that:
  - **Resolves** with the search results if this is the search that fires (no newer search arrived within `delay` ms)
  - **Rejects** with an error if a newer `search()` call supersedes this one before it fires
- **`cancel()`** — Cancels any pending search; the pending promise rejects

### Function Signature

```javascript
/**
 * @param {Function} searchFn - Async search function: (query: string) => Promise<any>
 * @param {number} delay - Debounce delay in milliseconds
 * @returns {{ search: Function, cancel: Function }}
 */
function createDebouncedSearch(searchFn, delay)
```

---

## Examples

### Example 1: Basic Debounce

```javascript
const { search } = createDebouncedSearch(api.search, 300);

// User types "n", "ne", "net" rapidly — only "net" fires
const p1 = search('n');    // superseded
const p2 = search('ne');   // superseded
const p3 = search('net');  // fires after 300ms of silence

// p1 and p2 reject; p3 resolves with results
const results = await p3;
```

### Example 2: Sequential Searches (not debounced together)

```javascript
const { search } = createDebouncedSearch(api.search, 300);

const results1 = await search('cat');   // fires, resolves
// wait 500ms...
const results2 = await search('cats');  // fires, resolves (separate debounce)
```

### Example 3: Cancel

```javascript
const { search, cancel } = createDebouncedSearch(api.search, 300);

const promise = search('javascript');
cancel();  // cancels pending search

try {
  await promise;
} catch (err) {
  console.log(err.message);  // 'Cancelled'
}
```

---

## Constraints

- `searchFn` is always async and returns a Promise
- `delay` is a positive integer (milliseconds)
- `search()` always returns a Promise (never throws synchronously)
- If no search is pending, `cancel()` is a no-op (does not throw)
- After `cancel()`, calling `search()` again works normally

---

## Promise Rejection Semantics

When a search is superseded (a newer `search()` is called before `delay` expires):
- The older promise **rejects** with an `Error` (message can be anything, e.g., `'Superseded'`)
- The newer promise resolves normally when its turn comes

This is the expected behavior because callers may need to handle cancellation:

```javascript
search('old').catch((err) => {
  if (err.message === 'Superseded') return; // expected, ignore
  throw err; // unexpected error, re-throw
});
```

---

## Success Criteria

1. **Debouncing**: Only the last `search()` call within the `delay` window fires `searchFn`
2. **Superseded rejection**: Earlier promises reject when a newer search arrives
3. **Resolution**: The final search's promise resolves with `searchFn`'s return value
4. **Error propagation**: Errors from `searchFn` propagate to the caller's promise
5. **Cancel**: `cancel()` rejects the pending promise and stops the timer

---

## Testing Your Solution

```bash
yarn test:8
```

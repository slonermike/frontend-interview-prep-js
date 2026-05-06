# Hints for Problem 01: Request Deduplicator

Try to solve the problem on your own first! Only look at hints if you're stuck.

---

## Hint 1: Choosing the Right Data Structure

<details>
<summary>Click to reveal</summary>

You need to store key-Promise pairs. What data structure gives you O(1) lookup by key?

- `Object`: Works, but keys are always strings (which is fine here)
- `Map`: Also O(1), better for frequent additions/deletions, and keys maintain insertion order

Either works for this problem, but `Map` is generally preferred for dynamic key-value stores.

</details>

---

## Hint 2: Basic Structure

<details>
<summary>Click to reveal</summary>

```javascript
function createRequestDeduplicator(fetcher) {
  // Store in-flight requests
  const inFlight = new Map();

  return function dedupedFetch(key) {
    // Check if request is already in-flight
    // If yes, return existing Promise
    // If no, create new request, store it, and return it
  };
}
```

</details>

---

## Hint 3: Cleanup Strategy

<details>
<summary>Click to reveal</summary>

You need to remove the Promise from the Map after it completes. The tricky part is handling both success AND failure.

Consider using `.finally()`:

```javascript
const promise = fetcher(key)
  .finally(() => {
    // This runs whether the promise resolves or rejects
    inFlight.delete(key);
  });
```

But wait - there's a subtle issue with this approach. What does `.finally()` return?

</details>

---

## Hint 4: The `.finally()` Return Value Issue

<details>
<summary>Click to reveal</summary>

`.finally()` returns a new Promise that resolves/rejects with the ORIGINAL value/error, not a new one. This is actually what we want!

However, you need to store the promise BEFORE the `.finally()` cleanup, or you'll get a different Promise reference:

```javascript
// Correct approach:
const promise = fetcher(key).finally(() => {
  inFlight.delete(key);
});
inFlight.set(key, promise);
return promise;
```

This way, all callers get the same Promise object.

</details>

---

## Hint 5: Edge Case - Empty Key?

<details>
<summary>Click to reveal</summary>

The problem states keys are non-empty strings, so you don't need to validate this. But in production code, you might want to add:

```javascript
if (!key || typeof key !== 'string') {
  return Promise.reject(new Error('Invalid key'));
}
```

For this problem, trust the inputs as specified.

</details>

---

## Hint 6: Complete Pseudocode

<details>
<summary>Click to reveal</summary>

```
function createRequestDeduplicator(fetcher):
    inFlight = new Map()

    return function(key):
        if inFlight.has(key):
            return inFlight.get(key)

        promise = fetcher(key).finally(() => inFlight.delete(key))
        inFlight.set(key, promise)
        return promise
```

The key insight is that by storing the Promise (not the result), all concurrent callers get the exact same Promise object, and they'll all resolve/reject together when that single request completes.

</details>

---

## Common Mistakes

1. **Storing the result instead of the Promise**: You need to return the same Promise object, not a cached result

2. **Forgetting cleanup on error**: Using `.then()` only handles success; use `.finally()` for both

3. **Removing from Map too early**: The delete should happen AFTER the promise settles, not before

4. **Creating the Promise inside the Map.set()**: This can lead to confusing code; create it first, then store it

5. **Not returning from the function**: Remember to return both the existing and new promises!

---

## Testing Your Understanding

Before looking at the full solution, make sure you can answer:

1. Why do we use `Map` instead of just caching results?
2. What would happen if we used `.then()` instead of `.finally()` for cleanup?
3. Why do all callers get the same result when they share a Promise?
4. What happens if the fetcher throws synchronously (not in the Promise)?

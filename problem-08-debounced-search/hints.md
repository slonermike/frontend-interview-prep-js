# Hints for Problem 08: Debounced Search

Try to solve the problem on your own first! Only look at hints if you're stuck.

---

## Hint 1: What State Do You Need?

<details>
<summary>Click to reveal</summary>

To implement debounced search with Promise rejection for superseded calls, you need to track two pieces of state in the closure:

1. **`timerId`** — The ID from `setTimeout`, so you can `clearTimeout` when a new search arrives
2. **`pendingReject`** — The `reject` function from the currently-pending Promise, so you can reject it when it's superseded

These live in the outer function's scope (the closure), not as parameters.

</details>

---

## Hint 2: The Promise Lifecycle

<details>
<summary>Click to reveal</summary>

When `search(query)` is called:

1. **If there's a pending timer**: `clearTimeout(timerId)` — reset the debounce
2. **If there's a pending reject**: call `pendingReject(new Error('Superseded'))` — reject the old promise
3. **Create a new Promise**: store its `reject` in `pendingReject`
4. **Set a new timer**: when it fires, call `searchFn`, then resolve or reject the promise

```
search('a') called:
  timerId = null, no pending timer
  create Promise P1, store P1's reject as pendingReject
  set timer for 50ms

search('ab') called (20ms later):
  clearTimeout(timer from P1)     ← reset the debounce
  pendingReject(Error('Superseded'))  ← P1 rejects!
  create Promise P2, store P2's reject as pendingReject
  set timer for 50ms

50ms of silence:
  timer fires, call searchFn('ab')
  P2 resolves with result
```

</details>

---

## Hint 3: Basic Structure

<details>
<summary>Click to reveal</summary>

```javascript
function createDebouncedSearch(searchFn, delay) {
  let timerId = null;
  let pendingReject = null;

  function search(query) {
    // Cancel previous pending search
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    if (pendingReject !== null) {
      pendingReject(new Error('Superseded'));
      pendingReject = null;
    }

    return new Promise((resolve, reject) => {
      pendingReject = reject;

      timerId = setTimeout(async () => {
        timerId = null;
        pendingReject = null;
        try {
          const result = await searchFn(query);
          resolve(result);
        } catch (err) {
          reject(err);
        }
      }, delay);
    });
  }

  function cancel() {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
    if (pendingReject !== null) {
      pendingReject(new Error('Cancelled'));
      pendingReject = null;
    }
  }

  return { search, cancel };
}
```

</details>

---

## Hint 4: Why Store `pendingReject` Not `pendingResolve`?

<details>
<summary>Click to reveal</summary>

You don't need `pendingResolve` because:

- The timer closure **captures** `resolve` in its scope — when the timer fires, it calls `resolve` directly
- You only need `pendingReject` stored externally so that a **subsequent call to `search()`** can reject the previous promise from *outside* the timer closure

You don't need to call `resolve` from outside — only the timer fires resolution.

</details>

---

## Common Mistakes

1. **Forgetting to null out `pendingReject` when the timer fires**: If the timer fires and you don't clear `pendingReject`, calling `cancel()` afterward could try to reject an already-resolved promise.

2. **Calling `reject` after `resolve`**: Once a Promise is resolved/rejected, further calls to `resolve`/`reject` are silently ignored — but it's cleaner to null out references explicitly.

3. **Not clearing `timerId` when the timer fires**: Set `timerId = null` inside the timer callback so `cancel()` and future `search()` calls know there's nothing to clear.

4. **Using `async function search()`**: Making `search` itself async would wrap the returned Promise in another Promise — keep it returning `new Promise(...)` directly.

5. **Not handling the `searchFn` error case**: If `searchFn` throws/rejects, the outer Promise should reject too. Use `try/catch` around `await searchFn(query)`.

---

## Testing Your Understanding

1. What would happen if you didn't store `pendingReject` and just let old promises hang forever (never resolve or reject)?
2. Is there a scenario where `timerId` could be non-null but `pendingReject` is null? Or vice versa?
3. How does this differ from a simple rate limiter? (Rate limiter allows one call per window; debounce waits for silence)
4. How would you modify this to **not** reject earlier promises (just silently drop them)?

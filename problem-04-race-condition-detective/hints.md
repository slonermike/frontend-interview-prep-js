# Hints for Problem 04: Race Condition Detective

Try to solve the problem on your own first! Only look at hints if you're stuck.

---

## Hint 1: Understanding the Core Problem

<details>
<summary>Click to reveal</summary>

The race condition happens because:

1. Request A starts at time 0
2. Request B starts at time 30ms
3. Request B completes at time 80ms → UI shows B
4. Request A completes at time 200ms → UI shows A (WRONG!)

The problem: When Request A completes, the code doesn't know that it's "stale" - that the user has moved on to Request B.

</details>

---

## Hint 2: The Key Insight

<details>
<summary>Click to reveal</summary>

You need a way to answer this question when a response arrives:

**"Is this response still relevant, or has the user requested something else since?"**

Several approaches:
1. **Request ID**: Give each request a unique ID, store the "current" ID
2. **Request counter**: Increment a counter, remember the count at request time
3. **Promise reference**: Store the current promise, compare when response arrives

</details>

---

## Hint 3: Request Counter Pattern

<details>
<summary>Click to reveal</summary>

```javascript
class UserProfileLoader {
  constructor(fetchUser, onUpdate) {
    this.fetchUser = fetchUser;
    this.onUpdate = onUpdate;
    this.requestId = 0;  // Counter for tracking requests
    this.state = { loading: false, user: null, error: null };
  }

  async loadUser(userId) {
    // Increment counter and remember THIS request's ID
    this.requestId++;
    const thisRequestId = this.requestId;

    this.state = { loading: true, user: null, error: null };
    this.onUpdate({ ...this.state });

    try {
      const user = await this.fetchUser(userId);

      // Only update if this is still the current request
      if (thisRequestId === this.requestId) {
        this.state = { loading: false, user, error: null };
        this.onUpdate({ ...this.state });
      }
      // else: ignore this response, it's stale
    } catch (error) {
      if (thisRequestId === this.requestId) {
        this.state = { loading: false, user: null, error: error.message };
        this.onUpdate({ ...this.state });
      }
    }
  }
}
```

The key is the `if (thisRequestId === this.requestId)` check!

</details>

---

## Hint 4: Why Request Counter Works

<details>
<summary>Click to reveal</summary>

Let's trace through:

```
Time 0ms:   loadUser('alice')
            - requestId becomes 1
            - thisRequestId = 1 (captured in closure)
            - Starts fetching alice...

Time 30ms:  loadUser('bob')
            - requestId becomes 2
            - thisRequestId = 2 (new closure)
            - Starts fetching bob...

Time 80ms:  Bob's fetch completes
            - Checks: thisRequestId (2) === this.requestId (2)? YES
            - Updates UI with Bob ✓

Time 200ms: Alice's fetch completes
            - Checks: thisRequestId (1) === this.requestId (2)? NO!
            - Ignores the response ✓
```

</details>

---

## Hint 5: Alternative - Promise Reference Pattern

<details>
<summary>Click to reveal</summary>

Instead of a counter, you can store the current promise:

```javascript
class UserProfileLoader {
  constructor(fetchUser, onUpdate) {
    this.fetchUser = fetchUser;
    this.onUpdate = onUpdate;
    this.currentPromise = null;
    this.state = { loading: false, user: null, error: null };
  }

  async loadUser(userId) {
    const promise = this.fetchUser(userId);
    this.currentPromise = promise;

    this.state = { loading: true, user: null, error: null };
    this.onUpdate({ ...this.state });

    try {
      const user = await promise;

      // Only update if this promise is still current
      if (promise === this.currentPromise) {
        this.state = { loading: false, user, error: null };
        this.onUpdate({ ...this.state });
      }
    } catch (error) {
      if (promise === this.currentPromise) {
        this.state = { loading: false, user: null, error: error.message };
        this.onUpdate({ ...this.state });
      }
    }
  }
}
```

This works because each call to `this.fetchUser()` returns a new Promise object.

</details>

---

## Hint 6: Edge Cases to Consider

<details>
<summary>Click to reveal</summary>

1. **Same user requested twice**: Should still work correctly
2. **Error on old request, success on new**: Shouldn't show error
3. **Rapid-fire requests**: Only latest should take effect
4. **State consistency**: Loading should be true until current request completes

What about when the new request starts?
- Should we set `loading: true` even if there's an in-flight request?
- Should we clear the current user while loading?

</details>

---

## Hint 7: SearchAutocomplete Considerations

<details>
<summary>Click to reveal</summary>

Same pattern applies, but with a few differences:

```javascript
class SearchAutocomplete {
  constructor(searchFn, onResults) {
    this.searchFn = searchFn;
    this.onResults = onResults;
    this.requestId = 0;
  }

  async search(query) {
    this.requestId++;
    const thisRequestId = this.requestId;

    // Handle empty query case
    if (!query) {
      this.onResults([]);
      return;
    }

    try {
      const results = await this.searchFn(query);

      if (thisRequestId === this.requestId) {
        this.onResults(results);
      }
    } catch (error) {
      if (thisRequestId === this.requestId) {
        this.onResults([]);
      }
    }
  }
}
```

Note: Empty query is handled synchronously and also increments the counter!

</details>

---

## Hint 8: Advanced - AbortController

<details>
<summary>Click to reveal</summary>

If the fetch function supports cancellation, you can actually abort old requests:

```javascript
class UserProfileLoader {
  constructor(fetchUser, onUpdate) {
    this.fetchUser = fetchUser;
    this.onUpdate = onUpdate;
    this.abortController = null;
    this.state = { loading: false, user: null, error: null };
  }

  async loadUser(userId) {
    // Cancel previous request if any
    if (this.abortController) {
      this.abortController.abort();
    }

    // Create new abort controller for this request
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    try {
      const user = await this.fetchUser(userId, { signal });
      // ... handle success
    } catch (error) {
      if (error.name === 'AbortError') {
        // Request was cancelled, ignore
        return;
      }
      // ... handle other errors
    }
  }
}
```

This is better for performance (cancelled requests stop early), but requires the fetch function to support signals. Our problem doesn't require this approach.

</details>

---

## Common Mistakes

1. **Checking userId instead of requestId**: Don't do `if (userId === this.currentUserId)` because the same user could be requested twice

2. **Not incrementing before async**: The increment must happen BEFORE any await, not after

3. **Using closure wrong**: `this.requestId` changes, but `thisRequestId` is captured

4. **Forgetting to update on error**: Errors need the same check as success

5. **Not handling empty query in search**: Could lead to stale results

---

## Testing Your Understanding

Before looking at the full solution, make sure you can:

1. Explain why simply storing `currentUserId` doesn't fix the race condition
2. Draw a timeline showing how the request counter prevents the bug
3. Explain what `thisRequestId` captures and why it's important
4. Describe when you might want AbortController vs. just ignoring stale responses

---

## Real-World Applications

Race conditions like this occur in:

- **React component state**: Component unmounts before fetch completes
- **Search/autocomplete**: User types faster than responses arrive
- **Navigation**: User clicks multiple links quickly
- **Optimistic updates**: Server confirms in wrong order
- **WebSocket reconnects**: Old connection events after new connection

Understanding this pattern is essential for senior frontend work!

# Problem 04: Race Condition Detective

## Difficulty: Medium-Hard | Time Target: 30-35 minutes

## Type: Code Interpretation & Debugging

---

## Context

You're investigating a bug in a user profile loader. Users report that sometimes they see the wrong user's data displayed. For example, they click on "User A" then quickly click on "User B", but the UI shows User A's data.

This is a classic **race condition** bug in async code. Your task is to:
1. **Identify all race conditions** in the provided code
2. **Explain why** each race condition occurs
3. **Fix the code** to handle async operations correctly

---

## The Buggy Code

Review the code in `buggy-code.js`. The `UserProfileLoader` class is supposed to:

1. Load user profile data via an async `fetchUser` function
2. Display the most recently requested user's data
3. Handle loading and error states correctly

**Reported Bugs**:
- Wrong user data displayed after rapid navigation
- Loading indicator sometimes stays visible after data loads
- Error messages persist when they shouldn't
- Sometimes the UI shows stale data from a previous request

---

## Your Tasks

### Task 1: Identify All Race Conditions (Answer in solution.js)

Look at `buggy-code.js` and identify:
- How many race conditions are present?
- Which specific scenarios trigger each race condition?
- What is the root cause of each?

### Task 2: Explain the Race Conditions (Answer in solution.js)

For each race condition, explain:
- The sequence of events that causes the bug
- Why the async nature of JavaScript makes this problematic
- A timeline showing how requests can resolve out of order

### Task 3: Fix the Code (Implement in solution.js)

Implement a corrected version of `UserProfileLoader` that:
- Always displays data from the MOST RECENTLY REQUESTED user
- Properly ignores responses from outdated requests
- Correctly manages loading and error states
- Handles edge cases like rapid clicking and slow responses

---

## The Race Condition Problem

Consider this scenario:

```
Time 0ms:   User clicks on "Alice"
            → Request A starts (takes 200ms)
Time 50ms:  User clicks on "Bob"
            → Request B starts (takes 100ms)
Time 150ms: Request B completes → Shows Bob's data ✓
Time 200ms: Request A completes → Shows Alice's data ✗ (WRONG!)
```

The user's last action was clicking Bob, but they see Alice's data because Alice's request took longer.

---

## Expected Behavior

```javascript
const loader = new UserProfileLoader(fetchUser, onUpdate);

// Rapid navigation
loader.loadUser('alice');  // Request A starts (slow)
loader.loadUser('bob');    // Request B starts (fast)

// Even if Alice's response comes back later, Bob should be shown
// because Bob was the most recent request

// The onUpdate callback should receive:
// 1. { loading: true, user: null, error: null }  (for Alice)
// 2. { loading: true, user: null, error: null }  (for Bob, replaces Alice)
// 3. { loading: false, user: bobData, error: null }  (Bob's data)
// Request A's response should be IGNORED
```

---

## Hints About the Bugs

The code has multiple issues related to:
- Not tracking which request is "current"
- Not canceling or ignoring stale requests
- Incorrect state management when requests complete
- No way to correlate responses with requests

---

## Constraints

- Cannot modify the `fetchUser` function signature
- The solution should work with any async fetch function
- Must handle: success, error, and loading states
- Must handle rapid successive requests (user clicking quickly)
- Should be memory-efficient (no unbounded storage)

---

## Success Criteria

1. **Race conditions eliminated**: The most recent request always wins
2. **State consistency**: Loading/error states are always correct
3. **No stale data**: Old responses never overwrite newer ones
4. **Clean implementation**: Solution is clear and maintainable

---

## Common Patterns to Consider

Several patterns can solve race conditions:
- **Request ID tracking**: Assign an ID to each request, ignore responses with old IDs
- **AbortController**: Cancel previous requests (but our fetchUser doesn't support this)
- **Request counter**: Increment on each request, compare when response arrives
- **Latest promise tracking**: Store reference to current promise

---

## Files for This Problem

- `buggy-code.js` - The code with race conditions (read-only, for analysis)
- `solution.js` - Your analysis and fixed implementation
- `solution.test.js` - Tests for the fixed version
- `hints.md` - Hints if you get stuck

---

## Testing Your Solution

```bash
# Run tests for this problem only
npm run test:4

# Or use the test runner
./run-tests.sh 4
```

---

## Common Interview Follow-ups

Be prepared to discuss:
1. How would you add request cancellation with AbortController?
2. What if you needed to cache results and avoid duplicate requests?
3. How do race conditions manifest in React component lifecycles?
4. What testing strategies help catch race conditions?

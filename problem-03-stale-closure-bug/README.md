# Problem 03: Stale Closure Bug

## Difficulty: Medium | Time Target: 25-30 minutes

## Type: Code Interpretation & Debugging

---

## Context

You're reviewing code from a colleague. They've implemented a notification system that batches events and processes them at intervals. Users are reporting that notifications sometimes show incorrect or outdated information.

Your task is to:
1. **Identify the bug** in the provided code
2. **Explain why** the bug occurs (what JavaScript concept is being misunderstood?)
3. **Fix the code** so it works correctly

---

## The Buggy Code

Review the code in `buggy-code.js`. The `NotificationBatcher` class is supposed to:

1. Collect notifications via `add(notification)`
2. Process all pending notifications every `interval` milliseconds
3. Call the `onBatch` callback with all notifications collected since the last batch
4. Clear the pending notifications after processing

**Reported Bug**: The `onBatch` callback sometimes receives empty arrays or the same notifications multiple times.

---

## Your Tasks

### Task 1: Identify the Bug (Answer in solution.js)

Look at `buggy-code.js` and identify:
- Which line(s) contain the bug?
- What specific JavaScript behavior causes this issue?

### Task 2: Explain the Bug (Answer in solution.js)

Write a clear explanation of:
- Why the bug happens
- What "stale closure" means in this context
- A simple example demonstrating the problem

### Task 3: Fix the Bug (Implement in solution.js)

Implement a corrected version of `NotificationBatcher` that:
- Correctly batches notifications
- Processes them at the specified interval
- Clears pending notifications after each batch
- Properly handles the closure/reference issue

---

## Expected Behavior

```javascript
const batches = [];
const batcher = new NotificationBatcher(100, (notifications) => {
  batches.push([...notifications]); // Copy the array
});

batcher.add({ id: 1, message: 'First' });
batcher.add({ id: 2, message: 'Second' });

// Wait for first batch (100ms)
// batches should be: [[{ id: 1, ... }, { id: 2, ... }]]

batcher.add({ id: 3, message: 'Third' });

// Wait for second batch
// batches should be: [
//   [{ id: 1, ... }, { id: 2, ... }],
//   [{ id: 3, ... }]
// ]

batcher.stop();
```

---

## Hints About the Bug

The bug is related to one of these JavaScript concepts:
- How closures capture variables
- Reference vs. value
- When variables are evaluated in callbacks/closures

Don't scroll down in this README until you've tried to find it yourself!

---

## Constraints

- The fix should maintain O(1) for `add()` operations
- The `stop()` method should properly clean up the interval
- The solution should work with any batch interval
- Don't change the public API (constructor, add, stop)

---

## Success Criteria

1. **Bug identified**: Correctly pinpoint the problematic code
2. **Explanation clear**: Demonstrate understanding of closures and timing
3. **Fix works**: All test cases pass
4. **Clean solution**: No unnecessary complexity

---

## Files for This Problem

- `buggy-code.js` - The code with the bug (read-only, for analysis)
- `solution.js` - Your analysis and fixed implementation
- `solution.test.js` - Tests for the fixed version
- `hints.md` - Hints if you get stuck

---

## Testing Your Solution

```bash
# Run tests for this problem only
npm run test:3

# Or use the test runner
./run-tests.sh 3
```

---

## Common Interview Follow-ups

Be prepared to discuss:
1. How would you explain closures to a junior developer?
2. What other scenarios can cause stale closure bugs?
3. How do React hooks (useEffect, useCallback) relate to this issue?
4. What patterns help prevent closure bugs?

# Problem 05: Event Aggregator

## Difficulty: Medium | Time Target: 25-30 minutes

---

## Context

You're building a real-time analytics dashboard for a streaming platform. The system needs to track user events (clicks, plays, pauses, errors) and answer questions like:

- "How many times has the user clicked Play in the last 30 seconds?"
- "How many errors occurred in the last 5 minutes?"
- "What events happened in the last 10 seconds?"

This requires a **sliding window event aggregator** — a data structure that stores timestamped events and can efficiently query events within a time window.

---

## Problem Statement

Implement an `EventAggregator` class with the following methods:

1. **`record(eventType)`** - Record an event of the given type, timestamped to now
2. **`getEvents(eventType, windowMs)`** - Return all events of that type within the last `windowMs` milliseconds
3. **`getCount(eventType, windowMs)`** - Return the count of events within the window
4. **`cleanup(maxAgeMs)`** - Remove events older than `maxAgeMs` to prevent memory growth
5. **`getEventTypes()`** - Return all unique event types that have been recorded

### Class Signature

```javascript
class EventAggregator {
  record(eventType)
  getEvents(eventType, windowMs)
  getCount(eventType, windowMs)
  cleanup(maxAgeMs)
  getEventTypes()
}
```

---

## Examples

### Example 1: Basic Recording and Querying

```javascript
const aggregator = new EventAggregator();

aggregator.record('click');
aggregator.record('click');
aggregator.record('play');

console.log(aggregator.getCount('click', 5000));  // 2
console.log(aggregator.getCount('play', 5000));   // 1
console.log(aggregator.getCount('pause', 5000));  // 0 (never recorded)
```

### Example 2: Sliding Window

```javascript
const aggregator = new EventAggregator();

// At t=0
aggregator.record('error');

// 300ms pass...

// At t=300ms
aggregator.record('error');

// Query: errors in the last 200ms? → only the t=300ms event qualifies
aggregator.getCount('error', 200);  // 1

// Query: errors in the last 400ms? → both events qualify
aggregator.getCount('error', 400);  // 2
```

### Example 3: Cleanup

```javascript
const aggregator = new EventAggregator();

aggregator.record('click');  // at t=0

// 1000ms pass...

aggregator.cleanup(500);  // Remove events older than 500ms

aggregator.getCount('click', 5000);  // 0 (was cleaned up)
aggregator.getCount('click', 500);   // 0 (still cleaned up)
```

### Example 4: Multiple Event Types

```javascript
const aggregator = new EventAggregator();

aggregator.record('play');
aggregator.record('click');
aggregator.record('play');

aggregator.getEventTypes();  // ['play', 'click'] (or any order)
aggregator.getCount('play', 1000);   // 2
aggregator.getCount('click', 1000);  // 1
```

---

## Constraints

- Event types are non-empty strings
- `windowMs` and `maxAgeMs` are positive integers
- Multiple events of the same type can occur at the same millisecond
- Different event types are tracked independently
- There is no limit on the number of unique event types
- Memory should be bounded — `cleanup()` prevents unbounded growth

---

## Success Criteria

1. **Correctness**: Sliding window queries return only events within the window
2. **Independence**: Different event types do not affect each other
3. **Cleanup**: `cleanup()` removes events older than `maxAgeMs`; recent events are untouched
4. **Edge cases**: Unknown event types return `0`/`[]`; events at the window boundary are handled correctly

---

## Notes

- Think about what data structure lets you store events **grouped by type**
- Each stored event needs a **timestamp** so you can compare against `Date.now()`
- `getCount` can delegate to `getEvents` — don't repeat logic
- `cleanup` should also remove the key entirely when all events for a type are deleted

---

## Testing Your Solution

```bash
yarn test:5
```

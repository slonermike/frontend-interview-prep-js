# Hints for Problem 05: Event Aggregator

Try to solve the problem on your own first! Only look at hints if you're stuck.

---

## Hint 1: Choosing Your Data Structure

<details>
<summary>Click to reveal</summary>

You need to store events grouped by type. Consider:

- **Object `{}`**: Works, keys are strings, but no built-in iteration helpers
- **`Map`**: Better choice — designed for dynamic key-value stores, easy to iterate with `map.keys()` and `map.entries()`

Each value should be an **array of event objects**, where each event has a `timestamp`:

```javascript
// Conceptually:
{
  'click': [{ timestamp: 1620000000000 }, { timestamp: 1620000000050 }],
  'play':  [{ timestamp: 1620000000100 }],
}
```

</details>

---

## Hint 2: The Sliding Window Calculation

<details>
<summary>Click to reveal</summary>

To determine if an event is "within the last `windowMs` milliseconds":

```javascript
const cutoff = Date.now() - windowMs;
// Event is in window if: event.timestamp >= cutoff
```

So `getEvents` filters the array for events where `timestamp >= cutoff`.

</details>

---

## Hint 3: Basic Structure

<details>
<summary>Click to reveal</summary>

```javascript
class EventAggregator {
  constructor() {
    this.events = new Map();  // Map<string, Array<{timestamp: number}>>
  }

  record(eventType) {
    if (!this.events.has(eventType)) {
      this.events.set(eventType, []);
    }
    this.events.get(eventType).push({ timestamp: Date.now() });
  }

  getEvents(eventType, windowMs) {
    const cutoff = Date.now() - windowMs;
    const events = this.events.get(eventType) || [];
    return events.filter(e => e.timestamp >= cutoff);
  }
}
```

</details>

---

## Hint 4: Avoiding Repeated Logic

<details>
<summary>Click to reveal</summary>

Don't repeat the filtering logic in `getCount`. Delegate:

```javascript
getCount(eventType, windowMs) {
  return this.getEvents(eventType, windowMs).length;
}
```

</details>

---

## Hint 5: Implementing Cleanup

<details>
<summary>Click to reveal</summary>

Cleanup needs to iterate over all event types and remove old events from each:

```javascript
cleanup(maxAgeMs) {
  const cutoff = Date.now() - maxAgeMs;

  for (const [type, events] of this.events) {
    const filtered = events.filter(e => e.timestamp >= cutoff);
    if (filtered.length === 0) {
      this.events.delete(type);  // Remove the key entirely
    } else {
      this.events.set(type, filtered);
    }
  }
}
```

Note: Deleting a key while iterating over a Map is safe in JavaScript — `Map.prototype.delete` during `for...of` is fine because we're iterating over a snapshot.

</details>

---

## Hint 6: getEventTypes

<details>
<summary>Click to reveal</summary>

```javascript
getEventTypes() {
  return [...this.events.keys()];
}
```

`Map.prototype.keys()` returns an iterator; spread it into an array.

</details>

---

## Common Mistakes

1. **Using `Date.now()` at construction time instead of at `record()` time**: Timestamps must be captured when the event is recorded, not when the aggregator is created.

2. **Off-by-one in window calculation**: `cutoff = Date.now() - windowMs`. An event at exactly `cutoff` is still "in" the window (`>=`).

3. **Not handling unknown event types in `getEvents`**: If no events have been recorded for a type, return `[]`.

4. **Modifying array while iterating**: In `cleanup`, don't use `splice` in a `forEach`; use `filter` to create a new array instead.

5. **Forgetting to delete empty keys in cleanup**: If all events for a type are cleaned up, remove the key from the Map too.

---

## Testing Your Understanding

Before checking the solution, ask yourself:

1. Why does `getCount` delegating to `getEvents` follow good coding principles?
2. What would happen if you stored the result of `getEvents` and reused it 100ms later?
3. Why should `cleanup` delete the Map key when an event type has zero remaining events?
4. Could you sort events during cleanup to make future queries faster? Is it worth it?

# Problem 07: Memory Leak Hunt

## Difficulty: Medium | Time Target: 25-30 minutes

---

## Context

Memory leaks are among the most insidious bugs in long-running frontend applications. They cause pages to gradually slow down, consume ever-increasing RAM, and eventually crash. Common causes include:

- **Event listeners** added but never removed
- **Timers** (setInterval/setTimeout) that keep running after they're no longer needed
- **Unbounded caches** or data structures that grow without limit

Your job is to analyze three buggy classes in `buggy-code.js`, identify the memory leaks, and write fixed versions in `solution.js`.

---

## Problem Statement

Read `buggy-code.js`. It contains three classes with memory leaks:

1. **`ComponentManager`** — Attaches event listeners but has a `destroy()` method that doesn't clean up
2. **`PollingService`** — Runs a recurring interval but has a `stop()` method that doesn't actually stop it
3. **`BoundedCache`** — Stores data in a plain object that grows without any size limit

For each class, you need to:
1. Identify the specific memory leak
2. Write a **fixed version** in `solution.js`

---

## Class Descriptions

### ComponentManager

```javascript
// Usage:
const manager = new ComponentManager(emitter);
// ... component is active, events fire handler ...
manager.destroy();  // should clean up ALL listeners
```

**The bug**: Event listeners added in the constructor are never removed. Calling `destroy()` should remove them, but it doesn't. Every `ComponentManager` instance that is "destroyed" still holds a reference via the emitter, preventing garbage collection.

### PollingService

```javascript
// Usage:
const service = new PollingService(checkFn, 1000);
// ... checkFn fires every 1000ms ...
service.stop();  // should stop the interval
```

**The bug**: The interval ID is not stored, so `stop()` cannot clear it. The interval runs forever even after `stop()` is called.

### BoundedCache

```javascript
// Usage:
const cache = new BoundedCache(100);  // max 100 entries
cache.set('key', value);
cache.get('key');  // returns value
```

**The bug**: The cache has no enforcement of its size limit — it grows without bound. When the cache is "full", the oldest entry should be evicted to make room.

---

## What Your Fixed Implementations Should Do

### Fixed ComponentManager
- Constructor: attach listeners (same as before)
- `destroy()`: **remove all attached listeners**

### Fixed PollingService
- Constructor: start interval and **store the interval ID**
- `stop()`: **clear the stored interval ID**

### Fixed BoundedCache
- Constructor: accept `maxSize` parameter (default `100`)
- `set(key, value)`: store the value; if at capacity and the key is new, **evict the oldest entry**
- `get(key)`: return the stored value (or `undefined`)
- `size` getter: return current number of entries

---

## Constraints

- `ComponentManager` must use the exact same event names (`'data'` and `'error'`) as the buggy version
- `PollingService` must call `checkFn` at the specified `interval` milliseconds
- `BoundedCache` must never exceed `maxSize` entries
- `BoundedCache` eviction policy: evict the **oldest-inserted** entry (FIFO)
- All three classes must preserve the same public API as the buggy versions

---

## Success Criteria

1. After `destroy()`, the ComponentManager's listeners no longer fire
2. After `stop()`, the PollingService's callback no longer fires
3. BoundedCache never exceeds `maxSize` entries
4. All existing functionality still works correctly

---

## Testing Your Solution

```bash
yarn test:7
```

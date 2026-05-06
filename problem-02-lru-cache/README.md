# Problem 02: LRU Cache

## Difficulty: Medium | Time Target: 30-35 minutes

---

## Context

You're implementing a caching layer for a frontend application. The app needs to cache API responses, computed values, or expensive operations to improve performance. However, memory is limited (especially on TV devices), so you can't cache everything indefinitely.

An **LRU (Least Recently Used) Cache** is a common solution: it keeps track of which items were accessed recently and evicts the least recently used items when the cache reaches capacity.

---

## Problem Statement

Implement an `LRUCache` class that:

1. **Has a fixed capacity**: The cache can hold at most `capacity` items
2. **Supports `get(key)`**: Returns the value if present, or `undefined` if not. Getting a key marks it as recently used.
3. **Supports `put(key, value)`**: Inserts or updates the key-value pair. If the cache exceeds capacity, evicts the least recently used item.
4. **O(1) operations**: Both `get` and `put` should run in O(1) average time complexity

### Class Interface

```javascript
class LRUCache {
  /**
   * Creates an LRU cache with the given capacity.
   * @param {number} capacity - Maximum number of items to store (capacity >= 1)
   */
  constructor(capacity) {}

  /**
   * Gets the value for the given key.
   * @param {string} key - The key to look up
   * @returns {*} The value if found, or undefined if not in cache
   */
  get(key) {}

  /**
   * Puts a key-value pair into the cache.
   * If the cache is at capacity, evicts the least recently used item.
   * @param {string} key - The key to store
   * @param {*} value - The value to store
   */
  put(key, value) {}

  /**
   * Returns the current number of items in the cache.
   * @returns {number}
   */
  size() {}

  /**
   * Clears all items from the cache.
   */
  clear() {}
}
```

---

## Examples

### Example 1: Basic Operations

```javascript
const cache = new LRUCache(3);

cache.put('a', 1);
cache.put('b', 2);
cache.put('c', 3);
console.log(cache.size()); // 3

console.log(cache.get('a')); // 1
console.log(cache.get('b')); // 2
console.log(cache.get('d')); // undefined (not in cache)
```

### Example 2: Eviction on Capacity

```javascript
const cache = new LRUCache(2);

cache.put('a', 1);
cache.put('b', 2);
// Cache: a -> b (a is least recently used)

cache.put('c', 3);
// Cache is full! Evict 'a' (least recently used)
// Cache: b -> c

console.log(cache.get('a')); // undefined (evicted)
console.log(cache.get('b')); // 2
console.log(cache.get('c')); // 3
```

### Example 3: Get Updates Recency

```javascript
const cache = new LRUCache(2);

cache.put('a', 1);
cache.put('b', 2);
// Cache: a -> b (a is least recently used)

cache.get('a');
// 'a' was just accessed, now it's most recently used
// Cache: b -> a

cache.put('c', 3);
// Evict 'b' (now least recently used)
// Cache: a -> c

console.log(cache.get('a')); // 1 (still here!)
console.log(cache.get('b')); // undefined (evicted)
console.log(cache.get('c')); // 3
```

### Example 4: Update Existing Key

```javascript
const cache = new LRUCache(2);

cache.put('a', 1);
cache.put('b', 2);
// Cache: a -> b

cache.put('a', 100);
// Update 'a', also makes it most recently used
// Cache: b -> a

console.log(cache.get('a')); // 100

cache.put('c', 3);
// Evict 'b' (least recently used)

console.log(cache.get('b')); // undefined
console.log(cache.get('a')); // 100
console.log(cache.get('c')); // 3
```

### Example 5: Capacity of 1

```javascript
const cache = new LRUCache(1);

cache.put('a', 1);
console.log(cache.get('a')); // 1

cache.put('b', 2);
console.log(cache.get('a')); // undefined (evicted)
console.log(cache.get('b')); // 2
```

---

## Constraints

- `capacity >= 1`
- Keys are non-empty strings
- Values can be any type (including `undefined`, `null`, `0`, `false`)
- `get` and `put` must be O(1) average time complexity
- The cache should handle thousands of operations efficiently

---

## Success Criteria

1. **Correctness**: Evicts least recently used items when at capacity
2. **O(1) Performance**: Both `get` and `put` are constant time
3. **Recency tracking**: Both `get` and `put` update an item's recency
4. **Edge cases**: Handles capacity of 1, missing keys, value updates

---

## Notes

- JavaScript's `Map` maintains insertion order - this is useful!
- Think about how `Map.delete()` followed by `Map.set()` affects order
- Getting a missing key should NOT affect cache state
- Updating an existing key should move it to most recently used
- Be careful with falsy values (`undefined`, `null`, `0`, `false`) - they should be stored correctly

---

## Bonus Challenge (Optional)

If you finish early, consider adding:

```javascript
/**
 * Deletes a specific key from the cache.
 * @param {string} key - The key to delete
 * @returns {boolean} - True if key was in cache, false otherwise
 */
delete(key) {}

/**
 * Returns all keys in order from least to most recently used.
 * @returns {string[]}
 */
keys() {}
```

---

## Testing Your Solution

```bash
# Run tests for this problem only
npm run test:2

# Or use the test runner
./run-tests.sh 2
```

/**
 * Problem 02: LRU Cache
 *
 * Implement a Least Recently Used (LRU) cache with O(1) get and put operations.
 *
 * Key behaviors:
 * - Fixed capacity - evicts least recently used when full
 * - get(key) - returns value or undefined, marks key as recently used
 * - put(key, value) - inserts/updates, evicts LRU if at capacity
 * - Both operations must be O(1)
 *
 * Hint: JavaScript Map maintains insertion order, which can be leveraged here.
 * Think about how delete + set affects the order.
 *
 * @example
 * const cache = new LRUCache(2);
 * cache.put('a', 1);
 * cache.put('b', 2);
 * cache.get('a');      // Returns 1, marks 'a' as recently used
 * cache.put('c', 3);   // Evicts 'b' (least recently used)
 * cache.get('b');      // Returns undefined (was evicted)
 */
class LRUCache {
  /**
   * Creates an LRU cache with the given capacity.
   * @param {number} capacity - Maximum number of items to store (capacity >= 1)
   */
  constructor(capacity) {
    // TODO: Initialize your data structure
  }

  /**
   * Gets the value for the given key.
   * If the key exists, marks it as recently used.
   *
   * @param {string} key - The key to look up
   * @returns {*} The value if found, or undefined if not in cache
   */
  get(key) {
    // TODO
  }

  /**
   * Puts a key-value pair into the cache.
   * If the key already exists, updates the value and marks as recently used.
   * If at capacity and adding a new key, evicts the least recently used item.
   *
   * @param {string} key - The key to store
   * @param {*} value - The value to store (can be any type)
   */
  put(key, value) {
    // TODO
  }

  /**
   * Returns the current number of items in the cache.
   * @returns {number}
   */
  size() {
    // TODO
  }

  /**
   * Clears all items from the cache.
   */
  clear() {
    // TODO
  }
}

module.exports = { LRUCache };

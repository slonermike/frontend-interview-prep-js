const { LRUCache } = require('./solution');

describe('Problem 02: LRU Cache', () => {
  // ============================================
  // BASIC FUNCTIONALITY
  // ============================================

  describe('Basic Functionality', () => {
    test('should create cache with given capacity', () => {
      const cache = new LRUCache(3);
      expect(cache.size()).toBe(0);
    });

    test('should store and retrieve a single value', () => {
      const cache = new LRUCache(3);
      cache.put('key', 'value');

      expect(cache.get('key')).toBe('value');
      expect(cache.size()).toBe(1);
    });

    test('should store and retrieve multiple values', () => {
      const cache = new LRUCache(5);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('c', 3);

      expect(cache.get('a')).toBe(1);
      expect(cache.get('b')).toBe(2);
      expect(cache.get('c')).toBe(3);
      expect(cache.size()).toBe(3);
    });

    test('should return undefined for missing keys', () => {
      const cache = new LRUCache(3);
      cache.put('a', 1);

      expect(cache.get('missing')).toBeUndefined();
      expect(cache.get('also-missing')).toBeUndefined();
    });

    test('should update existing key value', () => {
      const cache = new LRUCache(3);
      cache.put('key', 'first');
      cache.put('key', 'second');

      expect(cache.get('key')).toBe('second');
      expect(cache.size()).toBe(1); // Size shouldn't increase
    });
  });

  // ============================================
  // EVICTION BEHAVIOR
  // ============================================

  describe('Eviction Behavior', () => {
    test('should evict LRU item when at capacity', () => {
      const cache = new LRUCache(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('c', 3); // Evicts 'a'

      expect(cache.get('a')).toBeUndefined();
      expect(cache.get('b')).toBe(2);
      expect(cache.get('c')).toBe(3);
      expect(cache.size()).toBe(2);
    });

    test('should evict correct item after get() updates recency', () => {
      const cache = new LRUCache(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.get('a'); // 'a' is now most recent
      cache.put('c', 3); // Should evict 'b', not 'a'

      expect(cache.get('a')).toBe(1);
      expect(cache.get('b')).toBeUndefined();
      expect(cache.get('c')).toBe(3);
    });

    test('should evict correct item after put() updates recency', () => {
      const cache = new LRUCache(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('a', 10); // Update 'a', now most recent
      cache.put('c', 3); // Should evict 'b', not 'a'

      expect(cache.get('a')).toBe(10);
      expect(cache.get('b')).toBeUndefined();
      expect(cache.get('c')).toBe(3);
    });

    test('should maintain capacity through multiple evictions', () => {
      const cache = new LRUCache(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('c', 3); // Evicts 'a'
      cache.put('d', 4); // Evicts 'b'
      cache.put('e', 5); // Evicts 'c'

      expect(cache.get('a')).toBeUndefined();
      expect(cache.get('b')).toBeUndefined();
      expect(cache.get('c')).toBeUndefined();
      expect(cache.get('d')).toBe(4);
      expect(cache.get('e')).toBe(5);
      expect(cache.size()).toBe(2);
    });

    test('should not evict when updating existing key', () => {
      const cache = new LRUCache(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('a', 10); // Update, not new key

      expect(cache.get('a')).toBe(10);
      expect(cache.get('b')).toBe(2);
      expect(cache.size()).toBe(2);
    });
  });

  // ============================================
  // RECENCY TRACKING
  // ============================================

  describe('Recency Tracking', () => {
    test('get() should update recency', () => {
      const cache = new LRUCache(3);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('c', 3);

      cache.get('a'); // 'a' becomes most recent
      cache.put('d', 4); // Should evict 'b' (now LRU)

      expect(cache.get('a')).toBe(1);
      expect(cache.get('b')).toBeUndefined();
    });

    test('multiple get() calls should update recency correctly', () => {
      const cache = new LRUCache(3);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('c', 3);

      cache.get('a');
      cache.get('b');
      // Order now: c, a, b

      cache.put('d', 4); // Evicts 'c'

      expect(cache.get('c')).toBeUndefined();
      expect(cache.get('a')).toBe(1);
      expect(cache.get('b')).toBe(2);
      expect(cache.get('d')).toBe(4);
    });

    test('get() on missing key should not affect cache state', () => {
      const cache = new LRUCache(2);
      cache.put('a', 1);
      cache.put('b', 2);

      cache.get('missing');
      cache.get('also-missing');

      cache.put('c', 3); // Should still evict 'a'

      expect(cache.get('a')).toBeUndefined();
      expect(cache.get('b')).toBe(2);
    });
  });

  // ============================================
  // EDGE CASES - VALUES
  // ============================================

  describe('Edge Cases - Values', () => {
    test('should handle null values', () => {
      const cache = new LRUCache(3);
      cache.put('key', null);

      expect(cache.get('key')).toBeNull();
      expect(cache.size()).toBe(1);
    });

    test('should handle undefined values', () => {
      const cache = new LRUCache(3);
      cache.put('key', undefined);

      // get() returns undefined, but key exists!
      expect(cache.get('key')).toBeUndefined();
      expect(cache.size()).toBe(1);

      // Adding another key shouldn't affect it
      cache.put('other', 'value');
      expect(cache.size()).toBe(2);
    });

    test('should handle zero values', () => {
      const cache = new LRUCache(3);
      cache.put('key', 0);

      expect(cache.get('key')).toBe(0);
    });

    test('should handle false values', () => {
      const cache = new LRUCache(3);
      cache.put('key', false);

      expect(cache.get('key')).toBe(false);
    });

    test('should handle empty string values', () => {
      const cache = new LRUCache(3);
      cache.put('key', '');

      expect(cache.get('key')).toBe('');
    });

    test('should handle object values', () => {
      const cache = new LRUCache(3);
      const obj = { data: 'value', nested: { a: 1 } };
      cache.put('key', obj);

      expect(cache.get('key')).toBe(obj); // Same reference
    });

    test('should handle array values', () => {
      const cache = new LRUCache(3);
      const arr = [1, 2, 3];
      cache.put('key', arr);

      expect(cache.get('key')).toBe(arr);
    });

    test('should handle function values', () => {
      const cache = new LRUCache(3);
      const fn = () => 'result';
      cache.put('key', fn);

      expect(cache.get('key')).toBe(fn);
      expect(cache.get('key')()).toBe('result');
    });
  });

  // ============================================
  // EDGE CASES - CAPACITY
  // ============================================

  describe('Edge Cases - Capacity', () => {
    test('should work with capacity of 1', () => {
      const cache = new LRUCache(1);

      cache.put('a', 1);
      expect(cache.get('a')).toBe(1);

      cache.put('b', 2); // Evicts 'a'
      expect(cache.get('a')).toBeUndefined();
      expect(cache.get('b')).toBe(2);
    });

    test('should handle rapid put/get with capacity 1', () => {
      const cache = new LRUCache(1);

      for (let i = 0; i < 100; i++) {
        cache.put(`key-${i}`, i);
      }

      expect(cache.size()).toBe(1);
      expect(cache.get('key-99')).toBe(99);
      expect(cache.get('key-98')).toBeUndefined();
    });

    test('should handle large capacity', () => {
      const cache = new LRUCache(1000);

      for (let i = 0; i < 1000; i++) {
        cache.put(`key-${i}`, i);
      }

      expect(cache.size()).toBe(1000);
      expect(cache.get('key-0')).toBe(0);
      expect(cache.get('key-999')).toBe(999);
    });
  });

  // ============================================
  // CLEAR FUNCTIONALITY
  // ============================================

  describe('Clear Functionality', () => {
    test('should clear all items', () => {
      const cache = new LRUCache(3);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.put('c', 3);

      cache.clear();

      expect(cache.size()).toBe(0);
      expect(cache.get('a')).toBeUndefined();
      expect(cache.get('b')).toBeUndefined();
      expect(cache.get('c')).toBeUndefined();
    });

    test('should work correctly after clear', () => {
      const cache = new LRUCache(2);
      cache.put('a', 1);
      cache.put('b', 2);
      cache.clear();

      cache.put('c', 3);
      cache.put('d', 4);

      expect(cache.size()).toBe(2);
      expect(cache.get('c')).toBe(3);
      expect(cache.get('d')).toBe(4);
    });

    test('clear on empty cache should not error', () => {
      const cache = new LRUCache(3);
      expect(() => cache.clear()).not.toThrow();
      expect(cache.size()).toBe(0);
    });
  });

  // ============================================
  // PRODUCTION SCENARIOS
  // ============================================

  describe('Production Scenarios', () => {
    test('should handle interleaved get/put operations', () => {
      const cache = new LRUCache(3);

      cache.put('a', 1);
      expect(cache.get('a')).toBe(1);
      cache.put('b', 2);
      expect(cache.get('a')).toBe(1);
      cache.put('c', 3);
      expect(cache.get('b')).toBe(2);
      cache.put('d', 4); // Evicts 'a' (order was: a, c, b after gets)

      // Wait, let's trace through:
      // put a: [a]
      // get a: [a]
      // put b: [a, b]
      // get a: [b, a]
      // put c: [b, a, c]
      // get b: [a, c, b]
      // put d: evict a -> [c, b, d]

      expect(cache.get('a')).toBeUndefined();
      expect(cache.get('c')).toBe(3);
      expect(cache.get('b')).toBe(2);
      expect(cache.get('d')).toBe(4);
    });

    test('should handle same key being put multiple times rapidly', () => {
      const cache = new LRUCache(3);

      for (let i = 0; i < 100; i++) {
        cache.put('same-key', i);
      }

      expect(cache.size()).toBe(1);
      expect(cache.get('same-key')).toBe(99);
    });

    test('should handle alternating between two keys with capacity 1', () => {
      const cache = new LRUCache(1);

      for (let i = 0; i < 10; i++) {
        cache.put('a', i);
        expect(cache.get('a')).toBe(i);
        cache.put('b', i * 10);
        expect(cache.get('b')).toBe(i * 10);
        expect(cache.get('a')).toBeUndefined();
      }
    });

    test('stress test with many operations', () => {
      const cache = new LRUCache(100);

      // Add 100 items
      for (let i = 0; i < 100; i++) {
        cache.put(`key-${i}`, i);
      }

      // All should exist
      for (let i = 0; i < 100; i++) {
        expect(cache.get(`key-${i}`)).toBe(i);
      }

      // Add 50 more (should evict first 50)
      for (let i = 100; i < 150; i++) {
        cache.put(`key-${i}`, i);
      }

      // First 50 should be gone
      for (let i = 0; i < 50; i++) {
        expect(cache.get(`key-${i}`)).toBeUndefined();
      }

      // Rest should exist
      for (let i = 50; i < 150; i++) {
        expect(cache.get(`key-${i}`)).toBe(i);
      }
    });
  });

  // ============================================
  // COMPLEXITY VERIFICATION (Timing)
  // ============================================

  describe('Performance (O(1) Verification)', () => {
    test('operations should be fast even with many items', () => {
      const cache = new LRUCache(10000);

      const startPut = Date.now();
      for (let i = 0; i < 10000; i++) {
        cache.put(`key-${i}`, i);
      }
      const putTime = Date.now() - startPut;

      const startGet = Date.now();
      for (let i = 0; i < 10000; i++) {
        cache.get(`key-${i}`);
      }
      const getTime = Date.now() - startGet;

      // Should complete in reasonable time (way less than 1 second)
      // This is a smoke test, not a precise benchmark
      expect(putTime).toBeLessThan(1000);
      expect(getTime).toBeLessThan(1000);
    });
  });
});

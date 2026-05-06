const { createRequestDeduplicator } = require('./solution');

// Helper to create delays
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Problem 01: Request Deduplicator', () => {
  // ============================================
  // BASIC FUNCTIONALITY
  // ============================================

  describe('Basic Functionality', () => {
    test('should call fetcher and return result for single request', async () => {
      const mockFetcher = jest.fn(async (key) => {
        return `result-${key}`
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      const result = await dedupedFetch('test-key');

      expect(result).toBe('result-test-key');
      expect(mockFetcher).toHaveBeenCalledTimes(1);
      expect(mockFetcher).toHaveBeenCalledWith('test-key');
    });

    test('should return a Promise', () => {
      const mockFetcher = jest.fn(async () => 'data');
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      const result = dedupedFetch('key');

      expect(result).toBeInstanceOf(Promise);
    });

    test('should work with different return types', async () => {
      const dedupedFetch = createRequestDeduplicator(async (key) => {
        if (key === 'object') return { data: 'value' };
        if (key === 'array') return [1, 2, 3];
        if (key === 'null') return null;
        if (key === 'number') return 42;
        return 'string';
      });

      expect(await dedupedFetch('object')).toEqual({ data: 'value' });
      expect(await dedupedFetch('array')).toEqual([1, 2, 3]);
      expect(await dedupedFetch('null')).toBeNull();
      expect(await dedupedFetch('number')).toBe(42);
      expect(await dedupedFetch('string')).toBe('string');
    });
  });

  // ============================================
  // DEDUPLICATION BEHAVIOR
  // ============================================

  describe('Deduplication Behavior', () => {
    test('should return same Promise for concurrent requests with same key', async () => {
      const mockFetcher = jest.fn(async (key) => {
        await delay(50);
        return `result-${key}`;
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      const promise1 = dedupedFetch('same-key');
      const promise2 = dedupedFetch('same-key');

      expect(promise1).toBe(promise2); // Same Promise reference
      expect(mockFetcher).toHaveBeenCalledTimes(1);

      const [result1, result2] = await Promise.all([promise1, promise2]);
      expect(result1).toBe('result-same-key');
      expect(result2).toBe('result-same-key');
    });

    test('should deduplicate multiple concurrent requests (more than 2)', async () => {
      let callCount = 0;
      const mockFetcher = jest.fn(async () => {
        callCount++;
        await delay(50);
        return 'data';
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      // Simulate 10 concurrent requests
      const promises = Array(10)
        .fill(null)
        .map(() => dedupedFetch('key'));

      // All should be the same Promise
      const firstPromise = promises[0];
      expect(promises.every((p) => p === firstPromise)).toBe(true);

      await Promise.all(promises);
      expect(callCount).toBe(1);
    });

    test('should NOT deduplicate requests with different keys', async () => {
      const mockFetcher = jest.fn(async (key) => {
        await delay(50);
        return `result-${key}`;
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      const promise1 = dedupedFetch('key-1');
      const promise2 = dedupedFetch('key-2');
      const promise3 = dedupedFetch('key-3');

      expect(promise1).not.toBe(promise2);
      expect(promise2).not.toBe(promise3);
      expect(mockFetcher).toHaveBeenCalledTimes(3);

      const results = await Promise.all([promise1, promise2, promise3]);
      expect(results).toEqual(['result-key-1', 'result-key-2', 'result-key-3']);
    });

    test('should allow new request after previous completes', async () => {
      let callCount = 0;
      const mockFetcher = jest.fn(async () => {
        callCount++;
        await delay(20);
        return `call-${callCount}`;
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      // First request
      const result1 = await dedupedFetch('key');
      expect(result1).toBe('call-1');
      expect(callCount).toBe(1);

      // Second request (after first completed)
      const result2 = await dedupedFetch('key');
      expect(result2).toBe('call-2');
      expect(callCount).toBe(2);
    });

    test('should handle mixed concurrent and sequential requests', async () => {
      let callCount = 0;
      const mockFetcher = jest.fn(async () => {
        callCount++;
        await delay(30);
        return `call-${callCount}`;
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      // Two concurrent requests
      const promise1 = dedupedFetch('key');
      const promise2 = dedupedFetch('key');
      expect(promise1).toBe(promise2);

      const [result1, result2] = await Promise.all([promise1, promise2]);
      expect(result1).toBe('call-1');
      expect(result2).toBe('call-1');
      expect(callCount).toBe(1);

      // New request after completion
      const result3 = await dedupedFetch('key');
      expect(result3).toBe('call-2');
      expect(callCount).toBe(2);
    });
  });

  // ============================================
  // ERROR HANDLING
  // ============================================

  describe('Error Handling', () => {
    test('should propagate errors to all concurrent callers', async () => {
      const mockFetcher = jest.fn(async () => {
        await delay(20);
        throw new Error('Network failure');
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      const promise1 = dedupedFetch('key');
      const promise2 = dedupedFetch('key');

      expect(promise1).toBe(promise2);
      expect(mockFetcher).toHaveBeenCalledTimes(1);

      await expect(promise1).rejects.toThrow('Network failure');
      await expect(promise2).rejects.toThrow('Network failure');
    });

    test('should clean up after error and allow retry', async () => {
      let callCount = 0;
      const mockFetcher = jest.fn(async () => {
        callCount++;
        await delay(20);
        if (callCount === 1) {
          throw new Error('First call fails');
        }
        return 'success on retry';
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      // First request fails
      await expect(dedupedFetch('key')).rejects.toThrow('First call fails');
      expect(callCount).toBe(1);

      // Retry should trigger new request
      const result = await dedupedFetch('key');
      expect(result).toBe('success on retry');
      expect(callCount).toBe(2);
    });

    test('should handle errors for specific keys independently', async () => {
      const mockFetcher = jest.fn(async (key) => {
        await delay(20);
        if (key === 'fail') {
          throw new Error('This key fails');
        }
        return `success-${key}`;
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      const successPromise = dedupedFetch('success');
      const failPromise = dedupedFetch('fail');

      await expect(failPromise).rejects.toThrow('This key fails');
      await expect(successPromise).resolves.toBe('success-success');
    });
  });

  // ============================================
  // CLEANUP & MEMORY
  // ============================================

  describe('Cleanup & Memory', () => {
    test('should clean up in-flight tracking after success', async () => {
      const mockFetcher = jest.fn(async (key) => {
        await delay(20);
        return `result-${key}`;
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      // First request
      await dedupedFetch('key');

      // Make concurrent requests again - should create NEW promise (not reuse)
      const promise1 = dedupedFetch('key');
      const promise2 = dedupedFetch('key');

      expect(promise1).toBe(promise2); // These are deduped with each other
      expect(mockFetcher).toHaveBeenCalledTimes(2); // But it's a NEW request
    });

    test('should clean up in-flight tracking after failure', async () => {
      let callCount = 0;
      const mockFetcher = jest.fn(async () => {
        callCount++;
        await delay(20);
        throw new Error('Fail');
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      // First request fails
      await expect(dedupedFetch('key')).rejects.toThrow();
      expect(callCount).toBe(1);

      // Second request should trigger new fetch (not return cached rejection)
      await expect(dedupedFetch('key')).rejects.toThrow();
      expect(callCount).toBe(2);
    });
  });

  // ============================================
  // EDGE CASES
  // ============================================

  describe('Edge Cases', () => {
    test('should handle empty string result', async () => {
      const dedupedFetch = createRequestDeduplicator(async () => '');

      const result = await dedupedFetch('key');
      expect(result).toBe('');
    });

    test('should handle undefined result', async () => {
      const dedupedFetch = createRequestDeduplicator(async () => undefined);

      const result = await dedupedFetch('key');
      expect(result).toBeUndefined();
    });

    test('should handle very fast fetcher (near-instant)', async () => {
      let callCount = 0;
      const fastFetcher = jest.fn(async () => {
        callCount++;
        return 'fast';
      });
      const dedupedFetch = createRequestDeduplicator(fastFetcher);

      // Even with no delay, concurrent calls should be deduped
      const promise1 = dedupedFetch('key');
      const promise2 = dedupedFetch('key');

      expect(promise1).toBe(promise2);

      await Promise.all([promise1, promise2]);
      expect(callCount).toBe(1);
    });

    test('should handle many different keys concurrently', async () => {
      const mockFetcher = jest.fn(async (key) => {
        await delay(10);
        return `result-${key}`;
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      const keys = Array(100)
        .fill(null)
        .map((_, i) => `key-${i}`);
      const promises = keys.map((key) => dedupedFetch(key));

      const results = await Promise.all(promises);

      expect(mockFetcher).toHaveBeenCalledTimes(100);
      expect(results).toEqual(keys.map((key) => `result-${key}`));
    });

    test('should preserve this context if needed', async () => {
      const context = { value: 42 };
      const mockFetcher = jest.fn(async function (key) {
        // Note: arrow functions wouldn't have this issue
        return `value-${key}`;
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      const result = await dedupedFetch.call(context, 'key');
      expect(result).toBe('value-key');
    });
  });

  // ============================================
  // PRODUCTION SCENARIOS
  // ============================================

  describe('Production Scenarios', () => {
    test('should handle rapid repeated requests (button mashing)', async () => {
      let callCount = 0;
      const mockFetcher = jest.fn(async () => {
        callCount++;
        await delay(100);
        return 'data';
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      // Simulate rapid clicks
      const promises = [];
      for (let i = 0; i < 5; i++) {
        promises.push(dedupedFetch('submit'));
        await delay(10); // Small delay between "clicks"
      }

      await Promise.all(promises);
      expect(callCount).toBe(1); // Only one request made
    });

    test('should handle component mount scenario (multiple components)', async () => {
      let fetchCount = 0;
      const mockFetcher = jest.fn(async (key) => {
        fetchCount++;
        await delay(50);
        return { user: key, timestamp: Date.now() };
      });
      const dedupedFetch = createRequestDeduplicator(mockFetcher);

      // Simulate multiple components mounting and requesting same user data
      const componentPromises = [
        dedupedFetch('current-user'), // Header component
        dedupedFetch('current-user'), // Sidebar component
        dedupedFetch('current-user'), // Profile widget
      ];

      const results = await Promise.all(componentPromises);

      expect(fetchCount).toBe(1);
      // All components should receive the same data
      expect(results[0]).toBe(results[1]);
      expect(results[1]).toBe(results[2]);
    });

    test('should handle request that resolves after multiple new requests queued', async () => {
      let resolveFirst;
      let callCount = 0;

      const slowFetcher = jest.fn(
        (key) =>
          new Promise((resolve) => {
            callCount++;
            if (callCount === 1) {
              resolveFirst = () => resolve(`first-${key}`);
            } else {
              resolve(`later-${key}`);
            }
          })
      );

      const dedupedFetch = createRequestDeduplicator(slowFetcher);

      // Start first request (it will hang)
      const promise1 = dedupedFetch('key');
      const promise2 = dedupedFetch('key');
      const promise3 = dedupedFetch('key');

      expect(callCount).toBe(1);
      expect(promise1).toBe(promise2);
      expect(promise2).toBe(promise3);

      // Resolve the first request
      resolveFirst();

      const results = await Promise.all([promise1, promise2, promise3]);
      expect(results).toEqual(['first-key', 'first-key', 'first-key']);
    });
  });
});

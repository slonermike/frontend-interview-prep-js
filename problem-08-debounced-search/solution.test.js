const { createDebouncedSearch } = require('./solution');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Problem 08: Debounced Search', () => {
  // ============================================
  // BASIC FUNCTIONALITY
  // ============================================

  describe('Basic Functionality', () => {
    test('returns an object with search and cancel functions', () => {
      const { search, cancel } = createDebouncedSearch(jest.fn(), 50);
      expect(typeof search).toBe('function');
      expect(typeof cancel).toBe('function');
    });

    test('search() returns a Promise', () => {
      const { search } = createDebouncedSearch(jest.fn().mockResolvedValue([]), 50);
      const result = search('query');
      expect(result).toBeInstanceOf(Promise);
      // Clean up to avoid unhandled rejection
      result.catch(() => { });
    });

    test('resolves with searchFn result after delay', async () => {
      const searchFn = jest.fn().mockResolvedValue(['result1', 'result2']);
      const { search } = createDebouncedSearch(searchFn, 40);

      const results = await search('hello');

      expect(results).toEqual(['result1', 'result2']);
      expect(searchFn).toHaveBeenCalledWith('hello');
    });

    test('does not call searchFn before delay expires', async () => {
      const searchFn = jest.fn().mockResolvedValue([]);
      const { search } = createDebouncedSearch(searchFn, 60);

      const promise = search('hello');
      expect(searchFn).not.toHaveBeenCalled();

      await promise; // wait for it to complete
      expect(searchFn).toHaveBeenCalledTimes(1);
    });
  });

  // ============================================
  // DEBOUNCE BEHAVIOR
  // ============================================

  describe('Debounce Behavior', () => {
    test('only fires searchFn once for rapid calls', async () => {
      const searchFn = jest.fn().mockResolvedValue([]);
      const { search } = createDebouncedSearch(searchFn, 60);

      const [r1, r2, r3] = await Promise.allSettled([
        search('a'),
        search('ab'),
        search('abc'),
      ]);

      expect(r3.status).toBe('fulfilled');
      expect(r3.value).toEqual([]);
      expect(searchFn).toHaveBeenCalledTimes(1);
      expect(searchFn).toHaveBeenCalledWith('abc');

      expect(r1.status).toBe('rejected');
      expect(r2.status).toBe('rejected');
    });

    test('earlier promises reject when superseded', async () => {
      const searchFn = jest.fn().mockResolvedValue(['data']);
      const { search } = createDebouncedSearch(searchFn, 60);

      const p1 = search('first');
      await delay(10);
      const p2 = search('second'); // supersedes p1

      await expect(p1).rejects.toThrow();
      await expect(p2).resolves.toEqual(['data']);
    });

    test('sequential searches (with pause between) both fire', async () => {
      let callCount = 0;
      const searchFn = jest.fn().mockImplementation(async (q) => {
        callCount++;
        return [`result-${q}`];
      });
      const { search } = createDebouncedSearch(searchFn, 40);

      const r1 = await search('cat');
      await delay(80); // pause longer than delay
      const r2 = await search('cats');

      expect(r1).toEqual(['result-cat']);
      expect(r2).toEqual(['result-cats']);
      expect(callCount).toBe(2);
    });

    test('fires with the most recent query when debounced', async () => {
      const searchFn = jest.fn().mockResolvedValue([]);
      const { search } = createDebouncedSearch(searchFn, 50);

      search('n').catch(() => {});
      search('ne').catch(() => {});
      search('net').catch(() => {});
      await delay(20);
      search('netf').catch(() => {});
      await delay(20);
      const p = search('netfl');

      await p;
      expect(searchFn).toHaveBeenCalledTimes(1);
      expect(searchFn).toHaveBeenCalledWith('netfl');
    });
  });

  // ============================================
  // ERROR HANDLING
  // ============================================

  describe('Error Handling', () => {
    test('propagates errors from searchFn to the caller', async () => {
      const searchFn = jest.fn().mockRejectedValue(new Error('Network error'));
      const { search } = createDebouncedSearch(searchFn, 40);

      await expect(search('query')).rejects.toThrow('Network error');
    });

    test('after searchFn error, a new search works normally', async () => {
      let callCount = 0;
      const searchFn = jest.fn().mockImplementation(async () => {
        callCount++;
        if (callCount === 1) throw new Error('First call fails');
        return ['ok'];
      });
      const { search } = createDebouncedSearch(searchFn, 40);

      await expect(search('query')).rejects.toThrow('First call fails');

      await delay(20);
      const result = await search('query2');
      expect(result).toEqual(['ok']);
    });
  });

  // ============================================
  // CANCEL FUNCTIONALITY
  // ============================================

  describe('Cancel Functionality', () => {
    test('cancel() rejects the pending promise', async () => {
      const searchFn = jest.fn().mockResolvedValue(['data']);
      const { search, cancel } = createDebouncedSearch(searchFn, 100);

      const promise = search('query');
      cancel();

      await expect(promise).rejects.toThrow();
    });

    test('cancel() prevents searchFn from being called', async () => {
      const searchFn = jest.fn().mockResolvedValue([]);
      const { search, cancel } = createDebouncedSearch(searchFn, 100);

      search('query').catch(() => {});
      cancel();

      await delay(150); // wait past the delay
      expect(searchFn).not.toHaveBeenCalled();
    });

    test('cancel() is safe to call when nothing is pending', () => {
      const { cancel } = createDebouncedSearch(jest.fn(), 50);
      expect(() => cancel()).not.toThrow();
    });

    test('after cancel(), new search() works normally', async () => {
      const searchFn = jest.fn().mockResolvedValue(['fresh']);
      const { search, cancel } = createDebouncedSearch(searchFn, 40);

      const p1 = search('old');
      cancel();
      p1.catch(() => {}); // suppress unhandled rejection; verified below

      // New search after cancel works fine
      const results = await search('new');
      expect(results).toEqual(['fresh']);
      expect(searchFn).toHaveBeenCalledWith('new');

      // The cancelled promise should have rejected
      await expect(p1).rejects.toThrow();
    });

    test('cancel() is safe to call multiple times', async () => {
      const { search, cancel } = createDebouncedSearch(jest.fn(), 50);
      const promise = search('test');
      cancel();
      expect(() => cancel()).not.toThrow();
      await promise.catch(() => { }); // consume rejection
    });
  });

  // ============================================
  // PRODUCTION SCENARIOS
  // ============================================

  describe('Production Scenarios', () => {
    test('simulates user typing quickly then pausing', async () => {
      const searchFn = jest.fn().mockImplementation(async (q) => [`result:${q}`]);
      const { search } = createDebouncedSearch(searchFn, 50);

      // Simulate rapid typing
      const rejectedPromises = [];
      for (let i = 0; i < 5; i++) {
        const p = search(`query-${i}`);
        p.catch(() => {}); // suppress unhandled rejection; verified below
        rejectedPromises.push(p);
        await delay(10); // 10ms between keystrokes (less than 50ms delay)
      }
      const finalQuery = 'query-final';
      const finalPromise = search(finalQuery);

      // Final promise should resolve; earlier ones should reject
      const result = await finalPromise;
      expect(result).toEqual([`result:${finalQuery}`]);
      expect(searchFn).toHaveBeenCalledTimes(1);

      for (const p of rejectedPromises) {
        await expect(p).rejects.toThrow();
      }
    });
  });
});

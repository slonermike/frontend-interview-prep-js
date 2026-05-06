const { UserProfileLoader, SearchAutocomplete } = require('./solution');

// Helper to create delays
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to create a controllable mock fetch
function createMockFetch(responses) {
  return async (userId) => {
    const config = responses[userId] || { delay: 50, data: { id: userId } };

    if (config.delay > 0) {
      await delay(config.delay);
    }

    if (config.error) {
      throw new Error(config.error);
    }

    return config.data || { id: userId, name: userId.toUpperCase() };
  };
}

describe('Problem 04: Race Condition Detective', () => {
  // ============================================
  // USER PROFILE LOADER TESTS
  // ============================================

  describe('UserProfileLoader', () => {
    describe('Basic Functionality', () => {
      test('should load and display a single user', async () => {
        const updates = [];
        const mockFetch = createMockFetch({
          alice: { delay: 50, data: { id: 'alice', name: 'Alice' } },
        });

        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        await loader.loadUser('alice');

        // Should have received loading state and then data
        expect(updates.length).toBeGreaterThanOrEqual(2);

        const finalState = updates[updates.length - 1];
        expect(finalState.loading).toBe(false);
        expect(finalState.user).toEqual({ id: 'alice', name: 'Alice' });
        expect(finalState.error).toBeNull();
      });

      test('should show loading state while fetching', async () => {
        const updates = [];
        const mockFetch = createMockFetch({
          alice: { delay: 50, data: { id: 'alice' } },
        });

        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        const loadPromise = loader.loadUser('alice');

        // First update should be loading
        expect(updates[0]).toEqual({
          loading: true,
          user: null,
          error: null,
          userId: 'alice'
        });

        await loadPromise;
      });

      test('should handle errors correctly', async () => {
        const updates = [];
        const mockFetch = async () => {
          await delay(50);
          throw new Error('Network error');
        };

        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        await loader.loadUser('alice');

        const finalState = updates[updates.length - 1];
        expect(finalState.loading).toBe(false);
        expect(finalState.user).toBeNull();
        expect(finalState.error).toBe('Network error');
      });

      test('getState should return current state', async () => {
        const mockFetch = createMockFetch({
          alice: { delay: 50, data: { id: 'alice' } },
        });

        const loader = new UserProfileLoader(mockFetch, () => { });

        await loader.loadUser('alice');

        const state = loader.getState();
        expect(state.user).toEqual({ id: 'alice' });
        expect(state.loading).toBe(false);
      });
    });

    describe('Race Condition Prevention - Core Fix', () => {
      test('should show LAST requested user when responses arrive out of order', async () => {
        const updates = [];

        // Alice is slow (200ms), Bob is fast (50ms)
        const mockFetch = createMockFetch({
          alice: { delay: 200, data: { id: 'alice', name: 'Alice' } },
          bob: { delay: 50, data: { id: 'bob', name: 'Bob' } },
        });

        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        // Start loading Alice (slow)
        const alicePromise = loader.loadUser('alice');

        // Quickly switch to Bob (fast)
        await delay(30);
        const bobPromise = loader.loadUser('bob');

        // Wait for both to complete
        await Promise.all([alicePromise, bobPromise]);
        await delay(50); // Extra buffer

        // Final state should show Bob, not Alice
        const finalState = updates[updates.length - 1];
        expect(finalState.user.name).toBe('Bob');
        expect(finalState.loading).toBe(false);
      });

      test('should ignore stale response that arrives after newer one', async () => {
        let displayedUsers = [];

        const mockFetch = createMockFetch({
          alice: { delay: 150, data: { id: 'alice' } },
          bob: { delay: 50, data: { id: 'bob' } },
        });

        const loader = new UserProfileLoader(mockFetch, (state) => {
          if (state.user) {
            displayedUsers.push(state.user.id);
          }
        });

        // Request Alice (slow), then Bob (fast)
        loader.loadUser('alice');
        await delay(20);
        loader.loadUser('bob');

        await delay(200);

        // Bob should be shown, Alice's response should be ignored
        // We should NOT see alice at all, or at least not after bob
        expect(displayedUsers[displayedUsers.length - 1]).toBe('bob');

        // Alice should never appear AFTER bob
        const bobIndex = displayedUsers.indexOf('bob');
        const aliceAfterBob = displayedUsers.slice(bobIndex + 1).includes('alice');
        expect(aliceAfterBob).toBe(false);
      });

      test('should handle three rapid requests correctly', async () => {
        const updates = [];

        const mockFetch = createMockFetch({
          alice: { delay: 200, data: { id: 'alice' } },
          bob: { delay: 150, data: { id: 'bob' } },
          charlie: { delay: 50, data: { id: 'charlie' } },
        });

        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        loader.loadUser('alice');
        await delay(20);
        loader.loadUser('bob');
        await delay(20);
        loader.loadUser('charlie');

        await delay(250);

        const finalState = updates[updates.length - 1];
        expect(finalState.user.id).toBe('charlie');
      });
    });

    describe('State Management', () => {
      test('should set loading true for each new request', async () => {
        const updates = [];
        const mockFetch = createMockFetch({
          alice: { delay: 100, data: { id: 'alice' } },
          bob: { delay: 50, data: { id: 'bob' } },
        });

        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        loader.loadUser('alice');
        await delay(30);
        loader.loadUser('bob');

        // Should have multiple loading: true states
        const loadingStates = updates.filter((s) => s.loading === true);
        expect(loadingStates.length).toBeGreaterThanOrEqual(2);
      });

      test('should clear error when new request starts', async () => {
        const updates = [];
        let callCount = 0;

        const mockFetch = async (userId) => {
          callCount++;
          await delay(50);
          if (callCount === 1) throw new Error('First fails');
          return { id: userId };
        };

        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        // First request fails
        await loader.loadUser('alice');

        // Check error was set
        const afterError = updates.find((s) => s.error);
        expect(afterError).toBeDefined();

        // Second request starts - should clear error
        const loadPromise = loader.loadUser('bob');
        await delay(10);

        // Find the loading state for second request
        const secondLoading = updates.find(
          (s, i) => i > updates.indexOf(afterError) && s.loading
        );
        expect(secondLoading.error).toBeNull();

        await loadPromise;
      });

      test('should not show error from old request if new request succeeded', async () => {
        const updates = [];

        // Alice errors slowly, Bob succeeds quickly
        const mockFetch = async (userId) => {
          if (userId === 'alice') {
            await delay(150);
            throw new Error('Alice failed');
          }
          await delay(50);
          return { id: 'bob' };
        };

        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        loader.loadUser('alice');
        await delay(20);
        loader.loadUser('bob');

        await delay(200);

        const finalState = updates[updates.length - 1];
        expect(finalState.error).toBeNull();
        expect(finalState.user.id).toBe('bob');
      });
    });

    describe('Edge Cases', () => {
      test('should handle same user requested twice', async () => {
        let callCount = 0;
        const updates = [];

        const mockFetch = async (userId) => {
          callCount++;
          await delay(50);
          return { id: userId, call: callCount };
        };

        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        await loader.loadUser('alice');
        await loader.loadUser('alice');

        expect(callCount).toBe(2);
        const finalState = updates[updates.length - 1];
        expect(finalState.user.call).toBe(2);
      });

      test('should handle rapid fire of same user', async () => {
        let callCount = 0;

        const mockFetch = async (userId) => {
          callCount++;
          const thisCall = callCount;
          await delay(100);
          return { id: userId, call: thisCall };
        };

        let lastUser = null;
        const loader = new UserProfileLoader(mockFetch, (state) => {
          if (state.user) lastUser = state.user;
        });

        // Fire 5 requests rapidly
        for (let i = 0; i < 5; i++) {
          loader.loadUser('alice');
          await delay(10);
        }

        await delay(200);

        // Only the last request's result should be shown
        expect(lastUser.call).toBe(5);
      });

      test('should handle fetch that returns null user', async () => {
        const mockFetch = async () => {
          await delay(50);
          return null;
        };

        const loader = new UserProfileLoader(mockFetch, () => { });
        await loader.loadUser('alice');

        const state = loader.getState();
        expect(state.user).toBeNull();
        expect(state.loading).toBe(false);
      });

      test('should handle instant responses', async () => {
        const mockFetch = async (userId) => {
          // No delay
          return { id: userId };
        };

        const updates = [];
        const loader = new UserProfileLoader(mockFetch, (state) => {
          updates.push({ ...state });
        });

        loader.loadUser('alice');
        loader.loadUser('bob');

        await delay(10);

        const finalState = updates[updates.length - 1];
        expect(finalState.user.id).toBe('bob');
      });
    });

    describe('Production Scenarios', () => {
      test('should handle user rapidly clicking through list', async () => {
        const users = ['user1', 'user2', 'user3', 'user4', 'user5'];
        let lastDisplayed = null;

        const mockFetch = async (userId) => {
          // Random delay between 50-150ms
          await delay(50 + Math.random() * 100);
          return { id: userId };
        };

        const loader = new UserProfileLoader(mockFetch, (state) => {
          if (state.user) lastDisplayed = state.user.id;
        });

        // Simulate rapid clicking
        for (const user of users) {
          loader.loadUser(user);
          await delay(30);
        }

        await delay(300);

        // Last user should be displayed
        expect(lastDisplayed).toBe('user5');
      });
    });
  });

  // ============================================
  // SEARCH AUTOCOMPLETE TESTS
  // ============================================

  describe('SearchAutocomplete', () => {
    describe('Basic Functionality', () => {
      test('should return search results', async () => {
        let results = null;
        const mockSearch = async (query) => {
          await delay(50);
          return [`Result for ${query}`];
        };

        const autocomplete = new SearchAutocomplete(mockSearch, (r) => {
          results = r;
        });

        await autocomplete.search('test');

        expect(results).toEqual(['Result for test']);
      });

      test('should handle empty query', async () => {
        let results = null;
        const mockSearch = async () => ['should not see this'];

        const autocomplete = new SearchAutocomplete(mockSearch, (r) => {
          results = r;
        });

        await autocomplete.search('');

        expect(results).toEqual([]);
      });
    });

    describe('Race Condition Prevention', () => {
      test('should show results for latest query only', async () => {
        let displayedResults = [];

        const mockSearch = async (query) => {
          // 'ab' is slow
          const searchDelay = query === 'ab' ? 150 : 50;
          await delay(searchDelay);
          return [`Result: ${query}`];
        };

        const autocomplete = new SearchAutocomplete(mockSearch, (results) => {
          displayedResults.push([...results]);
        });

        // Simulate typing 'a', 'ab', 'abc'
        autocomplete.search('a');
        await delay(20);
        autocomplete.search('ab');
        await delay(20);
        autocomplete.search('abc');

        await delay(200);

        // Last displayed should be 'abc' results
        const lastResults = displayedResults[displayedResults.length - 1];
        expect(lastResults).toEqual(['Result: abc']);
      });

      test('should not show slow intermediate query results', async () => {
        const resultLog = [];

        const mockSearch = async (query) => {
          const delays = { a: 50, ab: 200, abc: 100 };
          await delay(delays[query] || 50);
          return [query];
        };

        const autocomplete = new SearchAutocomplete(mockSearch, (results) => {
          resultLog.push(results[0]);
        });

        autocomplete.search('a');
        await delay(10);
        autocomplete.search('ab');
        await delay(10);
        autocomplete.search('abc');

        await delay(300);

        // 'ab' should not appear after 'abc'
        const abcIndex = resultLog.indexOf('abc');
        if (abcIndex !== -1) {
          const abAfterAbc = resultLog.slice(abcIndex + 1).includes('ab');
          expect(abAfterAbc).toBe(false);
        }
      });

      test('should handle rapid typing correctly', async () => {
        let lastResult = null;

        const mockSearch = async (query) => {
          await delay(Math.random() * 100);
          return [query];
        };

        const autocomplete = new SearchAutocomplete(mockSearch, (results) => {
          lastResult = results[0];
        });

        // Simulate rapid typing
        const chars = 'abcdefghij';
        for (let i = 1; i <= chars.length; i++) {
          autocomplete.search(chars.slice(0, i));
          await delay(15);
        }

        await delay(200);

        // Should show results for full string
        expect(lastResult).toBe('abcdefghij');
      });
    });

    describe('Edge Cases', () => {
      test('should handle search errors gracefully', async () => {
        let results = null;
        const mockSearch = async () => {
          await delay(50);
          throw new Error('Search failed');
        };

        const autocomplete = new SearchAutocomplete(mockSearch, (r) => {
          results = r;
        });

        await autocomplete.search('test');

        expect(results).toEqual([]);
      });

      test('should handle clearing search (empty string after query)', async () => {
        let results = ['initial'];

        const mockSearch = async (query) => {
          await delay(100);
          return [`Result: ${query}`];
        };

        const autocomplete = new SearchAutocomplete(mockSearch, (r) => {
          results = r;
        });

        autocomplete.search('test');
        await delay(20);
        autocomplete.search(''); // User clears input

        await delay(150);

        // Empty should win over slow 'test' results
        expect(results).toEqual([]);
      });
    });
  });
});

/**
 * BUGGY CODE - DO NOT MODIFY THIS FILE
 *
 * This file contains code with race conditions for you to analyze.
 * Your task is to:
 * 1. Identify all race conditions
 * 2. Explain why they occur
 * 3. Write a fixed version in solution.js
 */

/**
 * UserProfileLoader loads user data asynchronously and updates the UI.
 *
 * Expected behavior:
 * - Load user profile when loadUser() is called
 * - Show loading state while fetching
 * - Display the user data when fetch completes
 * - Show error if fetch fails
 * - If user navigates to a different profile before current fetch completes,
 *   show the NEW user's data (not the old one)
 *
 * Reported bugs:
 * - Wrong user shown after rapid navigation
 * - Loading state sometimes incorrect
 * - Error state persists incorrectly
 */
class UserProfileLoader {
  constructor(fetchUser, onUpdate) {
    this.fetchUser = fetchUser;
    this.onUpdate = onUpdate;

    this.state = {
      loading: false,
      user: null,
      error: null,
    };
  }

  async loadUser(userId) {
    // Set loading state
    this.state.loading = true;
    this.state.error = null;
    this.onUpdate({ ...this.state });

    try {
      // Fetch the user data
      const user = await this.fetchUser(userId);

      // Update state with user data
      this.state.loading = false;
      this.state.user = user;
      this.state.error = null;
      this.onUpdate({ ...this.state });
    } catch (error) {
      // Handle error
      this.state.loading = false;
      this.state.error = error.message;
      this.onUpdate({ ...this.state });
    }
  }

  getState() {
    return { ...this.state };
  }
}

// ============================================
// DEMONSTRATION OF THE BUG
// ============================================

/**
 * This demonstrates the race condition.
 * Run with: node buggy-code.js
 */
async function demonstrateRaceCondition() {
  console.log('=== Race Condition Demonstration ===\n');

  // Mock fetch function with variable delay
  const mockFetchUser = async (userId) => {
    const delays = {
      alice: 200, // Slow response
      bob: 50, // Fast response
    };

    const delay = delays[userId] || 100;
    console.log(`[${Date.now() % 10000}] Fetching ${userId} (will take ${delay}ms)`);

    await new Promise((resolve) => setTimeout(resolve, delay));

    console.log(`[${Date.now() % 10000}] Fetch complete for ${userId}`);
    return { id: userId, name: userId.toUpperCase() };
  };

  // Track what the UI shows
  let displayedUser = null;
  const onUpdate = (state) => {
    if (state.user) {
      displayedUser = state.user;
      console.log(`[${Date.now() % 10000}] UI Updated: Now showing ${state.user.name}`);
    } else if (state.loading) {
      console.log(`[${Date.now() % 10000}] UI Updated: Loading...`);
    }
  };

  const loader = new UserProfileLoader(mockFetchUser, onUpdate);

  console.log('User clicks on Alice...');
  loader.loadUser('alice'); // Starts slow request (200ms)

  // User quickly clicks on Bob
  await new Promise((resolve) => setTimeout(resolve, 30));
  console.log('\nUser clicks on Bob (30ms later)...');
  loader.loadUser('bob'); // Starts fast request (50ms)

  // Wait for all requests to complete
  await new Promise((resolve) => setTimeout(resolve, 300));

  console.log('\n=== Final Result ===');
  console.log(`Displayed user: ${displayedUser?.name}`);
  console.log(`Expected: BOB (last clicked)`);
  console.log(`Bug: ${displayedUser?.name !== 'BOB' ? 'YES - Wrong user shown!' : 'No bug'}`);
}

// ============================================
// ANOTHER BUGGY PATTERN: Search Autocomplete
// ============================================

/**
 * This is another common race condition pattern.
 * Search results may appear in wrong order.
 */
class SearchAutocomplete {
  constructor(searchFn, onResults) {
    this.searchFn = searchFn;
    this.onResults = onResults;
  }

  async search(query) {
    if (!query) {
      this.onResults([]);
      return;
    }

    try {
      const results = await this.searchFn(query);
      this.onResults(results);
    } catch (error) {
      this.onResults([]);
    }
  }
}

/**
 * Demonstration:
 * User types "a", "ab", "abc" quickly
 * But "ab" query is slow, so results arrive as: "a", "abc", "ab"
 * User sees "ab" results for their "abc" query!
 */
async function demonstrateSearchRace() {
  console.log('\n=== Search Race Condition ===\n');

  const mockSearch = async (query) => {
    // "ab" is artificially slow
    const delay = query === 'ab' ? 200 : 50;
    await new Promise((resolve) => setTimeout(resolve, delay));
    return [`Result for: ${query}`];
  };

  let displayedResults = null;
  const autocomplete = new SearchAutocomplete(mockSearch, (results) => {
    displayedResults = results;
    console.log(`Results displayed: ${JSON.stringify(results)}`);
  });

  // User types quickly
  autocomplete.search('a');
  await new Promise((resolve) => setTimeout(resolve, 20));
  autocomplete.search('ab');
  await new Promise((resolve) => setTimeout(resolve, 20));
  autocomplete.search('abc');

  // Wait for all to complete
  await new Promise((resolve) => setTimeout(resolve, 300));

  console.log(`\nFinal displayed: ${JSON.stringify(displayedResults)}`);
  console.log('Expected: Result for "abc" (last query)');
}

// ============================================
// YET ANOTHER PATTERN: State Updates
// ============================================

/**
 * Multiple async operations updating shared state
 */
class DataAggregator {
  constructor() {
    this.data = {
      users: null,
      posts: null,
      comments: null,
    };
  }

  async loadAll() {
    // Race condition: These all update state independently
    // No coordination or error handling if one fails

    this.loadUsers();
    this.loadPosts();
    this.loadComments();
  }

  async loadUsers() {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 100));
    this.data.users = ['user1', 'user2'];
  }

  async loadPosts() {
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 100));
    this.data.posts = ['post1', 'post2'];
  }

  async loadComments() {
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 100));
    this.data.comments = ['comment1', 'comment2'];
  }
}

// Uncomment to run demonstrations:
// demonstrateRaceCondition();
// demonstrateSearchRace();

module.exports = {
  UserProfileLoader,
  SearchAutocomplete,
  DataAggregator,
};

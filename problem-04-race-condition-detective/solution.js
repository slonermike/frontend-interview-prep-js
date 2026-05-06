/**
 * Problem 04: Race Condition Detective
 *
 * PART 1: RACE CONDITION ANALYSIS
 * ============================================
 *
 * Analyze the race conditions in buggy-code.js and document them below.
 */

// YOUR ANALYSIS HERE:
const raceConditionAnalysis = {
  /**
   * Race Condition #1: [Give it a name]
   */
  raceCondition1: {
    description: `TODO: Describe the race condition`,
    triggerScenario: `TODO: Describe a sequence of events that triggers it`,
    buggyLines: [], // Line numbers in buggy-code.js
    rootCause: `TODO: What is the root cause?`,
  },

  /**
   * Race Condition #2: [Give it a name]
   */
  raceCondition2: {
    description: `TODO: Describe the race condition`,
    triggerScenario: `TODO: Describe a sequence of events that triggers it`,
    buggyLines: [],
    rootCause: `TODO: What is the root cause?`,
  },

  /**
   * Timeline example showing the race
   */
  timeline: `
    TODO: Draw a timeline showing how requests interleave

    Time    Request A (Alice)     Request B (Bob)        UI Shows
    ----    -----------------     ---------------        --------
    0ms     ?                     ?                      ?
  `,

  /**
   * Why is this hard to catch in testing?
   */
  whyHardToTest: `
    TODO: Explain why race conditions are tricky to catch
  `,
};

/**
 * PART 2: THE FIX
 * ============================================
 *
 * Implement a corrected version of UserProfileLoader that:
 * - Always shows data from the MOST RECENTLY REQUESTED user
 * - Ignores responses from outdated/stale requests
 * - Properly manages loading and error states
 *
 * Key insight: You need a way to know if a response is still "relevant"
 * when it arrives.
 */

/**
 * UserProfileLoader loads user data and manages loading state.
 *
 * @param {Function} fetchUser - Async function: (userId) => Promise<User>
 * @param {Function} onUpdate - Callback: (state) => void
 *   state: { loading: boolean, user: object|null, error: string|null }
 *
 * @example
 * const loader = new UserProfileLoader(fetchUser, (state) => {
 *   console.log(state.loading, state.user, state.error);
 * });
 *
 * loader.loadUser('alice');
 * loader.loadUser('bob');  // Bob should be shown, even if Alice loads later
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
    // TODO: Set loading state and fetch user
    // Key challenge: ignore responses from stale requests
  }

  getState() {
    return { ...this.state };
  }
}

/**
 * PART 3: BONUS - Fix SearchAutocomplete
 * ============================================
 *
 * The buggy-code.js also has a SearchAutocomplete class with race conditions.
 * Implement a fixed version below.
 */

/**
 * SearchAutocomplete performs async search and shows results.
 * Results should always correspond to the most recent query.
 *
 * @param {Function} searchFn - Async function: (query) => Promise<Results[]>
 * @param {Function} onResults - Callback: (results) => void
 *
 * @example
 * const search = new SearchAutocomplete(api.search, setResults);
 * search.search('a');    // User types 'a'
 * search.search('ab');   // User types 'b' (now 'ab')
 * search.search('abc');  // User types 'c' (now 'abc')
 * // Only 'abc' results should be shown, even if 'ab' is slow
 */
class SearchAutocomplete {
  constructor(searchFn, onResults) {
    this.searchFn = searchFn;
    this.onResults = onResults;
  }

  async search(query) {
    // TODO: Implement with race condition fix
  }
}

module.exports = {
  raceConditionAnalysis,
  UserProfileLoader,
  SearchAutocomplete,
};

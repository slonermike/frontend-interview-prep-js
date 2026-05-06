/**
 * Problem 08: Debounced Search
 *
 * Implement createDebouncedSearch which wraps a search function with debounce
 * logic, so searchFn is only called after `delay` ms of inactivity.
 *
 * Each call to search() returns a Promise:
 *   - Resolves with searchFn's result if this is the call that fires
 *   - Rejects if superseded by a newer search() call before the timer fires
 *
 * cancel() cancels any pending search and rejects its promise.
 *
 * @param {Function} searchFn - Async function: (query: string) => Promise<any>
 * @param {number} delay - Debounce delay in milliseconds
 * @returns {{ search: Function, cancel: Function }}
 *
 * @example
 * const { search, cancel } = createDebouncedSearch(api.search, 300);
 * const p1 = search('a');    // pending...
 * const p2 = search('ab');   // p1 rejects, p2 is now pending
 * // 300ms of silence → searchFn('ab') fires, p2 resolves
 */
function createDebouncedSearch(searchFn, delay) {
  // TODO: Track the pending timer ID so you can clear it on new searches
  // TODO: Track the reject function of the currently-pending promise so
  //       you can reject it when a newer search supersedes it

  function search(query) {
    // TODO: Cancel any pending search, then set up a new debounced search
    // Return a Promise that resolves/rejects based on the outcome
  }

  function cancel() {
    // TODO: Clear any pending timer and reject the pending promise
  }

  return { search, cancel };
}

module.exports = { createDebouncedSearch };

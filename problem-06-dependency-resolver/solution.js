/**
 * Problem 06: Dependency Resolver
 *
 * Implement a topological sort with cycle detection.
 * Given a package dependency graph, return packages in install order
 * (all dependencies of a package appear before it in the result).
 *
 * @param {Object} packages - { packageName: [dep1, dep2, ...], ... }
 * @returns {string[]} Packages in valid installation order
 * @throws {Error} If a circular dependency is detected
 *
 * @example
 * resolveDependencies({
 *   'webpack': ['lodash'],
 *   'lodash': [],
 * });
 * // returns ['lodash', 'webpack']
 */
function resolveDependencies(packages) {
  // TODO: Implement topological sort using DFS
  //
  // You'll need to track:
  // 1. Packages that are fully resolved (added to result)
  // 2. Packages currently being visited (in the current DFS path)
  //
  // Algorithm outline:
  // - For each package, call a recursive `visit(pkg)` function
  // - In visit(pkg):
  //   - If pkg is in "currently visiting" set → CYCLE DETECTED, throw Error
  //   - If pkg is already "done" → return (already in result)
  //   - Mark pkg as "currently visiting"
  //   - Recursively visit each of pkg's dependencies
  //   - Mark pkg as "done", remove from "currently visiting"
  //   - Add pkg to result

  return [];
}

module.exports = { resolveDependencies };

# Problem 06: Dependency Resolver

## Difficulty: Hard | Time Target: 30-35 minutes

---

## Context

Package managers (npm, yarn) must install packages in the correct order — a package's dependencies must be installed before the package itself. Your task is to implement the core algorithm that determines this order given a dependency graph.

This is a classic **topological sort** problem, with the added requirement of detecting **circular dependencies** (which would make installation impossible).

---

## Problem Statement

Implement `resolveDependencies(packages)` that:

1. **Returns packages in install order**: Dependencies must appear before the packages that depend on them
2. **Detects circular dependencies**: Throws an `Error` if a cycle exists
3. **Handles diamond dependencies**: If multiple packages depend on the same package, that package appears only once in the output
4. **Includes all packages**: Every package in the input appears exactly once in the output

### Function Signature

```javascript
/**
 * Resolves the installation order for a set of packages.
 *
 * @param {Object} packages - Map of package name to its direct dependencies
 *   Example: { 'webpack': ['lodash', 'acorn'], 'lodash': [], 'acorn': [] }
 *
 * @returns {string[]} Package names in valid installation order (dependencies first)
 *
 * @throws {Error} If a circular dependency is detected
 */
function resolveDependencies(packages)
```

---

## Examples

### Example 1: Linear Chain

```javascript
const packages = {
  'webpack': ['lodash'],
  'lodash': [],
};

resolveDependencies(packages);
// ['lodash', 'webpack']  ← lodash must be installed before webpack
```

### Example 2: Diamond Dependency

```javascript
const packages = {
  'app':    ['react', 'lodash'],
  'react':  ['lodash'],
  'lodash': [],
};

resolveDependencies(packages);
// ['lodash', 'react', 'app']  ← lodash appears once, used by both
```

### Example 3: Circular Dependency

```javascript
const packages = {
  'a': ['b'],
  'b': ['c'],
  'c': ['a'],  // ← circular!
};

resolveDependencies(packages);
// throws Error (message should mention the cycle)
```

### Example 4: No Dependencies

```javascript
const packages = {
  'react':   [],
  'vue':     [],
  'angular': [],
};

resolveDependencies(packages);
// Any order is valid: ['react', 'vue', 'angular'], ['vue', 'angular', 'react'], etc.
```

### Example 5: Complex Graph

```javascript
const packages = {
  'app':     ['ui-lib', 'utils'],
  'ui-lib':  ['react', 'utils'],
  'react':   ['js-tokens'],
  'utils':   ['lodash'],
  'lodash':  [],
  'js-tokens': [],
};

// One valid order: ['js-tokens', 'react', 'lodash', 'utils', 'ui-lib', 'app']
// Another valid:   ['lodash', 'utils', 'js-tokens', 'react', 'ui-lib', 'app']
```

---

## Constraints

- Package names are non-empty strings
- A package's dependency list may be empty (`[]`)
- All dependencies listed in a package's array exist as keys in `packages`
- The input always has at least one package
- There is no limit on the number of packages

---

## Success Criteria

1. **Correctness**: For every package in the result, all its dependencies appear earlier in the array
2. **Cycle detection**: Any circular dependency causes an `Error` to be thrown
3. **Completeness**: Every package in the input appears exactly once in the output
4. **Diamond handling**: Shared dependencies are deduplicated automatically

---

## Algorithm Hint

This problem is a classic **topological sort** using **DFS (depth-first search)**:

1. For each unvisited node, recursively visit its dependencies first
2. After visiting all dependencies, add the current node to the result
3. Track nodes "in progress" (in the current call stack) to detect cycles

---

## Testing Your Solution

```bash
yarn test:6
```

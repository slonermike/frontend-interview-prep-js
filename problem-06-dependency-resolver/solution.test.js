const { resolveDependencies } = require('./solution');

// Helper: verify that in the result array, all deps of `pkg` appear before `pkg`
function verifyOrder(result, packages) {
  for (const pkg of result) {
    const deps = packages[pkg] || [];
    for (const dep of deps) {
      const pkgIndex = result.indexOf(pkg);
      const depIndex = result.indexOf(dep);
      if (depIndex === -1 || depIndex >= pkgIndex) {
        return false;
      }
    }
  }
  return true;
}

describe('Problem 06: Dependency Resolver', () => {
  // ============================================
  // BASIC FUNCTIONALITY
  // ============================================

  describe('Basic Functionality', () => {
    test('single package with no dependencies', () => {
      const packages = { 'lodash': [] };
      const result = resolveDependencies(packages);
      expect(result).toEqual(['lodash']);
    });

    test('returns an array', () => {
      const result = resolveDependencies({ 'a': [] });
      expect(Array.isArray(result)).toBe(true);
    });

    test('linear chain: b depends on a', () => {
      const packages = {
        'b': ['a'],
        'a': [],
      };
      const result = resolveDependencies(packages);
      expect(result.indexOf('a')).toBeLessThan(result.indexOf('b'));
    });

    test('linear chain: c depends on b depends on a', () => {
      const packages = {
        'c': ['b'],
        'b': ['a'],
        'a': [],
      };
      const result = resolveDependencies(packages);
      expect(result.indexOf('a')).toBeLessThan(result.indexOf('b'));
      expect(result.indexOf('b')).toBeLessThan(result.indexOf('c'));
    });

    test('all packages are present in result', () => {
      const packages = {
        'webpack': ['lodash'],
        'lodash': [],
        'babel': ['core-js'],
        'core-js': [],
      };
      const result = resolveDependencies(packages);
      expect(result).toHaveLength(4);
      expect(result).toContain('webpack');
      expect(result).toContain('lodash');
      expect(result).toContain('babel');
      expect(result).toContain('core-js');
    });

    test('no package appears more than once in result', () => {
      const packages = {
        'a': ['b', 'c'],
        'b': ['c'],
        'c': [],
      };
      const result = resolveDependencies(packages);
      const unique = new Set(result);
      expect(unique.size).toBe(result.length);
    });
  });

  // ============================================
  // ORDERING CORRECTNESS
  // ============================================

  describe('Ordering Correctness', () => {
    test('all dependencies appear before their dependents', () => {
      const packages = {
        'app':    ['react', 'lodash'],
        'react':  ['lodash'],
        'lodash': [],
      };
      const result = resolveDependencies(packages);
      expect(verifyOrder(result, packages)).toBe(true);
    });

    test('diamond dependency: shared dep appears only once', () => {
      const packages = {
        'app':    ['react', 'lodash'],
        'react':  ['lodash'],
        'lodash': [],
      };
      const result = resolveDependencies(packages);
      const lodashCount = result.filter((p) => p === 'lodash').length;
      expect(lodashCount).toBe(1);
    });

    test('diamond: lodash before react, react before app', () => {
      const packages = {
        'app':    ['react', 'lodash'],
        'react':  ['lodash'],
        'lodash': [],
      };
      const result = resolveDependencies(packages);
      expect(result.indexOf('lodash')).toBeLessThan(result.indexOf('react'));
      expect(result.indexOf('react')).toBeLessThan(result.indexOf('app'));
    });

    test('independent packages can appear in any order', () => {
      const packages = {
        'react':   [],
        'vue':     [],
        'angular': [],
      };
      const result = resolveDependencies(packages);
      expect(result).toHaveLength(3);
      expect(result).toContain('react');
      expect(result).toContain('vue');
      expect(result).toContain('angular');
    });

    test('complex graph is resolved correctly', () => {
      const packages = {
        'app':       ['ui-lib', 'utils'],
        'ui-lib':    ['react', 'utils'],
        'react':     ['js-tokens'],
        'utils':     ['lodash'],
        'lodash':    [],
        'js-tokens': [],
      };
      const result = resolveDependencies(packages);
      expect(result).toHaveLength(6);
      expect(verifyOrder(result, packages)).toBe(true);
    });
  });

  // ============================================
  // CIRCULAR DEPENDENCY DETECTION
  // ============================================

  describe('Circular Dependency Detection', () => {
    test('throws Error for self-dependency (a depends on a)', () => {
      const packages = { 'a': ['a'] };
      expect(() => resolveDependencies(packages)).toThrow(Error);
    });

    test('throws Error for simple cycle (a → b → a)', () => {
      const packages = {
        'a': ['b'],
        'b': ['a'],
      };
      expect(() => resolveDependencies(packages)).toThrow(Error);
    });

    test('throws Error for longer cycle (a → b → c → a)', () => {
      const packages = {
        'a': ['b'],
        'b': ['c'],
        'c': ['a'],
      };
      expect(() => resolveDependencies(packages)).toThrow(Error);
    });

    test('throws Error when cycle is nested in a larger graph', () => {
      const packages = {
        'root': ['a'],
        'a':    ['b'],
        'b':    ['c'],
        'c':    ['b'],  // cycle between b and c
      };
      expect(() => resolveDependencies(packages)).toThrow(Error);
    });

    test('does NOT throw for valid graph that looks like it might cycle', () => {
      // Diamond: not a cycle
      const packages = {
        'a': ['b', 'c'],
        'b': ['d'],
        'c': ['d'],
        'd': [],
      };
      expect(() => resolveDependencies(packages)).not.toThrow();
    });
  });

  // ============================================
  // EDGE CASES
  // ============================================

  describe('Edge Cases', () => {
    test('single package with multiple direct dependencies', () => {
      const packages = {
        'app': ['a', 'b', 'c'],
        'a': [],
        'b': [],
        'c': [],
      };
      const result = resolveDependencies(packages);
      expect(result.indexOf('a')).toBeLessThan(result.indexOf('app'));
      expect(result.indexOf('b')).toBeLessThan(result.indexOf('app'));
      expect(result.indexOf('c')).toBeLessThan(result.indexOf('app'));
    });

    test('large graph resolves correctly', () => {
      // Build a linear chain of 20 packages
      const packages = {};
      for (let i = 0; i < 20; i++) {
        packages[`pkg-${i}`] = i > 0 ? [`pkg-${i - 1}`] : [];
      }

      const result = resolveDependencies(packages);
      expect(result).toHaveLength(20);
      expect(verifyOrder(result, packages)).toBe(true);
    });

    test('packages with no deps come before packages with deps', () => {
      const packages = {
        'top': ['mid'],
        'mid': ['base'],
        'base': [],
      };
      const result = resolveDependencies(packages);
      expect(result[0]).toBe('base');
      expect(result[result.length - 1]).toBe('top');
    });
  });
});

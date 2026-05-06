# Hints for Problem 06: Dependency Resolver

Try to solve the problem on your own first! Only look at hints if you're stuck.

---

## Hint 1: Recognizing the Algorithm

<details>
<summary>Click to reveal</summary>

This is a **topological sort** problem — ordering nodes in a directed acyclic graph (DAG) such that all edges point "forward" (no node appears before its prerequisites).

The key insight: **dependencies must appear before the packages that need them**.

If you're unfamiliar with topological sort, it's a fundamental graph algorithm worth knowing cold for interviews.

</details>

---

## Hint 2: DFS Approach

<details>
<summary>Click to reveal</summary>

The most common approach for topological sort is **post-order DFS**:

1. Visit a node
2. Recursively visit all its dependencies first
3. **After** all dependencies are done, add the current node to the result

This naturally produces the correct order because a node only gets added once all its prerequisites are already in the result.

```
visit('webpack'):
  visit('lodash'):
    no dependencies
    add 'lodash' to result   → result: ['lodash']
  all webpack deps done
  add 'webpack' to result  → result: ['lodash', 'webpack']
```

</details>

---

## Hint 3: Tracking State for Each Node

<details>
<summary>Click to reveal</summary>

You need to track two distinct states for each package:

1. **`done`** — fully processed and added to the result (skip if visited again)
2. **`inProgress`** — currently being visited in this DFS path (a second visit means a cycle!)

```javascript
const done = new Set();
const inProgress = new Set();

function visit(pkg) {
  if (inProgress.has(pkg)) throw new Error(`Circular dependency: ${pkg}`);
  if (done.has(pkg)) return;

  inProgress.add(pkg);
  for (const dep of packages[pkg] || []) {
    visit(dep);
  }
  inProgress.delete(pkg);
  done.add(pkg);
  result.push(pkg);
}
```

</details>

---

## Hint 4: Complete Structure

<details>
<summary>Click to reveal</summary>

```javascript
function resolveDependencies(packages) {
  const result = [];
  const done = new Set();
  const inProgress = new Set();

  function visit(pkg) {
    if (inProgress.has(pkg)) {
      throw new Error(`Circular dependency detected involving: ${pkg}`);
    }
    if (done.has(pkg)) return;

    inProgress.add(pkg);
    for (const dep of packages[pkg] || []) {
      visit(dep);
    }
    inProgress.delete(pkg);
    done.add(pkg);
    result.push(pkg);
  }

  for (const pkg of Object.keys(packages)) {
    visit(pkg);
  }

  return result;
}
```

</details>

---

## Hint 5: Why Two Sets Instead of One?

<details>
<summary>Click to reveal</summary>

Using a single `visited` Set can't distinguish between:
- "I'm currently visiting this node" (cycle)
- "I already finished this node" (safe to skip)

With one set, a diamond dependency (`a → b`, `a → c`, `b → c`, `c → [...]`) would falsely look like a cycle when `c` is encountered from both `b` and `c`'s paths.

The two-set approach ("grey/black" coloring in classic DFS) handles this correctly:
- **Grey** = `inProgress` = currently in the call stack → cycle if seen again
- **Black** = `done` = fully processed → safe to skip

</details>

---

## Common Mistakes

1. **Using a single "visited" Set**: Correctly detecting cycles requires distinguishing "in progress" from "done".

2. **Forgetting to remove from `inProgress` after recursion**: Must `inProgress.delete(pkg)` after visiting all deps, before adding to `done`.

3. **Not visiting all packages**: Must iterate over `Object.keys(packages)` at the top level to handle packages that no one depends on.

4. **Order of operations**: Add to `result` AFTER visiting all dependencies, not before.

5. **Pushing duplicates**: The `done` Set prevents a node from being added to `result` twice (crucial for diamond dependencies).

---

## Testing Your Understanding

1. What would happen if you forgot to delete from `inProgress` after recursion? Give an example where it breaks.
2. Why does the algorithm naturally handle diamond dependencies without special logic?
3. What's the time complexity of this solution? (Think: how many times does each package get visited?)
4. Could you implement this iteratively (without recursion)? What data structure would you use?

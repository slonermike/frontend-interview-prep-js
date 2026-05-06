# Hints for Problem 02: LRU Cache

Try to solve the problem on your own first! Only look at hints if you're stuck.

---

## Hint 1: The Classic Approach vs. JavaScript Shortcut

<details>
<summary>Click to reveal</summary>

**Classic Approach (any language):**
- Use a HashMap for O(1) key lookup
- Use a Doubly Linked List for O(1) ordering operations
- HashMap points to linked list nodes
- Move nodes to head on access, remove from tail on eviction

**JavaScript Shortcut:**
- `Map` already maintains insertion order!
- You can leverage this property for a simpler solution
- Think about what happens when you `delete` then `set` the same key

</details>

---

## Hint 2: Map's Insertion Order Property

<details>
<summary>Click to reveal</summary>

```javascript
const map = new Map();
map.set('a', 1);
map.set('b', 2);
map.set('c', 3);

// Iteration is in insertion order
for (const [key, value] of map) {
  console.log(key); // 'a', 'b', 'c'
}

// map.keys().next() gives the FIRST (oldest) key
console.log(map.keys().next().value); // 'a'
```

This means:
- First item in iteration = Least recently used
- Last item in iteration = Most recently used

</details>

---

## Hint 3: Moving an Item to "Most Recent"

<details>
<summary>Click to reveal</summary>

To make a key the most recently used, you need to move it to the end of the Map's internal order.

The trick: **delete and re-add it!**

```javascript
const map = new Map();
map.set('a', 1);
map.set('b', 2);

// Move 'a' to most recent
const value = map.get('a');
map.delete('a');
map.set('a', value);

// Now iteration order is: 'b', 'a'
```

This is O(1) for both delete and set operations.

</details>

---

## Hint 4: Finding the Least Recently Used Key

<details>
<summary>Click to reveal</summary>

The LRU key is the first one in the Map's iteration order:

```javascript
// Get the first (oldest/LRU) key
const lruKey = map.keys().next().value;

// Delete it
map.delete(lruKey);
```

This is O(1) - the iterator immediately gives you the first element.

</details>

---

## Hint 5: Basic Structure

<details>
<summary>Click to reveal</summary>

```javascript
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) {
      return undefined;
    }

    // Move to most recent
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);

    return value;
  }

  put(key, value) {
    // If key exists, delete it first (will re-add at end)
    // Then add the new key-value
    // If over capacity, evict LRU
  }

  size() {
    return this.cache.size;
  }

  clear() {
    this.cache.clear();
  }
}
```

</details>

---

## Hint 6: The Put Method Logic

<details>
<summary>Click to reveal</summary>

```javascript
put(key, value) {
  // If key already exists, we need to:
  // 1. Delete it (so we can re-add at end for recency)
  if (this.cache.has(key)) {
    this.cache.delete(key);
  }

  // 2. Add the key-value pair (at end = most recent)
  this.cache.set(key, value);

  // 3. If over capacity, evict LRU (first item)
  if (this.cache.size > this.capacity) {
    const lruKey = this.cache.keys().next().value;
    this.cache.delete(lruKey);
  }
}
```

Note: We check AFTER adding, not before. This handles the case where we're updating an existing key (size doesn't change).

</details>

---

## Hint 7: Edge Case - Falsy Values

<details>
<summary>Click to reveal</summary>

Be careful with falsy values! This is wrong:

```javascript
get(key) {
  const value = this.cache.get(key);
  if (!value) return undefined;  // WRONG! Breaks for 0, '', false, null
  // ...
}
```

Use `has()` to check existence:

```javascript
get(key) {
  if (!this.cache.has(key)) {
    return undefined;
  }
  // Now we know the key exists, even if value is falsy
  const value = this.cache.get(key);
  // ...
}
```

</details>

---

## Common Mistakes

1. **Using array index for ordering**: Arrays have O(n) operations for removing from middle

2. **Not updating recency on put() for existing keys**: If you update an existing key, it should become most recently used

3. **Checking capacity before handling existing key**: You might evict when you should just update

4. **Forgetting to move to recent on get()**: Reading a value should update its recency

5. **Using if(!value) for existence check**: Fails for falsy values like `0`, `null`, `false`

6. **Not returning the value from get()**: Remember to return after moving to recent!

---

## Testing Your Understanding

Before looking at the full solution, make sure you can answer:

1. Why is Map better than Object for this use case?
2. How does delete + set give us O(1) "move to end"?
3. Why do we check capacity AFTER adding, not before?
4. What's the time complexity of `map.keys().next().value`?

---

## Alternative: Classic Doubly-Linked List Approach

<details>
<summary>Click to reveal (for learning)</summary>

If you want to implement the "proper" approach (useful for other languages):

```javascript
class Node {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map(); // key -> Node

    // Dummy head and tail for easier insertion/deletion
    this.head = new Node(null, null);
    this.tail = new Node(null, null);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  // Remove node from list
  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  // Add node right before tail (most recent)
  _addToEnd(node) {
    node.prev = this.tail.prev;
    node.next = this.tail;
    this.tail.prev.next = node;
    this.tail.prev = node;
  }

  get(key) {
    if (!this.map.has(key)) return undefined;

    const node = this.map.get(key);
    this._remove(node);
    this._addToEnd(node);
    return node.value;
  }

  put(key, value) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.value = value;
      this._remove(node);
      this._addToEnd(node);
    } else {
      const node = new Node(key, value);
      this.map.set(key, node);
      this._addToEnd(node);

      if (this.map.size > this.capacity) {
        const lru = this.head.next;
        this._remove(lru);
        this.map.delete(lru.key);
      }
    }
  }
}
```

This is more code but demonstrates understanding of linked lists!

</details>

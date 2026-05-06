# Hints for Problem 07: Memory Leak Hunt

Try to solve the problem on your own first! Only look at hints if you're stuck.

---

## Hint 1: Identifying the Bugs

<details>
<summary>Click to reveal the three root causes</summary>

**Bug 1 — ComponentManager**: The constructor calls `emitter.on(event, handler)` twice, but `destroy()` does nothing. The fix: `destroy()` must call `emitter.off(event, handler)` to remove each listener. You must pass the **same function reference** that was originally attached.

**Bug 2 — PollingService**: `setInterval()` returns an ID, but it's discarded. The fix: store it as `this.intervalId = setInterval(...)`, then call `clearInterval(this.intervalId)` in `stop()`.

**Bug 3 — ResponseCache**: The cache uses a plain object `{}` and never enforces `maxSize`. The fix: use a `Map` (which maintains insertion order) and check before adding a new key whether you've hit the limit.

</details>

---

## Hint 2: Fixing ComponentManager

<details>
<summary>Click to reveal</summary>

The key requirement: you need to pass the **exact same function reference** to `removeEventListener`/`off` that you passed to `addEventListener`/`on`.

That's why you store the handlers as instance properties (`this.handleData`, `this.handleError`):

```javascript
constructor(emitter) {
  this.emitter = emitter;
  this.receivedData = [];

  this.handleData = (data) => { this.receivedData.push(data); };
  this.handleError = (err) => { console.error(err); };

  this.emitter.on('data', this.handleData);
  this.emitter.on('error', this.handleError);
}

destroy() {
  this.emitter.off('data', this.handleData);
  this.emitter.off('error', this.handleError);
}
```

If you used `emitter.off('data', (data) => {...})`, that would create a **new** function reference and the listener would not be removed.

</details>

---

## Hint 3: Fixing PollingService

<details>
<summary>Click to reveal</summary>

`setInterval` returns a numeric ID that you can pass to `clearInterval`:

```javascript
constructor(checkFn, interval) {
  this.checkFn = checkFn;
  this.callCount = 0;

  this.intervalId = setInterval(() => {
    this.callCount++;
    this.checkFn();
  }, interval);
}

stop() {
  clearInterval(this.intervalId);
}
```

Calling `clearInterval` with `undefined` or `null` is safe (does nothing), so you don't need to guard against calling `stop()` multiple times.

</details>

---

## Hint 4: Fixing BoundedCache with Map

<details>
<summary>Click to reveal</summary>

`Map` maintains **insertion order**, so `map.keys().next().value` always gives you the oldest entry.

The eviction logic when adding a new key:

```javascript
set(key, value) {
  if (this.cache.has(key)) {
    // Updating an existing key — just update the value
    this.cache.set(key, value);
    return;
  }

  // New key: evict oldest if at capacity
  if (this.cache.size >= this.maxSize) {
    const oldestKey = this.cache.keys().next().value;
    this.cache.delete(oldestKey);
  }

  this.cache.set(key, value);
}
```

</details>

---

## Common Mistakes

### ComponentManager
1. **Calling `emitter.removeAllListeners()`**: This removes ALL listeners on the emitter, not just yours — could break other components.
2. **Defining a new function in `destroy()`**: `emitter.off('data', (d) => {...})` won't work — the new function isn't the same reference.

### PollingService
1. **Forgetting to store `this.intervalId`**: Without it, `stop()` has nothing to clear.
2. **Using `setTimeout` instead of `setInterval`**: `setTimeout` only fires once.

### BoundedCache
1. **Using a plain object**: Plain objects don't guarantee iteration order (though in practice V8 does maintain insertion order for string keys, it's not spec-guaranteed pre-ES2015).
2. **Checking `size > maxSize` instead of `size >= maxSize`**: Check before inserting: `if (this.cache.size >= this.maxSize)`.
3. **Evicting the NEWEST entry instead of OLDEST**: `Map.keys().next().value` gives the FIRST (oldest) key — that's what you want.

---

## Testing Your Understanding

1. Why does the ComponentManager bug prevent garbage collection? Who holds a reference to whom?
2. What would happen in a single-page app if every page navigation created a PollingService without ever calling stop()?
3. Why is Map preferred over a plain object for the BoundedCache fix? (Consider edge cases with keys like `'constructor'` or `'__proto__'`.)
4. What's the difference between FIFO eviction (what we implemented) and LRU eviction (Problem 02)?

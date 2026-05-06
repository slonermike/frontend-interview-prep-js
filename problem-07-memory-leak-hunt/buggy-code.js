/**
 * BUGGY CODE - DO NOT MODIFY THIS FILE
 *
 * This file contains three classes with memory leaks.
 * Your task is to:
 * 1. Identify what's wrong with each class
 * 2. Explain the memory leak
 * 3. Write fixed versions in solution.js
 */

const EventEmitter = require('events');

// ============================================
// BUG #1: Event Listener Leak
// ============================================

/**
 * ComponentManager manages a component's event subscriptions.
 *
 * Expected behavior:
 * - Constructor attaches listeners for 'data' and 'error' events
 * - destroy() removes those listeners to prevent memory leaks
 *
 * Reported bug: After calling destroy(), the component still
 * receives events and the emitter's listener count never drops.
 * Every destroyed component leaks two listener references.
 */
class ComponentManager {
  constructor(emitter) {
    this.emitter = emitter;
    this.receivedData = [];

    this.handleData = (data) => {
      this.receivedData.push(data);
    };

    this.handleError = (err) => {
      console.error('Component error:', err);
    };

    // Attach listeners
    this.emitter.on('data', this.handleData);
    this.emitter.on('error', this.handleError);
  }

  destroy() {
    // BUG: Listeners are never removed!
    // The emitter still holds references to handleData and handleError,
    // which in turn hold a reference to `this`.
    // This prevents the ComponentManager from being garbage collected.
  }
}

// ============================================
// BUG #2: Interval Leak
// ============================================

/**
 * PollingService periodically calls a check function.
 *
 * Expected behavior:
 * - Constructor starts calling checkFn every `interval` milliseconds
 * - stop() halts the polling
 *
 * Reported bug: Calling stop() has no effect — the interval
 * continues to fire indefinitely. In a SPA, unmounting a component
 * that uses PollingService will leak the interval.
 */
class PollingService {
  constructor(checkFn, interval) {
    this.checkFn = checkFn;
    this.callCount = 0;

    // BUG: The interval ID is not stored anywhere!
    // There's no way to clear this interval later.
    setInterval(() => {
      this.callCount++;
      this.checkFn();
    }, interval);
  }

  stop() {
    // BUG: Can't clear the interval because we don't have its ID.
    // This does nothing.
  }

  getCallCount() {
    return this.callCount;
  }
}

// ============================================
// BUG #3: Unbounded Cache Growth
// ============================================

/**
 * ResponseCache stores API responses to avoid redundant fetches.
 *
 * Expected behavior:
 * - Stores key-value pairs up to maxSize entries
 * - When full, evicts the oldest entry to make room
 *
 * Reported bug: The cache grows indefinitely. After many requests,
 * memory usage climbs until the page crashes. The maxSize parameter
 * is accepted but never enforced.
 */
class ResponseCache {
  constructor(maxSize = 100) {
    // BUG: maxSize is stored but never checked during set()
    this.maxSize = maxSize;
    this.cache = {};
  }

  set(key, value) {
    // BUG: Just stores without any size limit enforcement
    this.cache[key] = { value, timestamp: Date.now() };
  }

  get(key) {
    return this.cache[key]?.value;
  }

  get size() {
    return Object.keys(this.cache).length;
  }
}

// ============================================
// DEMONSTRATIONS (showing the bugs)
// ============================================

function demonstrateBugs() {
  const emitter = new EventEmitter();

  // Bug 1: ComponentManager leaks listeners
  console.log('=== Bug 1: Event Listener Leak ===');
  console.log('Listener count before:', emitter.listenerCount('data'));

  const manager = new ComponentManager(emitter);
  console.log('Listener count after create:', emitter.listenerCount('data')); // 1

  manager.destroy();
  console.log('Listener count after destroy:', emitter.listenerCount('data')); // Still 1! Should be 0

  // Bug 2: PollingService leaks interval
  console.log('\n=== Bug 2: Interval Leak ===');
  let pollCount = 0;
  const service = new PollingService(() => pollCount++, 100);
  service.stop(); // Does nothing!

  setTimeout(() => {
    console.log('Poll count after stop() (should be 0):', service.getCallCount());
    // It will keep counting because stop() doesn't work
    process.exit(0);
  }, 350);

  // Bug 3: Unbounded cache
  console.log('\n=== Bug 3: Unbounded Cache ===');
  const cache = new ResponseCache(3); // max 3 entries
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  cache.set('d', 4); // Should evict 'a', but doesn't!
  console.log('Cache size (should be 3):', cache.size); // Shows 4!
}

// Uncomment to run the demonstration:
// demonstrateBugs();

module.exports = { ComponentManager, PollingService, ResponseCache };

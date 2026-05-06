/**
 * Problem 07: Memory Leak Hunt
 *
 * Read buggy-code.js first to understand the bugs.
 * Then implement fixed versions of the three classes below.
 *
 * Each class has a specific memory leak to fix:
 *   ComponentManager  — event listeners not removed on destroy()
 *   PollingService    — interval ID not stored, so stop() can't clear it
 *   BoundedCache      — cache grows without bound despite maxSize param
 */

const EventEmitter = require('events');

// ============================================
// FIX #1: ComponentManager
// ============================================

/**
 * ComponentManager subscribes to events on an emitter.
 * The destroy() method must remove all attached listeners.
 *
 * @param {EventEmitter} emitter - The event emitter to subscribe to
 *
 * Listens to: 'data' and 'error' events
 * destroy(): removes the 'data' and 'error' listeners
 */
class ComponentManager {
  constructor(emitter) {
    this.emitter = emitter;
    this.receivedData = [];

    // TODO: Create handler functions and attach them to the emitter
    // Store references to the handlers so destroy() can remove them

    this.handleData = (data) => {
      this.receivedData.push(data);
    };

    this.handleError = (err) => {
      console.error('Component error:', err);
    };

    // TODO: Attach the handlers to this.emitter
  }

  destroy() {
    // TODO: Remove this.handleData and this.handleError from this.emitter
    // Hint: emitter.off(eventName, handler) removes a specific listener
  }
}

// ============================================
// FIX #2: PollingService
// ============================================

/**
 * PollingService calls checkFn on a repeating interval.
 * The stop() method must halt the polling.
 *
 * @param {Function} checkFn - Function to call periodically
 * @param {number} interval - Milliseconds between calls
 *
 * stop(): stops the interval from firing further
 */
class PollingService {
  constructor(checkFn, interval) {
    this.checkFn = checkFn;
    this.callCount = 0;

    // TODO: Start the interval and STORE the interval ID
    // Hint: this.intervalId = setInterval(...)
  }

  stop() {
    // TODO: Clear the stored interval ID
    // Hint: clearInterval(this.intervalId)
  }

  getCallCount() {
    return this.callCount;
  }
}

// ============================================
// FIX #3: BoundedCache
// ============================================

/**
 * BoundedCache stores key-value pairs up to a maximum size.
 * When the cache is full and a new (non-existing) key is added,
 * the oldest entry is evicted to make room.
 *
 * Eviction policy: FIFO (first-in, first-out)
 *
 * @param {number} maxSize - Maximum number of entries (default: 100)
 *
 * set(key, value): stores value; evicts oldest if at capacity
 * get(key): returns stored value, or undefined if not found
 * size getter: current number of entries
 */
class BoundedCache {
  constructor(maxSize = 100) {
    this.maxSize = maxSize;
    // TODO: Use a Map instead of a plain object
    // Map maintains insertion order, which lets you find the oldest entry easily
  }

  set(key, value) {
    // TODO: Store key-value pair
    // If this is a NEW key and the cache is at capacity, evict the oldest entry first
    // Hint: Map.prototype.keys().next().value gives you the first (oldest) key
  }

  get(key) {
    // TODO: Return the value for key, or undefined if not present
    return undefined;
  }

  get size() {
    // TODO: Return the current number of entries
    return 0;
  }
}

module.exports = { ComponentManager, PollingService, BoundedCache };

const EventEmitter = require('events');
const { ComponentManager, PollingService, BoundedCache } = require('./solution');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Problem 07: Memory Leak Hunt', () => {
  // ============================================
  // COMPONENT MANAGER — Event Listener Leak Fix
  // ============================================

  describe('ComponentManager', () => {
    let emitter;
    let manager;

    beforeEach(() => {
      emitter = new EventEmitter();
      manager = new ComponentManager(emitter);
    });

    describe('Basic Functionality', () => {
      test('attaches data listener on construction', () => {
        expect(emitter.listenerCount('data')).toBe(1);
      });

      test('attaches error listener on construction', () => {
        expect(emitter.listenerCount('error')).toBe(1);
      });

      test('receives data events while active', () => {
        emitter.emit('data', { id: 1 });
        emitter.emit('data', { id: 2 });
        expect(manager.receivedData).toEqual([{ id: 1 }, { id: 2 }]);
      });
    });

    describe('The Fix: destroy() removes listeners', () => {
      test('data listener count is 0 after destroy()', () => {
        manager.destroy();
        expect(emitter.listenerCount('data')).toBe(0);
      });

      test('error listener count is 0 after destroy()', () => {
        manager.destroy();
        expect(emitter.listenerCount('error')).toBe(0);
      });

      test('data events do not fire handler after destroy()', () => {
        emitter.emit('data', { id: 1 });
        manager.destroy();
        emitter.emit('data', { id: 2 }); // should be ignored
        expect(manager.receivedData).toEqual([{ id: 1 }]);
      });

      test('multiple managers on same emitter: destroy only removes own listeners', () => {
        const manager2 = new ComponentManager(emitter);
        expect(emitter.listenerCount('data')).toBe(2);

        manager.destroy();
        expect(emitter.listenerCount('data')).toBe(1);

        manager2.destroy();
        expect(emitter.listenerCount('data')).toBe(0);
      });

      test('destroy() is safe to call multiple times', () => {
        expect(() => {
          manager.destroy();
          manager.destroy();
        }).not.toThrow();
      });
    });
  });

  // ============================================
  // POLLING SERVICE — Interval Leak Fix
  // ============================================

  describe('PollingService', () => {
    describe('Basic Functionality', () => {
      test('calls checkFn at the given interval', async () => {
        const checkFn = jest.fn();
        const service = new PollingService(checkFn, 30);

        await delay(100);
        service.stop();

        expect(checkFn).toHaveBeenCalled();
        expect(service.getCallCount()).toBeGreaterThanOrEqual(2);
      });

      test('tracks call count correctly', async () => {
        const checkFn = jest.fn();
        const service = new PollingService(checkFn, 30);

        await delay(80);
        service.stop();

        expect(service.getCallCount()).toBe(checkFn.mock.calls.length);
      });
    });

    describe('The Fix: stop() clears the interval', () => {
      test('checkFn stops being called after stop()', async () => {
        const checkFn = jest.fn();
        const service = new PollingService(checkFn, 30);

        await delay(70); // let it fire a couple times
        service.stop();
        const countAtStop = service.getCallCount();

        await delay(100); // wait additional time
        expect(service.getCallCount()).toBe(countAtStop); // no more calls
      });

      test('stop() is safe to call when already stopped', async () => {
        const service = new PollingService(jest.fn(), 50);
        service.stop();
        expect(() => service.stop()).not.toThrow();
      });

      test('checkFn is not called after stop() even with long wait', async () => {
        const checkFn = jest.fn();
        const service = new PollingService(checkFn, 200);

        // Stop immediately before any calls
        service.stop();
        await delay(300);

        expect(checkFn).not.toHaveBeenCalled();
      });
    });
  });

  // ============================================
  // BOUNDED CACHE — Unbounded Growth Fix
  // ============================================

  describe('BoundedCache', () => {
    describe('Basic Functionality', () => {
      test('stores and retrieves a value', () => {
        const cache = new BoundedCache(10);
        cache.set('key', 'value');
        expect(cache.get('key')).toBe('value');
      });

      test('returns undefined for missing keys', () => {
        const cache = new BoundedCache(10);
        expect(cache.get('missing')).toBeUndefined();
      });

      test('tracks size correctly', () => {
        const cache = new BoundedCache(10);
        expect(cache.size).toBe(0);
        cache.set('a', 1);
        expect(cache.size).toBe(1);
        cache.set('b', 2);
        expect(cache.size).toBe(2);
      });

      test('stores various value types', () => {
        const cache = new BoundedCache(10);
        cache.set('null', null);
        cache.set('zero', 0);
        cache.set('false', false);
        cache.set('obj', { x: 1 });

        expect(cache.get('null')).toBeNull();
        expect(cache.get('zero')).toBe(0);
        expect(cache.get('false')).toBe(false);
        expect(cache.get('obj')).toEqual({ x: 1 });
      });
    });

    describe('The Fix: Bounded Size', () => {
      test('size never exceeds maxSize', () => {
        const cache = new BoundedCache(3);
        cache.set('a', 1);
        cache.set('b', 2);
        cache.set('c', 3);
        cache.set('d', 4); // should evict oldest
        expect(cache.size).toBe(3);
      });

      test('oldest entry is evicted when cache is full', () => {
        const cache = new BoundedCache(3);
        cache.set('a', 1);
        cache.set('b', 2);
        cache.set('c', 3);
        cache.set('d', 4); // 'a' should be evicted

        expect(cache.get('a')).toBeUndefined(); // evicted
        expect(cache.get('b')).toBe(2);
        expect(cache.get('c')).toBe(3);
        expect(cache.get('d')).toBe(4);
      });

      test('updating an existing key does not grow the cache', () => {
        const cache = new BoundedCache(3);
        cache.set('a', 1);
        cache.set('b', 2);
        cache.set('c', 3);
        cache.set('a', 99); // update, not insert

        expect(cache.size).toBe(3);
        expect(cache.get('a')).toBe(99);
      });

      test('adding many entries only keeps the most recent maxSize', () => {
        const cache = new BoundedCache(5);
        for (let i = 0; i < 20; i++) {
          cache.set(`key-${i}`, i);
        }
        expect(cache.size).toBe(5);
        // Last 5 entries should be present
        expect(cache.get('key-19')).toBe(19);
        expect(cache.get('key-15')).toBe(15);
        // First entries should be gone
        expect(cache.get('key-0')).toBeUndefined();
        expect(cache.get('key-14')).toBeUndefined();
      });

      test('works with maxSize of 1', () => {
        const cache = new BoundedCache(1);
        cache.set('a', 1);
        cache.set('b', 2);
        expect(cache.size).toBe(1);
        expect(cache.get('a')).toBeUndefined();
        expect(cache.get('b')).toBe(2);
      });

      test('default maxSize is 100', () => {
        const cache = new BoundedCache();
        for (let i = 0; i < 100; i++) {
          cache.set(`k${i}`, i);
        }
        expect(cache.size).toBe(100);
        cache.set('overflow', true);
        expect(cache.size).toBe(100);
      });
    });
  });
});

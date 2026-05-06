const { NotificationBatcher, setupButtonHandlers } = require('./solution');

// Helper to create delays
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe('Problem 03: Stale Closure Bug', () => {
  // ============================================
  // NOTIFICATION BATCHER TESTS
  // ============================================

  describe('NotificationBatcher', () => {
    let batcher;

    afterEach(() => {
      if (batcher) {
        batcher.stop();
        batcher = null;
      }
    });

    describe('Basic Functionality', () => {
      test('should call onBatch with notifications after interval', async () => {
        const batches = [];
        batcher = new NotificationBatcher(50, (notifications) => {
          batches.push([...notifications]);
        });

        batcher.add({ id: 1 });
        batcher.add({ id: 2 });

        await delay(70);

        expect(batches.length).toBe(1);
        expect(batches[0]).toEqual([{ id: 1 }, { id: 2 }]);
      });

      test('should not call onBatch if no pending notifications', async () => {
        const batches = [];
        batcher = new NotificationBatcher(50, (notifications) => {
          batches.push([...notifications]);
        });

        await delay(70);

        expect(batches.length).toBe(0);
      });

      test('should process multiple batches', async () => {
        const batches = [];
        batcher = new NotificationBatcher(50, (notifications) => {
          batches.push([...notifications]);
        });

        batcher.add({ id: 1 });
        await delay(70);

        batcher.add({ id: 2 });
        await delay(70);

        expect(batches.length).toBe(2);
        expect(batches[0]).toEqual([{ id: 1 }]);
        expect(batches[1]).toEqual([{ id: 2 }]);
      });
    });

    describe('The Core Bug Fix: Array Independence', () => {
      test('modifying the received array should not affect future batches', async () => {
        const batches = [];
        let batchCount = 0;
        batcher = new NotificationBatcher(50, (notifications) => {
          batchCount++;
          batches.push(notifications); // Store reference directly
          if (batchCount === 1) {
            notifications.push({ id: 'injected' }); // Only modify first batch
          }
        });

        batcher.add({ id: 1 });
        await delay(70);

        batcher.add({ id: 2 });
        await delay(70);

        // First batch should have original notification + injected one
        expect(batches[0]).toContainEqual({ id: 1 });
        expect(batches[0]).toContainEqual({ id: 'injected' });

        // Second batch should NOT have the injected notification from batch 1
        expect(batches[1]).toEqual([{ id: 2 }]);
      });

      test('stored batch references should not change after processing', async () => {
        const batches = [];
        batcher = new NotificationBatcher(50, (notifications) => {
          batches.push(notifications);
        });

        batcher.add({ id: 1 });
        batcher.add({ id: 2 });
        await delay(70);

        const firstBatchSnapshot = [...batches[0]];

        batcher.add({ id: 3 });
        await delay(70);

        // First batch should still have only its original notifications
        expect(batches[0]).toEqual(firstBatchSnapshot);
      });

      test('clearing internal pending should not affect already-passed batch', async () => {
        let receivedBatch;
        batcher = new NotificationBatcher(50, (notifications) => {
          receivedBatch = notifications;
        });

        batcher.add({ id: 1 });
        await delay(70);

        // The batch we received should still have the notification
        expect(receivedBatch).toEqual([{ id: 1 }]);

        // Adding more should not affect the old batch
        batcher.add({ id: 2 });
        expect(receivedBatch).toEqual([{ id: 1 }]);
      });
    });

    describe('Timing and Ordering', () => {
      test('should batch all notifications added between intervals', async () => {
        const batches = [];
        batcher = new NotificationBatcher(100, (notifications) => {
          batches.push([...notifications]);
        });

        // Add multiple notifications rapidly
        batcher.add({ id: 1 });
        await delay(10);
        batcher.add({ id: 2 });
        await delay(10);
        batcher.add({ id: 3 });

        await delay(120);

        expect(batches.length).toBe(1);
        expect(batches[0]).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
      });

      test('should preserve notification order within batch', async () => {
        const batches = [];
        batcher = new NotificationBatcher(50, (notifications) => {
          batches.push([...notifications]);
        });

        for (let i = 0; i < 5; i++) {
          batcher.add({ id: i, order: i });
        }

        await delay(70);

        expect(batches[0].map((n) => n.order)).toEqual([0, 1, 2, 3, 4]);
      });
    });

    describe('Stop Functionality', () => {
      test('stop() should prevent further batch processing', async () => {
        const batches = [];
        batcher = new NotificationBatcher(50, (notifications) => {
          batches.push([...notifications]);
        });

        batcher.add({ id: 1 });
        batcher.stop();

        await delay(100);

        expect(batches.length).toBe(0);
      });

      test('stop() should be safe to call multiple times', () => {
        batcher = new NotificationBatcher(50, () => {});

        expect(() => {
          batcher.stop();
          batcher.stop();
          batcher.stop();
        }).not.toThrow();
      });
    });

    describe('Edge Cases', () => {
      test('should handle empty notification objects', async () => {
        const batches = [];
        batcher = new NotificationBatcher(50, (notifications) => {
          batches.push([...notifications]);
        });

        batcher.add({});
        await delay(70);

        expect(batches[0]).toEqual([{}]);
      });

      test('should handle various notification types', async () => {
        const batches = [];
        batcher = new NotificationBatcher(50, (notifications) => {
          batches.push([...notifications]);
        });

        batcher.add('string notification');
        batcher.add(42);
        batcher.add({ complex: { nested: true } });
        batcher.add([1, 2, 3]);
        batcher.add(null);

        await delay(70);

        expect(batches[0]).toEqual([
          'string notification',
          42,
          { complex: { nested: true } },
          [1, 2, 3],
          null,
        ]);
      });

      test('should handle very short intervals', async () => {
        const batches = [];
        batcher = new NotificationBatcher(10, (notifications) => {
          batches.push([...notifications]);
        });

        batcher.add({ id: 1 });
        await delay(30);
        batcher.add({ id: 2 });
        await delay(30);

        expect(batches.length).toBeGreaterThanOrEqual(2);
      });

      test('should handle synchronous onBatch callback', async () => {
        let callCount = 0;
        batcher = new NotificationBatcher(50, (notifications) => {
          callCount++;
          // Synchronous processing
          const processed = notifications.map((n) => ({ ...n, processed: true }));
          return processed;
        });

        batcher.add({ id: 1 });
        await delay(70);

        expect(callCount).toBe(1);
      });
    });

    describe('Production Scenarios', () => {
      test('should handle high volume of notifications', async () => {
        const batches = [];
        batcher = new NotificationBatcher(100, (notifications) => {
          batches.push([...notifications]);
        });

        // Add 100 notifications rapidly
        for (let i = 0; i < 100; i++) {
          batcher.add({ id: i });
        }

        await delay(150);

        expect(batches.length).toBe(1);
        expect(batches[0].length).toBe(100);
      });

      test('should work correctly with async onBatch callback', async () => {
        const batches = [];
        batcher = new NotificationBatcher(50, async (notifications) => {
          await delay(20); // Simulate async processing
          batches.push([...notifications]);
        });

        batcher.add({ id: 1 });
        await delay(100);

        batcher.add({ id: 2 });
        await delay(100);

        expect(batches.length).toBe(2);
        expect(batches[0]).toEqual([{ id: 1 }]);
        expect(batches[1]).toEqual([{ id: 2 }]);
      });
    });
  });

  // ============================================
  // SETUP BUTTON HANDLERS TESTS
  // ============================================

  describe('setupButtonHandlers', () => {
    test('should return correct number of handlers', () => {
      const handlers = setupButtonHandlers(['A', 'B', 'C']);
      expect(handlers.length).toBe(3);
    });

    test('each handler should return its own index', () => {
      const handlers = setupButtonHandlers(['A', 'B', 'C']);

      expect(handlers[0]()).toBe(0);
      expect(handlers[1]()).toBe(1);
      expect(handlers[2]()).toBe(2);
    });

    test('should work with empty array', () => {
      const handlers = setupButtonHandlers([]);
      expect(handlers.length).toBe(0);
    });

    test('should work with single button', () => {
      const handlers = setupButtonHandlers(['Only']);
      expect(handlers[0]()).toBe(0);
    });

    test('should work with many buttons', () => {
      const buttons = Array(100)
        .fill(null)
        .map((_, i) => `Button${i}`);
      const handlers = setupButtonHandlers(buttons);

      for (let i = 0; i < 100; i++) {
        expect(handlers[i]()).toBe(i);
      }
    });

    test('handlers should be independent', () => {
      const handlers = setupButtonHandlers(['A', 'B', 'C']);

      // Call them in different orders
      expect(handlers[2]()).toBe(2);
      expect(handlers[0]()).toBe(0);
      expect(handlers[1]()).toBe(1);
      expect(handlers[2]()).toBe(2);
      expect(handlers[0]()).toBe(0);
    });

    test('should not be affected by calling handlers multiple times', () => {
      const handlers = setupButtonHandlers(['A', 'B']);

      for (let i = 0; i < 10; i++) {
        expect(handlers[0]()).toBe(0);
        expect(handlers[1]()).toBe(1);
      }
    });
  });
});

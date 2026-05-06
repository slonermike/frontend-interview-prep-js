/**
 * BUGGY CODE - DO NOT MODIFY THIS FILE
 *
 * This file contains the buggy implementation for you to analyze.
 * Your task is to:
 * 1. Identify what's wrong
 * 2. Explain why it's wrong
 * 3. Write a fixed version in solution.js
 */

/**
 * NotificationBatcher collects notifications and processes them in batches.
 *
 * Expected behavior:
 * - add() collects notifications
 * - Every `interval` ms, process all pending notifications
 * - Clear pending notifications after processing
 *
 * Reported bug: onBatch sometimes receives empty arrays or duplicate notifications
 */
class NotificationBatcher {
  constructor(interval, onBatch) {
    this.pending = [];
    this.onBatch = onBatch;

    // Process notifications every interval
    this.intervalId = setInterval(() => {
      if (this.pending.length > 0) {
        // Call the callback with pending notifications
        this.onBatch(this.pending);

        // Clear the pending array
        this.pending = [];
      }
    }, interval);
  }

  add(notification) {
    this.pending.push(notification);
  }

  stop() {
    clearInterval(this.intervalId);
  }
}

// ============================================
// EXAMPLE USAGE (demonstrates the bug)
// ============================================

function demonstrateBug() {
  console.log('Starting demonstration...\n');

  const receivedBatches = [];

  const batcher = new NotificationBatcher(100, (notifications) => {
    console.log(`Batch received: ${notifications.length} notifications`);
    receivedBatches.push(notifications);
  });

  // Add notifications
  batcher.add({ id: 1, message: 'Hello' });
  batcher.add({ id: 2, message: 'World' });

  // Wait and check results
  setTimeout(() => {
    console.log('\nAfter 150ms:');
    console.log('Received batches:', receivedBatches.length);

    // The bug: receivedBatches[0] might be empty!
    console.log('First batch contents:', receivedBatches[0]);

    // Add more notifications
    batcher.add({ id: 3, message: 'More' });

    setTimeout(() => {
      console.log('\nAfter 300ms:');
      console.log('Received batches:', receivedBatches.length);

      // Check all batches
      receivedBatches.forEach((batch, i) => {
        console.log(`Batch ${i}: ${batch.length} items`, batch);
      });

      batcher.stop();
    }, 150);
  }, 150);
}

// Uncomment to run the demonstration:
demonstrateBug();

module.exports = { NotificationBatcher };


// ============================================
// ANOTHER BUGGY PATTERN TO ANALYZE
// ============================================

/**
 * This is a separate but related bug pattern.
 * Can you spot what's wrong here too?
 */
class CounterWithCallback {
  constructor(onUpdate) {
    this.count = 0;
    this.onUpdate = onUpdate;

    // Log the count every second
    this.intervalId = setInterval(() => {
      console.log(`Current count: ${this.count}`);
      this.onUpdate(this.count);
    }, 1000);
  }

  increment() {
    this.count++;
  }

  stop() {
    clearInterval(this.intervalId);
  }
}

/**
 * And this one - a classic event handler closure bug:
 */
function setupButtonHandlers(buttons) {
  const handlers = [];

  for (var i = 0; i < buttons.length; i++) {
    handlers.push(() => {
      console.log(`Button ${i} clicked`);
      return i;
    });
  }

  return handlers;
}

// What will this print?
// const handlers = setupButtonHandlers(['A', 'B', 'C']);
// handlers[0](); // ???
// handlers[1](); // ???
// handlers[2](); // ???

module.exports.CounterWithCallback = CounterWithCallback;
module.exports.setupButtonHandlers = setupButtonHandlers;

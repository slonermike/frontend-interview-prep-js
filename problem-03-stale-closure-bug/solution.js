/**
 * Problem 03: Stale Closure Bug
 *
 * PART 1: BUG IDENTIFICATION
 * ============================================
 *
 * Identify the bug in buggy-code.js. Write your answer below:
 *
 * Line(s) with the bug:
 * TODO: Write the line number(s) here
 *
 * What JavaScript behavior causes this issue?
 * TODO: Write your explanation here
 *
 */

// YOUR EXPLANATION HERE:
const bugAnalysis = {
  buggyLines: [], // e.g., [25, 28] - fill in the line numbers

  explanation: `
    TODO: Explain the bug here. Consider:
    - What is a "stale closure"?
    - Why does the callback sometimes see empty arrays?
    - What's the difference between capturing a reference vs. a value?
  `,

  simpleExample: `
    TODO: Write a minimal code example that demonstrates this bug pattern:

    // Example:
    // let value = 1;
    // const callback = () => console.log(value);
    // value = 2;
    // callback(); // What does this print?
  `
};

/**
 * PART 2: THE FIX
 * ============================================
 *
 * Implement a corrected version of NotificationBatcher.
 *
 * Requirements:
 * - Collect notifications via add()
 * - Process all pending notifications every `interval` ms
 * - Call onBatch with the notifications from that batch
 * - Clear pending notifications after processing
 * - The onBatch callback should receive a snapshot of notifications,
 *   not a reference that might change
 */
class NotificationBatcher {
  constructor(interval, onBatch) {
    // TODO: Set up interval to process pending notifications
  }

  add(notification) {
    // TODO: Add notification to pending list
  }

  stop() {
    // TODO: Clear the interval
  }
}

/**
 * PART 3: BONUS - Fix the other bugs
 * ============================================
 *
 * The buggy-code.js file also contains:
 * 1. setupButtonHandlers - classic var vs let closure bug
 *
 * Implement a fixed version below:
 */

/**
 * Creates click handlers for an array of buttons.
 * Each handler should correctly log its own button index.
 *
 * @param {Array} buttons - Array of button elements/identifiers
 * @returns {Function[]} Array of handler functions
 *
 * Example:
 *   const handlers = setupButtonHandlers(['A', 'B', 'C']);
 *   handlers[0](); // Should return 0 and log "Button 0 clicked"
 *   handlers[1](); // Should return 1 and log "Button 1 clicked"
 *   handlers[2](); // Should return 2 and log "Button 2 clicked"
 */
function setupButtonHandlers(buttons) {
  const handlers = [];

  // TODO: Create handlers that each correctly capture their own index
  for (var i = 0; i < buttons.length; i++) {
    handlers.push(() => {
      // TODO: This will have a bug - fix it
      console.log(`Button ${i} clicked`);
      return i;
    });
  }

  return handlers;
}

module.exports = {
  bugAnalysis,
  NotificationBatcher,
  setupButtonHandlers
};

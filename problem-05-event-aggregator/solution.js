/**
 * Problem 05: Event Aggregator
 *
 * Implement an EventAggregator that collects timestamped events
 * and supports sliding-window queries.
 *
 * Methods:
 * - record(eventType)           - Store event with current timestamp
 * - getEvents(eventType, windowMs) - Return events within last windowMs
 * - getCount(eventType, windowMs)  - Count of events within window
 * - cleanup(maxAgeMs)           - Remove events older than maxAgeMs
 * - getEventTypes()             - All unique event types recorded
 *
 * @example
 * const agg = new EventAggregator();
 * agg.record('click');
 * agg.record('click');
 * agg.getCount('click', 1000);  // 2
 */
class EventAggregator {
  constructor() {
    // TODO: Initialize your data structure
    // Hint: What structure lets you store events grouped by type?
    // Hint: Each stored event should have a timestamp field
  }

  /**
   * Records an event of the given type, timestamped to now.
   * @param {string} eventType
   */
  record(eventType) {
    // TODO
  }

  /**
   * Returns all events of the given type within the last windowMs milliseconds.
   * @param {string} eventType
   * @param {number} windowMs - Look back this many ms from now
   * @returns {Array<{timestamp: number}>}
   */
  getEvents(eventType, windowMs) {
    // TODO
  }

  /**
   * Returns the count of events within the sliding window.
   * @param {string} eventType
   * @param {number} windowMs
   * @returns {number}
   */
  getCount(eventType, windowMs) {
    // TODO
  }

  /**
   * Removes events older than maxAgeMs to prevent memory growth.
   * @param {number} maxAgeMs
   */
  cleanup(maxAgeMs) {
    // TODO
  }

  /**
   * Returns all unique event types that have been recorded.
   * @returns {string[]}
   */
  getEventTypes() {
    // TODO
  }
}

module.exports = { EventAggregator };

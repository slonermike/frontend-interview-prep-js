const { EventAggregator } = require('./solution');

describe('Problem 05: Event Aggregator', () => {
  let aggregator;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(0);
    aggregator = new EventAggregator();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // ============================================
  // BASIC FUNCTIONALITY
  // ============================================

  describe('Basic Functionality', () => {
    test('getCount returns 0 for event type never recorded', () => {
      expect(aggregator.getCount('click', 1000)).toBe(0);
    });

    test('getEvents returns empty array for event type never recorded', () => {
      expect(aggregator.getEvents('click', 1000)).toEqual([]);
    });

    test('records a single event and retrieves it', () => {
      aggregator.record('click');
      expect(aggregator.getCount('click', 1000)).toBe(1);
    });

    test('records multiple events of the same type', () => {
      aggregator.record('click');
      aggregator.record('click');
      aggregator.record('click');
      expect(aggregator.getCount('click', 1000)).toBe(3);
    });

    test('getEvents returns objects with timestamp field', () => {
      aggregator.record('play');
      const events = aggregator.getEvents('play', 1000);
      expect(events.length).toBe(1);
      expect(typeof events[0].timestamp).toBe('number');
    });
  });

  // ============================================
  // SLIDING WINDOW BEHAVIOR
  // ============================================

  describe('Sliding Window', () => {
    test('includes events recorded exactly at the window boundary', () => {
      aggregator.record('click'); // t=0
      jest.advanceTimersByTime(500);
      // window of 500ms: event at t=0, now t=500, so age=500ms, barely in window
      expect(aggregator.getCount('click', 500)).toBe(1);
    });

    test('excludes events recorded just before the window', () => {
      aggregator.record('click'); // t=0
      jest.advanceTimersByTime(501); // now t=501
      // window of 500ms: event is 501ms old, just outside
      expect(aggregator.getCount('click', 500)).toBe(0);
    });

    test('returns only events within the window when some are outside', () => {
      aggregator.record('error'); // t=0
      jest.advanceTimersByTime(300);
      aggregator.record('error'); // t=300
      jest.advanceTimersByTime(300); // now t=600

      // 200ms window: only the t=300 event (age=300ms) qualifies... wait
      // at t=600, looking back 400ms => cutoff=200 => only t=300 qualifies
      expect(aggregator.getCount('error', 400)).toBe(1);
      // looking back 700ms => cutoff=-100 => both qualify
      expect(aggregator.getCount('error', 700)).toBe(2);
    });

    test('all events qualify for a very large window', () => {
      aggregator.record('play'); // t=0
      jest.advanceTimersByTime(100);
      aggregator.record('play'); // t=100
      jest.advanceTimersByTime(100);
      aggregator.record('play'); // t=200

      expect(aggregator.getCount('play', 99999)).toBe(3);
    });

    test('no events qualify for a zero-ms window', () => {
      aggregator.record('click'); // t=0
      jest.advanceTimersByTime(1); // advance even 1ms so it's outside 0ms window
      expect(aggregator.getCount('click', 0)).toBe(0);
    });

    test('window narrows as time advances', () => {
      aggregator.record('view'); // t=0
      jest.advanceTimersByTime(50);
      aggregator.record('view'); // t=50
      jest.advanceTimersByTime(50);
      aggregator.record('view'); // t=100
      // now at t=100p({ tim

      expect(aggregator.getCount('view', 110)).toBe(3); // all 3
      jest.advanceTimersByTime(60); // now t=160
      expect(aggregator.getCount('view', 110)).toBe(2); // t=50 and t=100 qualify
      jest.advanceTimersByTime(60); // now t=220
      // cutoff = 220 - 110 = 110. t=0, t=50, t=100 are all < 110 → outside window
      expect(aggregator.getCount('view', 110)).toBe(0);
    });
  });

  // ============================================
  // MULTIPLE EVENT TYPES
  // ============================================

  describe('Multiple Event Types', () => {
    test('different event types are tracked independently', () => {
      aggregator.record('click');
      aggregator.record('click');
      aggregator.record('play');

      expect(aggregator.getCount('click', 1000)).toBe(2);
      expect(aggregator.getCount('play', 1000)).toBe(1);
      expect(aggregator.getCount('pause', 1000)).toBe(0);
    });

    test('window filtering applies independently per type', () => {
      aggregator.record('click'); // t=0
      jest.advanceTimersByTime(400);
      aggregator.record('play'); // t=400
      // now t=400; window of 300ms => cutoff=100

      expect(aggregator.getCount('click', 300)).toBe(0); // t=0 is age 400ms
      expect(aggregator.getCount('play', 300)).toBe(1);  // t=400 is age 0ms
    });

    test('getEventTypes returns all recorded types', () => {
      aggregator.record('play');
      aggregator.record('click');
      aggregator.record('pause');

      const types = aggregator.getEventTypes();
      expect(types).toHaveLength(3);
      expect(types).toContain('play');
      expect(types).toContain('click');
      expect(types).toContain('pause');
    });

    test('getEventTypes returns empty array when nothing recorded', () => {
      expect(aggregator.getEventTypes()).toEqual([]);
    });

    test('getEventTypes does not duplicate types', () => {
      aggregator.record('click');
      aggregator.record('click');
      aggregator.record('click');

      expect(aggregator.getEventTypes()).toHaveLength(1);
      expect(aggregator.getEventTypes()).toContain('click');
    });
  });

  // ============================================
  // CLEANUP
  // ============================================

  describe('Cleanup', () => {
    test('cleanup removes events older than maxAgeMs', () => {
      aggregator.record('click'); // t=0
      jest.advanceTimersByTime(1000); // now t=1000
      aggregator.cleanup(500); // remove events older than 500ms

      expect(aggregator.getCount('click', 9999)).toBe(0);
    });

    test('cleanup does not remove recent events', () => {
      aggregator.record('click'); // t=0
      jest.advanceTimersByTime(200);
      aggregator.record('click'); // t=200
      jest.advanceTimersByTime(200); // now t=400
      aggregator.cleanup(300); // remove events older than 300ms (cutoff=100)

      // t=0 is age 400ms (removed), t=200 is age 200ms (kept)
      expect(aggregator.getCount('click', 9999)).toBe(1);
    });

    test('cleanup removes event type key entirely when all events removed', () => {
      aggregator.record('hover'); // t=0
      jest.advanceTimersByTime(1000);
      aggregator.cleanup(500);

      expect(aggregator.getEventTypes()).not.toContain('hover');
    });

    test('cleanup only removes old events, preserving recent ones from getEventTypes', () => {
      aggregator.record('click'); // t=0
      jest.advanceTimersByTime(200);
      aggregator.record('click'); // t=200
      jest.advanceTimersByTime(200); // now t=400
      aggregator.cleanup(300);

      // The 'click' type should still exist (has 1 recent event)
      expect(aggregator.getEventTypes()).toContain('click');
    });

    test('cleanup on empty aggregator does not throw', () => {
      expect(() => aggregator.cleanup(1000)).not.toThrow();
    });

    test('cleanup affects all event types', () => {
      aggregator.record('click'); // t=0
      aggregator.record('play');  // t=0
      jest.advanceTimersByTime(1000);
      aggregator.record('pause'); // t=1000
      aggregator.cleanup(500);

      expect(aggregator.getCount('click', 9999)).toBe(0);
      expect(aggregator.getCount('play', 9999)).toBe(0);
      expect(aggregator.getCount('pause', 9999)).toBe(1);
    });
  });

  // ============================================
  // PRODUCTION SCENARIOS
  // ============================================

  describe('Production Scenarios', () => {
    test('rate limiting use case: count clicks in last second', () => {
      // Simulate 5 rapid clicks then wait
      for (let i = 0; i < 5; i++) {
        aggregator.record('click');
        jest.advanceTimersByTime(50);
      }
      // t=250ms, all 5 clicks are within 1s window
      expect(aggregator.getCount('click', 1000)).toBe(5);

      // After 1000ms more, all clicks fall outside 1s window
      // Last click was at t=200; need t > 1200 for it to expire. t=250+1000=1250.
      jest.advanceTimersByTime(1000); // t=1250ms, cutoff=250 → all clicks (max t=200) are outside
      expect(aggregator.getCount('click', 1000)).toBe(0);
    });

    test('mixing many event types and querying specific ones', () => {
      const types = ['click', 'play', 'pause', 'seek', 'error', 'buffer'];
      types.forEach((type) => {
        aggregator.record(type);
        aggregator.record(type);
      });

      expect(aggregator.getCount('error', 1000)).toBe(2);
      expect(aggregator.getCount('play', 1000)).toBe(2);
      expect(aggregator.getEventTypes()).toHaveLength(6);
    });
  });
});

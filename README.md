# Senior Frontend Engineer - CodeSignal Practice

Practice problems for Senior Frontend Engineer CodeSignal assessments.

## Quick Start

```bash
# Install dependencies
yarn install

# Run all tests
yarn test

# Run specific problem tests
yarn test:1   # Problem 1: Request Deduplicator
yarn test:2   # Problem 2: LRU Cache
yarn test:3   # Problem 3: Stale Closure Bug
yarn test:4   # Problem 4: Race Condition Detective
yarn test:5   # Problem 5: Event Aggregator
yarn test:6   # Problem 6: Dependency Resolver
yarn test:7   # Problem 7: Memory Leak Hunt
yarn test:8   # Problem 8: Debounced Search

# Or use the test runner
./run-tests.sh        # All tests
./run-tests.sh 1      # Problem 1 only
./run-tests.sh --watch  # Watch mode
```

## Problems Overview

| # | Problem | Type | Key Skills | Status |
|---|---------|------|------------|--------|
| 1 | [Request Deduplicator](./problem-01-request-deduplicator/) | Data Structures | Map, Promises, async/await | Ready |
| 2 | [LRU Cache](./problem-02-lru-cache/) | Data Structures | Map ordering, O(1) operations | Ready |
| 3 | [Stale Closure Bug](./problem-03-stale-closure-bug/) | Code Interpretation | Closures, references, timing | Ready |
| 4 | [Race Condition Detective](./problem-04-race-condition-detective/) | Code Interpretation | Async races, request tracking | Ready |
| 5 | [Event Aggregator](./problem-05-event-aggregator/) | Data Structures | Sliding windows, cleanup | Ready |
| 6 | [Dependency Resolver](./problem-06-dependency-resolver/) | Data Structures | Graph traversal, cycles | Ready |
| 7 | [Memory Leak Hunt](./problem-07-memory-leak-hunt/) | Code Interpretation | GC, event listeners | Ready |
| 8 | [Debounced Search](./problem-08-debounced-search/) | Async & Timing | Debounce, cancellation | Ready |
| 9 | Retry with Backoff | Async & Timing | Exponential backoff | Coming |
| 10 | Parallel Coordinator | Async & Timing | Promise.all, dependencies | Coming |
| 11 | Observable State | State Management | Pub/sub, notifications | Coming |
| 12 | Optimistic Updates | State Management | Reconciliation, rollback | Coming |
| 13 | Form Validation | State Management | Async validation, derived state | Coming |

## Study Resources

- **[PROGRESS.md](./PROGRESS.md)** - Track your completion and take notes
- **[DATA_STRUCTURES.md](./DATA_STRUCTURES.md)** - Quick reference for JavaScript data structures

## Key Focus Areas

1. **Data structures**: Know when to use Map vs Set vs Array vs Object
2. **Code reading**: Practice understanding existing code quickly
3. **JavaScript proficiency**: No TypeScript safety net - be careful with types
4. **Async patterns**: Promises, race conditions, error handling

## Problem Structure

Each problem folder contains:
- `README.md` - Problem description with examples
- `solution.js` - Starter code (implement here)
- `solution.test.js` - Jest tests (12-18 per problem)
- `hints.md` - Progressive hints (use after attempting)
- `buggy-code.js` - For code interpretation problems

## How to Practice

1. **Set a timer** (25-35 minutes per problem)
2. **Read the problem** carefully
3. **Implement** in solution.js
4. **Run tests** to verify
5. **Check hints.md** only if stuck
6. **Track progress** in PROGRESS.md

## Assessment Tips

- **No tricks** - Assessments don't try to trick candidates
- **Use JavaScript** - Not TypeScript
- **Data structures matter** - Choose the right one for the job
- **Handle edge cases** - But don't over-engineer
- **Clean code** - Readable, maintainable, well-organized

Good luck!

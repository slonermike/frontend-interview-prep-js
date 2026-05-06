#!/bin/bash

# Frontend JavaScript Interview Prep - Test Runner

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Frontend JavaScript Interview Prep${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    npm install
    echo ""
fi

# Parse arguments
if [ "$1" == "--help" ] || [ "$1" == "-h" ]; then
    echo "Usage: ./run-tests.sh [options]"
    echo ""
    echo "Options:"
    echo "  (no args)     Run all tests"
    echo "  1-13          Run specific problem tests (e.g., ./run-tests.sh 3)"
    echo "  --watch       Run tests in watch mode"
    echo "  --verbose     Run with verbose output"
    echo "  --coverage    Run with coverage report"
    echo "  --help, -h    Show this help message"
    echo ""
    echo "Examples:"
    echo "  ./run-tests.sh           # Run all tests"
    echo "  ./run-tests.sh 1         # Run Problem 1 tests only"
    echo "  ./run-tests.sh 3 --watch # Watch Problem 3 tests"
    exit 0
fi

# Determine which tests to run
if [[ "$1" =~ ^[0-9]+$ ]]; then
    PROBLEM_NUM=$1
    shift
    echo -e "${GREEN}Running tests for Problem ${PROBLEM_NUM}...${NC}"
    echo ""
    npm test -- "problem-0*${PROBLEM_NUM}" "$@" || true
elif [ "$1" == "--watch" ]; then
    echo -e "${GREEN}Running all tests in watch mode...${NC}"
    echo ""
    npm run test:watch
elif [ "$1" == "--verbose" ]; then
    echo -e "${GREEN}Running all tests with verbose output...${NC}"
    echo ""
    npm run test:verbose
elif [ "$1" == "--coverage" ]; then
    echo -e "${GREEN}Running all tests with coverage...${NC}"
    echo ""
    npm test -- --coverage
else
    echo -e "${GREEN}Running all tests...${NC}"
    echo ""
    npm test -- "$@" || true
fi

echo ""
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Test run complete!${NC}"
echo -e "${BLUE}========================================${NC}"

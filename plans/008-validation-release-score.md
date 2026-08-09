# Plan 008: Validate student usability and enforce honest release scoring

> **Executor instructions**: This is the acceptance plan. Do not award scores from implementation
> completion alone. Record observed user and machine evidence.
>
> **Drift check**: `git diff --stat cea6c168..HEAD -- apps/web docs scripts .github`

## Status

- **Priority**: P1
- **Effort**: L
- **Risk**: MED
- **Depends on**: plans 002, 005, and 007
- **Category**: direction, docs, tests
- **Planned at**: commit `cea6c168`, 2026-08-09

## Steps

1. Freeze new curriculum breadth until usability and engineering acceptance pass. Separate generated
   learning content from application code and assign content its own quality gate.
2. Define benchmark tasks for students: open, place an inverter, wire, predict, simulate, diagnose one
   failure, save, reopen, and make a reusable chip. Target median first-success under ten minutes with
   no facilitator intervention after the welcome state.
3. Define engineer tasks: import a supported HDL design, inspect hierarchy, run a testbench, diagnose a
   width/multi-driver error, inspect waveforms, export HDL, and compare results externally.
4. Run moderated tests with at least 10 first-time students and 5 practicing digital engineers. Record
   completion, time, errors, help requests, accessibility needs, qualitative friction, and crashes.
5. Fix all critical workflow failures and repeat affected tasks with new participants.
6. Replace milestone `done` labels with evidence links: automated gate, benchmark, compatibility corpus,
   visual review, or user study. A shell or future hook is not done.
7. Score Reliability, Student usability, Editor craft, Simulation correctness, Professional utility,
   Accessibility, and Collaboration honesty using `plans/README.md`. Overall is the minimum score.

## Done criteria

- [ ] Clean-checkout CI, browser E2E, simulator differential, HDL equivalence, accessibility, and visual gates pass.
- [ ] No critical task has under 90% completion in the final study round.
- [ ] Student median first-success and engineer task budgets are met.
- [ ] No open P0/P1 correctness, data-loss, authorization, or accessibility issue remains.
- [ ] Every release-score claim links to reproducible evidence.
- [ ] Each rubric category scores at least 8.5; otherwise the product is not labeled 8.5.

## STOP conditions

- Participants are coached through a task being counted as independent completion.
- Existing users are substituted for first-time usability participants.
- A category is averaged upward to conceal a release blocker.


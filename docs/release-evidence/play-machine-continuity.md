# Play machine continuity

Choosing Visual, Sound, or Programmable after the first-hour campaign now opens
an empty, separately named circuit sheet for that direction's mission. The first
machine and reusable chip definitions remain in the same project. The transition
uses the live document snapshot and waits for its IndexedDB save before switching;
otherwise the delayed persistence timer could be cancelled during unmount and an
older IndexedDB document could override the newer project mirror on reload.

The first machine remains available through the circuit selector. Opening it
clears the next lesson's session and prediction requirements; the next machine
retains its mission. Reload restores the selected sheet. Repeating a transition
reuses its existing destination instead of erasing an in-progress board. Failed
saves keep the chooser available, and campaign ownership completes only after the
launch succeeds. Read-only projects cannot launch this mutation.

Verification:

- `apps/web/e2e/play-first-light.spec.ts`: all five desktop flows pass, including
  the real first-hour progression, preserved first-machine components/wires and
  chip sheet, all three branch launches, switching, and reload.
- `playDirectionProject.test.ts`: immutable source/chip preservation, idempotent
  retry, ordered save/snapshot/navigation, persistence failure, and read-only
  behavior.
- `ExperienceChrome.rendered.test.tsx`: failed/pending launch does not complete
  ownership; successful retry completes it.
- Mission launch/hydration tests keep stale next-mission hints off the first
  machine. Document-session tests cover the durable save boundary.

Long-term enjoyment, the depth of the three branches, and human learning transfer
remain unverified. Circuit continuity alone does not establish the overall 9/10
product target.

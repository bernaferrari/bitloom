# Classroom assessment

## Choose what students can see

Start with a named reference circuit in **Teach**. Create a class and an assignment. The starter contains locked inputs and outputs. Save a separate copy of the reference solution.

| Goal | Instructor choice | What students receive |
| --- | --- | --- |
| Practice without a server | Share a challenge | Starter and the complete goal table, no roster |
| Practice with submissions | Leave **Keep tests on the server** clear | Starter, tests and a local **Check current board** button |
| Private assessment | Select **Keep tests on the server** | Starter and instructions. The server checks submissions and releases a summary without test names or individual verdicts. |
| Withhold scores | Clear **Show results immediately** | Submission confirmation. Scores become visible after the due date or **View results → Release scores**. |

The two checkboxes are independent. Withholding a score still permits students to inspect public tests. For a private exam, use private tests and delay scores. Repeated immediate summaries can reveal information about the tests. Private mode requires the server grader. A service failure or inconclusive simulation preserves the previous submission.

The generator exhausts all combinations of up to eight input bits in reading order. Larger assignments use up to 64 distinct deterministic cases. A sample can miss a carry, boundary or rare state. To choose cases, open **Use custom test vectors** and paste Forge classroom JSON or a Logisim-style table. Include names and widths that match the reference. Each row needs at least one expected output. The teacher’s browser checks the table against the solution before creating the assignment.

```text
A B | S C
0 0 | 0 0
0 1 | 1 0
1 0 | 1 0
1 1 | 0 1
```

The connected classroom accepts combinational circuits with up to 16 inputs and 16 outputs, 1–32 bits per pin and 512 vectors. A ROM used as a fixed lookup table is combinational. Use the [CLI and Gradescope workflow](teaching-and-collaboration.md#headless-grading-and-gradescope) for clock sequences, wider signals or weighted tests. A simulator work limit means the check is inconclusive. A feedback diagnosis requires separate evidence.

## Review or reproduce a result

**View results** shows the latest submission per student and the attempt count. **Open copy** opens the actual circuit. **Download CSV** exports the current results. With the bundled grader, each new verified result records the simulator version and a SHA-256 content identifier for the exact tests, starter and locked parts. The server freezes these grading inputs on the first submission. To change them, create another assignment. Changes to title, instructions, deadline or release settings preserve the identifier.

Choose **Download replay** on a verified row. The file includes the submitted circuit, rubric, starter, locks, versions and recorded grade. It omits roster metadata. Circuit labels, notes and private tests can still be sensitive. Store it with the course’s protected records. Export before another submission replaces this one. Preserve the matching CLI build with the archive.

```sh
pnpm --dir apps/forge-grader build
node apps/forge-grader/dist/forge-grade.mjs --replay attempt.replay.json
node apps/forge-grader/dist/forge-grade.mjs --replay attempt.replay.json --format json --output report.json
```

This runs offline. Exit 0 means the recorded grade was reproduced, including a failing grade. Exit 1 means a score, verdict, lock failure, diagnostic or metric changed. Exit 2 means the archive could not be evaluated, for example because the simulator version differs or a stored content identifier no longer matches. The JSON report includes observed outputs, first mismatches and one-based rows whose verdicts changed. Content identifiers detect drift. They do not authenticate an archive’s author.

Old submissions or custom graders without versions remain readable. Their replay button is absent. Review historical results against the original course materials if a rubric might have changed before the server introduced locking. Never assign the current test version retroactively.

## Identity and access

Independent deployments use browser device IDs for students and a private bearer key for teachers. Open **Teacher key backup** to back up or restore the current key. To revoke it, confirm replacement and choose **Replace teacher key**. All classes under that key move together. Back up the new key immediately. The server stores a mapping of hashes in `teacher-keys.json`. Include this file when backing up or restoring classroom storage. Protect backups and retire stale copies so a restore cannot reinstate old keys.

A school can put the editor and classroom API behind its existing authenticated reverse proxy on the same HTTPS origin. The proxy must verify the school login, enforce session and request-forgery protections, strip all incoming identity headers listed below and supply its own values. Keep the upstream Forge port private. Set `FORGE_CORS_ORIGINS` to the exact editor origin and `FORGE_CLASSROOM_PROXY_KEY` to a private random 32–256 character printable ASCII credential without spaces shared only by the proxy and server.

| Upstream header | Source |
| --- | --- |
| `X-Forge-Proxy-Key` | Server-side proxy credential |
| `X-Forge-Subject` | Stable opaque identity, unique across issuers, 1–256 printable ASCII characters without spaces |
| `X-Forge-Role` | `teacher` or `student` from the school’s verified role mapping |

Apply this to `/api/classes`, `/api/assignments`, their subpaths and `/api/join`. The editor sends only same-origin session cookies for these routes. The server rejects missing or invalid assertions and does not fall back to bearer keys or device IDs. The same subject can reopen its work across devices. Roster names are user-selected aliases. The gateway authenticates identity but does not synchronize school enrollments. A class or assignment code can be shared within the authenticated population. Apply course enrollment restrictions at the gateway when required.

Use a separate data directory for managed courses. Switching on the gateway does not migrate anonymous records to school accounts. Test two students on one device and one student across devices before opening a course. Check that a student cannot fetch the instructor dashboard, that withdrawing a role revokes access and that direct upstream access is blocked.

## Retention and deployment

Choose the class deletion date at creation, following the instructor-approved course policy. The date picker uses local time. The API accepts `retainUntil` as a UTC epoch timestamp in milliseconds. Leaving it blank preserves the existing manual policy. Students and teachers see the scheduled deletion date. Keep deadlines earlier than that date.

The server removes dated classes, rosters, assignments and submissions when the date arrives. It checks at startup, before classroom requests and at one-minute intervals. A sweep waits for active requests and retries after disk errors. Local browser copies, downloaded files and administrative backups have their own retention policies. Plan their removal separately. Keep a single server process per data directory. The file store coordinates writes and deletion within that process only.

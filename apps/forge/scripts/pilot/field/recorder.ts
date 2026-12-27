import {
  filename,
  limit,
  practice,
  practiceSeconds,
  schedule,
  taskText,
  validate,
  type Session,
  type Row,
  type Track,
} from "./protocol";

const main = document.querySelector("main")!;
const form = document.querySelector("form")!;
const track = form.querySelector("select")!;
const elapsed = document.getElementById("elapsed")!;
const days = elapsed.querySelector("input")!;
track.onchange = () => {
  const follow = track.value === "week";
  elapsed.hidden = !follow;
  days.required = follow;
  days.disabled = !follow;
};
track.onchange(new Event("change"));
document.getElementById("withdraw")!.onclick = () => {
  if (
    confirm(
      "Discard all entries on this page? If a file was already downloaded, delete it and tell the facilitator.",
    )
  ) {
    form.reset();
    location.reload();
  }
};

function screen(title: string, html: string) {
  // Only protocol constants and validated numbers enter this markup. The
  // participant's explanation is kept in memory until explicit download.
  main.innerHTML = '<h1 tabindex="-1"></h1>' + html;
  const heading = main.querySelector("h1")!;
  heading.textContent = title;
  heading.focus();
}

function timer(
  seconds: number,
  done: (duration: number, status: Row["outcome"]) => void,
  practiceOnly = false,
) {
  const output = main.querySelector("output")!;
  const started = performance.now();
  const duration = () => Math.min(seconds, Math.floor((performance.now() - started) / 10) / 100);
  let finished = false;
  const stop = (status: Row["outcome"]) => {
    if (finished) return;
    finished = true;
    clearInterval(interval);
    const used = duration();
    done(used, used >= seconds ? "timeout" : status);
  };
  const update = () => {
    const left = Math.ceil(seconds - duration());
    output.value = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    if (left <= 0) stop("timeout");
  };
  const interval = setInterval(update, 250);
  update();
  if (!practiceOnly) {
    main.querySelector<HTMLButtonElement>("#finish")!.onclick = () => stop("finished");
    main.querySelector<HTMLButtonElement>("#stop")!.onclick = () => stop("stopped");
  }
}

form.onsubmit = (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const follow = track.value === "week";
  const study = (follow ? "lesson" : track.value) as Track;
  const session: Session = {
    protocol: "field-1",
    id: Number(data.get("id")),
    track: study,
    visit: follow ? "week" : "today",
    days: follow ? Number(data.get("days")) : 0,
    practice: follow ? 0 : study === "lesson" ? limit : practiceSeconds,
    rows: [],
  };
  const plan = schedule(study, session.id, session.visit);
  function next() {
    const i = session.rows.length;
    const step = plan[i];
    if (!step) {
      const file = filename(session);
      validate(session, file);
      screen(
        "Session complete",
        "<p>With permission, save the private file. Close this tab to clear the in-memory session. Delete the download too if permission is withdrawn.</p><button>Download private record</button>",
      );
      main.querySelector("button")!.onclick = () => {
        const link = document.createElement("a");
        link.download = file;
        link.href = URL.createObjectURL(
          new Blob([JSON.stringify(session)], { type: "application/json" }),
        );
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      };
      return;
    }
    function ready() {
      const context = study === "lesson" ? "Paper transfer task" : step.tool + " · " + step.task;
      screen(
        context,
        "<p>Task " +
          (i + 1) +
          " of " +
          plan.length +
          " · Form " +
          step!.variant +
          ". Prepare the workspace privately. Take a break here if needed. Allow ten minutes once the task is shown.</p><button>Reveal and start task</button>",
      );
      main.querySelector("button")!.onclick = () => {
        screen(
          context,
          "<p>" +
            taskText(step!, study) +
            '</p><output aria-live="off"></output><button id="finish">Finish task</button><button class="secondary" id="stop">Stop early</button>',
        );
        timer(limit, (seconds, outcome) => {
          const review = outcome === "finished";
          screen(
            "Private observation",
            "<p>" +
              outcome +
              " · " +
              seconds +
              ' seconds. Use the facilitator rubric.</p><form autocomplete="off">' +
              (review
                ? '<label>Observed result<select name="verdict" required><option value="">Choose evidence</option><option value="pass">Verified pass</option><option value="fail">Incorrect</option><option value="uncertain">Could not verify</option></select></label>'
                : "") +
              '<label>Facilitator interventions<input name="help" type="number" min="0" max="99" required></label><label>Wrong turns<input name="wrong" type="number" min="0" max="99" required></label>' +
              (study === "teacher"
                ? ""
                : '<label>Optional explanation in the participant’s words. How do the carry signals determine High? Omit editor names and identifying details.<textarea maxlength="1000" name="explanation" rows="4"></textarea></label>') +
              "<button>Record and continue</button></form>",
          );
          const observation = main.querySelector("form")!;
          observation.onsubmit = (event) => {
            event.preventDefault();
            const data = new FormData(observation);
            session.rows.push({
              ...step!,
              seconds,
              outcome,
              verdict: (data.get("verdict") ?? "fail") as Row["verdict"],
              interventions: Number(data.get("help")),
              wrongTurns: Number(data.get("wrong")),
              explanation: String(data.get("explanation") ?? "").trim(),
            });
            next();
          };
        });
      };
    }
    if (!session.practice || step.tool === plan[i - 1]?.tool) return ready();
    screen(
      step.tool + " · " + (study === "lesson" ? "Lesson" : "Practice"),
      "<p>" +
        practice[study] +
        "</p><p>" +
        session.practice / 60 +
        " minutes. Offer the full time even if the participant finishes early.</p><button>Start practice</button>",
    );
    main.querySelector("button")!.onclick = () => {
      screen(
        step.tool,
        "<p>" +
          practice[study] +
          '</p><output aria-live="off"></output><p>The next task unlocks when the practice period ends.</p>',
      );
      timer(session.practice, ready, true);
    };
  }
  next();
};

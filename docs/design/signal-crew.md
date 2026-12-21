# Signal Crew

Choose the **Signal Crew** cartridge on Build or open **Play → Signal Crew**. Nova, Pip and Echo each run a copy of the same program. They can receive different numbers, take different turns and finish at different times. Collect the lightning bolts on 90 boards in the first nine missions. Then try the 54 mastery boards with a blank editor.

## Send your first signal

1. In **First signal**, choose an arrow. Watch the first number in the code change.
2. Press **Step**. The first instruction puts that number in register R0. Step again to send it to the robots.
3. Did they miss a bolt? Change direction and press **Run**. Each robot slides to a wall, a closed gate or the edge of the board.

| Number | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| Action | Up | Right | Down | Left | Flip the gate bit |

## Make three different moves with one program

In **Split paths**, each robot has its own strip of numbers labeled **IN**. Replace the first line with `IN(R0)`. Now `OUT(R0)` sends each robot its own number. The dots beside **OUT** show how many actions it can send. Hitting a wall still uses one.

![Inspecting the XOR instruction on Nova while Pip and Echo process their own numbers](signal-crew-mirror.png)

Click a robot to see its registers. Drag the slider to replay a tricky instruction. In **Mirror**, try a few numbers on line 2 and watch which bits change. The first six missions let you tap code options or type your own solution.

Open **Instructions** to see the available operations. Choose one to insert its example at the cursor.

## Test every route

The arrows beside **Boards** reveal other inputs. **Run** animates the current three robots and scores every board. **Check** skips the animation and jumps to the first set that needs work. Each robot gets up to 128 CPU steps.

![One loop controlling three different journeys in Orbit](signal-crew-orbit.png)

Earn a star by fitting the program within the instruction target. In **Relay**, compare a loop with four copies of the same two instructions. Which uses less code? Which finishes sooner? The game saves your shortest program and your fastest one separately when they differ. Speed is measured on the slowest board.

Choose **Shortest** or **Fastest** to inspect a record. **Back to draft** restores your work. **Use this code** replaces the draft with the preview. Progress stays on this device.

If you have built the Mini-Beta, **Your circuit** runs these same programs on your saved hardware. The debugger shows the reference register values and checks your circuit’s behavior at each step.

## Take the controls

After **Night shift**, choose **Try mastery**. Each of these missions starts with a blank page. The clue stays hidden until you select **Hint**.

* **Pocket map** packs four directions into one number. Read it from the right, two bits at a time.
* **Backtrack** asks you to play back a route in reverse. Follow each memory read and write on the timeline.
* **The vault** adds gates and variable-length messages. All 18 boards require a shortest route.

Open **Signal Crew** at the top to compare your scores. Each row shows your shortest program against the star target and the fewest steps you needed on your slowest board. Choose a mission to try another strategy.

![All twelve mission records, including the mastery challenges](signal-crew-records.png)

[See how the Mini-Beta runs your instructions](mini-beta-tour.md).

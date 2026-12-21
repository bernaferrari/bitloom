# Logic Loops

Pick **Logic Loops** on the console or [open it in your local game](http://127.0.0.1:5180/#/machine/loops). Play with sound or follow the white outline as it crosses the pads. The gold row is the rhythm to match.

## Hear the difference between AND and OR

1. Start Soundcheck 1 and press **Listen**. The kick sounds four times.
2. Switch between **Your mix** and **Target**. Two of those hits should disappear.
3. Look at the two input rows. A has four beats. B has two. Which gate keeps a beat only when both rows light up?
4. Pick **AND**. Try **OR** again to hear the difference. Your first win stays recorded.

There are 12 soundchecks. Beginning with the fifth, use **Shift B** to move the second pattern around the loop. A beat that leaves the right edge comes back on the left. Later soundchecks mark several instruments for you to fix. Pick the instrument to see its two inputs and target. The game uses your saved AND, OR, XOR and A − B circuits where available.

![The tenth soundcheck with two instruments left to match](logic-loops.png)

## Make a beat

In **Studio**, choose kick, snare or hi-hat. Tap pads to change them. Drag across a row to paint several beats, then press **Undo** to reverse the whole stroke. Adjust the tempo from 60 to 180 BPM. **Save WAV** exports a single bar of mono audio at 44.1 kHz.

**Copy code** includes all six input patterns, their gates, shifts and tempo. A friend can paste the code into **Open code**. Loading another mix asks before replacing the current one. Undo restores the previous mix during the session.

## Program the rhythm

Choose **Mini-Beta** and try **Flip the hi-hat**. Each step is a three-bit number. The kick contributes 1, the snare 2 and the hi-hat 4. An output of 5 plays kick and hi-hat together. Zero is silence.

```asm
LDI(16, R2)
beat: IN(R0)
LDI(4, R1)
XOR(R0, R1, R0)
OUT(R0)
ADDC(R2, -1, R2)
BNE(R2, beat)
HALT()
```

Replace 4 with 2, then choose **Run & listen**. Now the snare changes while the kick and hi-hat stay put. Compare **Original** with **Remix** at the same position in the bar. **Send to Studio** makes the result editable as three new patterns.

![A running Mini-Beta program with the input, output and line number](logic-loops-code.png)

A program can read up to 16 inputs and must send exactly 16 outputs from 0 to 7, then halt within 192 instructions. You can run a program on your saved Mini-Beta once you finish that CPU. The host synthesizes the audio from the resulting numbers.

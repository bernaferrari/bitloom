# Which branch should the processor take?

**60 minutes · Design a 32-bit branch unit**

The same pair of words can tell a processor to take a signed branch and skip its unsigned counterpart. Build the combinational circuit that decides. You will also produce a difference and four flags so someone debugging the machine can explain the decision.

You need Bitloom, [the starter circuit](starter.forge.json) and [the practice vectors](practice.txt). Work in the regular circuit editor.

## 1. Predict the behavior · 5 minutes

Before opening the test file, consider A = `0x80000000` and B = `0x00000001`. Write the mathematical difference using signed two's complement. Predict the low 32 bits of that difference. For each of the signed and unsigned less-than branches, write whether you expect the branch to fire.

## 2. Inspect the starter · 5 minutes

From Bitloom Home, choose **Open file** and select `starter.forge.json`. If you are in Learn, click the Bitloom logo first. The three inputs, six displays and several components are already placed. Zoom in if the pin labels are small. Keep every input and output label and width exactly as shown.

| Input | Width | Meaning |
| --- | ---: | --- |
| A | 32 | Left operand |
| B | 32 | Right operand |
| FN | 3 | Branch function, shown in binary below |

| Output | Width | Required behavior |
| --- | ---: | --- |
| D | 32 | Low 32 bits of A minus B |
| EQ | 1 | A and B contain identical bits |
| V | 1 | The exact signed difference falls outside −2³¹ through 2³¹ − 1 |
| LT | 1 | A is less than B as signed two’s-complement integers |
| LTU | 1 | A is less than B as unsigned integers |
| TAKE | 1 | The chosen branch condition holds |

Only TAKE may depend on FN. Reserved codes produce zero on TAKE. D and the flags must still be correct.

| FN | Condition | FN | Condition |
| --- | --- | --- | --- |
| 000 | Equal | 100 | Signed less than |
| 001 | Unequal | 101 | Signed greater than or equal |
| 010 | Reserved | 110 | Unsigned less than |
| 011 | Reserved | 111 | Unsigned greater than or equal |

## 3. Build the data path · 20 minutes

Use the **Components** panel to add gates. Connect two pins by clicking each, dragging between them, or using **Shift+W** to choose pins by name. You may move, replace or remove internal parts. Use combinational logic throughout. A display reads a signal. To reuse that signal elsewhere, connect its driver to another input.

- **Adder** accepts two 32-bit words and a one-bit carry input. **Flip** inverts all 32 bits of B. Decide which inputs to connect to implement subtraction.
- **Sign A**, **Sign B** and **Sign D** each expose bit 31. The first two already receive A and B. Connect the difference to Sign D.
- **Compare** receives A and B and interprets both as unsigned. Derive signed order yourself. Investigate when the sign of D alone gives a wrong answer.
- Try an equal pair, a pair with matching signs and a pair with opposite signs. Trace an unexpected bit back to its driver.

## 4. Select a branch · 15 minutes

The **Branch** multiplexer already receives FN on its selector. Its eight data pins are numbered 0 to 7 from top to bottom. Choose the Boolean signal that belongs on each pin, then wire the decision to TAKE. You may use a different selection network if it meets the same interface.

## 5. Test, explain and submit · 15 minutes

1. Choose **More → Test vectors → Open file…**. Select `practice.txt`, then **Run tests**. A wrong row reports the inputs and the first outputs to inspect. An X indicates an unresolved signal. Close the dialog to repair the board.
2. Add two rows using new operand pairs. Include a signed overflow in one and an unsigned wrap without signed overflow in the other. State the expected values before running. Each row uses the header order and exactly three binary digits for FN. Select **Save .txt** to keep your extended tests.
3. Choose **More → Download file** to export your circuit as `.forge.json`. Reopen that file and rerun the tests.
4. Submit the circuit, the extended test file and a short explanation. Compare your original prediction to the measured difference and flags. Identify the wire or combination of wires that corrects a mistaken sign-only comparison. Explain why your two added cases distinguish different faults.

The supplied ten cases are practice. Other inputs will be checked. The circuit earns up to ten points. Your explanation and two new cases earn up to two more.

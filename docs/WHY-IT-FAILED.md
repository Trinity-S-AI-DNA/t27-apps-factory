# Why the earlier attempt did not work

Read from its code in December 2026, not guessed.

1. **The brand was a setting, the application was a copy.** Eight constants described the brand, while the name of the first client stood in 270 lines of 55 source files. The next client was another copy of 109 474 lines.
2. **The tests could not fail.** They checked that the name is not an empty string and that two different words differ.
3. **The one working generator stopped at the first screen.** It made an entrance per row of a table, but knew no objects, questions, conditions or actions.
4. **Rules were rewritten for each client.** One board game existed in 18 copies; 6 had a wrong board.
5. **Two particle engines** lived side by side, so a picture that worked in one place did not in the other.

What the factory does about it: one shared frame and no code per client; acceptance by behaviour, itself tested by breaking the factory; rules as compiled functions of the spec; one particle host.

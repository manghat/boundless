Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a specific point? Options: (1) The slope of the line touching the curve right there. (2) The height of the curve above the horizontal axis. (3) The total area trapped under the curve up to that point.
  Learner chose: The height of the curve above the horizontal axis. (wrong) Thinking: I'm pretty sure the derivative just tells you how high up the curve is at that spot.
- Q: On the curve 2ˣ, how does the slope at height 8 compare to the slope at height 4? Options: (1) The slope at height 8 is four times as steep as at height 4. (2) The slope at height 8 is greater by a fixed addition of 2. (3) The slope at height 8 is twice as steep as at height 4.
  Learner chose: I don't know Thinking: I really don't know how to figure out the slope from the heights.
- Q: What is the slope of the curve eˣ right where it crosses the vertical axis at (0, 1)? Options: (1) Exactly 1. (2) Exactly 0. (3) About 2.718.
  Learner chose: I don't know Thinking: I really don't know anything about e^x or what its slope would be there.

## Route
1. Derivative as Slope: The derivative of a graph at a point measures how steep it is, not how high it is. [ungrounded]
2. Multiplying Powers (detour): An exponential term with an added exponent like e^(x+h) splits into a product e^x times e^h. [page 2, exact]
3. Exponential Slope Multiplier: For any exponential curve, the slope at each point equals the height at that point times a fixed multiplier. [ungrounded] | Factoring e^x out of the difference quotient leaves the slope multiplier as the limit of (e^h - 1) / h as h approaches 0. [page 2, exact]
4. The Definition of e: For the base e, the limit of (e^h - 1) / h as h approaches 0 equals exactly 1. [page 2, exact] | Because the multiplier is 1, the derivative of e^x equals e^x times 1, which is e^x. [page 2, exact]

## Sources
[1] lumenlearning.com (https://courses.lumenlearning.com/calculus1/chapter/introduction-to-derivatives-of-exponential-and-logarithmic-functions/)
[2] mathwords.com (https://www.mathwords.com/d/derivative_of_e_x.htm)
[3] libretexts.org (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[4] stackexchange.com (https://math.stackexchange.com/questions/2290530/derivative-of-ex-using-the-limit-definition)
[5] Calculus I - Derivatives of Exponential and Logarithm Functions (https://tutorial.math.lamar.edu/classes/calci/diffexplogfcns.aspx)
[6] openstax.org (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
- [1] *(Source: OpenStax Calculus Volume 1, Gilbert Strang and Edwin “Jed” Herman
- [2][3] *(Source: OpenStax Calculus Volume 1, Gilbert Strang and Edwin “Jed” Herman; LibreTexts / Mathwords
- [2] $$\frac{d}{dx}[e^x] = \lim_{h \to 0} \frac{e^{x+h} - e^x}{h}$$
- [2] $$= \lim_{h \to 0} \frac{e^x(e^h - 1)}{h}$$
- [2] $$= e^x \lim_{h \to 0} \frac{e^h - 1}{h}$$
- [2][4] $$\lim_{h \to 0} \frac{e^h - 1}{h} = 1$$
- [2] $$\frac{d}{dx}[e^x] = e^x \cdot 1 = e^x$$
- [3] *(Source: OpenStax Calculus Volume 1, Section 3.9 "Derivatives of Exponential and Logarithmic Functions"
- [5] *(Source: OpenStax Calculus Volume 1, Section 3.9 "Derivatives of Exponential and Logarithmic Functions"; Paul's Online Math Notes
- [6] *(Source: OpenStax Calculus Volume 1
- [5] *(Source: OpenStax Calculus Volume 1; Paul's Online Math Notes
- [2] $$\frac{d}{dx}[e^u] = e^u \frac{du}{dx}$$

## Step 1: Derivative as Slope (Fact: The derivative of a graph at a point measures how steep it is, not how high it is.)
Broadly (hunch): When a curve passes through a point, what does its derivative measure there? Options: (1) How steep the curve is (2) How high the curve is (3) How wide the curve is
Learner guessed: (2) How high the curve is
Broadly (teaching): A point on a graph already tells you how high the curve is above the axis. The derivative tells you something different: how steep the curve is as it passes through that point. The derivative of a graph at a point measures how steep it is, not how high it is. The height comes from the y-value of the point, while the derivative measures the rate of tilt or slope of the tangent line there.
  - Look at the height: The position of a point on the graph gives its height above the horizontal axis.
  - Look at the tilt: Two different curves can pass through the exact same point at height 4, but one can be flat while the other climbs straight up.
  - Read the derivative: The derivative measures that climb: whether the curve is tilting up, flattening out, or slanting down at that spot.
Broadly (check): A straight flat line sits at a height of 10 everywhere. What is its derivative at x = 3?
  (1) 0, because the line is completely flat and has no tilt. [right]
  (2) 10, because the line sits at a height of 10. [wrong idea: confusing derivative with height]
  (3) 3, because the point is located at horizontal coordinate 3. [wrong idea: confusing derivative with horizontal coordinate]
Learner picked: (2) 10, because the line sits at a height of 10., gut: think-so (thinking: The line is at height 10, so I still feel like the derivative should just be 10.)
Broadly (verdict notquite): Height is the y-value of the point. The derivative measures steepness, not height.
  [wrong idea: confusing derivative with height]
Broadly (contrast): A line climbs sharply upward and crosses the horizontal axis at height 0. What is its derivative at that crossing point?
  (1) A positive number, because the line is tilting steeply upward. [right]
  (2) 0, because the line sits at height 0 there.
  (3) It cannot be determined without knowing the horizontal position.
Learner picked: (2) 0, because the line sits at height 0 there. (thinking: Even if it is tilting, it's at height 0, so doesn't the derivative have to be 0?)
Broadly (fix): Height tells you where the line sits, which is 0 at the crossing point. The derivative measures steepness, so a line tilting sharply upward has a positive derivative there. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 2: Derivative as Slope (another go at the same Fact) (Fact: The derivative of a graph at a point measures how steep it is, not how high it is.)
Broadly (re-teach, angle: contrasting-case) [another contrast: the wrong idea is deep]
Broadly (teaching): It feels natural to expect the height itself to be the derivative. But a graph can sit high up while doing no climbing at all, or sit right at zero while shooting straight up. The derivative of a graph at a point measures how steep it is, not how high it is. Height only tells you where a point sits, while the derivative tells you how steeply the line is tilted right there.
  - Compare a hill to an elevator floor: Picture two hikers. One stands on a flat plateau at an altitude of 5,000 feet, while the other is sprinting up a steep 45-degree ramp at ground level.
  - Check their heights: The plateau hiker is very high up, while the ramp hiker is at height zero.
  - Check their slopes: The plateau hiker's path has zero climb: it is completely level. The ramp hiker's path has a steep, positive climb.
  - Read the derivative: The derivative tracks the climb of the path, not the altitude. So the level plateau has a derivative of 0, despite its great height.
Broadly (check): Two cars drive along two different roads. Car A drives along a completely flat bridge 50 feet in the air. Car B drives along a steep mountain road that is currently tilting sharply upward at 30 degrees, passing a sign at height 50 feet. How do their derivatives compare at that moment?
  (1) Car B has a larger derivative, because its road tilts steeply upward while Car A's road is flat. [right]
  (2) Both cars have the same derivative, because both cars are at height 50 feet. [wrong idea: confusing derivative with height]
Learner picked: (1) Car B has a larger derivative, because its road tilts steeply upward while Car A's road is flat., gut: think-so (thinking: Oh, so derivative is like the steepness of the road, not the height of the bridge.)
Broadly (verdict it): Car B's road is tilted steeply up, while Car A's road has zero tilt. The derivative measures that tilt, not the height.

## Step 3: Exponential Slope Multiplier (Fact: For any exponential curve, the slope at each point equals the height at that point times a fixed multiplier.)
Broadly (hunch): If an exponential curve doubles in height, what happens to its slope? Options: (1) It doubles as well (2) It stays the same (3) It squares
Learner guessed: I don't know
Broadly (teaching): You skipped the guess, so let's walk through what happens to the slope as the curve climbs. For any exponential curve, the slope at each point equals the height at that point times a fixed multiplier. Climbing by one step multiplies the height and stretches the whole curve upward by that same factor, so the steepness scales in step with the height.
  - Look at a concrete example: Take the curve 2^x. At x = 0, its height is 1 and its slope is about 0.693.
  - Step forward along the curve: Move to x = 1, where the height doubles to 2. The slope also doubles to about 1.386.
  - Notice the steady ratio: At height 4, the slope doubles again to about 2.773. Every slope is always the current height multiplied by that same number, about 0.693.
  - The general rule: For any exponential curve, the slope at every single point is simply the height there times a fixed multiplier that belongs to that base.
Broadly (check): On an exponential curve, the slope is 1.5 when the height is 3. What is the slope when the height climbs to 9?
  (1) The slope is 4.5, because tripling the height from 3 to 9 also triples the slope from 1.5 to 4.5. [right]
  (2) The slope is 1.5, because the rate of change of a curve stays constant. [wrong idea: assuming slope remains constant like a line]
  (3) The slope is 7.5, because the height increased by 6 so the slope increases by 6. [wrong idea: thinking slope increases by adding rather than multiplying]
Learner picked: (3) The slope is 7.5, because the height increased by 6 so the slope increases by 6., gut: guessing (thinking: The height went up by 6, from 3 to 9, so maybe the slope also goes up by 6?)
Broadly (verdict notquite): Slopes on exponential curves do not add when height adds. They scale in direct proportion to the height.
  [miss read as: wrong-idea, surface]

## Step 4: Exponential Slope Multiplier (another go at the same Fact) (Fact: For any exponential curve, the slope at each point equals the height at that point times a fixed multiplier.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed the height grew from 3 to 9 and wondered if the slope also grows by adding that same difference. For any exponential curve, the slope at each point equals the height at that point times a fixed multiplier. Because an exponential curve grows by scaling rather than adding, multiplying the height by any factor multiplies its slope by that exact same factor.
  - Find the fixed multiplier with real numbers: When the height is 3, the slope is 1.5. Dividing 1.5 by 3 gives 0.5, which is the fixed multiplier for this curve: slope = height * 0.5.
  - Test what happens with addition: If you added 6 to the slope when height climbed from 3 to 9, the slope would become 7.5. But checking the multiplier rule gives 9 * 0.5 = 4.5, not 7.5.
  - See how multiplying height scales the slope: Going from height 3 to height 9 multiplies the height by 3 (since 3 * 3 = 9). That triples the slope too: 1.5 * 3 = 4.5.
Broadly (check): On another exponential curve, the slope is 2 when the height is 1. What is the slope when the height reaches 5?
  (1) The slope is 2, because the slope stays the same even as the height climbs. [wrong idea: assuming slope remains constant regardless of height]
  (2) The slope is 10, because the fixed multiplier is 2, so a height of 5 gives 5 times 2. [right]
  (3) The slope is 6, because the height increased by 4, so the slope also increases by 4. [wrong idea: adding the change in height to the slope]
Learner picked: (2) The slope is 10, because the fixed multiplier is 2, so a height of 5 gives 5 times 2., gut: think-so (thinking: If the slope is 2 when the height is 1, then multiplying height by 2 gives the slope, so 5 times 2 is 10.)
Broadly (verdict it): That's it. Since the multiplier is 2, multiplying the new height 5 by 2 gives a slope of 10.

## Step 5: Exponential Slope Multiplier (Fact: Factoring e^x out of the difference quotient leaves the slope multiplier as the limit of (e^h - 1) / h as h approaches 0.)
Broadly (hunch): When finding the derivative of e^x using the slope formula, what part can be factored out completely? Options: (1) The term e^x (2) The step size h (3) The number 1
Learner guessed: I don't know
Broadly (teaching): You skipped the guess, so let's look straight at how the slope formula breaks down for e^x. Factoring e^x out of the difference quotient leaves the slope multiplier as the limit of (e^h - 1) / h as h approaches 0. The rule for exponents splits e^(x + h) into e^x * e^h, so e^x pulls free from the entire limit calculation.
  - Set up the difference quotient: To find the slope of e^x between two inputs separated by a small gap h, we write the difference quotient: (e^(x + h) - e^x) / h.
  - Split the exponent: Because adding exponents means multiplying terms with the same base, e^(x + h) splits into e^x * e^h, giving (e^x * e^h - e^x) / h.
  - Factor out e^x: Both terms on top share e^x, so factoring it out gives e^x * ((e^h - 1) / h).
  - Take the limit: As the gap h approaches 0, the factored e^x stays unchanged, leaving e^x times the limit of (e^h - 1) / h as h approaches 0.
Broadly (check): In the formula for the slope of e^x, why does the factor (e^h - 1) / h have the exact same value whether x is 1, 5, or 100?
  (1) Because the position x divides cleanly out of the numerator and denominator. [wrong idea: thinking x cancels out by division]
  (2) Because the height of the curve remains 1 regardless of which position x you choose. [wrong idea: confusing the slope multiplier with the curve height]
  (3) Because factoring out e^x leaves an expression that depends only on the gap h, not on the position x. [right]
Learner pressed: I'm lost

Detour: stepping down from Exponential Slope Multiplier to Multiplying Powers

## Step 6: Multiplying Powers (Fact: An exponential term with an added exponent like e^(x+h) splits into a product e^x times e^h.)
Broadly (hunch): When you have e^(x+h), how can you rewrite it as two separate pieces? Options: (1) As e^x times e^h (2) As e^x plus e^h (3) As e^x divided by e^h
Learner guessed: I don't know
Broadly (teaching): Splitting an added exponent turns one power into two parts multiplied together. An exponential term with an added exponent like e^(x+h) splits into a product e^x times e^h. Adding exponents counts the total times the base multiplies itself, which is the same as multiplying each separate group together.
  - Powers count repeated multiplication: An expression like e^3 means multiplying three copies of e together.
  - Adding powers groups them together: If you multiply e^x by e^h, you are grouping x copies of e with another h copies of e.
  - Read the rule in reverse: Because e^x times e^h combines into e^(x+h), any term e^(x+h) splits back into the product e^x times e^h.
Broadly (check): How does 2^(3+4) rewrite as separate pieces?
  (1) It rewrites as 2^3 + 2^4. [wrong idea: adding the terms instead of multiplying]
  (2) It rewrites as (2^3)^4. [wrong idea: multiplying exponents instead of adding them]
  (3) It rewrites as 2^3 times 2^4. [right]
Learner picked: (1) It rewrites as 2^3 + 2^4., gut: think-so (thinking: Since there is a plus sign between 3 and 4 in the exponent, I feel like you just add the two pieces together, like 2^3 + 2^4.)
Broadly (verdict notquite): Adding exponents comes from multiplying powers, not adding them. 2^(3+4) equals 2^3 times 2^4.
  [wrong idea: adding the terms instead of multiplying]
Broadly (contrast): What is the actual value of 2^(1+2)?
  (1) It equals 8, which is 2^1 times 2^2. [right]
  (2) It equals 6, which is 2^1 + 2^2.
  (3) It equals 4, which is 2^1 times 2.
Learner picked: (1) It equals 8, which is 2^1 times 2^2. (thinking: The explanation says 2^(1+2) is 2^3 which is 8, and that comes from multiplying 2^1 times 2^2.)
Broadly (fix): 2^(1+2) is 2^3, which works out to 8. Adding the pieces gives 2 + 4 = 6, but multiplying them gives 2 times 4 = 8. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 7: Multiplying Powers (another go at the same Fact) (Fact: An exponential term with an added exponent like e^(x+h) splits into a product e^x times e^h.)
Broadly (re-teach)
Broadly (fresh check, same teaching): How does 5^(2+1) split into two pieces?
  (1) It splits into 5^2 + 5^1. [wrong idea: adding the separate powers instead of multiplying them]
  (2) It splits into 5^2 times 5^1. [right]
  (3) It splits into 10^2 times 10^1. [wrong idea: multiplying the base by itself instead of keeping the base]
Learner picked: (2) It splits into 5^2 times 5^1., gut: think-so (thinking: We just saw that adding in the exponent means multiplying the pieces, so 5^(2+1) should be 5^2 times 5^1.)
Broadly (verdict it): That's it. Two copies of 5 multiplied by one more copy of 5 gives 5^(2+1).

Back from the detour through Multiplying Powers

## Step 8: Exponential Slope Multiplier (another go at the same Fact) (Fact: Factoring e^x out of the difference quotient leaves the slope multiplier as the limit of (e^h - 1) / h as h approaches 0.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): Factoring out e^x separates the height at x from the rest of the slope calculation. Factoring e^x out of the difference quotient leaves the slope multiplier as the limit of (e^h - 1) / h as h approaches 0. Splitting e^(x+h) into e^x times e^h lets you pull e^x entirely out of the difference quotient.
  - Choose a spot like x = 2: To find the slope of e^x at x = 2 with a tiny step h, write the change in height over the step: (e^(2+h) - e^2) / h.
  - Split the top term: Because e^(2+h) splits into e^2 times e^h, the top becomes e^2 * e^h - e^2.
  - Factor out e^2: Pulling e^2 out of both terms on top rewrites the fraction as e^2 * ((e^h - 1) / h).
  - Shrink h toward 0: The height e^2 sits outside untouched, leaving the slope multiplier as the limit of (e^h - 1) / h as h approaches 0.
Broadly (check): If you calculate the slope of e^x at x = 7 instead of x = 2, what happens to the slope multiplier as h approaches 0?
  (1) The slope multiplier replaces the step h with 7. [wrong idea: thinking h must equal 7]
  (2) The slope multiplier changes to match the new location x = 7. [wrong idea: believing the slope multiplier changes with x]
  (3) The slope multiplier stays the limit of (e^h - 1) / h as h approaches 0. [right]
Learner picked: (3) The slope multiplier stays the limit of (e^h - 1) / h as h approaches 0., gut: think-so (thinking: The e part with 7 gets pulled outside, so the fraction part with h doesn't change.)
Broadly (verdict it): That's it. Pulling out e^7 leaves the exact same multiplier in h as pulling out e^2 did.

## Step 9: The Definition of e (Fact: For the base e, the limit of (e^h - 1) / h as h approaches 0 equals exactly 1.)
Broadly (hunch): What value does the slope multiplier take when the base is e? Options: (1) 1 (2) 0 (3) e
Learner guessed: I don't know
Broadly (teaching): Finding the slope multiplier for different bases reveals that one special base balances this value cleanly. For the base e, the limit of (e^h - 1) / h as h approaches 0 equals exactly 1. The number e is defined precisely as the base where the curve's slope multiplier equals 1.
  - Test nearby bases: For base 2, the multiplier (2^h - 1) / h approaches about 0.693 as h shrinks to 0. For base 3, the multiplier (3^h - 1) / h approaches about 1.099.
  - Locate the balance point: Because 0.693 is less than 1 and 1.099 is greater than 1, there is a number between 2 and 3 where the value reaches 1.
  - Define the number e: That number is e, approximately 2.718, chosen specifically so the limit of (e^h - 1) / h as h approaches 0 equals 1.
Broadly (check): At x = 0, the height of e^x is 1. Since the slope multiplier for e is 1, what is the slope of e^x at that point?
  (1) The slope is 1, because you multiply the height of 1 by the slope multiplier of 1. [right]
  (2) The slope is 2, because you add the slope multiplier of 1 to the height of 1. [wrong idea: Thinking the slope multiplier is added to the height instead of multiplied by it]
  (3) The slope is 0, because curves crossing the vertical axis are momentarily flat. [wrong idea: Believing exponential curves always start flat with zero slope at the vertical axis]
Learner picked: (2) The slope is 2, because you add the slope multiplier of 1 to the height of 1., gut: guessing (thinking: We have 1 for the height and 1 for the multiplier, so do we add them together to get 2?)
Broadly (verdict notquite): The slope equals the height multiplied by the slope multiplier, not added to it. Multiplying 1 by 1 gives 1.
  [miss read as: wrong-idea, surface]

## Step 10: The Definition of e (another go at the same Fact) (Fact: For the base e, the limit of (e^h - 1) / h as h approaches 0 equals exactly 1.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You wondered if you add the height and the slope multiplier to find the slope. It's a multiplier, so you multiply the height by it rather than adding. For the base e, the limit of (e^h - 1) / h as h approaches 0 equals exactly 1. The number e is specifically defined so that its slope multiplier evaluates to 1.
  - Step 1: Check the rule with base 2: At height 4 on 2^x, with multiplier 0.693, the slope is 4 * 0.693 = 2.772, not 4 + 0.693.
  - Step 2: Apply the multiplier for base e: For e, the limit of (e^h - 1) / h as h approaches 0 is 1, so the multiplier equals 1.
  - Step 3: Multiply at height 1: At x = 0, the height is 1, so the slope is 1 * 1 = 1.
  - Step 4: Multiply at height 7: At a point where the height is 7, the slope is 7 * 1 = 7.
Broadly (check): At a certain point on the curve e^x, the height of the graph is 5. Since the slope multiplier for e is 1, what is the slope at this point?
  (1) The slope is 5, from scaling 5 by 1. [right]
  (2) The slope is 1, because the multiplier is 1. [wrong idea: thinking the slope is fixed at 1 everywhere]
  (3) The slope is 6, from combining 5 and 1. [wrong idea: adding the multiplier instead of multiplying]
Learner picked: (1) The slope is 5, from scaling 5 by 1., gut: think-so (thinking: The example showed that at height 7 the slope is 7 times 1, so at height 5 it should be 5 times 1 which is 5.)
Broadly (verdict it): That's it. You multiply the height of 5 by the multiplier 1 to get 5.

## Step 11: The Definition of e (Fact: Because the multiplier is 1, the derivative of e^x equals e^x times 1, which is e^x.)
Broadly (hunch): What is the derivative of e^x with respect to x? Options: (1) e^x (2) 1 (3) x * e^(x-1) (4) e^(x-1)
Learner guessed: (1) e^x
Broadly (teaching): You noticed that the derivative of e^x comes out to e^x itself. Because the multiplier is 1, the derivative of e^x equals e^x times 1, which is e^x. Multiplying the height e^x by a slope multiplier of 1 leaves the value unchanged.
  - Check one specific point: Where the height of the curve is e^3, the slope is that height times 1, which gives e^3.
  - Apply the rule everywhere: At every input x, the height is e^x, so the slope is e^x times 1, leaving the derivative as e^x.
Broadly (check): On the curve 2^x, the slope multiplier is roughly 0.693. How does the derivative of 2^x compare to 2^x itself?
  (1) The derivative of 2^x equals roughly 0.693 times 2^x, because the slope multiplier scales the height. [right]
  (2) The derivative of 2^x equals 2^x plus 0.693, because the slope multiplier is added to the height. [wrong idea: adding the slope multiplier instead of multiplying by it]
  (3) The derivative of 2^x equals 2^x, because taking the derivative of an exponential curve always yields that same curve. [wrong idea: assuming every exponential function has a derivative equal to itself]
Learner picked: (3) The derivative of 2^x equals 2^x, because taking the derivative of an exponential curve always yields that same curve., gut: think-so (thinking: Since we just learned that the derivative of e^x is just e^x itself, I guess exponential curves just have their derivative equal to themselves.)
Broadly (verdict notquite): Only base e produces a slope multiplier of 1. Because the multiplier for 2^x is 0.693, the derivative scales to 0.693 times 2^x.
  [wrong idea: assuming every exponential function has a derivative equal to itself]
Broadly (contrast): On the curve 10ˣ, the slope multiplier is roughly 2.3. Where the height of 10ˣ is 10, what is the slope?
  (1) About 12.3
  (2) About 23 [right]
  (3) Exactly 10
Learner picked: (2) About 23 (thinking: You multiply the height 10 by the multiplier 2.3, so 10 times 2.3 is 23.)
Broadly (fix): The slope of an exponential curve equals its height multiplied by its slope multiplier. Because the multiplier for base 10 is about 2.3 rather than 1, the slope becomes 23 instead of staying 10. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 12: The Definition of e (another go at the same Fact) (Fact: Because the multiplier is 1, the derivative of e^x equals e^x times 1, which is e^x.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Why does the curve e^x have a derivative that equals its own height, while other exponential curves do not?
  (1) Because e is an exponential base, whereas other curves are not exponential. [wrong idea: attributing the property to e being an exponential base rather than having a multiplier of 1]
  (2) Because the slope of e^x stays 1 at every point along the curve. [wrong idea: thinking the derivative equals the height because the slope itself is always fixed at 1]
  (3) Because only the base e has a slope multiplier of 1. [right]
Learner picked: (3) Because only the base e has a slope multiplier of 1., gut: think-so (thinking: The other curves have different multipliers like 0.693 or 2.3, so multiplying their height changes the number, but for e multiplying by 1 keeps it the same as the height.)
Broadly (verdict it): Multiplying the height by 1 leaves the height unchanged. That is why only e^x has a derivative equal to itself.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the slope is always whatever the height is multiplied by a special multiplier number. With e^x, that multiplier just happens to be 1, so when you multiply the height e^x by 1, the slope just ends up being e^x.
Broadly: You clearly showed how the slope of an exponential curve scales with its height, and why a multiplier of 1 leaves eˣ unchanged. We'll take a quick look back at why that multiplier separates out from the exponent in the first place.
  [missed, reopened: split-exponential-sum; multiplier-from-limit]

## Step 13: Multiplying Powers (another go at the same Fact) (Fact: An exponential term with an added exponent like e^(x+h) splits into a product e^x times e^h.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You have the multiplier idea completely right. To see where that multiplier cleanly untangles from the height e^x, we look at how the powers split. An exponential term with an added exponent like e^(x+h) splits into a product e^x times e^h. Adding exponents counts the total number of times the base is multiplied, so the pieces multiply together.
  - Count the copies: Take e^(2+3). The exponent 2 + 3 means multiplying 5 copies of e together.
  - Group the numbers: Group the first 2 copies as e^2, and the remaining 3 copies as e^3.
  - Multiply the groups: Multiplying the group of 2 by the group of 3 gives e^2 times e^3.
Broadly (check): How does 10^(1+2) split into separate pieces?
  (1) 10^(1 * 2) [wrong idea: multiplying exponents instead of bases]
  (2) 10^1 + 10^2 [wrong idea: adding the separate powers]
  (3) 10^1 * 10^2 [right]
Learner picked: (3) 10^1 * 10^2, gut: think-so (thinking: Adding in the exponent means multiplying the pieces, just like e^(2+3) was e^2 times e^3, so 10^(1+2) should be 10^1 times 10^2.)
Broadly (verdict it): That's it. 10^1 times 10^2 equals 10 times 100, giving 1000.

## Step 14: Exponential Slope Multiplier (another go at the same Fact) (Fact: Factoring e^x out of the difference quotient leaves the slope multiplier as the limit of (e^h - 1) / h as h approaches 0.)
Broadly (re-teach, angle: interactive)
Broadly (teaching): You see that the slope is the height times a fixed multiplier number, and that for e^x that multiplier is 1. Where that multiplier comes from mathematically is by pulling the height e^x out of the slope fraction. Factoring e^x out of the difference quotient leaves the slope multiplier as the limit of (e^h - 1) / h as h approaches 0. The top of the fraction is e^(x+h) - e^x, which splits into e^x * e^h - e^x, so pulling e^x out leaves (e^h - 1) / h.
  - Step through the rewriting: Advance the stepper from the full difference quotient to the split numerator, and then to the factored form.
  - Watch the height separate: In the factored state, notice that the original height e^x sits completely outside, leaving only (e^h - 1) / h inside.
  - Recognize the slope multiplier: Because e^x does not depend on h, taking the limit as h approaches 0 leaves e^x multiplied by the limit of (e^h - 1) / h.
Broadly (interactive): {"kind":"stepper","title":"Factoring the Slope Formula","caption":"How factoring separates height from the multiplier","description":"A stepper showing the algebraic steps that pull e^x out of the difference quotient, leaving (e^h - 1) / h.","layout":"row","columns":null,"states":[{"note":"Start with the slope over a tiny step h: change in height over change in horizontal position.","items":[{"label":"(e^(x+h) - e^x) / h","sub":"slope fraction","mark":"focus"}]},{"note":"Split e^(x+h) into e^x * e^h because added exponents mean multiplying powers.","items":[{"label":"(e^x * e^h - e^x) / h","sub":"split top","mark":"focus"}]},{"note":"Pull the shared factor e^x outside, leaving the slope multiplier.","items":[{"label":"e^x * ((e^h - 1) / h)","sub":"factored form","mark":"focus"}]}]}
Broadly (check): When computing the derivative of 3^x using the difference quotient (3^(x+h) - 3^x) / h, what is left as the slope multiplier as h approaches 0 after factoring out the height 3^x?
  (1) The limit of 3^h / h as h approaches 0. [wrong idea: forgetting to subtract 1 after factoring]
  (2) The limit of (3^(x+h) - 1) / h as h approaches 0. [wrong idea: thinking the multiplier still depends on x]
  (3) The limit of (3^h - 1) / h as h approaches 0. [right]
Learner picked: (3) The limit of (3^h - 1) / h as h approaches 0., gut: think-so (thinking: When e^x was factored out, it left (e^h - 1) / h, so factoring out 3^x should just replace the e with 3 and leave (3^h - 1) / h.)
Broadly (verdict it): Pulling 3^x out of 3^x * 3^h - 3^x leaves (3^h - 1) / h as the multiplier.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The derivative is the slope of the curve, not how high it is. For exponential curves, the slope is the height times a fixed multiplier that you get by splitting e^(x+h) into e^x * e^h and pulling the e^x out of the slope fraction. That leaves a multiplier part, and for the special base e, that multiplier equals 1, so the slope is just e^x times 1, which stays e^x.
Broadly: You connected how the slope splits out the height from the multiplier, and why having that multiplier equal 1 leaves the slope as eˣ itself. That brings every step together.
  [landed]

## Close
Broadly: You saw that every exponential curve grows with a slope tied directly to its height, but only e has a multiplier of exactly 1. With that fixed multiplier of 1 in hand, you are ready to see what happens when the exponent itself starts changing, like in e^(2x) or e^(x^2).

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 2,
      "note": "Broadly retaught derivative as slope using a contrasting analogy of a plateau hiker versus a ramp hiker.",
      "newAngle": true
    },
    {
      "step": 4,
      "note": "Broadly retaught the slope multiplier using a concrete numerical worked example calculating the multiplier directly.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly retaught factoring out the exponential term using a worked example with a specific point x = 2.",
      "newAngle": true
    },
    {
      "step": 10,
      "note": "Broadly retaught the definition of e using a step-by-step worked example comparing base 2 and base e at specific heights.",
      "newAngle": true
    },
    {
      "step": 13,
      "note": "Broadly retaught splitting powers after the explanation missed it, using a worked example counting copies of e^(2+3).",
      "newAngle": true
    },
    {
      "step": 14,
      "note": "Broadly retaught factoring the difference quotient using an algebraic stepper interactive.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The tutor supported the lost beginner effectively by grounding abstract steps in concrete numbers, analogies, and a helpful detour when the learner got lost. Re-teaching the two missed algebraic steps after the initial explanation allowed the learner to synthesize the full concept successfully."
}

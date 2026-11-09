Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a function tell you about its graph at a single point? Options: (1) The total area trapped beneath the curve up to that spot. (2) The height of the curve above the horizontal axis. (3) The steepness of the curve at that exact location.
  Learner chose: The steepness of the curve at that exact location. (right) Thinking: The derivative is the slope or how steep the curve is at that point.
- Q: What is happening to a curve at a point where its derivative is positive? Options: (1) The curve is bending upward like an open bowl. (2) The curve is sitting completely above the horizontal axis. (3) The curve is slanting upward as you scan from left to right.
  Learner chose: The curve is slanting upward as you scan from left to right. (right) Thinking: Since the derivative measures steepness or slope, a positive derivative means the curve has a positive slope, so it goes up from left to right.
- Q: On an exponential curve like 2ˣ, how does the slope change when the curve doubles in height? Options: (1) The slope becomes twice as steep as before. (2) The slope stays exactly the same as before. (3) The slope becomes four times as steep as before.
  Learner chose: I don't know Thinking: I'm not sure how the slope changes just because the height doubles.
- Q: What is the slope of the curve eˣ right where it crosses the vertical axis at x = 0? Options: (1) Exactly 1. (2) About 2.718. (3) Exactly 0.
  Learner chose: I don't know Thinking: I'm not sure what the exact slope of e^x is at that point.

## Route
1. Derivative as Slope: The derivative tells you the slope of the graph at a chosen point. | A curve climbs upward from left to right wherever its derivative is positive.
2. Splitting Exponents: An expression like b raised to the power (x + h) equals (b to the x) multiplied by (b to the h). [page 6, exact]
3. Exponential Slope Proportionality: In the rate-of-change formula for an exponential curve, the height b^x factors out cleanly from the step calculation. [page 3, exact] | Because the height b^x factors out, the slope at any point equals the height multiplied by the slope at x = 0. [page 3]
4. The Special Base e: The number e is defined so that the curve e^x has a slope of exactly 1 where it crosses the vertical axis at x = 0. [page 4, exact]
5. Derivative of eˣ: Since the slope of e^x at any point is its height multiplied by its slope at 0, and that starting slope is 1, the derivative of e^x is simply e^x. [page 3, exact]

## Sources
[1] 3.2 The Derivative as a Function - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] The Derivative of the Exponential Function - Mathematics LibreTexts (https://math.libretexts.org/Courses/Lake_Tahoe_Community_College/Supplemental_Lecture_Notes/Business_Calculus/Exponential_and_Log_Functions/The_Derivative_of_the_Exponential_Function)
[4] 3.10: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Workbench/Mo's_Math_(IVC_3A_Calculus_I)/03%3A_Derivatives/3.10%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[5] 3.8: Derivatives of Exponential and Logarithmic functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Mount_Royal_University/Calculus_for_Scientists_I/3%3A_Derivatives/3.8%3A_Derivatives_of_Exponential_and__Logarithmic_functions)
[6] mit.edu (https://math.mit.edu/~gs/calculus/Article_Exponential.pdf)
- [1][2] **URL:** `https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function` / `https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions`
- [1] $$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$
- [2] Derivative formula: $\frac{d}{dx}(e^x) = e^x$
- [3] **URL:** `https://math.libretexts.org/Bookshelves/Calculus/The_Derivative_of_the_Exponential_Function`
- [3] Theorem: If $f(x) = e^x$, then $f'(x) = f(x) = e^x$
- [4][5] Definition of the constant $e$ via limits: $e$ is characterized by the limit condition that gives slope $1$ at the origin
- [3] Secant and difference quotient notation: uses $h$ (or $\Delta x$)
- [6] **URL:** `https://math.mit.edu/~gs/papers/introducing.pdf`
- [6] Function pair concept: Function 1 is $y = e^x$, and Function 2 (its derivative $\frac{dy}{dx}$) equals Function 1
- [6] $$\frac{dy}{dx} = y \quad \text{with } y(0) = 1$$
- [6] Exponential property used: $e^{x+h} = e^x e^h$
- [3] *Starting State:* Let $f(x) = e^x$
- [1][3] $$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h} = \lim_{h \to 0} \frac{e^{x+h} - e^x}{h}$$
- [6] *Action:* Rewrite the compound exponent $e^{x+h}$ using the product property $e^{x+h} = e^x \cdot e^h$
- [3] *Action:* Because $e^x$ does not depend on the variable $h$, it acts as a constant relative to the limit as $h \to 0$
- [4][5] By the definition of $e$ (or by computing $f'(0)$ where the tangent line at $(0, 1)$ has slope $1$), this limit equals $1$
- [3] $$f'(x) = e^x \cdot 1 = e^x$$

## Step 1: Splitting Exponents (Fact: An expression like b raised to the power (x + h) equals (b to the x) multiplied by (b to the h).)
Broadly (hunch): When you add powers in the exponent like 2^(3 + 2), how can you rewrite it using simple multiplication? Options: (1) 2^3 multiplied by 2^2 (2) 2^3 added to 2^2 (3) 2 multiplied by (3 + 2)
Learner guessed: (1) 2^3 multiplied by 2^2
Broadly (teaching): Writing 2^(3 + 2) as 2^3 multiplied by 2^2 matches how repeated multiplication works. An expression like b raised to the power (x + h) equals (b to the x) multiplied by (b to the h). Adding terms in an exponent means you are multiplying that many more factors of the base together.
  - Count the factors: The expression b^(x + h) means multiplying together a total of x + h copies of the base b.
  - Group the factors: You can group those into a block of x copies of b, and a separate block of h copies of b.
  - Multiply the groups: The first block is b^x and the second block is b^h, leaving (b to the x) multiplied by (b to the h).
Broadly (check): How can you rewrite the expression 5^(t + 4)?
Learner: You can rewrite it as (5^t) multiplied by (5^4)., gut: sure (thinking: Adding exponents means multiplying the base with each power separately, so 5^(t + 4) splits into 5^t times 5^4.)
Broadly (verdict it): Splitting 5^(t + 4) into 5^t times 5^4 directly separates the constant step from the variable part. That clean split is what lets the current height pull away from the step size in a derivative.
  [held: The expression correctly splits the sum in the power into the base raised to each term separately and multiplied together.; The reasoning identifies that adding powers corresponds to multiplying the base with each power individually.]

## Step 2: Exponential Slope Proportionality (Fact: In the rate-of-change formula for an exponential curve, the height b^x factors out cleanly from the step calculation.)
Broadly (hunch): When checking how fast b^x grows over a tiny step h, where does the original height b^x end up in the formula? Options: (1) Multiplied out in front of the step fraction (2) Trapped inside the denominator (3) Completely cancelled to 1
Learner guessed: (1) Multiplied out in front of the step fraction
Broadly (teaching): You thought it ends up multiplied out in front of the step fraction. That is where it lands. In the rate-of-change formula for an exponential curve, the height b^x factors out cleanly from the step calculation. Every term in the change of height shares the factor b^x, so you can pull it completely outside the fraction.
  - Look at the change in height: For 2^x over a tiny step h, the change in height is 2^(x + h) - 2^x, which splits into (2^x * 2^h) - 2^x.
  - Factor out the shared piece: Both terms share 2^x, so the top becomes 2^x * (2^h - 1).
  - See the pattern across any base: Dividing by the step h gives b^x * [(b^h - 1) / h], pulling the height b^x out of the step calculation entirely.
Broadly (check): In the slope formula for 3^x, written as 3^x * [(3^h - 1) / h], what happens to the bracketed step part [(3^h - 1) / h] if you move from x = 1 to x = 5?
  (1) It becomes much larger, because the curve is steeper at x = 5 than at x = 1. [wrong idea: The step calculation changes value because the curve is higher up]
  (2) It gets multiplied by five, because the exponent x increased from 1 to 5. [wrong idea: The step calculation scales directly with the power x]
  (3) It stays exactly the same, because x has been factored out of it. [right]
Learner picked: (3) It stays exactly the same, because x has been factored out of it., gut: sure (thinking: The part inside the brackets only has 3 and h, no x at all, so changing x doesn't change it.)
Broadly (verdict it): That's it. Since x was factored outside the bracket, the step fraction depends only on the step size h, not on where you stand.

## Step 3: Exponential Slope Proportionality (Fact: Because the height b^x factors out, the slope at any point equals the height multiplied by the slope at x = 0.)
Broadly (hunch): If an exponential curve doubles in height, what happens to its slope at that new point? Options: (1) It doubles as well (2) It stays the exact same (3) It increases by 2
Learner guessed: (1) It doubles as well
Broadly (teaching): When the height doubles, the slope doubles along with it. Because the height b^x factors out, the slope at any point equals the height multiplied by the slope at x = 0. The step formula for the slope at any point reduces to b^x times the exact step formula that measures the slope at 0.
  - Check the slope at zero: At x = 0, the height b^0 is 1, so the slope formula is simply the step fraction [(b^h - 1) / h].
  - Compare it to any other point: At any position x, the formula is b^x multiplied by that very same step fraction [(b^h - 1) / h].
  - Connect slope to height: Since the bracketed fraction is just the slope at x = 0, the slope anywhere is simply your current height b^x multiplied by that starting slope.
Broadly (check): Suppose the curve 2^x has a slope of about 0.693 at x = 0. What is its slope at x = 3, where the curve has reached a height of 8?
  (1) The slope is about 5.544, which is 8 multiplied by 0.693. [right]
  (2) The slope is still about 0.693, staying the same as at x = 0. [wrong idea: Slope remains constant regardless of the curve's height]
  (3) The slope is about 8.693, which is 8 plus 0.693. [wrong idea: Slope grows by adding the height instead of multiplying by it]
Learner picked: (1) The slope is about 5.544, which is 8 multiplied by 0.693., gut: sure (thinking: The slope anywhere is the height times the slope at 0, so here it is 8 times 0.693.)
Broadly (verdict it): The slope at any point is the current height multiplied by the slope at x = 0.

## Step 4: The Special Base e (Fact: The number e is defined so that the curve e^x has a slope of exactly 1 where it crosses the vertical axis at x = 0.)
Broadly (hunch): Different bases give different starting slopes at x = 0; what starting slope defines the special base e? Options: (1) 1 (2) 0 (3) e
Learner guessed: (1) 1
Broadly (teaching): You guessed that the starting slope defining the base e is 1. The number e is defined so that the curve e^x has a slope of exactly 1 where it crosses the vertical axis at x = 0. Choosing the unique base that makes the initial steepness exactly 1 simplifies all slope calculations by removing any extra multiplier.
  - Compare starting slopes for common bases: At x = 0, the curve 2^x has a starting slope of about 0.693, while 3^x climbs steeper with a slope of about 1.099.
  - Locate the balance point: Because 2 gives a slope below 1 and 3 gives a slope above 1, there must be a specific number between 2 and 3 whose curve has a slope of exactly 1 at x = 0.
  - Define the base e: Mathematicians give this unique base the label e (around 2.718), defined specifically so that the slope of e^x at x = 0 is exactly 1.
Broadly (check): Since any exponential curve has a slope equal to its height multiplied by its slope at x = 0, what is the slope of e^x at a point where its height is 7?
  (1) The slope is 1, because e^x is defined to always have a slope of 1. [wrong idea: Believing the slope of 1 at x = 0 stays fixed everywhere along the curve]
  (2) The slope is exactly 7, which is 7 multiplied by 1. [right]
  (3) The slope is about 19, which is 7 multiplied by e. [wrong idea: Confusing the slope at x = 0 with the value of the base e itself]
Learner picked: (2) The slope is exactly 7, which is 7 multiplied by 1., gut: sure (thinking: The slope is the height times the slope at x = 0. Since the slope at 0 for e^x is 1, a height of 7 means the slope is 7 times 1, which is 7.)
Broadly (verdict it): That's it. Because the slope at x = 0 is defined to be 1, the slope anywhere is simply the height multiplied by 1.

## Step 5: Derivative of eˣ (Fact: Since the slope of e^x at any point is its height multiplied by its slope at 0, and that starting slope is 1, the derivative of e^x is simply e^x.)
Broadly (hunch): Knowing that the slope of e^x at any point depends directly on the function's height and its slope at x = 0 (which is 1), what is the derivative of e^x? Options: (1) e^x (2) 1 (3) x · e^(x - 1) (4) e^(x + 1)
Learner guessed: (1) e^x
Broadly (teaching): You thought the derivative would be e^x. Since the slope of e^x at any point is its height multiplied by its slope at 0, and that starting slope is 1, the derivative of e^x is simply e^x. Multiplying the current height e^x by a starting slope of 1 leaves the expression unchanged as e^x.
  - Slope equals height times starting slope: For any exponential curve b^x, the derivative at any point equals its height b^x multiplied by its slope at x = 0.
  - The starting slope of e^x is 1: The base e is chosen so that the slope of e^x at x = 0 is exactly 1.
  - Multiply by 1: Multiplying the height e^x by 1 gives a slope of e^x at every point.
Broadly (check): Say the curve e^x reaches a point where its height is 15. What is the derivative of e^x at that exact location?
  (1) 14, because taking a derivative subtracts 1 from the value. [wrong idea: Confusing derivative with power rule where exponents decrease by 1]
  (2) 1, because that is the slope where the curve crosses x = 0. [wrong idea: Derivative of an exponential is always a fixed constant like 1]
  (3) 15, because the derivative equals the height multiplied by 1. [right]
Learner picked: (3) 15, because the derivative equals the height multiplied by 1., gut: sure (thinking: The derivative is the height times the starting slope, so 15 times 1 gives 15.)
Broadly (verdict it): That's it. At height 15, the slope is 15 multiplied by 1, which is 15.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: - The slope of any exponential curve at any point equals its height multiplied by its slope at x = 0.
- For the curve e^x, the slope at x = 0 is exactly 1.
- In the rate-of-change formula, the height b^x factors out from the step part.
- Multiplying an exponential curve's height by 1 leaves the height unchanged.
- The derivative of e^x at any point is e^x.
Broadly: You've captured how the slope at any point comes from the height times the slope at 0, and how e makes that multiplier 1. We'll go back over how splitting powers lets that height factor out in the first place.
  [missed, reopened: exponent-sum-to-product; factoring-out-height]

## Step 6: Splitting Exponents (another go at the same Fact) (Fact: An expression like b raised to the power (x + h) equals (b to the x) multiplied by (b to the h).)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You laid out the whole chain from factoring out the height to getting e^x, but missed the basic exponent rule that lets b^x factor out in the first place. An expression like b raised to the power (x + h) equals (b to the x) multiplied by (b to the h). Adding terms in an exponent combines separate repeated multiplications into one single chain.
  - Calculate 2^(3 + 2): Adding the powers first gives 2^5, which is 2 * 2 * 2 * 2 * 2, evaluating to 32.
  - Calculate 2^3 and 2^2 separately: The first piece 2^3 is 8, and the second piece 2^2 is 4.
  - Multiply the two pieces: Multiplying 8 by 4 gives 32, exactly matching 2^(3 + 2).
Broadly (check): If you calculate 3^(1 + 2), how does it break down using multiplication?
  (1) It equals 3 multiplied by 3, which gives 9. [wrong idea: multiplying the base by the added exponent directly]
  (2) It equals 3 added to 9, which gives 12. [wrong idea: adding the separate powers instead of multiplying them]
  (3) It equals 3 multiplied by 9, which gives 27. [right]
Learner picked: (3) It equals 3 multiplied by 9, which gives 27., gut: sure (thinking: 3^(1 + 2) breaks into 3^1 multiplied by 3^2, which is 3 times 9, giving 27.)
Broadly (verdict it): That's it. 3^1 is 3 and 3^2 is 9, and multiplying 3 by 9 gives 27, which matches 3^3.

## Step 7: Exponential Slope Proportionality (another go at the same Fact) (Fact: In the rate-of-change formula for an exponential curve, the height b^x factors out cleanly from the step calculation.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noted that in the rate-of-change formula, the height b^x factors out from the step part. Let's see that happen with actual numbers to show why the height separates so cleanly. In the rate-of-change formula for an exponential curve, the height b^x factors out cleanly from the step calculation. Taking a step forward multiplies the current height by the step growth, leaving the current height as a common multiplier in both terms.
  - Choose numbers for the curve and the step: Take the curve 2^x at the point x = 3, where the height is 2^3 = 8, and take a step h = 1 forward to x = 4.
  - Find the new height: The new height at x = 4 is 2^(3 + 1), which splits into 2^3 * 2^1, or 8 * 2 = 16.
  - Compute the difference in height: The change in height is (new height) - (old height), which is (8 * 2) - (8 * 1).
  - Factor out the starting height: Since 8 is in both terms, we factor it out to get 8 * (2 - 1), pulling the starting height 8 cleanly outside the subtraction.
Broadly (check): At x = 2 on the curve 5^x, the height is 25. If you take a step of h = 1, how does the rise in height (5^3 - 5^2) factor?
  (1) It factors into 25 * (5 - 1). [right]
  (2) It factors into 1 * (125 - 25). [wrong idea: Thinking the step size factors out instead of the height]
  (3) It factors into 5 * (5 - 2). [wrong idea: Subtracting exponents before factoring instead of distributing]
Learner picked: (1) It factors into 25 * (5 - 1)., gut: sure (thinking: 5^3 is 5^2 times 5, so 5^3 - 5^2 is (25 * 5) - (25 * 1), which factors out 25 to give 25 * (5 - 1).)
Broadly (verdict it): That's it. The starting height 25 pulls out from both terms, leaving only the step multiplier minus 1.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: When you look at the rate of change for an exponential curve, b^(x + h) splits into b^x times b^h. Because of that, the current height b^x factors out of the whole step calculation, which means the slope at any point is just the height times the slope at x = 0. For e^x, the base e is specially chosen so its slope at x = 0 is exactly 1. So the slope of e^x at any point is just its height times 1, which is e^x.
Broadly: You tied every piece together, showing how splitting the exponent lets the height factor out so multiplying by a starting slope of 1 leaves e^x unchanged. That explains exactly why the derivative of e^x is itself.
  [landed]

## Close
Broadly: You saw that every exponential curve matches its own slope to its height, and choosing e makes that connection an exact one-to-one match. That exact match turns eˣ into the natural foundation for any formula where growth depends directly on current size.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 6,
      "note": "Broadly re-taught exponent splitting using a concrete numerical worked example with 2^(3 + 2) after the learner omitted the foundation in their initial explanation.",
      "newAngle": true
    },
    {
      "step": 7,
      "note": "Broadly re-taught factoring out the height using a worked numerical example with 2^x at x = 3 and step size h = 1.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively detected that the learner had initially stored the steps as disconnected points and reopened the missing links. The numerical worked-example re-teaches successfully enabled the learner to explain the full derivation cohesively."
}

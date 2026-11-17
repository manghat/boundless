Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a specific point? Options: (1) The total area trapped beneath the curve up to that point. (2) The height of the curve above the horizontal axis. (3) The slope of the line touching the curve at that point.
  Learner chose: The slope of the line touching the curve at that point. (right) Thinking: The derivative gives the slope of the tangent line at that point.
- Q: Two curves both climb upward from left to right. One climbs much more steeply. What is true about their derivatives? Options: (1) Both curves have the exact same derivative because both climb. (2) The flatter curve has a larger derivative. (3) The steeper curve has a larger derivative.
  Learner chose: The steeper curve has a larger derivative. (right) Thinking: Derivative means slope, so steeper curve means a larger slope and therefore a larger derivative.
- Q: Say the height of an exponential curve doubles. What happens to the slope of the curve? Options: (1) The slope stays exactly the same as before. (2) The slope doubles. (3) The slope squares.
  Learner chose: The slope doubles. (right) Thinking: In an exponential function, the rate of change is proportional to its value, so doubling the height doubles the slope.
- Q: At height 1, the curve 2^x has a slope around 0.69, while 3^x has a slope around 1.10. What sets this multiplier? Options: (1) The position x along the horizontal axis. (2) The base number chosen for the exponential curve. (3) The total area trapped under the curve.
  Learner chose: The base number chosen for the exponential curve. (right) Thinking: The difference between 2^x and 3^x is the base number, so that base must determine the slope multiplier.
- Q: Why is the base e special among all exponential bases? Options: (1) Its slope starts at 0 when x is 0. (2) Its slope multiplier is exactly 1. (3) Its slope stays constant at 1 everywhere.
  Learner chose: Its slope multiplier is exactly 1. (right) Thinking: Since 2^x has a multiplier around 0.69 and 3^x has around 1.10, e is in between where the multiplier is exactly 1.
- Q: What is the slope of the curve e^x at the point where its height is 7? Options: (1) The slope is 7 times e. (2) The slope is 7. (3) The slope is 1.
  Learner chose: The slope is 7. (right) Thinking: Since the base e has a slope multiplier of exactly 1, the slope equals the height, which is 7.

## Route
1. Derivative as Slope: The derivative at a point on a curve gives the slope of the line touching that point. | A steeper upward curve has a larger derivative value than a flatter upward curve.
2. Exponential Slope Proportionality: The slope of an exponential curve b^x at any point equals a constant multiplier times its height b^x. | The constant multiplier linking slope to height depends entirely on the base b.
3. The Natural Base e: The number e is defined so that the multiplier connecting height to slope is exactly 1. | Because the slope of e^x equals 1 times its height, the derivative of e^x is e^x.
4. Derivative of eˣ: Writing the slope formula for eˣ lets you factor out eˣ directly from the change over a tiny step. [page 6] | The derivative of eˣ is eˣ because the multiplier limit equals 1. [page 1, exact]

## Sources
[1] utah.edu (https://www.math.utah.edu/course-videos/calculus1/the-derivative-of-ex/the-derivative-of-ex-prenotes.pdf)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] Derivatives of Exponential Functions | OpenStax Calculus Vol 1, 3.9 (https://www.youtube.com/watch?v=M6k85jyNb9Y)
[4] B Table of Derivatives - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/b-table-of-derivatives)
[5] Derivative of e<sup>x</sup> - GeeksforGeeks (https://www.geeksforgeeks.org/maths/differentiation-of-e-to-the-power-x/)
[6] Proof of d/dx a^x formula by the Limits (https://www.mathdoubts.com/derivative-of-exponential-function-proof/)
- [1] **Document / Title:** *The Derivative of $e^x$*
- [1] **Empirical context:** Recalls that the slopes of the tangent lines to the graphs of $y = 2^x$ and $y = 3^x$ at $x = 0$ are approximately $0.693$ and $1.099$, respectively
- [1] **Definition of $e$:** Identifies $e$ as the unique number between $2$ and $3$ such that the slope of the tangent line to $y = e^x$ at $x = 0$ is exactly $1$
- [1] $$\text{The number } e = 2.71828\dots \text{ is the unique positive real number such that } 1 = \lim_{h \to 0} \frac{e^h - 1}{h}$$
- [1] $$\text{The natural exponential function } f(x) = e^x \text{ is differentiable for all } x \text{, and } \frac{d}{dx}(e^x) = e^x$$
- [2][3] Section 3.9: *Derivatives of Exponential and Logarithmic Functions*
- [4] Appendix B: *Table of Derivatives*
- [2] **Assumptions:** Assumes the general exponential function $B(x) = b^x$ ($b > 0$) is defined for every real number and is continuous
- [5][6] $$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$
- [4] $$\frac{d}{dx}(e^x) = e^x$$
- [5][6] **Document / Step-by-Step Limit Form:** *Derivatives of Exponential Functions via First Principles*
- [5][6] $$\frac{d}{dx} f(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$
- [5][6] $$\lim_{h \to 0} \frac{e^{x+h} - e^x}{h}$$
- [5][6] **Product rule of exponents:** Split the exponent using $e^{x+h} = e^x \cdot e^h$
- [6] $$\lim_{h \to 0} \frac{e^x \cdot e^h - e^x}{h}$$
- [6] $$\lim_{h \to 0} \frac{e^x(e^h - 1)}{h} = e^x \cdot \lim_{h \to 0}\frac{e^h - 1}{h}$$
- [1] **Evaluate the base limit:** By the definition of $e$ (slope at the origin), $\lim_{h \to 0}\frac{e^h - 1}{h} = 1$, leaving

## Step 1: Derivative of eˣ (Fact: Writing the slope formula for eˣ lets you factor out eˣ directly from the change over a tiny step.)
Broadly (hunch): When you look at the rate of change for eˣ over a tiny step h, how does the function eˣ appear in the formula? Options: (1) It multiplies the rest of the limit expression as a common factor. (2) It cancels out completely from the top and bottom. (3) It stays locked inside an added term that cannot be factored.
Learner guessed: (1) It multiplies the rest of the limit expression as a common factor.
Broadly (teaching): It multiplies the rest of the expression as a common factor, separating cleanly from the step size h. Writing the slope formula for eˣ lets you factor out eˣ directly from the change over a tiny step. The rule for exponents splits e^(x + h) into eˣ · eʰ, putting eˣ into both parts of the difference.
  - Set up the change in height: To find the slope over a tiny run h, subtract the starting height eˣ from the new height e^(x + h).
  - Split the power: Using exponent rules, rewrite e^(x + h) as eˣ · eʰ.
  - Pull out the common piece: The numerator eˣ · eʰ - eˣ has eˣ in both terms, leaving eˣ · (eʰ - 1) over h.
Broadly (check): If you write out the slope formula over a step h for 5ˣ instead of eˣ, what happens to 5ˣ?
  (1) It gets trapped inside the step expression because the base is no longer e. [wrong idea: base change breaks the factoring mechanism]
  (2) It cancels out completely from the fraction, leaving only the tiny step h. [wrong idea: factoring out also eliminates the tiny step term]
  (3) It factors out in front of the step expression as a shared multiplier. [right]
Learner picked: (3) It factors out in front of the step expression as a shared multiplier., gut: sure (thinking: The same exponent rule applies: 5^(x + h) splits into 5^x * 5^h, so 5^x factors out just like e^x did.)
Broadly (verdict it): That's it. Any exponential curve splits into bˣ · bʰ, so the original height factors out regardless of the base.

## Step 2: Derivative of eˣ (Fact: The derivative of eˣ is eˣ because the multiplier limit equals 1.)
Broadly (hunch): When multiplying the original function eˣ by the base slope limit of e, what is the resulting derivative? Options: (1) eˣ (2) 1 (3) x · eˣ (4) e^(x - 1)
Learner guessed: (1) eˣ
Broadly (teaching): Multiplying eˣ by the base slope limit yields eˣ. The derivative of eˣ is eˣ because the multiplier limit equals 1. The slope of eˣ is eˣ times the limit of (eʰ - 1)/h as h approaches 0, and that limit is precisely 1.
  - Factor the height: Taking the slope limit of [e^(x + h) - eˣ] / h allows eˣ to be pulled out as a factor, leaving eˣ times the limit of (eʰ - 1) / h.
  - Evaluate the multiplier limit: The remaining limit of (eʰ - 1) / h as h approaches 0 is the slope multiplier for base e, which evaluates to exactly 1.
Broadly (check): For a base like 2, the multiplier limit of (2ʰ - 1)/h approaches roughly 0.693 instead of 1. What does this mean for the derivative of 2ˣ?
  (1) The derivative of 2ˣ remains exactly 2ˣ. [wrong idea: Assuming all exponential functions have a derivative equal to themselves regardless of the multiplier limit]
  (2) The derivative of 2ˣ is roughly 0.693 times 2ˣ. [right]
  (3) The derivative of 2ˣ is 2ˣ plus roughly 0.693. [wrong idea: Confusing the base multiplier limit with an added term rather than a factor]
Learner picked: (2) The derivative of 2ˣ is roughly 0.693 times 2ˣ., gut: sure (thinking: Since the height factors out and leaves the multiplier limit, the derivative is just the multiplier times the original function, so 0.693 times 2^x.)
Broadly (verdict it): The factored-out function is scaled by its base multiplier limit. Since the limit is 0.693, the derivative is 0.693 times 2ˣ.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: - The derivative tells you the slope of a curve at a point.
- In exponential curves, the slope is proportional to the height.
- Different bases have different constant multipliers connecting height to slope.
- In the slope formula, the original function eˣ factors out cleanly.
- The remaining limit multiplier for the base e equals 1.
- The derivative of eˣ is 1 times eˣ.
Broadly: You connected how the slope scales with height, how factoring out eˣ isolates that rate, and why the base e leaves a multiplier of 1. You laid out the whole chain plainly from steepness all the way to 1 times eˣ.
  [landed]

## Close
Broadly: You saw that every exponential curve matches its own slope up to a multiplier, and e is simply the special base where that multiplier turns into 1. Next, you can see how taking powers of e turns this exact property into the master tool for describing real-world growth and decay.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session was clear, accurate, and moved efficiently from edge finding to limit mechanics. The learner successfully unified the chain of reasoning and explained the goal clearly in their own words."
}

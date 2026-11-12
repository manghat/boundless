Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: Suppose you double the height of an exponential curve b^x by moving further right. What happens to its slope at that new point? Options: (1) The slope stays the same value as before. (2) The slope becomes four times as steep. (3) The slope becomes twice as steep.
  Learner chose: The slope becomes twice as steep. (right) Thinking: Since the height doubled, the slope should just scale proportionally and double too.
- Q: For the curve 2^x, the slope at x = 0 is about 0.693. What is the slope of 2^x at a point where the height is 10? Options: (1) The slope is about 10.693. (2) The slope is about 20. (3) The slope is about 6.93.
  Learner chose: The slope is about 6.93. (right) Thinking: Since the slope scales with the height, multiplying the height by 10 means the slope is 10 times 0.693.
- Q: What is the slope of the curve e^x right where it crosses the vertical axis at x = 0? Options: (1) The slope is exactly 0. (2) The slope is about 2.718. (3) The slope is exactly 1.
  Learner chose: The slope is exactly 1. (right) Thinking: I remember hearing that e^x has a slope of 1 at x = 0, which is one of the main facts about it.
- Q: At the point where x = 3, the height of the curve e^x is about 20.09. What is the slope of e^x at that same point? Options: (1) The slope is 1. (2) The slope is 3 times the height, or about 60.27. (3) The slope is equal to the height, or about 20.09.
  Learner chose: The slope is equal to the height, or about 20.09. (right) Thinking: Since the slope starts at 1 when height is 1, and the slope scales directly with height, the slope should just equal the height.

## Route
1. Exponential Growth Rate: For any exponential curve b^x, the slope at any point equals the curve's height at that point multiplied by a constant number. | The constant multiplier between the slope and height of b^x depends only on the base b and equals the slope at x = 0.
2. The Natural Base e: The base e is specifically chosen so that the slope of e^x at x = 0 is exactly 1. | Because the slope multiplier for base e is 1, the slope of e^x at any input x is exactly equal to e^x.
3. Exponential Difference Quotient: Writing the slope formula for b^x lets you factor out b^x, leaving only the slope at x = 0. [page 2]
4. Derivative of eˣ: Because the limit of (e^h - 1)/h as h approaches 0 equals 1, the derivative of e^x equals e^x. [page 1, exact]

## Sources
[1] utah.edu (https://www.math.utah.edu/course-videos/calculus1/the-derivative-of-ex/the-derivative-of-ex-prenotes.pdf)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[4] Ch. 3 Key Concepts - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-key-concepts)
[5] 6.7 Integrals, Exponential Functions, and Logarithms - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/6-7-integrals-exponential-functions-and-logarithms)
[6] openstax.org (https://assets.openstax.org/oscms-prodcms/media/documents/calculus-volume-1_-_WEB.pdf)
- [1] **Document:** *The Derivative of $e^x$* (math.utah.edu)
- [1] Slopes of the tangent lines to the graphs of $y = 2^x$ and $y = 3^x$ at $x = 0$ are approximately $0.693$ and $1.099$, respectively
- [1] $e$ is stated as the unique number between $2$ and $3$ such that the slope of the tangent line to $y = e^x$ at $x = 0$ is exactly $1$
- [1] $$\text{"The number } e = 2.71828\dots \text{ is the unique positive real number such that } 1 = \lim_{h \to 0} \frac{e^h - 1}{h}\text{"}$$
- [1] $$\text{"The natural exponential function } f(x) = e^x \text{ is differentiable for all } x \text{, and } \frac{d}{dx}(e^x) = e^x\text{"}$$
- [1][2] $$\frac{d}{dx}(e^x) = \lim_{h \to 0} \frac{e^{x+h} - e^x}{h}$$
- [1][2] $$= \lim_{h \to 0} \frac{e^x e^h - e^x}{h} = \lim_{h \to 0} \left[ e^x \left(\frac{e^h - 1}{h}\right) \right]$$
- [1] $$= e^x \lim_{h \to 0} \frac{e^h - 1}{h}$$
- [1] $$= e^x \cdot 1 = e^x$$
- [3] **Authors:** Gilbert Strang & Edwin “Jed” Herman
- [4][5][6] **Chapter & Sections:** Chapter 3: *Derivatives*, §3.9 *Derivatives of Exponential and Logarithmic Functions*; Chapter 6, §6.7 *Integrals, Exponential Functions, and Logarithms*
- [2] Assumes $B(x) = b^x$, $b > 0$ is defined for every real number and is continuous
- [2][3] $$B'(x) = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h} = \lim_{h \to 0} \frac{b^x b^h - b^x}{h} = b^x \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [1] $$B'(0) = 1 \implies \frac{d}{dx}(e^x) = e^x$$
- [5] $$\ln x = \int_1^x \frac{1}{t}\,dt \quad (x > 0)$$
- [5] $$\frac{d}{dx}(\ln x) = \frac{1}{x}$$
- [5] Defines $y = e^x$ as the inverse function of $x = \ln y$

## Step 1: Exponential Difference Quotient (Fact: Writing the slope formula for b^x lets you factor out b^x, leaving only the slope at x = 0.)
Broadly (hunch): When you write the rise over run for b^x over a tiny step h, how does the starting height b^x appear? Options: (1) It factors completely out of the fraction (2) It cancels out of the fraction entirely (3) It stays locked inside the power with h
Learner guessed: (1) It factors completely out of the fraction
Broadly (teaching): You thought that the starting height b^x factors completely out of the fraction, and that is exactly what the algebra does. Writing the slope formula for b^x lets you factor out b^x, leaving only the slope at x = 0. Exponent rules turn b^(x + h) into b^x * b^h, which shares a common factor of b^x across the whole numerator.
  - Write the rise: The change in height over a step h is b^(x + h) - b^x.
  - Split the power: Using exponent rules, rewrite b^(x + h) as b^x * b^h, so the rise becomes b^x * b^h - b^x.
  - Pull out the common factor: Factor b^x out of the top to get b^x * (b^h - 1) / h.
  - Recognize the rest: The remaining fraction (b^h - 1) / h is just the slope formula at x = 0, because b^0 is 1.
Broadly (check): What part of the fraction (b^(x + h) - b^x) / h allows b^x to separate cleanly from the step size h?
  (1) The addition in the power b^(x + h) turns into multiplication by b^x. [right]
  (2) The step h in the denominator divides directly into the power (x + h). [wrong idea: Thinking the denominator h cancels directly with something in the exponent]
  (3) The term b^x acts as a fixed constant that never depends on x. [wrong idea: Thinking b^x separates because it doesn't change as x moves]
Learner picked: (1) The addition in the power b^(x + h) turns into multiplication by b^x., gut: think-so (thinking: The text mentioned that exponent rules turn b^(x + h) into b^x * b^h, turning the addition in the power into multiplication.)
Broadly (verdict it): That's it. Because b^(x + h) equals b^x * b^h, b^x is a shared factor of both terms in the rise.

## Step 2: Derivative of eˣ (Fact: Because the limit of (e^h - 1)/h as h approaches 0 equals 1, the derivative of e^x equals e^x.)
Broadly (hunch): If the slope of e^x at x = 0 is 1, and the slope at any x is scaled by its height e^x, what is the derivative of e^x? Options: (1) e^x (2) 1 (3) x * e^(x - 1)
Learner guessed: (1) e^x
Broadly (teaching): Your hunch that the derivative is e^x matches what the algebra produces. Because the limit of (e^h - 1)/h as h approaches 0 equals 1, the derivative of e^x equals e^x. Factoring e^x out of the difference quotient leaves only the limit of (e^h - 1)/h, which is 1.
  - Factor the height out: The difference quotient for e^x is (e^(x + h) - e^x)/h, which rewrites as e^x * (e^h - 1)/h.
  - Evaluate the remaining limit: The term (e^h - 1)/h is the slope of e^x at x = 0, which by definition approaches 1 as h approaches 0.
Broadly (check): What is the result when evaluating the derivative limit for e^x at any point x?
  (1) The factor e^x is multiplied by 0, leaving 0. [wrong idea: The limit fraction becomes 0 instead of 1]
  (2) The factor e^x is multiplied by x, leaving x * e^(x - 1). [wrong idea: Confusing the exponential derivative with the power rule]
  (3) The factor e^x is multiplied by 1, leaving e^x. [right]
Learner picked: (3) The factor e^x is multiplied by 1, leaving e^x., gut: think-so (thinking: The text said factoring e^x leaves the limit which is 1, so e^x is multiplied by 1 to get e^x.)
Broadly (verdict it): That's it. Since the limit term equals 1, e^x * 1 leaves the slope as e^x everywhere.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: When you do the slope formula for any exponential curve, you can factor out the height b^x using exponent rules. That leaves just the slope at x = 0, which is the limit of (b^h - 1)/h. For e^x, the slope at x = 0 happens to be 1 because e is about 2.718, so you just multiply e^x by 1 and get e^x.
Broadly: You tied the whole chain together, from factoring out the height to showing how base e makes the remaining slope exactly 1. That is the complete reason eˣ stays eˣ.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope directly to its height, and choosing base e sets that scaling factor to 1. From here, you can see how other bases like 2 or 10 carry their own constant factors when taking a derivative.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 2,
      "note": "The hunch asks for the derivative of eˣ while stating that the slope at x = 0 is 1 and is scaled by height eˣ, plainly giving away the answer eˣ."
    }
  ],
  "echoAccepted": [
    {
      "step": 2,
      "note": "The check could be passed simply by matching the teaching's direct statement that the limit is 1 ('multiplied by 1, leaving e^x') without independent reasoning."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly effectively navigated the learner through factoring the exponential difference quotient and applying the definition of base e to reach the goal. However, Step 2 featured a hunch that leaked its own answer and a check that merely echoed the teaching."
}

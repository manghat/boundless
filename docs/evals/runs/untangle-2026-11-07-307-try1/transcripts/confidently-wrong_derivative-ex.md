Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a function at a specific point tell you about its graph? Options: (1) The height of the curve above the horizontal axis at that point. (2) The total area trapped beneath the curve up to that point. (3) The steepness or slope of the curve at that point.
  Learner chose: The steepness or slope of the curve at that point. (right) Thinking: The derivative tells you the slope or how steep the curve is at that point.
- Q: If you stretch a graph vertically so every point is three times higher, what happens to its slope at each point? Options: (1) The slope becomes three times steeper. (2) The slope stays exactly the same. (3) The slope becomes nine times steeper.
  Learner chose: The slope becomes three times steeper. (right) Thinking: If you multiply the y-values by 3, the rise is 3 times bigger for the same run, so the slope triples.
- Q: For the curve y = 2^x, how is the slope at any point related to the height y at that point? Options: (1) The slope is a fixed multiplier times the height at that point. (2) The slope is a constant number that never changes. (3) The slope equals x times the height at that point.
  Learner chose: The slope equals x times the height at that point. (wrong) Thinking: By the power rule, the derivative pulls down the power x, so the slope should be x times something like the height.
- Q: What is the slope of the curve y = e^x at the point where x = 0? Options: (1) It has a slope of 0. (2) It has a slope of e, approximately 2.718. (3) It has a slope of exactly 1.
  Learner chose: It has a slope of 0. (wrong) Thinking: The derivative is x*e^(x-1). When x = 0, plugging in 0 gives 0 * e^(-1), which is 0.

## Route
1. Derivative as Slope: The derivative at a point on a curve gives the slope of the tangent line at that point. | Multiplying a function's values by a constant multiplies its derivative by that same constant.
2. Exponential Slope Proportionality: For any exponential curve, shifting it horizontally looks like stretching it vertically, which forces its slope at any point to be directly proportional to its height. [ungrounded]
3. The Natural Base e: The base e is chosen specifically so that the slope of y = e^x at x = 0 is exactly 1. [page 4, exact] | Because the slope of y = e^x is proportional to its height and equals 1 at height 1, its slope at any point equals its height e^x. [page 4, exact]

## Sources
[1] 3.2 The Derivative as a Function - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function)
[2] 6.1 Derivatives of Most Useful Functions (https://math.mit.edu/~djk/calculus_beginners/chapter06/section01.html)
[3] lamar.edu (https://tutorial.math.lamar.edu/pdf/common_derivatives_integrals.pdf)
[4] 2.1 The Exponential Function (https://ocw.mit.edu/ans7870/18/18.013a/textbook/HTML/chapter02/section01.html)
[5] Clip 2: Derivative of a Power Series | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/resources/clip-2-derivative-of-a-power-series/)
[6] Session 17: The Exponential Function, its Derivative, and its Inverse | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/part-b-implicit-differentiation-and-inverse-functions/session-17-the-exponential-function-its-derivative-and-its-inverse/)
- [1][2][3] The following sources and derivations are gathered from standard textbook and university course materials (*OpenStax Calculus Volume 1*, *MIT OpenCourseWare 18.01 / 18.013A*, and *Paul's Online Math Notes*
- [1] *OpenStax* sets up the derivative of a function $f(x)$ using the formal difference quotient limit, and evaluates it specifically for exponential functions
- [1] **Apply the limit definition of the derivative**
- [2][4][5] *MIT OpenCourseWare* (18.013A, *Calculus with Applications*, Chapter 2 & 6) presents the characterization of $\exp(x)$ directly via differential equations and Taylor series
- [4] **Axiomatic / Differential Definition of $\exp(x)$**
- [4] *Action:* To construct a function satisfying $f'(x) = f(x)$ with $f(0) = 1$ using term-by-term power rules $\frac{d}{dx}(x^n) = n x^{n-1}$
- [4] Initial value: term at $x=0$ is $1$
- [4] The term whose derivative is $1$ is $x$
- [4][5] $
- [4][5] $
- [6] *Paul's Online Math Notes* and standard syllabi also derive the rule by taking $e^x$ as the inverse of the natural logarithm function $\ln(x)$
- [3] *Rule applied:* Chain rule / derivative of natural logarithm, $\frac{d}{dx}(\ln(y)) = \frac{1}{y} \frac{dy}{dx}$

## Step 1: Exponential Slope Proportionality (Fact: For any exponential curve, shifting it horizontally looks like stretching it vertically, which forces its slope at any point to be directly proportional to its height.)
Broadly (hunch): On an exponential curve like y = 2^x, how does the slope change as the curve climbs higher? Options: (1) The slope stays a constant number everywhere. (2) The slope grows in direct proportion to the height. (3) The slope grows in direct proportion to x squared.
Learner guessed: (2) The slope grows in direct proportion to the height.
Broadly (teaching): You thought the slope grows in direct proportion to the height. That is exactly what happens on every exponential curve. For any exponential curve, shifting it horizontally looks like stretching it vertically, which forces its slope at any point to be directly proportional to its height. Sliding the curve to the left multiplies its height by a fixed factor at every point, which scales the slope at every point by that exact same factor.
  - Slide and stretch look identical: Take the curve y = 2^x. If you shift it 1 unit to the left, every x becomes x + 1, turning 2^(x+1) into 2 * 2^x. Sliding left by 1 unit produces the exact same curve as stretching it vertically by a factor of 2.
  - Sliding preserves slope at each feature: When you slide a rigid shape across the page, slopes do not change: whatever slope the curve had at height 1 just slides over to a new spot, still having that original slope.
  - Stretching scales slope with height: Because that slide is identical to a vertical stretch by 2, every point on the new curve is twice as high, and its slope must be twice as steep. Matching height to slope everywhere means slope is always proportional to height.
Broadly (check): Suppose an exponential curve has a slope of 0.7 at height 1. What is its slope at a point where the curve reaches height 5?
  (1) The slope is 0.7 plus 4, because the height increased by 4. [wrong idea: thinking slope increases by an added constant]
  (2) The slope is 0.7 multiplied by 5 times the previous x-value. [wrong idea: confusing power rule with exponential derivative]
  (3) The slope is 3.5, because the slope scales directly with the height. [right]
Learner picked: (2) The slope is 0.7 multiplied by 5 times the previous x-value., gut: sure (thinking: The power x still has to come down into the derivative, so the slope can't just be a simple multiple of height without factoring in x.)
Broadly (verdict notquite): Power rules bring down an x multiplier, but exponential curves behave differently. The slope depends directly on height, not on x.
  [wrong idea: confusing power rule with exponential derivative]
Broadly (contrast): At x = 0, the curve y = 2^x sits at height 1 and has a positive slope. If the power rule worked here and pulled down x as a multiplier, what would the slope be at that point?
  (1) The slope would be greater than 0.
  (2) The slope would be 0. [right]
  (3) The slope would be negative.
Learner picked: (2) The slope would be 0. (thinking: If you plug in x = 0 with the power rule pulling down x, multiplying by 0 gives 0.)
Broadly (fix): The power rule would multiply by x, making the slope 0 at x = 0, but the curve 2^x is already visibly climbing there. An exponential curve's slope tracks its height, not its x value. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Exponential Slope Proportionality (another go at the same Fact) (Fact: For any exponential curve, shifting it horizontally looks like stretching it vertically, which forces its slope at any point to be directly proportional to its height.)
Broadly (re-teach)
Broadly (fresh check, same teaching): On an exponential curve, point B is 4 times higher than point A. How does the slope at point B compare to the slope at point A?
  (1) The slope at B is the same as the slope at A. [wrong idea: thinking slope stays constant as height changes]
  (2) The slope at B is 16 times as steep as the slope at A. [wrong idea: thinking slope grows quadratically with height]
  (3) The slope at B is 4 times as steep as the slope at A. [right]
Learner picked: (3) The slope at B is 4 times as steep as the slope at A., gut: think-so (thinking: Since the curve is 4 times higher, stretching vertically by 4 multiplies the slope by 4 as well.)
Broadly (verdict it): It. Because slope is directly proportional to height, multiplying the height by 4 multiplies the slope by 4.

## Step 3: The Natural Base e (Fact: The base e is chosen specifically so that the slope of y = e^x at x = 0 is exactly 1.)
Broadly (hunch): At the point (0, 1) where y = e^x crosses the vertical axis, what is the slope of the curve? Options: (1) The slope is 0. (2) The slope is 1. (3) The slope is e.
Learner guessed: (2) The slope is 1.
Broadly (teaching): At (0, 1), the slope of y = e^x is indeed 1. The base e is chosen specifically so that the slope of y = e^x at x = 0 is exactly 1. Different bases produce different initial steepnesses at x = 0, and e is defined as the exact base that makes that initial slope 1.
  - Every exponential curve crosses (0, 1): For any base b, b^0 equals 1, so every exponential curve passes through (0, 1) at height 1.
  - Different bases have different steepnesses at x = 0: A curve like y = 2^x has a slope around 0.69 at x = 0, while y = 3^x has a slope around 1.10 there.
  - Tuning the base tunes the slope: Raising the base steepens the tangent at (0, 1), so picking the number e between 2 and 3 lands the slope at precisely 1.
Broadly (check): If you compare the curves y = 2^x and y = e^x at x = 0, how do their tangent lines compare?
  (1) The tangent line for y = 2^x is steeper than the tangent line for y = e^x. [wrong idea: believing smaller bases produce steeper curves at x = 0]
  (2) Both curves share the exact same slope of 1 at that point. [wrong idea: assuming all exponential curves have the same initial slope]
  (3) The tangent line for y = 2^x is gentler than the tangent line for y = e^x. [right]
Learner picked: (3) The tangent line for y = 2^x is gentler than the tangent line for y = e^x., gut: sure (thinking: Since e is bigger than 2, e^x climbs faster at x = 0 with a slope of 1, whereas 2^x only has a slope of around 0.69, so 2^x is gentler.)
Broadly (verdict it): That's it. Because 2 is smaller than e, its curve rises more slowly at x = 0, giving a slope less than 1.

## Step 4: The Natural Base e (Fact: Because the slope of y = e^x is proportional to its height and equals 1 at height 1, its slope at any point equals its height e^x.)
Broadly (hunch): Knowing that an exponential's slope is always proportional to its height, how does the slope of y = e^x compare to its own height at any point? Options: (1) It equals the height itself. (2) It equals the height squared. (3) It is always half the height.
Learner guessed: (1) It equals the height itself.
Broadly (teaching): You suspected the slope equals the height itself. That matches the curve exactly. Because the slope of y = e^x is proportional to its height and equals 1 at height 1, its slope at any point equals its height e^x. Multiplying the starting height 1 by any factor multiplies both the height and the slope by that same factor.
  - Anchor at the vertical axis: At x = 0, the curve y = e^x sits at height 1, where its slope is exactly 1.
  - Scale to any point: Reaching height e^x means scaling the starting height by e^x, which scales the slope by e^x as well.
Broadly (check): Suppose the curve y = e^x reaches a point where its height y is 10. What is the slope of the curve at that point?
  (1) The slope is 10, because the slope matches the height at every point on the curve. [right]
  (2) The slope is 11, because the height increased by 9 and adds to the initial slope of 1. [wrong idea: adding slope instead of scaling proportionally]
  (3) The slope is 1, because base e was chosen to give the curve a slope of 1. [wrong idea: thinking slope stays fixed at 1]
Learner picked: (1) The slope is 10, because the slope matches the height at every point on the curve., gut: sure (thinking: Since the slope starts at 1 at height 1 and scales directly with the height, at height 10 the slope has to scale up by 10 to equal 10.)
Broadly (verdict it): That's it. At height 1 the slope is 1, so at height 10 the slope scales to 10.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential graphs, sliding sideways is just like stretching vertically, so the slope at any point is always proportional to the height, not based on x like the power rule. The base e is specifically chosen so that at height 1 (where x = 0), the slope is exactly 1. Since the slope scales directly with the height, anywhere on the curve with height e^x will have a slope that also equals e^x.
Broadly: You tied together how shifting an exponential acts like a vertical stretch to force slope proportional to height, and how base e fixes that multiplier to 1 at height 1. Because of that direct link, the slope matches the height eˣ everywhere.
  [landed]

## Close
Broadly: You saw that every exponential curve has a slope proportional to its height, and choosing the base e simply sets that proportion to one-to-one. Next, we will look at what happens when something else sits in that exponent, like e^(2x) or e^(-x).

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The teaching effectively broke the learner's persistent power-rule misconception using a targeted contrast case at x = 0. The geometric framing of slope proportionality and the definition of base e successfully guided the learner to a complete explanation of the goal."
}

Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What happens to the slope of an exponential curve when its height doubles? Options: (1) The slope doubles along with the height. (2) The slope becomes four times as steep. (3) The slope stays the same as before.
  Learner chose: The slope doubles along with the height. (right) Thinking: For any exponential function, the rate of change is directly proportional to its value, so doubling the height doubles the slope.
- Q: What sets the fixed multiplier between slope and height for an exponential curve? Options: (1) The horizontal distance along the curve. (2) The base chosen for the exponential. (3) The height of the curve at zero.
  Learner chose: The base chosen for the exponential. (right) Thinking: The constant of proportionality between the derivative and the function value depends on the base b, specifically ln(b).
- Q: What is the slope of the curve e raised to x at x = 0? Options: (1) 0 (2) 1 (3) e
  Learner chose: 1 (right) Thinking: The derivative of e^x at x = 0 is e^0 = 1, since the multiplier for base e is ln(e) = 1.
- Q: What is the multiplier between height and slope for the curve e raised to x? Options: (1) Exactly 1. (2) The number e. (3) The value of x.
  Learner chose: Exactly 1. (right) Thinking: Since the derivative of e^x is e^x, the slope equals the height, making the multiplier exactly 1.

## Route
1. Exponential slopes match height: The slope of an exponential curve is always a constant multiplier times its current height. | The multiplier between an exponential curve's height and its slope depends solely on the base.
2. The natural base e: The curve e raised to x has a slope of exactly 1 when x is 0. | Because the slope of e raised to x matches its height at zero, its multiplier is 1 at every point.
3. Derivative of eˣ: Because the slope of eˣ equals its height at every point, the derivative of eˣ is eˣ. [page 4]

## Sources
[1] 3.10: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Workbench/Mo's_Math_(IVC_3A_Calculus_I)/03%3A_Derivatives/3.10%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] 1. Differentiation | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/)
[4] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[5] mit.edu (https://ocw.mit.edu/courses/18-01-single-variable-calculus-fall-2006/eHJuAByQf5A.pdf)
[6] Client Challenge (https://www.khanacademy.org/math/ap-calculus-ab/ab-differentiation-1-new/ab-2-7/a/proof-the-derivative-of-is)
- [1][2] *(OpenStax CNX / Mathematics LibreTexts)*
- [2] Let $B(x) = b^x$ where $b > 0$
- [2] Assume that the derivative at zero, $B'(0)$, exists
- [3][4] *(Prof. David Jerison / Online Course Materials)*
- [4] MIT 18.013A presents the exponential function $\exp(x)$ as defined directly by two conditions
- [4] $\exp(0) = 1$
- [4] The function is its own derivative: $\frac{d}{dx}\exp(x) = \exp(x)$
- [4] Geometrically, this means the slope of the curve at $x = 0$ is $1$, the slope at any point is equal to its height ($y$), and the tangent line at any point $x$ intersects the horizontal axis at $x - 1$
- [5] When defined as the inverse of the natural logarithm $y = e^x \iff \ln(y) = x$
- [6] *(Proof: The derivative of $e^x$ is $e^x$)*
- [5] Uses the identity $e^{\ln(u)} = u$ or $y = e^x$

## Step 1: Derivative of eˣ (Fact: Because the slope of eˣ equals its height at every point, the derivative of eˣ is eˣ.)
Broadly (hunch): How does the slope of the curve y = eˣ at any point compare to its height y at that point? Options: (1) It equals the height y (2) It is always 1 (3) It is half the height y
Learner guessed: (1) It equals the height y
Broadly (teaching): You expected the slope of y = eˣ at any point to equal its height y at that point. That is exactly what happens everywhere on the curve. Because the slope of eˣ equals its height at every point, the derivative of eˣ is eˣ. The derivative is simply the formula giving the slope at any x, and for base e that slope is always 1 times the height eˣ.
  - Every exponential curve has slope proportional to height: For any exponential curve, the slope at any input x is a fixed multiplier times its height there.
  - The multiplier for base e is 1: Because the slope of eˣ equals 1 at x = 0 where its height is 1, its fixed multiplier is 1 at every single point.
  - Connecting slope to the derivative: Since the slope at input x equals 1 · eˣ, the slope formula across all x is eˣ, meaning the derivative of eˣ is eˣ.
Broadly (check): A curve has the formula y = 5 · eˣ. What is the slope of this curve at any point x?
  (1) The slope is 5x · eˣ⁻¹, because taking a derivative moves the power to the front and lowers the exponent. [wrong idea: Treating the derivative of e^x like a polynomial power rule where the power drops]
  (2) The slope is eˣ, because the derivative of an exponential with base e is always just eˣ. [wrong idea: Confusing the base e property with always equalling e^x regardless of scaling]
  (3) The slope is 5 · eˣ, because the slope at each point still equals the curve's current height. [right]
Learner picked: (3) The slope is 5 · eˣ, because the slope at each point still equals the curve's current height., gut: sure (thinking: The constant factor scales the height, and since the multiplier for base e is 1, the slope matches the height 5e^x.)
Broadly (verdict it): That's it. Since the multiplier for base e is 1, the slope always matches the exact height of the curve.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope is proportional to its height by a fixed factor depending on its base. For base e (which is just roughly 2.718), that proportionality factor happens to be exactly 1, as shown by its slope of 1 at x = 0. Because its slope is 1 times its height everywhere, the slope at any x is simply eˣ, so its derivative is eˣ.
Broadly: You tied together how the base sets that fixed factor, why base e makes that factor exactly 1, and how that leaves the slope matching its height at eˣ. That completely carries the goal.
  [landed]

## Close
Broadly: You saw that having a multiplier of 1 means the slope of eˣ does not just track its height, but matches it completely at every single point. Next, we will look at what happens when the exponent itself changes speed, like in e raised to 2x.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The edge-finding questions accurately identified the expert learner's prior knowledge, allowing Broadly to focus directly on connecting the slope-height proportionality to the derivative. The learner demonstrated complete mastery in the final explanation."
}

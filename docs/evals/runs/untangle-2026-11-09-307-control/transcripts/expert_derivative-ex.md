Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: Say the curve 2^x grows until its height doubles. What happens to its slope there? Options: (1) The slope stays the same. (2) The slope quadruples. (3) The slope doubles.
  Learner chose: The slope doubles. (right) Thinking: The derivative of an exponential function b^x is proportional to the function itself (d/dx 2^x = ln(2) * 2^x). So if the function value doubles, the slope doubles too.
- Q: For an exponential curve b^x, how does the slope at any x connect to its slope at x = 0? Options: (1) The slope is the height b^x times the slope at x = 0. (2) The slope is just the height b^x, regardless of the slope at x = 0. (3) The slope is the height b^x plus the slope at x = 0.
  Learner chose: The slope is the height b^x times the slope at x = 0. (right) Thinking: By definition of the derivative, d/dx(b^x) = b^x * lim_{h->0}(b^h - 1)/h. The limit term is precisely the slope at x = 0, so the slope at any x is the height b^x times the slope at 0.
- Q: What is the slope of the curve e^x at x = 0? Options: (1) It is about 2.718. (2) It is exactly 1. (3) It is exactly 0.
  Learner chose: It is exactly 1. (right) Thinking: The slope of b^x at x = 0 is lim_{h->0} (b^h - 1)/h = ln(b). For b = e, ln(e) is exactly 1.
- Q: Why is the derivative of e^x equal to e^x instead of a multiple like 2 * e^x? Options: (1) Every exponential curve has a derivative identical to its height. (2) The power rule brings down the exponent of x as a factor of 1. (3) Its slope at x = 0 is 1, so multiplying height by that slope leaves it unchanged.
  Learner chose: Its slope at x = 0 is 1, so multiplying height by that slope leaves it unchanged. (right) Thinking: Since the slope of b^x at any point is its height times its slope at x = 0, and the slope of e^x at x = 0 is 1, multiplying e^x by 1 leaves it as just e^x.

## Route
1. Exponential slope and height: On an exponential graph b^x, doubling the height doubles the slope. | The slope of b^x equals the height b^x multiplied by the curve's slope at x = 0.
2. The natural base e: The graph of e^x has a slope of exactly 1 where it crosses the vertical axis at x = 0. | Because the slope multiplier for e^x is 1, the slope at any point equals the height e^x.
3. Function equal to its derivative: The derivative of eˣ with respect to x is eˣ. [page 1, exact]

## Sources
[1] mit.edu (https://math.mit.edu/~gs/calculus/Article_Exponential.pdf)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] 6.7 Integrals, Exponential Functions, and Logarithms - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/6-7-integrals-exponential-functions-and-logarithms)
[4] 3.2 The Derivative as a Function - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function)
[5] 4.10 Antiderivatives - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/4-10-antiderivatives)
[6] Client Challenge (https://www.khanacademy.org/math/ap-calculus-ab/ab-differentiation-1-new/ab-2-7/a/proof-the-derivative-of-is)
- [1] **Author / Source:** MIT Mathematics department note by Gilbert Strang
- [1] Defines the function pair where Function 1 is distance/height changing, and Function 2 is the velocity $\frac{df}{dt}$ or slope $\frac{dy}{dx}$
- [1] "Function 1 equals Function 2"
- [1] $y = e^x$ solves the differential equation $\frac{dy}{dx} = y$
- [1] What we know: The derivative of $c x^n$ is $n c x^{n-1}$
- [1] Property we use: The product of $e^x$ and $e^X$ is $e^{x+X}$
- [1] Connection we need: The derivative of $e^x$ is $e^x$
- [1] "The slope of $e^x$ is $e^x$"
- [2][3][4] **Chapter / Sections:** Section 3.2 ("The Derivative as a Function") and Section 3.9 / 6.7 ("Derivatives of Exponential and Logarithmic Functions")
- [4] where $f(x)$ is differentiable at $a$ if $f'(a)$ exists
- [2][3] Notation used for the natural exponential function: $y = e^x$
- [2][3][5] The derivative of the natural exponential function satisfies the differentiation formula for $y = e^x$, showing $\frac{d}{dx}[e^x] = e^x$
- [6] A.4 (EK)
- [6] $$\frac{d}{dx}[e^x] = e^x$$
- [6] States that $e^x$ is the function that is the derivative of itself (noting $f(x) = 0$ also satisfies this, and the general solution to $f' = f$ is $A e^x$ where $A$ is a real value)

## Step 1: Function equal to its derivative (Fact: The derivative of eˣ with respect to x is eˣ.)
Broadly (hunch): If you look at the graph of y = eˣ at any point, how does its slope compare to the y-value at that point? Options: (1) It equals the y-value (2) It is always 1 (3) It equals x times the y-value (4) It is double the y-value
Learner guessed: (1) It equals the y-value
Broadly (teaching): At any point on the graph, the slope equals the y-value. The derivative of eˣ with respect to x is eˣ. The derivative is the formula for the slope at any point, and the slope on this curve always matches the height eˣ itself.
  - From slope to derivative: The derivative of a curve gives its slope at every x.
  - Putting the rule together: Because the slope of eˣ at any point equals its height eˣ, the formula for its rate of change is simply eˣ.
Broadly (check): A point on the curve eˣ has a height of 7. What is the slope of the curve at that point?
  (1) 1 [wrong idea: Confusing the slope of eˣ with the slope at x = 0]
  (2) 7 [right]
  (3) Greater than 7 [wrong idea: Thinking slope grows faster than height]
Learner picked: (2) 7, gut: sure (thinking: The slope of e^x at any point equals its height, so if the height is 7, the slope is 7.)
Broadly (verdict it): The slope of eˣ always matches its height. Since the height is 7, the slope is 7.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve b^x, the derivative at any point is proportional to its height, specifically the height times the slope at x = 0. For e^x, the slope at x = 0 happens to be exactly 1, so multiplying the height by 1 leaves the slope equal to the height itself, e^x.
Broadly: You laid out how the slope everywhere scales with height times the slope at zero, and how base e makes that multiplier 1. That ties the whole chain together cleanly.
  [landed]

## Close
Broadly: You saw that every exponential curve matches its own slope up to a starting multiplier, and e is simply the special base picked to make that multiplier 1. From here, you can see how scaling or flipping the input, like in e^(2x) or e^(-x), changes that perfect 1-to-1 match between slope and height.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The tutor efficiently assessed the expert learner's prior knowledge during edge finding and skipped directly to the final concept. The learner demonstrated mastery throughout and gave a thorough explanation of the goal."
}

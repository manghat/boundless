Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a specific point? Options: (1) The height of the curve above the horizontal axis. (2) The steepness of the curve right at that point. (3) The total area trapped beneath the curve up to that point.
  Learner chose: The steepness of the curve right at that point. (right) Thinking: The derivative is just the slope or steepness at that point.
- Q: Suppose a curve's slope at every point is always proportional to its height. What happens to the slope when the curve reaches twice its current height? Options: (1) The slope doubles. (2) The slope quadruples. (3) The slope stays the same.
  Learner chose: The slope doubles. (right) Thinking: If slope is proportional to height, doubling the height means the slope doubles too.
- Q: How does the slope of the curve 2ˣ change as you move along the curve? Options: (1) The slope grows by multiplying by the input x. (2) The slope is a fixed multiplier times the height at that point. (3) The slope stays at one constant number everywhere.
  Learner chose: The slope grows by multiplying by the input x. (wrong) Thinking: Since the power rule brings the exponent down, the derivative should have an x multiplied in front, like x * 2^(x-1).
- Q: Why is the base e chosen instead of a whole number like 2 or 3? Options: (1) It makes the curve flatten out to zero slope at the origin. (2) It matches the circumference of a unit circle. (3) It makes the slope at x = 0 equal exactly 1.
  Learner chose: It makes the curve flatten out to zero slope at the origin. (wrong) Thinking: If the derivative is x * e^(x-1), then at x = 0, plugging in 0 gives 0 * e^(-1) = 0, so the slope must be zero at the origin.

## Route
1. Derivative as Slope: A curve's derivative at a point is the slope of its tangent line there. | When a curve's slope is proportional to its height, doubling its height doubles its slope.
2. Exponential Slope Proportionality: In the limit definition for the slope of b^x, factoring out b^x leaves a multiplier that only depends on the step near zero. [page 3] | The slope of b^x at any point equals the function value b^x multiplied by its slope at x = 0. [page 2]
3. The Special Base e: The number e is specifically defined so that the limit of (e^h - 1) / h equals 1 as h approaches 0. [page 5] | Because its slope at the y-intercept is 1, the derivative of e^x equals e^x times 1, which is e^x. [page 5]

## Sources
[1] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] 6.3: Derivatives of Exponential Functions - K12 LibreTexts (https://k12.libretexts.org/Bookshelves/Mathematics/Calculus/06%3A_Differentiation_-_Multi-Step_Differentiation/6.03%3A_Derivatives_of_Exponential_Functions)
[3] Derivative of the Exponential Function | Calculus I (https://courses.lumenlearning.com/calculus1/chapter/derivative-of-the-exponential-function/)
[4] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[5] Derivative of e<sup>x</sup> - GeeksforGeeks (https://www.geeksforgeeks.org/maths/differentiation-of-e-to-the-power-x/)
[6] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/De_Anza_College/Calculus_I%3A_Differential_Calculus/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
- [1] The text begins with the assumption that the exponential function $B(x) = b^x$, $b > 0$, is defined for every real number and is continuous
- [2][3] Sets up the derivative using the limit definition
- [3] $$= \lim_{h \to 0} \frac{b^x b^h - b^x}{h} \quad (\text{noting that } b^{x+h} = b^x b^h)$$
- [3] $$= \lim_{h \to 0} \frac{b^x(b^h - 1)}{h}$$
- [3] $$= b^x \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [2][4] The factor $\lim_{h \to 0} \frac{b^h - 1}{h}$ represents the derivative of $b^x$ evaluated at $x = 0$ (the slope at the $y$-intercept)
- [5] $$\lim_{h \to 0} \frac{e^h - 1}{h} = 1$$
- [5] $$\frac{d}{dx}[e^x] = e^x \cdot 1 = e^x$$
- [4] Defines the function directly by two conditions
- [4] Its value for argument $0$ is $1$ ($\exp(0) = 1$)
- [4] It is its own derivative
- [4] Its slope is $1$ at $0$
- [4] It grows as $x$ increases, meaning $\exp(x)$ increases faster and faster
- [4] For negative values, it never reaches $0$
- [4] At any point $x$, the tangent line to the curve $y = \exp(x)$ hits the horizontal axis ($0$) at $x - 1$
- [4] Generates the series expansion for $\exp(x)$ by repeatedly integrating/differentiating under these initial conditions
- [6] Uses the fact that $y = e^x$ is the inverse of the natural logarithm function $x = \ln(y)$
- [5] Uses the general rule $\frac{d}{dx}[a^x] = a^x \ln(a)$
- [5] $$\frac{d}{dx}[e^x] = e^x \ln(e)$$
- [5] $$\frac{d}{dx}[e^x] = e^x \cdot 1 = e^x$$

## Step 1: Exponential Slope Proportionality (Fact: In the limit definition for the slope of b^x, factoring out b^x leaves a multiplier that only depends on the step near zero.)
Broadly (hunch): In the difference quotient for b^x, what term can be factored out of every piece of the numerator? Options: (1) b^x (2) h (3) b^h - 1
Learner guessed: (1) b^x
Broadly (teaching): You thought b^x can be factored out of every piece of the numerator. That is exactly what factors out cleanly. In the limit definition for the slope of b^x, factoring out b^x leaves a multiplier that only depends on the step near zero. The exponent rule turns b^(x + h) into b^x * b^h, which lets you pull b^x completely outside the fraction.
  - Write the difference quotient: The slope of b^x over a tiny step h is [b^(x + h) - b^x] / h.
  - Split the sum in the exponent: Because b^(x + h) equals b^x * b^h, the top becomes b^x * b^h - b^x.
  - Factor out the curve value: Pulling out b^x leaves b^x * [(b^h - 1) / h].
  - Notice what is left: The bracketed multiplier [(b^h - 1) / h] contains no x at all, depending solely on the tiny step h near zero.
Broadly (check): What happens to the multiplier [(b^h - 1) / h] when you move along the curve to a much larger input x?
  (1) The multiplier stays completely unchanged regardless of what x is. [right]
  (2) The multiplier is multiplied by the new input x. [wrong idea: Confusing exponential rules with the power rule bringing down an x factor]
  (3) The multiplier gets larger as x increases, matching the steeper curve. [wrong idea: Thinking the multiplier grows with x because the curve gets taller]
Learner picked: (2) The multiplier is multiplied by the new input x., gut: sure (thinking: The derivative has to bring down the exponent x by the power rule, so that multiplier must end up having x multiplied into it as you move along.)
Broadly (verdict notquite): The power rule applies when x is the base, not the exponent. Here, no factor of x enters the multiplier.
  [wrong idea: Confusing exponential rules with the power rule bringing down an x factor]
Broadly (contrast): At input x = 0, the curve 2ˣ has a height of 1 and a steep, upward slant. What would its slope be if an extra factor of x multiplied into the derivative formula?
  (1) The slope would become negative.
  (2) The slope would stay positive.
  (3) The slope would be zero. [right]
Learner picked: (3) The slope would be zero. (thinking: If you multiply by x, then when x is 0, anything multiplied by 0 is 0. So the slope would have to be zero.)
Broadly (fix): Multiplying by the input x would force the slope at x = 0 to be zero, turning the curve flat there. In reality, 2ˣ is already climbing steeply at x = 0, so no factor of x multiplies into its slope. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Exponential Slope Proportionality (another go at the same Fact) (Fact: In the limit definition for the slope of b^x, factoring out b^x leaves a multiplier that only depends on the step near zero.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Suppose you calculate the slope of 2ˣ at x = 1 and then at x = 5. How does the bracketed multiplier [(2ʰ - 1) / h] compare between those two inputs?
Learner: It's the exact same at both inputs because there's no x inside the bracket, only h., gut: think-so (thinking: Wait, the multiplier only has h and 2, not x at all. And if x were multiplied, the slope at 0 would have been flat, which it isn't. So that multiplier doesn't change with x.)
Broadly (verdict it): Spot on. Because x factored out completely, that bracketed multiplier never shifts as you slide along the curve.
  [held: The multiplier stays identical across different inputs because the expression contains only h, not x.; The reasoning correctly ties back to the multiplier being independent of the position along the curve.]

## Step 3: Exponential Slope Proportionality (Fact: The slope of b^x at any point equals the function value b^x multiplied by its slope at x = 0.)
Broadly (hunch): What does the remaining limit expression (b^h - 1) / h represent on the graph of b^x? Options: (1) The slope of the curve at x = 0 (2) The height of the curve at x = 1 (3) The average slope across all points
Learner guessed: (1) The slope of the curve at x = 0
Broadly (teaching): You noticed that the expression looks like the slope of the curve right at x = 0. The slope of b^x at any point equals the function value b^x multiplied by its slope at x = 0. The slope at x = 0 is the limit of (b^h - 1) / h, which is the exact factor left over after factoring out b^x at any input.
  - Recognise the slope at zero: At x = 0, the curve b^x sits at height b^0 = 1. The difference quotient there is (b^(0 + h) - b^0) / h, which simplifies directly to (b^h - 1) / h.
  - Connect the parts: Finding the slope at any x produces b^x multiplied by that same limit of (b^h - 1) / h. That means every exponential curve's slope at any point is just its current height times its slope at the y-intercept.
Broadly (check): Suppose the curve 3^x has a slope of about 1.1 at x = 0. What is its slope at a point where the curve reaches a height of 8?
  (1) The slope is about 8.8. [right]
  (2) The slope is about 1.1. [wrong idea: Thinking the slope is independent of height and stays the baseline slope]
  (3) The slope is about 9.1. [wrong idea: Adding the height to the slope at zero instead of multiplying]
Learner picked: (1) The slope is about 8.8., gut: sure (thinking: Since the slope at any point is just its height times the slope at x = 0, it's 8 times 1.1, which is 8.8.)
Broadly (verdict it): The slope at any point is its height times the slope at zero: 8 times 1.1 gives 8.8.

## Step 4: The Special Base e (Fact: The number e is specifically defined so that the limit of (e^h - 1) / h equals 1 as h approaches 0.)
Broadly (hunch): If base 2 gives a slope less than 1 at the intercept and base 3 gives a slope greater than 1, what base gives a slope of exactly 1? Options: (1) A base between 2 and 3, called e (2) The base 2.5 exactly (3) The base pi
Learner guessed: (1) A base between 2 and 3, called e
Broadly (teaching): A base between 2 and 3, called e, is exactly where that slope lands. The number e is specifically defined so that the limit of (e^h - 1) / h equals 1 as h approaches 0. We pick the constant e precisely so the slope of the curve at the y-intercept is exactly 1.
  - The slope at zero: For any exponential curve b^x, the slope at x = 0 is the limit of (b^h - 1) / h as the step h shrinks to 0.
  - Tuning the base: When b is 2, that multiplier shrinks to about 0.693, and when b is 3, it shrinks to about 1.099.
  - Defining e: Because 1 lies between 0.693 and 1.099, there is one base near 2.718 whose multiplier limit equals exactly 1.
Broadly (check): What is the value of the limit of (b^h - 1) / h as h approaches 0 when b is chosen to be e?
  (1) The limit equals 0. [wrong idea: Confusing e with the natural logarithm of e or assuming the limit equals 0]
  (2) The limit equals e. [wrong idea: Thinking the limit evaluates to the base e itself]
  (3) The limit equals 1. [right]
Learner picked: (3) The limit equals 1., gut: sure (thinking: That's literally how e was chosen—so that the slope at x = 0, which is that limit, equals exactly 1.)
Broadly (verdict it): That's it. The number e is defined specifically so that this multiplier limit turns out to be 1.

## Step 5: The Special Base e (Fact: Because its slope at the y-intercept is 1, the derivative of e^x equals e^x times 1, which is e^x.)
Broadly (hunch): What is the derivative of e^x with respect to x? Options: (1) e^x (2) x * e^(x-1) (3) 1
Learner guessed: (1) e^x
Broadly (teaching): Your hunch that the derivative of e^x is e^x matches what happens. Because its slope at the y-intercept is 1, the derivative of e^x equals e^x times 1, which is e^x. The slope of any exponential curve at any point is its height multiplied by its slope at the y-intercept.
  - Slope equals height times intercept slope: For any base b, the slope of b^x at any point is b^x times its slope at x = 0.
  - The multiplier for base e is 1: At x = 0, the curve e^x has a slope of exactly 1.
Broadly (check): At a point where the curve e^x reaches a height of 5, what is the slope of the curve there?
  (1) The slope is 1. [wrong idea: thinking the slope is fixed at 1 everywhere because it is 1 at the intercept]
  (2) The slope is 6. [wrong idea: adding the intercept slope instead of multiplying]
  (3) The slope is 5. [right]
Learner picked: (3) The slope is 5., gut: sure (thinking: The slope is its height times the slope at 0, which is 1. So 5 times 1 is 5.)
Broadly (verdict it): That's it. The slope equals the height times 1, so at height 5 the slope is exactly 5.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, when you take the derivative, you can factor out b^x, leaving the slope at x = 0 as a constant multiplier. So the slope anywhere is just the height b^x times that slope at zero. The base e is specially picked so that its slope at x = 0 is exactly 1, which means the derivative of e^x is just e^x times 1, or simply e^x.
Broadly: You tied every link together cleanly: factoring out the height leaves the slope at zero, and picking base e sets that multiplier to 1 so the slope stays eˣ. That completely explains the goal.
  [landed]

## Close
Broadly: You saw that every exponential curve has a slope proportional to its height, and choosing base e simply sets that proportionality factor to 1. From here, you can use this exact 1-to-1 match between slope and height to quickly solve differential equations where growth depends directly on current size.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 4,
      "note": "The check asked for the value of the limit when b is e, which could be answered with '1' simply by echoing the teaching's direct statement that the limit 'equals 1 as h approaches 0'."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The contrast question in Step 1 effectively dismantled the learner's persistent power-rule misconception by evaluating slope at zero. The learner subsequently grasped the proportionality of exponential slopes and clearly explained the overarching goal."
}

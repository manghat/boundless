Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve at a chosen point tell you about the graph? Options: (1) The steepness of the curve at that chosen point. (2) The vertical height of the curve at that chosen point. (3) The total area underneath the curve up to that chosen point.
  Learner chose: The steepness of the curve at that chosen point. (right) Thinking: Derivative means the slope or steepness at a point.
- Q: If the derivative of a curve equals zero at a specific point, what does the curve look like right there? Options: (1) It crosses directly through the horizontal axis. (2) It is completely flat and level. (3) It drops straight down like a vertical cliff.
  Learner chose: It is completely flat and level. (right) Thinking: If the slope is zero, the line isn't going up or down, so it's flat.
- Q: Suppose you move along an exponential curve until its height doubles. What happens to its slope? Options: (1) The slope becomes four times as steep. (2) The slope becomes twice as steep. (3) The slope stays exactly the same as before.
  Learner chose: The slope becomes twice as steep. (right) Thinking: Since the rate of growth is proportional to where you are, if the height doubles the slope should double too.
- Q: For a curve bˣ, the slope at each point is (multiplier) × bˣ. What sets the value of this multiplier? Options: (1) The specific base number chosen for the curve. (2) The horizontal position along the axis. (3) The vertical height of the curve at that point.
  Learner chose: The specific base number chosen for the curve. (right) Thinking: The multiplier depends on the base b you're using for the curve.
- Q: At the point where eˣ crosses the vertical axis (height 1), what is the slope of the curve? Options: (1) Exactly 0. (2) Exactly 1. (3) Approximately 2.718.
  Learner chose: Approximately 2.718. (wrong) Thinking: Since e is around 2.718, I feel like the slope there matches the base value of 2.718.

## Route
1. Derivative as Slope: The derivative of a function at a point is the slope of the tangent line to the graph at that point. | Where a derivative is zero, the curve is completely flat horizontally.
2. Proportional Growth of Exponentials: For an exponential curve, doubling the height at a point doubles the slope at that point. | The constant multiplier linking slope to height on an exponential curve depends only on the base.
3. The Special Base e: The number e is defined so that the slope of e^x at x = 0 equals 1. [page 5, exact]
4. Derivative of eˣ: Because the slope multiplier for base e is 1, the derivative of e^x at any point is simply e^x. [page 5, exact]

## Sources
[1] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] 3.8: Derivatives of Exponential and Logarithmic functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Mount_Royal_University/Calculus_for_Scientists_I/3%3A_Derivatives/3.8%3A_Derivatives_of_Exponential_and__Logarithmic_functions)
[3] Ch. 6 Review Exercises - Calculus Volume 2 | OpenStax (https://openstax.org/books/calculus-volume-2/pages/6-review-exercises)
[4] Clip 1: Derivative of ax | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/resources/clip-1-derivative-of-ax/)
[5] mit.edu (https://ocw.mit.edu/courses/18-01-single-variable-calculus-fall-2006/lec6.pdf)
[6] Clip 1: Differentiation Formulas | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/resources/clip-1-differentiation-formulas/)
- [1] OpenStax presents the derivative of $e^x$ by linking it to the natural logarithm function $y = \ln x$
- [1] If $x > 0$ and $y = \ln x$, then $e^y = x$
- [2] $$\frac{dy}{dx} = \frac{1}{e^y} = \frac{1}{x}$$
- [3] $$e^x = \sum_{n=0}^\infty \frac{1}{n!} x^n$$
- [3] $$\sum_{n=1}^\infty \frac{n}{n!} x^{n-1} = \sum_{n=1}^\infty \frac{1}{(n-1)!} x^{n-1} = \sum_{k=0}^\infty \frac{1}{k!} x^k = e^x$$
- [4] $$\lim_{\Delta x \to 0} \frac{a^{x + \Delta x} - a^x}{\Delta x} = a^x \lim_{\Delta x \to 0} \frac{a^{\Delta x} - 1}{\Delta x}$$
- [5][6] The factor $\lim_{h \to 0} \frac{a^h - 1}{h}$ represents the derivative of $a^x$ evaluated at $x = 0$ (denoted $M(a)$ or the slope at $x = 0$)
- [5] $$M(e) = 1 \quad \text{or} \quad \lim_{h \to 0} \frac{e^h - 1}{h} = 1 \quad \text{or} \quad \left.\frac{d}{dx}(e^x)\right|_{x=0} = 1$$
- [4][5] $$\frac{d}{dx}(e^x) = e^x \cdot \lim_{h \to 0} \frac{e^h - 1}{h} = e^x \cdot 1 = e^x$$

## Step 1: The Special Base e (Fact: The number e is defined so that the slope of e^x at x = 0 equals 1.)
Broadly (hunch): When the curve e^x crosses the vertical axis at height 1, what is its slope? Options: (1) It has a slope of 0 (2) It has a slope of 1 (3) It has a slope of 2.718
Learner guessed: (3) It has a slope of 2.718
Broadly (teaching): You thought the slope might match the number itself, around 2.718. The number e is defined so that the slope of e^x at x = 0 equals 1. Mathematicians chose this specific base precisely so the curve would rise at a neat 45-degree angle where it crosses the vertical axis.
  - Compare different bases: At x = 0, every curve b^x crosses the vertical axis at height 1. For base 2, the curve 2^x has a slope around 0.693, which is shallower than 1.
  - Step up the base: For base 3, the curve 3^x is steeper, having a slope around 1.099 where it crosses the axis.
  - Pin down the exact target: Between 2 and 3, there is one exact base that makes the slope neither shallower nor steeper than 1, but exactly 1. We name that base e.
Broadly (check): Suppose a scientist wants a curve b^x whose slope at the vertical axis is shallower than 1. Which base b must they choose?
  (1) A base greater than e, because larger bases grow more gently at first. [wrong idea: thinking larger bases create shallower initial slopes]
  (2) A base smaller than e, because smaller bases start off with a gentler tilt. [right]
  (3) A base smaller than 1, because any base between 1 and e produces a slope of exactly 1. [wrong idea: confusing the value of e with the threshold slope]
Learner picked: (2) A base smaller than e, because smaller bases start off with a gentler tilt., gut: think-so (thinking: The text said base 2 had a slope shallower than 1 and base e makes it 1, so smaller bases give a shallower slope.)
Broadly (verdict it): That's it. Since base e gives a slope of exactly 1, any base smaller than e produces a slope less than 1.

## Step 2: Derivative of eˣ (Fact: Because the slope multiplier for base e is 1, the derivative of e^x at any point is simply e^x.)
Broadly (hunch): If a curve's rate of change is proportional to its value and equals 1 when its value is 1, what is its rate of change at any input x? Options: (1) 1 (2) e^x (3) x · e^(x-1)
Learner guessed: (2) e^x
Broadly (teaching): Your hunch that the rate of change is e^x fits directly. Because the slope multiplier for base e is 1, the derivative of e^x at any point is simply e^x. The slope of an exponential curve is always its fixed base multiplier times its height, and for base e that multiplier is 1.
  - Slope equals multiplier times height: Every exponential curve b^x has a slope at each point equal to (slope multiplier) * b^x.
  - Multiply by 1: For the curve e^x, the base was chosen so that the slope multiplier is exactly 1.
Broadly (check): At a certain point along the curve e^x, the graph reaches a height of 50. What is the slope of the curve at that point?
  (1) The slope is 51, because the derivative adds the initial slope of 1 to the height. [wrong idea: thinking the derivative requires adding or subtracting 1 from the value]
  (2) The slope is 2.718, because the slope of an exponential is always set by its base value. [wrong idea: confusing the slope with the base e itself]
  (3) The slope is 50, because the slope of e^x always equals its height. [right]
Learner picked: (3) The slope is 50, because the slope of e^x always equals its height., gut: think-so (thinking: The lesson says the multiplier is 1, so the slope of e^x always equals its height.)
Broadly (verdict it): That's it. Since the slope multiplier is 1, the slope at any point matches the height at that point exactly.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the slope is always some multiplier times the height. The base e was picked specifically so that the slope multiplier is 1 at height 1. Since the multiplier is just 1, the slope everywhere equals its height, which means the derivative of e^x is just e^x.
Broadly: You connected how the slope scales with height to why picking base e makes that multiplier 1 everywhere. That directly explains why the derivative of eˣ is eˣ.
  [landed]

## Close
Broadly: You saw that base e was chosen specifically so its slope multiplier is 1, making the steepness of eˣ match its exact height anywhere on the graph. That perfect 1-to-1 match between height and slope is why handling rates of change for other bases always routes right back through e.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The teaching clearly linked the definition of base e to the slope multiplier of exponential curves. The learner grasped each step and provided a coherent, accurate explanation of the goal in their own words."
}

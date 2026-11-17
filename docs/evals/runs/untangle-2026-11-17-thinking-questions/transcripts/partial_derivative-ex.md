Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you about a point on that curve? Options: (1) How much total area sits trapped beneath the curve (2) How high the curve sits above the horizontal axis (3) How steep the curve is at that single point
  Learner chose: How steep the curve is at that single point (right) Thinking: I remember derivative means the slope or how steep the line is at a point.
- Q: Say a curve has a slope proportional to its height. What happens to its slope when the curve gets twice as tall? Options: (1) The slope becomes twice as steep as before (2) The slope stays the exact same value as before (3) The slope becomes four times as steep as before
  Learner chose: The slope becomes twice as steep as before (right) Thinking: If it's proportional, when the height doubles, the slope should double too.
- Q: For an exponential curve bˣ, how does the slope at any point connect to its height? Options: (1) The slope is a single fixed number that never changes with height (2) The slope equals the curve's height times a fixed multiplier (3) The slope equals x times the base raised to the power x minus 1
  Learner chose: The slope equals the curve's height times a fixed multiplier (right) Thinking: The previous question was about slope being proportional to height, so it should be the height times some number.
- Q: Where on the curve bˣ can you read off the value of its slope multiplier directly? Options: (1) By checking the slope of the curve where x is 0 (2) By checking where the curve crosses the horizontal line y = 0 (3) By checking the height of the curve where x is 1
  Learner chose: By checking the height of the curve where x is 1 (wrong) Thinking: When x is 1, b^1 is just b, so I'd guess looking at height at x=1 gives the base or multiplier directly.
- Q: What is the slope multiplier when the base of an exponential curve is e? Options: (1) The multiplier is equal to exactly 1 (2) The multiplier is equal to e, which is about 2.718 (3) The multiplier is equal to 0
  Learner chose: The multiplier is equal to e, which is about 2.718 (wrong) Thinking: Since e is just a specific number around 2.718, I think the multiplier should just be e itself.

## Route
1. Derivative as Slope: The derivative of a function gives the slope of the curve at each point. | When a curve's slope is proportional to its height, doubling the height doubles its steepness.
2. Exponential Slope Factor: The slope of an exponential curve at x = 0 is the exact multiplier that links height to slope everywhere on the curve. [page 2]
3. The Base e: The base e is chosen specifically so that the slope of eˣ at x = 0 is 1. [page 2, exact] | Because its multiplier is 1, the slope of eˣ at any point equals its height eˣ. [page 1]

## Sources
[1] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[2] 10.2: Derivatives of Exponential Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Differential_Calculus_for_the_Life_Sciences_(Edelstein-Keshet)/10%3A_Exponential_Functions/10.02%3A_Derivatives_of_Exponential_Functions)
[3] Client Challenge (https://www.khanacademy.org/math/ap-calculus-ab/ab-differentiation-1-new/ab-2-7/a/proof-the-derivative-of-is)
[4] Client Challenge (https://uk.khanacademy.org/transcript/xab5c9216515acc81)
[5] Client Challenge (https://www.khanacademy.org/math/grade-12-math-snc-aligned/x35fdd21198d6755b:higher-order-derivatives/x35fdd21198d6755b:application-of-chain-rule/a/differentiating-exponential-functions-review)
- [1] **URL:** `ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/`
- [1] And it is its own derivative."
- [1] "Which means its slope is $1$ at $0$ and it grows as $x$ and hence $\exp x$ increases, so that it increases faster and faster."
- [1] "At any point $x$, the tangent line to the curve $y = \exp(x)$ hits $0$ at $x - 1$."
- [1] The series for $\exp x$ is constructed directly from the fact that it is its own derivative and equals $1$ at $0$.
- [2] **URL:** `math.libretexts.org`
- [2] Derives the derivative of a general base $a^x$ using the limit definition of the derivative:
- [2] Defines the constant $C_a$ (or slope at the origin) as:
- [2] yielding $\frac{d}{dx}[a^x] = C_a a^x$.
- [2] Identifies the natural base $e$ specifically as the choice of base $a$ that forces this constant factor to be $1$:
- [2] Concludes that because $C_e = 1$, the derivative simplifies exactly to:
- [3] **URL:** `khanacademy.org/math/`
- [4] or alternately as $n \to 0$
- [3][4] Evaluates $\lim_{\Delta x \to 0} \frac{e^{\Delta x} - 1}{\Delta x}$ by substituting or evaluating the limit expression using the base definition, showing that the factor evaluates to $1$, establishing that $\frac{d}{dx}[e^x] = e^x$.
- [5] Also presents the general relationship:
- [5] noting that $e^x$ is the specific case where $a = e$, and since $\ln(e) = 1$, the formula yields $e^x$.

## Step 1: Exponential Slope Factor (Fact: The slope of an exponential curve at x = 0 is the exact multiplier that links height to slope everywhere on the curve.)
Broadly (hunch): Where on the curve bˣ is the slope exactly equal to the multiplier? Options: (1) At x = 0 (2) At x = 1 (3) At x = b
Learner guessed: (2) At x = 1
Broadly (teaching): Looking at x = 1 is tempting because b¹ equals b, but the slope only equals the multiplier when the curve's height is 1. The slope of an exponential curve at x = 0 is the exact multiplier that links height to slope everywhere on the curve. Every exponential curve bˣ has a height of 1 at x = 0, so multiplying that height by the multiplier leaves the multiplier itself as the slope.
  - Check the height at zero: No matter which base b you choose, b⁰ is always 1, so the curve always crosses the vertical axis at a height of 1.
  - Apply the proportional rule: Since the slope anywhere equals the height times the fixed multiplier, the slope at x = 0 equals 1 times that multiplier.
  - Read off the multiplier: Because 1 times any number is just that number, the steepness of the curve right at x = 0 is the multiplier itself.
Broadly (check): Suppose an exponential curve has a slope of 0.693 at x = 0. What is its slope at a point where its height reaches 10?
  (1) 6.93 [right]
  (2) 10.693 [wrong idea: adding the slope at zero to height instead of multiplying]
  (3) 0.693 [wrong idea: thinking the slope stays constant at 0.693 everywhere]
Learner picked: (1) 6.93, gut: think-so (thinking: The slope anywhere equals the height times the fixed multiplier, so 10 times 0.693.)
Broadly (verdict it): That's it. Since the slope at zero is the fixed multiplier, the slope at height 10 is 10 times 0.693.

## Step 2: The Base e (Fact: The base e is chosen specifically so that the slope of eˣ at x = 0 is 1.)
Broadly (hunch): What is the slope of the curve eˣ right at x = 0? Options: (1) 0 (2) 1 (3) e
Learner guessed: (3) e
Broadly (teaching): You might guess that the slope of eˣ at x = 0 is e itself, around 2.718. The base e is chosen specifically so that the slope of eˣ at x = 0 is 1. Defining e by this starting slope makes the multiplier that links height to slope equal to 1.
  - Different bases give different starting slopes: For base 2, the slope of 2ˣ at x = 0 is about 0.693. For base 3, the slope of 3ˣ at x = 0 is about 1.099.
  - Picking the base for a slope of 1: Because 1 lies between 0.693 and 1.099, there is one base between 2 and 3 whose slope at x = 0 is exactly 1. We name that base e.
Broadly (check): At x = 0, every curve bˣ passes through height 1. How does the slope of 2ˣ compare to the slope of eˣ at x = 0?
  (1) The slope of 2ˣ at x = 0 is identical to the slope of eˣ. [wrong idea: thinking all exponential curves have the same slope where they share height 1]
  (2) The slope of 2ˣ at x = 0 is steeper than the slope of eˣ. [wrong idea: thinking a smaller base starts steeper because it grows faster early on]
  (3) The slope of 2ˣ at x = 0 is less steep than the slope of eˣ. [right]
Learner picked: (3) The slope of 2ˣ at x = 0 is less steep than the slope of eˣ., gut: think-so (thinking: The text says base 2 has a slope of about 0.693 and e has a slope of 1, so 2^x is less steep.)
Broadly (verdict it): That's it. At x = 0, the slope of 2ˣ is around 0.693, which is shallower than the slope of 1 for eˣ.

## Step 3: The Base e (Fact: Because its multiplier is 1, the slope of eˣ at any point equals its height eˣ.)
Broadly (hunch): How does the slope of the curve eˣ at any point compare to its height there? Options: (1) It is smaller (2) It is equal (3) It is larger
Learner guessed: (2) It is equal
Broadly (teaching): You thought the slope equals the height at any point, and that matches what happens. Because its multiplier is 1, the slope of eˣ at any point equals its height eˣ. The slope of an exponential curve is always its height multiplied by its slope at x = 0, which for eˣ is 1.
  - Every exponential curve scales its slope by its start: For any exponential curve, the slope at any height equals that height times the slope at x = 0.
  - The multiplier for base e is 1: The base e is chosen so its slope at x = 0 is 1, meaning the multiplier on the height is simply 1.
Broadly (check): Suppose the curve eˣ reaches a height of 7.39 at a certain point. What is the derivative of eˣ at that point?
  (1) The derivative is 1. [wrong idea: thinking the derivative of eˣ is always 1 everywhere]
  (2) The derivative is 7.39 times e. [wrong idea: multiplying by e instead of using the multiplier 1]
  (3) The derivative is 7.39. [right]
Learner picked: (3) The derivative is 7.39., gut: sure (thinking: The text said the slope of e^x at any point equals its height, so if the height is 7.39 the derivative should just be 7.39.)
Broadly (verdict it): Because the slope multiplier for eˣ is 1, the derivative at any point is 1 times its height, which gives 7.39.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the slope is always proportional to the height times whatever the slope is at x = 0. The number e is special because its slope at x = 0 is picked to be exactly 1. So the slope at any point is just 1 times the height, which means the derivative of eˣ is just eˣ.
Broadly: You tied the multiplier at zero straight to the special choice of e, showing neatly how multiplying the height by 1 leaves the slope equal to eˣ itself.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope by multiplying its height, but only base e sets that multiplier to exactly 1. Next, we will look at how functions with an inner rate, like e^(2x), change that clean 1-to-1 match.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session guided the learner cleanly through how exponential slopes scale with height and why base e sets that multiplier to one. The learner applied the concepts on each check and articulated the complete reasoning independently in the final explanation."
}

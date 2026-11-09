Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a specific point? Options: (1) The height of the curve above the horizontal axis at that point. (2) The total area trapped under the curve up to that point. (3) The steepness of the line touching the curve at that point.
  Learner chose: The steepness of the line touching the curve at that point. (right) Thinking: The derivative is just the slope or steepness of the tangent line at that point.
- Q: If a curve's slope at every point equals its current height, what happens to the slope as the curve rises from height 2 to height 6? Options: (1) The slope triples from 2 to 6 just like the height does. (2) The slope grows by 2 because steepness lags behind height. (3) The slope stays the same because the rule relates them everywhere.
  Learner chose: The slope triples from 2 to 6 just like the height does. (right) Thinking: If the slope equals the height at every point, then when the height goes from 2 to 6, the slope has to go from 2 to 6 as well.
- Q: For the curve 2ˣ, how does the slope at any point relate to the curve's height there? Options: (1) The slope is x multiplied by 2 raised to the power x minus 1. (2) The slope equals the fixed number 2 at every point along the curve. (3) The slope is the height multiplied by a fixed constant.
  Learner chose: The slope is x multiplied by 2 raised to the power x minus 1. (wrong) Thinking: You just use the power rule, so you bring the x down to the front and decrease the power by 1.
- Q: What is the slope of the curve eˣ right where it crosses the vertical axis at x = 0? Options: (1) About 2.718, matching the value of the base e. (2) Exactly 1, by the definition of the base e. (3) Zero, because growth is just getting started at that point.
  Learner chose: Zero, because growth is just getting started at that point. (wrong) Thinking: If the derivative is x*e^(x-1), plugging in x = 0 gives 0 * e^(-1), which is 0.

## Route
1. Derivative as Slope: A function's derivative at a point equals the slope of the line touching the graph at that single point. | When a curve's slope at every point equals its height, the curve gets steeper in exact lockstep with how tall it is.
2. Exponential rate of change: The slope of an exponential curve bˣ at any point equals its height bˣ multiplied by a fixed constant. [page 6] | The fixed constant that scales the slope of bˣ is the slope of the curve at x = 0. [page 6]
3. The natural base e: The number e is defined so that the tangent slope of eˣ at the point (0, 1) is exactly 1. [page 6, exact] | Because its slope multiplier is 1, the derivative of eˣ at every point equals eˣ. [page 2]

## Sources
[1] 1. Differentiation | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/)
[2] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[3] Calculus I - Derivatives of Exponential and Logarithm Functions (https://tutorial.math.lamar.edu/classes/calci/diffexplogfcns.aspx)
[4] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[5] 3.2 The Derivative as a Function - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function)
[6] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
- [1][2][3][4] The following source notes are gathered from high-trust university and standard textbook references: **OpenStax *Calculus Volume 1*** (Gilbert Strang & Edwin “Jed” Herman), **MIT OpenCourseWare *Single Variable Calculus* (18.01 / 18.013A)**, and **Paul's Online Math Notes (*Calculus I*)**
- [5][6] **Section 3.2 ("The Derivative as a Function") & Section 3.9 ("Derivatives of Exponential and Logarithmic Functions")**
- [5] $$f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}$$
- [6] $$\lim_{h \to 0} \frac{b^{x+h} - b^x}{h} = \lim_{h \to 0} \frac{b^x b^h - b^x}{h}$$
- [6] $$= b^x \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [6] The limit $\lim_{h \to 0} \frac{b^h - 1}{h}$ corresponds to $B'(0)$, the slope of the tangent line to the curve at the point $(0, 1)$
- [6] The constant $e$ is characterized such that the tangent line to $y = e^x$ at $(0, 1)$ has a slope equal to $1$
- [1] **Unit on Differentiation & Transcendental Functions: "The Exponential Function, its Derivative, and its Inverse"**
- [2] $\exp(0) = 1$
- [2] It is its own derivative: $\frac{d}{dx}\exp(x) = \exp(x)$
- [2] Geometric notation: The tangent line to the curve $y = \exp(x)$ at any point $x$ hits the x-axis ($y = 0$) at $x - 1$
- [3] **Calculus I: "Derivatives of Exponential and Logarithm Functions"**

## Step 1: Exponential rate of change (Fact: The slope of an exponential curve bˣ at any point equals its height bˣ multiplied by a fixed constant.)
Broadly (hunch): When an exponential curve doubles in height, what happens to its steepness? Options: (1) It doubles (2) It stays the same (3) It drops to zero
Learner guessed: (1) It doubles
Broadly (teaching): When an exponential curve doubles in height, its steepness doubles right along with it. The slope of an exponential curve bˣ at any point equals its height bˣ multiplied by a fixed constant. Taking a small step sideways multiplies the height by a set factor everywhere along the curve, which scales the rise and the slope by that exact same amount.
  - Look at the rise over a tiny step: To find the steepness, you compare the height at x to the height a tiny step forward at x + h. That new height is b^(x + h), which factors into bˣ * bʰ.
  - Factor out the current height: The change in height over that tiny step is bˣ * bʰ - bˣ. Pulling out bˣ leaves bˣ * (bʰ - 1).
  - Divide by the step size: Dividing that change by the step size h gives bˣ * ((bʰ - 1) / h). The fraction on the right depends only on the base b and the step size h, not on where you are along the curve.
  - The slope matches the height scaled by one number: As h shrinks toward zero, ((bʰ - 1) / h) settles to one unchanging number. That means the slope at any x is just the height bˣ multiplied by this fixed constant.
Broadly (check): On the curve 3ˣ, the slope at x = 1 is about 3.3. What is the slope at x = 2, where the curve's height is three times taller?
  (1) It stays at 3.3, because the multiplier for the curve is a fixed constant. [wrong idea: Confusing constant factor with constant slope]
  (2) It becomes 2 multiplied by 3 raised to the power 1, giving 6. [wrong idea: Applying the power rule to exponential functions]
  (3) It triples to about 9.9, because the slope scales directly with the height. [right]
Learner picked: (2) It becomes 2 multiplied by 3 raised to the power 1, giving 6., gut: sure (thinking: The derivative is found with the power rule, so at x = 2 it has to be 2 * 3^(2-1), which is 2 * 3 = 6.)
Broadly (verdict notquite): That applies the power rule, which only works when the base is x and the exponent is a fixed number. For an exponential curve, the slope scales with the curve's height instead.
  [wrong idea: Applying the power rule to exponential functions]
Broadly (contrast): Look at the curve 2ˣ at x = 0. Its height there is 1, and the curve climbs as it moves to the right. What is its slope at x = 0?
  (1) It is 0, because multiplying by the exponent 0 flattens it out.
  (2) It is about 0.69, because the curve is already tilting upward. [right]
Learner picked: (1) It is 0, because multiplying by the exponent 0 flattens it out. (thinking: Plugging 0 into x * 2^(x-1) gives 0 * 2^(-1), which is 0, so multiplying by 0 has to make the slope 0.)
Broadly (fix): The power rule treats the base as the variable, which would incorrectly predict a flat slope of 0 at x = 0. Because 2ˣ is an exponential curve, its slope scales with its height, keeping it tilted upward at about 0.69. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 2: Exponential rate of change (another go at the same Fact) (Fact: The slope of an exponential curve bˣ at any point equals its height bˣ multiplied by a fixed constant.)
Broadly (re-teach, angle: contrasting-case) [another contrast: the wrong idea is deep]
Broadly (teaching): You reached for bringing the power down to the front and dropping the power by 1. That power rule works when the variable sits in the base, but it breaks when the variable sits up in the power. The slope of an exponential curve bˣ at any point equals its height bˣ multiplied by a fixed constant. When the input moves into the exponent, every step forward multiplies the height rather than adding powers, so steepness scales directly with the current height instead of changing by a power rule.
  - Compare the two shapes: On a power curve like x², the base x varies while the power 2 stays fixed, so the power rule 2x gives the slope. On an exponential curve like 2ˣ, the base 2 stays fixed while the power x varies.
  - See where the power rule breaks: If you applied the power rule to 2ˣ at x = 0, you would get 0 · 2⁻¹ = 0. But 2ˣ is already climbing uphill through (0, 1), so its slope cannot be flat.
  - Steepness scales with height: Because each step forward multiplies 2ˣ by a steady factor, the rise over that step also multiplies by that same factor. The slope does not depend on a changing power, but directly matches the height multiplied by one fixed number.
Broadly (check): For the curve 4ˣ, the slope at x = 1 is about 5.5. What is the slope at x = 2, where the curve has grown 4 times taller?
  (1) The slope is 8, because using the power rule gives 2 multiplied by 4 raised to the power 1. [wrong idea: Applying the power rule to exponential functions]
  (2) The slope is about 22.0, because the slope scales fourfold along with the height. [right]
Learner picked: (2) The slope is about 22.0, because the slope scales fourfold along with the height., gut: think-so (thinking: Wait, it makes a good point about x=0 not being flat since the curve is clearly going uphill there. If the power rule gave 0 there, it must really break for exponentials, so the slope has to scale with height instead: 5.5 times 4 is 22.)
Broadly (verdict it): Because height multiplied by 4, the steepness also multiplied by 4. An exponential curve's slope is always its height times that same fixed number.

## Step 3: Exponential rate of change (Fact: The fixed constant that scales the slope of bˣ is the slope of the curve at x = 0.)
Broadly (hunch): How does the slope of bˣ at x = 0 compare to the fixed multiplier that scales its slope everywhere? Options: (1) They are the exact same value (2) The slope at zero is always 1 (3) The slope at zero is 0
Learner guessed: (1) They are the exact same value
Broadly (teaching): They are indeed the exact same value. The fixed constant that scales the slope of bˣ is the slope of the curve at x = 0. At x = 0, the height b⁰ is 1, so the slope there is 1 times the fixed multiplier.
  - Check the height at the start: Every curve bˣ crosses the vertical axis at (0, 1), because any base raised to the power 0 is 1.
  - Apply the scaling rule at that point: The slope at any point equals its height times the fixed multiplier. At x = 0, the slope is 1 times the multiplier, which leaves just the multiplier itself.
Broadly (check): Suppose the curve 2ˣ has a slope of about 0.693 right where it crosses x = 0. What is the slope of 2ˣ at a point where the curve reaches height 8?
  (1) The slope is about 5.544, because the height 8 is multiplied by 0.693. [right]
  (2) The slope remains about 0.693, because the slope multiplier stays constant across the entire curve. [wrong idea: Thinking the slope at any point is just the starting slope unchanged]
  (3) The slope is about 8.693, because you add the slope at the start to the height. [wrong idea: Thinking the slope multiplier is added to the height rather than multiplied]
Learner picked: (1) The slope is about 5.544, because the height 8 is multiplied by 0.693., gut: sure (thinking: Since we just saw that the slope scales directly with the height, you multiply the height 8 by the multiplier 0.693 to get 5.544.)
Broadly (verdict it): That's it. Since the multiplier is 0.693, the slope at height 8 is 8 times 0.693.

## Step 4: The natural base e (Fact: The number e is defined so that the tangent slope of eˣ at the point (0, 1) is exactly 1.)
Broadly (hunch): What base gives a slope of exactly 1 when its curve crosses the vertical axis at (0, 1)? Options: (1) The base e (2) The base 2 (3) The base 10
Learner guessed: (1) The base e
Broadly (teaching): You picked the base e, and that is precisely the special base that does it. The number e is defined so that the tangent slope of eˣ at the point (0, 1) is exactly 1. Choosing the base e tunes the curve's initial tilt at the vertical axis so that its slope starts at 1.
  - Tuning the slope at the axis: Every exponential curve bˣ crosses the vertical axis at (0, 1). A base like 2 gives a slope around 0.693 there, while a base like 3 gives a steeper slope around 1.099.
  - Pinning down e: Between 2 and 3 sits the base e, near 2.718. It is chosen so that the tangent slope of eˣ at (0, 1) lands squarely on 1.
Broadly (check): The curve 2ˣ has a slope of about 0.693 at (0, 1), and 3ˣ has a slope of about 1.099 at (0, 1). Why does the special base e sit between 2 and 3?
  (1) Because the curve eˣ must reach a height of 1 halfway between heights 2 and 3. [wrong idea: Confusing height at the axis with slope]
  (2) Because e is defined as the midway average between base 2 and base 3. [wrong idea: Thinking e is an average or midpoint of integer bases]
  (3) Because the slope 1 at (0, 1) falls between the slopes 0.693 and 1.099. [right]
Learner picked: (3) Because the slope 1 at (0, 1) falls between the slopes 0.693 and 1.099., gut: sure (thinking: Since e is defined so that its slope at (0, 1) is exactly 1, and 1 is right between 0.693 and 1.099, the base e has to be between 2 and 3.)
Broadly (verdict it): That's it. Raising the base makes the curve steeper at (0, 1), so a slope of 1 requires a base between 2 and 3.

## Step 5: The natural base e (Fact: Because its slope multiplier is 1, the derivative of eˣ at every point equals eˣ.)
Broadly (hunch): How does the rate of change of eˣ at any point compare to its value at that point? Options: (1) It equals the value itself (2) It is always 1 (3) It equals x times eˣ
Learner guessed: (1) It equals the value itself
Broadly (teaching): You thought the rate of change equals the value itself, and that is precisely what happens. Because its slope multiplier is 1, the derivative of eˣ at every point equals eˣ. Every exponential curve's derivative equals its height multiplied by its slope at x = 0, and for eˣ that multiplier is 1.
  - Multiply height by the starting slope: For any exponential curve bˣ, the slope at any point equals the curve's height there times its slope at x = 0.
  - Apply the multiplier of 1: Because e is defined to have a slope of exactly 1 at x = 0, the multiplier for eˣ is 1.
  - Height matches slope: Multiplying the height eˣ by 1 leaves the height unchanged, so the derivative at that point is simply eˣ.
Broadly (check): At the point where x = 3, the height of the curve eˣ is e³. What is the derivative of eˣ at that point?
  (1) e³, because the height e³ is multiplied by 1. [right]
  (2) 1, because the slope of the curve eˣ stays 1 along the entire graph. [wrong idea: Thinking the derivative remains fixed at 1 everywhere]
  (3) 3 * e², because the power rule brings the exponent 3 down to the front. [wrong idea: Applying the power rule]
Learner picked: (1) e³, because the height e³ is multiplied by 1., gut: sure (thinking: The slope multiplier is 1, so the slope at any point is just the height times 1, which gives e³. The power rule really doesn't work here.)
Broadly (verdict it): That's it. Since the slope multiplier for eˣ is 1, the slope at any height is that height times 1.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope at any point is just its height times whatever its slope is at x = 0, because the steepness scales with height rather than following the power rule. The base e is specially chosen so that its slope at (0, 1) is exactly 1. So when you multiply the height eˣ by that slope multiplier of 1, the derivative is just eˣ.
Broadly: You connected how exponential steepness scales with height to why picking a slope of 1 at x = 0 leaves eˣ untouched. Every link in that reasoning is right where it needs to be.
  [landed]

## Close
Broadly: You saw that every exponential curve grows at a rate proportional to its height, and choosing the base e simply dials that multiplier to exactly 1. Once a function matches its own rate of change, you can use it to build any curve whose growth depends directly on its current size.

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
      "note": "Broadly re-taught the exponential rate of change by explicitly contrasting power curves like x² with exponential curves like 2ˣ to dismantle the misapplied power rule.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively dismantled the learner's deep-seated power-rule misconception by using a concrete contrasting-case re-teach showing why the slope at x = 0 cannot be zero. The learner progressed smoothly through the remaining steps and articulated a complete, accurate final explanation of why the derivative of eˣ is eˣ."
}

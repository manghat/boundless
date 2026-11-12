Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: For any exponential curve b^x, how does the slope at a point relate to the curve's height there? Options: (1) The slope is the height multiplied by a fixed constant factor. (2) The slope is the height plus a fixed constant step. (3) The slope is the height multiplied by the current x value.
  Learner chose: The slope is the height multiplied by the current x value. (wrong) Thinking: When taking the derivative using the power rule, you bring the power down in front, so the slope should be multiplied by x.
- Q: How do the slopes of 2^x and 3^x compare at x = 0? Options: (1) The curve 2^x has a slope of 2, while 3^x has a slope of 3. (2) The curve 2^x has a slope below 1, while 3^x has a slope above 1. (3) Both curves have a slope of 1 at that point.
  Learner chose: I don't know Thinking: If you use the power rule, bringing down the 0 should make the slope 0 for both curves at x = 0, but 0 isn't an option here.
- Q: Why is the slope of e^x at any point equal to its height e^x? Options: (1) Because the curve crosses the vertical axis at a height of 1. (2) Because the slope is the height multiplied by the slope at x = 0, which is 1. (3) Because bringing the exponent x down leaves the original term unchanged.
  Learner chose: Because bringing the exponent x down leaves the original term unchanged. (wrong) Thinking: When taking the derivative of e^x with the power rule, bringing the x down must somehow leave it unchanged to equal e^x.

## Route
1. Exponential slope and height: The slope of an exponential curve b^x equals the height b^x multiplied by its slope at x = 0. [page 6]
2. The special base e: The number e is the unique base between 2 and 3 where the slope of the curve at x = 0 is exactly 1. [page 1, exact]
3. Derivative of eˣ: Because the slope of e^x at x = 0 is 1, its slope at any point x equals e^x times 1, which is e^x. [page 1]

## Sources
[1] utah.edu (https://www.math.utah.edu/course-videos/calculus1/the-derivative-of-ex/the-derivative-of-ex-prenotes.pdf)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] openstax.org (https://openstax.org/books/calculus-volume-1/pages/6-7-integrals-exponential-functions-and-logarithms)
[4] Ch. 3 Key Concepts - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-key-concepts)
[5] khanacademy.org (https://www.khanacademy.org/math/ap-calculus-ab/ab-differentiation-1-new/ab-2-7/a/proof-the-derivative-of-is)
[6] Proof of d/dx a^x formula by the Limits (https://www.mathdoubts.com/derivative-of-exponential-function-proof/)
- [1] **Source details:** Lecture Notes, Department of Mathematics, University of Utah (`math.utah.edu`)
- [1] Recalls slopes of the tangent lines to $y = 2^x$ and $y = 3^x$ at $x = 0$ are approximately $0.693$ and $1.099$, respectively
- [1] States $e$ is the unique number between $2$ and $3$ such that the slope of the tangent line to the graph of $y = e^x$ at $x = 0$ is exactly $1$
- [1] $$\text{The number } e = 2.71828\dots \text{ is the unique positive real number such that } 1 = \lim_{h \to 0} \frac{e^h - 1}{h}$$
- [1] "The natural exponential function $f(x) = e^x$ is differentiable for all $x$, and $\frac{d}{dx}(e^x) = e^x$."
- [2][3] **Source details:** *Calculus Volume 1*, Section 3.9 ("Derivatives of Exponential and Logarithmic Functions") & Section 6.7 ("Integrals, Exponential Functions, and Logarithms")
- [2] Assumes $B(x) = b^x$, $b > 0$ is defined for every real number and is continuous
- [4] Assumes $y = b^x$, $b > 0$ is continuous everywhere and differentiable at $0$
- [2] "A visual estimate of the slopes of the tangent lines to these functions at $0$ provides evidence that the value of $e$ lies somewhere between $2.7$ and $2.8$."
- [3] Outlines defining the natural logarithm via an integral first ($\ln x = \int_1^x \frac{1}{t}\,dt$), defining the number $e$ through that integral, and then establishing the derivative of the natural exponential function via inverse functions
- [5][6] **Source details:** Standard Limit Derivations (e.g., Khan Academy / Math Doubts standard derivations)
- [6] $$\frac{d}{dx} f(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}$$
- [6] $$\frac{d}{dx}(e^x) = \lim_{h \to 0} \frac{e^{x+h} - e^x}{h}$$
- [6] $$= \lim_{h \to 0} \frac{e^x \cdot e^h - e^x}{h}$$
- [6] $$= \lim_{h \to 0} \frac{e^x(e^h - 1)}{h} = e^x \cdot \lim_{h \to 0} \frac{e^h - 1}{h}$$
- [1] $$e^x \cdot 1 = e^x$$

## Step 1: Exponential slope and height (Fact: The slope of an exponential curve b^x equals the height b^x multiplied by its slope at x = 0.)
Broadly (hunch): When an exponential curve doubles in height, what happens to its steepness? Options: (1) It doubles as well (2) It increases by two (3) It stays the same
Learner guessed: (1) It doubles as well
Broadly (teaching): When an exponential curve doubles in height, its steepness doubles too. The slope of an exponential curve b^x equals the height b^x multiplied by its slope at x = 0. Shifting the whole curve sideways by x scales every tangent slope by that exact same height factor b^x.
  - Look at the slope formula: The steepness at any point comes from comparing the rise to the run: [b^(x + h) - b^x] / h.
  - Factor out the height: Because b^(x + h) is b^x * b^h, you can pull b^x out in front: b^x * [(b^h - 1) / h].
  - Recognize the starting slope: The piece left inside, [(b^h - 1) / h], is the steepness of that exact curve at x = 0.
Broadly (check): Suppose the curve 2^x has a slope of about 0.69 at x = 0. What is the slope of 2^x when its height reaches 8?
  (1) The slope is still 0.69, because the base has not changed. [wrong idea: Thinking slope stays fixed like a straight line]
  (2) The slope is 8 multiplied by 0.69. [right]
  (3) The slope is 8 multiplied by 3, because the exponent is 3. [wrong idea: Confusing exponential rules with the polynomial power rule]
Learner picked: (3) The slope is 8 multiplied by 3, because the exponent is 3., gut: sure (thinking: When the height is 8, 2^x = 8 means x = 3. Using the power rule, bringing the exponent down means multiplying by 3, so it should be multiplied by 3.)
Broadly (verdict notquite): Powers bring the exponent down, but exponentials do not work that way. The slope scales with height multiplied by the slope at x = 0.
  [wrong idea: Confusing exponential rules with the polynomial power rule]
Broadly (contrast): Take the curve 2^x at x = 0, where its height is 1 and its slope is about 0.69. If bringing the exponent down as a multiplier applied here, what would the slope at x = 0 be?
  (1) 0.69
  (2) 0 [right]
  (3) 1
Learner picked: (2) 0 (thinking: If you bring down the power 0 like the power rule says, multiplying by 0 gives 0. That's what my rule would say it has to be.)
Broadly (fix): Bringing down the exponent 0 would predict a completely flat slope of 0 at x = 0. In reality, 2^x is already tilting upward with a slope of about 0.69 right there. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Exponential slope and height (another go at the same Fact) (Fact: The slope of an exponential curve b^x equals the height b^x multiplied by its slope at x = 0.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A curve b^x has a slope of 0.4 at x = 0. What is its slope when the curve reaches a height of 5?
  (1) The slope stays 0.4 regardless of the height. [wrong idea: Thinking the slope of an exponential curve stays constant everywhere]
  (2) The slope is 5 multiplied by 0.4. [right]
  (3) The slope is 5 multiplied by the exponent needed to reach 5. [wrong idea: Confusing exponential rules with the polynomial power rule]
Learner picked: (2) The slope is 5 multiplied by 0.4., gut: think-so (thinking: Since bringing down the power of 0 gave 0 instead of 0.69, my power rule idea really didn't work there. So the slope has to be the height times the starting slope: 5 times 0.4.)
Broadly (verdict it): That's it. The slope at any point is simply the curve's current height multiplied by its slope at x = 0.

## Step 3: The special base e (Fact: The number e is the unique base between 2 and 3 where the slope of the curve at x = 0 is exactly 1.)
Broadly (hunch): At x = 0, the curve 2^x has a slope around 0.69 and 3^x has a slope around 1.10. Where would you expect to find a base whose slope at x = 0 is 1? Options: (1) A base between 2 and 3 (2) A base greater than 3 (3) A base less than 2
Learner guessed: (1) A base between 2 and 3
Broadly (teaching): You looked between 2 and 3 because a slope of 1 sits right between 0.69 and 1.10. The number e is the unique base between 2 and 3 where the slope of the curve at x = 0 is exactly 1. As the base increases smoothly from 2 to 3, its slope at x = 0 climbs steadily through 1 at exactly one value.
  - Check the starting slopes: At x = 0, the curve 2^x has a slope of about 0.69, while 3^x has a steeper slope of about 1.10.
  - Nudge the base upward: Growing the base smoothly makes the graph rise more steeply, so the slope at x = 0 increases without jumping.
  - Pinpoint the unique base: Somewhere between 2 and 3, that slope hits 1 exactly once, giving the number e (roughly 2.718).
Broadly (interactive): {"kind":"plot","title":"Finding the slope of 1","caption":"Adjust the base b to see how the curve and its slope at x = 0 change.","description":"A plot showing an exponential curve b^x passing through (0, 1) and its tangent line at x = 0. A slider changes the base b.","x":{"label":"x","min":-2,"max":2},"y":{"label":"y","min":0,"max":5},"params":[{"name":"b","label":"base b","min":2,"max":3,"step":0.05,"value":2}],"curves":[{"expr":"b^x","label":"b^x","tone":"living"},{"expr":"1 + ln(b)*x","label":"tangent line at x = 0","tone":"ember","dashed":true}],"markers":[{"x":0,"y":1,"label":"(0, 1)","tone":"ink"}],"readouts":[{"label":"slope at x = 0","expr":"ln(b)","unit":null,"digits":2}]}
Broadly (check): A mystery base b produces a curve b^x with a slope of 1.05 at x = 0. How does b compare to the number e?
  (1) The base b could still be exactly e. [wrong idea: Thinking different bases can share the same slope at x = 0]
  (2) The base b must be smaller than e. [wrong idea: Thinking steeper starting slopes require smaller bases]
  (3) The base b must be larger than e. [right]
Learner picked: (3) The base b must be larger than e., gut: sure (thinking: Since the slope at x = 0 grows as the base gets bigger, and e has a slope of exactly 1, a slope of 1.05 means the base has to be larger than e.)
Broadly (verdict it): At x = 0, the slope climbs steadily as the base grows. Since 1.05 is greater than 1, the base b must be greater than e.

## Step 4: Derivative of eˣ (Fact: Because the slope of e^x at x = 0 is 1, its slope at any point x equals e^x times 1, which is e^x.)
Broadly (hunch): What is the slope of the curve y = e^x at any point x? Options: (1) e^x (2) x * e^(x-1) (3) 1
Learner guessed: (1) e^x
Broadly (teaching): The slope of y = e^x at any point really is e^x. Because the slope of e^x at x = 0 is 1, its slope at any point x equals e^x times 1, which is e^x. The slope of any exponential curve is its height times its slope at x = 0, and multiplying by 1 changes nothing.
  - Every exponential curve scales by its start: For any base b, the slope at any point is the height b^x multiplied by the slope at x = 0.
  - The special slope of e: The base e is chosen so its slope at x = 0 is exactly 1.
Broadly (check): At a certain point, the curve e^x reaches a height of 10. What is its slope at that point?
  (1) The slope is 10, because the height is multiplied by 1. [right]
  (2) The slope is 1, because the slope of e^x does not change. [wrong idea: Believing the slope of e^x is always 1 everywhere because its slope at zero is 1]
  (3) The slope is 10 multiplied by the current x value. [wrong idea: Confusing exponential slopes with polynomial derivatives by multiplying height by an exponent]
Learner picked: (1) The slope is 10, because the height is multiplied by 1., gut: sure (thinking: Since we saw that the power rule failed completely at x = 0, the slope really is just the height times the slope at 0. For e^x, that slope at 0 is 1, so at a height of 10, the slope must be 10 * 1 = 10.)
Broadly (verdict it): That's it. At height 10, the slope is 10 times the base slope of 1, which gives 10.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope at any point is its height multiplied by its slope at x = 0, not by bringing down the exponent like the power rule. The number e is special because its slope at x = 0 is exactly 1. So for e^x, the slope anywhere is just the height e^x multiplied by 1, which just stays e^x.
Broadly: You clearly tied an exponential's slope to its height times its starting slope, and how base e having a starting slope of 1 keeps the derivative as eˣ. That completely connects the whole chain.
  [landed]

## Close
Broadly: You traded the power rule reflex for seeing that every exponential curve scales its own slope by its starting steepness at zero. Next, you can watch what happens when the exponent itself is scaled, like in e^{2x} or e^{kx}.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The targeted contrast at x = 0 successfully broke the learner's persistent power rule misconception by exposing that it predicted a slope of 0. The progression clearly established the geometric definition of e and allowed the learner to synthesize the full argument in their own words."
}

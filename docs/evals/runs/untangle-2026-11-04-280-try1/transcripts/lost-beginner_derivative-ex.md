Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you about that curve? Options: (1) The steepness of the curve at that exact point (2) The vertical height of the curve above the horizontal axis (3) The total area trapped under the curve up to that point
  Learner chose: The vertical height of the curve above the horizontal axis (wrong) Thinking: I think it tells you how high up the curve is at that spot.
- Q: How does the slope of bˣ at any point x relate to its slope at x = 0? Options: (1) The slope at x equals bˣ multiplied by the slope at x = 0 (2) The slope at x equals bˣ plus the slope at x = 0 (3) The slope at x equals x multiplied by b raised to x - 1
  Learner chose: I don't know Thinking: I have no idea how those relate.
- Q: What is the slope of the curve eˣ right at x = 0? Options: (1) The slope at x = 0 is about 2.718 (2) The slope at x = 0 is 0 (3) The slope at x = 0 is exactly 1
  Learner chose: I don't know Thinking: I really don't know what the slope would be there.

## Route
1. Derivative as Slope: The derivative of a curve at any point gives the slope of the curve at that point, not how high it is. [page 1]
2. Base Multiplier at Zero: The slope of an exponential curve bˣ at any point x equals bˣ multiplied by the slope at x = 0. [page 1]
3. The Natural Base e: The number e is chosen so that the tangent slope of y = eˣ at x = 0 is exactly 1. [page 1, exact] | Because the slope of eˣ at x = 0 is 1, the derivative of eˣ at any point is simply eˣ. [page 1, exact]

## Sources
[1] utah.edu (https://www.math.utah.edu/course-videos/calculus1/the-derivative-of-ex/the-derivative-of-ex-postnotes.pdf)
[2] Introduction to Derivatives of Exponential and Logarithmic Functions | Calculus I (https://courses.lumenlearning.com/calculus1/chapter/introduction-to-derivatives-of-exponential-and-logarithmic-functions/)
[3] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[4] Ch. 3 Key Concepts - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-key-concepts)
[5] 6.7 Integrals, Exponential Functions, and Logarithms - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/6-7-integrals-exponential-functions-and-logarithms)
[6] stackexchange.com (https://math.stackexchange.com/questions/359023/using-the-limit-definition-to-find-the-derivative-of-ex)
- [1] University of Utah Department of Mathematics (`math.utah.edu` — *The Derivative of $e^x$*)
- [1] Considers slopes of tangent lines to the graphs of $y = 2^x$ and $y = 3^x$ at $x = 0$, giving approximate values $0.693$ and $1.099$, respectively
- [1] States that $e$ is the unique number between $2$ and $3$ such that the slope of the tangent line to the graph of $y = e^x$ at $x = 0$ is exactly $1$
- [1] "The number $e = 2.71828\dots$ is the unique positive real number such that $1 = \lim_{h \to 0} \frac{e^h - 1}{h}$."
- [1] $$1 = f'(0) = \lim_{h \to 0} \frac{f(0 + h) - f(0)}{h} = \lim_{h \to 0} \frac{e^h - 1}{h}$$
- [1] Let $f(x) = e^x$
- [1] \end{aligned}$$
- [1] $$\frac{d}{dx}(e^x) = e^x$$
- [2] OpenStax Calculus Volume 1 (Gilbert Strang, Edwin “Jed” Herman)
- [3][4] **Approach A: Limits and General Base Properties (Section 3.9 & Chapter 3 Key Concepts)**
- [4] **Assumption**: The exponential function $y = b^x$ ($b > 0$) is continuous everywhere and differentiable at $0$
- [1] $$\frac{d}{dx}(e^x) = e^x$$
- [3] If $y = e^x$, its inverse is the natural logarithmic function $x = \ln(y)$
- [3][4] Applying implicit differentiation / the inverse function rule connects $\frac{d}{dx}[\ln(x)] = \frac{1}{x}$ with $\frac{d}{dx}[e^x] = e^x$
- [5] **Approach B: Integral Definition Formulation (Section 6.7: *Integrals, Exponential Functions, and Logarithms*)**
- [6] **Derivative of the Exponential Function**: Defined as $\exp(x) = e^x$, the inverse function of $\ln(x)$

## Step 1: Derivative as Slope (Fact: The derivative of a curve at any point gives the slope of the curve at that point, not how high it is.)
Broadly (hunch): When you measure the derivative of a graph at one spot, what are you checking? Options: (1) How high the graph sits above the ground (2) How steeply the graph is rising or falling (3) How wide the graph stretches across the page
Learner guessed: (1) How high the graph sits above the ground
Broadly (teaching): Thinking the derivative tracks how high a graph sits is an easy mix-up to make, because height is usually the first number you read off an axis. The derivative of a curve at any point gives the slope of the curve at that point, not how high it is. Height tells you where a point sits right now, while slope tells you how steep the curve is tilting as it passes through that point.
  - Read the position: When you look at a point on a curve, its vertical position tells you how high it sits above the axis.
  - Check the tilt: A curve can sit very high up while staying completely flat, or sit directly on the ground while climbing straight up.
  - Measure the slope: The derivative looks only at that tilt: it measures the slope of the line touching the curve at that exact spot.
Broadly (interactive): {"kind":"plot","title":"Height versus slope","caption":"Compare the height of a point to the slope of the line touching it.","description":"A curve with a movable point. A slider changes the horizontal position x. Readouts show the height and the slope of the curve at that point.","x":{"label":"x","min":-2,"max":2},"y":{"label":"y","min":-1,"max":5},"params":[{"name":"a","label":"Point position","min":-1.5,"max":1.5,"step":0.1,"value":0}],"curves":[{"expr":"x^2 + 1","label":"Curve","tone":"ink"},{"expr":"(2 * a) * (x - a) + (a^2 + 1)","label":"Tangent line","tone":"ember"}],"markers":[{"x":"a","y":"a^2 + 1","label":"Point","tone":"ember"}],"readouts":[{"label":"Height","expr":"a^2 + 1","unit":null,"digits":2},{"label":"Slope","expr":"2 * a","unit":null,"digits":2}]}
Broadly (check): Imagine a road graph where a car drives across a flat plateau at an altitude of 3,000 feet. What is the derivative of this road curve across the plateau?
  (1) It keeps increasing, because a high altitude builds up more steepness. [wrong idea: Assuming a derivative must constantly increase if altitude is high]
  (2) It is 0, because the road is completely flat across the plateau. [right]
  (3) It is 3,000, because the plateau sits 3,000 feet above the ground. [wrong idea: Confusing derivative with height]
Learner picked: (3) It is 3,000, because the plateau sits 3,000 feet above the ground., gut: think-so (thinking: The car is up at 3,000 feet, so if the derivative is where the curve is at, it should be 3,000.)
Broadly (verdict notquite): That 3,000 feet measures the height of the road. The derivative measures how steep the road tilts, not how high it is.
  [wrong idea: Confusing derivative with height]
Broadly (contrast): A rocket sits on the launch pad at height 0, tilted upward and blasting straight toward the sky. What is the derivative of the rocket's height curve at that moment?
  (1) It is 0, matching the height on the launch pad.
  (2) It is a large positive number, matching the steep climb. [right]
  (3) It is negative, because the rocket is still on the ground.
Learner picked: (2) It is a large positive number, matching the steep climb. (thinking: Wait, so even if it's at height 0, because it's blasting straight up really steeply, the derivative is about the climb and not the ground level?)
Broadly (fix): Even though the rocket is at height 0, the curve is climbing almost straight up. The derivative measures that steep tilt, not the height. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Derivative as Slope (another go at the same Fact) (Fact: The derivative of a curve at any point gives the slope of the curve at that point, not how high it is.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A hiker walks along a horizontal trail sitting 5,000 feet up on a ridge. What is the derivative of this trail graph at that spot?
Learner: It would be 0, because the trail is completely horizontal and not tilted, even though it's high up at 5,000 feet., gut: think-so (thinking: Since the trail is horizontal, it's flat with no steepness, so derivative must be 0 instead of 5,000.)
Broadly (verdict it): That's it. A flat trail has zero tilt, no matter how high up the ridge sits.
  [held: The derivative measures the slope rather than the altitude of 5,000 feet.; A completely horizontal path has a slope of 0.]

## Step 3: Base Multiplier at Zero (Fact: The slope of an exponential curve bˣ at any point x equals bˣ multiplied by the slope at x = 0.)
Broadly (hunch): As an exponential curve grows taller, how does its slope change? Options: (1) The slope stays fixed at one constant number (2) The slope grows in direct proportion to the curve's height (3) The slope shrinks closer to zero as height increases
Learner guessed: I don't know
Broadly (teaching): An exponential curve gets steeper directly in step with how tall it grows. The slope of an exponential curve bˣ at any point x equals bˣ multiplied by the slope at x = 0. Scaling the curve's height by bˣ stretches its vertical rise everywhere by that exact same factor.
  - Look at 2ˣ at the start: At x = 0, the curve 2ˣ sits at height 1 and has a fixed starting slope, which happens to be about 0.693.
  - Double the height: Move 1 step right to x = 1, where the height doubles to 2. Because every vertical change doubles along with it, the slope doubles too, becoming 2 times 0.693.
  - See the pattern everywhere: At any point x, the height is bˣ, so the steepness is stretched by that exact amount: the slope at x is bˣ times the slope at 0.
Broadly (check): Suppose an exponential curve has a slope of 0.5 at x = 0. What is its slope at a point where the curve's height is 8?
  (1) It is 8.5. [wrong idea: Adding height and slope instead of multiplying]
  (2) It is 4. [right]
  (3) It stays 0.5. [wrong idea: Thinking slope stays constant everywhere]
Learner picked: (1) It is 8.5., gut: guessing (thinking: Maybe you just add the height and the slope together, like 8 plus 0.5?)
Broadly (verdict notquite): Height stretches the slope by multiplying it, not by adding to it. The initial slope of 0.5 is multiplied by 8.
  [wrong idea: Adding height and slope instead of multiplying]
Broadly (contrast): At x = 0, a curve sits at height 1 and has a slope of 0.5. At this very spot, what does the rule give for its slope?
  (1) It gives 0.5 [right]
  (2) It gives 1.0
  (3) It gives 1.5
Learner picked: (1) It gives 0.5 (thinking: Since we multiply height by the slope, 1 times 0.5 is just 0.5.)
Broadly (fix): Adding the height of 1 to the slope of 0.5 would give 1.5, which would mean the slope changed without moving anywhere. Multiplying height by the starting slope gives 1 times 0.5, keeping the slope at 0.5 where it started. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 4: Base Multiplier at Zero (another go at the same Fact) (Fact: The slope of an exponential curve bˣ at any point x equals bˣ multiplied by the slope at x = 0.)
Broadly (re-teach)
Broadly (fresh check, same teaching): An exponential curve has a slope of 3 at x = 0. What is its slope at a point where the curve reaches a height of 10?
  (1) It is 3. [wrong idea: Believing slope never changes from the starting slope]
  (2) It is 30. [right]
  (3) It is 13. [wrong idea: Adding height and starting slope instead of multiplying them]
Learner picked: (2) It is 30., gut: think-so (thinking: Since we multiply the height by the starting slope, it would be 10 times 3, which is 30.)
Broadly (verdict it): That's it. You multiply the curve's height of 10 by its starting slope of 3.

## Step 5: The Natural Base e (Fact: The number e is chosen so that the tangent slope of y = eˣ at x = 0 is exactly 1.)
Broadly (hunch): The curve 2ˣ has a slope near 0.69 at x = 0, and 3ˣ has a slope near 1.10. What base gives a slope of exactly 1 there? Options: (1) A base between 2 and 3 (2) A base exactly equal to 2.5 (3) A base greater than 3
Learner guessed: (1) A base between 2 and 3
Broadly (teaching): A base between 2 and 3 hits that exact target. Since 2ˣ is too flat at the start and 3ˣ is too steep, the base we need lies between them. The number e is chosen so that the tangent slope of y = eˣ at x = 0 is exactly 1. Between a base with slope below 1 and a base with slope above 1, there is one base that makes the starting slope exactly 1.
  - Compare bases 2 and 3: At x = 0, the curve 2ˣ has a slope of about 0.69, while 3ˣ has a slope of about 1.10.
  - Find the middle value: Because 0.69 is less than 1 and 1.10 is greater than 1, increasing the base smoothly raises the slope at x = 0 from below 1 to above 1.
  - Define the number e: We choose the special base e (about 2.718) so that the tangent slope of y = eˣ at x = 0 is exactly 1.
Broadly (check): At any point on an exponential curve, slope equals the curve's height multiplied by its slope at x = 0. What does this mean for the slope of y = eˣ at any point?
  (1) The slope of y = eˣ stays equal to 1 everywhere along the curve. [wrong idea: Thinking slope is always 1 everywhere because it starts at 1]
  (2) The slope of y = eˣ at any point is simply equal to its height there. [right]
  (3) The slope of y = eˣ at any point equals its height multiplied by e. [wrong idea: Confusing the base e with the multiplier at zero]
Learner picked: (1) The slope of y = eˣ stays equal to 1 everywhere along the curve., gut: guessing (thinking: Since the slope at the start is 1, maybe the slope just stays 1 the whole time?)
Broadly (verdict notquite): The slope at x = 0 is 1, but as the curve climbs, its slope increases. It multiplies height by 1, so the slope matches the height.
  [miss read as: wrong-idea, surface]

## Step 6: The Natural Base e (another go at the same Fact) (Fact: The number e is chosen so that the tangent slope of y = eˣ at x = 0 is exactly 1.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You wondered if the slope of y = eˣ stays 1 all the way along the curve. The slope is 1 only right at the start, at x = 0; after that, the curve curves upward and gets steeper. The number e is chosen so that the tangent slope of y = eˣ at x = 0 is exactly 1. Picking a base of roughly 2.718 tunes the starting steepness at the vertical axis to exactly 1.
  - Calculate the starting height: At x = 0, the curve y = eˣ sits at a height of e⁰ = 1.
  - Set the starting slope: We choose base e specifically so that at this starting point (0, 1), the tangent slope is exactly 1.
  - See what happens at height 4: The rule is slope = height × (slope at x = 0). When the curve climbs to a height of 4, the slope becomes 4 × 1 = 4.
  - Notice the slope matches the height: Because the slope at x = 0 is 1, multiplying by 1 means the slope anywhere along y = eˣ is simply its current height, not a flat 1.
Broadly (check): A curve y = eˣ reaches a height of 7. What is the slope of the curve at that point?
  (1) The slope is 1. [wrong idea: Thinking the slope stays locked at 1 everywhere]
  (2) The slope is 8. [wrong idea: Adding the starting slope to the height instead of multiplying]
  (3) The slope is 7. [right]
Learner picked: (3) The slope is 7., gut: think-so (thinking: Since the starting slope is 1, we multiply the height 7 by 1, so the slope should be 7.)
Broadly (verdict it): That's it. At height 7, the slope is 7 multiplied by the starting slope of 1, which gives 7.

## Step 7: The Natural Base e (Fact: Because the slope of eˣ at x = 0 is 1, the derivative of eˣ at any point is simply eˣ.)
Broadly (hunch): Knowing that the slope at x = 0 is 1, how does the slope of eˣ at any point compare to the value of the function eˣ itself? Options: (1) It equals eˣ (2) It equals 1 (3) It equals x · eˣ
Learner guessed: (1) It equals eˣ
Broadly (teaching): You wondered why the slope at any point would equal eˣ itself. Because the slope of eˣ at x = 0 is 1, the derivative of eˣ at any point is simply eˣ. Multiplying the function's value eˣ by a starting slope of 1 leaves the value unchanged.
  - A concrete height: When x = 2, the value of the function is e², and its slope equals e² multiplied by the slope at x = 0.
  - The starting multiplier: Because the slope at x = 0 is 1, the slope at that point is e² × 1, which is e².
  - The rule everywhere: At every point x, the slope is eˣ × 1, meaning the derivative of eˣ is simply eˣ.
Broadly (check): Say a curve y = 4ˣ has a slope of about 1.39 at x = 0. Why is the derivative of 4ˣ not equal to 4ˣ?
  (1) The derivative multiplies 4ˣ by 1.39 rather than 1, so the slope differs from the function value. [right]
  (2) Every exponential curve has a slope of 1 at x = 0, so 4ˣ has a calculation error. [wrong idea: Thinking the starting slope for any exponential curve must be 1]
  (3) The slope of 4ˣ stays fixed at 1.39 along the entire curve instead of growing. [wrong idea: Believing derivative means the curve is constant or flat]
Learner picked: (3) The slope of 4ˣ stays fixed at 1.39 along the entire curve instead of growing., gut: guessing (thinking: Since the slope at the start is 1.39, maybe it just stays 1.39 the whole way like I thought with 1 before?)
Broadly (verdict notquite): The slope multiplies by the height as the curve grows. It does not stay constant.
  [wrong idea: Believing derivative means the curve is constant or flat]
Broadly (contrast): The curve y = 4ˣ has a slope of about 1.39 at x = 0. Further right, at x = 1, the curve rises to a height of 4. What is the slope at x = 1?
  (1) About 5.56 [right]
  (2) About 1.39
  (3) Exactly 4.00
Learner picked: (1) About 5.56 (thinking: Right, we multiply the height by the starting slope. So 4 times 1.39 is about 5.56.)
Broadly (fix): The slope of an exponential curve multiplies by its height as it climbs, rather than staying fixed at the starting slope. At a height of 4, the slope becomes 4 multiplied by 1.39, which is about 5.56. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 8: The Natural Base e (another go at the same Fact) (Fact: Because the slope of eˣ at x = 0 is 1, the derivative of eˣ at any point is simply eˣ.)
Broadly (re-teach)
Broadly (fresh check, same teaching): What is the slope of the curve y = eˣ at a point where the curve reaches a height of e³?
  (1) The slope is 1. [wrong idea: Thinking the starting slope of 1 means the slope stays 1 everywhere]
  (2) The slope is 3. [wrong idea: Confusing the exponent with the slope]
  (3) The slope is e³. [right]
Learner picked: (3) The slope is e³., gut: think-so (thinking: Since the starting slope is 1, you multiply the height by 1, so e³ times 1 is just e³.)
Broadly (verdict it): That's it. Multiplying the height e³ by the starting slope 1 gives e³.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The derivative is the slope, not just how high up the curve is. For exponential curves, the slope at any spot is the curve's height multiplied by whatever slope it started with at x = 0. For eˣ, the number e was picked so its starting slope at x = 0 is exactly 1. So when you multiply the height eˣ by 1, the slope just ends up being eˣ.
Broadly: You connected how the derivative measures slope, how an exponential curve multiplies its height by its starting slope, and how e was chosen so multiplying by 1 leaves eˣ alone. You have the whole reasoning in your own words.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope to match its height, but only base e starts with a slope of 1 so that the height and the slope are the exact same number everywhere. From here, you can see how multiplying eˣ by a constant rate in the exponent changes that multiplier.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 6,
      "note": "Broadly re-taught the natural base e using a worked example with concrete numbers to demonstrate how slope scales with height rather than staying fixed at 1.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The session guided a lost beginner effectively by resolving misconceptions through concrete contrast questions and worked examples. By the conclusion, the learner demonstrated complete understanding by explaining the goal thoroughly in their own words."
}

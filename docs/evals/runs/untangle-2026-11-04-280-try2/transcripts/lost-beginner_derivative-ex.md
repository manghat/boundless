Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve at a single point tell you? Options: (1) The steepness of the curve at that exact point. (2) The total area trapped under the curve up to that point. (3) The height of the curve above the horizontal axis.
  Learner chose: The height of the curve above the horizontal axis. (wrong) Thinking: I remember the derivative just tells you how high up the curve is at that spot.
- Q: On the curve bˣ, how do you find the fixed multiplier that links slope to height everywhere? Options: (1) Find the slope where the curve crosses height one. (2) Measure the horizontal step needed to double in height. (3) Take the value of the base b itself directly.
  Learner chose: I don't know Thinking: I really don't know what this means.
- Q: What is the slope of the curve eˣ right where it crosses the vertical axis at height one? Options: (1) Exactly one. (2) Zero. (3) About 2.718.
  Learner chose: Exactly one. (right) Thinking: It says it's at height one, so maybe it's just one?
- Q: At a point where the curve eˣ reaches a height of 50, what is its slope? Options: (1) Fifty times e raised to the forty-ninth power. (2) Exactly 50. (3) About 2.718 times fifty.
  Learner chose: Exactly 50. (right) Thinking: Earlier it crossed at height one and the slope was one, so if the height is 50, maybe the slope is just 50 too.

## Route
1. The Natural Base e: The number e is specifically chosen so that the slope of eˣ equals one when height is one. | Because the slope multiplier for base e is one, the slope of eˣ at any point equals its height eˣ.
2. Derivative as Slope: The derivative of a curve at a single point measures its steepness, not how high it sits. [ungrounded]
3. Exponential Growth Rate: For any exponential curve, the slope at each point equals its height times a fixed constant. [page 1]
4. Exponential Multiplier: The fixed multiplier for an exponential curve is the slope right where it crosses height one. [page 2]
5. Derivative of eˣ: Because the slope of eˣ at height one is exactly one, its slope at any point equals its height eˣ. [page 4]

## Sources
[1] Proof of d/dx a^x formula by the Limits (https://www.mathdoubts.com/derivative-of-exponential-function-proof/)
[2] stackexchange.com (https://math.stackexchange.com/questions/3687662/understanding-the-proof-of-derivative-of-exponential-function)
[3] mit.edu (https://math.mit.edu/~gs/calculus/Article_Exponential.pdf)
[4] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
- [1][2] **Topic:** Derivation via the limit definition of the derivative
- [1] $$\frac{d}{dx}(a^x) = \lim_{h \to 0} \frac{a^{x+h} - a^x}{h}$$
- [1] $$= \lim_{h \to 0} \frac{a^x(a^h - 1)}{h} = a^x \lim_{h \to 0} \frac{a^h - 1}{h}$$
- [2] $$f'(0) = \lim_{h \to 0} \frac{a^{0+h} - a^0}{h} = \lim_{h \to 0} \frac{a^h - 1}{h}$$
- [3] **Topic:** Derivation via power series and term-by-term differentiation
- [3] $$y(x) = e^x = 1 + x + \frac{1}{2}x^2 + \frac{1}{6}x^3 + \dots + \frac{1}{n!}x^n + \dots \quad \text{Equation (1)}$$
- [3] $ (the $n$'s cancel)
- [3] $$\frac{dy}{dx} = y \implies \frac{d}{dx} e^x = e^x$$
- [3] $ evaluated at $x = 0$ is equal to $1$, matching every derivative of $e^x$ at $x = 0$
- [4] **Topic:** Axiomatic and differential equation definition of $\exp(x)$
- [4] Its value for argument $0$ is $1$ ($\exp(0) = 1$)
- [4] It is its own derivative ($\frac{d}{dx}\exp x = \exp x$)
- [4] The slope at $x = 0$ is $1$
- [4] At any point $x$, the tangent line to the curve $y = \exp(x)$ hits the horizontal axis ($y = 0$) at $x - 1$
- [4] Functions of the form $\exp(rx)$ have value $1$ at $x = 0$, but by the chain rule, their derivative is $r$ times itself

## Step 1: Derivative as Slope (Fact: The derivative of a curve at a single point measures its steepness, not how high it sits.)
Broadly (hunch): When you walk up a steep ramp, what does the ramp's derivative track? Options: (1) How high above the ground you are (2) How steeply the ramp slants upward (3) How long the entire ramp stretches
Learner guessed: (1) How high above the ground you are
Broadly (teaching): You thought of how high above the ground you are. A ramp can lift you high into the air while staying almost flat, or climb sharply while still hugging the floor. The derivative of a curve at a single point measures its steepness, not how high it sits. A curve can sit very high up while remaining completely flat, or sit near zero while climbing straight up.
  - Separate height from tilt: A curve's height tells you its location above the ground, while its derivative tells you how steeply it tilts at that exact spot.
  - Compare two different ramps: Imagine a bridge that sits a hundred feet in the air but runs level: its height is 100, but its derivative is 0 because there is no rise.
  - Check a steep start: Now imagine a rocket launch track starting at ground level: its height is 0, but its derivative is huge because it points almost straight up.
Broadly (check): A straight highway sits 5,000 feet up on a flat mountain plateau. What is the derivative of this highway's path?
  (1) It is undefined, because a flat surface has no derivative. [wrong idea: thinking derivative depends on whether height is changing relative to a start rather than local tilt]
  (2) It is zero, because the road is completely level. [right]
  (3) It is 5,000, because the road is 5,000 feet above sea level. [wrong idea: confusing derivative with height]
Learner picked: (3) It is 5,000, because the road is 5,000 feet above sea level., gut: think-so (thinking: The road is 5,000 feet up, so its derivative should just be 5,000.)
Broadly (verdict notquite): That counts the road's height. The derivative measures steepness, which is zero for a flat road.
  [wrong idea: confusing derivative with height]
Broadly (contrast): A skateboard ramp sits flat on the floor at height zero, but it points straight up at the sky. What is the derivative of the ramp at that spot?
  (1) It is one, because the ramp is just beginning to rise.
  (2) It is zero, because the ramp is right on the floor.
  (3) It is very large, because the ramp is climbing so steeply. [right]
Learner picked: (3) It is very large, because the ramp is climbing so steeply. (thinking: Oh, so derivative really is the steepness, not the height. Since it points straight up, it must be very large.)
Broadly (fix): Even though the ramp sits at height zero, its derivative is huge because it climbs so sharply. Derivative tracks steepness rather than height above the floor. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Derivative as Slope (another go at the same Fact) (Fact: The derivative of a curve at a single point measures its steepness, not how high it sits.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A walking trail is pitched sharply upward on a 45-degree angle right at sea level. What does its derivative measure right there?
  (1) Its zero-foot elevation above sea level. [wrong idea: Derivative measures altitude or height above the ground]
  (2) The total distance walked along the path. [wrong idea: Derivative measures total horizontal length traveled]
  (3) The steep upward tilt of the trail path. [right]
Learner picked: (3) The steep upward tilt of the trail path., gut: think-so (thinking: Since derivative measures how steep it is instead of the height, it should be the upward tilt.)
Broadly (verdict it): That's it. Even at height zero, the derivative reflects how steeply the trail tilts upward.

## Step 3: Exponential Growth Rate (Fact: For any exponential curve, the slope at each point equals its height times a fixed constant.)
Broadly (hunch): If an exponential graph doubles in height, what happens to its steepness? Options: (1) It doubles as well (2) It stays the exact same (3) It grows by a fixed step of one
Learner guessed: (1) It doubles as well
Broadly (teaching): You guessed that steepness doubles when height doubles. That tracks the exact pattern of an exponential graph. For any exponential curve, the slope at each point equals its height times a fixed constant. Scaling the height of an exponential curve by any factor scales its steepness everywhere by that same factor.
  - Steepness tracks height directly: As an exponential curve climbs, its slope does not grow on its own schedule. If the height triples, the slope triples.
  - One fixed multiplier links them: Because height and slope scale together, dividing slope by height always gives the same fixed number everywhere along that curve.
Broadly (check): On a certain exponential curve, the slope is 6 when the height is 2. What will the slope be when the curve reaches a height of 10?
  (1) 6 [wrong idea: assuming slope remains constant instead of scaling with height]
  (2) 14 [wrong idea: adding the height difference instead of scaling by the constant]
  (3) 30 [right]
Learner picked: (2) 14, gut: guessing (thinking: The height went up from 2 to 10, so it added 8. Maybe the slope adds 8 too, making it 14?)
Broadly (verdict notquite): That adds 8 because the height grew by 8. Exponential slope scales directly with height through a multiplier.
  [wrong idea: adding the height difference instead of scaling by the constant]
Broadly (contrast): On an exponential curve, the slope is 4 when the height is 2. When the curve climbs to a height of 4, what is the slope?
  (1) 8 [right]
  (2) 16
  (3) 6
Learner picked: (1) 8 (thinking: The height doubled from 2 to 4, so the slope should double from 4 to 8.)
Broadly (fix): Adding 2 to the slope because height grew by 2 treats growth as a flat addition. The height doubled, so the slope doubles too: height times the curve's fixed constant of 2 gives 8. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 4: Exponential Growth Rate (another go at the same Fact) (Fact: For any exponential curve, the slope at each point equals its height times a fixed constant.)
Broadly (re-teach)
Broadly (fresh check, same teaching): On an exponential curve, the slope is 12 when the height is 3. What is the slope when the curve reaches a height of 9?
  (1) 12 [wrong idea: thinking slope stays constant as height changes]
  (2) 18 [wrong idea: adding the change in height instead of multiplying by the scale factor]
  (3) 36 [right]
Learner picked: (3) 36, gut: think-so (thinking: The height went from 3 to 9, so it tripled. The slope should triple too, and 12 times 3 is 36.)
Broadly (verdict it): That's it. The height tripled from 3 to 9, so the slope triples from 12 to 36.

## Step 5: Exponential Multiplier (Fact: The fixed multiplier for an exponential curve is the slope right where it crosses height one.)
Broadly (hunch): At what point on an exponential graph y = aˣ does the slope equal the curve's growth multiplier alone? Options: (1) At x = 0 (where y = 1) (2) At x = 1 (where y = a) (3) Where the curve hits y = 0
Learner guessed: (1) At x = 0 (where y = 1)
Broadly (teaching): Right where y is 1, the slope equals the curve's growth multiplier alone. The fixed multiplier for an exponential curve is the slope right where it crosses height one. Multiplying the growth multiplier by a height of one leaves the multiplier itself unchanged.
  - Check the slope rule: Every exponential curve follows one rule everywhere: slope equals height times its fixed multiplier.
  - Set the height to one: When the curve crosses height one, the formula reads: slope equals 1 times the multiplier.
  - Read off the multiplier: Because 1 times any value is just that value, the slope at height one is the multiplier itself.
Broadly (check): A mystery exponential curve has a slope of 0.7 right where it crosses height 1. What is its slope when it reaches a height of 10?
  (1) 7 [right]
  (2) 0.7 [wrong idea: thinking the slope stays constant at 0.7 everywhere]
  (3) 10.7 [wrong idea: adding height and slope instead of multiplying]
Learner picked: (3) 10.7, gut: guessing (thinking: If the slope is 0.7 at height 1, and now it reached height 10, maybe you just add them together to get 10.7?)
Broadly (verdict notquite): Slope is found by multiplying height by the multiplier, not by adding them. Multiplying 10 by 0.7 gives 7.
  [wrong idea: adding height and slope instead of multiplying]
Broadly (contrast): A curve has a fixed multiplier of 3. When the curve reaches a height of 4, what is its slope?
  (1) 12 [right]
  (2) 1
  (3) 7
Learner picked: (1) 12 (thinking: You multiply the height by the multiplier, so 4 times 3 is 12.)
Broadly (fix): Slope comes from multiplying height by the fixed multiplier, not adding them. Here, a height of 4 multiplied by 3 gives a slope of 12. [wrong idea broke]
  [miss read as: missing-piece]

## Step 6: Exponential Multiplier (another go at the same Fact) (Fact: The fixed multiplier for an exponential curve is the slope right where it crosses height one.)
Broadly (re-teach)
Broadly (fresh check, same teaching): An exponential curve has a slope of 2 right where it crosses height 1. What is its slope when its height reaches 4?
  (1) 2 [wrong idea: thinking slope stays fixed at the value from height one]
  (2) 6 [wrong idea: adding height and slope instead of multiplying]
  (3) 8 [right]
Learner picked: (3) 8, gut: think-so (thinking: The multiplier is 2, so at height 4 you multiply height by multiplier, 4 times 2 is 8.)
Broadly (verdict it): The slope at height 1 gives a multiplier of 2. Multiplying that by height 4 gives a slope of 8.

## Step 7: Derivative of eˣ (Fact: Because the slope of eˣ at height one is exactly one, its slope at any point equals its height eˣ.)
Broadly (hunch): If a curve's rate of change always equals 1 times its value, what is the derivative of eˣ at any point? Options: (1) eˣ (2) 1 (3) x · eˣ⁻¹
Learner guessed: (1) eˣ
Broadly (teaching): You thought the derivative at any point would be eˣ. That matches what happens when you multiply the height by one. Because the slope of eˣ at height one is exactly one, its slope at any point equals its height eˣ. Every exponential curve's slope is its height times its slope at height one, and multiplying by one leaves the height unchanged.
  - Every exponential curve scales its slope: On any exponential curve, the slope at any point equals its height times its fixed multiplier.
  - The special choice of e: The base e is chosen specifically so that its fixed multiplier at height one is exactly 1.
Broadly (check): At a certain point along the curve eˣ, the slope is measured to be 17. What is the height of the curve at that exact point?
  (1) The height is 16. [wrong idea: adding the multiplier instead of multiplying by it]
  (2) The height is 1. [wrong idea: thinking height stays 1 everywhere]
  (3) The height is 17. [right]
Learner picked: (2) The height is 1., gut: guessing (thinking: The multiplier was 1, so maybe the height is just 1?)
Broadly (verdict notquite): Height is 1 only where the curve crosses the vertical axis. As the curve climbs, its height grows right along with its slope.
  [miss read as: wrong-idea, surface]

## Step 8: Derivative of eˣ (another go at the same Fact) (Fact: Because the slope of eˣ at height one is exactly one, its slope at any point equals its height eˣ.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed the multiplier is 1, but that multiplier does not lock the curve to a height of 1. It links the slope directly to whatever height the curve has reached. Because the slope of eˣ at height one is exactly one, its slope at any point equals its height eˣ. Multiplying any current height by 1 leaves the slope exactly equal to that height.
  - Start at height 1: Where the curve eˣ sits at height 1, its slope is 1 × 1, which equals 1.
  - Climb to height 5: As the curve rises to height 5, we multiply that new height by 1: 5 × 1 gives a slope of 5.
  - Rise to height 20: Higher up at height 20, the slope is 20 × 1, which equals 20.
  - Read the pattern: Because multiplying by 1 never changes a number, the slope at any height eˣ is always equal to eˣ itself.
Broadly (check): On the curve eˣ, the slope at a new point is found to be 42. What is the height of the curve there?
  (1) The height is 43. [wrong idea: thinking you add the multiplier 1 to get the height]
  (2) The height is 1. [wrong idea: thinking the height stays at 1 because the base multiplier is 1]
  (3) The height is 42. [right]
Learner picked: (3) The height is 42., gut: think-so (thinking: The examples show height 5 has slope 5, height 20 has slope 20, because multiplying by 1 keeps it the same. So if slope is 42, height should be 42.)
Broadly (verdict it): That's it. Because the multiplier is 1, slope and height always match each other exactly.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the slope is always whatever height it's at times a fixed number from when height was 1. But for eˣ, that number at height 1 is just 1. So you're always just multiplying the height by 1, which means the slope stays the exact same as its height.
Broadly: You nailed how the slope of an exponential curve scales with height, and why multiplying by 1 makes eˣ match its own slope everywhere. That connects the whole picture cleanly.
  [landed]

## Close
Broadly: You saw that whenever the base is e, the multiplier is one, making the steepness of the curve match its height at every single point. Next, we will look at how this match between steepness and height changes when the exponent itself gets multiplied.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 7,
      "note": "The hunch asks what the derivative of eˣ is if its 'rate of change always equals 1 times its value', directly stating the calculation 1 · eˣ = eˣ."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 8,
      "note": "Broadly retaught the relationship between slope and height for eˣ using a numerical worked example across heights 1, 5, and 20.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Concrete numerical examples and targeted contrast questions helped the beginner learner grasp slope scaling and why eˣ equals its own derivative. By the end, the learner articulated the entire core mechanism clearly in their own words."
}

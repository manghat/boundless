Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: Say the curve of an exponential graph doubles in height from one point to another. What happens to its slope? Options: (1) The slope quadruples. (2) The slope stays the same. (3) The slope doubles.
  Learner chose: I don't know Thinking: I really don't know much about slopes or exponentials.
- Q: What is the slope of the curve eˣ when its height is 1? Options: (1) Exactly 1 (2) About 2.72 (3) Exactly 0
  Learner chose: Exactly 1 (right) Thinking: If the height is 1, and the derivative is just the height, then the slope must be 1 too.
- Q: At a point where the graph eˣ reaches a height of 5, what is its slope? Options: (1) 5 multiplied by e (2) Exactly 5 (3) Exactly 1
  Learner chose: Exactly 5 (right) Thinking: Since the height is 5, the slope should just be 5.

## Route
1. The definition of e: The base e is chosen specifically so that the slope of eˣ at height 1 is exactly 1. | Because the multiplier for base e is 1, the slope of eˣ at every point equals its height eˣ.
2. Exponential rate of change: When an exponential curve doubles in height, its slope doubles as well. [ungrounded] | For the specific base e, the constant multiplier connecting slope to height is exactly 1. [page 3, exact]
3. Derivative of eˣ: Because the slope of eˣ equals its height at every point, the derivative of eˣ is eˣ. [page 5]

## Sources
[1] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] kkuniyuk.com (https://www.kkuniyuk.com/CalcBook/CalcNotes03A.pdf)
[3] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[4] Session 17: The Exponential Function, its Derivative, and its Inverse | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/part-b-implicit-differentiation-and-inverse-functions/session-17-the-exponential-function-its-derivative-and-its-inverse/)
[5] aprende.org (https://opencw.aprende.org/resources/res-18-001-calculus-online-textbook-spring-2005/instructor-s-manual/MITRES_18_001_manual6.pdf)
[6] 2.8 Exponential Growth and Decay - Calculus Volume 2 | OpenStax (https://openstax.org/books/calculus-volume-2/pages/2-8-exponential-growth-and-decay)
- [1] **Section:** 3.9 "Derivatives of Exponential and Logarithmic Functions"
- [1] Assumes $B(x) = b^x$ ($b > 0$) is defined for all real numbers and continuous
- [1][2] Starts with the general exponential function $f(x) = b^x$ and applies the limit definition of the derivative
- [3] The constant $e$ is defined specifically as the base for which the tangent line slope at $x = 0$ equals $1$
- [4][5] **Chapters/Sections:** Chapter 6.1 "An Overview: Exponentials and Logarithms" & Session 17
- [5][6] Considers functions satisfying the differential relation where the rate of change equals the value of the function itself: $\frac{dy}{dx} = y$ with initial condition $y(0) = 1$
- [5] Therefore, for $y = e^x$, $\frac{dy}{dx} = e^x$

## Step 1: Exponential rate of change (Fact: When an exponential curve doubles in height, its slope doubles as well.)
Broadly (hunch): Say an exponential curve doubles in height from one point to another. What happens to its slope? Options: (1) It stays the same (2) It doubles as well (3) It squares
Learner guessed: (2) It doubles as well
Broadly (teaching): You thought the slope does not double when the height doubles. When an exponential curve doubles in height, its slope doubles as well. The slope of an exponential curve is directly proportional to its height at that point.
  - A concrete example: Take a point on an exponential curve where the height is 3 and the slope is 2.
  - Double the height: Move further along the curve to a point where the height has doubled to 6.
  - The general rule: Because the slope tracks height in direct proportion, the slope at height 6 also doubles, becoming 4.
Broadly (check): Suppose an exponential curve has a slope of 1.5 where its height is 4. What is its slope at a point where its height is 12?
  (1) It becomes 4.5. [right]
  (2) It becomes 9.5. [wrong idea: Slope increases by adding the difference in height rather than scaling by the same factor]
  (3) It becomes 3.0. [wrong idea: Slope doubles regardless of how much the height multiplied]
Learner picked: (3) It becomes 3.0., gut: guessing (thinking: The example said slope doubles, so maybe 1.5 just doubles to 3.0?)
Broadly (verdict notquite): The slope doubles only when the height doubles. Here the height tripled, so the slope triples too.
  [miss read as: missing-piece]

## Step 2: Exponential rate of change (another go at the same Fact) (Fact: When an exponential curve doubles in height, its slope doubles as well.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed the doubling pattern, but slope doesn't simply double every time. The slope scales by whatever factor the height scaled by. When an exponential curve doubles in height, its slope doubles as well. The slope of an exponential curve is directly proportional to its height.
  - Start with a known point: Say a curve has height 5 and slope 3 at one point.
  - Double the height: When the curve climbs to height 10, the height has multiplied by 2, so the slope multiplies by 2 as well, reaching 6.
  - Double the height again: Climbing further to height 20 doubles the height once more, so the slope doubles again from 6 to 12.
  - Match the scale factor: Going from height 5 to 20 quadrupled the height (5 × 4 = 20), so the slope quadrupled as well (3 × 4 = 12).
Broadly (check): A curve has a slope of 2 where its height is 3. What is its slope at a point where its height has grown to 15?
  (1) The slope doubles to 4. [wrong idea: Slope always doubles by default]
  (2) The slope becomes 14. [wrong idea: Slope increases by adding the difference in height]
  (3) The slope becomes 10. [right]
Learner picked: (3) The slope becomes 10., gut: think-so (thinking: The height went from 3 to 15, which is times 5. So the slope 2 also times 5 is 10.)
Broadly (verdict it): That's it. Because the height multiplied by 5 (from 3 to 15), the slope multiplies by 5 as well (from 2 to 10).

## Step 3: Exponential rate of change (Fact: For the specific base e, the constant multiplier connecting slope to height is exactly 1.)
Broadly (hunch): Different bases multiply the height by different numbers to get the slope. For the natural base e, what is that multiplier? Options: (1) It is 0 (2) It is 1 (3) It is e
Learner guessed: (2) It is 1
Broadly (teaching): You guessed that the multiplier for the base e is 1. For the specific base e, the constant multiplier connecting slope to height is exactly 1. The base e is defined specifically so that at height 1 its slope is 1, fixing the multiplier between slope and height at 1.
  - Check the slope at height 1: On the curve eˣ, where the height is 1, the curve has a slope of exactly 1.
  - Compare slope to height: Because slope is proportional to height on an exponential curve, slope equals a constant multiplier times height. Here, 1 equals the multiplier times 1.
  - State the rule: For the specific base e, the constant multiplier connecting slope to height is exactly 1.
Broadly (check): At a point on the graph of eˣ where the curve reaches a height of 7, what is its slope?
  (1) The slope is 7. [right]
  (2) The slope is 8. [wrong idea: Confusing the multiplier 1 with an added constant of 1]
  (3) The slope is 1. [wrong idea: Thinking the slope is fixed at 1 everywhere rather than the multiplier being 1]
Learner picked: (3) The slope is 1., gut: guessing (thinking: It said the slope is 1 when talking about the base e, so maybe the slope just stays 1?)
Broadly (verdict notquite): The slope is 1 only where the height is 1. As the height changes, the slope changes with it by a multiplier of 1.
  [miss read as: wrong-idea, surface]

## Step 4: Exponential rate of change (another go at the same Fact) (Fact: For the specific base e, the constant multiplier connecting slope to height is exactly 1.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed the number 1, but the slope does not stay fixed at 1 as the curve rises. Instead, 1 is the multiplier you multiply the height by to get the slope. For the specific base e, the constant multiplier connecting slope to height is exactly 1. Multiplying any height by the multiplier 1 gives a slope that matches that height at every point.
  - Start where the height is 1: On the curve eˣ, at height 1, the slope is 1. The multiplier is 1 / 1 = 1.
  - Look at where the height is 4: The height has grown from 1 to 4, so it scaled by 4. Because the slope scales by the same amount, the new slope is 1 * 4 = 4.
  - Check the multiplier at height 4: Multiply the height 4 by the multiplier 1: 1 * 4 = 4. The multiplier connecting height to slope stays 1, while the slope itself grows with the height.
Broadly (check): On the curve eˣ, the graph reaches a height of 9 at a certain point. What is its slope at that point?
  (1) The slope is 1. [wrong idea: The slope stays fixed at 1 instead of scaling with height]
  (2) The slope is 9. [right]
  (3) The slope is 10. [wrong idea: The multiplier gets added to the height instead of multiplied]
Learner picked: (2) The slope is 9., gut: think-so (thinking: The height is 9, and multiplying by 1 gives 9. Plus derivative is just the height anyway.)
Broadly (verdict it): That's it. Multiplying the height of 9 by the multiplier 1 gives a slope of 9.

## Step 5: Derivative of eˣ (Fact: Because the slope of eˣ equals its height at every point, the derivative of eˣ is eˣ.)
Broadly (hunch): How does the rate of change of eˣ compare to the value of the function itself at each point? Options: (1) It equals 1 (2) It equals x · eˣ⁻¹ (3) It equals eˣ
Learner guessed: (3) It equals eˣ
Broadly (teaching): You guessed that the rate of change equals eˣ. That matches what the multiplier of 1 gives us. Because the slope of eˣ equals its height at every point, the derivative of eˣ is eˣ. The derivative measures slope, and for base e that slope always matches the curve's height.
  - Derivative means slope: The derivative of a curve tells you its slope at any point along the graph.
  - Slope matches height: At every point on eˣ, the slope is 1 times the height, which is just the height eˣ.
Broadly (check): Why is the derivative of eˣ equal to eˣ instead of something else?
  (1) Every exponential curve has a derivative identical to itself. [wrong idea: Derivative always equals the original curve]
  (2) The derivative gives the slope, which equals the height eˣ at every point. [right]
  (3) The power drops down in front while the exponent stays unchanged. [wrong idea: Power rule confusion]
Learner picked: (1) Every exponential curve has a derivative identical to itself., gut: guessing (thinking: Since we've been talking about exponential curves this whole time, maybe this just happens for all exponentials?)
Broadly (verdict notquite): Only base e has a multiplier of 1. Other bases have different multipliers, so their slope does not match their height.
  [miss read as: wrong-idea, surface]

## Step 6: Derivative of eˣ (another go at the same Fact) (Fact: Because the slope of eˣ equals its height at every point, the derivative of eˣ is eˣ.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): It is easy to wonder if all exponential curves share this special property. In fact, matching its own derivative is unique to eˣ. Because the slope of eˣ equals its height at every point, the derivative of eˣ is eˣ. The derivative is the formula for slope, and for eˣ the slope always matches the height exactly.
  - Other bases: On an exponential curve like 2ˣ, the slope is proportional to the height, but it gets scaled by an extra multiplier rather than matching the height.
  - The base e: Only the base e has a slope multiplier of exactly 1, meaning its slope equals 1 times its height.
  - Matching derivative: Since the derivative describes the slope at any point, and the slope of eˣ is simply its height eˣ, the derivative of eˣ is eˣ.
Broadly (check): Say you have two curves, 2ˣ and eˣ. Why does eˣ match its own derivative while 2ˣ does not?
  (1) Only eˣ has a slope multiplier of 1, so only its slope equals its height at every point. [right]
  (2) Every exponential curve actually matches its own derivative, but 2ˣ grows too slowly to notice. [wrong idea: All exponential curves match their own derivative]
  (3) Only curves with decimal bases can have their slope equal their height. [wrong idea: Derivative matching height depends on whether the base is an integer]
Learner picked: (1) Only eˣ has a slope multiplier of 1, so only its slope equals its height at every point., gut: think-so (thinking: The text just said only base e has a multiplier of 1 so its slope matches its height.)
Broadly (verdict it): That's it. Because the multiplier for e is 1, its slope is simply its height, so its derivative is eˣ.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential graphs, the slope tracks the height. With e^x, the multiplier is just 1, so the slope always matches whatever height the graph is at. The derivative just tells you the slope, so since the slope equals the height e^x, the derivative is e^x.
Broadly: You tied the whole chain together cleanly, from the slope tracking the height to the multiplier of 1 meaning the derivative matches the function itself. That gets right to the heart of why base e is special.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope with its height, but only base e has a multiplier of exactly 1 so its slope matches its height everywhere. Next, we will look at how this special multiplier of 1 changes when you place another number in the exponent, like in e²ˣ.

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
      "note": "Broadly re-taught the exponential rate of change using another numerical worked example after the learner missed the check in step 1.",
      "newAngle": false
    },
    {
      "step": 4,
      "note": "Broadly re-taught the multiplier for base e using a concrete worked example with numbers instead of the earlier definitional explanation.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly re-taught why the derivative of eˣ is eˣ by introducing a contrasting case with 2ˣ.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly patiently guided the beginner through each step, using concrete numerical examples and contrasting cases whenever a check was missed. By the end, the learner demonstrated complete understanding by synthesizing the entire logical chain in their own words."
}

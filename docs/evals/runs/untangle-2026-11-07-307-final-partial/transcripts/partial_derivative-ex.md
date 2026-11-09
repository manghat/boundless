Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: Say an exponential curve reaches twice the height at one point compared to an earlier point. How does its slope compare? Options: (1) The slope is four times as steep. (2) The slope stays the same. (3) The slope is twice as steep.
  Learner chose: The slope is twice as steep. (right) Thinking: For an exponential curve, the slope is proportional to the height, so if height doubles, the slope should double too.
- Q: What sets the fixed multiplier between slope and height for a curve like bˣ? Options: (1) The choice of base number b. (2) Every exponential curve shares the exact same multiplier. (3) The current horizontal position along the curve.
  Learner chose: Every exponential curve shares the exact same multiplier. (wrong) Thinking: Since any base works the same way, the multiplier between slope and height should be the same for all of them.
- Q: What is special about the slope multiplier when the base is e? Options: (1) The multiplier is 0. (2) The multiplier is 1. (3) The multiplier is roughly 2.718.
  Learner chose: The multiplier is roughly 2.718. (wrong) Thinking: Since e is just that specific number around 2.718, that should be what the multiplier is.

## Route
1. Exponential slope multiplier: The constant multiplier connecting height to slope depends entirely on which base you choose. [page 6] | The multiplier for any exponential base equals the curve's slope right where it crosses the vertical axis at height one. [page 6]
2. The natural base e: The base e is chosen specifically so that its slope multiplier is exactly 1. [page 6, exact] | Because its multiplier is 1, the slope of eˣ at any point simply equals eˣ. [page 6, exact]

## Sources
[1] openstax.org (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Monroe_Community_College/MTH_210_Calculus_I_(Professor_Dean)/professor_playground/3.9%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[3] openstax.org (https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function)
[4] libretexts.org (https://math.libretexts.org/Bookshelves/Calculus/Differential_Calculus_for_the_Life_Sciences_(Edelstein-Keshet)/10%3A_Exponential_Functions/10.02%3A_Derivatives_of_Exponential_Functions)
[5] Session 17: The Exponential Function, its Derivative, and its Inverse | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/part-b-implicit-differentiation-and-inverse-functions/session-17-the-exponential-function-its-derivative-and-its-inverse/)
[6] Lecture 6: Exponential and Log | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01-single-variable-calculus-fall-2006/resources/lecture-6-exponential-and-log/)
- [1][2] **Title:** *Derivatives of Exponential and Logarithmic Functions*
- [3] **Limit definition of the derivative** (Equation 3.9)
- [1] **Natural exponential function**
- [4] **Definition of the constant $e$ via a limit**
- [5][6] **Title:** *Lecture 6: Exponential and Log* / *Session 17* (Prof. David Jerison / Prof. Gilbert Strang)
- [6] For any general exponential base $a > 0$
- [6] The limit factor depends only on the base $a$, labeled as a constant $M(a)$ (or $c$)
- [6] This establishes that the derivative of an exponential curve is always proportional to the function itself, scaled by its slope at the $y$-intercept $(0, 1)$
- [6] $$\frac{d}{dx}(e^x) = M(e) e^x = 1 \cdot e^x = e^x$$

## Step 1: Exponential slope multiplier (Fact: The constant multiplier connecting height to slope depends entirely on which base you choose.)
Broadly (hunch): If you change the base of an exponential curve, what happens to the multiplier between its height and its slope? Options: (1) It stays the same for every base (2) It changes depending on the base (3) It doubles each time the base increases
Learner guessed: (1) It stays the same for every base
Broadly (teaching): You might expect the multiplier to stay the same across every base because all exponential curves grow in that same proportional way. The constant multiplier connecting height to slope depends entirely on which base you choose. A steeper base climbs much faster for the exact same height, so its slope requires a larger multiplier.
  - Compare two curves at the same height: Look at 2^x and 4^x right where both cross the vertical axis at height 1.
  - A larger base turns steeper immediately: Because 4^x quadruples every step while 2^x only doubles, 4^x cuts upward far more steeply at that shared height.
  - The multiplier must match that steepness: Since slope equals height times the multiplier, a curve that is steeper at height 1 must have a larger multiplier.
Broadly (check): Suppose you draw the curves 2^x, 3^x, and 10^x. How do their slope multipliers compare?
  (1) All three curves have the same multiplier because every exponential curve scales its slope with height. [wrong idea: Every exponential curve shares the same slope multiplier regardless of base]
  (2) The curve 2^x has the largest multiplier, and 10^x has the smallest multiplier. [wrong idea: Larger bases spread out more slowly so they need smaller multipliers]
  (3) The curve 10^x has the largest multiplier, and 2^x has the smallest multiplier. [right]
Learner picked: (3) The curve 10^x has the largest multiplier, and 2^x has the smallest multiplier., gut: think-so (thinking: The teaching just said a larger base climbs faster and needs a larger multiplier, so 10^x should have the biggest one.)
Broadly (verdict it): That's it. Larger bases grow faster, so they need a larger multiplier to reach their steeper slope at every height.

## Step 2: Exponential slope multiplier (Fact: The multiplier for any exponential base equals the curve's slope right where it crosses the vertical axis at height one.)
Broadly (hunch): Where on the curve can you read off the exact value of this slope multiplier? Options: (1) At the point where the height is zero (2) At the point where the height is one (3) Only as the curve approaches infinity
Learner guessed: (2) At the point where the height is one
Broadly (teaching): Looking right where the height is one turns out to be the exact spot. The multiplier for any exponential base equals the curve's slope right where it crosses the vertical axis at height one. Because slope equals height times the multiplier, setting height to one leaves only the multiplier.
  - Slope is height times multiplier: Every exponential curve follows one rule everywhere: slope equals height times that base's multiplier.
  - Cross the axis at one: Every curve b^x crosses the vertical axis at height one, because any base to the power zero is one.
  - Height becomes one: At that crossing, the formula becomes: slope equals 1 times the multiplier.
Broadly (check): A mystery exponential curve crosses the vertical axis with a steepness slope of 0.7. What is its slope when it climbs to a height of 10?
  (1) 10.7, because the curve adds its initial slope to its new height. [wrong idea: Adding the height to the slope instead of multiplying]
  (2) 7.0, because the slope is always height multiplied by the steepness at height one. [right]
  (3) 0.7, because the slope of an exponential curve stays fixed everywhere. [wrong idea: Slope remains constant instead of growing with height]
Learner picked: (2) 7.0, because the slope is always height multiplied by the steepness at height one., gut: think-so (thinking: The text said slope equals height times the multiplier, and at height one the steepness is the multiplier, so 10 times 0.7 gives 7.)
Broadly (verdict it): That is it. The slope at height one gives the multiplier 0.7, so at height 10 the slope is 10 times 0.7.

## Step 3: The natural base e (Fact: The base e is chosen specifically so that its slope multiplier is exactly 1.)
Broadly (hunch): What slope multiplier makes the special base e so convenient to work with? Options: (1) A multiplier of 0 (2) A multiplier of 1 (3) A multiplier of about 2.718
Learner guessed: (3) A multiplier of about 2.718
Broadly (teaching): A multiplier around 2.718 is the value of the base e itself, rather than the multiplier we want it to produce. The base e is chosen specifically so that its slope multiplier is exactly 1. Picking a base whose slope matches its height at the vertical axis makes its steepness equal to its height everywhere.
  - Base 2 and base 3 bracket the target: The curve 2ˣ crosses height 1 with a slope of about 0.693, while 3ˣ crosses height 1 with a slope of about 1.099.
  - Choosing the ideal multiplier: Between 2 and 3 sits a single base whose slope right at height 1 is exactly 1, and we name that base e.
Broadly (interactive): {"kind":"plot","title":"Tuning the base to find a multiplier of 1","caption":"Adjust the base b to see its slope at height 1","description":"A plot showing an exponential curve bˣ crossing height 1 at x = 0. A slider adjusts the base b, showing the tangent slope at that point.","x":{"label":"x","min":-2,"max":2},"y":{"label":"y","min":0,"max":5},"params":[{"name":"b","label":"Base b","min":2,"max":3.2,"step":0.05,"value":2}],"curves":[{"expr":"b^x","label":"b^x","tone":"living"},{"expr":"1 + ln(b)*x","label":"tangent at height 1","tone":"ember","dashed":true}],"markers":[{"x":0,"y":1,"label":"height 1","tone":"ink"}],"readouts":[{"label":"Multiplier (slope at height 1)","expr":"ln(b)","digits":3}]}
Broadly (check): At the vertical axis where x is 0, the curve eˣ has reached a height of 1. What is the slope of eˣ at that exact spot?
  (1) The slope is 0, because the horizontal position is 0. [wrong idea: Slope at height one is always zero]
  (2) The slope is about 2.718, matching the base number. [wrong idea: Slope equals the base e itself]
  (3) The slope is 1, matching the slope multiplier of the base. [right]
Learner picked: (3) The slope is 1, matching the slope multiplier of the base., gut: think-so (thinking: The teaching said that e is chosen so that its slope right at height 1 is exactly 1.)
Broadly (verdict it): That is it. At height 1, the slope equals the base's multiplier, which was specifically chosen to be 1.

## Step 4: The natural base e (Fact: Because its multiplier is 1, the slope of eˣ at any point simply equals eˣ.)
Broadly (hunch): Knowing that exponential slopes are proportional to their height, what turns out to be the derivative of eˣ? Options: (1) eˣ (2) x · eˣ⁻¹ (3) 1
Learner guessed: (1) eˣ
Broadly (teaching): Your hunch that the derivative is eˣ hits the mark directly. Because its multiplier is 1, the slope of eˣ at any point simply equals eˣ. The slope of any exponential curve equals its height multiplied by its base's slope multiplier, and multiplying by 1 leaves the height unchanged.
  - Every exponential curve scales slope by its height: For any base, the slope at any x equals (multiplier) * (height at x).
  - The multiplier for base e is 1: At every point along eˣ, the height is eˣ and the base multiplier is 1.
Broadly (check): At x = 3, the height of the curve eˣ is roughly 20.09. What is the slope of the tangent line to eˣ at that same point?
  (1) Exactly 1, because the base multiplier is 1 across the whole curve. [wrong idea: Slope is always 1 everywhere]
  (2) Roughly 54.6, found by multiplying the height 20.09 by 2.718. [wrong idea: Slope must be scaled by e itself]
  (3) Roughly 20.09, because the multiplier is 1 so the slope matches the height. [right]
Learner picked: (3) Roughly 20.09, because the multiplier is 1 so the slope matches the height., gut: think-so (thinking: The text just said the multiplier is 1 so the slope simply equals the height.)
Broadly (verdict it): That's it. Since the slope multiplier for e is 1, the slope at any point is simply 1 times the height.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope is always its height times a multiplier. The number e is special because it was picked so that its multiplier is exactly 1. So when you find the slope of e^x, it is just the height times 1, which means the derivative is just e^x.
Broadly: You nailed how the slope of an exponential curve is its height times a multiplier, and that e was picked so that multiplier is 1. That directly shows why the slope of eˣ is just its height times 1, leaving the derivative as eˣ.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope to match its height, but choosing the base e locks that scaling factor to exactly one. Next, we will look at what happens when something inside the exponent changes that clean one-to-one match.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 3,
      "note": "Broadly accepted an answer that merely echoed the teaching's explicit statement that e's slope at height 1 is exactly 1 without requiring independent reasoning."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session effectively built up the relationship between exponential height and slope to show why base e has a multiplier of 1. By the end, the learner clearly explained the goal in their own words."
}

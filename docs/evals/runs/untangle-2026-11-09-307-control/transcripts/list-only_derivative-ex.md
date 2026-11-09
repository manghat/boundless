Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: If you double the height on the curve bˣ, what happens to its slope at that point? Options: (1) The slope stays the same as before. (2) The slope becomes twice as steep. (3) The slope becomes four times as steep.
  Learner chose: I don't know Thinking: I'm not completely sure how the slope changes just from doubling the height on an exponential curve.
- Q: How does the slope of 2ˣ at x = 0 compare to the slope of 3ˣ at x = 0? Options: (1) The curve 2ˣ is less steep at x = 0 than 3ˣ is. (2) The curve 2ˣ is steeper at x = 0 than 3ˣ is. (3) Both curves have the exact same slope at x = 0.
  Learner chose: The curve 2ˣ is less steep at x = 0 than 3ˣ is. (right) Thinking: Since 3ˣ grows faster than 2ˣ, it should be steeper when crossing the y-axis at (0, 1).
- Q: What is the slope of the curve eˣ right where it crosses the y-axis? Options: (1) Exactly 1. (2) Exactly 0. (3) About 2.718.
  Learner chose: Exactly 1. (right) Thinking: I remember e is specifically chosen so that the slope of eˣ at the y-axis (x = 0) is exactly 1.
- Q: At a point where the height of eˣ is 5, what is the slope of the curve? Options: (1) The slope is 5 times e raised to the 4th power. (2) The slope is exactly 5. (3) The slope is 5 times 2.718.
  Learner chose: I don't know Thinking: I know the slope at the y-axis is 1, but I'm not sure how to find the slope when the height is 5.

## Route
1. The definition of e: Larger bases yield steeper curves at x = 0, with base 2 having a slope under 1 and base 3 having a slope over 1. | The base e is specifically defined so that the slope of eˣ at x = 0 is exactly 1.
2. Exponential slopes: The derivative of b^x equals b^x multiplied by the slope of b^x at x = 0. [page 1, exact] | If the height b^x doubles at a point, the slope of the curve also doubles at that point. [page 1]
3. The derivative of eˣ: The derivative of e^x is e^x because the slope of e^x at x = 0 is 1. [page 4, exact]

## Sources
[1] stackexchange.com (https://math.stackexchange.com/questions/2472495/derivative-of-exponential-function-equals-f0)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] 1.4: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Hope_College/Math_126_-_Calculus_with_Review_II/01%3A_Inverse_Functions/1.04%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[4] Derivative of e^x — Definition, Formula & Examples (https://www.mathwords.com/d/derivative_of_e_x.htm)
[5] Exploring the derivative of the exponential function - Math Insight (https://mathinsight.org/exploring_derivative_exponential_function)
[6] Calculus I - Derivatives of Exponential and Logarithm Functions (https://tutorial.math.lamar.edu/classes/calci/diffexplogfcns.aspx)
- [1][2] For an exponential function $f(x) = b^x$ ($b > 0$), Stewart sets up the derivative from the limit definition
- [1] $$\lim_{h \to 0} \frac{b^h - 1}{h} = f'(0)$$
- [1] Stewart demonstrates that if the exponential function is differentiable at $0$, it is differentiable everywhere
- [1] $$f'(x) = f'(0) \cdot b^x$$
- [1][3] The constant $e$ is specifically chosen/defined as the base for which the tangent line to the curve $y = b^x$ at $(0, 1)$ has a slope equal to $1$
- [4] $$\lim_{h \to 0} \frac{e^h - 1}{h} = 1$$
- [5] Math Insight cautions that for an exponential function like $2^x$, one cannot apply the power rule ($x 2^{x-1}$ is incorrect because the variable $x$ is in the exponent)
- [5] Using the first-principles definition with step size $h$
- [5] $$f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}$$
- [5] $$f'(x) = \lim_{h \to 0} \frac{2^{x+h} - 2^x}{h}$$
- [5] Replace $2^{x+h}$ with $2^x 2^h$ using exponent product rules
- [5] Factor out $2^x$: $2^x 2^h - 2^x = 2^x (2^h - 1)$
- [5] Pull $2^x$ outside the limit because it does not depend on $h$
- [5] $$f'(x) = 2^x \lim_{h \to 0} \frac{2^h - 1}{h}$$
- [4][5] The factor multiplying $e^x$ is the constant limit $\lim_{h \to 0} \frac{e^h - 1}{h}$
- [4] For base $e$, this value equals $1$
- [6] Standard textbook alternative via the inverse relationship with the natural logarithm ($\ln x$)

## Step 1: Exponential slopes (Fact: The derivative of b^x equals b^x multiplied by the slope of b^x at x = 0.)
Broadly (hunch): When you factor b^x out of the limit for the derivative, what remains multiplying b^x? Options: (1) The slope of the curve at x = 0 (2) The constant value 1 (3) The step size h
Learner guessed: (1) The slope of the curve at x = 0
Broadly (teaching): You thought that the slope of the curve at x = 0 remains multiplying b^x, and looking at the limit fraction shows why that factor appears. The derivative of b^x equals b^x multiplied by the slope of b^x at x = 0. Factoring b^x out of the difference quotient leaves the exact limit that defines the slope at x = 0.
  - Look at base 2: The slope of 2^x at any point comes from the fraction [2^(x + h) - 2^x] / h as the gap h shrinks to 0.
  - Factor the height out: Using exponent rules, 2^(x + h) is 2^x * 2^h, so the fraction rewrites as 2^x * [(2^h - 1) / h].
  - Recognize the remaining piece: The term (2^h - 1) / h is just the slope calculation for 2^x at the starting point x = 0.
  - State the general rule: For any base b, factoring out b^x leaves that same starting slope, meaning the derivative of b^x is b^x multiplied by the slope of b^x at x = 0.
Broadly (check): A curve b^x has a slope of 0.7 at x = 0. What is its slope at a point where b^x equals 4?
  (1) It is 0.7. [wrong idea: Slope stays constant]
  (2) It is 2.8. [right]
  (3) It is 4.0. [wrong idea: Slope equals height]
Learner picked: (2) It is 2.8., gut: sure (thinking: The rule says the slope is b^x multiplied by the slope at x = 0, so 4 times 0.7 gives 2.8.)
Broadly (verdict it): Correct. The derivative equals the height 4 multiplied by the slope at x = 0, giving 4 * 0.7 = 2.8.

## Step 2: Exponential slopes (Fact: If the height b^x doubles at a point, the slope of the curve also doubles at that point.)
Broadly (hunch): How does the slope of an exponential curve change as you move along it? Options: (1) It changes in exact proportion to the curve's height (2) It stays constant along the entire curve (3) It increases at a constant additive rate
Learner guessed: (1) It changes in exact proportion to the curve's height
Broadly (teaching): You noticed that the slope changes in exact proportion to the curve's height. If the height b^x doubles at a point, the slope of the curve also doubles at that point. The slope at any point is just the height multiplied by a fixed number: the slope at x = 0.
  - Look at a curve with a fixed multiplier: Suppose a curve has a slope of 0.7 at x = 0. When its height is 3, its slope is 3 times 0.7, which is 2.1.
  - Double the height: Move to a higher point where the height doubles to 6. Its slope becomes 6 times 0.7, which is 4.2.
  - See how the slope scaled: Comparing the two slopes, 4.2 is exactly twice 2.1. Whenever the height b^x doubles, the slope at that point doubles too.
Broadly (check): A curve b^x has a slope of 1.5 at a point where its height is 2. What is its slope at a point where its height reaches 6?
  (1) It is 4.5, because the height tripled from 2 to 6. [right]
  (2) It is 3.0, because the slope always doubles when moving to a higher point. [wrong idea: Slope doubles whenever you move forward, regardless of the factor of height growth]
  (3) It is 5.5, because the height increased by 4. [wrong idea: Slope increases by adding the difference in height rather than scaling with it]
Learner picked: (1) It is 4.5, because the height tripled from 2 to 6., gut: sure (thinking: The height scaled by 3 from 2 to 6, so the slope scales by 3 as well: 1.5 times 3 is 4.5.)
Broadly (verdict it): That's it. Since height tripled, the slope also tripled from 1.5 to 4.5.

## Step 3: The derivative of eˣ (Fact: The derivative of e^x is e^x because the slope of e^x at x = 0 is 1.)
Broadly (hunch): What is the derivative of e^x with respect to x? Options: (1) e^x (2) x * e^(x - 1) (3) 1
Learner guessed: (1) e^x
Broadly (teaching): You guessed that the derivative of e^x is e^x. The derivative of e^x is e^x because the slope of e^x at x = 0 is 1. The derivative of any exponential curve b^x is b^x multiplied by its slope at x = 0, and multiplying by 1 leaves e^x unchanged.
  - Check a specific height: At a point where e^x equals 5, its slope is 5 multiplied by the slope of e^x at x = 0.
  - Apply the definition of e: Because e was chosen specifically so its slope at x = 0 is 1, the slope at height 5 is 5 multiplied by 1, which is 5.
  - State the general rule: At any point along the curve, multiplying the height e^x by 1 gives back e^x, meaning the slope of e^x always matches its height.
Broadly (check): At a point where the height of e^x is 8, what is the slope of the curve?
  (1) The slope is 9, because the slope is the height plus 1. [wrong idea: Thinking the slope adds 1 rather than multiplies by 1]
  (2) The slope is 8, because the slope equals the height multiplied by 1. [right]
  (3) The slope is 1, because the slope of e^x is defined to be 1. [wrong idea: Confusing the slope at every point with the base slope at x = 0]
Learner picked: (2) The slope is 8, because the slope equals the height multiplied by 1., gut: sure (thinking: The slope of eˣ is the height times the slope at x = 0, which is 1, so 8 times 1 is 8.)
Broadly (verdict it): That's it. Multiplying the height of 8 by the slope at x = 0 gives 8.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: - The derivative of an exponential function bˣ is its height bˣ multiplied by its slope at x = 0.
- The base e is defined to have a slope of 1 at x = 0.
- Multiplying eˣ by 1 equals eˣ.
Broadly: You tied together how exponential slope scales with height and why e having a slope of 1 at x = 0 leaves eˣ untouched. That carries the whole reasoning cleanly.
  [landed]

## Close
Broadly: You saw that every exponential curve has a slope proportional to its height, and choosing e sets that multiplier to exactly 1 so the slope simply equals the height. From here, you can see how multiplying the input, as in e^(kx), scales that natural growth rate by k.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly effectively skipped the learner's known edge and guided them step-by-step through how exponential derivatives scale with height. The learner successfully connected each concept and delivered a clear, complete explanation of why the derivative of eˣ is eˣ."
}

Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: If you double the height on the curve b^x, what happens to the slope of the curve at that point? Options: (1) The slope doubles. (2) The slope stays the same. (3) The slope quadruples.
  Learner chose: The slope stays the same. (wrong) Thinking: The slope of b^x uses the power rule, so it's x*b^(x-1). Changing the height doesn't just automatically double the slope because the slope depends on x, not just the height.
- Q: What is the slope of e^x at the point where x = 0? Options: (1) It equals 0. (2) It equals 1. (3) It equals e.
  Learner chose: It equals 0. (wrong) Thinking: If the derivative is x*e^(x-1), plugging in x = 0 gives 0 * e^(-1), which is just 0.

## Route
1. Power Rule Limits (detour): The power rule only works when the variable is the base, not when the variable is in the exponent. [page 7]
2. Exponential Slope and Height: The slope of the curve b^x is b^x multiplied by a constant number. [page 1]
3. The Definition of e: When the base is e, the constant multiplier for the slope is exactly 1. [page 4, exact]
4. Derivative of eˣ: Because the slope of e^x equals 1 times its height, the derivative of e^x is e^x. [page 5]

## Sources
[1] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Monroe_Community_College/MTH_210_Calculus_I_(Professor_Dean)/professor_playground/3.9%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[2] openstax.org (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] 10.2: Derivatives of Exponential Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Differential_Calculus_for_the_Life_Sciences_(Edelstein-Keshet)/10%3A_Exponential_Functions/10.02%3A_Derivatives_of_Exponential_Functions)
[4] stackexchange.com (https://math.stackexchange.com/questions/2290530/derivative-of-ex-using-the-limit-definition)
[5] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[6] Log and Exponent Derivatives | MIT 18.01SC Single Variable Calculus, Fall 2010 (https://www.youtube.com/watch?v=wezQdmwolMU)
[7] 3.3.1: Exponential functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Saddleback_College/First_Semester_Calculus_(Westphal%2C_adapted_from_Open_Stax)/03%3A_Derivatives/3.03%3A_Differentiation_Rules/3.3.01%3A_Exponential_functions)
[8] 3.3: Differentiation Rules - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.03%3A_Differentiation_Rules)
[9] openstax.org (https://openstax.org/books/calculus-volume-1/pages/5-6-integrals-involving-exponential-and-logarithmic-functions)
- [1][2] **Title / Course / Section:** *3.9: Derivatives of Exponential and Logarithmic Functions* (Mathematics LibreTexts / OpenStax Calculus Volume 1)
- [1] $$f'(x) = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h}$$
- [1][3] $$f'(x) = \lim_{h \to 0} \frac{b^x(b^h - 1)}{h} = b^x \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [3] Evaluates the isolated limit term independent of $x$, identifying it as a constant factor associated with base $b$ (denoted $C_a$ or $C_b$)
- [4] $$\lim_{h \to 0} \frac{e^h - 1}{h} = 1$$
- [5] **Title / Course / Chapter:** *18.013A Calculus with Applications, Fall 2001, Online Textbook — Chapter 2*
- [5] Denotes the function explicitly as $\exp x$
- [5] "Its value for argument $0$ is $1$." ($\exp 0 = 1$)
- [5] "And it is its own derivative." ($\frac{d}{dx}\exp x = \exp x$)
- [5] **Geometric Interpretation:** "Which means its slope is $1$ at $0$ and it grows as $x$ and hence $\exp x$ increases, so that it increases faster and faster."
- [5] **Tangent Line Property:** "At any point $x$, the tangent line to the curve $y = \exp(x)$ hits $0$ at $x-1$."
- [5] **Series Connection:** Connects these differential conditions directly to constructing its power series expansion (asking what terms differentiate recursively into the previous terms)
- [6] **Title / Course / Session:** *Single Variable Calculus (Fall 2010), Instructor: Prof. David Jerison / Christine Breiner — Part B: Implicit Differentiation and Inverse Functions*
- [7] "This rule WILL NOT work for exponential functions, because in exponential functions the variable is in the exponent and not in the base."
- [8] "Be aware, however, that this rule does not apply to functions in which a constant is raised to a variable power, such as $f(x) = 3^x$."
- [9] "We cannot use the power rule for the exponent on $e$."

## Step 1: Exponential Slope and Height (Fact: The slope of the curve b^x is b^x multiplied by a constant number.)
Broadly (hunch): Say you double the height on an exponential curve b^x. What happens to its slope at that point? Options: (1) It doubles (2) It stays the same (3) It squares
Learner guessed: (2) It stays the same
Broadly (teaching): You wondered if the slope stays the same when the curve gets twice as tall. Instead, the slope scales right alongside the height. The slope of the curve b^x is b^x multiplied by a constant number. Taking the slope compares b^(x + h) - b^x to h, where b^x factors out cleanly and leaves a fixed multiplier behind.
  - Look at the change in height: To find the slope across a tiny gap h, you take (b^(x + h) - b^x) / h.
  - Factor out the current height: Because b^(x + h) is b^x * b^h, the top rewrites to b^x * (b^h - 1).
  - Notice what is left: The fraction becomes b^x * ((b^h - 1) / h), where the second piece does not depend on x at all.
Broadly (check): A curve y = 3^x has a slope of about 2.2 at height 2. What is its slope at height 6?
  (1) It stays at about 2.2. [wrong idea: Thinking slope stays fixed regardless of height]
  (2) It becomes about 6.6. [right]
  (3) It becomes about 6.2. [wrong idea: Believing slope increases by adding the difference in height]
Learner picked: (1) It stays at about 2.2., gut: sure (thinking: The power rule derivative is x*3^(x-1). The slope shouldn't just triple just because the height tripled, because x hasn't tripled. It doesn't scale with height like that, so it stays around 2.2.)
Broadly (verdict notquite): The slope does not stay fixed. When the curve gets taller, its slope increases by that same factor.

Detour: stepping down from Exponential Slope and Height to Power Rule Limits (missing: power rule applies to variable bases, not variable exponents)

## Step 2: Power Rule Limits (Fact: The power rule only works when the variable is the base, not when the variable is in the exponent.)
Broadly (hunch): Consider x^3 and 3^x. Which of these can you differentiate using the power rule? Options: (1) Only x^3 (2) Only 3^x (3) Both of them (4) Neither of them
Learner guessed: (3) Both of them
Broadly (teaching): You might expect the power rule to handle both x^3 and 3^x whenever a power is involved. But x^3 and 3^x behave completely differently because the moving variable sits in opposite places. The power rule only works when the variable is the base, not when the variable is in the exponent. The power rule was derived specifically for a changing base raised to a fixed constant power.
  - Spot where the variable lives: In x^3, the base x changes while the power 3 stays fixed. That is a polynomial term, which is exactly what the power rule was built to differentiate.
  - See what changes in an exponential: In 3^x, the base 3 stays fixed while the variable x sits up in the exponent. As x increases, you are repeatedly multiplying by 3, which grows much faster than any fixed power.
  - Keep the power rule in its lane: Bringing the power to the front and subtracting one gives x*3^(x-1), but that formula is not the derivative of 3^x. The power rule only applies when the base is the variable.
Broadly (check): Which of these expressions can be differentiated using the power rule?
  (1) Neither, because calculus rules only apply when the variable is in the exponent. [wrong idea: Thinking the variable must be in the exponent for calculus rules]
  (2) x^5, because the variable is the base. [right]
  (3) 5^x, because it has an exponent. [wrong idea: Thinking any expression with an exponent uses the power rule]
Learner picked: (3) 5^x, because it has an exponent., gut: sure (thinking: The power rule is for anything with an exponent and a power, so 5^x definitely works with it.)
Broadly (verdict notquite): In 5^x, the variable is in the exponent rather than the base. The power rule only works when the base is the variable.
  [wrong idea: Thinking any expression with an exponent uses the power rule]
Broadly (contrast): If you try using the power rule on 2^x at x = 1, it predicts a slope of 1. But the curve 2^x is strictly increasing and already steeper than that. What is the real slope of 2^x at x = 1?
  (1) It is about 1.39. [right]
  (2) It is exactly 0.
  (3) It is exactly 1.
Learner picked: (1) It is about 1.39. (thinking: Wait, my rule says 1 * 2^0 = 1, but they are pointing out it's actually steeper than 1 there. If 1 is wrong, then it must be about 1.39.)
Broadly (fix): The power rule only works when the base is the variable, like x^2. When the variable sits up in the exponent, the power rule gives the wrong slope. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 3: Power Rule Limits (another go at the same Fact) (Fact: The power rule only works when the variable is the base, not when the variable is in the exponent.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Why does the power rule fail on 4^x?
  (1) Because the exponent is positive instead of negative. [wrong idea: Thinking the power rule requires an algebraic fraction or negative sign]
  (2) Because the base 4 is too large for the rule to apply. [wrong idea: Thinking the power rule fails because the base is not an integer or is too large]
  (3) Because the variable sits in the exponent instead of the base. [right]
Learner picked: (3) Because the variable sits in the exponent instead of the base., gut: think-so (thinking: Okay, that 2^x example broke my logic—the slope really wasn't 1. So the power rule really must fail because the variable x is up in the exponent instead of being the base.)
Broadly (verdict it): That's it. The power rule only works when the variable is the base and the exponent is a fixed number.

Back from the detour through Power Rule Limits

## Step 4: Exponential Slope and Height (another go at the same Fact) (Fact: The slope of the curve b^x is b^x multiplied by a constant number.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed earlier that a power rule would not let the slope simply scale with height. Since the power rule does not work here, the slope actually does scale directly with the height. The slope of the curve b^x is b^x multiplied by a constant number. Taking a tiny step forward multiplies the current height by a fixed factor, making the rise exactly proportional to that height.
  - Compare a tiny step at height 10: On y = 2^x, when height is 10, a tiny step of 0.001 forward multiplies height by 2^0.001, which is about 1.000693, making the new height 10.00693.
  - Calculate the slope at height 10: The rise is 10.00693 minus 10, which is 0.00693, so dividing by the run of 0.001 gives a slope of about 6.93, which is 10 * 0.693.
  - Calculate the slope at height 20: When height is 20, that same step gives 20.01386, so the rise is 0.01386 and the slope is 13.86, which is exactly 20 * 0.693.
  - Spot the fixed multiplier: At height 10 the slope is 10 * 0.693, and at height 20 the slope is 20 * 0.693; the slope is always the height multiplied by that same constant number.
Broadly (check): On the curve y = 2^x, the slope at height 10 is about 6.93. What is the slope at height 30?
  (1) It grows to about 62.37. [wrong idea: Slope scales with the square of the height]
  (2) It triples to about 20.79. [right]
  (3) It stays at about 6.93. [wrong idea: Slope remains constant regardless of height]
Learner picked: (2) It triples to about 20.79., gut: sure (thinking: Since the power rule doesn't work, the slope really is just proportional to the height. If the height triples from 10 to 30, the slope should triple too: 3 * 6.93 is about 20.79.)
Broadly (verdict it): Tripling the height from 10 to 30 triples the slope from 6.93 to 20.79.

## Step 5: The Definition of e (Fact: When the base is e, the constant multiplier for the slope is exactly 1.)
Broadly (hunch): What is the slope of e^x right at x = 0, where its height is 1? Options: (1) It is 0 (2) It is 1 (3) It is e
Learner guessed: (2) It is 1
Broadly (teaching): You thought the slope of e^x at x = 0 is 1. That is exactly what happens with this base. When the base is e, the constant multiplier for the slope is exactly 1. The base e is chosen specifically so that the multiplier connecting an exponential curve's height to its slope equals 1.
  - Every base has its own multiplier: For 2^x, the slope is about 0.693 times its height. For 3^x, the slope is about 1.099 times its height.
  - The base e sits between them: Because 0.693 is less than 1 and 1.099 is greater than 1, there is a base between 2 and 3 where the multiplier is exactly 1.
Broadly (check): On the curve y = e^x, what is the slope at a point where the height is 5?
  (1) The slope is 1. [wrong idea: Confusing the multiplier 1 with a fixed constant slope of 1 everywhere]
  (2) The slope is 6. [wrong idea: Thinking the multiplier is added to the height rather than multiplied]
  (3) The slope is 5. [right]
Learner picked: (3) The slope is 5., gut: sure (thinking: Since the constant multiplier for base e is exactly 1, the slope is 1 times the height. So if the height is 5, the slope is 1 * 5 = 5.)
Broadly (verdict it): That's it. The slope equals the multiplier 1 times the height 5, which is 5.

## Step 6: Derivative of eˣ (Fact: Because the slope of e^x equals 1 times its height, the derivative of e^x is e^x.)
Broadly (hunch): How does the rate of change of e^x compare to the value of e^x at any point? Options: (1) It equals the value itself (2) It equals 1 divided by the value (3) It is always a constant 1
Learner guessed: (1) It equals the value itself
Broadly (teaching): You expected the rate of change of e^x to equal the value itself at every point. Because the slope of e^x equals 1 times its height, the derivative of e^x is e^x. The derivative measures slope at any point, and multiplying height by 1 leaves that value unchanged.
  - Slope is height times multiplier: Every exponential curve b^x has a slope equal to its height b^x times a fixed multiplier.
  - The base e has a multiplier of 1: The base e is chosen so that this multiplier is exactly 1, giving a slope of 1 * e^x.
Broadly (check): At x = 3, the height of the curve y = e^x is e^3. What is the derivative of e^x at that exact point?
  (1) e^3 [right]
  (2) 1 [wrong idea: Confusing derivative with slope at the base point x = 0]
  (3) 3 * e^2 [wrong idea: Multiplying the value by the exponent]
Learner picked: (1) e^3, gut: sure (thinking: The slope is just 1 times the height, and the height at that point is e^3. Since 3*e^2 would be using the power rule (which I learned earlier doesn't work for exponents), it has to be e^3.)
Broadly (verdict it): That is it. The slope at any point is 1 times the height, so the slope at height e^3 is e^3.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The power rule doesn't work here because x is in the exponent, not the base. For exponential curves, the slope is always proportional to the height by a constant multiplier. The base e is specially defined so that this multiplier is exactly 1, meaning the slope at any point is just 1 times its height, so the derivative of e^x is e^x.
Broadly: You connected how the slope scales with height to e having a multiplier of 1, showing exactly why the derivative matches the function itself. Every piece of your reasoning is in place.
  [landed]

## Close
Broadly: You saw that once you leave the power rule behind, an exponential curve's slope is simply tied to its height, and choosing the base e makes that multiplier exactly 1. From here, you can see what happens when the exponent gets its own inner function, using the chain rule on expressions like e^(2x).

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly re-taught Exponential Slope and Height using a concrete worked example with numbers after returning from the detour.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The detour effectively dismantled the learner's rigid misapplication of the power rule using a targeted contrast question. Broadly's follow-up worked example on proportionality allowed the learner to master the definition of e and clearly explain why eˣ is its own derivative."
}

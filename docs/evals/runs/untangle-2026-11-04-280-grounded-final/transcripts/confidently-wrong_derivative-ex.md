Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: Say the curve bˣ gets three times taller at a new point. What happens to its slope at that point? Options: (1) The slope stays the same as before. (2) The slope becomes three times steeper. (3) The slope becomes nine times steeper.
  Learner chose: The slope stays the same as before. (wrong) Thinking: The slope of bˣ is x·bˣ⁻¹ like any power rule, so changing the height doesn't just multiply the slope directly by three unless x changes.
- Q: Where on the curve bˣ can you directly measure its slope multiplier? Options: (1) By averaging the slopes across the entire curve. (2) By measuring the slope at x = 1. (3) By measuring the slope at x = 0.
  Learner chose: By measuring the slope at x = 1. (wrong) Thinking: If the slope is x·bˣ⁻¹, at x = 1 the slope is 1·b⁰ = 1, so x = 1 gives you a direct baseline to measure.
- Q: At any point x on the curve eˣ, how does the slope compare to the height? Options: (1) The slope equals the height. (2) The slope equals x times the height. (3) The slope equals the height plus 1.
  Learner chose: The slope equals x times the height. (wrong) Thinking: The derivative is x times e^(x-1), which is basically related to x times the function.

## Route
1. Powers Versus Exponentials (detour): The power rule applies only when the input variable is in the base, not when the input variable sits in the exponent. [page 8] | Because the variable sits in the exponent, the slope of an exponential curve scales directly with the height of the curve rather than with the input step. [page 11]
2. Exponential Growth Rate: For any positive base b, the slope of the curve bˣ at any point equals its height bˣ multiplied by a constant factor. [page 3] | The constant multiplier connecting the height of bˣ to its slope is the slope of the curve right at x = 0. [page 1]
3. The Natural Base e: The number e is the unique base between 2 and 3 whose curve has a slope of exactly 1 at x = 0. [page 1, exact]
4. Derivative of eˣ: Because the slope multiplier for base e is 1, the derivative of eˣ at every point equals its height eˣ. [page 1, exact]

## Sources
[1] utah.edu (https://www.math.utah.edu/course-videos/calculus1/the-derivative-of-ex/the-derivative-of-ex-postnotes.pdf)
[2] 6.7 Integrals, Exponential Functions, and Logarithms - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/6-7-integrals-exponential-functions-and-logarithms)
[3] Ch. 3 Key Concepts - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-key-concepts)
[4] freebooks.pk (https://freebooks.pk/university-books/mathematics/calculus-volume-1-openstax/)
[5] stackexchange.com (https://math.stackexchange.com/questions/359023/using-the-limit-definition-to-find-the-derivative-of-ex)
[6] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[7] 5.6 Integrals Involving Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/5-6-integrals-involving-exponential-and-logarithmic-functions)
[8] upenn.edu (https://www2.math.upenn.edu/~ghrist/PennCalcCompanion.pdf)
[9] exeter.edu (https://exeter.edu/app/uploads/2025/08/Math_41C_42C_43C.pdf)
[10] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[11] berkeley.edu (https://math.berkeley.edu/sites/default/files/bulk_6/Math1A.Berkeley.pdf)
[12] wisc.edu (https://people.math.wisc.edu/~thiffeault/lecturing/lecs-221_robbin.pdf)
- [1] ### Source 1: University of Utah Mathematics Department (*The Derivative of $e^x$*)
- [1] Recall the slopes of the tangent lines to the graphs of $y = 2^x$ and $y = 3^x$ at $x = 0$ are approximately $0.693$ and $1.099$, respectively
- [1] Earlier, $e$ is stated to be the unique number between $2$ and $3$ such that the slope of the tangent line to the graph of $y = e^x$ at $x = 0$ is exactly $1$
- [1] **Definition:** "The number $e = 2.71828\dots$ is the unique positive real number such that $1 = \lim_{h \to 0} \frac{e^h - 1}{h}$."
- [1] "The natural exponential function $f(x) = e^x$ is differentiable for all $x$, and $\frac{d}{dx}(e^x) = e^x$."
- [2][3] ### Source 2: OpenStax *Calculus Volume 1* (Strang & Herman, §3.9 & §6.7)
- [3] Under the assumption that the general exponential function $y = b^x$ ($b > 0$) is continuous everywhere and differentiable at $0$, it is differentiable everywhere
- [4] OpenStax notes $e^x$ satisfies $\frac{d}{dx}[e^x] = e^x$, serving as the defining property of the base $e$
- [2][4] By the Fundamental Theorem of Calculus, $\frac{d}{dx}[\ln(x)] = \frac{1}{x}$
- [2][5][6] The natural exponential function $y = e^x$ is defined as the inverse function of $\ln(x)$
- [5] Highlights that for any general exponential $a^x$, the derivative is obtained by writing $a^x = e^{x \ln a}$ and applying the chain rule
- [7] We cannot use the power rule for the exponent on $e$."*
- [8] The **Power Rule** is defined explicitly for a monomial or variable base raised to a constant power
- [9] or for $p(x) = x^n$, $p'(x) = n x^{n-1}$
- [8][10] It applies where the base is the variable $x$ and the exponent is a fixed number
- [11] Expresses the derivative of an exponential function directly as proportional to the function itself
- [11] In other words, show that if $f(x) = a^x$, then $f'(x) = k \cdot a^x$."*
- [12] Explicitly states for $y = a^x = \exp_a(x)$
- [12] *"...i.e. the exponential function and its derivative are proportional."*

## Step 1: Exponential Growth Rate (Fact: For any positive base b, the slope of the curve bˣ at any point equals its height bˣ multiplied by a constant factor.)
Broadly (hunch): When an exponential curve doubles in height, what happens to its steepness? Options: (1) It doubles (2) It stays the same (3) It increases by one
Learner guessed: (2) It stays the same
Broadly (teaching): You might wonder if the curve keeps the same steepness as it rises, like a straight line does. On an exponential curve, the steepness actually climbs right along with the height. For any positive base b, the slope of the curve bˣ at any point equals its height bˣ multiplied by a constant factor. Scaling the curve's height stretches its vertical rise everywhere by that exact same amount while leaving the horizontal step unchanged.
  - Look at the rate of rise: To find the slope between x and a nearby point x + h, compare the rise b^(x+h) - bˣ to the run h.
  - Factor out the current height: Because b^(x+h) equals bˣ · bʰ, the rise rewrites as bˣ · (bʰ - 1).
  - Separate the height from the step: The fraction becomes bˣ · [(bʰ - 1) / h], where the bracketed part depends only on the step h, not on x.
Broadly (check): Say the curve 2ˣ has a height of 4 and a slope of about 2.77 at x = 2. When the height grows to 16 at x = 4, what is the new slope?
  (1) The slope quadruples to about 11.08, because the slope scales in lockstep with the fourfold increase in height. [right]
  (2) The slope stays at about 2.77, because the steepness of a graph does not change with height. [wrong idea: Confusing exponential slopes with constant linear slopes]
  (3) The slope doubles to about 5.54, because x moved from 2 to 4. [wrong idea: Thinking slope grows linearly with the horizontal step rather than the height]
Learner picked: (3) The slope doubles to about 5.54, because x moved from 2 to 4., gut: sure (thinking: The power rule gives x times the base to the power of x-1, so the slope depends directly on x. When x goes from 2 to 4, x doubles, so the slope should double from 2.77 to about 5.54.)
Broadly (verdict notquite): The slope tracks the curve's vertical height, not the horizontal step x. Since the height grew by 4 times, the slope must grow by 4 times.
  [wrong idea: Thinking slope grows linearly with the horizontal step rather than the height]
Broadly (contrast): Say the curve 3ˣ has a slope of about 1.1 at x = 1 where the height is 3. When x moves to 3, the height becomes 27. What is the new slope?
  (1) The slope multiplies by 3 to about 3.3.
  (2) The slope stays at about 1.1.
  (3) The slope multiplies by 9 to about 9.9. [right]
Learner picked: (1) The slope multiplies by 3 to about 3.3. (thinking: Under the power rule x·3^(x-1), when x goes from 1 to 3, the leading factor x is 3 times bigger, so the slope should be multiplied by 3 to about 3.3.)
Broadly (fix): The slope follows the curve's height, not the horizontal step x. Because the height grew 9 times larger, the slope also grows 9 times larger. [wrong idea held]

Detour: stepping down from Exponential Growth Rate to Powers Versus Exponentials (missing: difference between power rule and exponential rate)

## Step 2: Powers Versus Exponentials (Fact: The power rule applies only when the input variable is in the base, not when the input variable sits in the exponent.)
Broadly (hunch): In the expression 2ˣ, where is the changing input variable x located? Options: (1) In the base at the bottom (2) In the power at the top
Learner guessed: (2) In the power at the top
Broadly (teaching): You noted that the input variable x sits in the power at the top. That place at the top makes all the difference for which rule works. The power rule applies only when the input variable is in the base, not when the input variable sits in the exponent. The power rule was worked out for fixed powers of a changing base, so bringing down the exponent does not work when the exponent itself is what changes.
  - Spot where the variable lives: In an expression like x³, the base changes while the exponent stays 3. In an expression like 3ˣ, the base stays 3 while the exponent changes.
  - Match the rule to the shape: The shortcut that pulls down the exponent applies only to shapes like x³, where the changing variable sits in the base.
  - Leave the power rule behind for changing exponents: When the variable sits up in the exponent, as in 2ˣ or 3ˣ, you cannot bring down x or write x · 2ˣ⁻¹.
Broadly (check): Which of these expressions can you differentiate using the power rule?
  (1) The curve 5ˣ, because it has an exponent. [wrong idea: Thinking the power rule applies whenever an exponent is present]
  (2) The curve x⁵, because the changing variable is in the base. [right]
  (3) The curve eˣ, because the base is a fixed constant. [wrong idea: Thinking the power rule applies to any expression with base e]
Learner picked: (3) The curve eˣ, because the base is a fixed constant., gut: sure (thinking: The power rule is for powers, and eˣ has an exponent, so the derivative is just x·eˣ⁻¹.)
Broadly (verdict notquite): Having a fixed constant base means the variable x sits in the exponent. The power rule cannot be used when the variable is in the exponent.
  [wrong idea: Thinking the power rule applies to any expression with base e]
Broadly (contrast): At x = 0, the curve eˣ has a slope of 1. What does the power rule predict the slope of eˣ would be at x = 0?
  (1) A slope of 0 [right]
  (2) A slope of 1
  (3) A slope of e
Learner picked: (1) A slope of 0 (thinking: If you apply x·e^(x-1) at x = 0, that's 0·e^(-1), which gives 0.)
Broadly (fix): Pulling down the power gives 0 · e⁻¹, which predicts a flat slope of 0 instead of the real slope of 1. The power rule breaks here because x is in the exponent, not the base. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 3: Powers Versus Exponentials (another go at the same Fact) (Fact: The power rule applies only when the input variable is in the base, not when the input variable sits in the exponent.)
Broadly (re-teach)
Broadly (fresh check, same teaching): For which expression does bringing down the power give the right slope formula?
  (1) The curve x⁵, because the variable is the base. [right]
  (2) The curve 5ˣ, because it has an exponent. [wrong idea: Thinking the power rule applies whenever an expression has an exponent]
  (3) Both curves, because both involve the number 5 and the letter x. [wrong idea: Believing both shapes follow the power rule because both involve powers]
Learner picked: (1) The curve x⁵, because the variable is the base., gut: think-so (thinking: The power rule gave 0 at x=0 for eˣ, which broke because the actual slope is 1. So bringing down the power only works when the variable is the base, like in x⁵.)
Broadly (verdict it): It. The changing variable sits in the base under a fixed power, which is the only shape the power rule fits.

## Step 4: Powers Versus Exponentials (Fact: Because the variable sits in the exponent, the slope of an exponential curve scales directly with the height of the curve rather than with the input step.)
Broadly (hunch): When a curve grows exponentially, what directly controls how rapidly its slope increases? Options: (1) The current height of the curve (2) The size of the input variable alone
Learner guessed: (1) The current height of the curve
Broadly (teaching): You noticed that the current height of the curve directly controls how rapidly its slope increases. Because the variable sits in the exponent, the slope of an exponential curve scales directly with the height of the curve rather than with the input step. Each step forward multiplies the height by a constant base, which scales every vertical change and the slope by that same multiplier.
  - Powers grow by stepping the input: In a power like x³, moving x forward directly changes the base, so the slope formula depends on the input step x.
  - Exponentials grow by multiplying height: In an exponential like 2ˣ, moving x forward by 1 multiplies the existing height by 2, doubling both the height and the rise over that step.
Broadly (check): At a certain point on an exponential curve, the height is 5 and the slope is 3.5. If the curve grows to a height of 15 further along, what is the new slope?
  (1) The slope increases by 10 to become 13.5. [wrong idea: Thinking slope grows linearly with the horizontal step rather than the height]
  (2) The slope triples to become 10.5. [right]
  (3) The slope stays at 3.5. [wrong idea: Confusing exponential slopes with constant linear slopes]
Learner picked: (2) The slope triples to become 10.5., gut: think-so (thinking: Since the power rule broke on eˣ, an exponential's slope actually scales with its height. If the height triples from 5 to 15, the slope should triple from 3.5 to 10.5.)
Broadly (verdict it): That's it. Since the height tripled from 5 to 15, the slope scales by that same factor of 3.

Back from the detour through Powers Versus Exponentials

## Step 5: Exponential Growth Rate (another go at the same Fact) (Fact: For any positive base b, the slope of the curve bˣ at any point equals its height bˣ multiplied by a constant factor.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): When an exponential curve doubles in height, its steepness doubles right along with it. For any positive base b, the slope of the curve bˣ at any point equals its height bˣ multiplied by a constant factor. Because the curve scales with height rather than input step, dividing the slope by the height gives the exact same fixed number at every point.
  - Calculate the ratio at height 4: On the curve 2ˣ at x = 2, the height is 4 and the slope is about 2.77. Dividing the slope 2.77 by the height 4 gives approximately 0.693.
  - Calculate the ratio at height 8: One step right at x = 3, the height reaches 8 and the slope reaches about 5.55. Dividing the slope 5.55 by the height 8 gives that same 0.693.
  - Calculate the ratio at height 16: At x = 4, the height reaches 16 and the slope reaches about 11.09. Dividing 11.09 by 16 gives 0.693 again.
  - Read off the rule: At every point on 2ˣ, taking the height and multiplying by the fixed factor 0.693 gives the exact slope.
Broadly (check): On the curve 4ˣ, the slope at height 1 is about 1.39. What is the slope when the curve reaches a height of 5?
  (1) The slope is about 6.95, because multiplying the height 5 by the factor 1.39 gives the slope. [right]
  (2) The slope is about 2.32, because the input step grew by a smaller amount than the height. [wrong idea: Thinking slope grows linearly with the horizontal step rather than the height]
Learner picked: (1) The slope is about 6.95, because multiplying the height 5 by the factor 1.39 gives the slope., gut: think-so (thinking: Since it scales by height with a constant factor, multiplying the new height 5 by 1.39 gives around 6.95.)
Broadly (verdict it): That's it. Since the constant factor is 1.39, multiplying the new height 5 by 1.39 gives a slope of 6.95.

## Step 6: Exponential Growth Rate (Fact: The constant multiplier connecting the height of bˣ to its slope is the slope of the curve right at x = 0.)
Broadly (hunch): At which x-value does an exponential curve bˣ cross height 1? Options: (1) x = 0 (2) x = 1 (3) x = b
Learner guessed: (1) x = 0
Broadly (teaching): At x = 0, every curve bˣ passes through height 1 because any positive base to the zero power equals 1. The constant multiplier connecting the height of bˣ to its slope is the slope of the curve right at x = 0. At x = 0 the height is 1, so the slope there equals the multiplier times 1, which is simply the multiplier itself.
  - Check the relationship at x = 0: Every curve bˣ has a slope equal to (multiplier) · (height). Right at x = 0, the height b⁰ is always 1.
  - Read off the multiplier directly: Plugging in height 1 makes the formula read: slope = (multiplier) · 1. That means whatever slope the curve has at x = 0 is the exact multiplier for the whole curve.
Broadly (check): Suppose the curve 3ˣ has a slope of about 1.10 right as it crosses the y-axis at x = 0. What is the slope of 3ˣ when its height reaches 10?
  (1) The slope is about 11.10, found by adding the starting slope 1.10 to the height 10. [wrong idea: Adding the slope at x = 0 to the height instead of multiplying]
  (2) The slope cannot be determined without first knowing the slope at x = 1. [wrong idea: Thinking the multiplier is measured at unit input x = 1]
  (3) The slope is about 11.0, because the slope at x = 0 is the multiplier that scales with height. [right]
Learner picked: (3) The slope is about 11.0, because the slope at x = 0 is the multiplier that scales with height., gut: sure (thinking: Since the multiplier is just the slope at x = 0, which is 1.10, and slope equals multiplier times height, at height 10 the slope is 1.10 times 10, so 11.0.)
Broadly (verdict it): That's it. Since the slope at x = 0 is 1.10, the constant multiplier is 1.10, so multiplying height 10 by 1.10 gives 11.0.

## Step 7: The Natural Base e (Fact: The number e is the unique base between 2 and 3 whose curve has a slope of exactly 1 at x = 0.)
Broadly (hunch): The curve 2ˣ has a slope near 0.69 at x = 0, and 3ˣ has a slope near 1.10. What base would have a slope of exactly 1 there? Options: (1) A number between 2 and 3 (2) A number less than 2 (3) A number greater than 3
Learner guessed: (1) A number between 2 and 3
Broadly (teaching): A number between 2 and 3 lands right on it. That special number is called e. The number e is the unique base between 2 and 3 whose curve has a slope of exactly 1 at x = 0. As the base climbs from 2 to 3, the slope at x = 0 grows steadily from about 0.69 to about 1.10, crossing 1 at exactly one base.
  - Watch the slope at the crossing: Every curve bˣ crosses height 1 at x = 0, but a larger base bends upward faster through that point.
  - Pin down the target: Base 2 crosses too gently with a slope of 0.69, while base 3 crosses too steeply with a slope of 1.10. Exactly one base in between balances the slope at 1, and we define that number to be e.
Broadly (interactive): {"kind":"plot","title":"Tuning the slope at x = 0","caption":"Adjust the base b to see the tangent line slope at x = 0 match 1.","description":"A plot showing an exponential curve b^x and its tangent line at x = 0. A slider adjusts base b from 2 to 3.","x":{"label":"x","min":-2,"max":2},"y":{"label":"y","min":0,"max":4},"params":[{"name":"b","label":"base b","min":2,"max":3,"step":0.01,"value":2.72,"unit":null,"contrast":null}],"curves":[{"expr":"b^x","label":"curve b^x","tone":"living","dashed":null},{"expr":"1 + ln(b)*x","label":"tangent line at x = 0","tone":"ember","dashed":true}],"markers":[{"x":0,"y":1,"label":"crossing point (0, 1)","tone":"ink"}],"readouts":[{"label":"slope at x = 0","expr":"ln(b)","unit":null,"digits":2}]}
Broadly (check): Suppose you want an exponential curve whose slope at x = 0 is greater than 1. Which base could you choose?
  (1) A base like 2.5, because it sits below e. [wrong idea: Thinking bases smaller than e have steeper slopes at the origin]
  (2) Any base you like, because every exponential curve has a slope greater than 1 at x = 0. [wrong idea: Thinking the slope at x = 0 is 1 for every exponential base]
  (3) A base like 3.2, because it sits above e. [right]
Learner picked: (3) A base like 3.2, because it sits above e., gut: sure (thinking: Since base e gives a slope of 1 at x = 0, and base 3 had a slope around 1.10, picking a base above e like 3.2 should give a slope greater than 1.)
Broadly (verdict it): That's it. Since the slope at x = 0 is 1 when the base is e, any base larger than e produces a slope steeper than 1.

## Step 8: Derivative of eˣ (Fact: Because the slope multiplier for base e is 1, the derivative of eˣ at every point equals its height eˣ.)
Broadly (hunch): If a curve's slope always equals its current height times 1, what is the slope when the height is eˣ? Options: (1) eˣ (2) 1 (3) x · eˣ⁻¹
Learner guessed: (1) eˣ
Broadly (teaching): When a curve's slope equals its height times 1, a height of eˣ gives a slope of eˣ. Because the slope multiplier for base e is 1, the derivative of eˣ at every point equals its height eˣ. Multiplying the height by 1 leaves the value unchanged.
  - Every exponential curve scales by a multiplier: The slope of bˣ at any point is always its height bˣ times its slope multiplier at x = 0.
  - Base e has multiplier 1: For eˣ, that slope multiplier is 1, so the slope at any point is 1 · eˣ.
Broadly (check): At the point x = 2 on the curve y = eˣ, the height is e². What is the slope of the tangent line there?
  (1) The slope is 1, because base e always has a slope of 1. [wrong idea: Thinking the slope multiplier is only applied at the starting point]
  (2) The slope is 2 · e, because the exponent becomes a multiplier. [wrong idea: Confusing the exponent with a multiplier like in the power rule]
  (3) The slope is e², because the slope multiplier for base e is 1. [right]
Learner picked: (3) The slope is e², because the slope multiplier for base e is 1., gut: sure (thinking: Since base e has a multiplier of 1, the slope is just 1 times the height, which is e².)
Broadly (verdict it): That's it. Since the multiplier is 1, the slope matches the height e².

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the power rule doesn't work because the variable is up in the exponent. Instead, the slope is always proportional to the height, scaled by whatever the slope is at x = 0. Since e is specifically chosen so that its slope at x = 0 is 1, the multiplier is 1, meaning the slope at any point just equals its height eˣ.
Broadly: You tied every piece together, showing how the variable in the exponent makes the slope scale with height, and how choosing e sets that scaling factor to 1. That completely explains why the slope at every point is simply eˣ.
  [landed]

## Close
Broadly: You saw that once you stop treating an exponential like a power rule, its slope simply scales with its height, and base e makes that multiplier exactly 1. With eˣ matching its own slope everywhere, the next step explores what happens when you adjust the rate inside the exponent, like in e²ˣ.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 8,
      "note": "The hunch asks what the slope is if it equals 'current height times 1' when the height is eˣ, which directly calculates its own answer 'eˣ'."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 5,
      "note": "Broadly re-taught exponential growth rates using a worked numerical example comparing heights and slopes on 2ˣ.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly successfully dismantled the learner's persistent power-rule misconception through a well-timed detour and concrete numerical cases. The learner ended up fully understanding the mechanism and clearly explained the goal in their own words."
}

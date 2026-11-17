Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a specific point? Options: (1) The slope of the curve right at that point. (2) The height of the curve above the horizontal axis. (3) The total area trapped beneath the curve up to that point.
  Learner chose: The slope of the curve right at that point. (right) Thinking: That's just what a derivative is—the slope at that point.
- Q: A curve climbs twice as steeply at point B as it does at point A. What is true about its derivative? Options: (1) The derivative is four times as large at point B. (2) The derivative has the same value at both points. (3) The derivative is twice as large at point B.
  Learner chose: The derivative is twice as large at point B. (right) Thinking: Since the derivative is just the steepness or slope, if it's twice as steep, the derivative is twice as large.
- Q: Say an exponential curve doubles in height. What happens to its slope? Options: (1) The slope stays the same. (2) The slope increases by 2. (3) The slope doubles.
  Learner chose: I don't know Thinking: I don't think any of these fit. By the power rule, the derivative of eˣ is x·eˣ⁻¹, so the slope depends on x, not just on whether the height doubled.
- Q: What is the slope multiplier for the curve eˣ? Options: (1) It is e. (2) It is 1. (3) It is 0.
  Learner chose: I don't know Thinking: None of these make sense to me. The slope of eˣ should be x·eˣ⁻¹ using the power rule, so it's not just a constant multiplier like 1 or e.

## Route
1. Derivative as Slope: The derivative at a point on a curve gives the slope of the line touching that point. | A curve that climbs more steeply at a point has a larger derivative there.
2. Exponent rule for sums: When an exponent is a sum, b^(m+n) equals (b^m)(b^n). [page 2, exact]
3. Slope of exponential curves: Because b^(x+h) factors out b^x, the slope of an exponential curve b^x is always a fixed multiplier times its height. [page 2]
4. The natural base e: The base e is chosen specifically so that the slope of y = e^x equals its height, making dy/dx = y. [page 1, exact]

## Sources
[1] The Exponential Function | Highlights of Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/res-18-005-highlights-of-calculus-spring-2010/resources/the-exponential-function/)
[2] mit.edu (https://ocw.mit.edu/courses/res-18-001-calculus-fall-2023/mitres_18_001_f17_ch06.pdf)
[3] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[4] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[5] Derivatives of Exponential and Logarithmic Functions &middot; Calculus (https://philschatz.com/calculus-book/contents/m53586.html)
[6] 6.7 Integrals, Exponential Functions, and Logarithms - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/6-7-integrals-exponential-functions-and-logarithms)
- [1][2] **Title / Course:** *RES.18-001 Calculus (Fall 2017)*, Chapter 6: "Exponentials and Logarithms" / *Highlights of Calculus*
- [1] **Author / Instructor:** Professor Gilbert Strang
- [1][2] Defines the core behavior via differential equations: $y = e^x$ has the unique geometric property where its slope equals its height ($\frac{dy}{dx} = y$)
- [2] Explains the algebraic move using index laws: the key rule is $b^{m+n} = (b^m)(b^n)$
- [2] which isolates the original factor $b^x$ from the rate-of-change term
- [3] **Title / Section:** Chapter 3: "Derivatives", Section 3.9: *Derivatives of Exponential and Logarithmic Functions* (Authors: Gilbert Strang, Edwin “Jed” Herman)
- [4][5] Assumes the function $B(x) = b^x$ ($b > 0$) is defined and continuous for all real numbers
- [6] Section 6.7 (*Integrals, Exponential Functions, and Logarithms*) also details the rigorous inverse definition: defining the natural logarithm first via the integral $\ln x = \int_1^x \frac{1}{t}\,dt$ (hence $\frac{d}{dx}\ln x = \frac{1}{x}$), defining $e^x$ as its inverse function, and using implicit differentiation or the inverse function rule to conclude $\frac{d}{dx} e^x = e^x$

## Step 1: Exponent rule for sums (Fact: When an exponent is a sum, b^(m+n) equals (b^m)(b^n).)
Broadly (hunch): When you add two numbers in an exponent, how can you rewrite that expression as separate powers? Options: (1) Multiply the separate powers together (2) Add the separate powers together (3) Divide the first power by the second
Learner guessed: (1) Multiply the separate powers together
Broadly (teaching): You thought to multiply the separate powers together. That is spot on: adding in the exponent becomes multiplying the terms with the same base. When an exponent is a sum, b^(m+n) equals (b^m)(b^n). Each term in the exponent counts how many times the base multiplies itself, so adding the counts groups the total factors into a product.
  - Count the factors: An expression like b^k means multiplying k copies of b together.
  - Combine the groups: If you multiply m copies of b and then n more copies of b, you have (b^m)(b^n).
  - Tally the total: Counting all the copies together gives m + n factors of b, which is written b^(m+n).
Broadly (check): Say you need to evaluate 2^(x+3) when 2^x equals 5. What is the value of 2^(x+3)?
  (1) 40, because 2^(x+3) splits into (2^x)(2^3). [right]
  (2) 30, because you multiply 5 by (2 · 3). [wrong idea: Multiplying the base by the added exponent instead of raising the base to it]
  (3) 8, because you add 3 to the value of 2^x. [wrong idea: Adding the evaluated power and the constant instead of multiplying the separate powers]
Learner picked: (1) 40, because 2^(x+3) splits into (2^x)(2^3)., gut: sure (thinking: This is straightforward exponent algebra: 2^(x+3) is 2^x times 2^3, which is 5 times 8 = 40.)
Broadly (verdict it): That's it. Since 2^(x+3) equals (2^x)(2^3), you multiply 5 by 8 to get 40.

## Step 2: Slope of exponential curves (Fact: Because b^(x+h) factors out b^x, the slope of an exponential curve b^x is always a fixed multiplier times its height.)
Broadly (hunch): If an exponential curve climbs to twice its original height, what happens to its steepness? Options: (1) Its steepness doubles (2) Its steepness stays the same (3) Its steepness increases by one
Learner guessed: I don't know
Broadly (teaching): If an exponential curve climbs to twice its height, its steepness also exactly doubles. Because b^(x+h) factors out b^x, the slope of an exponential curve b^x is always a fixed multiplier times its height. Factoring out the current height leaves a slope formula whose value depends only on the step size, not on x.
  - Look at the slope fraction for 2^x: To find the slope of 2^x over a tiny step h, you divide the rise by the run: [2^(x+h) - 2^x] / h.
  - Split the sum in the exponent: Using exponent rules, 2^(x+h) splits into (2^x)(2^h), making the top of the fraction (2^x)(2^h) - 2^x.
  - Factor out the current height: Pulling out 2^x leaves 2^x * [(2^h - 1) / h], where the bracketed part does not depend on x at all.
  - Generalize to any base b: For any base b, the slope at position x is always b^x multiplied by the fixed number (b^h - 1) / h.
Broadly (check): At position x = 1, the curve 3^x has a height of 3 and a slope of about 3.3. What is the slope of 3^x at position x = 2, where its height is 9?
  (1) About 6.6, because the exponent doubled. [wrong idea: Treating the exponent with the power rule makes slope grow by bringing down the power rather than scaling with height.]
  (2) About 9.3, because the height increased by 6. [wrong idea: Thinking slope increases by adding a constant rather than multiplying by the fixed factor.]
  (3) About 9.9, because tripling the height triples the slope. [right]
Learner picked: (1) About 6.6, because the exponent doubled., gut: sure (thinking: By the power rule, the derivative of 3ˣ should be x·3ˣ⁻¹. At x=1, that gives 1·3⁰ = 1 (or proportional to x), and at x=2, you bring down the 2 in front, so the derivative doubles because the exponent doubled.)
Broadly (verdict notquite): The power rule applies when the variable is in the base, not in the exponent. Here, the slope scales with the total height rather than the exponent.
  [wrong idea: Treating the exponent with the power rule makes slope grow by bringing down the power rather than scaling with height.]
Broadly (contrast): At position x = 0, the curve 2^x has a height of 1 and a slope of about 0.69. At position x = 1, its height is 2. What is its slope at x = 1?
  (1) 0
  (2) About 0.69
  (3) About 1.38 [right]
Learner picked: (1) 0 (thinking: Wait, the tutor says the power rule doesn't apply, but if it did, at x=0 the slope x·2ˣ⁻¹ would be 0·2⁻¹ = 0, yet the prompt says the slope at x=0 is 0.69! If the slope at x=0 is 0.69, my power rule formula gives 0, so that clearly breaks my formula. But looking at x=1, if I brought down 0... wait, let's see. If power rule gave 0 at x=0, why would it be 0.69? Actually, maybe option 1 (0) fits my power rule at x=0, but the question asks for x=1. At x=1, 1·2⁰ = 1. But 1 isn't an option. The tutor says height doubled so slope doubles: 0.69 * 2 = 1.38.)
Broadly (fix): The power rule only works when x is in the base, not in the exponent. When an exponential curve doubles in height, its slope doubles too. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 3: Slope of exponential curves (another go at the same Fact) (Fact: Because b^(x+h) factors out b^x, the slope of an exponential curve b^x is always a fixed multiplier times its height.)
Broadly (re-teach, angle: contrasting-case) [another contrast: the wrong idea is deep]
Broadly (teaching): You noticed the exponent doubled from 1 to 2, bringing down the power as in x·b^(x-1). Because b^(x+h) factors out b^x, the slope of an exponential curve b^x is always a fixed multiplier times its height. When x sits in the exponent instead of the base, shifting by a step h multiplies the value by b^h rather than adding powers of x.
  - Compare variable base versus variable exponent: In a power curve like x³, the base changes while the power stays fixed, so the power rule brings that constant 3 down in front.
  - Notice what happens when the exponent changes: In an exponential curve like 3ˣ, the base 3 stays fixed while the exponent changes, so taking a step forward multiplies the whole value by 3 rather than multiplying by the step number.
  - Factor the original height: Because 3^(x+h) splits into 3ˣ · 3^h, the rise [3^(x+h) - 3ˣ] equals 3ˣ · (3^h - 1), leaving the current height 3ˣ factored outside the slope calculation.
  - Scale slope with height: Every unit of height produces the exact same steepness, so tripling the height always triples the slope.
Broadly (check): At position x = 2, a certain exponential curve has a height of 4 and a slope of 2.8. At position x = 4, its height is 16. What is its slope at x = 4?
  (1) It is 5.6, because the position x doubled from 2 to 4. [wrong idea: Treating the exponent with the power rule makes slope grow by bringing down the power rather than scaling with height.]
  (2) It is 11.2, because the height quadrupled from 4 to 16. [right]
Learner picked: (2) It is 11.2, because the height quadrupled from 4 to 16., gut: think-so (thinking: The power rule clearly broke when the slope wasn't 0 at x=0 earlier, and the explanation shows how the height factors out. Since the height quadrupled from 4 to 16, the slope should quadruple too: 2.8 times 4 is 11.2.)
Broadly (verdict it): That is it. Because the slope is a fixed multiplier times the height, quadrupling the height quadruples the slope from 2.8 to 11.2.

## Step 4: The natural base e (Fact: The base e is chosen specifically so that the slope of y = e^x equals its height, making dy/dx = y.)
Broadly (hunch): What is the slope multiplier for an exponential curve when the base is e? Options: (1) Exactly 1 (2) The value e (3) A number that changes with x
Learner guessed: (1) Exactly 1
Broadly (teaching): A slope multiplier of exactly 1 means the curve's slope matches its height at every step. The base e is chosen specifically so that the slope of y = e^x equals its height, making dy/dx = y. For any exponential curve b^x, the slope is a constant multiplier times the height, and e is defined as the specific base where that multiplier is 1.
  - Compare bases below and above: For y = 2^x, the slope at each point is about 0.693 times its height, which is shallower than its height; for y = 3^x, the slope is about 1.099 times its height, which is steeper than its height.
  - Find the balance point: Because the multiplier climbs continuously as the base increases from 2 to 3, there is one unique base between them where the multiplier is exactly 1.
  - The defining property of e: We label that special number e (about 2.718); because its multiplier is 1, the slope of y = e^x is 1 times its height, meaning dy/dx = y = e^x.
Broadly (check): At position x = 0, the curve y = e^x has a height of 1. What is the slope of the curve at position x = 0?
  (1) The slope is 1, because the slope equals its height. [right]
  (2) The slope is about 2.718, because the base of the curve is e. [wrong idea: Thinking the slope is always e regardless of the point]
  (3) The slope is 0, because the exponent is 0. [wrong idea: Thinking the power rule applies so the derivative at x=0 must be 0]
Learner picked: (1) The slope is 1, because the slope equals its height., gut: sure (thinking: Since e is specifically chosen so that the slope equals the height, and the height at x=0 is 1, the slope must be 1.)
Broadly (verdict it): That's it. For y = e^x, the slope at any point is simply the height at that point, so a height of 1 gives a slope of 1.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the slope is always proportional to the height because you can factor out the original height using exponent rules. The number e is the special base chosen so that this multiplier is exactly 1, meaning the slope is always equal to its height. So the derivative of eˣ is just eˣ.
Broadly: You tied every step together, showing how factoring out the height makes the slope proportional and how picking e sets that multiplier to 1. That nails why the slope—and derivative—matches the height at every point.
  [landed]

## Close
Broadly: You saw that an exponential curve's steepness depends directly on its height rather than the power rule, which makes e the exact base whose slope matches its height everywhere. Next, you can see how this matching rate makes e^x show up whenever a quantity grows in direct proportion to how much of it already exists.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 3,
      "note": "Broadly re-taught why an exponential curve's slope scales with its height by contrasting variable-base power curves (x³) with variable-exponent curves (3ˣ).",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly handled the learner's stubborn power-rule misconception well by using an effective contrast between variable bases and variable exponents. The learner successfully abandoned the wrong idea and produced an accurate, comprehensive final explanation of why the derivative of eˣ is eˣ."
}

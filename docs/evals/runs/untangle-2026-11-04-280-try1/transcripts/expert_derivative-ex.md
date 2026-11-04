Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a specific point? Options: (1) The height of the curve above the horizontal axis. (2) The total area trapped beneath the curve up to that point. (3) The steepness or slope of the curve at that exact point.
  Learner chose: The steepness or slope of the curve at that exact point. (right) Thinking: The derivative measures the instantaneous rate of change, which is the slope of the tangent line at that point.
- Q: If you double the height of an exponential curve b^x by moving along it, what happens to its slope? Options: (1) The slope stays the same. (2) The slope quadruples. (3) The slope doubles.
  Learner chose: The slope doubles. (right) Thinking: The derivative of any exponential curve b^x is proportional to its height, so if height doubles, the slope must double too.
- Q: Suppose the curve b^x has a slope of 0.7 at x = 0. What is its slope at a point where the height is 10? Options: (1) 10.7 (2) 10.0 (3) 7.0
  Learner chose: 7.0 (right) Thinking: Since the slope of an exponential curve is directly proportional to its height, and at height 1 (x = 0) the slope is 0.7, at height 10 the slope must be 10 * 0.7 = 7.0.
- Q: At x = 0, 2^x has a slope near 0.69, while 3^x has a slope near 1.10. What does this mean for a base between 2 and 3? Options: (1) Its slope at x = 0 must fall somewhere between 0.69 and 1.10. (2) Its slope at x = 0 cannot be determined without calculus. (3) Its slope at x = 0 must also be near 0.69.
  Learner chose: Its slope at x = 0 must fall somewhere between 0.69 and 1.10. (right) Thinking: As the base increases from 2 to 3, the initial slope at x = 0 increases continuously from around 0.69 to 1.10, so a base in between must have a slope between those two values.
- Q: Why is the base e chosen instead of another number like 2 or 10? Options: (1) It forces the curve to pass through the point (0, 0). (2) It makes the slope of the curve at x = 0 equal to exactly 1. (3) It makes calculations with place value match the decimal system.
  Learner chose: It makes the slope of the curve at x = 0 equal to exactly 1. (right) Thinking: Since the slope at x = 0 increases continuously with the base, e (around 2.718) is the specific base where that initial slope equals exactly 1, meaning its slope always equals its height.
- Q: What is the slope of the curve y = e^x at the point where x = 4? Options: (1) 4 * e^3 (2) e^4 (3) 1
  Learner chose: e^4 (right) Thinking: Since the base e has a slope of 1 at x = 0, its slope at any point equals its height, which is e^4 at x = 4.

## Route
1. Derivative as Slope: The derivative of a function at a point is the slope of the tangent line to the graph at that point. | For an exponential curve b^x, the slope at any point is directly proportional to the height of the curve at that point.
2. The Slope Multiplier: The slope of b^x at any input x equals b^x times the slope of the curve at x = 0. | Changing the base b changes the slope of b^x at x = 0 continuously: for base 2 it is less than 1, and for base 3 it is greater than 1.
3. The Definition of e: The number e is chosen specifically so that the slope of e^x at x = 0 is exactly 1. | Because the slope of e^x at x = 0 is 1, the slope of e^x at any point equals its height e^x times 1, which is e^x.
4. Derivative of eˣ: Writing out the limit definition of the derivative for bˣ lets you factor out bˣ from the numerator. [page 2, exact] | For the base e, the remaining limit (eʰ - 1) / h as h approaches 0 is 1, so the derivative of eˣ is eˣ. [page 1, exact]

## Sources
[1] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[2] 6.3: Derivatives of Exponential Functions - K12 LibreTexts (https://k12.libretexts.org/Bookshelves/Mathematics/Calculus/06%3A_Differentiation_-_Multi-Step_Differentiation/6.03%3A_Derivatives_of_Exponential_Functions)
[3] 4.5: The Derivative and Integral of the Exponential Function - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Supplemental_Modules_(Calculus)/Integral_Calculus/4%3A_Transcendental_Functions/4.5%3A_The_Derivative_and_Integral_of_the_Exponential_Function)
[4] 10.2: Derivatives of Exponential Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Differential_Calculus_for_the_Life_Sciences_(Edelstein-Keshet)/10%3A_Exponential_Functions/10.02%3A_Derivatives_of_Exponential_Functions)
[5] harvard.edu (https://people.math.harvard.edu/~knill/teaching/math1a2020/handouts/lecture08.pdf)
[6] Math 1a, Spring 2012, Functions and Calculus, Harvard College/GSAS: 8434 (https://people.math.harvard.edu/~knill/teaching/math1a_2012/quizzes/derivatives.html)
- [1] **Title:** *Chapter 2: The Exponential Function*
- [1] And it is its own derivative."
- [1] At any point $x$, the tangent line to the curve $y = \exp(x)$ hits $0$ at $x-1$."
- [1] The derivatives of the two..."
- [2][3] **Title:** *6.3: Derivatives of Exponential Functions* & *4.5: The Derivative and Integral of the Exponential Function*
- [2] Defines exponential function form: "$f(x) = b^x$, where $b$ is called the base and is a positive, real number."
- [2] $$\frac{d}{dx}[b^x] = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h}$$
- [2][4] Factoring out $b^x$: Separates into $b^x \lim_{h \to 0} \frac{b^h - 1}{h}$, showing the derivative is proportional to the function itself
- [3] "The exponential function, $y = e^x$, is defined as the inverse of $\ln x$."
- [3] "Therefore $\ln(e^x) = x$ and $e^{\ln x} = x$."
- [5][6] **Title:** *Math 1A: Introduction to Calculus (Oliver Knill)*
- [5] $$f'(x) = \frac{d}{dx}f(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$
- [6] $\dots\ \exp(2x)$" and evaluates $\frac{d}{dx} \log(\exp(x)) = 1$.

## Step 1: Derivative of eˣ (Fact: Writing out the limit definition of the derivative for bˣ lets you factor out bˣ from the numerator.)
Broadly (hunch): When you substitute bˣ into the slope formula [f(x+h) - f(x)] / h, what term can be factored out of the top? Options: (1) bˣ (2) h (3) bʰ
Learner guessed: (1) bˣ
Broadly (teaching): You thought bˣ could be factored out of the top, which gets right to how exponents break apart. Writing out the limit definition of the derivative for bˣ lets you factor out bˣ from the numerator. The term bˣ⁺ʰ splits by exponent rules into bˣ · bʰ, leaving bˣ in both parts of the difference.
  - Set up the limit fraction: The slope formula for f(x) = bˣ starts as [bˣ⁺ʰ - bˣ] / h.
  - Split the first term: By the product rule for exponents, bˣ⁺ʰ equals bˣ · bʰ.
  - Pull out the common factor: The top becomes bˣ · bʰ - bˣ, which factors cleanly into bˣ · (bʰ - 1).
Broadly (check): In the factored limit formula bˣ · [(bʰ - 1) / h], what does factoring bˣ outside the fraction show about the slope?
  (1) The part depending on the gap h is completely separated from the curve's height bˣ. [right]
  (2) The entire expression simplifies to 1 regardless of which base b is used. [wrong idea: Factoring forces the entire slope to become 1]
  (3) The value of x changes continuously as h approaches 0. [wrong idea: The variable x changes as the gap h closes]
Learner picked: (1) The part depending on the gap h is completely separated from the curve's height bˣ., gut: sure (thinking: Factoring out b^x leaves the limit part (b^h - 1)/h solely in terms of h, completely separating the height at x from the limit that defines the slope at x = 0.)
Broadly (verdict it): That's it. Pulling bˣ out isolates the gap limit [(bʰ - 1) / h], leaving the original height as a standalone multiplier.

## Step 2: Derivative of eˣ (Fact: For the base e, the remaining limit (eʰ - 1) / h as h approaches 0 is 1, so the derivative of eˣ is eˣ.)
Broadly (hunch): If the derivative of bˣ is bˣ multiplied by a limit factor, what is the derivative of eˣ if that factor equals 1 for base e? Options: (1) eˣ (2) 1 (3) x · eˣ⁻¹
Learner guessed: (1) eˣ
Broadly (teaching): eˣ is right: multiplying by 1 leaves eˣ unchanged. For the base e, the remaining limit (eʰ - 1) / h as h approaches 0 is 1, so the derivative of eˣ is eˣ. The base e is specifically defined so that its slope multiplier at x = 0 equals exactly 1.
  - The factored slope formula: Taking the derivative of bˣ leaves bˣ multiplied by the limit of (bʰ - 1) / h as the gap h shrinks to 0.
  - Setting the base to e: For the special base e, the fraction (eʰ - 1) / h approaches 1 as h shrinks to 0.
  - The resulting derivative: Multiplying the curve's height eˣ by this limit of 1 gives eˣ · 1, which is simply eˣ.
Broadly (check): If you calculate the slope of the curve eˣ at the point where x = 5, why is the slope exactly e⁵?
  (1) The input 5 moves down to multiply the base, while the power drops by one. [wrong idea: Confusing the variable x in the exponent with a power-rule exponent where x becomes a multiplier.]
  (2) The number e itself equals 1 when evaluated at x = 0. [wrong idea: Believing that e itself is equal to 1, rather than the limit fraction approaching 1.]
  (3) The height is e⁵, and the multiplier (eʰ - 1) / h approaches 1 as h approaches 0. [right]
Learner picked: (3) The height is e⁵, and the multiplier (eʰ - 1) / h approaches 1 as h approaches 0., gut: sure (thinking: The derivative is the height e^5 multiplied by the limit of (e^h - 1)/h as h -> 0, which is 1.)
Broadly (verdict it): That's it. Multiplying the height e⁵ by 1 leaves the slope as e⁵.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential function b^x, the derivative formula splits into b^x times the limit of (b^h - 1)/h as h goes to 0, meaning the slope is always proportional to the height. The number e is simply the specific constant around 2.718 where that limit evaluates to exactly 1, so the slope multiplier is 1 and the derivative is just e^x.
Broadly: You tied the whole chain together cleanly, from factoring out the height to showing how e makes that remaining multiplier exactly 1. That captures why the curve's slope always matches its height.
  [landed]

## Close
Broadly: You saw that every exponential curve grows in proportion to its own height, but base e is the unique choice that makes that proportion exactly 1. From here, any time you differentiate functions with e raised to more complex powers, you simply trace how the chain rule scales that same natural growth rate.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 2,
      "note": "The hunch asks what the derivative of eˣ is 'if that factor equals 1', which trivially asks what eˣ multiplied by 1 is and gives away the answer eˣ."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly properly diagnosed the learner's existing foundation during edge finding and skipped directly to the limit definition steps. The learner demonstrated complete mastery and synthesized the entire derivation clearly in the final explanation."
}

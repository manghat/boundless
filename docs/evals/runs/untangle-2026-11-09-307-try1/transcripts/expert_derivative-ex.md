Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What happens to the slope of b^x when the graph reaches twice its previous height? Options: (1) The slope multiplies by four. (2) The slope stays the exact same value as before. (3) The slope doubles.
  Learner chose: The slope doubles. (right) Thinking: The derivative of b^x is proportional to the function value itself, d/dx(b^x) = b^x * ln(b). So if the function's height doubles, the slope doubles as well.
- Q: Where does the constant slope multiplier for b^x come from on the graph? Options: (1) It is always equal to the base number b. (2) It is the height of the curve at x = 1. (3) It is the slope of the curve at x = 0.
  Learner chose: It is the slope of the curve at x = 0. (right) Thinking: The derivative is d/dx(b^x) = b^x * ln(b). At x = 0, b^0 = 1, so the slope at x = 0 is just ln(b), which is the constant multiplier.
- Q: What is the slope of the curve e^x at x = 0? Options: (1) It has a slope of about 2.718. (2) It has a slope of exactly 1. (3) It has a slope of 0.
  Learner chose: It has a slope of exactly 1. (right) Thinking: The slope of b^x at x = 0 is ln(b). Since the base is e, ln(e) = 1, so the slope at x = 0 is exactly 1.
- Q: Why is the derivative of e^x equal to e^x at every point? Options: (1) The exponent comes down in front and cancels out. (2) The multiplier for base e is 1, so the slope equals the height. (3) Every exponential function has a derivative identical to itself.
  Learner chose: The multiplier for base e is 1, so the slope equals the height. (right) Thinking: Since the slope of b^x is proportional to its height with the multiplier being the slope at x = 0 (ln(b)), and for e that multiplier is 1, the slope everywhere equals the height.

## Route
1. Exponential Growth Rate: For any exponential function, the slope at any point equals the height at that point times a constant number. | The constant multiplier for an exponential curve's slope is its slope at x = 0.
2. The Base e: The curve e^x has a slope of exactly 1 when x = 0. | Because the slope multiplier for base e is 1, the derivative of e^x is 1 times e^x, which is e^x.
3. Factoring the Derivative: The difference quotient for b^x factors into b^x times the difference quotient at zero. [page 1] | The derivative of b^x equals b^x multiplied by the slope of the curve at x = 0. [page 1]
4. Derivative of e^x: Because the slope of e^x at x = 0 is defined to be 1, the derivative of e^x at every point is e^x. [page 1]

## Sources
[1] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] 3.10: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Workbench/Mo's_Math_(IVC_3A_Calculus_I)/03%3A_Derivatives/3.10%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[3] 4.5: The Derivative and Integral of the Exponential Function - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Supplemental_Modules_(Calculus)/Integral_Calculus/4%3A_Transcendental_Functions/4.5%3A_The_Derivative_and_Integral_of_the_Exponential_Function)
- [1] The primary elementary derivation using the limit definition of the derivative and the limit-based definition of \(e\)
- [2][3] The alternative derivation via inverse functions and the derivative of the natural logarithm
- [1] Function: \(B(x) = b^x\) for \(b > 0\)
- [1] Natural exponential function: \(E(x) = e^x\)
- [1] Tangent line at \(x = 0\): \(y = x + 1\)
- [1] $$B'(x) = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h}$$
- [1] $$= \lim_{h \to 0} \frac{b^x b^h - b^x}{h}$$
- [1] $$= \lim_{h \to 0} \frac{b^x (b^h - 1)}{h}$$
- [1] $$= b^x \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [1] $$B'(0) = \lim_{h \to 0} \frac{b^{0+h} - b^0}{h} = \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [1] $$B'(x) = b^x B'(0)$$
- [1] The text states that the number \(e\) is defined specifically so that the slope of the tangent line to the graph at \(x = 0\) is equal to \(1\)
- [1] $$B'(0) = \lim_{h \to 0} \frac{e^h - 1}{h} = 1$$
- [1] $$2.7182 < e < 2.7183$$
- [1] $$\frac{d}{dx}(e^x) = e^x \cdot 1 = e^x$$
- [2][3] LibreTexts provides the proof utilizing the inverse relationship between the exponential function and the natural logarithm
- [3] The exponential function \(y = e^x\) is defined as the inverse of \(\ln x\)
- [3] $$\ln(e^x) = x \quad \text{and} \quad e^{\ln x} = x \quad (x > 0)$$

## Step 1: Factoring the Derivative (Fact: The difference quotient for b^x factors into b^x times the difference quotient at zero.)
Broadly (hunch): When setting up the slope formula [b^(x+h) - b^x] / h, what common term can be pulled out of the top? Options: (1) b^x (2) b^h (3) h
Learner guessed: (1) b^x
Broadly (teaching): Pulling out b^x leaves behind only terms that depend on h, exactly as you saw. The difference quotient for b^x factors into b^x times the difference quotient at zero. Exponent rules turn b^(x+h) into b^x * b^h, letting b^x factor completely out of the numerator.
  - Expand the first term: The numerator of the difference quotient starts as b^(x+h) - b^x. Because powers add in multiplication, b^(x+h) can be rewritten as b^x * b^h.
  - Factor out b^x: Factoring b^x out of both parts of the numerator gives b^x * (b^h - 1).
  - Recognize the zero quotient: Dividing by h gives b^x * [(b^h - 1) / h]. Since b^0 is 1, the fraction [(b^h - b^0) / h] is simply the difference quotient of b^x evaluated at x = 0.
Broadly (check): What happens to the factor (b^h - 1) / h when you move x from 2 to 5?
  (1) It stays completely unchanged because it has no x in it. [right]
  (2) It becomes smaller because higher points on the curve require a smaller h. [wrong idea: Thinking the step size h is tied to the choice of x]
  (3) It scales up by b^3 because the point moved 3 units forward. [wrong idea: Thinking the difference quotient at zero depends on x]
Learner picked: (1) It stays completely unchanged because it has no x in it., gut: sure (thinking: The expression (b^h - 1)/h depends only on the base b and h, not on x. It's constant with respect to x.)
Broadly (verdict it): The term (b^h - 1) / h only depends on the step h and base b, so shifting x does not alter it.

## Step 2: Factoring the Derivative (Fact: The derivative of b^x equals b^x multiplied by the slope of the curve at x = 0.)
Broadly (hunch): As the step h shrinks to 0, what does the remaining term (b^h - 1) / h represent? Options: (1) The slope of the curve at x = 0 (2) The value of the function at x = 1 (3) The total area under the curve
Learner guessed: (1) The slope of the curve at x = 0
Broadly (teaching): You thought the term (b^h - 1) / h represents the slope of the curve at x = 0, and that matches the limit definition exactly. The derivative of b^x equals b^x multiplied by the slope of the curve at x = 0. Factoring leaves b^x multiplied by the limit of (b^h - 1) / h, which is the slope definition evaluated at x = 0.
  - Factor out the function: The difference quotient [b^(x+h) - b^x] / h factors cleanly into b^x * [(b^h - 1) / h].
  - Evaluate the limit: As h shrinks to 0, b^x does not change because it has no h in it. The remaining limit of (b^h - 1) / h is just the difference quotient [b^(0+h) - b^0] / h, which is the slope at x = 0.
Broadly (check): If an exponential curve 3^x has a slope of about 1.1 at x = 0, what is its slope at x = 2?
  (1) It is 9 * 1.1, because the derivative equals the function's height 3^2 times the slope at zero. [right]
  (2) It is 9 + 1.1, because the initial slope adds onto the value of the function. [wrong idea: adding the initial slope instead of multiplying]
  (3) It is 1.1, because the slope calculated at x = 0 applies directly to every point. [wrong idea: assuming slope is constant for all x]
Learner picked: (1) It is 9 * 1.1, because the derivative equals the function's height 3^2 times the slope at zero., gut: sure (thinking: The derivative is b^x times the slope at 0, so at x = 2 it is 3^2 * 1.1 = 9 * 1.1.)
Broadly (verdict it): The derivative of b^x is b^x times the slope at zero. At x = 2, the height is 9, so the slope is 9 * 1.1.

## Step 3: Derivative of e^x (Fact: Because the slope of e^x at x = 0 is defined to be 1, the derivative of e^x at every point is e^x.)
Broadly (hunch): How does the rate of change of e^x at any point compare to the value of e^x itself? Options: (1) It equals e^x (2) It equals 1 (3) It equals x * e^(x-1)
Learner guessed: (1) It equals e^x
Broadly (teaching): You thought the rate of change equals e^x itself, and that is exactly what the limit brings us to. Because the slope of e^x at x = 0 is defined to be 1, the derivative of e^x at every point is e^x. The derivative of any base b^x is b^x times its slope at x = 0, and for base e that initial slope is 1.
  - Recall the general rule: For any base b, taking the derivative gives b^x times the limit of (b^h - 1) / h as h goes to 0.
  - Evaluate for the natural base: The number e is defined so that the curve e^x crosses the y-axis with a slope of exactly 1, meaning that limit equals 1.
Broadly (check): A mystery base k has a derivative of 2 * k^x everywhere. What does this reveal about the curve k^x?
  (1) The slope of the curve k^x at x = 0 is 2. [right]
  (2) The base k must equal 2. [wrong idea: Confusing the slope at zero with the base value itself]
  (3) The curve reaches a height of 2 at x = 2. [wrong idea: Thinking the multiplier is the value of the function at x = 2]
Learner picked: (1) The slope of the curve k^x at x = 0 is 2., gut: sure (thinking: The multiplier in front of k^x is the derivative evaluated at x = 0, so the slope at x = 0 is 2.)
Broadly (verdict it): That's it. Since the derivative is k^x times the slope at zero, having 2 * k^x means the slope at zero is 2.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential b^x, factoring the difference quotient shows that its derivative is b^x times its slope at x = 0. For base e, which is around 2.718, that slope at zero just happens to be 1, so the derivative simplifies to 1 * e^x, or just e^x. Any base works the same fundamental way, but e has a multiplier of 1 because of its numerical value.
Broadly: You clearly saw how factoring the difference quotient leaves the slope at zero as the multiplier, and how base e having a slope of 1 at zero makes its derivative eˣ. That completely connects the formula to the rate of change.
  [landed]

## Close
Broadly: You saw that every exponential curve matches its own height scaled by its slope at zero, making e the unique base where that scaling factor is exactly one. With base e anchoring natural rates of change, the next step looks at what happens to that slope when something other than a plain x sits in the power.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session moved swiftly through the derivation using targeted multiple-choice checks that tested structural understanding. The learner clearly demonstrated that the derivative of eˣ is eˣ via the factored difference quotient and the base's unit slope at zero."
}

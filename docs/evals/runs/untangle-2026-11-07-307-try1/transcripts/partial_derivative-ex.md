Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: For the curve 2^x, what happens to the slope as the curve gets twice as tall? Options: (1) The slope increases by two units. (2) The slope doubles in size. (3) The slope stays the same size.
  Learner chose: The slope doubles in size. (right) Thinking: If the whole curve is stretched to be twice as tall, the steepness or slope should double too.
- Q: How does the slope of 3^x at x = 0 compare to the slope of 2^x at x = 0? Options: (1) The slopes are both equal to one. (2) The slope of 3^x is steeper. (3) The slope of 3^x is flatter.
  Learner chose: The slopes are both equal to one. (wrong) Thinking: Since any exponential function works the same way at x = 0, both should have a slope of 1.
- Q: What is the slope of the curve e^x at x = 0? Options: (1) It is exactly 1. (2) It is about 2.718. (3) It is exactly 0.
  Learner chose: It is exactly 1. (right) Thinking: Since any base works the same way and starts with a slope of 1 at x = 0, e^x should have a slope of 1 too.
- Q: Why does the slope of e^x always equal the height of e^x? Options: (1) Because the curve stays equal to a straight line. (2) Because the exponent drops down as a multiplier. (3) Because its fixed slope multiplier is equal to 1.
  Learner chose: Because its fixed slope multiplier is equal to 1. (right) Thinking: Since the slope starts at 1 when the height is 1, multiplying by 1 keeps the slope equal to the height everywhere.

## Route
1. The Base e: The curve e^x has a slope of exactly 1 at x = 0. | Because the multiplier for base e is 1, the derivative of e^x at any point equals its height e^x.
2. Exponential Growth Rate: For any positive base b, the derivative of b^x equals b^x multiplied by its slope at x = 0. [page 1]
3. Derivative of eˣ: In the limit formula for the derivative of e^x, rewriting e^(x+h) as e^x times e^h lets you factor out e^x. [page 4, exact] | Because the limit of (e^h - 1)/h as h approaches 0 is 1, the derivative of e^x is e^x. [page 4, exact]

## Sources
[1] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[3] Derivative of the Exponential Function | Calculus I (https://courses.lumenlearning.com/calculus1/chapter/derivative-of-the-exponential-function/)
[4] Derivative of e<sup>x</sup> - GeeksforGeeks (https://www.geeksforgeeks.org/maths/differentiation-of-e-to-the-power-x/)
[5] Client Challenge (https://www.scribd.com/doc/180546436/Derivative-of-ex-doc)
- [1][2][3] The following notes are extracted directly from calculus textbook and university curriculum sources (*OpenStax Calculus Volume 1*, section 3.9 / *Lumen Learning Calculus I*, and *MIT OpenCourseWare 18.013A*)
- [1][3] **Function under consideration:** Exponential base function $B(x) = b^x$, where $b > 0$
- [1][3] **Initial assumption:** The value $B'(0)$ exists
- [3][4] $)
- [3] The natural exponential function is denoted $E(x) = e^x$
- [4] **Action:** Apply the limit definition of the derivative $f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$ to $f(x) = e^x$
- [4][5] **Action:** Rewrite $e^{x+h}$ as a product of powers with the same base
- [4][5] **Action:** Factor out the common factor $e^x$ from the numerator
- [5] **Reasoning:** The variable of the limit is $h$; because $e^x$ contains no $h$, it acts as a constant factor with respect to $h$
- [4][5] **Action:** Substitute the known limit value

## Step 1: Exponential Growth Rate (Fact: For any positive base b, the derivative of b^x equals b^x multiplied by its slope at x = 0.)
Broadly (hunch): When you compare different exponential bases at x = 0, how does a larger base affect the slope? Options: (1) A larger base gives a steeper slope (2) Every base gives the exact same slope (3) A larger base gives a flatter slope
Learner guessed: (2) Every base gives the exact same slope
Broadly (teaching): Every base actually creates its own steepness right at the start. A steeper base starts out with a larger slope at x = 0. For any positive base b, the derivative of b^x equals b^x multiplied by its slope at x = 0. Scaling the curve by b^x simply scales its starting rate of change by b^x.
  - The starting slope sets the scale: At x = 0, every curve b^x passes through a height of 1, but each base b cuts through with its own slope.
  - Steepness scales with height: As x increases, the height b^x multiplies, and the curve's slope multiplies by that exact same amount.
Broadly (check): Suppose a curve 4^x has a slope of about 1.39 at x = 0. What is the slope of 4^x when its height reaches 10?
  (1) The slope is 10 times 1.39. [right]
  (2) The slope equals exactly 10. [wrong idea: slope is always identical to height]
  (3) The slope stays 1.39. [wrong idea: starting slope never scales with height]
Learner picked: (1) The slope is 10 times 1.39., gut: think-so (thinking: The text says the derivative is the height multiplied by its slope at x = 0, so when the height is 10 it should be 10 times 1.39.)
Broadly (verdict it): Correct. The slope at any point is the height times the starting slope.

## Step 2: Derivative of eˣ (Fact: In the limit formula for the derivative of e^x, rewriting e^(x+h) as e^x times e^h lets you factor out e^x.)
Broadly (hunch): When finding the derivative of e^x using the limit as h goes to 0, which part stays constant relative to h? Options: (1) e^x (2) e^h (3) h
Learner guessed: (1) e^x
Broadly (teaching): e^x does stay constant relative to h, because h is the only variable changing in the limit. In the limit formula for the derivative of e^x, rewriting e^(x+h) as e^x times e^h lets you factor out e^x. The exponent rule splits addition into multiplication, putting e^x in every term on top.
  - Split the exponent: The limit formula begins with (e^(x+h) - e^x)/h. You can rewrite e^(x+h) as e^x * e^h.
  - Factor e^x outside: Now both pieces in the numerator share e^x, leaving e^x * (e^h - 1) on top. Since e^x has no h in it, you can pull it out of the limit entirely.
Broadly (check): What is left inside the limit as h approaches 0 after factoring out e^x?
  (1) (e^h)/h [wrong idea: forgetting that factoring e^x leaves 1 in the second term]
  (2) e^(h - 1)/h [wrong idea: confusing factoring with subtracting exponents]
  (3) (e^h - 1)/h [right]
Learner picked: (3) (e^h - 1)/h, gut: think-so (thinking: The text mentioned leaving e^x * (e^h - 1) on top, so (e^h - 1)/h is what's left.)
Broadly (verdict it): That's it. Factoring e^x out of (e^x * e^h - e^x) leaves (e^h - 1) on top, divided by h.

## Step 3: Derivative of eˣ (Fact: Because the limit of (e^h - 1)/h as h approaches 0 is 1, the derivative of e^x is e^x.)
Broadly (hunch): How does the derivative of e^x compare to the original function e^x? Options: (1) It is exactly equal to e^x (2) It is x * e^(x - 1) (3) It is e^x divided by x (4) It is 1
Learner guessed: (1) It is exactly equal to e^x
Broadly (teaching): You noticed that the derivative of e^x turns out to be exactly equal to e^x. Because the limit of (e^h - 1)/h as h approaches 0 is 1, the derivative of e^x is e^x. Multiplying e^x by a limit that equals 1 leaves e^x unchanged.
  - Factor out e^x: The derivative formula separates into e^x multiplied by the limit of (e^h - 1)/h as h approaches 0.
  - Evaluate the limit: The limit of (e^h - 1)/h as h approaches 0 represents the slope of e^x at x = 0, which is exactly 1.
Broadly (check): If a different base b had a limit of (b^h - 1)/h as h approaches 0 equal to 2, what would the derivative of b^x be?
  (1) The derivative would be a constant 2. [wrong idea: the limit replaces the base or function entirely instead of multiplying it]
  (2) The derivative would be 2 * b^x. [right]
  (3) The derivative would still be b^x. [wrong idea: derivative of any exponential function is just itself regardless of the base]
Learner picked: (2) The derivative would be 2 * b^x., gut: think-so (thinking: The text says it's e^x multiplied by the limit, so for base b it should be b^x multiplied by 2.)
Broadly (verdict it): The factored out b^x multiplies directly by the value of that limit. Since the limit is 2, the derivative becomes 2 * b^x.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: When you do the derivative limit, you can factor out e^x from the top. Then you're just left with the limit of (e^h - 1)/h, which is the slope at x = 0. For base e that slope is 1, so e^x times 1 just stays e^x.
Broadly: You tied factoring out e^x directly to the remaining slope limit at x = 0 being 1, showing why multiplying by 1 leaves e^x unchanged. That brings the whole picture together.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope directly with its height, but only base e has a starting multiplier of 1 that keeps the slope exactly equal to the height everywhere. Next, we will look at how this matching slope makes e^x show up whenever a quantity grows at a rate proportional to its current size.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 2,
      "note": "The check asked what is left inside the limit after factoring out e^x, which could be answered by echoing the expression '(e^h - 1) on top' explicitly provided in the teaching."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly effectively scaffolded the conceptual and algebraic steps behind the derivative of eˣ. By the end, the learner was able to explain the complete derivation accurately in their own words."
}

Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: If you double the height of an exponential curve, what happens to its slope at that point? Options: (1) The slope stays the same. (2) The slope quadruples. (3) The slope doubles.
  Learner chose: The slope doubles. (right) Thinking: The slope of an exponential is proportional to its value, so if you double the height, the slope doubles too.
- Q: What determines the constant multiplier between an exponential curve's height and its slope? Options: (1) The slope of that curve at height 1. (2) The horizontal position along the curve. (3) Nothing, because the multiplier is always 1.
  Learner chose: Nothing, because the multiplier is always 1. (wrong) Thinking: Since the derivative of an exponential is just the curve itself, the multiplier should always be 1 for any base.
- Q: What is the slope of the curve y = eˣ at the point (0, 1)? Options: (1) It equals e. (2) It equals 1. (3) It equals 0.
  Learner chose: It equals 1. (right) Thinking: Since the derivative of e^x is e^x, at x = 0 the slope is e^0, which is 1.
- Q: How does the slope of y = 2ˣ at x = 0 compare to 1? Options: (1) It is greater than 1. (2) It is exactly 1. (3) It is less than 1.
  Learner chose: It is exactly 1. (wrong) Thinking: Any base works the same way as e, so at x = 0 its slope should just be 1 too.
- Q: Why is the derivative of eˣ equal to eˣ instead of a multiple of eˣ? Options: (1) Because its multiplier at x = 0 is exactly 1. (2) Because the exponent reduces by one during differentiation. (3) Because every continuous curve matches its own derivative.
  Learner chose: Because its multiplier at x = 0 is exactly 1. (right) Thinking: We established that at x = 0 its slope is 1, so that multiplier is 1.

## Route
1. Derivative of eˣ: Because the slope of eˣ at x = 0 is 1, the slope of eˣ at every point is equal to its height eˣ.
2. Exponential slope multiplier: The rate of change of an exponential curve bˣ equals bˣ times the slope of the curve at x = 0. [page 5]
3. The special base e: The number e is specifically chosen so that the slope of eˣ at x = 0 is exactly 1. [page 1] | Because the slope multiplier for base e is 1, the derivative of eˣ is eˣ times 1, which is eˣ. [page 3]

## Sources
[1] 3.6.0: The Derivative of exponential functions with different bases - Mathematics LibreTexts (https://math.libretexts.org/Courses/Saddleback_College/First_Semester_Calculus_(Westphal%2C_adapted_from_Open_Stax)/03%3A_Derivatives/3.06%3A_The_Chain_Rule/3.6.00%3A_The_Derivative_of_exponential_functions_with_different_bases)
[2] 6.3: Derivatives of Exponential Functions - K12 LibreTexts (https://k12.libretexts.org/Bookshelves/Mathematics/Calculus/06%3A_Differentiation_-_Multi-Step_Differentiation/6.03%3A_Derivatives_of_Exponential_Functions)
[3] mit.edu (https://math.mit.edu/~gs/calculus/Article_Exponential.pdf)
[4] The Exponential Function | Highlights of Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/res-18-005-highlights-of-calculus-spring-2010/resources/the-exponential-function/)
[5] stackexchange.com (https://math.stackexchange.com/questions/3687662/understanding-the-proof-of-derivative-of-exponential-function)
[6] uodiyala.edu.iq (https://uodiyala.edu.iq/uploads/PDF%20ELIBRARY%20UODIYALA/EL24/BK08_Calculus%20-%20Early%20Transcendentals.pdf)
- [1][2] **Pages:** *3.6.0: The Derivative of exponential functions with different bases* & *6.3: Derivatives of Exponential Functions*
- [2] $$f(x) = b^x \quad (b > 0)$$
- [2] $$\frac{d}{dx}[b^x] = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h}$$
- [2] $$= \lim_{h \to 0} \frac{b^x b^h - b^x}{h}$$
- [1] $$B'(x) = \frac{d}{dx}(b^x) = b^x \left(\lim_{h \to 0} \frac{b^h - 1}{h}\right)$$
- [1] $$\lim_{h \to 0} \frac{e^h - 1}{h} = 1$$
- [1] $$\frac{d}{dx}(e^x) = e^x \cdot 1 = e^x$$
- [3] **Page:** *Introducing $e^x$* (Prof. Gilbert Strang, MIT Mathematics)
- [3] Function 1: $y = e^x$
- [3] Function 2: $\frac{dy}{dx} = y$
- [3] $$\frac{dy}{dx} = y$$
- [3] The slope of $e^x$ is $e^x$."*
- [4] *"Slope equals its height"* at every point.
- [3] Contrasts $e^x$ with algebraic functions ($x^n$) and trigonometric functions ($\sin x, \cos x$), stating that $e^x$ inherently requires taking a limit, making it the central creation of calculus connecting functions directly to their rates of change
- [5][6] **Source:** James Stewart, *Calculus: Early Transcendentals*, Chapter 3: Differentiation Rules (*3.1 Derivatives of Polynomials and Exponential Functions*)
- [5] $$f'(0) = \lim_{h \to 0} \frac{a^{0+h} - a^0}{h} = \lim_{h \to 0} \frac{a^h - 1}{h}$$
- [5] $$f'(x) = a^x \lim_{h \to 0} \frac{a^h - 1}{h} = a^x f'(0)$$
- [5] $$f'(0) = \lim_{h \to 0} \frac{e^h - 1}{h} = 1$$
- [1][5] $$f'(x) = e^x \cdot 1 = e^x$$

## Step 1: Exponential slope multiplier (Fact: The rate of change of an exponential curve bˣ equals bˣ times the slope of the curve at x = 0.)
Broadly (hunch): How does the slope of bˣ relate to the height of bˣ at any point? Options: (1) It is always equal to the height (2) It is the height times a fixed constant for that base (3) It is the height divided by x
Learner guessed: (1) It is always equal to the height
Broadly (teaching): An exponential curve's slope is always directly proportional to its height, but it only equals the height if the multiplier happens to be 1. The rate of change of an exponential curve bˣ equals bˣ times the slope of the curve at x = 0. Factoring bˣ out of the difference quotient leaves the slope at x = 0 as the constant multiplier.
  - Factor out the height: The slope of bˣ at any point comes from (b^(x+h) - bˣ)/h. Pulling out bˣ leaves bˣ · (bʰ - 1)/h.
  - Recognize the slope at zero: The leftover piece, (bʰ - 1)/h as h nears 0, is exactly the slope of the curve at x = 0.
Broadly (check): Say a curve bˣ has a slope of 0.7 at x = 0. When its height reaches 10, what is its slope?
  (1) 7 [right]
  (2) 0.7 [wrong idea: Thinking the slope stays fixed at the starting value]
  (3) 10 [wrong idea: Thinking the slope always equals the height for any exponential]
Learner picked: (1) 7, gut: think-so (thinking: The teaching said the slope equals the height times the slope at x = 0, so 10 times 0.7 gives 7.)
Broadly (verdict it): The slope equals the height times the slope at zero. Ten times 0.7 gives 7.

## Step 2: The special base e (Fact: The number e is specifically chosen so that the slope of eˣ at x = 0 is exactly 1.)
Broadly (hunch): Why does calculus focus on the base e instead of 2 or 10? Options: (1) Because e makes the initial slope at x = 0 equal to 1 (2) Because e is the only base whose curve never touches zero (3) Because e produces only integer values
Learner guessed: (1) Because e makes the initial slope at x = 0 equal to 1
Broadly (teaching): You noticed that e sets the initial slope at x = 0 right to 1. The number e is specifically chosen so that the slope of eˣ at x = 0 is exactly 1. Bases smaller than e have a slope less than 1 at x = 0, while larger bases have a slope greater than 1, leaving exactly one base where the slope is 1.
  - Compare slopes at the start: Every curve bˣ crosses (0, 1). The curve 2ˣ crosses with a slope near 0.69, while 3ˣ crosses with a steeper slope near 1.10.
  - Pick the balanced base: Between 2 and 3 sits a single number near 2.718 where the curve crosses with a slope of exactly 1.
Broadly (check): The curve 2ˣ has a slope of about 0.69 at x = 0, and 3ˣ has a slope of about 1.10. Where does the number e sit?
  (1) Below 2, because smaller bases give simpler slope formulas. [wrong idea: Thinking e is an arbitrary constant smaller than 2]
  (2) Above 3, because higher bases have smaller slopes so you need a base larger than 3 to reach 1. [wrong idea: Believing higher bases always have smaller multipliers]
  (3) Between 2 and 3, because the slope at x = 0 must land between 0.69 and 1.10. [right]
Learner picked: (3) Between 2 and 3, because the slope at x = 0 must land between 0.69 and 1.10., gut: think-so (thinking: The text said between 2 and 3 sits a single number near 2.718 where the slope is 1, so between 2 and 3 fits that.)
Broadly (verdict it): Since 1 sits between 0.69 and 1.10, the base that gives a slope of 1 must sit between 2 and 3.

## Step 3: The special base e (Fact: Because the slope multiplier for base e is 1, the derivative of eˣ is eˣ times 1, which is eˣ.)
Broadly (hunch): What is the derivative of eˣ? Options: (1) eˣ (2) x · eˣ⁻¹ (3) 1
Learner guessed: (1) eˣ
Broadly (teaching): The derivative of eˣ is eˣ. Because the slope multiplier for base e is 1, the derivative of eˣ is eˣ times 1, which is eˣ. The derivative of any exponential curve bˣ is bˣ times its slope at x = 0, and for e that multiplier is exactly 1.
  - Combine the rule and the base: Every exponential curve bˣ has a derivative equal to bˣ times its slope at x = 0.
  - Multiply by 1: Because e is chosen so its slope at x = 0 is 1, the multiplier is 1, leaving the rate of change as eˣ.
Broadly (check): At the point where the curve eˣ reaches a height of 5, what is its rate of change?
  (1) 5, because the slope equals the height times 1. [right]
  (2) e⁵, because the rate of change is always e raised to the height. [wrong idea: Thinking the derivative must be calculated using the exponent value rather than the height]
  (3) 1, because the multiplier for base e is always 1. [wrong idea: Confusing the slope at x = 0 with the slope at every point]
Learner picked: (1) 5, because the slope equals the height times 1., gut: think-so (thinking: The text said the rate of change is the height times 1, so 5 times 1 is 5.)
Broadly (verdict it): That's it. At every point on eˣ, the slope equals the height itself.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope is its height times its slope at x = 0. The number e is chosen so that its slope at x = 0 is exactly 1, so the derivative is just e^x times 1, which equals e^x.
Broadly: You tied every piece together: any exponential slope is its height times its initial slope, and e is chosen so that initial slope is 1, leaving the derivative as eˣ. That completely explains the goal in your own words.
  [landed]

## Close
Broadly: You saw that every exponential curve grows in proportion to its own height, but e is the one base tailored so that proportional multiplier is exactly 1. Next, we will look at what happens when the exponent itself changes speed, like in e²ˣ.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 2,
      "note": "The check asking where e sits could be passed simply by matching the teaching's verbatim statement that 'Between 2 and 3 sits a single number near 2.718' without reasoning about the slopes."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The progression effectively broke down the derivation of the exponential derivative from the general base multiplier to the special choice of e. By the end, the learner was able to clearly explain the full reasoning in their own words."
}

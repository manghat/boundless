Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: On the curve y = bˣ, what happens to the slope when the curve reaches twice its earlier height? Options: (1) The slope increases by two units. (2) The slope stays the same. (3) The slope doubles.
  Learner chose: The slope doubles. (right) Thinking: Since the curve is twice as high, the slope should be proportional and double as well.
- Q: For y = bˣ, what sets the multiplier between the curve's height and its slope? Options: (1) It is always 1 for every base. (2) The position of x along the horizontal axis. (3) The choice of base b.
  Learner chose: The position of x along the horizontal axis. (wrong) Thinking: By the power rule, the derivative has an x in front, so the multiplier between the height and slope depends on where x is along the axis.
- Q: What is the slope of the curve y = eˣ where it crosses the vertical axis at (0, 1)? Options: (1) Exactly 1. (2) Zero. (3) About 2.718.
  Learner chose: Zero. (wrong) Thinking: Since the derivative is x times e^(x-1), plugging in x = 0 gives 0 times e^(-1), which is 0.

## Route
1. Exponential slope and height: The slope of an exponential curve at any point equals its height there multiplied by its slope at the vertical axis. [page 3]
2. Exponentials versus power rule (detour): The power rule applies only to functions where the variable sits in the base and a fixed number sits in the exponent. [page 5] | Because the variable sits in the exponent of bˣ, its rate of change is proportional to the curve's own height rather than a lower power. [page 3]
3. The special base e: The base e is chosen so that the curve y = eˣ has a slope of exactly 1 where it crosses the vertical axis at x = 0. [page 1, exact] | Because its slope at the vertical axis is 1, the slope of y = eˣ at any point equals its height there, making its derivative eˣ. [page 3]

## Sources
[1] Session 17: The Exponential Function, its Derivative, and its Inverse | Single Variable Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/part-b-implicit-differentiation-and-inverse-functions/session-17-the-exponential-function-its-derivative-and-its-inverse/)
[2] 6.3: Derivatives of Exponential Functions - K12 LibreTexts (https://k12.libretexts.org/Bookshelves/Mathematics/Calculus/06%3A_Differentiation_-_Multi-Step_Differentiation/6.03%3A_Derivatives_of_Exponential_Functions)
[3] northwestern.edu (https://sites.math.northwestern.edu/scg479/courses/notes/lecture-notes-220.pdf)
[4] 10.2: Derivatives of Exponential Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Differential_Calculus_for_the_Life_Sciences_(Edelstein-Keshet)/10%3A_Exponential_Functions/10.02%3A_Derivatives_of_Exponential_Functions)
[5] 3.3.1: Exponential functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Saddleback_College/First_Semester_Calculus_(Westphal%2C_adapted_from_Open_Stax)/03%3A_Derivatives/3.03%3A_Differentiation_Rules/3.3.01%3A_Exponential_functions)
[6] 5.6 Integrals Involving Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/5-6-integrals-involving-exponential-and-logarithmic-functions)
[7] 4.2: Graphs of Exponential Functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Monroe_Community_College/MTH_165_College_Algebra_MTH_175_Precalculus/04%3A_Exponential_and_Logarithmic_Functions/4.02%3A_Graphs_of_Exponential_Functions)
[8] Ch. 6 Key Concepts - College Algebra | OpenStax (https://openstax.org/books/college-algebra/pages/6-key-concepts)
[9] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
- [1][2][3] Here is what high-trust academic sources (MIT OpenCourseWare, Mathematics LibreTexts / OpenStax, and Northwestern University lecture materials) state regarding why the derivative of \(e^x\) is \(e^x\), detailing the exact definitions, notation, and procedural steps
- [1][2][3] Across standard calculus texts (such as *MIT OpenCourseWare Chapter 6 / Session 17* and *LibreTexts Calculus*), the constant \(e\) (approximately \(2.71828\)) is specifically chosen or defined as the unique real base such that the slope of the tangent line to the graph \(y = b^x\) at \(x = 0\) is equal to \(1\)
- [2] Textbooks establish the derivative of an exponential function \(f(x) = b^x\) (and specifically \(f(x) = e^x\)) through the following procedural sequence
- [2] **Action:** Rewrite the sum in the exponent as a product: \(b^{x+h} = b^x \cdot b^h\)
- [2] **Action:** Factor \(b^x\) out of the numerator
- [3][4] **Interpretation:** This shows that the rate of change of any exponential function is strictly proportional to the function itself, where the constant of proportionality is the limit \(\lim_{h \to 0} \frac{b^h - 1}{h}\) (which equals \(f'(0)\))
- [4] **Action:** Set the base \(b = e\)
- [3] **Geometric meaning:** The slope of the tangent line at any point on the graph \(y = e^x\) is identical to the height (y-coordinate) of that point
- [3] **Uniqueness property:** Any constant multiple \(g(x) = c e^x\) satisfies \(\frac{d}{dx}(c e^x) = c e^x\), and these are the *only* functions whose derivative equals the function itself (\(f'(x) = f(x)\))
- [5] We simply use the power rule: ..."
- [5] Points out that this contrasts with exponential functions where the base is constant and the exponent contains the variable, warning that the power rule shortcut cannot be applied to exponential functions
- [6] We cannot use the power rule for the exponent on $e$."
- [7] In contrast, the base can be a constant and the exponent can have a variable in it..."
- [5][7] If the expression has the form $x^n$ (base = variable $x$, exponent = fixed constant $n$), it is a **power function**
- [7][8] If the expression has the form $b^x$ or $e^x$ (base = fixed constant $b$ or $e$, exponent = variable $x$), it is an **exponential function**
- [5][9] For variable base and fixed exponent: apply the **Power Rule** ($\frac{d}{dx}[x^n] = n x^{n-1}$)
- [5][6] For constant base and variable exponent: the power rule **does not apply**; the rules for exponential differentiation must be used

## Step 1: Exponential slope and height (Fact: The slope of an exponential curve at any point equals its height there multiplied by its slope at the vertical axis.)
Broadly (hunch): On the curve y = bˣ, what sets the multiplier between the curve's height and its slope? Options: (1) The slope where the curve crosses the vertical axis (2) The position of x along the horizontal axis (3) The steepness of the curve at very large values of x
Learner guessed: (2) The position of x along the horizontal axis
Broadly (teaching): You might expect the horizontal position x to change the multiplier between height and slope, as with polynomial powers. The slope of an exponential curve at any point equals its height there multiplied by its slope at the vertical axis. Factoring out the current height bˣ from the slope fraction leaves behind the exact slope formula at x = 0.
  - Compare heights across a step: Taking a small step h forward from x reaches height bˣ⁺ʰ, which equals bˣ * bʰ.
  - Factor out the current height: The rise over the step is bˣ⁺ʰ - bˣ, which rewrites as bˣ * (bʰ - 1).
  - Read the remaining slope: Dividing that rise by h leaves bˣ * ((bʰ - 1) / h), where the fraction is simply the slope of the curve where it crosses x = 0.
Broadly (check): A curve y = bˣ has a slope of 0.7 where it crosses the vertical axis. What is its slope at a point where its height is 10?
  (1) 0.7 [wrong idea: slope is independent of height and fixed to intercept slope]
  (2) 10.7 [wrong idea: adding the intercept slope instead of multiplying]
  (3) 7 [right]
Learner picked: (3) 7, gut: sure (thinking: The text just showed that the slope is the height times the slope at the axis, so 10 times 0.7 gives 7.)
Broadly (verdict it): That's it. The slope at any point is the height there times the slope at the vertical axis, giving 10 * 0.7 = 7.

## Step 2: The special base e (Fact: The base e is chosen so that the curve y = eˣ has a slope of exactly 1 where it crosses the vertical axis at x = 0.)
Broadly (hunch): What is the slope of the curve y = eˣ where it crosses the vertical axis at (0, 1)? Options: (1) Exactly 0 (2) Exactly 1 (3) Approximately 2.718
Learner guessed: (1) Exactly 0
Broadly (teaching): You thought the slope might be zero at the vertical axis. The base e is chosen so that the curve y = eˣ has a slope of exactly 1 where it crosses the vertical axis at x = 0. Defining e by this exact slope fixes the curve's multiplier at 1, so the slope at every other point matches its height directly.
  - Different bases have different steepness: Every curve y = bˣ passes through (0, 1) on the vertical axis, but steeper bases tilt up faster there.
  - Picking the base for a slope of 1: For base 2, the slope at that crossing is about 0.693, and for base 3, it is about 1.099. The number e, near 2.718, is picked specifically to hit a slope of exactly 1.
Broadly (check): A student looks at y = 2ˣ, y = eˣ, and y = 4ˣ. How does the steepness of y = eˣ compare to the others at x = 0?
  (1) It is completely flat at x = 0, while the other two curves tilt upward. [wrong idea: base-determines-slope-is-always-flat]
  (2) It is steeper than both y = 2ˣ and y = 4ˣ because of its special base. [wrong idea: e-is-the-steepest-possible-exponential]
  (3) It is steeper than y = 2ˣ, but less steep than y = 4ˣ. [right]
Learner picked: (1) It is completely flat at x = 0, while the other two curves tilt upward., gut: sure (thinking: If you take the derivative using the power rule, you get x times the base to the x-1. At x = 0, plugging in 0 makes it completely flat, unlike the others that must be doing something else.)
Broadly (verdict notquite): All exponential curves tilt upward as they cross the vertical axis. The curve y = eˣ has a slope of 1 there, not 0.
  [wrong idea: base-determines-slope-is-always-flat]
Broadly (contrast): Picture the curve y = eˣ moving left to right through the point (0, 1). What does the curve do as it crosses that point?
  (1) It levels off and runs horizontally.
  (2) It curves downward toward the axis.
  (3) It tilts upward at a 45-degree angle. [right]
Learner picked: (3) It tilts upward at a 45-degree angle. (thinking: Wait, e^x is always increasing and clearly doesn't flatten out or go flat at (0,1). If the slope is 1 there, that means a 45-degree angle. Maybe the power rule really doesn't work here like I thought.)
Broadly (fix): The curve y = eˣ has a slope of 1 at the vertical axis, meaning it rises at a 45-degree angle rather than flattening out. A slope of zero would mean the curve is completely flat there, but exponential curves keep climbing. [wrong idea broke]

Detour: stepping down from The special base e to Exponentials versus power rule (missing: derivative rules for exponentials versus power rule)

## Step 3: Exponentials versus power rule (Fact: The power rule applies only to functions where the variable sits in the base and a fixed number sits in the exponent.)
Broadly (hunch): Which type of curve can you find the slope of using the power rule? Options: (1) Curves where the base varies, like x³ (2) Curves where the exponent varies, like 3ˣ (3) Any curve that has an exponent in it
Learner guessed: (1) Curves where the base varies, like x³
Broadly (teaching): Curves where the base varies, like x³, are indeed where bringing the power down works. The power rule applies only to functions where the variable sits in the base and a fixed number sits in the exponent. The rule was built by varying the base of a fixed power, not by varying the exponent of a fixed base.
  - Spot where the variable sits: In a power function like x³, the input variable x is at the bottom, raised to an unchanging number.
  - Compare with an exponential: In a curve like 3ˣ or eˣ, the setup flips: an unchanging number sits at the bottom, and the variable x sits in the exponent.
  - Keep the power rule to its own shape: Bringing the power down and subtracting one only works for xⁿ, so it cannot be used when x is the exponent.
Broadly (check): Which of these functions can have its slope found using the power rule?
  (1) The curve y = 5ˣ, because it has an exponent. [wrong idea: Any expression with a power can use the power rule]
  (2) The curve y = eˣ, because e acts like a variable base. [wrong idea: Treating a fixed base like e as a variable]
  (3) The curve y = x⁵, because the variable sits in the base. [right]
Learner picked: (3) The curve y = x⁵, because the variable sits in the base., gut: sure (thinking: Now it makes sense why my formula broke down at (0,1). The power rule is specifically for when the variable is in the base, like x⁵, not when it's up in the exponent.)
Broadly (verdict it): Here the input variable sits at the base under a fixed number, which is exactly the shape the power rule needs.

## Step 4: Exponentials versus power rule (Fact: Because the variable sits in the exponent of bˣ, its rate of change is proportional to the curve's own height rather than a lower power.)
Broadly (hunch): When x sits in the exponent of bˣ instead of the base, what controls how fast the curve grows? Options: (1) The current height of the curve itself (2) A power that is one step lower, like x times b to the x minus 1 (3) A fixed constant slope across the whole curve
Learner guessed: (1) The current height of the curve itself
Broadly (teaching): You thought taking the derivative of an exponential reduces its exponent like a power rule does. Because the variable sits in the exponent of bˣ, its rate of change is proportional to the curve's own height rather than a lower power. Multiplying the base by itself x times means taking one step along x multiplies the whole current value, so the new growth scales with the amount already there.
  - Powers lower the exponent: When a variable sits in the base, like x³, taking a derivative pulls the power down and reduces the exponent to x².
  - Exponentials scale the whole value: When the variable sits in the exponent, like bˣ, each step forward multiplies the current value by b. The rate of change therefore scales directly with the curve's existing height, not an exponent reduced by one.
Broadly (check): For the curve y = 3ˣ, how does the slope at any point compare to the slope of a power curve like y = x³?
  (1) The slope of y = 3ˣ drops to a lower power of x, while y = x³ scales with its own height. [wrong idea: power-rule-applies-to-exponentials]
  (2) The slope of y = 3ˣ depends only on the horizontal position x, while y = x³ depends on its height. [wrong idea: input-position-dominates]
  (3) The slope of y = 3ˣ scales with the curve's current height, while y = x³ drops to a lower power of x. [right]
Learner picked: (3) The slope of y = 3ˣ scales with the curve's current height, while y = x³ drops to a lower power of x., gut: sure (thinking: Since 3ˣ is an exponential, its growth scales directly with its current height, whereas the power curve x³ drops down a power to x² by the power rule.)
Broadly (verdict it): That's it. Variable exponents produce growth proportional to the current height, whereas variable bases drop an exponent under the power rule.

Back from the detour through Exponentials versus power rule

## Step 5: The special base e (another go at the same Fact) (Fact: The base e is chosen so that the curve y = eˣ has a slope of exactly 1 where it crosses the vertical axis at x = 0.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed earlier that y = eˣ tilts up at (0, 1) rather than going flat. Testing slopes with real numbers right next to x = 0 shows why. The base e is chosen so that the curve y = eˣ has a slope of exactly 1 where it crosses the vertical axis at x = 0. Between base 2, which has a slope below 1 at x = 0, and base 3, which has a slope above 1, e is the exact value that makes that crossing slope equal 1.
  - Check the slope of y = 2ˣ near x = 0: A tiny step of 0.001 to the right takes 2ˣ from height 1 to 2^0.001, which is about 1.000693. Dividing the rise 0.000693 by the run 0.001 gives a slope of about 0.693.
  - Check the slope of y = 3ˣ near x = 0: Taking that same 0.001 step with 3ˣ gives a height of 3^0.001, about 1.001099. Dividing the rise 0.001099 by the run 0.001 gives a slope of about 1.099.
  - Tune the base until the slope hits 1: Base 2 is too gentle at 0.693, and base 3 is too steep at 1.099. Setting the base to e, roughly 2.718, makes the rise 0.001000 over 0.001, landing on a slope of exactly 1.
Broadly (check): Suppose a scientist wants an exponential curve y = bˣ whose slope at the vertical axis is 0.8 instead of 1. Where must the base b sit?
  (1) The base b must sit between 2 and e. [right]
  (2) The base b must sit between 0 and 1. [wrong idea: base-scales-directly-with-slope-regardless-of-e]
  (3) The base b must sit between e and 3. [wrong idea: steeper-base-for-shallower-slope]
Learner picked: (1) The base b must sit between 2 and e., gut: sure (thinking: Base 2 gave a slope of around 0.693, and base e gives exactly 1. Since 0.8 is between 0.693 and 1, the base has to be between 2 and e.)
Broadly (verdict it): That's it. Base 2 gives a slope of about 0.693 and base e gives 1, so a slope of 0.8 requires a base between 2 and e.

## Step 6: The special base e (Fact: Because its slope at the vertical axis is 1, the slope of y = eˣ at any point equals its height there, making its derivative eˣ.)
Broadly (hunch): How does the slope of y = eˣ at any point compare to the function's value at that point? Options: (1) It equals the height of the curve, eˣ (2) It stays at 1 everywhere along the curve (3) It equals x times the height of the curve
Learner guessed: (1) It equals the height of the curve, eˣ
Broadly (teaching): You thought the slope equals the height of the curve, eˣ. That matches what happens when the two earlier pieces come together. Because its slope at the vertical axis is 1, the slope of y = eˣ at any point equals its height there, making its derivative eˣ. The slope of any exponential curve is its height times its slope at the vertical axis, and for eˣ that multiplier is 1.
  - The exponential slope rule: Every exponential curve y = bˣ has a slope equal to its current height multiplied by its slope at the vertical axis.
  - Multiplying by one: For y = eˣ, the slope at the vertical axis is exactly 1, so the slope at any point is (height) · 1.
Broadly (check): At a certain point on the curve y = eˣ, the height of the curve is 7. What is the slope of the curve at that same point?
  (1) The slope is less than 7 because the slope multiplier is less than 1. [wrong idea: Thinking the slope multiplier is still less than 1 like base 2]
  (2) The slope is e⁷. [wrong idea: Confusing the input x with the height or slope value]
  (3) The slope is 7. [right]
Learner picked: (3) The slope is 7., gut: sure (thinking: Since the slope of eˣ is just its height times the slope at the axis (which is 1), the slope must equal the height itself, so it's 7.)
Broadly (verdict it): The slope of y = eˣ always equals its current height. Because the height is 7, the slope is 7 as well.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential functions, you can't use the power rule because the variable is in the exponent, so its slope is proportional to its own height times the slope at x = 0. The base e is specially chosen so that its slope at x = 0 is exactly 1. Because the multiplier is 1, the slope at any point is just 1 times its height, which means the derivative of eˣ is just eˣ.
Broadly: You connected how e is chosen specifically to make the slope at the axis 1, which leaves the slope matching its height anywhere on the curve. That puts all the pieces together smoothly.
  [landed]

## Close
Broadly: You saw that an exponential curve grows in proportion to its own height, and choosing the base e locks that rate of change to exactly one times the height itself. With that connection set, the next step explores how eˣ behaves when something other than a plain x sits inside the exponent.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 5,
      "note": "Broadly retaught why base e produces a vertical-axis slope of 1 using a worked numerical example calculating rise over run for bases 2 and 3.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively corrected the learner's persistent power-rule misconception by detouring to the distinction between power and exponential functions. The worked numerical example and contrast question allowed the learner to clearly understand and articulate why the derivative of eˣ is eˣ."
}

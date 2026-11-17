Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: If you double the height of an exponential curve b^x, what happens to its slope at that point? Options: (1) The slope increases by two. (2) The slope stays the same. (3) The slope becomes twice as steep.
  Learner chose: The slope becomes twice as steep. (right) Thinking: If you double the height of a function, the vertical scaling doubles the rate of change too, so the slope doubles.
- Q: At x = 0, the curve 2^x has a slope around 0.69, and 3^x has a slope around 1.10. What sets this slope at x = 0? Options: (1) The step size between whole numbers. (2) The base of the exponential curve. (3) The power that x is raised to.
  Learner chose: The base of the exponential curve. (right) Thinking: The functions are 2^x and 3^x, so the only thing changing between them is the base number being raised to x.
- Q: What is the slope of the curve e^x at the point where x is 0? Options: (1) Exactly 1. (2) About 2.72. (3) Exactly 0.
  Learner chose: Exactly 0. (wrong) Thinking: Using the power rule, the derivative is x*e^(x-1). When x is 0, plugging it in gives 0 * e^(-1), which is 0.

## Route
1. Exponential growth rate: For any exponential curve, the slope at any point equals the current height multiplied by a constant number. | The multiplier connecting height to slope depends entirely on the base b.
2. Definition of base e: The number e is chosen as the unique base where the tangent slope of e^x at x = 0 equals 1. [page 3, exact]
3. Powers versus exponentials (detour): The power rule applies only when the variable is in the base, whereas an exponential function places the variable in the exponent. [page 7] | You cannot bring down the power on an exponential expression because the exponent is changing while the base stays fixed. [page 7]
4. Derivative of e^x: Because the slope of e^x at any point equals its height times its slope at x = 0, the derivative of e^x is e^x times 1, which is e^x. [page 5, exact]

## Sources
[1] 6.3: Derivatives of Exponential Functions - K12 LibreTexts (https://k12.libretexts.org/Bookshelves/Mathematics/Calculus/06%3A_Differentiation_-_Multi-Step_Differentiation/6.03%3A_Derivatives_of_Exponential_Functions)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] 1.4: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Hope_College/Math_126_-_Calculus_with_Review_II/01%3A_Inverse_Functions/1.04%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[4] 3.10: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Workbench/Mo's_Math_(IVC_3A_Calculus_I)/03%3A_Derivatives/3.10%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[5] Client Challenge (https://www.khanacademy.org/math/ap-calculus-ab/ab-differentiation-1-new/ab-2-7/a/proof-the-derivative-of-is)
[6] Derivatives of Exponential Functions: Rules & Proof (https://bhanzu.com/math/calculus/derivatives-of-exponential-functions)
[7] 3.3.1: Exponential functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Saddleback_College/First_Semester_Calculus_(Westphal%2C_adapted_from_Open_Stax)/03%3A_Derivatives/3.03%3A_Differentiation_Rules/3.3.01%3A_Exponential_functions)
[8] Glossary - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_3e_(Apex)/zz%3A_Back_Matter/20%3A_Glossary)
- [1][2] Here is what authoritative textbook sources (such as OpenStax and LibreTexts) present for explaining why the derivative of $e^x$ is $e^x$
- [1][2] Let an exponential function be defined as $f(x) = b^x$ where $b > 0$
- [1] $$\frac{d}{dx}[b^x] = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h}$$
- [1][3] The limit factor $\lim_{h \to 0} \frac{b^h - 1}{h}$ represents the derivative of the exponential function at $x = 0$, which is the slope of the tangent line to $y = b^x$ at $(0, 1)$
- [3][4] The number $e$ is defined specifically as the unique base for which the tangent slope at $x = 0$ is equal to $1$
- [5][6] $$\frac{d}{dx}[e^x] = e^x \cdot 1 = e^x$$
- [3] Textbook references also provide the proof using the natural logarithm $\ln(x)$
- [3] Let $y = e^x$, which is equivalent to $x = \ln(y)$ (for $y > 0$)
- [7] From **Mathematics LibreTexts** (*First Semester Calculus: 3.3.1 Exponential functions*)
- [7] where the base $b$ is a positive number other than $1$ and the **exponent is a variable**
- [7] in which the **base is a variable** and the **exponent is fixed**
- [7] *"This rule WILL NOT work for exponential functions, because in exponential functions the variable is in the exponent and not in the base."*
- [7][8] Under the power rule definition, bringing down the power ($n$) and subtracting $1$ requires the exponent to be a fixed constant ($n$) while the variable input being differentiated resides in the base ($x$)
- [7] rather than a polynomial/power-rule algebraic form

## Step 1: Definition of base e (Fact: The number e is chosen as the unique base where the tangent slope of e^x at x = 0 equals 1.)
Broadly (hunch): The slope of 2^x at x = 0 is about 0.69, and for 3^x it is about 1.10. For what slope was the number e chosen between them? Options: (1) A slope of 0.5 (2) A slope of 1 (3) A slope of 2
Learner guessed: (2) A slope of 1
Broadly (teaching): A slope of 1 is the exact value. The number e is chosen as the unique base where the tangent slope of e^x at x = 0 equals 1. Between base 2 and base 3, exactly one base makes the initial rate of change equal the initial height.
  - Compare the slopes at x = 0: The curve 2^x has a slope around 0.69 at x = 0, while 3^x has a slope around 1.10.
  - Find the cleanest benchmark: Because the slope grows smoothly as the base increases, one base in between must give a slope of exactly 1.
  - Define e by this slope: Mathematicians define e as that unique base, giving e^x a tangent slope of 1 at x = 0.
Broadly (check): At x = 0, the height of e^x is 1, and its slope is 1. If the slope of any exponential curve at any point equals its height times its slope at x = 0, what is the slope of e^x at height 5?
  (1) 25 [wrong idea: Thinking the slope grows as the square of the height]
  (2) 5 [right]
  (3) 1 [wrong idea: Confusing the slope at x = 0 with a constant slope everywhere]
Learner picked: (2) 5, gut: sure (thinking: If the rule stated is that slope equals height times slope at x = 0, and that slope is 1, then height 5 times 1 gives 5.)
Broadly (verdict it): That's it. At height 5, the slope is 5 times 1, which is 5.

## Step 2: Derivative of e^x (Fact: Because the slope of e^x at any point equals its height times its slope at x = 0, the derivative of e^x is e^x times 1, which is e^x.)
Broadly (hunch): If an exponential function's slope at x = 0 is 1, how does its rate of growth at any other point compare to its current height? Options: (1) It equals its height (2) It equals half its height (3) It equals 1
Learner guessed: (1) It equals its height
Broadly (teaching): You thought its rate of growth equals something other than its height at any point. Because the slope of e^x at any point equals its height times its slope at x = 0, the derivative of e^x is e^x times 1, which is e^x. Multiplying the current height e^x by the initial slope 1 leaves the value unchanged as e^x.
  - The multiplier rule: For any exponential curve, the slope at any point equals its height times its slope at x = 0.
  - Applying base e: The base e was chosen so that its slope at x = 0 is exactly 1.
Broadly (check): At x = 4, the height of the curve is e^4. What is the slope of the curve at that exact point?
  (1) The slope is e^4. [right]
  (2) The slope is 4. [wrong idea: slope is the exponent itself]
  (3) The slope is 4*e^3. [wrong idea: power rule misapplied to exponential base]
Learner picked: (3) The slope is 4*e^3., gut: sure (thinking: By the power rule, you bring the power down in front and decrease the exponent by 1, so for e^4 at x = 4 the derivative is 4*e^3.)
Broadly (verdict notquite): That treats e^x like a polynomial using the power rule. For an exponential curve, the slope is height times 1, giving e^4.
  [wrong idea: power rule misapplied to exponential base]
Broadly (contrast): At x = 1, the curve e^x reaches a height of e^1. What is its slope at this point?
  (1) The slope is 1.
  (2) The slope is 0.
  (3) The slope is e. [right]
Learner picked: (3) The slope is e. (thinking: Well, with my power rule idea, 1 * e^(1 - 1) = 1 * e^0 = 1, but the explanation says power rule is only when the base is a variable, and that the slope just matches the height. The height at x = 1 is e, so the slope must be e.)
Broadly (fix): The power rule only works when the base is a variable and the exponent is a constant number. Because e^x is an exponential curve with a slope of 1 at x = 0, its slope at any point simply matches its height, which is e. [wrong idea broke]

Detour: stepping down from Derivative of e^x to Powers versus exponentials (missing: difference between power rule for x^n and exponential rule for b^x)

## Step 3: Powers versus exponentials (Fact: The power rule applies only when the variable is in the base, whereas an exponential function places the variable in the exponent.)
Broadly (hunch): In the expression 2^x, is x the base or the exponent? Options: (1) The base (2) The exponent
Learner guessed: (2) The exponent
Broadly (teaching): In 2^x, x is indeed the exponent sitting up top. The power rule applies only when the variable is in the base, whereas an exponential function places the variable in the exponent. Bringing down a power works only for a fixed number in the exponent, not when the exponent itself is changing.
  - Spot the power function: In an expression like x^3, the variable x sits at the bottom as the base, while the power 3 stays fixed.
  - Spot the exponential function: In an expression like 3^x or e^x, the base is a fixed number, while the variable x sits up in the exponent.
  - Keep the power rule where it belongs: The power rule multiplies by the power and subtracts 1 only when a variable base is raised to a fixed constant number.
Broadly (check): Which of these expressions can be differentiated using the power rule?
  (1) The function x^5, because the variable is in the base. [right]
  (2) The function e^x, because e is a letter. [wrong idea: Confusing base e with variable x]
  (3) The function 5^x, because any expression with a power counts as an exponential where the power rule applies. [wrong idea: Treating any expression with a power as an exponential]
Learner picked: (2) The function e^x, because e is a letter., gut: sure (thinking: The power rule is what applies to powers like e^x where you bring down the power, so e^x definitely uses the power rule.)
Broadly (verdict notquite): The letter e stands for a fixed number, around 2.718, while the variable sits in the exponent. That makes it an exponential curve, where the power rule does not work.
  [wrong idea: Confusing base e with variable x]
Broadly (contrast): What is the derivative of the constant e² with respect to x?
  (1) It is e².
  (2) It is 0. [right]
  (3) It is 2e.
Learner picked: (3) It is 2e. (thinking: If you take the derivative of e², by the power rule you bring down the 2 and reduce the power to 1, giving 2e.)
Broadly (fix): The letter e is a fixed constant, around 2.718, not a variable like x. Because e² does not change when x changes, its rate of change is 0 rather than 2e. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 4: Powers versus exponentials (another go at the same Fact) (Fact: The power rule applies only when the variable is in the base, whereas an exponential function places the variable in the exponent.)
Broadly (re-teach, angle: contrasting-case) [another contrast: the wrong idea is deep]
Broadly (teaching): Letters often mark variables in algebra, so treating e like an x feels natural. But e is a fixed number like 2 or 3, not an input that changes. The power rule applies only when the variable is in the base, whereas an exponential function places the variable in the exponent. The power rule comes from multiplying out changing bases, which breaks completely when the base is a constant number and the exponent is the part that changes.
  - Compare what changes in x^5 versus 5^x: In x^5, the base changes with every step along the horizontal axis, while the exponent 5 never budges. In 5^x, the base 5 never moves, while the exponent x changes at every point.
  - See where the power rule actually works: The power rule was built strictly for changing bases like x^5, letting you bring down the fixed exponent 5. It cannot run on 5^x because the top number is not a fixed power being repeated.
  - Recognize e as a fixed number: The letter e is just a specific constant, about 2.718. That puts e^x in the exact same family as 5^x, with a fixed number below and the changing variable x up top.
Broadly (check): Consider the functions f(x) = x^7 and g(x) = 7^x. Why can you use the power rule on f(x) but not on g(x)?
  (1) Because f(x) has a variable letter, while g(x) uses only standard numbers. [wrong idea: Confusing base e with variable x]
  (2) Because f(x) has the variable in the base, while g(x) has the variable in the exponent. [right]
Learner picked: (2) Because f(x) has the variable in the base, while g(x) has the variable in the exponent., gut: sure (thinking: The explanation makes it pretty clear: in x^7 the variable is on the bottom as the base, but in 7^x the variable is up in the exponent.)
Broadly (verdict it): The power rule requires the varying input to sit at the base under a fixed number.

## Step 5: Powers versus exponentials (Fact: You cannot bring down the power on an exponential expression because the exponent is changing while the base stays fixed.)
Broadly (hunch): If you apply the power rule to differentiate 3^x, what formula do you end up with? Options: (1) x * 3^(x-1) (2) 3^x (3) 3 * x^2
Learner guessed: (1) x * 3^(x-1)
Broadly (teaching): Bringing the power down would give x * 3^(x-1). That move only works when the exponent stays constant, not when it changes. You cannot bring down the power on an exponential expression because the exponent is changing while the base stays fixed. The power rule was derived assuming the exponent is a fixed constant number, but in an exponential expression the exponent varies at every step.
  - The fixed exponent assumption: The rule bringing a power to the front comes from multiplying repeated copies of a changing base, with a fixed count of factors.
  - What changes in an exponential: In 3^x or e^x, the base never changes, but the number of factors grows continuously with x.
Broadly (check): Why does bringing down the exponent fail when finding the rate of change for 5^x?
  (1) Because the base 5 is a number rather than an algebraic variable. [wrong idea: base-must-be-a-variable-letter]
  (2) Because exponential curves do not have a defined slope at each point. [wrong idea: exponential-has-no-slope]
  (3) Because the exponent is changing while the base stays fixed. [right]
Learner picked: (3) Because the exponent is changing while the base stays fixed., gut: sure (thinking: The explanation just pointed out that the power rule fails on 5^x because the exponent x is varying while the base 5 stays constant, so you can't just bring down the power.)
Broadly (verdict it): That's it. Bringing down the power assumes the exponent is a fixed constant, which is not true for 5^x.

Back from the detour through Powers versus exponentials

## Step 6: Derivative of e^x (another go at the same Fact) (Fact: Because the slope of e^x at any point equals its height times its slope at x = 0, the derivative of e^x is e^x times 1, which is e^x.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): If the slope at x = 0 is 1, the curve grows at a rate that matches its height at every other point too. Because the slope of e^x at any point equals its height times its slope at x = 0, the derivative of e^x is e^x times 1, which is e^x. For any exponential curve, the slope is the height multiplied by its slope at x = 0, and for base e that starting multiplier is 1.
  - Pick a point on the curve: Look at the point where x = 2. The height of the curve there is e^2, which is about 7.39.
  - Recall the starting slope: At x = 0, the height is e^0 = 1, and base e was chosen so its slope at x = 0 is exactly 1.
  - Multiply height by the starting slope: The slope at x = 2 equals the height times the slope at x = 0: 7.39 * 1 = 7.39. That is e^2 * 1 = e^2.
  - State the rule for every x: Because multiplying by 1 leaves any number unchanged, the slope at any x is simply e^x * 1 = e^x.
Broadly (check): At x = 3, the height of the curve is e^3 (about 20.09). What is the slope of the curve at x = 3?
  (1) The slope is 3 * e^2, because you bring down the power 3 and subtract 1. [wrong idea: power rule misapplied to exponential base]
  (2) The slope is e^3, because the height is multiplied by the starting slope of 1. [right]
  (3) The slope is 1, because the slope at x = 0 stays the same everywhere along the curve. [wrong idea: starting slope remains constant everywhere]
Learner picked: (2) The slope is e^3, because the height is multiplied by the starting slope of 1., gut: sure (thinking: Since we established that the power rule doesn't work when the variable is in the exponent, bringing down the 3 to get 3*e^2 is out. The slope just equals height times the slope at 0, so e^3 * 1 = e^3.)
Broadly (verdict it): That is it. Multiplying the height e^3 by the slope at x = 0 (which is 1) gives e^3.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The power rule doesn't work for e^x because the variable is up in the exponent while e is just a fixed number. For any exponential curve, the slope at any point is just its height times whatever its slope was at x = 0. Since base e is specifically defined so its slope at x = 0 is 1, multiplying its height e^x by 1 just gives back e^x.
Broadly: You tied every piece together cleanly, from why the variable being in the exponent rules out the power rule to how setting the slope at zero to 1 leaves the height unchanged. That is the whole argument from start to finish.
  [landed]

## Close
Broadly: You saw that an exponential curve grows at a rate set purely by its own height, so picking the base whose starting slope is 1 makes its slope match its height everywhere. That exact match means anytime you need a rate of change proportional to the amount you already have, e^x is the natural language to write it in.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 1,
      "note": "The question asks what slope was chosen 'between them' (referring to 0.69 and 1.10), and 1 is the only option between those two numbers."
    }
  ],
  "echoAccepted": [
    {
      "step": 5,
      "note": "The correct option 'Because the exponent is changing while the base stays fixed' is a verbatim echo of the teaching text."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly retaught the difference between powers and exponentials using a contrasting case between x^5 and 5^x.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly retaught the derivative of e^x using a concrete worked example with numbers at x = 2.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly successfully detected and dismantled the learner's power-rule misconception by detouring into the structural difference between variable bases and variable exponents. This detour allowed the learner to cleanly explain why the derivative of e^x matches its height."
}

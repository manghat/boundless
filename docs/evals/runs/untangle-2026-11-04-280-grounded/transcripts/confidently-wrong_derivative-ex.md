Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: Say the curve 2ˣ doubles in height from one point to another. What happens to its slope? Options: (1) The slope stays the same. (2) The slope doubles. (3) The slope quadruples.
  Learner chose: The slope stays the same. (wrong) Thinking: Since the power rule means the derivative depends on x times the base to x-1, doubling the height doesn't automatically double the slope—it's not just proportional to the function itself.
- Q: At x = 0, what is the slope of the curve eˣ? Options: (1) 1 (2) 0 (3) About 2.718
  Learner chose: 0 (wrong) Thinking: Using the power rule, the derivative is x*e^(x-1). When x is 0, 0 times anything is 0, so the slope must be 0.

## Route
1. The Power Rule Scope (detour): The power rule only applies to a variable base raised to a constant power, not to a constant base raised to a variable power. [page 7]
2. Exponential Slopes: For any exponential curve bˣ, the slope at any point is a fixed multiplier times the height bˣ. [page 2] | The multiplier connecting an exponential curve's slope to its height is its slope at x = 0. [page 3, exact]
3. The Base e: The number e is defined as the unique base where the slope of the curve at (0, 1) equals 1. [page 6, exact]
4. Derivative of eˣ: Because the slope multiplier for e is 1, the slope of eˣ at every point equals its height eˣ. [page 4, exact]

## Sources
[1] 3.2 The Derivative as a Function - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] stackexchange.com (https://math.stackexchange.com/questions/3687662/understanding-the-proof-of-derivative-of-exponential-function)
[4] Differentiation of e to the Power x - Formula, Proof, Examples (https://www.cuemath.com/calculus/differentiation-of-e-to-the-power-x/)
[5] stackexchange.com (https://math.stackexchange.com/questions/359023/using-the-limit-definition-to-find-the-derivative-of-ex)
[6] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[7] stewartcalculus.com (https://www.stewartcalculus.com/_update/17/scalcet8_chapter_3.pdf)
[8] Logarithmic Differentiation: Steps and Examples (x^x) | Calcist (https://www.calcist.com/guides/logarithmic-differentiation/)
[9] Differentiation Rules | MathSphere Calculus (https://mathsphere-calculus.netlify.app/calculus/volume-1/chapter-3/section-3-3/)
- [1] **Definition of the Derivative Function:**
- [2][3] For $f(x) = b^x$ (or $a^x$)
- [2][4] $$f'(x) = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h} = \lim_{h \to 0} \frac{b^x b^h - b^x}{h} = b^x \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [3] $$\lim_{h \to 0} \frac{a^h - 1}{h} = f'(0)$$
- [2][5][6] The number $e$ is defined geometrically/analytically as the unique base such that the slope of the tangent line at $(0, 1)$ equals $1$
- [4][5] $$\lim_{h \to 0} \frac{e^h - 1}{h} = 1$$
- [4] $$\frac{d}{dx}(e^x) = e^x \lim_{h \to 0} \frac{e^h - 1}{h} = e^x \cdot 1 = e^x$$
- [6] The exponential function $\exp(x)$ is defined by two initial conditions
- [6] Its value for argument $0$ is $1$ ($\exp(0) = 1$)
- [6] It is its own derivative
- [6] The slope of the curve at $x = 0$ is $1$
- [6] Furthermore, at any point $x$, the tangent line to the curve $y = \exp(x)$ hits $0$ (the $x$-axis) at $x - 1$
- [4] $$f'(x) = (\ln a) a^x$$
- [4] $$f'(x) = (\ln e) e^x$$
- [4] Since $\ln e = 1$
- [4] $$f'(x) = 1 \cdot e^x = e^x$$
- [4] $$\frac{d^n}{dx^n}(e^x) = e^x$$
- [7] *"You should distinguish carefully between the Power Rule $\{(x^n)' = n x^{n-1}\}$, where the base is variable and the exponent is constant, and the rule for differentiating exponential functions $\{(b^x)' = b^x \ln b\}$, where the base is constant and the exponent is variable."*
- [7] $\frac{d}{dx}[b^n] = 0$ *(Constant base, constant exponent; $b$ and $n$ are constants)*
- [7] $\frac{d}{dx}[f(x)]^n = n[f(x)]^{n-1} f'(x)$ *(Variable base, constant exponent)*
- [7] $\frac{d}{dx}[b^{g(x)}] = b^{g(x)}(\ln b)g'(x)$ *(Constant base, variable exponent)*
- [7] $\frac{d}{dx}[f(x)]^{g(x)}$ *(Variable base, variable exponent; requires logarithmic differentiation)*
- [8] **The Power Rule:** Applies to a *variable base, constant exponent* ($x^n$)
- [8] **The Exponential Rule:** Applies to a *constant base, variable exponent* ($a^x$ or $e^x$)
- [8] Neither rule alone applies when both base and exponent are variables ($x^x$), which instead requires logarithmic differentiation
- [9] *"Applying the Power Rule to expressions like $a^x$ (a fixed base with variable exponent) — the Power Rule only applies to a VARIABLE base with a constant exponent."*
- [9] The Power Rule requires a variable raised to a fixed power, not a fixed base raised to a variable."*

## Step 1: Exponential Slopes (Fact: For any exponential curve bˣ, the slope at any point is a fixed multiplier times the height bˣ.)
Broadly (hunch): Say an exponential curve grows to three times its height. What happens to its slope there? Options: (1) It stays the same (2) It triples (3) It increases by three
Learner guessed: (1) It stays the same
Broadly (teaching): When a curve grows steeper as it climbs, its slope does not stay the same. For any exponential curve bˣ, the slope at any point is a fixed multiplier times the height bˣ. Scaling the height bˣ by any amount scales the steepness over every tiny step by that same amount.
  - Steepness scales with height: A curve that doubles in value every step also climbs twice as many units across the next tiny horizontal step.
  - The fixed ratio: Because the rise across a tiny step is always a set fraction of the current height, dividing that rise by the step gives a slope proportional to bˣ.
  - One multiplier per base: The base b sets this fixed multiplier once and for all: triple the height, and you triple the slope.
Broadly (check): A colony of bacteria grows as an exponential curve. When the colony size reaches 500, its growth rate is 35 new bacteria per hour. What is its growth rate when the colony size reaches 1,500?
  (1) 35 new bacteria per hour, because the hourly growth pace remains constant. [wrong idea: linear rate intuition]
  (2) 105 new bacteria per hour, because tripling the population triples the growth rate. [right]
  (3) 1,035 new bacteria per hour, because 1,000 bacteria were added to the previous rate. [wrong idea: additive offset intuition]
Learner picked: (1) 35 new bacteria per hour, because the hourly growth pace remains constant., gut: sure (thinking: The power rule derivative x*b^(x-1) depends specifically on the input x, not just the population height, so the growth pace doesn't just triple just because the count hit 1,500.)
Broadly (verdict notquite): In an exponential curve, the rate changes as the amount changes. A larger population adds more individuals in the same amount of time.
  [wrong idea: linear rate intuition]
Broadly (contrast): A bank account earns compound interest, so its balance grows as an exponential curve. As the balance climbs from $100 to $10,000, what happens to the dollar amount of interest added each day?
  (1) It gets larger each day as the balance grows. [right]
  (2) It stays the same dollar amount each day.
  (3) It gets smaller each day as the balance grows.
Learner picked: (1) It gets larger each day as the balance grows. (thinking: Well, interest definitely gives you more money when you have $10,000 than when you have $100. Plus, as time x increases, x*b^(x-1) gets bigger too, so the rate obviously gets larger.)
Broadly (fix): A flat growth rate belongs to a straight line, not an exponential curve. Because interest is earned on the current balance, a larger balance produces more new dollars each day. [wrong idea broke]

Detour: stepping down from Exponential Slopes to The Power Rule Scope (missing: power rule applies to variable bases, not variable exponents)

## Step 2: The Power Rule Scope (Fact: The power rule only applies to a variable base raised to a constant power, not to a constant base raised to a variable power.)
Broadly (hunch): Consider the expression 2ˣ. Can you find its rate of change using the power rule x · 2ˣ⁻¹? Options: (1) Yes, the power rule works for any exponent (2) No, the power rule requires the base to be the variable (3) Only when x is a whole number
Learner guessed: (1) Yes, the power rule works for any exponent
Broadly (teaching): You might expect the power rule to handle any expression with a power, including 2ˣ. The power rule only applies to a variable base raised to a constant power, not to a constant base raised to a variable power. The power rule relies on the exponent staying fixed while the base changes, but an exponential expression changes its exponent while keeping the base fixed.
  - Look at where the variable sits: In a power like x³, the base x varies while the power 3 stays the same, which is where bringing the power down works.
  - Compare it to an exponential expression: In 2ˣ, the base 2 is a fixed number while the exponent x changes as you move along the curve.
  - Recognize the two different setups: Because swapping which part changes completely alters how the values grow, a fixed base with a changing exponent requires its own rule.
Broadly (check): Which of these expressions can you differentiate using the power rule?
  (1) 7ˣ, because the power x comes down as a multiplier. [wrong idea: constant base with variable power]
  (2) x⁷, because the base varies and the power is a fixed number. [right]
  (3) Both x⁷ and 7ˣ, because both expressions have a base and an exponent. [wrong idea: any power expression fits the rule]
Learner picked: (3) Both x⁷ and 7ˣ, because both expressions have a base and an exponent., gut: sure (thinking: The power rule is for anything with an exponent—you just bring the power down out front and subtract 1. Both of these have a base and an exponent, so the power rule applies to both.)
Broadly (verdict notquite): Having an exponent is not enough. The power rule only applies when the base changes and the exponent stays constant.
  [wrong idea: any power expression fits the rule]
Broadly (contrast): At x = 0, the curve 2ˣ has a slope of about 0.693. What slope does the power rule predict for 2ˣ at x = 0?
  (1) A slope of 0 [right]
  (2) A slope of 0.693
  (3) A slope of 1
Learner picked: (1) A slope of 0 (thinking: Well, if you plug x = 0 into x · 2^(x-1), you get 0 · 2^(-1), which equals 0.)
Broadly (fix): The power rule treats the exponent as a multiplier out front, predicting a slope of 0 · 2⁻¹ = 0 at the start. In real life, the curve 2ˣ is already slanting upward at x = 0, so the power rule gives the wrong answer. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 3: The Power Rule Scope (another go at the same Fact) (Fact: The power rule only applies to a variable base raised to a constant power, not to a constant base raised to a variable power.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Why does the power rule work on x⁴, but fail on 4ˣ?
Learner: Because in x⁴ the variable is the base and the exponent stays a fixed number, but in 4ˣ the variable is up in the exponent., gut: think-so (thinking: I guess plugging in 0 gave 0 when the actual slope wasn't 0 at all. So the rule only works when x is the base and the power is a constant number.)
Broadly (verdict it): You nailed the difference: the power rule demands a changing base under a fixed exponent. When the variable moves up into the power itself, a different rule has to take over.
  [held: The power rule requires the base to be the variable and the exponent to be a constant number.; Exponential terms like 4ˣ have the variable in the exponent, so the power rule fails on them.]

Back from the detour through The Power Rule Scope

## Step 4: Exponential Slopes (another go at the same Fact) (Fact: For any exponential curve bˣ, the slope at any point is a fixed multiplier times the height bˣ.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You thought the slope might stay the same as an exponential curve grows taller. Now that we know the power rule does not apply to an exponential curve like 2ˣ, let's watch the actual numbers across a tiny step. For any exponential curve bˣ, the slope at any point is a fixed multiplier times the height bˣ. Climbing across a tiny step adds an extra amount that is always a set fraction of the height you started from.
  - Check the slope at height 10: Take a curve whose value doubles every unit of time. At height 10, nudging time forward by 0.001 units raises the height to about 10.00693, an increase of 0.00693. Dividing that rise of 0.00693 by the step of 0.001 gives a slope of about 6.93, which is 0.693 times 10.
  - Triple the height to 30: Now look at the exact same curve when it reaches a height of 30. Nudging forward by that same 0.001 step raises the height to about 30.02080, an increase of 0.02080.
  - Compare the two slopes: Dividing the new rise of 0.02080 by 0.001 gives a slope of 20.80. That is about 3 times the earlier slope of 6.93, matching 0.693 times 30.
Broadly (check): An exponential curve has a height of 40 and a slope of 8 at one point. Later on, the curve climbs to a height of 120. What is its slope at that point?
  (1) 8, because the slope of a curve does not change as the height increases. [wrong idea: linear rate intuition]
  (2) 88, because the height increased by 80 so the slope increases by 80. [wrong idea: additive scaling]
  (3) 24, because tripling the height from 40 to 120 also triples the slope. [right]
Learner picked: (3) 24, because tripling the height from 40 to 120 also triples the slope., gut: sure (thinking: Since the power rule doesn't work here and the slope is just a fixed multiplier times the height, if the height triples from 40 to 120, the slope has to triple from 8 to 24.)
Broadly (verdict it): That's it. For any exponential curve, the slope is a fixed multiplier times the height, so tripling the height triples the slope.

## Step 5: Exponential Slopes (Fact: The multiplier connecting an exponential curve's slope to its height is its slope at x = 0.)
Broadly (hunch): Since slope = (multiplier) · (height) everywhere and height is 1 at x = 0, what must the multiplier equal? Options: (1) The slope at x = 0 (2) Always 1 (3) 0
Learner guessed: (1) The slope at x = 0
Broadly (teaching): You noticed that at x = 0 the height is 1, so the multiplier and the slope there have to match. The multiplier connecting an exponential curve's slope to its height is its slope at x = 0. At x = 0 the height b⁰ is 1, so multiplying the height by the multiplier simply leaves the slope at x = 0.
  - Check the relationship at x = 0: For any exponential curve bˣ, the slope at any point equals (multiplier) · (height).
  - Substitute the height at that starting point: Every exponential curve bˣ passes through (0, 1), meaning its height at x = 0 is 1. Substituting 1 for height gives slope at x = 0 = (multiplier) · 1.
Broadly (check): Suppose an exponential curve has a slope of 0.693 at the point (0, 1). What is its slope when it reaches a height of 10?
  (1) 10.693, by adding the slope at x = 0 to the new height. [wrong idea: adding the starting slope instead of multiplying]
  (2) 6.93, because the slope at x = 0 is the multiplier that scales with height. [right]
  (3) 0.693, because the initial slope stays the same everywhere along the curve. [wrong idea: linear growth intuition where slope is constant]
Learner picked: (2) 6.93, because the slope at x = 0 is the multiplier that scales with height., gut: sure (thinking: Since the multiplier is the slope at x = 0, which is 0.693, and slope equals multiplier times height, at height 10 the slope is 0.693 * 10 = 6.93.)
Broadly (verdict it): The slope at (0, 1) is the multiplier itself. Multiplying the height of 10 by 0.693 gives 6.93.

## Step 6: The Base e (Fact: The number e is defined as the unique base where the slope of the curve at (0, 1) equals 1.)
Broadly (hunch): Out of all exponential bases bˣ, what makes the special base e unique when it crosses the y-axis at (0, 1)? Options: (1) Its slope is 1 (2) Its slope is 0 (3) Its slope is e
Learner guessed: (1) Its slope is 1
Broadly (teaching): You noticed the key property: the slope is 1 right as it crosses the axis. The number e is defined as the unique base where the slope of the curve at (0, 1) equals 1. Smaller bases have a slope under 1 at (0, 1) while larger bases have a slope over 1, leaving exactly one base whose slope matches 1.
  - Compare bases at the axis: Every curve bˣ crosses the y-axis at (0, 1). The curve 2ˣ crosses with a slope near 0.693, while 3ˣ crosses more steeply with a slope near 1.099.
  - Tune the base: Because the slope at (0, 1) grows smoothly as the base increases, there is one base between 2 and 3 where the slope is exactly 1. We name that base e.
Broadly (check): If you graph the curve 2.5ˣ, what must be true about its slope at the point (0, 1)?
  (1) Its slope is greater than 1, because 2.5 is larger than 2. [wrong idea: Thinking any base between 2 and 3 has a slope greater than 1]
  (2) Its slope is less than 1, because 2.5 is smaller than e. [right]
  (3) Its slope is exactly 1, because every exponential curve has a slope of 1 at (0, 1). [wrong idea: Confusing the y-value of the intercept with the slope]
Learner picked: (2) Its slope is less than 1, because 2.5 is smaller than e., gut: sure (thinking: Since e is around 2.718 and that's where the slope at (0, 1) is exactly 1, 2.5 is smaller than e, so its slope must be less than 1.)
Broadly (verdict it): The slope reaches 1 only when the base reaches e, which is about 2.718. Because 2.5 is smaller than e, its slope at (0, 1) stays below 1.

## Step 7: Derivative of eˣ (Fact: Because the slope multiplier for e is 1, the slope of eˣ at every point equals its height eˣ.)
Broadly (hunch): If the slope multiplier for base e is 1, what is the derivative of eˣ at any point x? Options: (1) eˣ (2) x · eˣ⁻¹ (3) 1
Learner guessed: (1) eˣ
Broadly (teaching): eˣ it is: because the multiplier scales with height and for e that multiplier is 1, the slope and the height match everywhere. Because the slope multiplier for e is 1, the slope of eˣ at every point equals its height eˣ. The slope of an exponential curve is always its slope multiplier times its height, and for base e that multiplier is 1.
  - Combine the rule and the multiplier: For any base b, the slope at any point equals (multiplier) · bˣ.
  - Apply the multiplier for base e: Base e is defined so that its slope multiplier is 1, turning (multiplier) · eˣ directly into 1 · eˣ.
Broadly (check): At a certain point on the curve eˣ, the height is 15. What is the slope of the curve at that exact point?
  (1) 16, because the slope grows by 1 beyond the height. [wrong idea: adding base or linear growth shift]
  (2) 15, because the slope multiplier for e is 1. [right]
  (3) 1, because the multiplier for base e is always 1. [wrong idea: forgetting the multiplier applies to height]
Learner picked: (2) 15, because the slope multiplier for e is 1., gut: sure (thinking: Since the slope multiplier for base e is 1, the slope just equals 1 times the height, so at a height of 15 the slope has to be 15.)
Broadly (verdict it): That's it. At every point on eˣ, the slope equals 1 times the height.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope at any point is just a fixed multiplier times its height, and that multiplier is whatever the slope is at (0, 1). The number e is specially chosen so that its slope at (0, 1) is exactly 1. That means the multiplier is 1, so the slope at any point is just 1 times its height, which is eˣ.
Broadly: You tied every piece together, from how an exponential curve's slope scales with its height to why choosing base e makes that multiplier 1. Seeing that the slope everywhere just equals 1 times the height shows exactly why eˣ is its own derivative.
  [landed]

## Close
Broadly: You saw that every exponential curve grows with a slope tied to its height, and choosing e sets that scaling factor cleanly to 1 so the height and the slope are the exact same number. From here, you can see how this fixed multiplier shapes the chain rule whenever other formulas sit up in the exponent.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 5,
      "note": "The hunch prompt directly states that 'slope = (multiplier) · (height) everywhere and height is 1 at x = 0', making the substitution slope = multiplier · 1 that gives away the answer 'The slope at x = 0'."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly retaught exponential slopes using a numerical worked example with steps of 0.001 comparing heights 10 and 30, rather than the conceptual overview used initially.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The detour effectively dismantled the learner's initial misapplication of the power rule to exponential functions. Supported by concrete numerical examples, the learner successfully grasped how the base e yields a multiplier of 1, ultimately explaining the goal in their own words."
}

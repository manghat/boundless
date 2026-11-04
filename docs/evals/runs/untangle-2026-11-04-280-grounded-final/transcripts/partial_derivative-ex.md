Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you about one point on it? Options: (1) The total area trapped beneath the curve up to that point. (2) The height of the curve above the horizontal axis. (3) The steepness of the curve at that exact point.
  Learner chose: The steepness of the curve at that exact point. (right) Thinking: The derivative is about slope or steepness at a point.
- Q: Suppose a curve has a slope equal to twice its height everywhere. If its height triples, what happens to its slope? Options: (1) It triples in value. (2) It stays the same as before. (3) It increases by three.
  Learner chose: It triples in value. (right) Thinking: If the slope is always twice the height, then tripling the height should triple the slope too.
- Q: What is true about the slope of an exponential curve bˣ at any point? Options: (1) It is a fixed constant number along the entire curve. (2) It is equal to a fixed multiplier times the height at that point. (3) It is equal to the exponent times the base raised to one power less.
  Learner chose: It is equal to a fixed multiplier times the height at that point. (right) Thinking: Since exponential curves grow faster as they get higher, the slope should be proportional to the height.
- Q: Where on the curve bˣ can you read off its constant slope multiplier directly? Options: (1) From the slope of the curve at x = 0. (2) From the highest point the curve reaches. (3) From the slope of the curve at x = 1.
  Learner chose: From the slope of the curve at x = 1. (wrong) Thinking: Usually you plug in 1 to find the base or the multiplier directly.
- Q: What is the slope of the curve eˣ right at x = 0? Options: (1) Zero. (2) Exactly 1. (3) About 2.718.
  Learner chose: About 2.718. (wrong) Thinking: Since the base is e, which is about 2.718, I'd guess the slope or multiplier at that point is just the base itself, 2.718.

## Route
1. Derivative as Slope: The derivative of a function at a chosen input gives the slope of the line touching the graph there. | When a curve's slope is proportional to its height, multiplying its height by a number multiplies its slope by that same number.
2. Slope Multiplier at Zero: The slope of bˣ at any point equals bˣ times the slope of the curve at x = 0. [page 2]
3. The Special Base e: The number e is the unique base where the slope of eˣ at x = 0 equals 1. [page 1, exact]
4. Derivative of eˣ: Because the slope multiplier for base e is 1, the derivative of eˣ is eˣ times 1, which equals eˣ. [page 2]

## Sources
[1] utah.edu (https://www.math.utah.edu/course-videos/calculus1/the-derivative-of-ex/the-derivative-of-ex-prenotes.pdf)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] 3.2 The Derivative as a Function - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function)
[4] mit.edu (https://ocw.mit.edu/courses/res-18-001-calculus-fall-2023/mitres_18_001_f17_ch06.pdf)
[5] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
- [1] **Document:** *The Derivative of $e^x$*
- [1] For $y = 2^x$ at $x = 0$, the slope is approximately $0.693$
- [1] For $y = 3^x$ at $x = 0$, the slope is approximately $1.099$
- [1] $e$ is stated as the unique number between $2$ and $3$ such that the slope of the tangent line to $y = e^x$ at $x = 0$ equals $1$
- [1] $$\text{The number } e = 2.71828\dots \text{ is the unique positive real number such that } 1 = \lim_{h \to 0} \frac{e^h - 1}{h}$$
- [1] $$\frac{d}{dx}(e^x) = e^x$$
- [2][3] **Document / Section:** *Section 3.2: The Derivative as a Function* & *Section 3.9: Derivatives of Exponential and Logarithmic Functions*
- [3] $$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$
- [2] $$f'(x) = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h} = \lim_{h \to 0} \frac{b^x b^h - b^x}{h}$$
- [2] $$f'(x) = b^x \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [1][2] $$E'(0) = \lim_{h \to 0} \frac{e^h - 1}{h} = 1$$
- [1][2] Yields $E'(x) = e^x \cdot 1 = e^x$
- [4][5] **Document:** *RES.18-001 Calculus (f17), Chapter 6: Exponentials and Logarithms* (Prof. Gilbert Strang) & *18.013A Calculus with Applications*
- [4] Exponent addition rule: $b^{m+n} = (b^m)(b^n)$
- [4] Applied to slope calculations: the slope calculation uses $b^{x+h} = (b^x)(b^h)$
- [4] The fundamental equation defining exponential behavior is $\frac{dy}{dx} = y$
- [5] Its value at argument $0$ is $1$ ($\exp(0) = 1$)
- [5] It is its own derivative
- [5] Geometric consequence noted: at any point $x$, the tangent line to the curve $y = \exp(x)$ hits the horizontal axis ($y = 0$) at $x - 1$

## Step 1: Slope Multiplier at Zero (Fact: The slope of bˣ at any point equals bˣ times the slope of the curve at x = 0.)
Broadly (hunch): On the curve bˣ, at which input does the curve have height 1, making its slope equal the multiplier itself? Options: (1) At x = 0 (2) At x = 1 (3) At x = b
Learner guessed: (1) At x = 0
Broadly (teaching): At x = 0, any base raised to that power has height 1, so the slope there matches the multiplier exactly. The slope of bˣ at any point equals bˣ times the slope of the curve at x = 0. Every exponential curve has a slope proportional to its height, and at x = 0 its height is 1.
  - Check the height at zero: For any positive base b, b⁰ equals 1. The curve passes through (0, 1) every time.
  - Read off the multiplier: The slope everywhere is (multiplier) × (height). At x = 0, that means slope = (multiplier) × 1, so the slope at zero is the multiplier itself.
Broadly (check): Suppose the curve 2ˣ has a slope of about 0.693 at x = 0. What is the slope of 2ˣ at x = 3?
  (1) 8 plus 0.693, which is about 8.693 [wrong idea: adding the slope at zero to the height instead of multiplying]
  (2) 8 times 0.693, which is about 5.544 [right]
  (3) 0.693, matching its steepness at zero [wrong idea: thinking the slope stays constant at all points]
Learner picked: (2) 8 times 0.693, which is about 5.544, gut: think-so (thinking: The slope is the multiplier times the height, and at x = 3 the height is 2 cubed which is 8, so it's 8 times 0.693.)
Broadly (verdict it): That's it. The height at x = 3 is 2³ = 8, and the slope is that height times the slope at zero.

## Step 2: The Special Base e (Fact: The number e is the unique base where the slope of eˣ at x = 0 equals 1.)
Broadly (hunch): For 2ˣ, the slope at x = 0 is about 0.69, and for 3ˣ it is about 1.10. What slope at x = 0 defines the base e between them? Options: (1) Exactly 1 (2) About 2.72 (3) Exactly 0.5
Learner guessed: (1) Exactly 1
Broadly (teaching): A slope of exactly 1 at x = 0 is the defining property that picks out the number e. The number e is the unique base where the slope of eˣ at x = 0 equals 1. Between bases like 2 with slope under 1 and 3 with slope over 1, exactly one base makes the initial tangent line run at a 45-degree angle.
  - Compare the slopes at input zero: The curve 2ˣ crosses the vertical axis with a slope around 0.69, while 3ˣ crosses it steeper, with a slope around 1.10.
  - Pinpoint the base with unit slope: As the base grows continuously from 2 to 3, its slope at x = 0 rises smoothly through 1. The specific number that hits 1 exactly is called e, which is about 2.718.
Broadly (check): At x = 0, the height of eˣ is 1. How does the steepness of eˣ compare to its height at that point?
  (1) Its steepness is zero while its height is 1. [wrong idea: thinking exponential curves are flat at input zero]
  (2) Its steepness is about 2.718 times its height. [wrong idea: confusing the base value e with the slope at zero]
  (3) Its steepness equals its height exactly. [right]
Learner picked: (3) Its steepness equals its height exactly., gut: think-so (thinking: The teaching just said the slope at x = 0 is exactly 1, and the height is 1, so they equal each other.)
Broadly (verdict it): At x = 0, the height is 1 and the slope is 1. They match exactly.

## Step 3: Derivative of eˣ (Fact: Because the slope multiplier for base e is 1, the derivative of eˣ is eˣ times 1, which equals eˣ.)
Broadly (hunch): If the slope of an exponential curve is proportional to its height, how does the slope of eˣ compare to its value at any point? Options: (1) It equals the height eˣ (2) It is always 1 (3) It equals e times the height
Learner guessed: (1) It equals the height eˣ
Broadly (teaching): It does equal the height eˣ everywhere on the curve. Because the slope multiplier for base e is 1, the derivative of eˣ is eˣ times 1, which equals eˣ. Multiplying any curve's height by a slope multiplier of 1 leaves the height unchanged.
  - Apply the multiplier rule: For any base, the slope at each point is the slope at zero times the height.
  - Multiply by one: Since the slope of eˣ at zero is 1, its slope everywhere is 1 times eˣ.
Broadly (check): At input x = 2, the height of eˣ is e². What is its slope there?
  (1) It is 2 times e². [wrong idea: multiplying by the input instead of the multiplier]
  (2) It is 1, the slope at x = 0. [wrong idea: thinking slope is fixed at the value at zero]
  (3) It is e², matching its height. [right]
Learner picked: (3) It is e², matching its height., gut: think-so (thinking: The text said multiplying by 1 leaves the height unchanged, so the slope equals the height e².)
Broadly (verdict it): That's it. Multiplying the height e² by the slope multiplier 1 gives e².

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope at any point is just the height times the slope at x = 0. The number e is special because its slope at x = 0 is exactly 1. So when you find the derivative of eˣ, you just multiply the height eˣ by 1, which gives you eˣ.
Broadly: You tied the whole chain together cleanly, from the slope at zero setting the multiplier to multiplying eˣ by 1. That is the exact reason the derivative stays eˣ.
  [landed]

## Close
Broadly: You saw that an exponential curve's slope always scales with its height, and picking the base that has a slope of 1 at input zero makes its slope match its height everywhere. From here, any rate-of-change problem where growth depends directly on current size can be written simply with eˣ.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 2,
      "note": "The hunch asks what slope at x = 0 defines the base e between 0.69 and 1.10, but 'Exactly 1' is the only option between those two numbers."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly led the learner clearly through the connection between the slope at zero and the derivative of an exponential function. The learner grasped each step and provided a complete, well-reasoned final explanation."
}

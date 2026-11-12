Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative tell you about a curve at one point? Options: (1) The height of the curve above the horizontal axis. (2) The steepness or slope of the curve at that point. (3) The total area trapped beneath the curve up to that point.
  Learner chose: The steepness or slope of the curve at that point. (right) Thinking: I remember derivative means the slope or steepness at a point.
- Q: If a curve has a slope that equals its height at every point, what happens as it climbs higher? Options: (1) The curve becomes steeper in exact lockstep with its height. (2) The curve keeps the exact same steepness regardless of height. (3) The curve flattens out toward horizontal as it gets taller.
  Learner chose: The curve becomes steeper in exact lockstep with its height. (right) Thinking: If the slope equals the height, then as the height goes up, the slope has to go up too.
- Q: For any exponential curve bˣ, how does the slope at a point relate to the curve's height there? Options: (1) The slope depends only on the horizontal position, not the height. (2) The slope is the current height multiplied by a fixed constant. (3) The slope equals the power times the base raised to one power less.
  Learner chose: The slope is the current height multiplied by a fixed constant. (right) Thinking: For exponential curves, the slope is proportional to the height, so it's the height times some number.
- Q: What sets the size of the multiplier between height and slope for bˣ? Options: (1) A universal constant that is identical for every base. (2) The choice of the base number b. (3) The choice of the horizontal input x.
  Learner chose: A universal constant that is identical for every base. (wrong) Thinking: Since I think any base works the same way and e isn't really special, the multiplier must be the same universal constant for all bases.
- Q: What makes the number e unique among all possible exponential bases? Options: (1) It is the largest possible base that can model growth. (2) It is the only base whose slope multiplier is exactly 1. (3) It is the only base whose slope is zero at the vertical axis.
  Learner chose: I don't know Thinking: Wait, I thought all bases worked the same way and had the same constant, so I'm not really sure why e would be unique here.

## Route
1. Derivative as slope: The derivative of a curve at a point is the slope of the line touching it there. | A curve whose slope matches its height gets steeper in direct proportion to how high it climbs.
2. Exponential slope multiplier: The multiplier connecting an exponential curve's height to its slope depends entirely on the base b. [page 2]
3. The natural base e: The number e is chosen so that the tangent slope of eˣ at x = 0 is exactly 1. [page 1, exact]
4. Derivative of eˣ: Because the slope multiplier for base e is 1, the slope of eˣ at any point equals its height eˣ. [page 1]

## Sources
[1] utah.edu (https://www.math.utah.edu/course-videos/calculus1/the-derivative-of-ex/the-derivative-of-ex-postnotes.pdf)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] Ch. 3 Key Concepts - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-key-concepts)
[4] Derivative of the Exponential Function | Calculus I (https://courses.lumenlearning.com/calculus1/chapter/derivative-of-the-exponential-function/)
[5] openstax.org (https://openstax.org/books/calculus-volume-1/pages/6-7-integrals-exponential-functions-and-logarithms)
[6] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
- [1] **Page:** *The Derivative of $e^x$* (`math.utah.edu`)
- [1] Recall the slopes of the tangent lines to the graphs of $y = 2^x$ and $y = 3^x$ at $x = 0$ are approximately $0.693$ and $1.099$, respectively
- [1] $e$ is defined as the unique number between $2$ and $3$ such that the slope of the tangent line to the graph of $y = e^x$ at $x = 0$ is exactly $1$
- [1] $$1 = f'(0) = \lim_{h \to 0} \frac{f(0 + h) - f(0)}{h} = \lim_{h \to 0} \frac{e^h - 1}{h}$$
- [1] **Definition:** "The number $e = 2.71828\dots$ is the unique positive real number such that $1 = \lim_{h \to 0} \frac{e^h - 1}{h}$"
- [1] \end{aligned}$$
- [1] "The natural exponential function $f(x) = e^x$ is differentiable for all $x$, and $\frac{d}{dx}(e^x) = e^x$"
- [2] **Chapter / Section:** *3.9 Derivatives of Exponential and Logarithmic Functions*
- [3][4] The development assumes the exponential function $y = b^x$ ($b > 0$) is defined for every real number, continuous everywhere, and differentiable at $0$
- [2] $$f'(x) = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h} = \lim_{h \to 0} \frac{b^x b^h - b^x}{h}$$
- [2] $$= b^x \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [5] In *Section 6.7: Integrals, Exponential Functions, and Logarithms*, the text notes that defining $e$ via difference quotients leaves gaps regarding irrational exponents
- [5] It provides the alternative construction: define the natural logarithm as an integral, define $e$ via this integral, define the exponential function $\exp(x)$ as the inverse of $\ln(x)$, and derive its derivative using the inverse function rule / implicit differentiation
- [6] **Course:** *18.013A Calculus with Applications* / *18.01SC Single Variable Calculus*
- [6] "Its value for argument $0$ is $1$"
- [6] "And it is its own derivative"
- [6] At any point $x$, the tangent line to the curve $y = \exp(x)$ hits $0$ at $x - 1$"
- [6] Uses these two conditions and integration to build the power series for $\exp(x)$

## Step 1: Exponential slope multiplier (Fact: The multiplier connecting an exponential curve's height to its slope depends entirely on the base b.)
Broadly (hunch): When you pick a steeper base like 3 instead of 2 for bˣ, what happens to the slope multiplier? Options: (1) It stays the same for every base (2) It gets larger as the base gets larger (3) It drops closer to zero
Learner guessed: (1) It stays the same for every base
Broadly (teaching): You might expect every exponential base to share the same slope multiplier. In fact, changing the base directly changes that multiplier. The multiplier connecting an exponential curve's height to its slope depends entirely on the base b. At x = 0, every curve bˣ passes through height 1, so the multiplier must equal the slope of that specific base right at x = 0.
  - Every base starts at the same height: No matter what positive base b you choose, b⁰ is always 1. That means 2ˣ, 3ˣ, and 10ˣ all pass through the exact same point (0, 1).
  - Steeper bases climb faster at that start: Even though they share the point (0, 1), 3ˣ climbs faster away from 0 than 2ˣ does. Because it rises more sharply right at x = 0, its slope at that shared starting height of 1 is larger.
  - The starting slope sets the multiplier: Since the slope of bˣ is always its current height times its multiplier, look at height 1: the slope there must be 1 times the multiplier. That means the multiplier is simply the slope of bˣ at x = 0, which varies from one base to another.
Broadly (check): Suppose you compare the curve 2ˣ with the steeper curve 4ˣ. How does the slope multiplier for 4ˣ compare to the multiplier for 2ˣ?
  (1) The multiplier for 4ˣ is larger than the multiplier for 2ˣ. [right]
  (2) The multiplier for 4ˣ is the same as the multiplier for 2ˣ. [wrong idea: thinking all exponential bases share the exact same multiplier]
  (3) The multiplier for 4ˣ is smaller than the multiplier for 2ˣ. [wrong idea: thinking a steeper base needs a smaller multiplier to compensate]
Learner picked: (1) The multiplier for 4ˣ is larger than the multiplier for 2ˣ., gut: think-so (thinking: The text just said steeper bases climb faster and have a larger slope at the start, so a steeper base has a larger multiplier.)
Broadly (verdict it): That's it. At height 1, the steeper base 4 climbs faster than base 2, so its multiplier must be larger.

## Step 2: The natural base e (Fact: The number e is chosen so that the tangent slope of eˣ at x = 0 is exactly 1.)
Broadly (hunch): At x = 0, the curve 2ˣ has a slope around 0.69 and 3ˣ has a slope around 1.10. What base would give a slope of exactly 1? Options: (1) A base between 2 and 3 (2) A base less than 2 (3) A base greater than 3
Learner guessed: (1) A base between 2 and 3
Broadly (teaching): A base between 2 and 3 hits that slope. Because 2 gives a slope of 0.69 and 3 gives 1.10, the base that gives a slope of exactly 1 sits right between them. The number e is chosen so that the tangent slope of eˣ at x = 0 is exactly 1. Changing the base smoothly changes the curve's starting steepness, and e is defined as the exact base that makes that starting steepness 1.
  - Look at the slope at the starting point: Every exponential curve bˣ passes through the height 1 when x = 0, but different bases cross that point at different angles.
  - Compare the numbers: The curve 2ˣ crosses with a tangent slope near 0.69, which is too flat, while 3ˣ crosses with a slope near 1.10, which is too steep.
  - Define the target base: As you dial the base up from 2 to 3, the slope at x = 0 climbs smoothly from 0.69 to 1.10, passing 1 at approximately 2.718.
  - State the definition: Mathematicians name this exact base e: it is picked specifically so the tangent slope of eˣ at x = 0 equals 1.
Broadly (interactive): {"kind":"plot","title":"Tangent slope of bˣ at x = 0","caption":"Adjust the base b to reach a tangent slope of 1 at the crossing point.","description":"A plot showing an exponential curve crossing the y-axis at (0, 1) and its tangent line. A slider changes the base b from 2 to 3.","x":{"label":"x","min":-1.5,"max":1.5},"y":{"label":"y","min":0,"max":3},"params":[{"name":"b","label":"base b","min":2,"max":3,"step":0.05,"value":2,"unit":null,"contrast":false}],"curves":[{"expr":"b^x","label":"curve b^x","tone":"living","dashed":false},{"expr":"1 + ln(b)*x","label":"tangent line","tone":"ember","dashed":true}],"markers":[{"x":0,"y":1,"label":"(0, 1)","tone":"ink"}],"readouts":[{"label":"slope at x = 0","expr":"ln(b)","unit":null,"digits":2}]}
Broadly (check): At x = 0, every curve bˣ passes through height 1. For which base does the tangent line at x = 0 form a 45-degree angle with the horizontal axis?
  (1) The base e, because a slope of 1 rises 1 unit for every 1 unit across. [right]
  (2) The base 1, because the slope at x = 0 equals the base itself, so base 1 gives slope 1. [wrong idea: thinking the slope is the base itself]
  (3) The base 1, because a base of 1 matches a slope of 1. [wrong idea: thinking a base of 1 gives a slope of 1]
Learner picked: (1) The base e, because a slope of 1 rises 1 unit for every 1 unit across., gut: think-so (thinking: The lesson specifically defined base e as the one that has a slope of 1 at that starting point.)
Broadly (verdict it): That's it. A 45-degree line has a slope of 1, which is the exact tangent slope e is chosen to produce at x = 0.

## Step 3: Derivative of eˣ (Fact: Because the slope multiplier for base e is 1, the slope of eˣ at any point equals its height eˣ.)
Broadly (hunch): How does the slope of the curve eˣ at any point compare to the height of the curve at that same point? Options: (1) The slope equals the height (2) The slope is steeper than the height (3) The slope is constant regardless of height
Learner guessed: (1) The slope equals the height
Broadly (teaching): Your hunch that the slope equals the height is spot on. For base e, that relationship holds everywhere along the curve. Because the slope multiplier for base e is 1, the slope of eˣ at any point equals its height eˣ. The slope of any exponential curve bˣ is always its current height times its fixed base multiplier, and for e that multiplier is 1.
  - Every exponential curve scales its slope with height: For any base b, the slope at any x is always (multiplier) · bˣ.
  - Base e sets that scaling factor to one: Since e was chosen specifically so its slope multiplier is 1, the formula simplifies to 1 · eˣ.
Broadly (check): At x = 2, the curve eˣ reaches a height of roughly 7.39. What is the slope of the curve at that point?
  (1) Roughly 14.78, because you multiply the height by the input value 2. [wrong idea: multiplying by the input value x instead of using the base multiplier]
  (2) Roughly 7.39, because the slope matches the curve's height at every point. [right]
  (3) 1, because base e was defined to have a slope of 1. [wrong idea: thinking the slope remains 1 at all points instead of scaling with height]
Learner picked: (2) Roughly 7.39, because the slope matches the curve's height at every point., gut: think-so (thinking: The text says the slope matches the curve's height at every point, so it must be roughly 7.39.)
Broadly (verdict it): That's it. Because the multiplier is 1, the slope at any point equals 1 times the height there.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope is always its height multiplied by some number that depends on the base. We pick the base e specifically so that multiplier is 1 at x = 0. Since the multiplier is 1, the slope at any point is just 1 times the height, which means the derivative of eˣ is just eˣ.
Broadly: You tied the whole chain together: that every base has its own multiplier, and that e is chosen so that multiplier is 1, leaving the slope equal to the height everywhere. That is the complete reason.
  [landed]

## Close
Broadly: You saw that every exponential curve has a slope proportional to its height, and choosing the base e simply dials that multiplier to exactly 1. Next, we will look at what happens to that slope when something stretches or speeds up the exponent itself.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 2,
      "note": "By stating that '2ˣ has a slope around 0.69 and 3ˣ has a slope around 1.10', the prompt plainly implies that a slope of 1 corresponds to 'A base between 2 and 3'."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly structured the progression clearly from general exponential slope multipliers to the definition of e and the resulting derivative. The learner successfully grasped the core reasoning, answering checks correctly and synthesizing the full argument in the final explanation."
}

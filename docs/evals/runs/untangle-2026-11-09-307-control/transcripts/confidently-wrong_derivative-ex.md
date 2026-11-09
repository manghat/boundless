Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a chosen point? Options: (1) The height of the curve above the horizontal axis. (2) The steepness of the curve right at that point. (3) The space under the curve up to that point.
  Learner chose: The steepness of the curve right at that point. (right) Thinking: The derivative is just the slope or steepness at a point, like using the power rule to find the slope.
- Q: How do you calculate the exact slope of a curve at one point? Options: (1) Divide the height at that exact point by zero. (2) Find the average slope between the graph's start and end. (3) Measure slopes between two points as they get closer together.
  Learner chose: Measure slopes between two points as they get closer together. (right) Thinking: You take points closer and closer together to get the exact rate of change at that spot.
- Q: If an exponential curve doubles in height, what happens to its slope? Options: (1) The slope quadruples. (2) The slope doubles. (3) The slope stays the same.
  Learner chose: The slope doubles. (right) Thinking: Exponential curves grow proportionally, so if the height doubles, the steepness or slope doubles along with it.
- Q: For the curve b^x, what sets the slope at any point? Options: (1) A changing number that grows larger as x increases. (2) A fixed constant multiplier times the height b^x. (3) The exponent x multiplied by the height b^(x-1).
  Learner chose: The exponent x multiplied by the height b^(x-1). (wrong) Thinking: You bring the exponent down to the front and drop the power by one, so it should be x times b^(x-1).
- Q: Where on the curve b^x can you directly read off its slope multiplier? Options: (1) At x = 0, where the curve crosses height 1. (2) At x = 1, where the height equals b. (3) At infinitely large values of x.
  Learner chose: At x = 1, where the height equals b. (wrong) Thinking: Since the derivative is x times b^(x-1), when x = 1 the derivative is 1 times b^0, which is 1, so x = 1 is where everything simplifies.

## Route
1. Derivative as Slope: The derivative tells you the slope of the curve at a single point. | A curve's slope at one point is found by taking slopes across shrinking intervals.
2. Exponential Slope Proportionality: The derivative of b^x equals b^x multiplied by the limit of (b^h - 1)/h as h approaches 0. [page 1, exact] | The derivative of b^x is always a constant number times b^x. [page 1]
3. The Natural Base e: For any exponential curve b^x, the constant multiplier in its derivative equals the slope of the curve at x = 0. [page 1] | The base e is chosen so that the limit of (e^h - 1)/h as h approaches 0 equals 1, making the derivative of e^x equal to e^x. [ungrounded]

## Sources
[1] berkeley.edu (https://math.berkeley.edu/~avizeff/calculus-I-F23/lecture-11.pdf)
[2] World Web Math: Euler's Magic Number (https://web.mit.edu/wwmath/calculus/differentiation/euler.html3)
[3] 3.1 Defining the Derivative - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative)
[4] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[5] 3.2 The Derivative as a Function - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-2-the-derivative-as-a-function)
[6] 4.5: The Derivative and Integral of the Exponential Function - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Supplemental_Modules_(Calculus)/Integral_Calculus/4%3A_Transcendental_Functions/4.5%3A_The_Derivative_and_Integral_of_the_Exponential_Function)
- [1][2] **Source:** *Lecture 11: exponentials and logarithms* (UC Berkeley Math) / *World Web Math: Euler's Magic Number* (MIT)
- [1] Let $b$ be any positive real number, and consider the function $f(x) = b^x$
- [1] $$\frac{d}{dx} b^x = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h}$$
- [1] $$\frac{d}{dx} b^x = b^x \cdot \lim_{h \to 0} \frac{b^h - 1}{h}$$
- [1] The limit $\lim_{h \to 0} \frac{b^h - 1}{h}$ does not depend on $x$; it equals $f'(0)$ and evaluates to some constant $c$ (which depends on $b$)
- [1] $$\frac{d}{dx} b^x = c \, b^x$$
- [3][4] **Source:** OpenStax *Calculus Volume 1*, Chapter 3: *Defining the Derivative* and *Derivatives of Exponential and Logarithmic Functions*
- [5] $$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$
- [6] **Source:** *4.5: The Derivative and Integral of the Exponential Function* (Larry Green, Lake Tahoe Community College / LibreTexts)
- [6] $$y = e^x \iff \ln(y) = x$$

## Step 1: Exponential Slope Proportionality (Fact: The derivative of b^x equals b^x multiplied by the limit of (b^h - 1)/h as h approaches 0.)
Broadly (hunch): When you factor b^x out of its derivative formula, what remains multiplied by b^x? Options: (1) A limit that depends only on the base b (2) The variable x multiplied by b (3) A term that shrinks to zero everywhere
Learner guessed: (2) The variable x multiplied by b
Broadly (teaching): You wondered if the leftover multiplier has the variable x multiplied by b. The derivative of b^x equals b^x multiplied by the limit of (b^h - 1)/h as h approaches 0. Factoring b^(x + h) into b^x * b^h lets you pull b^x completely outside the limit across the shrinking interval h.
  - Set up the slope over a gap h: The slope between two points spaced h apart is (b^(x + h) - b^x) / h.
  - Factor the top: Because b^(x + h) is b^x * b^h, the top rewrites to b^x * (b^h - 1).
  - Separate the parts: Dividing by h gives b^x * ((b^h - 1) / h), leaving b^x multiplied by whatever happens to that fraction as h approaches 0.
Broadly (check): In the multiplier (b^h - 1)/h as h approaches 0, what role does the input x play?
  (1) It sets the power of b inside the fraction before the gap h shrinks to zero. [wrong idea: confusing the power rule exponent with the limit term]
  (2) It plays no role at all, because x does not appear anywhere inside that limit. [right]
  (3) It changes the value of the limit as you move to different positions along the curve. [wrong idea: thinking x still influences the limit value]
Learner picked: (3) It changes the value of the limit as you move to different positions along the curve., gut: sure (thinking: The derivative has to change with x because the power rule brings x out front, so the multiplier or limit has to depend on where you are along x.)
Broadly (verdict notquite): The variable x is factored outside the limit entirely. Inside the limit, only the base b and the interval h appear.
  [wrong idea: thinking x still influences the limit value]
Broadly (contrast): Suppose you evaluate the limit of (2^h - 1)/h as h approaches 0 at x = 1, and then evaluate it again at x = 5. How do the two resulting numbers compare?
  (1) The second number is thirty-two times as large as the first.
  (2) They are the exact same number. [right]
  (3) The second number is five times as large as the first.
Learner picked: (2) They are the exact same number. (thinking: Wait, looking at the fraction (2^h - 1)/h, there literally is no x in it at all, so changing x doesn't change that fraction.)
Broadly (fix): The expression (2^h - 1)/h contains no x, so shifting from x = 1 to x = 5 cannot change the value of that limit. The changing position x belongs entirely to the factor 2^x in front. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Exponential Slope Proportionality (another go at the same Fact) (Fact: The derivative of b^x equals b^x multiplied by the limit of (b^h - 1)/h as h approaches 0.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Why does the fraction (b^h - 1) / h have no x in it after finding the slope?
Learner: Because you factor out b^x from the numerator when splitting b^(x + h) into b^x * b^h., gut: think-so (thinking: When you do b^(x+h) - b^x, that's b^x * b^h - b^x, so you can pull the b^x out in front and only (b^h - 1)/h is left.)
Broadly (verdict it): Pulling b^x entirely out of the numerator leaves the remaining fraction with no x in sight. That separation is what keeps the limit independent of your position on the curve.
  [held: Factoring b^x out of the numerator leaves only (b^h - 1) over h, completely separate from x.]

## Step 3: Exponential Slope Proportionality (Fact: The derivative of b^x is always a constant number times b^x.)
Broadly (hunch): How does the slope of b^x change as the curve rises? Options: (1) It stays directly proportional to the curve's height (2) It grows by adding a fixed constant at each step (3) It equals the exponent times the height
Learner guessed: (3) It equals the exponent times the height
Broadly (teaching): You might expect the exponent to multiply the height, but the input x does not act as a multiplier here. The derivative of b^x is always a constant number times b^x. The limit that forms the slope multiplier contains only the base b and no variable x.
  - Look at the slope expression: The slope of b^x at any point is b^x times the limit of (b^h - 1)/h as h approaches 0.
  - Check what changes with position: The limit expression uses only the fixed base b and the shrinking gap h, leaving no x anywhere in it.
  - Recognize the fixed multiplier: Because b is fixed, that limit evaluates to a single unchanging number for the entire curve.
Broadly (check): For the curve 2^x, how does the slope multiplier compare between x = 1 and x = 5?
  (1) It grows by a power of 2. [wrong idea: confusing the multiplier with the changing base power]
  (2) It is the exact same number. [right]
  (3) It is five times larger at x = 5. [wrong idea: thinking the multiplier scales with position x]
Learner picked: (3) It is five times larger at x = 5., gut: sure (thinking: The derivative has to bring the power out front like the power rule, so at x = 5 the multiplier out front is 5, which is five times bigger than at x = 1.)
Broadly (verdict notquite): The height 2^x grows along the curve, but the multiplier itself does not depend on x. It remains identical at both points.
  [wrong idea: thinking the multiplier scales with position x]
Broadly (contrast): At x = 0, the curve 2^x has a slope of about 0.693. What is the slope multiplier of 2^x at that point?
  (1) About 0.693 [right]
  (2) 1
  (3) 0
Learner picked: (3) 0 (thinking: If the derivative is x times 2^(x-1), then at x = 0, multiplying by x means multiplying by 0, so the multiplier should be 0.)
Broadly (fix): If the multiplier scaled with x, it would drop to 0 at x = 0, making the slope flat there. Because the multiplier is a fixed number for the whole curve, it stays around 0.693 everywhere. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 4: Exponential Slope Proportionality (another go at the same Fact) (Fact: The derivative of b^x is always a constant number times b^x.)
Broadly (re-teach, angle: contrasting-case) [another contrast: the wrong idea is deep]
Broadly (teaching): You're picturing bringing the power down to the front as a multiplier, so moving to a new position x would multiply by that position. Let's compare what happens when x is down in the base versus when x sits up in the exponent. The derivative of b^x is always a constant number times b^x. The position x appears solely in the height b^x, while the slope multiplier depends only on the fixed base b.
  - Look at a power curve: For a curve like x^3, the variable x sits at the bottom and the power is a fixed number. When you change x, the power rule brings that fixed number 3 out front, so the multiplier stays 3 while the power drops to x^2.
  - Look at an exponential curve: For a curve like 3^x, the roles are completely swapped: the number 3 sits at the bottom, and the variable x sits in the power. You cannot bring x out front, because x is the changing input, not a fixed power.
  - See what multiplies the height: Because x never comes down out front, the multiplier in front of 3^x has no x in it at all. The slope everywhere on the curve is just a single fixed constant multiplied by 3^x.
Broadly (check): Why does the curve 4^x keep the exact same slope multiplier everywhere along the curve, unlike x^4?
  (1) Because the base 4 is fixed, so the multiplier made from that base never changes with x. [right]
  (2) Because the changing position x is brought down in front to multiply the curve. [wrong idea: thinking the multiplier scales with position x]
Learner picked: (1) Because the base 4 is fixed, so the multiplier made from that base never changes with x., gut: think-so (thinking: Oh, so x is the exponent here, not the base, which means the power rule doesn't actually work because x can't just be pulled down out front. The multiplier has to be a fixed number based on 4.)
Broadly (verdict it): That's it. Since 4 is constant and x stays in the exponent, the slope multiplier never changes along the curve.

## Step 5: The Natural Base e (Fact: For any exponential curve b^x, the constant multiplier in its derivative equals the slope of the curve at x = 0.)
Broadly (hunch): At what point on the curve b^x does the slope equal the multiplier c itself? Options: (1) At x = 0 (2) At x = 1 (3) At x = b
Learner guessed: (1) At x = 0
Broadly (teaching): Looking at x = 0 is spot on. For any exponential curve b^x, the constant multiplier in its derivative equals the slope of the curve at x = 0. At x = 0, the curve's height b^0 is 1, so the slope formula c * b^0 leaves only c.
  - Check the height at zero: Every exponential curve b^x passes through the point (0, 1), because any base raised to the power 0 equals 1.
  - Multiply by the constant: The slope everywhere on b^x is c * b^x. Plugging in x = 0 gives c * 1, which equals c.
Broadly (check): Say you measure the steepness of 3^x right where it crosses the vertical axis, and find a slope of about 1.1. What is the slope of 3^x at x = 2?
  (1) About 9.9, because the multiplier 1.1 scales by the height of 9. [right]
  (2) About 2.2, because the slope multiplier doubles when the exponent is 2. [wrong idea: using the power rule with the exponent as a multiplier]
  (3) About 1.1, because the multiplier does not change along the curve. [wrong idea: forgetting to scale by the curve's height at the new point]
Learner picked: (1) About 9.9, because the multiplier 1.1 scales by the height of 9., gut: sure (thinking: The constant multiplier is 1.1 (the slope at x = 0), and since the slope is c times the height b^x, at x = 2 the height is 3^2 = 9, so the slope is 1.1 times 9, which is 9.9.)
Broadly (verdict it): At x = 2, the height is 3^2 = 9. Multiplying that height by the slope at zero gives 1.1 * 9 = 9.9.

## Step 6: The Natural Base e (Fact: The base e is chosen so that the limit of (e^h - 1)/h as h approaches 0 equals 1, making the derivative of e^x equal to e^x.)
Broadly (hunch): What base b gives an exponential curve whose slope at every point equals its height? Options: (1) A base called e (about 2.718) (2) The base 2 (3) The base 10
Learner guessed: (1) A base called e (about 2.718)
Broadly (teaching): A base called e (about 2.718) is indeed the base where the slope at every point equals the height. The base e is chosen so that the limit of (e^h - 1)/h as h approaches 0 equals 1, making the derivative of e^x equal to e^x. When the base makes the slope multiplier exactly 1, the derivative becomes 1 times the height.
  - Pick the slope at the start: Every exponential curve b^x has a slope equal to a fixed multiplier times its height, and that multiplier is the slope at x = 0.
  - Tune the multiplier to one: Base 2 has a slope at x = 0 of about 0.69, while base 3 has a slope of about 1.10. The number e is chosen right in between, so that the slope at x = 0 is exactly 1.
Broadly (check): If a curve b^x has a slope of exactly 1 at x = 0, what is its slope at a point where its height is 15?
  (1) 15, because the slope equals 1 times the height. [right]
  (2) 16, because the slope adds the base (about 2.7) to the height. [wrong idea: adding the base instead of multiplying by the multiplier]
  (3) 1, because the slope was set to 1 at the start. [wrong idea: thinking slope stays 1 everywhere]
Learner picked: (1) 15, because the slope equals 1 times the height., gut: sure (thinking: Since the constant multiplier is 1 (the slope at x = 0), the slope everywhere is just 1 times the height, so at height 15 the slope is 15.)
Broadly (verdict it): That's it. Since the multiplier is 1, the steepness at every point matches the height itself.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve like bˣ, the power rule doesn't apply because the variable x is in the power, not the base. When you set up the slope formula, you can pull bˣ out front, leaving a constant multiplier (the limit as h approaches 0 of (bʰ - 1)/h), which is just the slope at x = 0. The number e is specifically chosen so that this slope at x = 0 is exactly 1. Because the multiplier is 1, the slope at any point is just 1 times eˣ, which means the derivative of eˣ is eˣ.
Broadly: You tied every piece together, showing how factoring out bˣ leaves a constant slope multiplier that e turns into exactly 1. That captures cleanly why eˣ ends up as its own derivative.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope directly with its height, and that e is simply the special base picked to make that scaling factor 1. From here, you can see how multiplying the input, like in e^(2x), changes that steepness through the chain rule.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly re-taught that the slope multiplier is constant by contrasting a power curve like x^3 with an exponential curve like 3^x.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The teaching effectively dismantled the learner's persistent power-rule misconception by directly contrasting power functions with exponential functions. Consequently, the learner achieved a clear conceptual understanding of why the derivative of eˣ is eˣ."
}

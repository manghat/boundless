Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve measure at a chosen point? Options: (1) The total area trapped beneath the curve up to that point (2) The steepness or slope of the curve at that exact point (3) The height of the curve above the horizontal axis
  Learner chose: The height of the curve above the horizontal axis (wrong) Thinking: I think the derivative is just how high up the curve is at that spot.
- Q: How does the slope of b^x at any point relate to its slope at x = 0? Options: (1) It equals the height b^x multiplied by the slope at x = 0 (2) It equals the height b^x minus the initial slope (3) It equals the input x multiplied by the slope at x = 0
  Learner chose: I don't know Thinking: I really don't know, this is way over my head.
- Q: What is the slope of the curve e^x at the point where x = 0? Options: (1) It is equal to e, which is about 2.718 (2) It is exactly 1 (3) It is exactly 0
  Learner chose: It is exactly 1 (right) Thinking: If x is 0, e to the 0 power is 1, so the height there is 1.
- Q: Why does the derivative of e^x equal e^x at every point? Options: (1) Because the exponent x comes down in front as a coefficient (2) Because the slope multiplier for base e is 1, so slope equals height (3) Because e is an irrational number that cannot change size
  Learner chose: Because the slope multiplier for base e is 1, so slope equals height (right) Thinking: Option 2 mentions that slope equals height, and since derivative means height to me, maybe that's why they're the same here.

## Route
1. The Number e: The slope of e^x at x = 0 is exactly 1. | Because its multiplier is 1, the slope of e^x at any point equals its height e^x.
2. Derivative as Slope: The derivative of a curve at a point measures how steep the curve is there, not its height. [page 6]
3. Difference Quotient and Slope (detour): The expression [f(x + h) - f(x)] / h calculates the slope between two points spaced h units apart horizontally on a curve. [page 6] | Letting the horizontal step h shrink toward zero turns the slope between two points into the exact slope at a single point. [page 6]
4. Slope of Exponential Curves: Factoring out a^x from the difference quotient shows that the slope of a^x at any point equals a^x times its slope at x = 0. [page 4, exact]
5. Derivative of eˣ: The base e is specifically chosen so that the slope of e^x at x = 0 is exactly 1. [page 2, exact] | Because the slope multiplier at x = 0 is 1, the derivative of e^x at any point is simply 1 times e^x, which is e^x. [page 2, exact]

## Sources
[1] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[3] mit.edu (https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/3bc168e26c9ad1586dc820ef1b83c183_MIT18_01SCF10_Ses19b.pdf)
[4] stewartcalculus.com (https://www.stewartcalculus.com/_update/17/scalcet8_chapter_3.pdf)
[5] stackexchange.com (https://math.stackexchange.com/questions/2290530/derivative-of-ex-using-the-limit-definition)
[6] 3.1 Defining the Derivative - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative)
- [1][2][3][4] Here are the exact definitions, notations, and derivation steps found in high-trust university and textbook sources (such as OpenStax Calculus, MIT OpenCourseWare, and Stewart Calculus)
- [4][5] #### Move Sequence & Steps
- [2][4] Let $f(x) = a^x$ (where $a > 0$)
- [4][6] Apply the definition of the derivative as the limit of a difference quotient
- [4][5] Apply exponential laws ($a^{x+h} = a^x a^h$) and factor out $a^x$
- [2][3] Define $e$ geometrically/analytically as the specific base for which the tangent line at $(0, 1)$ has a slope of $1$ (i.e., $f'(0) = 1$)
- [5] Substitute this value back into the formula
- [3] #### Move Sequence & Steps
- [3] Define $y = e^x$ as the inverse function of $\ln(x)$, meaning
- [2] **Conditions Given**: The exponential function, denoted by $\exp(x)$, is defined directly by two conditions
- [2] Its value for argument $0$ is $1$ ($\exp(0) = 1$)
- [2] It is its own derivative ($\frac{d}{dx}\exp(x) = \exp(x)$)
- [2] **Consequence Given**: Its slope is $1$ at $0$, and at any point $x$, the tangent line to the curve $y = \exp(x)$ hits $0$ at $x - 1$

## Step 1: Derivative as Slope (Fact: The derivative of a curve at a point measures how steep the curve is there, not its height.)
Broadly (hunch): When you find the derivative of a curve at one point, what does that number tell you about the graph? Options: (1) How steep the curve is there (2) How high the curve is above the horizontal axis (3) How far along the horizontal axis the point sits
Learner guessed: (2) How high the curve is above the horizontal axis
Broadly (teaching): You thought the derivative tells you how high the curve is above the horizontal axis. That vertical position is the function value itself, while the derivative tells you how the curve is tilting right at that spot. The derivative of a curve at a point measures how steep the curve is there, not its height. The derivative is the slope of the line touching the curve at that single point.
  - Height is just where the point sits: If you read the vertical position of a point on a curve, you are only finding its height above the horizontal axis.
  - Steepness is how fast height changes: A curve can sit very high up while running completely flat, or sit down on the axis while shooting straight up.
  - Derivative measures that tilt: The derivative is the slope of the curve at that exact spot, describing whether the graph is rising, falling, or flat, and how sharply.
Broadly (check): A curve passes through a point sitting 10 units above the horizontal axis, but the line touching it there is completely flat. What is its derivative at that point?
  (1) 1, because a flat line always adds a slope of 1 to the height. [wrong idea: Thinking slope and height must be combined]
  (2) 10, because the point sits 10 units high. [wrong idea: Confusing derivative with function value]
  (3) 0, because the curve has no steepness at that spot. [right]
Learner picked: (2) 10, because the point sits 10 units high., gut: think-so (thinking: It's 10 units high, so I still feel like the derivative should be 10.)
Broadly (verdict notquite): That 10 is the height of the curve, not its derivative. Because the curve is flat there, its slope and derivative are 0.
  [wrong idea: Confusing derivative with function value]
Broadly (contrast): A straight line passes right through the origin at (0, 0) with a slope of 5. What is the derivative of the line at that point?
  (1) 5, because the line rises 5 units for every 1 unit across [right]
  (2) 1, because any line through the origin starts with a slope of 1
  (3) 0, because the point has a height of 0
Learner picked: (3) 0, because the point has a height of 0 (thinking: The height at (0, 0) is 0, so I'm still tempted to say 0.)
Broadly (fix): At the origin, the height of the line is 0, but its steepness is 5. The derivative measures that steepness, not the height. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 2: Derivative as Slope (another go at the same Fact) (Fact: The derivative of a curve at a point measures how steep the curve is there, not its height.)
Broadly (re-teach, angle: contrasting-case) [another contrast: the wrong idea is deep]
Broadly (teaching): You're picturing the derivative as the curve's height, reading off how high up the point sits. Let's place two different graphs side by side at the exact same height and see what happens. The derivative of a curve at a point measures how steep the curve is there, not its height. Height only tells you where a point sits, while the derivative tells you the slope of the curve passing through it.
  - Two paths at the same height: Picture walking along a flat mountaintop at an altitude of 3,000 feet, while a friend climbs a steep cliff that reaches that same 3,000 feet. Both of you are at the exact same height above the ground.
  - The slopes are totally different: Under your feet, the ground has zero tilt, so you are walking on a level slope of 0. Under your friend's feet, the ground is tilted steeply upward at a high slope.
  - Derivative tracks the tilt: Because derivative means slope, your derivative is 0 while your friend's derivative is large, even though your heights are identical.
Broadly (check): Two cars drive along two different roads that both cross through a bridge at a height of 50 feet. Car A is on a level horizontal road, while Car B is climbing a steep 15-degree hill. What can you say about their derivatives at the bridge?
  (1) Car B has a higher derivative, because its road tilts upward while Car A's road is flat. [right]
  (2) Both derivatives are 50, because both cars are currently 50 feet high. [wrong idea: Confusing derivative with function value]
Learner picked: (1) Car B has a higher derivative, because its road tilts upward while Car A's road is flat., gut: think-so (thinking: Oh, that comparison with the mountain actually makes sense. If derivative means tilt and not height, then the steep car has to have a higher derivative.)
Broadly (verdict it): That's it. Even though both cars sit at the exact same height, Car B's road has a steeper slope, so its derivative is larger.

## Step 3: Slope of Exponential Curves (Fact: Factoring out a^x from the difference quotient shows that the slope of a^x at any point equals a^x times its slope at x = 0.)
Broadly (hunch): If you look at the steepness of an exponential curve as you move to the right, how does its slope change? Options: (1) It stays constant everywhere (2) It grows in direct proportion to its height (3) It increases by adding 1 at each step
Learner guessed: I don't know
Broadly (teaching): As you move to the right on an exponential curve, the curve gets steeper and steeper at every step. Factoring out a^x from the difference quotient shows that the slope of a^x at any point equals a^x times its slope at x = 0. The vertical rise over a small step h has a factor of a^x in every term, leaving the slope expression for x = 0 behind.
  - Look at the change over a small step: To find the slope of 2^x, compare the height at x + h to the height at x. The difference quotient is (2^(x + h) - 2^x) / h.
  - Split the power: Power rules let you write 2^(x + h) as 2^x * 2^h. That makes the difference quotient (2^x * 2^h - 2^x) / h.
  - Factor out 2^x: Pull 2^x out of the top to get 2^x * ((2^h - 1) / h). The fraction on the right is the slope of 2^x at x = 0.
  - See the pattern for any base a: Factoring out a^x from the difference quotient shows that the slope of a^x at any point equals a^x times its slope at x = 0.
Broadly (check): Suppose the curve 3^x has a slope of about 1.1 at x = 0. What is the slope of 3^x at the point where x = 2, where its height is 9?
  (1) About 9.9, because you multiply the height of 9 by the slope at x = 0. [right]
  (2) About 1.1, because the slope at x = 0 applies across the entire curve. [wrong idea: Thinking the slope stays constant at the value from zero]
  (3) About 10.1, because you add the slope at x = 0 to the height of 9. [wrong idea: Adding the slope at zero to the current height instead of multiplying]
Learner picked: (2) About 1.1, because the slope at x = 0 applies across the entire curve., gut: guessing (thinking: All the algebra with h went over my head. If the slope at x = 0 is 1.1, doesn't that just mean the slope is 1.1?)
Broadly (verdict notquite): An exponential curve bends upward and gets steeper as x grows. Its steepness scales with its height, multiplying 1.1 by 9.

Detour: stepping down from Slope of Exponential Curves to Difference Quotient and Slope (missing: Difference quotient notation and limits)

## Step 4: Difference Quotient and Slope (Fact: The expression [f(x + h) - f(x)] / h calculates the slope between two points spaced h units apart horizontally on a curve.)
Broadly (hunch): In the fraction [f(x + h) - f(x)] / h, what does the top part measure on the graph? Options: (1) The change in height between two points (2) The horizontal distance between two points (3) The steepness of the curve at zero
Learner guessed: I don't know
Broadly (teaching): Looking at the top part of the fraction [f(x + h) - f(x)] / h reveals how much the curve rises between two points. The expression [f(x + h) - f(x)] / h calculates the slope between two points spaced h units apart horizontally on a curve. Slope is vertical change divided by horizontal change, and this fraction divides the change in height by the horizontal gap h.
  - Find the two heights: The curve sits at height f(x) at the starting point, and at height f(x + h) after taking a step h to the right.
  - Measure the vertical rise: Subtracting f(x + h) - f(x) gives the difference in height between those two points.
  - Divide rise by run: Dividing that change in height by the horizontal step h gives the steepness of the straight line connecting them.
Broadly (interactive): {"kind":"plot","title":"Slope Between Two Points","caption":"A secant line connecting two points on a curve","description":"A plot showing a curve with two points connected by a straight line. Adjusting the horizontal gap slider moves the second point.","x":{"label":"x","min":0,"max":5},"y":{"label":"y","min":0,"max":15},"params":[{"name":"h","label":"gap h","min":0.5,"max":3,"step":0.5,"value":2,"unit":null,"contrast":null}],"curves":[{"expr":"x^2","label":"curve","tone":"living","dashed":null},{"expr":"1 + ((1 + h)^2 - 1) / h * (x - 1)","label":"line connecting points","tone":"ember","dashed":true}],"markers":[{"x":1,"y":1,"label":"start","tone":"ink"},{"x":"1 + h","y":"(1 + h)^2","label":"step","tone":"ember"}],"readouts":[{"label":"change in height","expr":"(1 + h)^2 - 1","unit":null,"digits":2},{"label":"slope of line","expr":"((1 + h)^2 - 1) / h","unit":null,"digits":2}]}
Broadly (check): A curve sits at a height of 4 when x = 1, and reaches a height of 10 when x = 3. What is the slope between these two points?
  (1) 3.33, because the height of 10 is divided by the position 3. [wrong idea: Dividing the new height by the new x position]
  (2) 3, because the rise of 6 units is divided by the horizontal step of 2 units. [right]
  (3) 6, because the curve rises by 6 units between the two points. [wrong idea: Confusing the change in height with the slope]
Learner picked: (3) 6, because the curve rises by 6 units between the two points., gut: guessing (thinking: The curve went from 4 up to 10, so it changed by 6. Isn't that just the slope?)
Broadly (verdict notquite): 6 is the vertical change, not the slope. To find the slope, divide that rise of 6 by the horizontal step of 2.
  [wrong idea: Confusing the change in height with the slope]
Broadly (contrast): Two ramps both climb 10 feet into the air. Ramp A is 10 feet long horizontally, while Ramp B stretches 100 feet horizontally. Which ramp has a steeper slope?
  (1) Ramp A is steeper, because it climbs the same height over a shorter distance. [right]
  (2) Ramp B is steeper, because it covers more total distance.
  (3) Both ramps have the same slope, because both rise by 10 feet.
Learner picked: (1) Ramp A is steeper, because it climbs the same height over a shorter distance. (thinking: Climbing 10 feet over just 10 feet would feel way steeper than spreading that climb over a huge distance.)
Broadly (fix): A rise of 10 feet spread over 10 feet makes a steep climb, but that same rise spread over 100 feet is nearly flat. Slope measures how fast height changes across distance, not just how much total height was gained. [wrong idea broke]
  [miss read as: missing-piece]

## Step 5: Difference Quotient and Slope (another go at the same Fact) (Fact: The expression [f(x + h) - f(x)] / h calculates the slope between two points spaced h units apart horizontally on a curve.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A walking path starts at a height of 10 feet. Over a horizontal distance of 4 feet, the path climbs to a height of 18 feet. What is the slope between these two points?
  (1) 2, because the 8-foot climb is divided by the 4-foot horizontal distance. [right]
  (2) 8, because the path rises by 8 feet from start to finish. [wrong idea: Confusing change in height alone with slope]
  (3) 4.5, because the final height of 18 feet is divided by the 4 feet across. [wrong idea: Dividing the ending height directly by the horizontal step]
Learner picked: (1) 2, because the 8-foot climb is divided by the 4-foot horizontal distance., gut: think-so (thinking: It went from 10 to 18, so that's an 8-foot climb, and then dividing that climb by the 4 feet across gives 2.)
Broadly (verdict it): That is it. Slope is the rise of 8 feet divided by the horizontal step of 4 feet.

## Step 6: Difference Quotient and Slope (Fact: Letting the horizontal step h shrink toward zero turns the slope between two points into the exact slope at a single point.)
Broadly (hunch): What happens to the line connecting two points on a curve as the horizontal gap h shrinks toward zero? Options: (1) It hugs the exact tilt of the curve at that single point (2) It flattens out into a completely horizontal line (3) It becomes infinitely steep
Learner guessed: I don't know
Broadly (teaching): As that horizontal gap h shrinks toward zero, the second point slides right down the curve onto the first. Letting the horizontal step h shrink toward zero turns the slope between two points into the exact slope at a single point. As the gap between the points closes, the line crossing between them tilts until it matches the curve's direction at that exact point.
  - Slide the points together: When h is wide, dividing the height difference by h gives only an average slope across a broad stretch.
  - Arrive at a single point: As h shrinks toward zero, the two points become indistinguishable, revealing the steepness right at that single spot.
Broadly (interactive): {"kind":"plot","title":"Shrinking step h","caption":"Secant line turning into the slope at a point","description":"A curve with two points. Moving the slider shrinks the horizontal distance h between them.","x":{"label":"x","min":0,"max":4},"y":{"label":"y","min":0,"max":8},"params":[{"name":"h","label":"gap h","min":0.05,"max":2,"step":0.05,"value":1.5,"unit":null,"contrast":null}],"curves":[{"expr":"0.5 * x^2","label":"curve","tone":"ink","dashed":null},{"expr":"0.5 * 1^2 + ((0.5 * (1 + h)^2 - 0.5 * 1^2) / h) * (x - 1)","label":"line between points","tone":"ember","dashed":null}],"markers":[{"x":1,"y":0.5,"label":"start point","tone":"living"},{"x":"1 + h","y":"0.5 * (1 + h)^2","label":"second point","tone":"dusk"}],"readouts":[{"label":"slope between points","expr":"(0.5 * (1 + h)^2 - 0.5 * 1^2) / h","unit":null,"digits":2}]}
Broadly (check): Suppose you calculate the slope between x = 2 and x = 2 + h on a curve. What does that value describe as h shrinks to 0.00001?
  (1) The steepness gets extremely close to the exact slope at the single point x = 2. [right]
  (2) The steepness gives the overall average slope across the entire curve. [wrong idea: Thinking shrinking h measures the slope across the whole curve]
  (3) The steepness flattens out toward zero because the gap has nearly disappeared. [wrong idea: Thinking slope becomes zero because the step size becomes zero]
Learner picked: (3) The steepness flattens out toward zero because the gap has nearly disappeared., gut: guessing (thinking: If the gap h basically shrinks to nothing, it feels like the slope or distance between them should just flatten out to zero.)
Broadly (verdict notquite): The gap shrinks, but the curve itself does not flatten. The ratio shows how steep the curve remains right there.
  [miss read as: wrong-idea, surface]

## Step 7: Difference Quotient and Slope (another go at the same Fact) (Fact: Letting the horizontal step h shrink toward zero turns the slope between two points into the exact slope at a single point.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): It is easy to picture a tiny gap making the slope vanish to zero. But because the rise and the run shrink together, their ratio stays steady. Letting the horizontal step h shrink toward zero turns the slope between two points into the exact slope at a single point. As the horizontal gap shrinks toward zero, dividing the tiny vertical rise by that tiny horizontal step zeroes in on the curve's steepness at that exact spot.
  - Try a step of 1 on the curve y = x²: Start at x = 3, where height is 9. Step forward by h = 1 to x = 4, where height is 16. The rise is 7, so slope is 7 divided by 1, which equals 7.
  - Shrink the step to 0.1: Step from x = 3 to 3.1. The new height is 3.1 squared, which is 9.61. The rise is 0.61, and dividing 0.61 by 0.1 gives a slope of 6.1.
  - Shrink the step to 0.01: Step from x = 3 to 3.01. The height is 9.0601, so the rise is 0.0601. Dividing 0.0601 by 0.01 gives 6.01.
  - Read the pattern: The slopes are 7, 6.1, and 6.01. The tiny vertical rise balances the tiny step h, settling right on 6: the exact slope at x = 3.
Broadly (check): For a car moving along a track, the average speed over a tiny time step h of 0.001 seconds is calculated as distance divided by h. What does this number tell you?
  (1) The speed drops to nearly zero because the time step is so small. [wrong idea: Thinking the ratio flattens or shrinks to zero when the denominator shrinks]
  (2) The speed gives the average rate across the entire trip. [wrong idea: Thinking shrinking h leaves an average over a wide stretch]
  (3) The speed matches the car's speedometer reading at that exact instant. [right]
Learner picked: (3) The speed matches the car's speedometer reading at that exact instant., gut: think-so (thinking: Oh, seeing the numbers like 6.1 and 6.01 helped. When the time is tiny, distance over time is just how fast the car is going right then, like looking at the speedometer.)
Broadly (verdict it): That's it. Shrinking the gap turns an average across two moments into the exact rate at a single moment.

Back from the detour through Difference Quotient and Slope

## Step 8: Slope of Exponential Curves (another go at the same Fact) (Fact: Factoring out a^x from the difference quotient shows that the slope of a^x at any point equals a^x times its slope at x = 0.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): An exponential curve actually gets steeper and steeper as it climbs, rather than keeping the same slope all the way across. Factoring out a^x from the difference quotient shows that the slope of a^x at any point equals a^x times its slope at x = 0. Every step up on an exponential curve scales both its height and its steepness by that same height factor.
  - Calculate a tiny step at zero: For the curve 2^x at x = 0, the height is 2^0 = 1. A tiny step forward of h = 0.001 gives a climb of (2^0.001 - 1) / 0.001, which works out to about 0.693.
  - Calculate the same step at x = 3: At x = 3, the height is 2^3 = 8. Over that same 0.001 step, the climb is (2^3.001 - 2^3) / 0.001, which equals (8 * 2^0.001 - 8) / 0.001.
  - Pull out the height 8: Pulling out 8 gives 8 * ((2^0.001 - 1) / 0.001), which is 8 * 0.693 = 5.544. The steepness at x = 3 is exactly 8 times the steepness at x = 0.
  - Read the rule for any base a: Factoring out a^x from the difference quotient shows that the slope of a^x at any point equals a^x times its slope at x = 0.
Broadly (check): Suppose the curve 4^x has a slope of about 1.39 at x = 0. What is the slope of 4^x at x = 2, where the curve has reached a height of 16?
  (1) About 17.39, because the height of 16 is added directly to the starting slope of 1.39. [wrong idea: Adding height directly to slope instead of multiplying]
  (2) About 22.24, because the height 16 multiplies the starting slope of 1.39. [right]
  (3) About 1.39, because the steepness measured at zero stays constant across the entire curve. [wrong idea: Thinking slope stays constant across an exponential curve]
Learner picked: (2) About 22.24, because the height 16 multiplies the starting slope of 1.39., gut: think-so (thinking: In the example with 2^x, they took the height 8 and multiplied it by the slope at zero. So here, it looks like you take the height 16 and multiply it by 1.39.)
Broadly (verdict it): That's it. The curve is 16 times as high as it was at x = 0, so its slope is also 16 times as steep.

## Step 9: Derivative of eˣ (Fact: The base e is specifically chosen so that the slope of e^x at x = 0 is exactly 1.)
Broadly (hunch): What slope does the curve e^x have right at the point where it crosses the vertical axis at x = 0? Options: (1) 0 (2) 1 (3) e
Learner guessed: (2) 1
Broadly (teaching): A slope of 1 is right where this curve crosses the axis. That exact value is why this particular base was picked in the first place. The base e is specifically chosen so that the slope of e^x at x = 0 is exactly 1. Between bases like 2, where the slope at zero is about 0.69, and 3, where the slope is about 1.10, mathematicians picked the exact base that makes that starting slope clean and simple.
  - Every base has its own slope at zero: The curve 2^x has a slope around 0.69 at x = 0, which is too flat. The curve 3^x has a slope around 1.10 at x = 0, which is too steep.
  - Picking the base that lands on 1: Somewhere between 2 and 3 sits a number, roughly 2.718, named e. We define e to be the exact base that produces a slope of 1 at x = 0.
Broadly (check): If you look at the curve b^x, its slope at any point is its height b^x multiplied by its slope at x = 0. Why is e^x so much easier to work with than 2^x or 3^x?
  (1) The slope of 1 at x = 0 cancels out the height, leaving the curve's slope at 1 everywhere. [wrong idea: Thinking slope at zero cancels out the height completely]
  (2) The curve e^x never changes steepness as x increases, keeping its slope constant at all points. [wrong idea: Thinking the base e makes the curve flat]
  (3) The slope at x = 0 is 1, so multiplying height by slope at zero leaves the height unchanged. [right]
Learner picked: (1) The slope of 1 at x = 0 cancels out the height, leaving the curve's slope at 1 everywhere., gut: guessing (thinking: Since the slope at the start is 1, maybe that means the slope stays 1 all the way across instead of getting messy.)
Broadly (verdict notquite): Multiplying by 1 preserves the height rather than replacing it. At any point, the slope becomes 1 times e^x, not just 1.
  [miss read as: wrong-idea, surface]

## Step 10: Derivative of eˣ (another go at the same Fact) (Fact: The base e is specifically chosen so that the slope of e^x at x = 0 is exactly 1.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): A slope of 1 at the start does not mean the slope stays 1 everywhere across the curve. The slope anywhere is still the curve's height multiplied by that starting slope. The base e is specifically chosen so that the slope of e^x at x = 0 is exactly 1. Choosing the base with a starting slope of 1 means multiplying height by starting slope leaves the height completely unchanged.
  - Start with base 2 at height 8: For 2^x at x = 3, the height is 8. Since 2^x has a slope of about 0.69 at x = 0, the slope at x = 3 is 8 * 0.69, which equals 5.52.
  - Try base 3 at height 9: For 3^x at x = 2, the height is 9. Since 3^x has a slope of about 1.10 at x = 0, the slope at x = 2 is 9 * 1.10, which equals 9.90.
  - Pick the base e where the starting slope is 1: We choose the special base e specifically so its slope at x = 0 is exactly 1.00 instead of 0.69 or 1.10.
  - Multiply height by 1: When e^x reaches a height of 7.39 at x = 2, its slope there is 7.39 * 1.00, which equals 7.39.
Broadly (check): At x = 3, the curve e^x reaches a height of about 20.09. Knowing that e was chosen to have a slope of 1 at x = 0, what is the slope of e^x at x = 3?
  (1) The slope is about 21.09, because the starting slope of 1 adds directly onto the height. [wrong idea: Adding 1 to the height instead of multiplying by the starting slope]
  (2) The slope is 1, because the starting slope carries across every point on the graph. [wrong idea: Thinking the slope stays 1 everywhere across the whole curve]
  (3) The slope is about 20.09, because the height is multiplied by the starting slope of 1. [right]
Learner picked: (3) The slope is about 20.09, because the height is multiplied by the starting slope of 1., gut: think-so (thinking: The example showed that at height 7.39 you do 7.39 times 1.00 to get 7.39. So with a height of 20.09, you multiply 20.09 by 1 and get 20.09.)
Broadly (verdict it): That's it. Multiplying the height 20.09 by 1 leaves the slope matching the height exactly.

## Step 11: Derivative of eˣ (Fact: Because the slope multiplier at x = 0 is 1, the derivative of e^x at any point is simply 1 times e^x, which is e^x.)
Broadly (hunch): Knowing that an exponential curve's rate of change is proportional to its height, what is the derivative of eˣ at any point? Options: (1) eˣ (2) 1 (3) x · eˣ⁻¹
Learner guessed: (1) eˣ
Broadly (teaching): You noticed that the derivative of eˣ is eˣ. Because the slope multiplier at x = 0 is 1, the derivative of e^x at any point is simply 1 times e^x, which is e^x. The derivative of any exponential curve is its height times its slope multiplier at zero, and multiplying by 1 leaves the height unchanged.
  - Every exponential curve multiplies its height: The derivative of an exponential curve at any point equals its height there multiplied by its slope at x = 0.
  - Base e has a multiplier of 1: For eˣ, the slope at x = 0 is exactly 1. Multiplying the height eˣ by 1 gives back eˣ itself.
Broadly (check): At x = 4, the function e^x reaches a height of about 54.60. What is its derivative at that same point, and why?
  (1) It is 1, because base e was chosen to have a slope of 1. [wrong idea: Thinking the starting slope of 1 means the derivative is 1 everywhere]
  (2) It is about 13.65, because taking the derivative divides the height by the input value 4. [wrong idea: Thinking taking a derivative reduces an exponential function]
  (3) It is about 54.60, because multiplying the height by the slope multiplier 1 leaves the value unchanged. [right]
Learner picked: (1) It is 1, because base e was chosen to have a slope of 1., gut: guessing (thinking: Wait, e was picked because it has a slope of 1, so is the derivative just 1?)
Broadly (verdict notquite): The slope of eˣ is 1 only at x = 0. Everywhere else, that 1 multiplies the current height.
  [miss read as: wrong-idea, surface]

## Step 12: Derivative of eˣ (another go at the same Fact) (Fact: Because the slope multiplier at x = 0 is 1, the derivative of e^x at any point is simply 1 times e^x, which is e^x.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed that the slope at x = 0 is 1, but wondered if that slope of 1 stays fixed everywhere along the curve. Because the slope multiplier at x = 0 is 1, the derivative of e^x at any point is simply 1 times e^x, which is e^x. The slope at any point is found by multiplying the height at that point by the starting slope of 1.
  - Check the starting point at x = 0: At x = 0, the height of e^x is 1, and its slope is 1 times 1, which equals 1.
  - Move to x = 2: At x = 2, the height grows to about 7.39, so the derivative is 7.39 times 1, which equals 7.39.
  - Move to x = 5: At x = 5, the height climbs to about 148.41, so the derivative is 148.41 times 1, which equals 148.41.
Broadly (check): At x = 6, the curve e^x reaches a height of about 403.43. What is the derivative of e^x at this point?
  (1) It is about 403.43, because the height is multiplied by 1. [right]
  (2) It is 6, because the position 6 is multiplied by 1. [wrong idea: Multiplying the x-value by the starting slope instead of the height]
  (3) It is 1, because the curve starts with a slope of 1. [wrong idea: The derivative stays 1 everywhere because the slope at zero is 1]
Learner picked: (1) It is about 403.43, because the height is multiplied by 1., gut: think-so (thinking: The examples show you just take the height and multiply it by 1, so 403.43 times 1 is 403.43.)
Broadly (verdict it): That's it. Multiplying the height of 403.43 by the multiplier of 1 gives a slope of 403.43.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the slope at any point is just the height multiplied by whatever slope it starts with at x = 0. We picked e specifically because its starting slope at zero is exactly 1. So when you find the slope of e^x at any spot, you multiply its height e^x by 1, which just gives back e^x.
Broadly: You connected how any exponential slope scales with its starting slope at zero to the reason we picked e. Seeing that multiplying its height by 1 leaves eˣ completely unchanged lands the whole idea.
  [landed]

## Close
Broadly: You saw that the steepness of eˣ always matches its exact height because the slope multiplier for base e is 1. From here, you can see how multiplying the power in e^(2x) alters that slope multiplier across the whole curve.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 2,
      "note": "Broadly re-taught that derivative measures steepness rather than height using a contrasting case of two people at 3,000 feet.",
      "newAngle": true
    },
    {
      "step": 7,
      "note": "Broadly re-taught the shrinking step concept using a worked numerical example on y = x².",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly re-taught the exponential slope scaling rule using a worked example with numbers on 2ˣ at x = 0 and x = 3.",
      "newAngle": true
    },
    {
      "step": 10,
      "note": "Broadly re-taught why base e is chosen using a worked example contrasting base 2, base 3, and base e.",
      "newAngle": true
    },
    {
      "step": 12,
      "note": "Broadly re-taught that the derivative of eˣ is eˣ using a worked example evaluating points at x = 0, 2, and 5.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The tutor effectively supported a lost beginner by detouring to foundational slope concepts and shifting to concrete worked examples whenever symbolic explanations failed. This enabled the learner to thoroughly understand the derivation and explain the goal in their own words."
}

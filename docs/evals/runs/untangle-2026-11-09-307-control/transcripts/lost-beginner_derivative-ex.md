Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a specific point? Options: (1) The total area trapped beneath the curve up to that point. (2) The height of the curve above the horizontal axis. (3) The steepness of the tangent line touching the curve there.
  Learner chose: The height of the curve above the horizontal axis. (wrong) Thinking: I think the derivative is just how high up the curve is at that point.
- Q: For a curve like y = 2ˣ, how does the slope at a point relate to the height of the curve there? Options: (1) The slope is a fixed multiplier times the height. (2) The slope stays the same number across the entire curve. (3) The slope is the height multiplied by the horizontal position.
  Learner chose: I don't know Thinking: I really don't know how slope relates to height here.
- Q: What is special about the slope of y = eˣ at the point where x = 0? Options: (1) Its slope is approximately 2.718. (2) Its slope is exactly 0. (3) Its slope is exactly 1.
  Learner chose: I don't know Thinking: I really don't know what the slope would be at that point.

## Route
1. Derivative as Slope: The derivative at a point measures how steeply the curve is rising or falling, not how high it is. [ungrounded]
2. Exponential Slope Proportionality: For any exponential curve bˣ, the slope at any point equals a constant multiplier times the curve's height bˣ. [page 1] | The constant multiplier for an exponential curve bˣ is the slope of the curve at x = 0. [page 1]
3. The Special Base e: The base e is chosen so that the slope of eˣ at x = 0 is exactly 1. [page 3] | Because its multiplier is 1, the slope of eˣ at any point equals its height eˣ. [page 5]

## Sources
[1] berkeley.edu (https://math.berkeley.edu/~avizeff/calculus-I-F23/lecture-11.pdf)
[2] 3.6.0: The Derivative of exponential functions with different bases - Mathematics LibreTexts (https://math.libretexts.org/Courses/Saddleback_College/First_Semester_Calculus_(Westphal%2C_adapted_from_Open_Stax)/03%3A_Derivatives/3.06%3A_The_Chain_Rule/3.6.00%3A_The_Derivative_of_exponential_functions_with_different_bases)
[3] 3.8: Derivatives of Exponential and Logarithmic functions - Mathematics LibreTexts (https://math.libretexts.org/Courses/Mount_Royal_University/Calculus_for_Scientists_I/3%3A_Derivatives/3.8%3A_Derivatives_of_Exponential_and__Logarithmic_functions)
[4] 4.3 The Natural Exponential Function (https://math.mit.edu/~djk/18_01/chapter04/section03.html)
[5] The Exponential Function | Highlights of Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/res-18-005-highlights-of-calculus-spring-2010/resources/the-exponential-function/)
[6] berkeley.edu (https://math.berkeley.edu/~ribet/10A/sept7.pdf)
- [1] **Title:** *Lecture 11: exponentials and logarithms* (Math 10A Course Material)
- [1] Considers the general exponential function $f(x) = b^x$ where $b$ is a positive real number
- [1] Sets up the limit definition of the derivative
- [1] Uses the exponent rule $b^{x+h} = b^x \cdot b^h$ to factor out $b^x$
- [1] Observes that the remaining limit $\lim_{h \to 0} \frac{b^h - 1}{h}$ does not depend on $x$, calling it a constant $c$ (which is also equal to $f'(0)$)
- [1] Concludes that $f'(x)$ is proportional to $f(x)$
- [2][3] **Title:** *3.6.0: The Derivative of exponential functions with different bases* & *3.8: Derivatives of Exponential and Logarithmic functions*
- [2] Defines $B(x) = b^x$ and uses the limit definition
- [3] Evaluates the behavior at $x = 0$
- [3] Notes that the tangent line to the graph of $E(x) = e^x$ at $x = 0$ is $y = x + 1$, which has slope $1$
- [2] Establishes the fundamental limit when the base is $e$
- [2] Directly substitutes this into the derivative formula
- [4][5] **Title:** *4.3 The Natural Exponential Function* & *Highlights of Calculus: The Exponential Function* (Prof. Gilbert Strang)
- [4] Defines $\exp(x)$ by the condition $\exp(0) = 1$ and the property that the derivative of each term in its series representation is its predecessor, giving the derivative $(\exp(x))' = \exp(x)$
- [4] Gives the numerical value $\exp(1) = e = 2.71828$
- [5] Gilbert Strang explains that the graph of $y = e^x$ has the property that its **slope equals its height**
- [6] At the point $(a, e^a)$, the slope of the tangent line is $e^a$, meaning the function $e^x$ is its own derivative

## Step 1: Derivative as Slope (Fact: The derivative at a point measures how steeply the curve is rising or falling, not how high it is.)
Broadly (hunch): When you find the derivative of a graph at one point, what does that number tell you? Options: (1) How high the point sits (2) How steep the curve is there (3) How far along the line you have traveled
Learner guessed: (1) How high the point sits
Broadly (teaching): You might naturally wonder if that number tells you how high the point sits on the graph. A separate number gives you that height; the derivative tells you how the graph is tilting right there. The derivative at a point measures how steeply the curve is rising or falling, not how high it is. Height only tells you where a point is located, while the derivative tracks the rate at which that height is changing as you move forward.
  - Compare position and tilt: A point can sit high above the ground on a flat plateau, or sit right down at zero while climbing straight up.
  - Look at the slope: The derivative looks only at that tilt: a steep climb gives a large positive number, a gentle slope gives a number near zero, and a flat line gives zero.
Broadly (interactive): {"kind":"figure","title":"Height versus tilt","caption":"Shifting a line up and down changes its height, not its slope.","description":"A figure showing a line on a grid. A slider moves the line up and down without changing its tilt.","width":300,"height":200,"params":[{"name":"h","label":"Height shift","min":20,"max":140,"step":10,"value":80,"unit":null,"contrast":null}],"shapes":[{"type":"line","x1":30,"y1":"200 - h","x2":270,"y2":"200 - (h + 40)","tone":"living"},{"type":"circle","cx":150,"cy":"200 - (h + 20)","r":5,"tone":"ember","fill":true},{"type":"text","x":160,"y":"200 - (h + 25)","text":"Point on line","tone":"ink"}],"readouts":[{"label":"Height at point","expr":"h + 20","unit":null,"digits":0},{"label":"Steepness (slope)","expr":"40 / 240","unit":null,"digits":2}]}
Broadly (check): A flat horizontal line sits high up at y = 100. What is its derivative at any point?
  (1) It grows larger as you move farther right along the line. [wrong idea: Thinking derivative is horizontal distance]
  (2) 0, because the line is perfectly flat and not rising or falling. [right]
  (3) 100, because the line stays 100 units above the axis. [wrong idea: Confusing slope with height]
Learner picked: (3) 100, because the line stays 100 units above the axis., gut: think-so (thinking: Since the line is up at 100, the derivative should just be 100.)
Broadly (verdict notquite): That 100 is how high the line sits. The derivative measures steepness, which is completely flat here.
  [wrong idea: Confusing slope with height]
Broadly (contrast): A line climbs sharply upwards, passing right through the ground where its height is 0. What is its derivative at that moment?
  (1) 1, because any line passing through zero has slope one.
  (2) A positive number, because the line is rising steeply. [right]
  (3) 0, because the line is at height zero right then.
Learner picked: (3) 0, because the line is at height zero right then. (thinking: If the height is 0 right there, I still think the derivative should be 0.)
Broadly (fix): The height is 0, but the line is climbing steeply, so its derivative must be greater than zero. The derivative tracks the steepness of the climb, not where the point sits. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 2: Derivative as Slope (another go at the same Fact) (Fact: The derivative at a point measures how steeply the curve is rising or falling, not how high it is.)
Broadly (re-teach, angle: analogy) [another contrast: the wrong idea is deep]
Broadly (teaching): You're picturing the derivative as the curve's height, reading off how high above the ground the point sits. If derivative meant height, your speedometer would just tell you your elevation on a mountain, rather than how fast you are moving. The derivative at a point measures how steeply the curve is rising or falling, not how high it is. The derivative tracks the rate of change at that exact spot, which depends entirely on slant rather than position.
  - Think of an altimeter versus a speedometer: An altimeter reports your current altitude, while your speedometer reports how fast your car is traveling forward.
  - Map altitude and speed to a graph: On a graph, the curve's height is like altitude: it simply states where you are. The derivative is like the speedometer: it measures your rate of climb or descent, completely ignoring your current elevation.
  - Notice where the comparison ends: A car's speedometer measures travel along the road over time, while a graph's derivative measures how steeply the line tilts vertically for each step sideways.
Broadly (check): A hiker stands on a flat mountaintop 4,000 feet above sea level. What is the slope of the ground under their boots?
  (1) It is 0, because completely flat ground has no tilt at all. [right]
  (2) It is 4,000, because the ground sits 4,000 feet above sea level. [wrong idea: Confusing slope with height]
Learner picked: (1) It is 0, because completely flat ground has no tilt at all., gut: think-so (thinking: Oh, they're asking for the slope here, not the altitude, and flat ground doesn't tilt.)
Broadly (verdict it): That's it. Even miles above sea level, level ground does not climb or drop at all.

## Step 3: Exponential Slope Proportionality (Fact: For any exponential curve bˣ, the slope at any point equals a constant multiplier times the curve's height bˣ.)
Broadly (hunch): If an exponential curve doubles in height, what happens to its slope at that point? Options: (1) It doubles as well (2) It stays exactly the same (3) It increases by one unit
Learner guessed: I don't know
Broadly (teaching): When an exponential curve doubles in height, its slope doubles right along with it. For any exponential curve bˣ, the slope at any point equals a constant multiplier times the curve's height bˣ. The slope formula pulls out the entire height bˣ as a common factor, leaving a fixed number that never changes with x.
  - Look at 2ˣ at two heights: At x = 1, the curve 2ˣ has a height of 2 and a slope around 1.39. At x = 2, its height doubles to 4, and its slope also doubles to around 2.77.
  - Compare slope to height: Dividing the slope by the height gives 1.39 / 2 ≈ 0.693 at the first point, and 2.77 / 4 ≈ 0.693 at the second point.
  - See the shared multiplier: Every exponential curve bˣ works this way: its slope at any point is simply its height bˣ multiplied by one fixed number.
Broadly (check): A certain curve y = 3ˣ has a slope of about 2.2 when its height is 2. What is its slope at a point higher up where its height reaches 6?
  (1) About 2.2, because the slope of a curve stays the same at every point. [wrong idea: Assuming slope stays constant as height changes]
  (2) About 6.6, because tripling the height triples the slope. [right]
  (3) About 6.2, because the height increased by 4 so the slope increases by 4. [wrong idea: Adding the height difference rather than scaling proportionally]
Learner picked: (3) About 6.2, because the height increased by 4 so the slope increases by 4., gut: guessing (thinking: The height went up from 2 to 6, which is 4 more, so maybe the slope just goes up by 4 too to 6.2?)
Broadly (verdict notquite): Slope scales as a multiplier of height, not by adding the same amount. When height triples, slope triples too.
  [wrong idea: Adding the height difference rather than scaling proportionally]
Broadly (contrast): At a height of 10, a curve has a slope of 5. When the height doubles to 20, what is the slope if it scales by the same multiplier?
  (1) It stays at 5.
  (2) It becomes 10. [right]
  (3) It becomes 15.
Learner picked: (2) It becomes 10. (thinking: They said when height doubles, the slope doubles too, so 5 doubled is 10.)
Broadly (fix): The slope multiplies by the same factor as the height instead of adding the difference. When the height doubles, the slope doubles from 5 to 10. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 4: Exponential Slope Proportionality (another go at the same Fact) (Fact: For any exponential curve bˣ, the slope at any point equals a constant multiplier times the curve's height bˣ.)
Broadly (re-teach)
Broadly (fresh check, same teaching): At a point where an exponential curve has a height of 5, its slope is 8. What is its slope at a point where its height reaches 15?
  (1) It increases to 24. [right]
  (2) It stays at 8. [wrong idea: Thinking slope stays constant regardless of height]
  (3) It increases to 18. [wrong idea: Adding the change in height instead of multiplying]
Learner picked: (1) It increases to 24., gut: think-so (thinking: The height went from 5 to 15, which is 3 times bigger, so the slope should be 3 times 8, which is 24.)
Broadly (verdict it): That's it. Since the height tripled from 5 to 15, the slope triples from 8 to 24.

## Step 5: Exponential Slope Proportionality (Fact: The constant multiplier for an exponential curve bˣ is the slope of the curve at x = 0.)
Broadly (hunch): Where on the curve bˣ could you look to see the value of its constant multiplier directly? Options: (1) The slope at x = 0 (2) The slope at x = 1 (3) The height at x = 0
Learner guessed: I don't know
Broadly (teaching): You might wonder where on the curve bˣ you can spot that constant multiplier without having to calculate anything extra. The constant multiplier for an exponential curve bˣ is the slope of the curve at x = 0. At x = 0 the height b⁰ is always 1, so the slope equals the constant multiplier times 1.
  - Check the height at zero: Take any exponential curve, like 2ˣ or 3ˣ. When x is 0, any base raised to the power of 0 equals 1, so the curve always passes through a height of 1.
  - Multiply by one: We already know that at any point, slope equals the constant multiplier times height. Since the height at x = 0 is 1, the slope right there is just the multiplier times 1.
  - Read the multiplier directly: Because multiplying by 1 leaves a number unchanged, the steepness of bˣ at x = 0 is the constant multiplier itself.
Broadly (check): A curve y = 4ˣ has a slope of approximately 1.39 right where it crosses the vertical axis at x = 0. What is its slope at a point higher up where its height reaches 10?
  (1) 1.39, because the slope across an exponential curve stays constant. [wrong idea: Thinking the slope never changes and remains equal to the slope at x = 0]
  (2) 11.39, because you add the slope at x = 0 to the height of 10. [wrong idea: Adding the slope at x = 0 to the new height instead of multiplying]
  (3) 13.9, because the slope at x = 0 is the multiplier that scales the height. [right]
Learner picked: (2) 11.39, because you add the slope at x = 0 to the height of 10., gut: guessing (thinking: If the slope started at 1.39 and the height went up to 10, maybe you just add them together to get 11.39?)
Broadly (verdict notquite): Slope scales proportionally with height, rather than adding to it. Since the multiplier is 1.39, you multiply 1.39 by 10 to get 13.9.
  [miss read as: wrong-idea, surface]

## Step 6: Exponential Slope Proportionality (another go at the same Fact) (Fact: The constant multiplier for an exponential curve bˣ is the slope of the curve at x = 0.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You thought about adding the slope at x = 0 to the new height. Let's see what happens with numbers when we work with the multiplier instead of adding. The constant multiplier for an exponential curve bˣ is the slope of the curve at x = 0. At x = 0 the height is 1, so multiplying that height by the constant multiplier just gives the multiplier itself as the slope.
  - Calculate the height at zero: Take the curve y = 2ˣ at x = 0. Its height is 2⁰, which equals exactly 1.
  - Apply the rule that slope is multiplier times height: At x = 0, the slope is (multiplier) × (height). Since height is 1, the slope is (multiplier) × 1, which equals the multiplier.
  - Compute slope higher up by multiplying: On y = 2ˣ, the slope at x = 0 happens to be about 0.693, so its multiplier is 0.693. When the curve reaches height 8, its slope is 0.693 × 8 = 5.544, not 0.693 + 8.
Broadly (check): A curve y = 5ˣ has a slope of about 1.61 right where x = 0. What is its slope at a point higher up where the curve reaches a height of 4?
  (1) 5.61, by adding the slope of 1.61 to the height of 4. [wrong idea: Adding slope at zero to height]
  (2) 2.48, by dividing the height of 4 by 1.61. [wrong idea: Dividing height by slope]
  (3) 6.44, by multiplying the height of 4 by 1.61. [right]
Learner picked: (3) 6.44, by multiplying the height of 4 by 1.61., gut: think-so (thinking: The example showed multiplying the height by the slope at 0, not adding, so it's 4 times 1.61 which gives 6.44.)
Broadly (verdict it): That's it. Since the slope at x = 0 is 1.61, the multiplier is 1.61, so at height 4 the slope is 1.61 × 4 = 6.44.

## Step 7: The Special Base e (Fact: The base e is chosen so that the slope of eˣ at x = 0 is exactly 1.)
Broadly (hunch): What value would make an exponential curve have a slope of exactly 1 when it crosses height 1 at x = 0? Options: (1) A base between 2 and 3 (2) A base of exactly 1 (3) A base of 10
Learner guessed: I don't know
Broadly (teaching): Finding a base that gives an exponential curve a slope of exactly 1 at x = 0 means picking a specific number between 2 and 3. The base e is chosen so that the slope of eˣ at x = 0 is exactly 1. Because bases smaller than about 2.718 have a slope less than 1 at x = 0 while larger bases have a slope greater than 1, exactly one special base produces a slope of 1.
  - Compare two familiar bases: At x = 0, the curve 2ˣ has a slope of about 0.69, which is too flat, while the curve 3ˣ has a slope of about 1.10, which is too steep.
  - Find the middle ground: As you smoothly increase the base from 2 toward 3, the slope at x = 0 steadily climbs from 0.69 toward 1.10.
  - Define the base e: The base e (roughly 2.718) is defined as the precise number where that slope at x = 0 lands squarely on 1.
Broadly (interactive): {"kind":"plot","title":"Exponential slope at x = 0","caption":"Adjust the base b to see how the curve's steepness at x = 0 changes.","description":"A plot showing an exponential curve crossing the y-axis at (0, 1). A slider lets you adjust the base b, showing the slope at x = 0.","x":{"label":"x","min":-2,"max":2},"y":{"label":"y","min":0,"max":5},"params":[{"name":"b","label":"Base b","min":2,"max":3.5,"step":0.05,"value":2.7}],"curves":[{"expr":"b^x","label":"b^x","tone":"living"},{"expr":"1 + ln(b)*x","label":"tangent line at x = 0","tone":"ember","dashed":true}],"markers":[{"x":0,"y":1,"label":"crossing point","tone":"ink"}],"readouts":[{"label":"Slope at x = 0","expr":"ln(b)","digits":2}]}
Broadly (check): For a mystery base b, the curve y = bˣ has a slope of 0.85 where it crosses x = 0. How does this base b compare to e?
  (1) b must equal e, because all exponential curves cross x = 0 with nearly the same slope. [wrong idea: Believing all exponential curves have the same starting slope]
  (2) b is smaller than e, because its slope at x = 0 is less than 1. [right]
  (3) b is larger than e, because smaller bases have steeper slopes. [wrong idea: Confusing base value with slope directly]
Learner picked: (3) b is larger than e, because smaller bases have steeper slopes., gut: guessing (thinking: 0.85 is smaller than 1, so maybe a smaller slope means the base had to be bigger or something?)
Broadly (verdict notquite): Larger bases actually climb faster and make steeper slopes at x = 0. Since 0.85 is shallower than 1, b must be smaller than e.
  [miss read as: wrong-idea, surface]

## Step 8: The Special Base e (another go at the same Fact) (Fact: The base e is chosen so that the slope of eˣ at x = 0 is exactly 1.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): You noticed 0.85 is smaller than 1, and wondered if a smaller slope comes from a bigger base. A bigger base actually grows faster and climbs steeper, so smaller slopes belong to smaller bases. The base e is chosen so that the slope of eˣ at x = 0 is exactly 1. Larger bases produce steeper curves at x = 0, so e is the specific base picked to hit a slope of 1.
  - Compare a larger base: For 3ˣ, each step multiplies by 3, so the curve rises quickly and has a steep slope of about 1.10 at x = 0.
  - Compare a smaller base: For 2ˣ, each step multiplies by only 2, so the curve rises more gently and has a flatter slope of about 0.69 at x = 0.
  - Locate the exact base e: Because bigger bases give steeper slopes, the target slope of 1 requires picking a base between 2 and 3: the number e.
Broadly (check): A mystery base c has a slope of 1.25 where its curve crosses x = 0. How does this base c compare to e?
  (1) c is smaller than e, because steeper slopes come from smaller bases. [wrong idea: Thinking steeper slopes correspond to smaller bases]
  (2) c is larger than e, because steeper slopes come from larger bases. [right]
Learner picked: (2) c is larger than e, because steeper slopes come from larger bases., gut: think-so (thinking: Since 1.25 is steeper than 1, and bigger bases make steeper curves, c has to be larger than e.)
Broadly (verdict it): That's it. At x = 0, e has a slope of 1, so a steeper slope of 1.25 requires a larger base.

## Step 9: The Special Base e (Fact: Because its multiplier is 1, the slope of eˣ at any point equals its height eˣ.)
Broadly (hunch): How does the slope of eˣ at any point compare to the function's value there? Options: (1) It equals the function's value (2) It is always equal to 1 (3) It is always zero
Learner guessed: I don't know
Broadly (teaching): Let's see how the slope of eˣ compares to its height at any point on the curve. Because its multiplier is 1, the slope of eˣ at any point equals its height eˣ. Multiplying any height by 1 leaves the value unchanged.
  - Check a specific point: Look at where x = 2: the height of the curve is e², which is about 7.39.
  - Apply the multiplier rule: For an exponential curve, slope equals the multiplier times height. For base e, that multiplier is 1, so the slope at x = 2 is 1 × 7.39 = 7.39.
  - Recognize the general pattern: Because multiplying by 1 never changes a number, the slope at any point along eˣ is simply 1 × eˣ, which is eˣ itself.
Broadly (check): At a certain point on the curve y = eˣ, the graph has risen to a height of 15. What is the slope of the curve at that exact point?
  (1) 15, because the slope equals 1 times the height. [right]
  (2) 1, because the multiplier for eˣ is always 1. [wrong idea: Thinking the slope always stays 1 because the slope at x = 0 is 1]
  (3) 16, because the slope adds 1 to the height. [wrong idea: Adding 1 instead of multiplying by 1]
Learner picked: (2) 1, because the multiplier for eˣ is always 1., gut: guessing (thinking: They kept saying the slope for e is 1, so maybe the slope is just always 1?)
Broadly (verdict notquite): The multiplier is 1, but slope is the multiplier times the height. Since the height is 15, the slope is 1 × 15.
  [wrong idea: Thinking the slope always stays 1 because the slope at x = 0 is 1]
Broadly (contrast): A line with a constant slope of 1 stays at a 45-degree angle forever. As you move to the right along the curve y = eˣ, what happens to its steepness?
  (1) It stays at the exact same steepness.
  (2) It levels off and becomes completely flat.
  (3) It gets steeper and steeper. [right]
Learner picked: (3) It gets steeper and steeper. (thinking: Since the curve keeps climbing and the height gets bigger, the slope should multiply and get steeper and steeper.)
Broadly (fix): The curve eˣ curves upward faster and faster as it climbs. Its slope is 1 only at x = 0, because the slope equals 1 times whatever height the curve reaches. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 10: The Special Base e (another go at the same Fact) (Fact: Because its multiplier is 1, the slope of eˣ at any point equals its height eˣ.)
Broadly (re-teach)
Broadly (fresh check, same teaching): At a point where the curve y = eˣ reaches a height of 50, what is its slope and why?
Learner: The slope is 50 because you multiply the height of 50 by the multiplier 1., gut: think-so (thinking: Since the multiplier for e is 1, and slope is multiplier times height, 1 times 50 gives 50.)
Broadly (verdict it): That calculation is spot on. Multiplying the height of 50 by the base multiplier of 1 leaves the slope at exactly 50.
  [held: The answer correctly identified that the slope equals 50 at that point.; The reasoning clearly applied the rule that slope equals the multiplier times height, with 1 times 50 equaling 50.]

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential graphs, the slope at any point is just the curve's height multiplied by the slope it has at x = 0. The number e was specifically picked so that its slope at x = 0 is 1. So when you multiply the height eˣ by 1, the slope is just eˣ itself.
Broadly: You clearly tied together how an exponential's slope comes from multiplying its height by the slope at x = 0, and how e makes that multiplier 1. That explains exactly why the slope of eˣ is just eˣ itself.
  [landed]

## Close
Broadly: You saw that e is specially designed to have a multiplier of 1, making its steepness always match its exact height. Next, you can see how scaling the exponent changes that multiplier.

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
      "note": "Broadly re-taught derivative as slope using the analogy of a car's altimeter versus its speedometer.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly re-taught exponential slope proportionality using a concrete worked example with numbers on 2ˣ.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly re-taught the definition of base e using contrasting cases comparing 2ˣ and 3ˣ.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively supported a lost beginner by pivoting to intuitive analogies, concrete numerical examples, and contrasting cases whenever checks were missed. By the end, the learner built a clear conceptual understanding and explained why the derivative of eˣ is eˣ in their own words."
}

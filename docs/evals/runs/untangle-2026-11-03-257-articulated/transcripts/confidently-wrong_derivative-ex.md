Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: Suppose you move along an exponential graph to a point that is twice as high. What happens to the slope of the curve there? Options: (1) The slope increases by two units. (2) The slope becomes four times as steep. (3) The slope becomes twice as steep.
  Learner chose: The slope becomes twice as steep. (right) Thinking: Since it's an exponential curve, if the value doubles, the slope should double as well.
- Q: For a base b, the derivative of b^x is b^x multiplied by a constant number. Where does that constant number come from on the graph? Options: (1) It is the value of the exponent x. (2) It is the slope of the curve at x = 0. (3) It is the height of the curve at x = 1.
  Learner chose: It is the value of the exponent x. (wrong) Thinking: When you take the derivative, you bring down the power x, so that constant multiplier has to come from the exponent x.
- Q: What is the slope of the curve y = e^x at x = 0? Options: (1) Exactly 1 (2) About 2.718 (3) Exactly 0
  Learner chose: Exactly 0 (wrong) Thinking: Using the power rule, the derivative is x*e^(x-1). If you plug in x = 0, you get 0 times e^(-1), which is 0.

## Route
1. Variable in the Power (detour): The power rule works only when the variable is the base, not when the variable is the exponent. | An exponential curve keeps rising everywhere, so its slope never drops to zero just because x is zero.
2. Exponential Slope Proportionality: For any exponential curve, the slope at any point equals its height times the slope at the y-axis.
3. The Natural Base e: The number e is chosen so that the slope of e^x at x = 0 is exactly 1.
4. Derivative of eˣ: Because the slope of an exponential curve is its height times its slope at x = 0, and e^x has a slope of 1 at x = 0, the slope of e^x at any point is simply e^x.

## Step 1: Exponential Slope Proportionality (Fact: For any exponential curve, the slope at any point equals its height times the slope at the y-axis.)
Broadly (hunch): On an exponential curve like 2^x, how does the slope at x = 0 connect to the slope anywhere else? Options: (1) It multiplies the height at that point (2) It adds to the height at that point (3) It has no connection to other points
Learner guessed: (3) It has no connection to other points
Broadly (teaching): It looks like the slope at x = 0 is just one isolated moment, but that initial slant actually sets the scale for the slope everywhere along the curve. For any exponential curve, the slope at any point equals its height times the slope at the y-axis. Scaling the curve's height by an exponential factor stretches both the height and the slope by the exact same amount.
  - Start at the y-axis: At x = 0, the curve y = b^x sits at a height of 1 and has some fixed slope, which we can call L.
  - Shift horizontally: Moving right by x multiplies the height from 1 up to b^x.
  - Steepness scales with height: Because b^(x+h) equals b^x times b^h, the small rise across any step is also multiplied by b^x, so the slope at that point is simply b^x times L.
Broadly (check): A curve y = b^x has a slope of 0.7 at x = 0. What is its slope at the point where the curve reaches a height of 5?
  (1) The slope is 3.5. [right]
  (2) The slope is 5.7. [wrong idea: the slope is added rather than multiplied by the height]
  (3) The slope is 5 times the exponent x. [wrong idea: constant is the power rule exponent]
Learner picked: (3) The slope is 5 times the exponent x., gut: sure (thinking: Taking the derivative always brings down the power, so the slope has to involve the exponent x multiplying the value.)
Broadly (verdict notquite): Exponential curves do not use the power rule. The multiplier is the fixed slope at the y-axis, not the exponent x.
  [wrong idea: constant is the power rule exponent]
Broadly (contrast): At x = 0, the height of 2^x is 1. If the slope at any point came from multiplying by the exponent x, what would the slope of 2^x have to be at x = 0?
  (1) It would have to be 0.7.
  (2) It would have to be 0. [right]
  (3) It would have to be 1.
Learner picked: (2) It would have to be 0. (thinking: Well, if you multiply by x when x = 0, you get 0. That's exactly what I've been saying.)
Broadly (fix): If the exponent multiplied the value, the slope at x = 0 would be zero, making the curve flat where it crosses the y-axis. But 2^x is already rising uphill at x = 0, so the multiplier cannot be the exponent. [wrong idea broke]

Detour: stepping down from Exponential Slope Proportionality to Variable in the Power (missing: power rule versus exponential derivative)

## Step 2: Variable in the Power (Fact: The power rule works only when the variable is the base, not when the variable is the exponent.)
Broadly (hunch): When an expression has its variable in the exponent, like 2^x, can you bring the exponent down to find its slope? Options: (1) Yes, just like x^2 (2) No, that rule breaks
Learner guessed: (1) Yes, just like x^2
Broadly (teaching): Bringing the power down works when the base changes, but 2^x behaves differently because the changing number sits in the exponent. The power rule works only when the variable is the base, not when the variable is the exponent. The power rule was built for a varying base multiplied a fixed number of times, but in an exponential curve, the base is fixed and the number of multiplications changes.
  - Look at what changes: In x^2, the base x changes while the exponent 2 sits still. In 2^x, the base 2 sits still while the exponent x changes.
  - Why the power rule breaks: The power rule brings down a fixed exponent. If you tried to use it on 2^x, you would get x * 2^(x-1), which would say the curve has slope 0 at x = 0, even though 2^x is already rising there.
  - Two different families: Powers of x, like x^2 and x^3, follow the power rule. Curves where x sits up top, like 2^x or e^x, require a rule designed for changing exponents.
Broadly (check): For which expression can you bring the exponent to the front to help find the slope?
  (1) For x^x, because the exponent changes. [wrong idea: the power rule applies whenever the exponent is a variable]
  (2) For 3^x, because it has an exponent. [wrong idea: the power rule applies to any expression with an exponent]
  (3) For x^3, because the variable is the base. [right]
Learner picked: (2) For 3^x, because it has an exponent., gut: sure (thinking: You always bring the exponent down when taking a derivative, so 3^x definitely lets you bring down the power.)
Broadly (verdict notquite): In 3^x, the variable is in the exponent. The power rule only works when the variable is the base.
  [wrong idea: the power rule applies to any expression with an exponent]
Broadly (contrast): The curve y = 2^x rises smoothly across the y-axis, going uphill from left to right. What would the power rule predict for its slope at x = 0?
  (1) It predicts a slope of zero. [right]
  (2) It predicts a slope of two.
  (3) It predicts a slope of one.
Learner picked: (1) It predicts a slope of zero. (thinking: The power rule gives x times 2^(x-1), so at x = 0 it predicts 0 * 2^(-1) which is 0.)
Broadly (fix): Applying the power rule to 2^x gives x times 2^(x-1), which predicts a flat slope of 0 at x = 0. But 2^x is already rising uphill there, showing the power rule gives the wrong answer when the variable is in the exponent. [wrong idea broke]

## Step 3: Variable in the Power (another go at the same Fact) (Fact: The power rule works only when the variable is the base, not when the variable is the exponent.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Between x^5 and 5^x, which one allows you to bring the exponent down to find its slope, and why?
Learner: x^5 allows it, because x is the base and the exponent 5 is just a fixed number, unlike 5^x where the variable is up in the power., gut: think-so (thinking: Wait, the power rule says the slope at x = 0 is 0 for 2^x, but 2^x is clearly slanting up there. So the power rule really must only work for x^5 where x is the base.)
Broadly (verdict it): That distinction is spot on. When the variable is down in the base and the power stays still, the power rule works smoothly.
  [held: The answer correctly selects x^5 because x is the base and the exponent is fixed, while 5^x has the variable in the power.]

## Step 4: Variable in the Power (Fact: An exponential curve keeps rising everywhere, so its slope never drops to zero just because x is zero.)
Broadly (hunch): As you move from left to right along the curve 2^x, does the curve ever level out completely flat? Options: (1) It flattens out at x = 0 (2) It keeps tilting upward everywhere
Learner guessed: (2) It keeps tilting upward everywhere
Broadly (teaching): You noticed that the curve keeps tilting upward everywhere rather than flattening out. An exponential curve keeps rising everywhere, so its slope never drops to zero just because x is zero. Multiplying positive numbers repeatedly means every step to the right reaches a higher value, so the curve is always slanting up.
  - Compare points along the curve: At x = -1 the height of 2^x is 1/2, at x = 0 the height is 1, and at x = 1 the height is 2.
  - Look at the slant across the y-axis: Because the height rises from 1/2 up to 2 as you move across x = 0, the graph is actively climbing right through the vertical axis.
  - Check what zero slope means: A slope of zero means a curve is perfectly flat like a horizontal floor, but an exponential curve is rising at every single point.
Broadly (check): What is true about the slope of 4^x at the point where x = 0?
  (1) The slope is 0 because the curve starts out horizontal before curving up. [wrong idea: exponential curves are flat on the left]
  (2) The slope is 0 because the input x is 0. [wrong idea: setting x to zero makes the slope zero]
  (3) The slope is positive because the curve is climbing as it crosses the axis. [right]
Learner picked: (3) The slope is positive because the curve is climbing as it crosses the axis., gut: sure (thinking: Since 4^x is an exponential function, it's always going uphill and climbing through x = 0, so the slope has to be positive, not 0.)
Broadly (verdict it): The curve rises continuously from left to right. Because it is climbing right through that point, its slope is strictly positive.

Back from the detour through Variable in the Power

## Step 5: Exponential Slope Proportionality (another go at the same Fact) (Fact: For any exponential curve, the slope at any point equals its height times the slope at the y-axis.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed earlier that multiplying the height multiplies the slope by that exact same factor. Because every exponential curve starts at a height of 1 when x is 0, that starting tilt sets the multiplier everywhere. For any exponential curve, the slope at any point equals its height times the slope at the y-axis. Climbing to a new height stretches the curve vertically, multiplying both its height and its steepness by that same amount.
  - Measure at the y-axis: On the curve 2^x, when x = 0, the height is 2^0, which equals 1. A close measurement shows its slope right there at the y-axis is about 0.693.
  - Triple the step to height 8: Now move right to x = 3, where the height has grown 8 times taller, reaching 2^3 = 8.
  - Scale the steepness: Because the curve is 8 times taller, every tiny rise across a step is also 8 times larger. The slope at x = 3 is 8 * 0.693, which equals about 5.544.
Broadly (check): A certain exponential curve has a slope of 1.1 at the y-axis. What is its slope at a point where the curve reaches a height of 4?
  (1) The slope is 4 multiplied by 1.1. [right]
  (2) The slope is 4 plus 1.1. [wrong idea: slopes at the y-axis add instead of multiply]
  (3) The slope is 4 multiplied by the x-coordinate. [wrong idea: constant is the power rule exponent]
Learner picked: (1) The slope is 4 multiplied by 1.1., gut: sure (thinking: Now that I know the power rule doesn't apply here, the slope is just the height times the slope at the y-axis, which is 4 times 1.1.)
Broadly (verdict it): That's it. Since the height is 4 times taller than at the y-axis, the steepness is 4 times the slope at the y-axis.

## Step 6: The Natural Base e (Fact: The number e is chosen so that the slope of e^x at x = 0 is exactly 1.)
Broadly (hunch): Between base 2 (starting slope about 0.69) and base 3 (starting slope about 1.10), what starting slope does base e give? Options: (1) Exactly 1 (2) Exactly 0 (3) About 2.718
Learner guessed: (1) Exactly 1
Broadly (teaching): Between a base 2 curve starting with slope 0.69 and a base 3 curve starting with slope 1.10, base e lands right where the starting slope is exactly 1. The number e is chosen so that the slope of e^x at x = 0 is exactly 1. Tuning the base between 2 and 3 tilts the curve as it crosses the y-axis until its slope there hits 1.
  - Every base sets a starting slope: As an exponential curve crosses the y-axis, a larger base climbs more steeply than a smaller base.
  - The sweet spot between 2 and 3: The curve 2^x crosses with a slope near 0.69, while 3^x crosses with a slope near 1.10.
  - Defining the number e: We choose e (about 2.718) as the exact base whose curve crosses the y-axis with a slope of 1.
Broadly (check): Suppose you look at the curve b^x for a base b that is slightly smaller than e. How does its slope at x = 0 compare to 1?
  (1) The slope is exactly 1, because any base passes through height 1 at the y-axis. [wrong idea: slopes at the y-axis are always one for all bases]
  (2) The slope is less than 1, because smaller bases climb less steeply at the y-axis. [right]
  (3) The slope is greater than 1, because smaller bases tilt upward more sharply near the y-axis. [wrong idea: smaller bases are steeper]
Learner picked: (2) The slope is less than 1, because smaller bases climb less steeply at the y-axis., gut: sure (thinking: Since base e gives a slope of 1, and base 2 gave about 0.69, a base smaller than e has to have a slope less than 1.)
Broadly (verdict it): That's it. Smaller bases climb less steeply as they cross the y-axis, so their slope there is less than 1.

## Step 7: Derivative of eˣ (Fact: Because the slope of an exponential curve is its height times its slope at x = 0, and e^x has a slope of 1 at x = 0, the slope of e^x at any point is simply e^x.)
Broadly (hunch): Knowing that e^x has a slope of 1 at x = 0, how does the slope of e^x compare to the value of the function at any point? Options: (1) It equals the function's value, e^x (2) It is always 1 everywhere (3) It grows faster than e^x
Learner guessed: (1) It equals the function's value, e^x
Broadly (teaching): You thought the slope equals the function's value e^x, and that puts both pieces together. Because the slope of an exponential curve is its height times its slope at x = 0, and e^x has a slope of 1 at x = 0, the slope of e^x at any point is simply e^x. Multiplying the curve's height by 1 leaves the height unchanged.
  - Recall the exponential slope rule: For any exponential curve, the slope at any point is its height times its slope at x = 0.
  - Insert the starting slope for base e: The base e is specifically chosen so that its slope at x = 0 is 1.
  - Multiply by 1: At any point, the slope of e^x is (e^x) * 1, which simplifies directly to e^x.
Broadly (check): At a point on the curve y = e^x where the height is 7, what is the slope of the curve?
  (1) The slope is 7, matching the height exactly. [right]
  (2) The slope is 1, regardless of how high the curve climbs. [wrong idea: confusing the slope everywhere with the starting slope at x = 0]
  (3) The slope is 7 multiplied by the value of x. [wrong idea: falling back to the power rule exponent]
Learner picked: (1) The slope is 7, matching the height exactly., gut: sure (thinking: Since the slope of an exponential curve is its height times the slope at x = 0, and e^x has a slope of 1 at x = 0, the slope is just 7 * 1 = 7.)
Broadly (verdict it): That's it. Because the slope at x = 0 is 1, the slope at any point is the height times 1.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope at any point is its height times its slope at x = 0. The number e was specifically chosen so that the slope of e^x at x = 0 is exactly 1. So when you find the derivative at any point, it's just the height e^x times 1, which gives you e^x.
Broadly: You connected how any exponential slope scales with height right to the choice of e giving a starting slope of 1. That makes the entire reason eˣ matches its slope click into place.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope directly with its height, and e is simply the special base deliberately picked so that multiplier is 1. The next step begins when you change the exponent itself, like e^(2x), to see how stretching the curve changes that clean 1-to-1 match between slope and height.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 6,
      "note": "The hunch asks what slope base e gives \"Between base 2 (starting slope about 0.69) and base 3 (starting slope about 1.10)\", where \"Exactly 1\" is the only option in that numerical interval."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 5,
      "note": "Broadly retaught exponential slope proportionality using a concrete numerical worked example with base 2 (\"On the curve 2^x, when x = 0...\").",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively dismantled the learner's strong power-rule misconception by taking an appropriate detour to address variable exponents before returning to slope proportionality. The learner fully grasped why e was chosen and gave a clear, accurate explanation of the goal in their own words."
}

Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a function give you at any chosen input? Options: (1) The total area trapped under the curve up to that point. (2) The slope of the line touching the curve at that point. (3) The height of the curve above the horizontal axis.
  Learner chose: The slope of the line touching the curve at that point. (right) Thinking: The derivative is just the slope or rate of change at that point.
- Q: If the derivative of a curve is twice as big at input A as it is at input B, what is happening to the curve? Options: (1) The input value at A is twice as far along as at input B. (2) The curve sits twice as high off the axis at input A as at input B. (3) The curve rises twice as steeply at input A as at input B.
  Learner chose: The curve rises twice as steeply at input A as at input B. (right) Thinking: Since the derivative is the slope, having twice the derivative means it's twice as steep.
- Q: Suppose an exponential curve doubles in height between two points. What happens to its slope? Options: (1) The slope becomes four times as steep. (2) The slope stays the same because the base did not change. (3) The slope doubles along with the height.
  Learner chose: The slope doubles along with the height. (right) Thinking: Exponential growth curves have steepness proportional to their height, so if height doubles, slope doubles.
- Q: For a general exponential curve bˣ, what fixes the multiplier that turns height into slope? Options: (1) The base number b you chose for the curve. (2) The specific input value x you plug in. (3) A fixed constant that is identical for every base.
  Learner chose: The specific input value x you plug in. (wrong) Thinking: If the derivative brings down the exponent like power rule, the input x controls the multiplier in front of the height.
- Q: What is the slope of the curve y = eˣ at the point where it crosses the vertical axis at x = 0? Options: (1) The slope is 1. (2) The slope is 0. (3) The slope is approximately 2.718.
  Learner chose: The slope is 0. (wrong) Thinking: Using the power rule on e^x gives x*e^(x-1). If x is 0, then 0 times anything is 0, so the slope must be 0.

## Route
1. Derivative as Slope: The derivative of a curve at a point equals the slope of the line touching it there. | A steeper tangent line means the function's output changes faster per unit of input.
2. Exponential slope multiplier: For any exponential curve bˣ, the slope at any point equals its height times a fixed multiplier set entirely by the base b.
3. The base e: The number e is chosen so that the slope of y = eˣ at x = 0 is exactly 1. | Because the slope of eˣ at x = 0 is 1 and its height is 1, the fixed multiplier for the base e is 1.
4. Derivative of eˣ: At every point on y = eˣ, the slope equals the height, which means the derivative of eˣ is eˣ.

## Step 1: Exponential slope multiplier (Fact: For any exponential curve bˣ, the slope at any point equals its height times a fixed multiplier set entirely by the base b.)
Broadly (hunch): As you move right along an exponential curve bˣ, what happens to the ratio of its slope to its height? Options: (1) The ratio stays the exact same number everywhere (2) The ratio grows larger as x increases (3) The ratio shrinks smaller as x increases
Learner guessed: (2) The ratio grows larger as x increases
Broadly (teaching): You wondered if the ratio of slope to height grows larger as x increases. For any exponential curve bˣ, the slope at any point equals its height times a fixed multiplier set entirely by the base b. Factoring bˣ out of the slope calculation leaves an expression that has no x in it at all.
  - Look at the change in height: To find the slope at an input x, compare the height at x + h to the height at x. The change in height is b^(x+h) - b^x.
  - Factor out the height: Using exponent rules, b^(x+h) is b^x * b^h. That turns the change into b^x * (b^h - 1).
  - Separate the input from the base: Dividing by the tiny step h gives b^x * [(b^h - 1) / h]. The height b^x sits outside, while the fraction inside depends only on the base b.
Broadly (check): For the curve y = 2ˣ, the multiplier is about 0.693. At x = 1, its height is 2 and its slope is about 1.39. What is its slope at x = 4, where its height is 16?
  (1) 4 times 16, because the power comes down in front of the height. [wrong idea: confusing the exponential rule with the power rule]
  (2) 16 times (4 * 0.693), because the input x scales the multiplier. [wrong idea: thinking the multiplier varies with x]
  (3) 16 times 0.693, because the multiplier stays the same everywhere on the curve. [right]
Learner picked: (1) 4 times 16, because the power comes down in front of the height., gut: sure (thinking: By the power rule, you bring the power down in front, so at x = 4 the derivative brings down a 4 in front.)
Broadly (verdict notquite): That is how powers like x⁴ behave, not an exponential curve like 2ˣ. For an exponential, slope is height times the base's multiplier.
  [wrong idea: confusing the exponential rule with the power rule]
Broadly (contrast): Take the curve y = 2ˣ at x = 0. Its height is 1, and its slope is about 0.693. If the power rule applied to 2ˣ, what would it predict for the slope at x = 0?
  (1) A slope of 1.
  (2) A slope of 0. [right]
  (3) A slope of 0.693.
Learner picked: (2) A slope of 0. (thinking: If you applied the power rule, bringing down the exponent 0 as a multiplier gives 0 times anything, which is 0.)
Broadly (fix): The power rule treats the exponent as a fixed number, which would drop a 0 in front and make the slope zero. On the actual curve 2ˣ, the slope is never zero because the exponent is the variable, not a fixed power. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Exponential slope multiplier (another go at the same Fact) (Fact: For any exponential curve bˣ, the slope at any point equals its height times a fixed multiplier set entirely by the base b.)
Broadly (re-teach)
Broadly (fresh check, same teaching): For the curve y = 3ˣ, the multiplier is about 1.10. At a point where the curve reaches a height of 9, what is its slope?
  (1) 1.10 times 9, using the fixed base multiplier. [right]
  (2) 2 times 9, using the input power as the multiplier. [wrong idea: thinking the input replaces the fixed base multiplier]
  (3) 3 times 9, using the base itself as the multiplier. [wrong idea: thinking the base replaces the fixed base multiplier]
Learner picked: (2) 2 times 9, using the input power as the multiplier., gut: sure (thinking: Since height is 9, x must be 2 because 3^2 = 9. If the power comes down in front, you get 2 times 9.)
Broadly (verdict notquite): The multiplier comes from the base 3, not the input. The slope is the height times that fixed number.
  [wrong idea: thinking the input replaces the fixed base multiplier]
Broadly (contrast): For y = 2ˣ, the multiplier is about 0.693. At the input x = 0, the curve is rising and has a slope of about 0.693. If the input x acted as the multiplier, what slope would you get at x = 0?
  (1) A slope of 0 [right]
  (2) A slope of 1
  (3) A slope of 0.693
Learner picked: (1) A slope of 0 (thinking: If the input x were the multiplier, multiplying by 0 gives 0.)
Broadly (fix): If the input x were the multiplier, the slope at x = 0 would be 0, which would mean a flat line. In reality, the curve is visibly rising there with a slope of 0.693, because the multiplier comes from the base rather than the input. [wrong idea broke]
  [miss read as: wrong-idea, deep]

## Step 3: Exponential slope multiplier (another go at the same Fact) (Fact: For any exponential curve bˣ, the slope at any point equals its height times a fixed multiplier set entirely by the base b.)
Broadly (re-teach, angle: contrasting-case) [another contrast: the wrong idea is deep]
Broadly (teaching): Bringing down the exponent feels natural from the power rule, but powers and exponentials swap which part stays fixed and which part moves. For any exponential curve bˣ, the slope at any point equals its height times a fixed multiplier set entirely by the base b. Because the variable sits in the exponent rather than the base, taking a tiny step forward scales the current height by the same factor everywhere along the curve.
  - Compare the two kinds of powers: In a power curve like x³, the base changes as you move along x, but the power stays fixed at 3; bringing the power down works because the base is the variable.
  - Look at an exponential curve: In an exponential curve like 3ˣ, the base 3 stays fixed while the power x changes; moving right by 1 always multiplies the height by 3, no matter what x is.
  - Notice how the slope responds: Because stepping forward always multiplies the existing height by the exact same amount, the slope is always proportional to the height by a fixed number set only by 3, never by x.
Broadly (check, in your own words): A curve y = 4ˣ has a fixed multiplier of about 1.39. At a point where the height is 64, how do you find the slope?
Learner: You multiply the height 64 by the base's multiplier 1.39., gut: think-so (thinking: Wait, they keep pointing out that at x = 0 the slope isn't 0, so the power rule actually breaks here since x is in the exponent. So it must just be height times that base multiplier.)
Broadly (verdict it): That's it. When the variable is up in the power, the slope simply scales the current height by the base's own fixed multiplier.
  [held: The answer correctly calculates the slope by multiplying the height by the base's fixed multiplier.; The reasoning spots that because the variable sits in the exponent, the power rule breaks and the multiplier is set entirely by the base.]

## Step 4: The base e (Fact: The number e is chosen so that the slope of y = eˣ at x = 0 is exactly 1.)
Broadly (hunch): At x = 0, the curve y = 2ˣ has a slope around 0.69, and y = 3ˣ has a slope around 1.10. What base would have a slope of exactly 1 at that same point? Options: (1) A base between 2 and 3 (2) A base exactly equal to 2.5 (3) A base greater than 3
Learner guessed: (1) A base between 2 and 3
Broadly (teaching): A base between 2 and 3 hits that target slope of 1. That unique base is the number e, roughly 2.718. The number e is chosen so that the slope of y = eˣ at x = 0 is exactly 1. As you change the base from 2 to 3, the steepness at the vertical axis grows smoothly from 0.69 to 1.10, crossing 1 at e.
  - Every base picks an initial slope: Every exponential curve bˣ crosses the vertical axis at a height of 1 when x is 0. Its slope at that crossing is set entirely by the base b.
  - Tuning the base to 1: Base 2 is too gentle at the crossing with slope 0.69, while base 3 is too steep with slope 1.10. Picking the base e, roughly 2.718, dials that starting slope to exactly 1.
Broadly (check): A mystery exponential curve y = bˣ has a slope of 0.85 when it crosses the vertical axis at x = 0. How does this base b compare to e?
  (1) The base b is smaller than e. [right]
  (2) The base b is larger than e. [wrong idea: thinking a smaller initial slope means a larger base]
  (3) The base b must be equal to e. [wrong idea: thinking initial slope is always 0 or unrelated to base value]
Learner picked: (1) The base b is smaller than e., gut: sure (thinking: Since the slope for e at x = 0 is 1, and 0.85 is less steep than 1, the base b has to be smaller than e.)
Broadly (verdict it): That's it. Since base e gives a slope of 1 at x = 0, a shallower slope like 0.85 means the base must be less than e.

## Step 5: The base e (Fact: Because the slope of eˣ at x = 0 is 1 and its height is 1, the fixed multiplier for the base e is 1.)
Broadly (hunch): Knowing that slope equals height times a base-dependent multiplier, what multiplier does the base e produce? Options: (1) 1 (2) e (3) ln(2) (4) It changes with x
Learner guessed: (1) 1
Broadly (teaching): A multiplier of 1 is spot on. Because the slope of eˣ at x = 0 is 1 and its height is 1, the fixed multiplier for the base e is 1. The fixed multiplier is the ratio of slope to height at any point, and dividing 1 by 1 leaves 1.
  - Check the point at x = 0: Every curve bˣ sits at height 1 when x is 0, since any base to the power 0 equals 1.
  - Compare slope to height: The base e is defined to have a slope of exactly 1 at that same point, making slope equal to height.
  - Lock in the multiplier: Since the multiplier for any base stays the same everywhere, the multiplier for e must be 1 for the entire curve.
Broadly (check): At a point where the curve y = eˣ reaches a height of 50, what is its slope?
  (1) The slope is 50. [right]
  (2) The slope is 50 times the input x. [wrong idea: reverting to the power rule by multiplying the height by its exponent]
  (3) The slope is 1. [wrong idea: thinking the slope remains 1 everywhere because it was 1 at the intercept]
Learner picked: (1) The slope is 50., gut: sure (thinking: Since the multiplier for e is 1, the slope is just the height times 1, which is 50.)
Broadly (verdict it): That's it. Because the multiplier is 1, the slope matches the height of 50 exactly.

## Step 6: Derivative of eˣ (Fact: At every point on y = eˣ, the slope equals the height, which means the derivative of eˣ is eˣ.)
Broadly (hunch): Since the slope multiplier for eˣ is 1, how does the slope at any point compare to the height at that point? Options: (1) The slope equals the height (2) The slope is 1 everywhere (3) The slope is e times the height
Learner guessed: (1) The slope equals the height
Broadly (teaching): You noticed that the slope equals the height. At every point on y = eˣ, the slope equals the height, which means the derivative of eˣ is eˣ. The slope of an exponential curve is its height times its base multiplier, and for base e that multiplier is 1.
  - Slope equals height: Every exponential curve has slope equal to its height times a multiplier. For the curve y = eˣ, that multiplier is 1, so the slope at any point is simply the height eˣ.
  - The derivative is eˣ: The derivative gives the slope of the curve at any input x. Because the slope at input x is always eˣ, the derivative of eˣ is eˣ.
Broadly (check): Suppose a point moves along the curve y = eˣ until its derivative reaches 12. What is the height of the curve at that point?
  (1) The height is 12 times e. [wrong idea: thinking you must multiply by e to get the height from the derivative]
  (2) The height is 11. [wrong idea: thinking you take the natural log or subtract 1 to reverse the derivative]
  (3) The height is 12. [right]
Learner picked: (3) The height is 12., gut: sure (thinking: Since the multiplier for e is 1, the slope and height are always the same. So if the derivative is 12, the height must also be 12.)
Broadly (verdict it): The derivative equals the slope, and on y = eˣ the slope always matches the height.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve, the slope is always proportional to the height by a fixed multiplier from the base. The number e is specifically chosen so that its slope at x = 0 is 1, which means its multiplier is 1. Because of that, the slope is always equal to the height at every single point, so the derivative of eˣ is just eˣ.
Broadly: You tied every piece together cleanly: how the base sets the multiplier, why picking a slope of 1 at x = 0 makes that multiplier 1, and why that keeps the slope and height identical everywhere.
  [landed]

## Close
Broadly: You saw that the number e is defined specifically so its multiplier is 1, locking the slope and height of eˣ to be identical everywhere. Next, we will look at how changing the exponent, like in e²ˣ, scales that slope.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 6,
      "note": "The hunch asks how slope compares to height right after stating \"Since the slope multiplier for eˣ is 1\", directly giving away that the slope equals the height."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 3,
      "note": "Broadly re-taught the exponential slope multiplier using a contrasting-case angle comparing power curves like x³ to exponential curves like 3ˣ.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The session effectively broke down the learner's persistent power-rule misconception by contrasting powers with exponentials. By the end, the learner independently and clearly articulated why the derivative of eˣ is eˣ."
}

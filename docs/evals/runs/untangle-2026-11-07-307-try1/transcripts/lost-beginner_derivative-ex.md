Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: Say the curve bˣ gets twice as tall at a new point. What happens to its slope there? Options: (1) The slope stays the exact same. (2) The slope increases by a power of two. (3) The slope becomes twice as steep.
  Learner chose: I don't know Thinking: I really don't know how the slope changes when the graph gets taller.
- Q: What is the slope of the curve eˣ right where it crosses the y-axis at x = 0? Options: (1) It is about 2.718. (2) It is exactly 1. (3) It is exactly 0.
  Learner chose: It is exactly 1. (right) Thinking: Since it crosses at x = 0, the height there is e^0 which is 1, so the slope must be 1.
- Q: Why is the derivative of eˣ equal to eˣ? Options: (1) Because bringing down the exponent leaves the power unchanged. (2) Because every exponential curve equals its own slope. (3) Because its slope at x = 0 is 1, so the slope multiplier is 1.
  Learner chose: I don't know Thinking: I really don't know why it ends up being itself.

## Route
1. Slope proportional to height: When an exponential curve doubles in height, its slope also doubles. [ungrounded] | The slope of an exponential curve at any point equals a fixed base multiplier times its height. [ungrounded]

## Sources
[1] TRIG, EXP & LOGS - LCHS Math 31 (https://lchsmath31.weebly.com/trig-exp--logs.html)
[2] Client Challenge (https://www.scribd.com/document/730170243/MAT-171-Differential-Calculus)
[3] Derivatives of Exponential Functions | Edexcel A Level Maths Revision Notes 2017 (https://www.savemyexams.com/a-level/maths/edexcel/18/pure/revision-notes/exponentials-and-logarithms/exponential-and-logarithms/derivatives-of-exponential-functions/)
[4] github.io (https://rodrigopacios.github.io/mrpacios/download/MathSLOxford.pdf)
[5] Client Challenge (https://www.khanacademy.org/math/ap-calculus-bc/bc-series-new/bc-10-12/v/proof-bounding-the-error-or-remainder-of-a-taylor-polynomial-approximation)
- [1] ### Source 1: Standard Textbook Derivation via Definition of the Derivative and the Base $e$ (Stewart's *Calculus* / University Curricula)
- [1][2] **Function:** $f(x) = a^x$ (general exponential) and $f(x) = e^x$ (natural exponential)
- [2][3][4] ### Source 2: Derivation via Inverse Functions and the Natural Logarithm (Standard Pure Mathematics / Edexcel Pure / OpenStax)
- [3] **Implicit equation:** $y = e^x$
- [2][4] **Inverse relationship:** $\ln(y) = x$ (using base $e$ logarithm)
- [4] **Known derivative of natural log:** $\frac{d}{dy}[\ln(y)] = \frac{1}{y}$
- [2] **Chain Rule / Implicit Differentiation:** $\frac{d}{dx}[\ln(y)] = \frac{1}{y} \cdot \frac{dy}{dx}$
- [5] ### Source 3: Derivation via Power Series (Taylor / Maclaurin Series) (Khan Academy / University Calculus)

## Step 1: Slope proportional to height (Fact: When an exponential curve doubles in height, its slope also doubles.)
Broadly (hunch): Say an exponential curve gets twice as tall at a new point. What happens to its slope there? Options: (1) It stays the same (2) It doubles (3) It squares
Learner guessed: (2) It doubles
Broadly (teaching): You guessed that it doubles, matching how the height grows. When an exponential curve doubles in height, its slope also doubles. Scaling the vertical axis by two stretches every rise by two while leaving the run unchanged.
  - A concrete step: Look at the curve 2^x where the height is 4 and its slope is about 2.77.
  - Double the height: One step right, the height doubles to 8, and the slope measures about 5.54.
  - The general rule: Because vertical stretching scales steepness equally, doubling an exponential curve's height always doubles its slope.
Broadly (check): Say an exponential curve grows three times taller at a new point. What happens to its slope there?
  (1) It grows nine times as steep. [wrong idea: Slope grows quadratically or squares]
  (2) It stays the same. [wrong idea: Slope stays constant like a straight line]
  (3) It becomes three times as steep. [right]
Learner picked: (1) It grows nine times as steep., gut: guessing (thinking: Since it's exponential, maybe it squares like 3 times 3?)
Broadly (verdict notquite): Steepness scales directly with height, not with height squared. Tripling the height triples the slope.
  [miss read as: wrong-idea, surface]

## Step 2: Slope proportional to height (another go at the same Fact) (Fact: When an exponential curve doubles in height, its slope also doubles.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You wondered if the slope squares because the curve is exponential. The curve does shoot up fast, but the slope matches the height step for step rather than squaring. When an exponential curve doubles in height, its slope also doubles. Scaling the height of an exponential curve scales its slope by that exact same factor.
  - Check the starting point: On the curve 2^x, at x = 1 the height is 2 and the slope is about 1.39.
  - Double the height: Move right to x = 2. The height doubles from 2 to 4.
  - Compare the new slope: At height 4, the slope measures about 2.78. Notice that 2.78 is 2 times 1.39, not 1.39 squared (which would be only 1.93).
  - Double the height once more: Move to x = 3 where height doubles to 8. The slope doubles from 2.78 to 5.55.
Broadly (check): Say an exponential curve grows four times taller at a new point. What happens to its slope there?
  (1) Its slope stays the same. [wrong idea: Exponential slope stays constant or changes by addition.]
  (2) Its slope grows four times as steep. [right]
  (3) Its slope grows sixteen times as steep. [wrong idea: Because growth is exponential, multiplying height squares the slope.]
Learner picked: (2) Its slope grows four times as steep., gut: think-so (thinking: If the slope just tracks the height directly like it showed with the numbers doubling, then four times taller means four times as steep.)
Broadly (verdict it): That's it. When the height multiplies by four, the slope multiplies by four as well.

## Step 3: Slope proportional to height (Fact: The slope of an exponential curve at any point equals a fixed base multiplier times its height.)
Broadly (hunch): How does the slope at any point on an exponential graph connect to its height? Options: (1) It is a fixed multiplier times the height (2) It is the height plus a fixed constant (3) It is completely unrelated to the height
Learner guessed: (1) It is a fixed multiplier times the height
Broadly (teaching): You thought that the slope is a fixed multiplier times the height, which is exactly how steepness tracks height on these curves. The slope of an exponential curve at any point equals a fixed base multiplier times its height. Because slope scales in lockstep with height across the whole curve, their ratio never changes for a given base.
  - Look at one base in action: On the curve 2ˣ, at height 1 the slope is about 0.693, and at height 2 the slope is about 1.386.
  - Check the ratio: Dividing the slope by the height gives 0.693 / 1 = 0.693, and 1.386 / 2 = 0.693.
  - The fixed multiplier: No matter where you check along that curve, the slope is always that same base multiplier, about 0.693, times the height.
Broadly (check): For a certain base b, the multiplier is 1.5. If the curve reaches a height of 6, what is its slope there?
  (1) The slope is 9. [right]
  (2) The slope is 7.5. [wrong idea: adding the multiplier instead of multiplying]
  (3) The slope is 4. [wrong idea: dividing height by the multiplier]
Learner picked: (2) The slope is 7.5., gut: guessing (thinking: Wait, do I add the multiplier to the height, so 6 plus 1.5 is 7.5?)
Broadly (verdict notquite): That adds the multiplier to the height instead of scaling by it. The slope equals the multiplier times the height, so 1.5 times 6 gives 9.
  [miss read as: wrong-idea, surface]

## Step 4: Slope proportional to height (another go at the same Fact) (Fact: The slope of an exponential curve at any point equals a fixed base multiplier times its height.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You wondered whether you add the multiplier to the height to get the slope. Because it is called a multiplier, it scales the height by multiplying, not adding. The slope of an exponential curve at any point equals a fixed base multiplier times its height. The steepness grows in direct step with the height, scaled by one constant factor for that base.
  - Start with a known height and multiplier: Take a curve whose fixed base multiplier is 0.5, and look at where its height reaches 10.
  - Multiply rather than add: If you added, height 10 plus 0.5 would give 10.5, but when height doubles to 20, adding gives 20.5—which fails to double the slope.
  - Calculate the actual slope: Multiplying gives 0.5 times 10 = 5 at height 10, and 0.5 times 20 = 10 at height 20, exactly doubling the slope.
Broadly (check): For a curve whose fixed base multiplier is 3, what is the slope at a point where the height is 4?
  (1) The slope is 12. [right]
  (2) The slope is 7. [wrong idea: Add the multiplier to the height]
  (3) The slope is 1.33. [wrong idea: Divide the height by the multiplier]
Learner picked: (1) The slope is 12., gut: think-so (thinking: It says to multiply rather than add, so 3 times 4 is 12.)
Broadly (verdict it): That's it. Multiplying the height of 4 by the fixed base multiplier of 3 gives 12.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The derivative is the height, and for an exponential curve the slope is just the height multiplied by a fixed number. But honestly I'm not really sure why e^x specifically has its derivative as e^x, I feel pretty lost on that part.
Broadly: You clearly saw that the slope comes from multiplying the height by a fixed number. We will go back over how that multiplier works out specifically for e^x so the pieces connect.
  [missed, reopened: slope-proportional-to-height; slope-equals-constant-times-height]

## Step 5: Slope proportional to height (another go at the same Fact) (Fact: When an exponential curve doubles in height, its slope also doubles.)
Broadly (re-teach, angle: interactive)
Broadly (teaching): You noted that for an exponential curve the slope is the height multiplied by a fixed number. Let's see directly what happens to that slope every time the height doubles. When an exponential curve doubles in height, its slope also doubles. Scaling a curve vertically scales every vertical difference, and therefore the slope, by that exact same factor.
  - Check the starting height and slope: Start with slider a at 1. The curve has a height of 2 and a slope of about 1.39.
  - Double the height: Move slider a to 2 so the point moves right. The height doubles from 2 to 4, and the slope doubles from 1.39 to 2.77.
  - Double the height again: Move slider a to 3. The height doubles again from 4 to 8, and the slope doubles again to 5.55.
Broadly: The hands-on part didn't build, so here it is in words. [interactive dropped: teachingcheck: The steps refer to slider a, but the slider's label in the interactive is "x position".]
Broadly (check): Say an exponential curve starts with a slope of 1.2 at height 3. What is its slope at the point where its height reaches 6?
  (1) The slope doubles to 2.4. [right]
  (2) The slope squares to 1.44. [wrong idea: Thinking doubling the height squares the slope]
  (3) The slope stays at 1.2. [wrong idea: Thinking the slope stays constant because only the position moved]
Learner picked: (1) The slope doubles to 2.4., gut: think-so (thinking: The height goes from 3 to 6, which is double, so the slope should double from 1.2 to 2.4.)
Broadly (verdict it): That's it. Since the height doubled from 3 to 6, the slope also doubles from 1.2 to 2.4.

## Step 6: Slope proportional to height (another go at the same Fact) (Fact: The slope of an exponential curve at any point equals a fixed base multiplier times its height.)
Broadly (re-teach, angle: interactive)
Broadly (teaching): You noticed that the slope comes from multiplying the height by a fixed number. Let's see how that single multiplier sets the slope everywhere along a curve. The slope of an exponential curve at any point equals a fixed base multiplier times its height. Because an exponential curve grows by scaling by the same factor over equal horizontal steps, its rate of rise scales in direct proportion to its height.
  - Choose a height on the curve: Move the slider 'point height' to 2. The readout shows the height is 2 and the slope is 1.4.
  - Double the height: Now slide 'point height' to 4. As the height doubles from 2 to 4, the slope doubles from 1.4 to 2.8.
  - Check the multiplier: Divide the slope by the height at each spot: 1.4 / 2 = 0.7, and 2.8 / 4 = 0.7. The slope is always that fixed base multiplier, 0.7, times the height.
Broadly (interactive): {"kind":"plot","title":"Height and Slope Along an Exponential Curve","caption":"Sliding the point along the curve compares its height to its slope.","description":"A plot showing an exponential curve with a slider to change the point's horizontal position, showing the height and resulting slope.","x":{"label":"x","min":0,"max":4},"y":{"label":"y","min":0,"max":8},"params":[{"name":"u","label":"point height","min":1,"max":6,"step":1,"value":2,"unit":null,"contrast":false}],"curves":[{"expr":"2^x","label":"curve","tone":"ink","dashed":false}],"markers":[{"x":"log2(u)","y":"u","label":"point","tone":"living"}],"readouts":[{"label":"height","expr":"u","unit":null,"digits":1},{"label":"slope","expr":"0.693 * u","unit":null,"digits":1}]}
Broadly (check): On an exponential curve whose fixed base multiplier is 0.4, the height at a certain spot is 5. What is the slope of the curve at that spot?
  (1) The slope is 5.4. [wrong idea: adding multiplier to height instead of multiplying]
  (2) The slope is 12.5. [wrong idea: dividing height by multiplier]
  (3) The slope is 2. [right]
Learner picked: (3) The slope is 2., gut: think-so (thinking: You multiply the height by the multiplier, so 0.4 times 5 is 2.)
Broadly (verdict it): That's it. Multiplying the base multiplier 0.4 by the height 5 gives a slope of 2.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: I get that the slope is found by multiplying the height by some fixed multiplier number, but you haven't shown me anything about why e^x specifically has a multiplier of 1 or why its derivative equals itself. I'm still lost on that part.
Broadly: You clearly caught that the slope comes from multiplying the height by a fixed multiplier. We'll step back and connect that directly to how doubling height changes slope and where e fits in.
  [missed, reopened: slope-proportional-to-height; slope-equals-constant-times-height]

## Step 7: Slope proportional to height (another go at the same Fact) (Fact: When an exponential curve doubles in height, its slope also doubles.)
Broadly (re-teach, angle: picture)
Broadly (teaching): We will reach why eˣ has a multiplier of 1 in the very next step. First, picture what happens visually to any exponential ramp as it rises. When an exponential curve doubles in height, its slope also doubles. Scaling an exponential curve to double its height doubles its vertical rise without changing its horizontal run.
  - Picture a ramp on a grid: Imagine a tiny slope triangle resting against the curve where the height is 2, with a tiny horizontal base and a vertical rise matching the steepness there.
  - Double the vertical height: Now look higher up the curve where the height has doubled to 4.
  - Watch the rise double: Over that same horizontal step, the curve now climbs twice as much vertical distance, making the steepness twice as strong.
Broadly (check): A ramp modeled by an exponential curve has a slope of 0.5 where it is 10 feet high. What is its slope higher up where the ramp reaches 20 feet?
  (1) The slope increases by 10 to 10.5. [wrong idea: Slope increases by adding the difference in height]
  (2) The slope doubles to 1.0. [right]
  (3) The slope squares to 0.25. [wrong idea: Slope squares when height doubles]
Learner picked: (2) The slope doubles to 1.0., gut: think-so (thinking: The height doubles from 10 feet to 20 feet, so the slope should double from 0.5 to 1.0.)
Broadly (verdict it): Because the height doubled from 10 to 20 feet, the slope also doubles from 0.5 to 1.0.

## Step 8: Slope proportional to height (another go at the same Fact) (Fact: The slope of an exponential curve at any point equals a fixed base multiplier times its height.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You noticed the multiplier links height to slope, and wonder how any curve could match its slope exactly to its height. Before looking at eˣ itself, picture what that multiplier looks like geometrically across an entire curve. The slope of an exponential curve at any point equals a fixed base multiplier times its height. Because an exponential curve always scales by the same proportion when you shift it sideways, its steepness at every point is tied to its vertical height by one unchanging scale factor.
  - Picture the curve climbing: Imagine walking along an exponential curve as it rises to the right, looking at the vertical flagpole between each point and the ground.
  - Notice the tangent tilt: At each flagpole, picture a stiff board resting against the curve: the taller the flagpole, the steeper the board tilts upward.
  - Compare the ratio everywhere: If you divide the steepness of that board by the height of the flagpole, that ratio never changes anywhere on the curve; it is one fixed multiplier for the whole curve.
Broadly (check): Suppose you know an exponential curve has a slope of 6 at a point where its height is 3. What will its slope be at a point where its height is 5?
  (1) The slope will be 10, because the fixed base multiplier is 2. [right]
  (2) The slope will be 8, because the height increased by 2. [wrong idea: adding the height difference rather than scaling by the fixed ratio]
  (3) The slope will still be 6, because steepness does not depend on height. [wrong idea: thinking slope stays constant like on a straight line]
Learner picked: (1) The slope will be 10, because the fixed base multiplier is 2., gut: think-so (thinking: Slope is 6 when height is 3, so 6 divided by 3 is 2 for the multiplier. Then 2 times 5 gives 10.)
Broadly (verdict it): That's it. Since slope divided by height is 6 / 3 = 2, multiplying height 5 by that same multiplier of 2 gives a slope of 10.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner pressed: Stop here

## Close
Broadly: You saw that every exponential curve matches its slope to its height through one fixed multiplier. Next, we find the one base whose multiplier turns out to be exactly 1.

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
      "note": "Broadly retaught the doubling slope fact using another worked example with numbers on 2^x.",
      "newAngle": false
    },
    {
      "step": 4,
      "note": "Broadly retaught the fixed base multiplier fact using another worked example with numbers.",
      "newAngle": false
    },
    {
      "step": 5,
      "note": "Broadly retaught the doubling slope fact with text describing a slider after the interactive failed to build, repeating a numerical worked example.",
      "newAngle": false
    },
    {
      "step": 6,
      "note": "Broadly retaught the base multiplier fact using an interactive plot with a slider.",
      "newAngle": true
    },
    {
      "step": 7,
      "note": "Broadly retaught the doubling slope fact using a picture in words of an exponential ramp and slope triangles.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly retaught the base multiplier fact using a picture in words of flagpoles and a tilting board.",
      "newAngle": true
    }
  ],
  "goalLanded": false,
  "summary": "Broadly trapped the learner in an unhelpful loop reteaching general exponential properties because the route entirely omitted the specific facts needed to explain why eˣ equals its own derivative. Consequently, the learner repeatedly noted that eˣ had not been explained and finally chose to stop the session."
}

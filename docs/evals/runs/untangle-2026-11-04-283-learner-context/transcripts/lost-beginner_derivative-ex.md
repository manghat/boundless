Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you about one point on it? Options: (1) The steepness of the line touching the curve at that point. (2) The total area trapped under the curve up to that point. (3) The height of the curve above the horizontal axis.
  Learner chose: The height of the curve above the horizontal axis. (wrong) Thinking: I think it tells you how high up the curve is at that spot.
- Q: On the curve y = 2ˣ, the height doubles as you move right. What happens to the curve's slope when its height doubles? Options: (1) The slope increases by 2. (2) The slope stays the same. (3) The slope doubles.
  Learner chose: I don't know Thinking: I really don't know how slope connects to the height doubling.
- Q: What is the slope of the curve y = eˣ at the point (0, 1)? Options: (1) The slope is 0. (2) The slope is about 2.718. (3) The slope is exactly 1.
  Learner chose: The slope is exactly 1. (right) Thinking: At (0, 1), the point is 1 high, so if the derivative or slope is the height, it should be 1.
- Q: Why is the derivative of eˣ equal to eˣ at every point? Options: (1) Because the exponent drops to the front as a multiplier. (2) Because every exponential curve has a derivative equal to itself. (3) Because its slope equals its height multiplied by its slope at x = 0, which is 1.
  Learner chose: I don't know Thinking: I really don't know why, this feels way too complicated.

## Route
1. Derivative as Slope: The derivative at a point measures how steeply the curve is tilting, not how high up it sits.
2. Exponential Growth Rate: On any exponential curve y = bˣ, doubling the height doubles the steepness. | For any base b, the slope of y = bˣ equals its height multiplied by a fixed number set by that base.
3. The Natural Base e: The base e is chosen specifically so that its fixed slope multiplier is exactly 1. | Because the multiplier for base e is 1, the slope of y = eˣ at every point is exactly its height, eˣ.

## Step 1: Derivative as Slope (Fact: The derivative at a point measures how steeply the curve is tilting, not how high up it sits.)
Broadly (hunch): Imagine walking up a hill. What tells you how hard you have to push with each step? Options: (1) Your elevation above sea level (2) The steepness of the ground right under your feet (3) The total distance you walked today
Learner guessed: (2) The steepness of the ground right under your feet
Broadly (teaching): The steepness of the ground right under your feet determines how hard you must push, regardless of the hill's elevation above sea level. The derivative at a point measures how steeply the curve is tilting, not how high up it sits. Derivative means the instantaneous rate of change, which is the slope of the tangent line at that single spot.
  - Height versus tilt: A point on a graph has a height, which is its vertical position above the horizontal axis.
  - What derivative tracks: The derivative looks only at the slant of the curve at that point: whether it is flat, climbing gently, or shooting straight up.
  - Shifting height leaves slope alone: If you lift an entire hill up onto a plateau, walking up it takes the exact same effort because the slant does not change.
Broadly (interactive): {"kind":"plot","title":"Height and Slope","caption":"Slide the vertical shift c to move the curve up and down.","description":"A plot showing a curve with a slider for vertical shift. A marker tracks the slope at a chosen point.","x":{"label":"Horizontal distance","min":-2,"max":4},"y":{"label":"Elevation","min":-2,"max":8},"params":[{"name":"c","label":"Vertical shift","min":-2,"max":4,"step":0.5,"value":0,"unit":null}],"curves":[{"expr":"0.5 * x^2 + c","label":"Hill elevation","tone":"living"},{"expr":"1 * (x - 1) + (0.5 + c)","label":"Tangent tilt at x = 1","tone":"ember","dashed":true}],"markers":[{"x":1,"y":"0.5 + c","label":"Spot on hill","tone":"dusk"}],"readouts":[{"label":"Height at x = 1","expr":"0.5 + c","unit":null,"digits":1},{"label":"Slope at x = 1","expr":"1","unit":null,"digits":1}]}
Broadly (check): A road sits 3,000 meters above sea level on a flat mountain plateau. What is the derivative of the road's elevation curve there?
  (1) It is 0, because the road is completely flat. [right]
  (2) It is 3,000, because the road sits 3,000 meters above sea level. [wrong idea: confusing derivative with height]
  (3) It is a large positive number, because high elevation creates extra steepness. [wrong idea: thinking steepness depends on both height and tilt mixed together]
Learner picked: (2) It is 3,000, because the road sits 3,000 meters above sea level., gut: think-so (thinking: Since it's 3,000 meters up, isn't the elevation curve at 3,000?)
Broadly (verdict notquite): That is the road's height, not its slope. The derivative only measures tilt, which is zero on flat ground.
  [wrong idea: confusing derivative with height]
Broadly (contrast): A skateboarder rolls across a flat table that sits 1 meter off the floor. What is the slope of the table's surface?
  (1) It is greater than 1.
  (2) It is 0. [right]
  (3) It is 1.
Learner picked: (2) It is 0. (thinking: Oh, if it's completely flat and not tilted at all, then the slant is 0 even if it's 1 meter up.)
Broadly (fix): The table is 1 meter above the floor, but its surface does not slant at all. Slope measures tilt, so a flat surface always has a slope of zero regardless of how high it sits. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Derivative as Slope (another go at the same Fact) (Fact: The derivative at a point measures how steeply the curve is tilting, not how high up it sits.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A ramp starts on the floor and climbs steeply, while a flat runway sits 100 meters up on the roof of a hangar. Which one has the larger derivative?
Learner: The ramp has the larger derivative because it's actually tilted, while the runway is flat so its tilt is 0., gut: think-so (thinking: The runway is really high up, but it's flat so the slope is 0. The ramp is steep, so its derivative is bigger.)
Broadly (verdict it): That's it. Tilt sets the derivative, no matter how high off the ground something sits.
  [held: The answer separates how high an object sits from its tilt.; The reasoning correctly ties a larger derivative to a steeper tilt rather than a higher elevation.]

## Step 3: Exponential Growth Rate (Fact: On any exponential curve y = bˣ, doubling the height doubles the steepness.)
Broadly (hunch): If an exponential curve doubles in height every step to the right, what happens to its steepness as it grows? Options: (1) The steepness stays constant (2) The steepness doubles as well (3) The steepness shrinks down toward zero
Learner guessed: (2) The steepness doubles as well
Broadly (teaching): Your hunch that the steepness doubles as well hits the nail on the head. On any exponential curve y = bˣ, doubling the height doubles the steepness. Scaling a curve vertically by a factor stretches all its vertical rises by that same factor while leaving horizontal runs unchanged.
  - Look at a step on y = 2ˣ: Between x = 0 and x = 1, the curve climbs from height 1 to height 2, rising 1 unit over 1 step across.
  - Double the starting height: Take one step to the right, where x goes from 1 to 2. The height starts at 2 and climbs to 4, rising 2 units over that same 1 step across.
  - See the steepness double: Because every point on the curve is twice as high as the point one step to its left, the climb over any small step is twice as tall.
  - The general rule: Whenever an exponential curve grows twice as tall, its slope becomes twice as steep.
Broadly (check): On an exponential curve, the height at point B is three times the height at point A. How does the steepness at point B compare to point A?
  (1) The steepness at B is nine times the steepness at A. [wrong idea: confusing exponential vertical scaling with power or exponential growth of slope]
  (2) The steepness at B is equal to the steepness at A. [wrong idea: thinking steepness stays constant along an exponential curve]
  (3) The steepness at B is three times the steepness at A. [right]
Learner picked: (1) The steepness at B is nine times the steepness at A., gut: guessing (thinking: Since it's exponential, maybe it multiplies or squares it, so 3 times 3 gives 9?)
Broadly (verdict notquite): Squaring the factor is not how vertical stretch works. When height triples, the vertical rise over each step simply triples as well.
  [miss read as: wrong-idea, surface]

## Step 4: Exponential Growth Rate (another go at the same Fact) (Fact: On any exponential curve y = bˣ, doubling the height doubles the steepness.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): It feels natural to think that an exponential curve might square its steepness when it grows. Looking directly at the numbers over a tiny step shows that steepness scales right alongside height, rather than squaring it. On any exponential curve y = bˣ, doubling the height doubles the steepness. Scaling the height scales every vertical rise by that same factor while the horizontal run stays unchanged.
  - Check a tiny climb at height 4: On y = 2ˣ, at x = 2 the height is 4. Over a tiny sideways step of 0.001, the curve rises by roughly 0.0028, giving a slope of about 2.8.
  - Double the height to 8: Move to x = 3, where the height has doubled from 4 to 8. Because 2^(x+1) = 2 * 2ˣ, every point near 8 is exactly 2 times higher than the corresponding point near 4.
  - Measure the new climb: Over that same sideways step of 0.001, the curve now rises by roughly 0.0056—exactly 2 times 0.0028.
  - Compare the slopes: The new slope is 0.0056 divided by 0.001, which is 5.6. Doubling the height from 4 to 8 multiplied the slope by 2, from 2.8 to 5.6, rather than squaring it.
Broadly (check): At point C, an exponential curve has a height of 5 and a steepness of 3.5. Further to the right, point D reaches a height of 20. What is the steepness at point D?
  (1) The steepness is 20, because the steepness simply equals the height at point D. [wrong idea: Confusing steepness with height itself.]
  (2) The steepness is 56, because multiplying height by 4 squares the steepness to 16 times 3.5. [wrong idea: Because growth is exponential, steepness squares rather than scaling directly with height.]
  (3) The steepness is 14, because multiplying the height by 4 multiplies the steepness by 4. [right]
Learner picked: (3) The steepness is 14, because multiplying the height by 4 multiplies the steepness by 4., gut: think-so (thinking: The height went from 5 to 20, which is 4 times bigger. The explanation said it just multiplies by that same number instead of squaring it, so 4 times 3.5 is 14.)
Broadly (verdict it): That's it. When the height grows 4 times larger, the slope also grows 4 times larger: 4 times 3.5 is 14.

## Step 5: Exponential Growth Rate (Fact: For any base b, the slope of y = bˣ equals its height multiplied by a fixed number set by that base.)
Broadly (hunch): On the curve y = 2ˣ, as the height gets larger, how does the slope change relative to that height? Options: (1) It stays proportional to the height (2) It stays constant no matter the height (3) It grows like the square of the height
Learner guessed: (1) It stays proportional to the height
Broadly (teaching): You thought the slope stays proportional to the height, and that is right on the money. For any base b, the slope of y = bˣ equals its height multiplied by a fixed number set by that base. Scaling the height stretches the curve vertically, which scales the slope at every point by that exact same amount.
  - A specific base: On the curve y = 2ˣ, when the height is 1, the slope is about 0.693. When the height reaches 10, the slope is about 6.93.
  - The constant ratio: Dividing the slope by the height gives the same value everywhere on that curve: 6.93 / 10 = 0.693, and 0.693 / 1 = 0.693.
  - The general rule: Every base b has its own fixed multiplier: at every single point, slope = multiplier * height.
Broadly (check): On the curve y = 3ˣ, the slope at height 1 is about 1.10. What is the slope on this curve where the height reaches 5?
  (1) It is about 15.00, because the slope is the base 3 times the height 5. [wrong idea: multiplying by the base instead of the fixed multiplier]
  (2) It is about 5.10, because the height increased by 4 so the slope increases by 4. [wrong idea: adding the height change instead of multiplying by the fixed number]
  (3) It is about 5.50, because the slope is always the fixed multiplier 1.10 times the height. [right]
Learner picked: (1) It is about 15.00, because the slope is the base 3 times the height 5., gut: guessing (thinking: The base is 3 and the height is 5, so maybe you multiply the base by the height to get 15?)
Broadly (verdict notquite): The base determines the multiplier, but the base itself is not the multiplier.
  [miss read as: wrong-idea, surface]

## Step 6: Exponential Growth Rate (another go at the same Fact) (Fact: For any base b, the slope of y = bˣ equals its height multiplied by a fixed number set by that base.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed the base was 3 and multiplied it by the height 5. The base does fix the multiplier, but the multiplier itself is not the base number. For any base b, the slope of y = bˣ equals its height multiplied by a fixed number set by that base. Because an exponential curve climbs directly in step with its height, every point shares the exact same multiplier that the curve had at height 1.
  - Check height 1: On the curve y = 3ˣ, look at the starting point where the height is 1. Its slope there is measured to be 1.10, not 3.
  - Find the multiplier: Dividing the slope by the height gives 1.10 / 1 = 1.10. That 1.10 is the base 3's fixed multiplier.
  - Scale up to height 5: When the height grows 5 times larger to 5, the slope also grows 5 times larger: 5 × 1.10 = 5.50.
Broadly (check): On the curve y = 4ˣ, the slope at height 1 is about 1.39. What is the slope when the height reaches 2?
  (1) It is about 2.78, calculated by multiplying the height 2 by 1.39. [right]
  (2) It is about 8.00, calculated by multiplying the base 4 by the height 2. [wrong idea: The multiplier is the base number itself rather than the slope at height 1.]
  (3) It is about 3.39, calculated by adding the slope 1.39 to the height 2. [wrong idea: Adding the slope at height 1 to the height instead of scaling it.]
Learner picked: (1) It is about 2.78, calculated by multiplying the height 2 by 1.39., gut: think-so (thinking: The example showed taking the height and multiplying by the slope at height 1, so 2 times 1.39 should be 2.78.)
Broadly (verdict it): That's it. At height 1 the slope is 1.39, so doubling the height to 2 doubles the slope to 2.78.

## Step 7: The Natural Base e (Fact: The base e is chosen specifically so that its fixed slope multiplier is exactly 1.)
Broadly (hunch): Different bases have different multipliers. What makes the base e special? Options: (1) Its multiplier is 0 (2) Its multiplier is 1 (3) Its multiplier is 2
Learner guessed: (2) Its multiplier is 1
Broadly (teaching): You noticed that its multiplier is 1. The base e is chosen specifically so that its fixed slope multiplier is exactly 1. Between base 2 whose multiplier is about 0.69 and base 3 whose multiplier is about 1.10, mathematicians picked the exact base where that multiplier hits 1.
  - The multiplier shifts with the base: Every base b has its own fixed multiplier. For base 2, that multiplier is about 0.69, which is less than 1. For base 3, the multiplier is about 1.10, which is greater than 1.
  - Targeting 1: Because the multiplier grows continuously as the base gets larger, there is one specific base between 2 and 3 where the multiplier is exactly 1. We name that number e, which is about 2.718.
Broadly (check): On the curve y = bˣ at height 1, what happens to the slope if you pick base e instead of base 2?
  (1) The slope rises from 2 up to about 2.72. [wrong idea: Confusing the base value with the slope value]
  (2) The slope drops from 1 down to about 0.69. [wrong idea: Thinking base 2 already has a slope of 1 because 2 is simple]
  (3) The slope rises from about 0.69 up to exactly 1. [right]
Learner picked: (1) The slope rises from 2 up to about 2.72., gut: guessing (thinking: Base 2 is 2 and base e is about 2.72, so does the slope just go from 2 to 2.72?)
Broadly (verdict notquite): Those numbers are the bases, not their slope multipliers. At height 1, base 2 has a slope of 0.69, and base e has a slope of 1.
  [wrong idea: Confusing the base value with the slope value]
Broadly (contrast): On the curve y = 10ˣ at height 1, which value is the slope?
  (1) Exactly 10
  (2) About 2.30 [right]
  (3) Exactly 1
Learner picked: (2) About 2.30 (thinking: The tutor just said the base number isn't the slope, and that base 10's multiplier is about 2.30.)
Broadly (fix): The base number 10 is not the slope. Each base has its own fixed multiplier for slope, and for base 10 that multiplier is about 2.30. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 8: The Natural Base e (another go at the same Fact) (Fact: The base e is chosen specifically so that its fixed slope multiplier is exactly 1.)
Broadly (re-teach)
Broadly (fresh check, same teaching): At height 1, the curve y = 2ˣ has a slope of about 0.69, while y = 3ˣ has a slope of about 1.10. What is the slope of y = eˣ at height 1?
  (1) The slope is about 2.72. [wrong idea: Thinking the slope equals the base number e itself]
  (2) The slope is about 0.90. [wrong idea: Averaging the slopes of base 2 and base 3]
  (3) The slope is exactly 1. [right]
Learner picked: (3) The slope is exactly 1., gut: sure (thinking: The text says e was picked between 2 and 3 so that its slope multiplier hits exactly 1.)
Broadly (verdict it): That's it. We chose base e precisely so its multiplier at height 1 would land squarely on 1.

## Step 9: The Natural Base e (Fact: Because the multiplier for base e is 1, the slope of y = eˣ at every point is exactly its height, eˣ.)
Broadly (hunch): Knowing that e has a slope multiplier of 1, how does the slope of y = eˣ at any point compare to its value at that point? Options: (1) The slope equals 1 (2) The slope equals eˣ (3) The slope equals x · eˣ⁻¹
Learner guessed: (2) The slope equals eˣ
Broadly (teaching): You thought the slope equals eˣ, matching the height at that spot. Because the multiplier for base e is 1, the slope of y = eˣ at every point is exactly its height, eˣ. Multiplying the height by 1 leaves the value unchanged.
  - Every exponential slope scales by a multiplier: For any exponential curve, the steepness at any height equals that height times the fixed multiplier for its base.
  - The multiplier for e is one: Because e was chosen so its multiplier is 1, the formula for slope is height times 1, which just leaves the height itself.
Broadly (check): At a certain point on the curve y = eˣ, the height is 7.4. What is the slope of the curve at that exact point?
  (1) The slope is 7.4, because the height is multiplied by 1. [right]
  (2) The slope is about 20.1, because 7.4 is multiplied by e. [wrong idea: multiplying by the base e instead of using the multiplier 1]
  (3) The slope is 1, because the multiplier for base e is 1. [wrong idea: thinking the slope is always fixed at 1 instead of matching the changing height]
Learner picked: (3) The slope is 1, because the multiplier for base e is 1., gut: guessing (thinking: We just said e's slope is 1, so isn't the slope always 1?)
Broadly (verdict notquite): The multiplier is 1, not the slope itself. To find the slope, multiply the height 7.4 by 1 to get 7.4.
  [wrong idea: thinking the slope is always fixed at 1 instead of matching the changing height]
Broadly (contrast): A straight line has a slope of 1 everywhere. What happens to the steepness of the curve y = eˣ as it climbs higher and higher?
  (1) It flattens out toward 0 as the height grows.
  (2) It stays at 1 all the way up.
  (3) It gets steeper as the height grows. [right]
Learner picked: (3) It gets steeper as the height grows. (thinking: Since it curves up faster and faster, it has to get steeper as it climbs higher.)
Broadly (fix): The curve y = eˣ bends upward faster and faster, so its slope cannot stay 1. The number 1 is just the multiplier: you multiply the growing height by 1, which means the slope grows right along with the height. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 10: The Natural Base e (another go at the same Fact) (Fact: Because the multiplier for base e is 1, the slope of y = eˣ at every point is exactly its height, eˣ.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A point on the curve y = eˣ has climbed up to a height of 20. What is its slope there?
  (1) The slope is 1. [wrong idea: thinking the slope is fixed at 1 instead of matching the changing height]
  (2) The slope is 20 times 2.72. [wrong idea: thinking the slope is the height multiplied by the base e]
  (3) The slope is 20. [right]
Learner picked: (3) The slope is 20., gut: think-so (thinking: The multiplier is 1, so you do the height times 1. 20 times 1 is just 20.)
Broadly (verdict it): That's it. At height 20, the slope is 20 times the multiplier 1, which equals 20.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the slope is always whatever the height is times a fixed number for that base. They picked the special base e so that its fixed number would be exactly 1. So when you find the derivative, which is the slope, you just multiply the height eˣ by 1, which means the slope is still just eˣ.
Broadly: You connected how an exponential curve's slope comes from its height times a fixed number, and how e was chosen so that number is 1. That explains completely why multiplying the height eˣ by 1 leaves the slope as eˣ.
  [landed]

## Close
Broadly: You saw that every exponential curve matches its steepness to its height, and choosing the base e simply sets that multiplier to one so the two become the exact same number. From here, you can see what happens when the exponent itself speeds up, like in e^(2x).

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
      "note": "Broadly re-taught the exponential rate of change using a concrete numerical worked example comparing rises over tiny intervals.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly re-taught how base multipliers work using a step-by-step worked example with base 3 to distinguish the base from its slope multiplier.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively scaffolded the conceptual journey for a lost beginner, using concrete numerical worked examples and contrast questions to dismantle persistent confusions between height, slope, and base values. This allowed the learner to independently and accurately explain why the derivative of eˣ is eˣ by the session's end."
}

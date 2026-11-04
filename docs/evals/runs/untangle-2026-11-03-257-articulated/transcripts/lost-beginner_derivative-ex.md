Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a specific point? Options: (1) The height of the curve above the horizontal axis at that point. (2) The steepness or slope of the curve right at that point. (3) The total area trapped beneath the curve up to that point.
  Learner chose: The height of the curve above the horizontal axis at that point. (wrong) Thinking: I think it's just the height of the curve where it is on the graph.
- Q: On the curve y = 2ˣ, you move to a point where the height has tripled. What happens to the slope? Options: (1) The slope increases by 3 units. (2) The slope stays at its original value. (3) The slope triples along with the height.
  Learner chose: I don't know Thinking: I really don't know, I'm not sure how the slope changes when the height changes.
- Q: What is the slope multiplier linking height to derivative when the base is e? Options: (1) The multiplier equals whatever x happens to be. (2) The multiplier is roughly 2.718. (3) The multiplier is exactly 1.
  Learner chose: I don't know Thinking: I have no idea what a slope multiplier is.

## Route
1. Derivative as Slope: The derivative tells you the steepness of a curve at a single point, not its height.
2. Exponential Growth: On an exponential curve like 2ˣ, as the height gets taller, the graph becomes steeper.
3. Exponential Slope Proportionality: The slope of an exponential curve at any point equals its height times a fixed multiplier.
4. The Special Base e: Bases smaller than e have a slope multiplier less than 1, while bases larger than e have a slope multiplier greater than 1. | Because the slope multiplier for base e is 1, the slope of eˣ at any point is exactly eˣ.

## Step 1: Derivative as Slope (Fact: The derivative tells you the steepness of a curve at a single point, not its height.)
Broadly (hunch): Imagine a graph showing a roller coaster track. What does the derivative tell you about the track at one spot? Options: (1) How high the car sits above the ground (2) How steeply the track is tilted right there (3) How far the car has traveled from the start
Learner guessed: (1) How high the car sits above the ground
Broadly (teaching): How high the track sits above the ground tells you where the car is, while the derivative tells you how steeply it climbs or drops at that spot. The derivative tells you the steepness of a curve at a single point, not its height. Height measures how far up the curve is from the bottom axis, while steepness measures the rate of rise over run at that location.
  - Check the height: Look at a point on a curve and read straight down to the bottom axis: that distance is the point's height.
  - Look at the slant: Now look at the tilt of the track right under the point: a flat section has no slant at all, even high in the air.
  - Read the derivative: The derivative measures that slant, giving the slope of the line that skims the curve right there.
Broadly (check): A straight road sits on a high bridge 50 meters above water, completely flat with no incline. What is its derivative?
  (1) It is 0, because the road has no tilt or climb. [right]
  (2) It is 50, because the road is 50 meters above the water. [wrong idea: confusing derivative with height]
  (3) It has no derivative, because the road does not curve up or down. [wrong idea: thinking flat lines have no derivative at all]
Learner picked: (2) It is 50, because the road is 50 meters above the water., gut: think-so (thinking: Since it's 50 meters up in the air, I feel like the derivative is 50.)
Broadly (verdict notquite): 50 meters is how high the road sits. The derivative measures slant, which is zero on a flat bridge.
  [wrong idea: confusing derivative with height]
Broadly (contrast): A runner charges up an extremely steep hill right at sea level, where the elevation is 0 meters. What is the derivative of the ground under their feet?
  (1) Zero
  (2) Negative
  (3) A large positive number [right]
Learner picked: (3) A large positive number (thinking: Oh, so if elevation is 0 but it's really steep, the derivative is about the tilt, so it must be a large number.)
Broadly (fix): Elevation tells you height, but derivative tells you tilt. Even right at sea level, a steep climb gives a large slope. [wrong idea broke]

## Step 2: Derivative as Slope (another go at the same Fact) (Fact: The derivative tells you the steepness of a curve at a single point, not its height.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A hiker is walking along a flat path at the very top of a mountain, 3,000 meters high. What is the derivative of the path at that spot, and why?
Learner: It would be 0 because the path is completely flat, so there is no slant even though it's high up., gut: think-so (thinking: Since the runner one showed me that elevation is just height and tilt is the derivative, a flat path has no slant, so it must be 0.)
Broadly (verdict it): You nailed the difference between how high up something is and how steeply it slants. Because the path is completely level, the slope is 0 regardless of the mountain's height.
  [held: The derivative is 0 because a flat surface has no slant or steepness.; The height of 3,000 meters does not change the slant.]

## Step 3: Exponential Growth (Fact: On an exponential curve like 2ˣ, as the height gets taller, the graph becomes steeper.)
Broadly (hunch): On the graph of y = 2ˣ, move to the right where the curve is much taller. What happens to its tilt? Options: (1) It flattens out toward horizontal (2) It stays tilted at the same angle (3) It tilts more sharply upward
Learner guessed: (3) It tilts more sharply upward
Broadly (teaching): Moving right along y = 2ˣ makes the curve tilt more sharply upward. On an exponential curve like 2ˣ, as the height gets taller, the graph becomes steeper. Each step to the right multiplies the height by 2, causing the vertical climb to jump faster and faster.
  - Compare steps across the curve: Step from x = 1 to x = 2: the curve rises from height 2 to height 4, a climb of 2 units.
  - Step further to the right: Step from x = 3 to x = 4: the curve rises from height 8 to height 16, a climb of 8 units over the same horizontal distance.
  - Notice the slant: Because the curve climbs more vertical distance for each single step sideways, the slant becomes steeper as the height grows.
Broadly (check): A graph follows y = 3ˣ. How does the steepness at x = 4 compare to the steepness at x = 2?
  (1) The steepness is greater at x = 4 because the curve has reached a much greater height. [right]
  (2) The steepness is the same at both points because the same rule applies everywhere. [wrong idea: Exponential curves have a constant slope like straight lines]
  (3) The steepness is smaller at x = 4 because the curve starts leveling off as values grow large. [wrong idea: Growth slows down or levels off at larger numbers]
Learner picked: (2) The steepness is the same at both points because the same rule applies everywhere., gut: think-so (thinking: Since it's the same formula y = 3ˣ everywhere, I'd guess the steepness stays the same.)
Broadly (verdict notquite): A straight line keeps the same steepness, but an exponential curve climbs faster as it rises. At x = 4, the curve is much taller and therefore much steeper.
  [wrong idea: Exponential curves have a constant slope like straight lines]
Broadly (contrast): A skateboarder rides down a ramp shaped like y = 2ˣ, moving to the left toward x = 0. What happens to the tilt under the board as they descend?
  (1) The tilt becomes steeper as the height drops.
  (2) The tilt stays exactly the same all the way down.
  (3) The tilt becomes flatter as the height drops. [right]
Learner picked: (3) The tilt becomes flatter as the height drops. (thinking: Going down to the left means the height is dropping, so it should get less steep and flatten out.)
Broadly (fix): A straight ramp keeps one steady slant, but this curve bends as its height changes. Lower down, the curve climbs less per step sideways, so it flattens out. [wrong idea broke]

## Step 4: Exponential Growth (another go at the same Fact) (Fact: On an exponential curve like 2ˣ, as the height gets taller, the graph becomes steeper.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A bead slides along a wire shaped like the curve y = 2ˣ, moving from a height of 8 up to a height of 32. What happens to the steepness of the wire under the bead?
  (1) The steepness stays unchanged because the bead is on the same curve. [wrong idea: Exponential curves have a constant slope like straight lines]
  (2) The steepness decreases as the bead climbs higher along the curve. [wrong idea: Confusing exponential growth with leveling off curves]
  (3) The steepness increases as the bead reaches the higher spot. [right]
Learner picked: (3) The steepness increases as the bead reaches the higher spot., gut: think-so (thinking: Since the bead is going higher up the curve, the climb gets steeper as the height increases.)
Broadly (verdict it): It. As an exponential curve gets taller, its tilt climbs more sharply.

## Step 5: Exponential Slope Proportionality (Fact: The slope of an exponential curve at any point equals its height times a fixed multiplier.)
Broadly (hunch): Suppose you double the height on the curve y = 2ˣ. What happens to the steepness at that new point? Options: (1) It also doubles (2) It stays the same (3) It increases by 1
Learner guessed: (1) It also doubles
Broadly (teaching): You thought that doubling the height would double the steepness, and that exact match holds across the entire curve. The slope of an exponential curve at any point equals its height times a fixed multiplier. Scaling the curve's height by any factor stretches both the curve and its slope by that exact same factor.
  - Compare height and tilt: On an exponential graph, every step to the right multiplies the height by a set factor, which also stretches the rise of the tangent line by that same amount.
  - Keep the multiplier constant: Because the slope always scales in step with the height, dividing the slope by the height gives the exact same fixed multiplier anywhere on that specific curve.
Broadly (check): At a point where the curve y = 2ˣ is 4 units high, its slope is about 2.77. What is the slope at a point where the height is 12 units?
  (1) About 10.77 [wrong idea: Thinking slope increases by adding the difference in height rather than multiplying proportionally]
  (2) About 8.31 [right]
  (3) About 2.77 [wrong idea: Thinking the slope stays constant regardless of height]
Learner picked: (1) About 10.77, gut: guessing (thinking: The height went up from 4 to 12, so it gained 8 units. Maybe the slope also goes up by 8, so 2.77 plus 8 is 10.77?)
Broadly (verdict notquite): This adds 8 to the slope because height increased by 8. The slope scales with height, so tripling the height triples the slope.
  [wrong idea: Thinking slope increases by adding the difference in height rather than multiplying proportionally]
Broadly (contrast): At a height of 10, a curve has a slope of 5. If the height doubles to 20, what is the new slope?
  (1) 25
  (2) 15
  (3) 10 [right]
Learner picked: (3) 10 (thinking: Since the height doubled from 10 to 20, the slope should double too, so 5 doubled is 10.)
Broadly (fix): When the height doubles, the slope doubles too instead of adding 10. Multiplying height by two multiplies slope by two, bringing it to 10. [wrong idea broke]

## Step 6: Exponential Slope Proportionality (another go at the same Fact) (Fact: The slope of an exponential curve at any point equals its height times a fixed multiplier.)
Broadly (re-teach)
Broadly (fresh check, same teaching): On an exponential curve, the slope is 6 when the height is 5. What is the slope when the height reaches 15?
  (1) 6, because the multiplier stays the same [wrong idea: Thinking the slope stays constant regardless of height]
  (2) 18, because the height tripled [right]
  (3) 16, because the height increased by 10 [wrong idea: Adding the height difference to the slope instead of scaling by the factor]
Learner picked: (2) 18, because the height tripled, gut: think-so (thinking: The height went from 5 to 15, which means it tripled. So the slope should triple too, and 6 times 3 is 18.)
Broadly (verdict it): That's it. Since the height tripled from 5 to 15, the slope also triples from 6 to 18.

## Step 7: The Special Base e (Fact: Bases smaller than e have a slope multiplier less than 1, while bases larger than e have a slope multiplier greater than 1.)
Broadly (hunch): On y = 2ˣ the slope multiplier is about 0.69, and on y = 3ˣ it is about 1.10. Where would a base with a multiplier of 1 sit? Options: (1) Between 2 and 3 (2) Greater than 3 (3) Between 0 and 2
Learner guessed: (1) Between 2 and 3
Broadly (teaching): A base with a multiplier of 1 sits between 2 and 3, right at the special number e. Bases smaller than e have a slope multiplier less than 1, while bases larger than e have a slope multiplier greater than 1. As you pick a larger base, the curve climbs faster at the same height, which steadily increases the multiplier from below 1 up through 1 and beyond.
  - Every base has its own multiplier: For any base b, the slope of bˣ is always its height times that base's fixed slope multiplier.
  - Larger bases have larger multipliers: Base 2 has a multiplier around 0.69, while base 3 climbs faster and has a multiplier around 1.10.
  - The boundary is e: The number e, roughly 2.718, is the exact cutoff where the multiplier reaches 1.
Broadly (check): A curve has the formula y = 2.5ˣ. How does its slope compare to its height at any point?
  (1) The slope is equal to the height. [wrong idea: Believing any exponential curve has its slope exactly equal to its height]
  (2) The slope is less than the height. [right]
  (3) The slope is greater than the height. [wrong idea: Thinking that because 2.5 is greater than 1, its slope multiplier must be greater than 1]
Learner picked: (3) The slope is greater than the height., gut: guessing (thinking: Since 2.5 is bigger than 2, I guess the slope is greater than the height?)
Broadly (verdict notquite): Not quite. The multiplier reaches 1 only when the base reaches e (about 2.718), not at base 1.

## Step 8: The Special Base e (another go at the same Fact) (Fact: Bases smaller than e have a slope multiplier less than 1, while bases larger than e have a slope multiplier greater than 1.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed that 2.5 is bigger than 2, but the cutoff where slope catches up to height is actually e, which is about 2.718. Bases smaller than e have a slope multiplier less than 1, while bases larger than e have a slope multiplier greater than 1. The slope multiplier grows continuously with the base and equals 1 only at e, which is roughly 2.718.
  - Check the numbers below 2.718: Base 2 has a multiplier of 0.69, and base 2.5 has a multiplier of about 0.92, so both still multiply height by less than 1.
  - Hit the exact balance at 2.718: At base e, which is about 2.718, the multiplier hits 1.00 exactly, meaning slope equals height.
  - Check the numbers above 2.718: Base 2.8 has a multiplier of about 1.03, and base 3 has a multiplier of 1.10, so both multiply height by more than 1.
Broadly (check): For the curve y = 2.6ˣ at a point where the height is 10, what must the slope be?
  (1) Less than 10, because the base 2.6 is smaller than e. [right]
  (2) Greater than 10, because the base 2.6 is larger than 2. [wrong idea: Any base bigger than 2 has a slope greater than its height, because 2 is the cutoff rather than e.]
Learner picked: (1) Less than 10, because the base 2.6 is smaller than e., gut: think-so (thinking: Since 2.6 is smaller than e (which is around 2.718), its multiplier is less than 1, so the slope has to be less than the height of 10.)
Broadly (verdict it): That's it. Since 2.6 sits below 2.718, its multiplier is under 1, so the slope stays smaller than the height.

## Step 9: The Special Base e (Fact: Because the slope multiplier for base e is 1, the slope of eˣ at any point is exactly eˣ.)
Broadly (hunch): On the curve y = eˣ, what is the steepness at a point where the curve's height is eˣ? Options: (1) 1 (2) eˣ (3) x · eˣ
Learner guessed: (2) eˣ
Broadly (teaching): At a point where the height of y = eˣ is eˣ, the steepness is indeed eˣ. Because the slope multiplier for base e is 1, the slope of eˣ at any point is exactly eˣ. Multiplying the height eˣ by a slope multiplier of 1 leaves the value unchanged as eˣ.
  - Recall the slope formula: Every exponential curve has a slope equal to its height multiplied by a fixed slope multiplier.
  - Apply the multiplier for e: For the special base e, that slope multiplier is exactly 1.
  - Calculate the steepness: At any point x, the height is eˣ, so the slope is 1 * eˣ, which is eˣ.
Broadly (check): At the point where x = 2 on the graph y = eˣ, the height of the curve is about 7.39. What is its slope at that point?
  (1) About 2.72, because the slope of an exponential curve is always the base number. [wrong idea: confusing slope with the base number e itself]
  (2) About 14.78, because you multiply the height by the input value 2. [wrong idea: multiplying by the input value x instead of the slope multiplier]
  (3) About 7.39, because the multiplier between height and slope is 1. [right]
Learner picked: (2) About 14.78, because you multiply the height by the input value 2., gut: guessing (thinking: Since x is 2, maybe you have to multiply the height 7.39 by 2?)
Broadly (verdict notquite): The steepness depends on the base's fixed slope multiplier, not the coordinate x.

## Step 10: The Special Base e (another go at the same Fact) (Fact: Because the slope multiplier for base e is 1, the slope of eˣ at any point is exactly eˣ.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You wondered if you should multiply the height by the input number 2. The input number tells you where you are, but the multiplier linking height to slope never changes with x. Because the slope multiplier for base e is 1, the slope of eˣ at any point is exactly eˣ. The slope of an exponential curve always equals its height times its fixed base multiplier, and for base e that multiplier is 1.
  - Check the rule on base 2: On y = 2ˣ, at x = 3, the height is 8. Its slope is not 8 × 3; it is 8 × 0.69, which gives about 5.52.
  - Use the fixed multiplier for e: Every curve has its own fixed multiplier: for y = eˣ, that multiplier is 1 no matter what x is.
  - Calculate at x = 3: On y = eˣ, when x = 3, the height is about 20.09. Its slope is 20.09 × 1, which is 20.09.
Broadly (check): On the curve y = eˣ, at the point where x = 4, the height is about 54.60. What is the slope at that point?
  (1) About 54.60, which is 54.60 multiplied by 1. [right]
  (2) About 218.40, which is 54.60 multiplied by 4. [wrong idea: Multiplying the height by the input x value]
Learner picked: (1) About 54.60, which is 54.60 multiplied by 1., gut: think-so (thinking: Oh, so you don't multiply by x, the multiplier for e is always just 1. So it's 54.60 times 1.)
Broadly (verdict it): That's it. For base e the slope multiplier is always 1, so the slope matches the height exactly.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For an exponential curve, the slope at any point is just the height times a fixed multiplier for that base. With base e, that multiplier happens to be exactly 1. So the slope, which is the derivative, is just the height eˣ times 1, which means it stays eˣ.
Broadly: You nailed how the slope of an exponential curve scales with its height, and why base e having a multiplier of 1 makes its derivative equal itself. You have the whole chain down clearly in your own words.
  [landed]

## Close
Broadly: You saw that every exponential curve matches its slope to its height through a fixed multiplier, and picking base e sets that multiplier to exactly 1 so the slope and height become identical. From here, you can see how this exact match makes e the natural anchor for describing any process whose rate of change mirrors its current size.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 7,
      "note": "The hunch states that base 2 has multiplier 0.69 and base 3 has multiplier 1.10, plainly implying that a multiplier of 1 must sit \"Between 2 and 3\"."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 8,
      "note": "Broadly re-taught the cutoff role of e using a worked example comparing multipliers for bases 2, 2.5, e, 2.8, and 3.",
      "newAngle": true
    },
    {
      "step": 10,
      "note": "Broadly re-taught why the multiplier is fixed at 1 using a concrete worked example contrasting base 2 with base e at x = 3.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The session supported this beginner well by using concrete numbers and contrast questions whenever misconceptions arose. By the end, the learner could clearly explain why the derivative of eˣ is eˣ in their own words."
}

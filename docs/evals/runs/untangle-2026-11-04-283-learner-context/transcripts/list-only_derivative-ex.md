Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a specific point? Options: (1) The height of the curve above the horizontal axis. (2) The total area trapped beneath the curve up to that point. (3) The steepness of the curve at that exact point.
  Learner chose: The steepness of the curve at that exact point. (right) Thinking: The derivative is about how steep the curve is right at that spot.
- Q: Suppose an exponential curve bˣ reaches double its original height. What happens to its slope there? Options: (1) The slope becomes four times as steep. (2) The slope stays exactly the same as before. (3) The slope becomes exactly twice as steep.
  Learner chose: I don't know Thinking: I'm not sure how doubling the height changes the slope for an exponential curve.
- Q: How is the slope of the curve 2ˣ calculated at any value of x? Options: (1) Take the value of 2ˣ directly with no multiplier. (2) Multiply 2ˣ by a fixed constant number. (3) Multiply x by 2 raised to the power x minus 1.
  Learner chose: I don't know Thinking: I don't know how to calculate the slope of 2^x yet.
- Q: What makes the number e unique among all possible bases for exponential curves? Options: (1) Its curve passes through a height of 1 at x = 0. (2) Its curve levels off to a slope of 0 as x grows large. (3) Its curve has a slope of exactly 1 at x = 0.
  Learner chose: I don't know Thinking: I'm not sure what specifically makes e unique compared to other bases.

## Route
1. Exponential Slope and Height: When the height of an exponential curve doubles, its slope doubles too.
2. The Slope Factor: The slope of bˣ at any point equals a fixed factor times bˣ itself. | The slope factor depends only on the base: bases smaller than e have a factor below 1, and bases larger than e have a factor above 1.
3. The Natural Base e: The base e is chosen specifically so its slope factor is exactly 1, making the derivative of eˣ equal to eˣ.

## Step 1: Exponential Slope and Height (Fact: When the height of an exponential curve doubles, its slope doubles too.)
Broadly (hunch): Say an exponential curve grows until it is twice as high. What happens to its steepness? Options: (1) It stays the same (2) It doubles (3) It squares
Learner guessed: (2) It doubles
Broadly (teaching): You thought that when the curve reaches twice its height, its steepness doubles. When the height of an exponential curve doubles, its slope doubles too. An exponential curve's slope at any point is directly proportional to its height there.
  - Shifting the curve: On an exponential curve like 2^x, moving right by 1 unit multiplies the height by 2 everywhere.
  - Stretching the steepness: Multiplying the height by 2 stretches the entire shape vertically by 2, which also doubles the slope at that new point.
Broadly (check): Say an exponential curve triples in height from point A to point B. What happens to its slope at point B?
  (1) The slope becomes nine times as steep as at point A. [wrong idea: Quadratic growth assumption where steepness squares when height scales]
  (2) The slope is three times as steep as at point A. [right]
  (3) The slope stays the same as at point A. [wrong idea: Linear slope growth where slope stays unchanged despite vertical growth]
Learner picked: (2) The slope is three times as steep as at point A., gut: sure (thinking: Since slope is proportional to height, tripling the height means the slope triples too.)
Broadly (verdict it): That's it. For an exponential curve, whatever factor multiplies the height also multiplies the slope.

## Step 2: The Slope Factor (Fact: The slope of bˣ at any point equals a fixed factor times bˣ itself.)
Broadly (hunch): Knowing that doubling the height of bˣ doubles its slope, what mathematical relationship connects the slope to the height? Options: (1) Slope is a fixed number times height (2) Slope is a fixed number plus height (3) Slope is height raised to a power
Learner guessed: (1) Slope is a fixed number times height
Broadly (teaching): Slope is indeed a fixed number times height. The slope of bˣ at any point equals a fixed factor times bˣ itself. Because the slope scales in exact lockstep with the curve's height, the ratio of slope to height never changes.
  - Check the slope at height 1: Take the curve 2ˣ. At x = 0, its height is 1, and its slope happens to be about 0.693.
  - Double the height: At x = 1, the height doubles to 2, and the slope doubles too, becoming about 1.386.
  - Compare the ratio: Dividing the slope by the height gives 0.693 / 1 at the first point, and 1.386 / 2 at the second: the ratio is identical.
  - The fixed factor: Because that ratio stays the same everywhere along the curve, the slope at any point is simply that fixed factor multiplied by bˣ.
Broadly (check): Suppose an exponential curve has a slope factor of 1.5. If the curve reaches a height of 6 at a certain point, what is its slope there?
  (1) The slope is 7.5. [wrong idea: adding the factor to the height instead of multiplying]
  (2) The slope is 9. [right]
  (3) The slope is 4. [wrong idea: dividing the height by the factor instead of multiplying]
Learner picked: (2) The slope is 9., gut: sure (thinking: The slope is the fixed factor times the height, so 1.5 times 6 is 9.)
Broadly (verdict it): That's it. Multiplying the height of 6 by the factor of 1.5 gives a slope of 9.

## Step 3: The Slope Factor (Fact: The slope factor depends only on the base: bases smaller than e have a factor below 1, and bases larger than e have a factor above 1.)
Broadly (hunch): For the curve 2ˣ, the slope factor is roughly 0.69. What do you expect the factor to be for 3ˣ? Options: (1) Smaller than 0.69 (2) Still exactly 0.69 (3) Larger than 0.69
Learner guessed: (3) Larger than 0.69
Broadly (teaching): For 3ˣ, the factor is indeed larger than 0.69—in fact, it is roughly 1.10. The slope factor depends only on the base: bases smaller than e have a factor below 1, and bases larger than e have a factor above 1. A steeper base climbs faster across the same step, raising the ratio of slope to height continuously with the base.
  - Compare two real bases: At height 1 (when x = 0), 2ˣ has a slope of about 0.69, while 3ˣ climbs faster and has a slope of about 1.10.
  - Locate the turning point: Because the slope factor grows smoothly from 0.69 to 1.10 as the base increases from 2 to 3, it crosses exactly 1 at a base near 2.718, known as e.
  - The general rule: The base alone determines this factor: every base smaller than e has a factor less than 1, and every base larger than e has a factor greater than 1.
Broadly (check): A scientist measures an exponential curve 2.5ˣ. What must be true about its slope factor?
  (1) The factor starts below 1 and rises above 1 as x increases. [wrong idea: Slope factor grows with x rather than being fixed by the base]
  (2) The factor is greater than 1 because 2.5 is greater than 1. [wrong idea: Any base greater than 1 has a slope factor greater than 1]
  (3) The factor is less than 1 because 2.5 is smaller than e. [right]
Learner picked: (3) The factor is less than 1 because 2.5 is smaller than e., gut: sure (thinking: Since e is around 2.718, 2.5 is smaller than e, so its slope factor has to be less than 1.)
Broadly (verdict it): That's it. Since 2.5 is less than e (about 2.718), its slope factor must fall below 1.

## Step 4: The Natural Base e (Fact: The base e is chosen specifically so its slope factor is exactly 1, making the derivative of eˣ equal to eˣ.)
Broadly (hunch): Between base 2 (factor ~0.69) and base 3 (factor ~1.10), what is the slope factor for base e? Options: (1) Exactly 0 (2) Exactly 1 (3) It varies along the curve
Learner guessed: (2) Exactly 1
Broadly (teaching): You guessed that between base 2 and base 3, the slope factor for base e is exactly 1. The base e is chosen specifically so its slope factor is exactly 1, making the derivative of eˣ equal to eˣ. Multiplying the height eˣ by a slope factor of 1 leaves the slope equal to eˣ.
  - Base 2 and base 3 bracket 1: Base 2 has a slope factor of about 0.69, while base 3 has a slope factor of about 1.10.
  - Finding the sweet spot: Because the slope factor climbs smoothly with the base, there must be a base between 2 and 3 where the factor lands right on 1.
  - Defining base e: Mathematicians named that exact base e, which is roughly 2.718.
  - The derivative of eˣ: The slope of bˣ is always its factor times bˣ, so for base e the slope is 1 times eˣ, which is simply eˣ.
Broadly (check): At x = 0, the height of the curve eˣ is 1. What is the slope of eˣ at that point?
  (1) The slope is roughly 2.718. [wrong idea: Thinking the slope equals the base e rather than the height at that point]
  (2) The slope is 1. [right]
  (3) The slope is 0. [wrong idea: Confusing the slope of eˣ with 0 because x is 0]
Learner picked: (2) The slope is 1., gut: sure (thinking: The slope is 1 times the height, and the height is 1, so the slope is 1.)
Broadly (verdict it): That's it. For eˣ, the slope factor is 1, so the slope always matches the height.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: - The slope of an exponential curve is directly proportional to its height.
- For any base b, the slope of bˣ is a fixed factor multiplied by bˣ.
- The slope factor depends only on the base.
- The base e has a slope factor of exactly 1.
- Multiplying eˣ by 1 gives eˣ.
Broadly: You laid out how an exponential curve's slope comes from a fixed factor times its height, and how choosing e sets that factor to 1. That straight line from proportionality to multiplying by 1 captures the whole reason.
  [landed]

## Close
Broadly: You saw that every exponential curve has a slope proportional to its height, and choosing the base e simply tunes that proportionality factor to exactly one. From here, any time you differentiate an expression containing eˣ, you can treat its rate of change as an exact copy of its own current value.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 4,
      "note": "By asking what the factor is \"Between base 2 (factor ~0.69) and base 3 (factor ~1.10)\", the question plainly implies the answer because \"Exactly 1\" is the only option in that range."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The progression logically connected slope-height proportionality to the definition of the base e. The learner followed each concept clearly and successfully synthesized all pieces at the end."
}

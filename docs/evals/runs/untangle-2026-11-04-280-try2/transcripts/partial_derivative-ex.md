Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: On the curve y = 2ˣ, how does the slope change when the height doubles? Options: (1) The slope increases by 2. (2) The slope doubles. (3) The slope stays the same.
  Learner chose: The slope doubles. (right) Thinking: Since it's an exponential function, the slope should be proportional to the value, so if height doubles, slope doubles too.
- Q: At x = 0, the height of both y = 2ˣ and y = 3ˣ is 1. How do their slopes compare there? Options: (1) The curve y = 3ˣ has a steeper slope than y = 2ˣ. (2) Both curves have a slope of 1. (3) Both curves have the exact same slope.
  Learner chose: Both curves have a slope of 1. (wrong) Thinking: Since the height is 1 for both at x = 0, and the slope matches the height for exponential curves, both should have a slope of 1.
- Q: What is the slope of the curve y = eˣ at the point where x = 0? Options: (1) About 2.718 (2) Exactly 1 (3) Exactly 0
  Learner chose: Exactly 1 (right) Thinking: Since e^0 is 1, and the slope matches the height at x = 0, the slope must be 1.
- Q: Why is the derivative of eˣ equal to eˣ at every point? Options: (1) Every exponential curve is its own derivative. (2) The exponent x comes down in front and cancels out. (3) The multiplier between its slope and height is 1.
  Learner chose: Every exponential curve is its own derivative. (wrong) Thinking: Since any exponential function works the same way, the slope is always just equal to the function itself.

## Route
1. Exponential Slopes: For any exponential curve bˣ, the slope at any point is a fixed number times the curve's height at that point. [ungrounded] | The slope of bˣ at x = 0 depends strictly on the choice of the base b. [ungrounded]
2. Derivative of eˣ: Because the slope of eˣ is proportional to its height and has a multiplier of 1, the derivative of eˣ is eˣ at every point. [page 4, exact]

## Sources
[1] The derivative of the natural exponential function - Ximera (https://ximera.osu.edu/mooculus/calculus1TextbookBySection/rulesOfDifferentiation/rulesOfDifferentiation/digInTheDerivativeOfEToTheX)
[2] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[3] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[4] khanacademy.org (https://www.khanacademy.org/math/ap-calculus-ab/ab-differentiation-1-new/ab-2-7/a/proof-the-derivative-of-is)
- [1] **Source:** *The derivative of the natural exponential function*, The Ohio State University (Ximera Project)
- [2][3] **Source:** *Calculus Volume 1*, Section 3.9: *Derivatives of Exponential and Logarithmic Functions*
- [4] **Source:** *Proof: The derivative of $e^x$ is $e^x$*, Khan Academy
- [4] $e^x$ is the only non-trivial function that is the derivative of itself (noting that $f(x) = 0$ is also equal to its own derivative, but is the trivial case)
- [4] While standard introductory syllabi (e.g., AP Calculus) do not always examine the formal proof, deriving it relies directly on the limit definition of the derivative alongside the fundamental limit defining $e$

## Step 1: Exponential Slopes (Fact: For any exponential curve bˣ, the slope at any point is a fixed number times the curve's height at that point.)
Broadly (hunch): When you slide along an exponential curve, how does the slope change compared to the height? Options: (1) It stays fixed while the height grows (2) It scales directly in step with the height (3) It grows much faster than the height
Learner guessed: (2) It scales directly in step with the height
Broadly (teaching): You noticed that the slope scales directly in step with the height. That direct connection holds everywhere along the curve. For any exponential curve bˣ, the slope at any point is a fixed number times the curve's height at that point. Taking the slope formula for bˣ factors the height bˣ completely out of the fraction, leaving behind a fixed number that never changes with x.
  - Look at the slope calculation: To find the slope of bˣ across a tiny step h, you compare the change in height, bˣ⁺ʰ - bˣ, to the step h.
  - Factor out the current height: Because bˣ⁺ʰ equals bˣ times bʰ, you can rewrite the top as bˣ(bʰ - 1).
  - Notice what is left: The fraction becomes bˣ times [(bʰ - 1) / h]. That fraction on the right does not contain x at all, so it stays the same fixed number at every point.
Broadly (check): On the curve y = 2ˣ, the slope at x = 0 is about 0.693. At x = 3, the height of the curve is 8. What is the slope at x = 3?
  (1) The slope is 8 plus 0.693. [wrong idea: Slope increases by adding the starting slope each step]
  (2) The slope is 8, matching the curve's height. [wrong idea: Slope always equals height]
  (3) The slope is about 0.693 times 8. [right]
Learner picked: (3) The slope is about 0.693 times 8., gut: think-so (thinking: The text just said the slope is a fixed number times the height, so it should be the fixed number 0.693 times 8.)
Broadly (verdict it): That's it. The slope at any point is that same fixed number, about 0.693, multiplied by the height there.

## Step 2: Exponential Slopes (Fact: The slope of bˣ at x = 0 depends strictly on the choice of the base b.)
Broadly (hunch): If you look at the curves 2ˣ and 3ˣ right at x = 0, how do their steepnesses compare? Options: (1) They share the exact same steepness (2) The larger base makes a steeper curve (3) The smaller base makes a steeper curve
Learner guessed: (1) They share the exact same steepness
Broadly (teaching): You might expect 2ˣ and 3ˣ to share the exact same steepness at x = 0 because both cross the y-axis at a height of 1. The slope of bˣ at x = 0 depends strictly on the choice of the base b. A larger base forces the curve to climb faster across any step around x = 0.
  - Same starting height: Both 2ˣ and 3ˣ pass through the point (0, 1), so neither curve has a head start.
  - Different climbing speeds: Step slightly to the right of zero, say to x = 0.1: 3ˣ reaches about 1.116, while 2ˣ only reaches about 1.072. Because 3 climbs faster over that tiny step, 3ˣ leaves the axis at a steeper slope than 2ˣ.
Broadly (check): How does the slope of 4ˣ at x = 0 compare to the slope of 2ˣ at x = 0?
  (1) The slope of 4ˣ is flatter than the slope of 2ˣ, because higher powers spread out wider. [wrong idea: larger base is somehow flatter]
  (2) The slope of 4ˣ is steeper than the slope of 2ˣ, because a larger base climbs faster right away. [right]
  (3) The slope of 4ˣ is the same as the slope of 2ˣ, because both curves pass through the point (0, 1). [wrong idea: same height at zero means same slope]
Learner picked: (2) The slope of 4ˣ is steeper than the slope of 2ˣ, because a larger base climbs faster right away., gut: think-so (thinking: The lesson specifically said a larger base climbs faster, so 4 should make it steeper.)
Broadly (verdict it): That's it. A base of 4 multiplies faster over every tiny step, so its slope at x = 0 is steeper.

## Step 3: Derivative of eˣ (Fact: Because the slope of eˣ is proportional to its height and has a multiplier of 1, the derivative of eˣ is eˣ at every point.)
Broadly (hunch): Putting these pieces together, what is the rate of change (derivative) of eˣ at any x? Options: (1) x · eˣ⁻¹ (2) eˣ (3) ln(x)
Learner guessed: (2) eˣ
Broadly (teaching): The rate of change of eˣ is eˣ itself. Because the slope of eˣ is proportional to its height and has a multiplier of 1, the derivative of eˣ is eˣ at every point. Multiplying the curve's height by 1 gives back that exact height as the slope everywhere.
  - The multiplier rule: Every curve bˣ has a slope equal to a fixed multiplier times its height at that point.
  - The multiplier for base e: The base e is specifically chosen so its slope at x = 0 is 1, which fixes its multiplier at 1.
Broadly (check): At x = 4, the curve y = eˣ reaches a height of e⁴. What is its slope there?
  (1) The slope is e⁴ + 1, because the curve adds 1 unit of steepness for every step. [wrong idea: exponential curves always add one to the slope]
  (2) The slope is not e⁴, because the multiplier only holds at x = 0. [wrong idea: the multiplier only holds at x = 0]
  (3) The slope is exactly e⁴, because the multiplier 1 times the height e⁴ is e⁴. [right]
Learner picked: (3) The slope is exactly e⁴, because the multiplier 1 times the height e⁴ is e⁴., gut: think-so (thinking: The lesson says multiplying the height by a multiplier of 1 gives that exact height as the slope, so 1 times e^4 is e^4.)
Broadly (verdict it): That's it. Multiplying the height e⁴ by the base's multiplier of 1 gives a slope of e⁴.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the slope at any point is just a fixed number times the height. For e^x, the base e is picked so that its slope at the start is 1, which means the multiplier is 1. Since multiplying the height by 1 leaves it the same, the slope at every point is always equal to its height, e^x.
Broadly: You tied together how the base e sets that starting slope multiplier to 1, meaning the slope simply stays equal to the height at every point. You explained the whole reason clearly in your own words.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope directly with its height, but only base e has a multiplier of exactly 1 so its slope matches its height everywhere. Next, you can see how this exact multiplier makes e show up naturally whenever change feeds back into growth.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The lesson smoothly built up the proportionality of exponential slopes and how the base determines the slope at x = 0. This allowed the learner to clearly understand why the derivative of eˣ is eˣ and formulate a complete explanation."
}

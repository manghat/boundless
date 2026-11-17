Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at a chosen point? Options: (1) The total area trapped beneath the curve up to that point. (2) The steepness of the curve at that exact point. (3) The height of the curve above the horizontal axis.
  Learner chose: The steepness of the curve at that exact point. (right) Thinking: I think the derivative tells you how steep the curve is, so the slope at that point. Wait, does that mean every curve's slope is just its derivative, even for something simple like a line? And is steepness going to connect to why e is special, or does any base curve like 2^x have the same kind of slope behavior?
- Q: Say a curve has a slope equal to its height everywhere. What happens to the slope when the curve rises from height 2 to height 6? Options: (1) The slope increases by 2. (2) The slope stays at its starting value. (3) The slope becomes three times steeper.
  Learner chose: The slope becomes three times steeper. (right) Thinking: If the slope always equals the height, then at height 2 the slope is 2, and at height 6 the slope is 6. Since 6 is 3 times 2, it should become three times steeper. Wait, does that mean any exponential curve does this, like 2^x or 10^x, where the slope is just tied directly to the height in the exact same way? Also, why would a curve's slope equal its height in the first place?
- Q: For any exponential curve like bˣ, how does the slope at any point relate to the curve's height there? Options: (1) The slope equals the power times the base to one less power. (2) The slope equals a fixed constant times the height. (3) The slope is the same fixed number at every point on the curve.
  Learner chose: The slope equals a fixed constant times the height. (right) Thinking: Earlier it talked about slope being tied to height, so I feel like for any base b^x, the slope should just be proportional to the height, like a constant times the height. But wait, does that mean 2^x and e^x behave identically here, since e is just roughly 2.718? Is that constant the same for all bases, or does the base change it? Also, nobody answered my question earlier about whether any base curve like 2^x works the exact same way!
- Q: For the curve 2ˣ, the slope at x = 0 is about 0.69. What is the slope of 2ˣ at any other point x? Options: (1) It is 2ˣ plus 0.69. (2) It is about 0.69 times 2ˣ. (3) It is always exactly 2ˣ.
  Learner chose: It is about 0.69 times 2ˣ. (right) Thinking: Since we just established that the slope is a fixed constant times the height, and the height at any point is 2^x, then if the constant is 0.69 at x = 0, the slope should be about 0.69 times 2^x everywhere. But wait, why is the constant 0.69 for base 2? Does that mean e is only special because its constant happens to be 1 instead of 0.69, or is 2.718 just an arbitrary number where this happens? And wait, does that mean any base has its own specific multiplier?
- Q: What is special about the slope of the curve eˣ right at x = 0? Options: (1) The slope is 0. (2) The slope is exactly 1. (3) The slope is about 2.718.
  Learner chose: The slope is about 2.718. (wrong) Thinking: Wait, my misconception has been that e is just special because it is about 2.718, so maybe at x = 0 its slope is its base, 2.718? For 2^x the constant was 0.69, but wait, if e is just roughly 2.718, does its slope at x = 0 equal 2.718, or does every base just have its base as the slope? Wait, does that mean for 2^x the slope should have been 2? But it was 0.69! So why would e be 2.718? Still, I feel like e's defining feature is just being 2.718, so maybe the slope is about 2.718. But wait, what if it's 1? If it is 1, why would 2.718 make the slope 1 instead of something else? Also, none of my questions about whether any base works the same way are really getting cleared up directly!

## Route
1. Derivative as Slope: The derivative at a point tells you the steepness of the tangent line there. | When a curve's slope is proportional to its height, doubling the height doubles the slope.
2. Exponential Growth Rate: The slope of any exponential curve bˣ is always a constant number times bˣ. | The multiplier between height and slope depends only on the base of the exponential.
3. The Natural Base e: The slope of the curve y = eˣ at (0, 1) is equal to 1. [page 2, exact]
4. Derivative of eˣ: Because the slope of an exponential curve is its slope at zero times its height, the derivative of eˣ is eˣ. [page 5]

## Sources
[1] Derivatives of Exponential Functions | OpenStax Calculus Vol 1, 3.9 (https://www.youtube.com/watch?v=M6k85jyNb9Y)
[2] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[3] pressbooks.pub (https://ecampusontario.pressbooks.pub/scccalculus1/chapter/derivatives-of-exponential-and-logarithmic-functions/)
[4] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[5] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[6] usg.edu (https://oer.galileo.usg.edu/cgi/viewcontent.cgi?article=1014&context=mathematics-ancillary)
- [1][2] **Authors:** Gilbert Strang and Edwin "Jed" Herman
- [3] Defines the general exponential function as $B(x) = b^x$ where $b > 0$
- [4] Applies exponent rules: notes that $b^{x+h} = b^x b^h$
- [2][5] Evaluates the derivative at $x = 0$: the slope of the tangent line to $y = e^x$ at $(0, 1)$ is equal to $1$
- [6] Contrast with general base $b$: $\frac{d}{dx}(b^x) = (\ln b) b^x$
- [5] **Author / Lecturers:** Gilbert Strang (RES.18-005); MIT Mathematics Department (18.013A)
- [5] In *18.013A*, the exponential function $\exp x$ is defined explicitly by two defining conditions
- [5] Its value for argument $0$ is $1$ ($\exp(0) = 1$)
- [5] It is its own derivative
- [5] At any point $x$, the tangent line to the curve $y = \exp(x)$ hits $0$ at $x - 1$"
- [5] Differentiating term-by-term reproduces the exact same series term-for-term

## Step 1: The Natural Base e (Fact: The slope of the curve y = eˣ at (0, 1) is equal to 1.)
Broadly (hunch): At x = 0, the curve 2ˣ has a slope of about 0.69, and 3ˣ has a slope of about 1.10. What is the slope of eˣ at x = 0? Options: (1) It is equal to 1 (2) It is about 2.718 (3) It is equal to 0
Learner guessed: (1) It is equal to 1
Broadly (teaching): You thought the slope of eˣ at x = 0 is equal to 1. That is spot on: e sits right between 2 and 3 so that this starting steepness lands exactly on 1. The slope of the curve y = eˣ at (0, 1) is equal to 1. The number e is defined precisely as the base whose exponential curve crosses the vertical axis at a 45-degree angle.
  - Compare bases at zero: Every curve bˣ passes through (0, 1), because b⁰ is 1.
  - Watch the slope grow with the base: At that crossing, 2ˣ has a slope of about 0.69, while 3ˣ has a steeper slope of about 1.10.
  - Pin down the base for slope 1: As the base increases from 2 to 3, the slope at (0, 1) climbs steadily from 0.69 to 1.10, hitting exactly 1 at e (about 2.718).
Broadly (check): Suppose we draw the tangent line touching the curve y = eˣ at the point (0, 1). What angle does this line make with the horizontal axis?
  (1) It makes an angle of about 2.7 degrees. [wrong idea: Thinking the angle directly matches the base number e]
  (2) It makes an angle of 0 degrees. [wrong idea: Confusing the slope value 1 with a nearly flat horizontal line]
  (3) It makes an angle of 45 degrees. [right]
Learner picked: (3) It makes an angle of 45 degrees., gut: sure (thinking: The text explicitly says e is defined as the base where the curve crosses the vertical axis at a 45-degree angle, and a slope of 1 corresponds to 45 degrees. But wait, does that mean e wasn't discovered as 2.718 first, but rather chosen just to make the slope 1? And is that why other bases don't work cleanly, because their angles aren't 45 degrees? Still, nobody directly replied to my earlier question about whether any base behaves the same way, but seeing that 2 gives 0.69 and 3 gives 1.10 breaks that idea completely—e really is unique because of this 1 slope!)
Broadly (verdict it): A slope of 1 means a rise of 1 for every run of 1. That forms a perfect 45-degree line with the horizontal axis.
Broadly (you asked: Was e chosen specifically to make the slope 1, rather than being discovered as 2.718 first?): Yes, e is chosen precisely as the unique base where the slope at x = 0 is 1. Its numerical value of about 2.718 follows from requiring that slope to be 1.
Broadly (you asked: Do other bases fail to differentiate cleanly because their slope at x = 0 is not 1?): it comes up later, at derivative-of-e-to-the-x.

## Step 2: Derivative of eˣ (Fact: Because the slope of an exponential curve is its slope at zero times its height, the derivative of eˣ is eˣ.)
Broadly (hunch): If you differentiate y = eˣ at any point x, what function do you get for the slope? Options: (1) eˣ (2) x · eˣ⁻¹ (3) 1
Learner guessed: (1) eˣ
Broadly (teaching): You guessed eˣ, and that is exactly the function you get. Because the slope of an exponential curve is its slope at zero times its height, the derivative of eˣ is eˣ. Multiplying any curve's height by a slope-at-zero of 1 leaves the height unchanged at every point.
  - The rule for any base: Every exponential curve bˣ has a slope equal to (slope at zero) times bˣ.
  - The special multiplier for e: For the curve eˣ, its slope at zero is exactly 1.
  - The slope everywhere: At any point x, the slope is 1 times eˣ, which is simply eˣ.
Broadly (check): At a certain point on the curve y = eˣ, the height of the curve is 14. What is the derivative of eˣ at that point?
  (1) About 2.718 [wrong idea: thinking the derivative is always the base e, roughly 2.718]
  (2) 1 [wrong idea: thinking the derivative at any point is always 1 because the slope at zero is 1]
  (3) 14 [right]
Learner picked: (3) 14, gut: sure (thinking: Since the derivative of e^x is just e^x, the slope at any point is literally equal to its height. So if the height is 14, the derivative should just be 14! Wait, does that mean if we did this with 2^x at height 14, the slope would be 0.69 times 14 instead of 14? Also, Broadly answered my earlier question about e being chosen for slope 1, but is there any other function in all of math where the derivative equals the function itself, or is e^x the only one?)
Broadly (verdict it): That's it. Because the derivative of eˣ is eˣ, the slope at any point matches the curve's height there.
Broadly (you asked: For 2ˣ at height 14, would the slope be 0.69 times 14 instead of 14?): Yes, exactly. For 2ˣ, the slope everywhere is that base's multiplier (about 0.69) times its height.
Broadly (you asked: Is eˣ the only function in math whose derivative equals the function itself?): kept as a direction of its own, to untangle next.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve bˣ, the slope at any point is just its height times whatever its slope is at x = 0. For most bases like 2 or 3, that starting slope is some messy number like 0.69 or 1.10. But e is specifically defined as the base where the slope at x = 0 is exactly 1. So when you find the derivative of eˣ, you multiply its height eˣ by 1, which just leaves you with eˣ everywhere! Wait, does that mean if you scale it by a constant, like 5eˣ, the slope is still just its height?
Broadly: You laid out clearly how an exponential curve's slope comes from multiplying its height by its slope at zero, and how picking e makes that multiplier 1. That leaves the derivative as eˣ all the way across.
  [landed]

## Close
Broadly: You saw that every exponential curve grows at a rate matching its height scaled by its start, and picking e simply sets that starting multiplier to 1. Next, we will test whether any function besides a scaled version of eˣ can match its own slope everywhere.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 1,
      "note": "Broadly framed the hunch with the slopes of 2ˣ (0.69) and 3ˣ (1.10), leaving 1 as the only option falling between them for base e."
    }
  ],
  "echoAccepted": [
    {
      "step": 1,
      "note": "The check asked for the tangent line's angle, which could be answered simply by repeating the teaching's explicit phrase 'crosses the vertical axis at a 45-degree angle'."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly effectively guided the learner through the definition of base e and how its unit slope at the origin makes its derivative equal to itself. The learner thoroughly understood and articulated the goal by the end."
}

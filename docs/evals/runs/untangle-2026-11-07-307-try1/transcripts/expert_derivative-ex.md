Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you about a single point on its graph? Options: (1) The steepness of the curve right at that point. (2) The total area trapped beneath the curve up to that point. (3) The height of the curve above the horizontal axis.
  Learner chose: The steepness of the curve right at that point. (right) Thinking: The derivative represents the instantaneous rate of change, which corresponds geometrically to the slope or steepness of the tangent line at that point.
- Q: To find the derivative at one point, what happens to the step size h in [f(x + h) - f(x)] / h? Options: (1) The step size h stays fixed at one. (2) The step size h shrinks toward zero. (3) The step size h grows infinitely large.
  Learner chose: The step size h shrinks toward zero. (right) Thinking: By definition, the derivative takes the limit as the difference between the two points approaches zero, so h must shrink toward zero.
- Q: On the curve y = 2ˣ, how does the slope change when the height doubles? Options: (1) The slope doubles as well. (2) The slope stays the same. (3) The slope quadruples.
  Learner chose: The slope doubles as well. (right) Thinking: For any exponential function y = b^x, the derivative is proportional to the function's value, so whenever the height doubles, the slope must also double.
- Q: For any base b, what does the multiplier in the derivative formula (bˣ)' = C · bˣ represent? Options: (1) The horizontal shift of the curve. (2) The slope of the curve at x = 0. (3) The value of the base b.
  Learner chose: The slope of the curve at x = 0. (right) Thinking: Since (b^x)' = C * b^x, evaluating the derivative at x = 0 gives (b^0)' = C * b^0 = C * 1 = C, which is exactly the slope of the tangent line at x = 0.
- Q: What is the slope of the curve y = eˣ at the point (0, 1)? Options: (1) Approximately 2.718. (2) Zero. (3) Exactly 1.
  Learner chose: Exactly 1. (right) Thinking: e is specifically defined such that the limit of (e^h - 1)/h as h approaches 0 is 1, making the slope at (0, 1) exactly 1.
- Q: Why is the derivative of eˣ at any point equal to eˣ? Options: (1) Because bringing the exponent down leaves the function unchanged. (2) Because the slope multiplier for base e is 1. (3) Because every exponential curve equals its own derivative.
  Learner chose: Because every exponential curve equals its own derivative. (wrong) Thinking: For any exponential function, the rate of change is proportional to itself, so any base works the same way and equals its own derivative.

## Route
1. Derivative as Slope: The derivative of a curve at a point equals the slope of its tangent line at that point. | As the step between two points shrinks toward zero, the slope between them becomes the derivative.
2. Exponential Slopes: The slope of an exponential curve bˣ at any point equals its height bˣ times a fixed constant. | The fixed constant multiplying bˣ in its derivative is the slope of bˣ at x = 0.
3. The Natural Base e: Because the slope of eˣ at x = 0 is 1, the proportional multiplier between the slope and height of eˣ is 1. [page 1, exact] | At any point on the curve y = eˣ, the slope is exactly equal to the height eˣ. [page 3]

## Sources
[1] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[2] Client Challenge (https://www.khanacademy.org/math/ap-calculus-ab/ab-differentiation-1-new/ab-2-7/a/proof-the-derivative-of-is)
[3] Client Challenge (https://www.khanacademy.org/math/ap-calculus-bc/bc-differentiation-2-new/bc-3-1b/v/exponential-functions-differentiation-intro?t=283)
[4] Client Challenge (https://www.khanacademy.org/math/ap-calculus-ab/ab-differentiation-2-new/ab-3-1b/v/exponential-functions-differentiation-intro)
[5] Derivatives of Exponential Functions: Rules & Proof (https://bhanzu.com/math/calculus/derivatives-of-exponential-functions)
[6] stackexchange.com (https://math.stackexchange.com/questions/2290530/derivative-of-ex-using-the-limit-definition)
- [1] MIT OCW presents the natural exponential function, denoted by \(\exp x\), through two fundamental conditions
- [1] Its value for argument \(0\) is \(1\) (\(\exp(0) = 1\))
- [1] It is its own derivative
- [1] The condition means that its slope is \(1\) at \(0\) and grows as \(x\) (and hence \(\exp x\)) increases, meaning it increases faster and faster
- [1] At any point \(x\), the tangent line to the curve \(y = \exp(x)\) hits the horizontal axis (\(0\)) at \(x - 1\)
- [1] Power series representation is derived directly from these conditions by asking what has derivative \(1\), leading to the expansion for \(\exp x\)
- [2] \(e^x\) is highlighted as the primary function that is the derivative of itself (aside from the trivial case \(f(x) = 0\))
- [3] When an exponential function has base \(e\), the derivative of the function—meaning the slope of the tangent line at any point \(x\)—is equal to the actual value of the function at that point
- [4] Khan Academy shows how this base derivative extends to any positive base \(a\) via the chain rule
- [3] Rewrite \(a\) using the natural logarithm: \(a = e^{\ln a}\)
- [5] Apply the chain rule with the outer derivative \(\frac{d}{du}[e^u] = e^u\) (where \(u = x \ln a\)) and inner derivative \(\frac{d}{dx}[x \ln a] = \ln a\), yielding \(\frac{d}{dx}[a^x] = a^x \ln a\)
- [6] **Exponent rule**: \(e^{x+h} = e^x \cdot e^h\)
- [6] Apply exponent laws to split the sum in the power, \(e^{x+h} = e^x \cdot e^h\), and factor out \(e^x\) from the numerator

## Step 1: The Natural Base e (Fact: Because the slope of eˣ at x = 0 is 1, the proportional multiplier between the slope and height of eˣ is 1.)
Broadly (hunch): For y = eˣ, the height at x = 0 is 1 and the slope is also 1. Since slope is always a fixed multiple of height, what is that multiplier? Options: (1) 1 (2) e (3) 0
Learner guessed: (1) 1
Broadly (teaching): You thought 1. Because the slope of eˣ at x = 0 is 1, the proportional multiplier between the slope and height of eˣ is 1. The constant multiplier for any exponential curve matches its slope at x = 0.
  - The rule for any base: On any curve y = bˣ, the slope at every point equals the height bˣ times a fixed constant.
  - The special value for e: That fixed constant always equals the slope at x = 0. For y = eˣ, the slope at x = 0 is 1, so the constant is 1.
Broadly (check): On the curve y = 2ˣ, the slope at x = 0 is about 0.693. At a point where the height of y = 2ˣ is 10, what is its slope?
  (1) The slope is about 6.93, because you multiply the height by 0.693. [right]
  (2) The slope is 10, because an exponential slope always matches its height. [wrong idea: Thinking all exponential functions equal their own slope]
  (3) The slope is 10.693, because you add the slope at x = 0 to the height. [wrong idea: Adding the slope at zero instead of multiplying]
Learner picked: (2) The slope is 10, because an exponential slope always matches its height., gut: sure (thinking: Exponential curves grow at a rate equal to their current value, so the slope should match the height.)
Broadly (verdict notquite): Only the base e has a multiplier of 1. Other bases scale the height by their slope at x = 0.
  [wrong idea: Thinking all exponential functions equal their own slope]
Broadly (contrast): On the curve y = 3ˣ at x = 0, the height is 1 and the slope is about 1.1. What is the slope of y = 3ˣ at the point (0, 1)?
  (1) It is 1.1, because the multiplier for this base is not 1. [right]
  (2) It is 1.0, because the slope must match the height.
Learner picked: (1) It is 1.1, because the multiplier for this base is not 1. (thinking: The prompt explicitly states the slope at x = 0 is about 1.1, while the height is 1. If the slope at (0, 1) is 1.1, then the multiplier isn't 1 for base 3, so slope doesn't match height for every base.)
Broadly (fix): Only the base e has a slope that matches its height everywhere. Other exponential curves have a slope at x = 0 that is different from 1, so their slope does not equal their height. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: The Natural Base e (another go at the same Fact) (Fact: Because the slope of eˣ at x = 0 is 1, the proportional multiplier between the slope and height of eˣ is 1.)
Broadly (re-teach)
Broadly (fresh check, same teaching): On the curve y = 4ˣ, the slope at x = 0 is about 1.39. When the height of y = 4ˣ reaches 5, how do you find its slope there?
Learner: Multiply the height by 1.39, so the slope is 5 × 1.39 = 6.95., gut: sure (thinking: Since the constant multiplier for base 4 is its slope at x = 0 (1.39), the slope at height 5 is 5 times 1.39.)
Broadly (verdict it): That calculation is spot on. You used the slope at zero directly as the scaling factor for the height.
  [held: The answer correctly calculates the slope by multiplying the height 5 by the base's multiplier 1.39.; The thinking clearly explains that the multiplier for any base equals its slope at x = 0.]

## Step 3: The Natural Base e (Fact: At any point on the curve y = eˣ, the slope is exactly equal to the height eˣ.)
Broadly (hunch): How does the slope of y = eˣ at any given point compare to its height eˣ at that point? Options: (1) Equal to eˣ (2) Equal to x · eˣ (3) Equal to 1
Learner guessed: (1) Equal to eˣ
Broadly (teaching): You expected the slope of y = eˣ at any point to be equal to eˣ. At any point on the curve y = eˣ, the slope is exactly equal to the height eˣ. The slope of any exponential curve is its height times its slope at zero, and for eˣ that slope at zero is 1.
  - The multiplier: For any base, the slope at any point equals the height times the slope at x = 0.
  - Multiplying by one: Because the slope of eˣ at x = 0 is 1, multiplying the height eˣ by 1 leaves the slope as eˣ.
Broadly (check): A point on the curve y = eˣ has a height of 7.39. What is the slope of the curve at that point?
  (1) It is exactly 7.39. [right]
  (2) It is 7.39 multiplied by a base constant other than 1. [wrong idea: Thinking the slope requires an extra factor like other bases]
  (3) It is 1. [wrong idea: Confusing the slope at any point with the fixed slope at zero]
Learner picked: (1) It is exactly 7.39., gut: sure (thinking: Since the slope of e^x at x = 0 is 1, the multiplier is 1, so the slope equals the height: exactly 7.39.)
Broadly (verdict it): The slope of eˣ always equals the height times 1. Since the height is 7.39, the slope is also 7.39.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For any exponential curve bˣ, the derivative at any point is proportional to its height, scaled by its slope at x = 0. The base e is uniquely defined such that its slope at x = 0 is exactly 1. Because the scaling constant is 1, multiplying the height eˣ by 1 gives a derivative that is simply eˣ.
Broadly: You connected how the slope at zero sets the scale for every exponential curve directly to why e's multiplier of 1 leaves eˣ unchanged. That clearly ties the whole picture together.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope to its height, but only base e has a multiplier of exactly 1. From here, you can see how this unique match makes eˣ show up whenever a growth rate depends entirely on the amount already there.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 1,
      "note": "The prompt states that at x = 0 the height is 1 and the slope is 1, so asking what fixed multiplier relates them directly implies 1."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session quickly diagnosed and corrected the learner's single misconception using a targeted contrast question. The learner demonstrated mastery throughout and provided a thorough explanation of the goal at the end."
}

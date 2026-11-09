Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a function tell you at a specific point on its graph? Options: (1) The height of the curve above the horizontal axis. (2) The total area trapped beneath the curve up to that point. (3) The steepness of the curve at that exact point.
  Learner chose: The height of the curve above the horizontal axis. (wrong) Thinking: I remember derivative has something to do with the height of the curve at that spot.
- Q: Suppose you move along an exponential curve to a point where its height has doubled. What happens to its slope there? Options: (1) The slope becomes four times as steep. (2) The slope becomes twice as steep. (3) The slope stays exactly the same as before.
  Learner chose: I don't know Thinking: I really don't know, I'm just guessing at how slope connects to the height here.
- Q: At the point where the curve eˣ crosses the vertical axis at height 1, what is its slope? Options: (1) The slope is 0. (2) The slope is approximately 2.718. (3) The slope is exactly 1.
  Learner chose: The slope is exactly 1. (right) Thinking: Since the height is 1 there, I'm guessing the slope is 1 too.
- Q: Why does the derivative of eˣ equal eˣ at every point? Options: (1) The exponent shifts down to become a multiplier in front. (2) The base e is chosen so the constant multiplier between slope and height is 1. (3) Any curve with a variable in the exponent equals its own slope everywhere.
  Learner chose: I don't know Thinking: I really don't know, this is way over my head.

## Route
1. Derivative as Slope: The derivative of a function at a point measures how steeply the curve is rising or falling there, not how high it sits above the axis. [page 3]
2. Exponential Slope Proportionality: For any exponential function, doubling the height of the curve always doubles the slope of the curve. [ungrounded]
3. The Natural Base e: The number e is chosen so that the tangent line to eˣ at x = 0 has a slope of exactly 1. [page 1, exact] | Because the slope equals the height at height 1, the slope of eˣ equals its height at every point. [page 3]

## Sources
[1] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] 10.2: Derivatives of Exponential Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Differential_Calculus_for_the_Life_Sciences_(Edelstein-Keshet)/10%3A_Exponential_Functions/10.02%3A_Derivatives_of_Exponential_Functions)
[3] mit.edu (https://math.mit.edu/~gs/calculus/Article_Exponential.pdf)
[4] 6.1 Derivatives of Most Useful Functions (https://math.mit.edu/~djk/calculus_beginners/chapter06/section01.html)
- [1] ### Source 1: *Calculus Volume 1*, OpenStax (Section 3.9: “Derivatives of Exponential and Logarithmic Functions”)
- [1] Base exponential function: $B(x) = b^x$, $b > 0$
- [1] $$B'(0) = \lim_{h \to 0} \frac{b^{0+h} - b^0}{h} = \lim_{h \to 0} \frac{b^h - 1}{h} \quad \text{(Equation 3.28)}
- [1] Definition of $e$: The number $e$ is defined such that the tangent line to $E(x) = e^x$ at $x = 0$ has slope $1$
- [1] Specifically, the line $y = x + 1$ is tangent to the graph of $E(x) = e^x$ at $x = 0$
- [1] OpenStax bounds the constant numerically in Table 3.7: $2.7182 < e < 2.7183$
- [1] \end{aligned}$$
- [1] $$E'(x) = e^x \cdot 1 = e^x$$
- [2] ### Source 2: *Mathematics LibreTexts*, Calculus (Section 10.2: “Derivatives of Exponential Functions”)
- [2] Formulates $e$ directly through the limit that makes the difference quotient factor equal $1$
- [2] Equivalent base limit definition of $e$ obtained by setting $\frac{e^h - 1}{h} \approx 1 \implies e^h \approx 1 + h \implies e \approx (1 + h)^{1/h}$
- [2] $h = 0.1 \implies 2.5937425$
- [2] $h = 0.01 \implies 2.7048138$
- [2] $h = 0.001 \implies 2.7169239$
- [2] $h = 0.0001 \implies 2.7181459$
- [2] $h = 0.00001 \implies 2.7182682 \implies e \approx (1.00001)^{100000} \approx 2.71826$
- [2] By defining the natural base $e$ as the unique base for which $\lim_{h \to 0} \frac{e^h - 1}{h} = 1$, applying the limit definition yields that the derivative of $e^x$ is $e^x \cdot 1 = e^x$
- [3] ### Source 3: MIT Mathematics, Gilbert Strang (“Introducing $e^x$”)
- [3] Notation used: $y = e^x$
- [3][4] Functional property used: $e^x \cdot e^X = e^{x+X}$ (or $e^{x+y} = e^x e^y$)
- [3] Rate of change framing: Function 1 is $y = e^x$ (the function); Function 2 is $\frac{dy}{dx}$ (the slope or rate of change)
- [3] $$\frac{dy}{dx} = y$$
- [3] Function 1 equals Function 2
- [3] "The slope of $e^x$ is $e^x$"
- [4] It is defined as the function whose value at argument $0$ is $1$, and whose derivative everywhere is the same as itself

## Step 1: Derivative as Slope (Fact: The derivative of a function at a point measures how steeply the curve is rising or falling there, not how high it sits above the axis.)
Broadly (hunch): When you look at a single point on a curve, what does its derivative describe? Options: (1) The steepness of the curve at that point (2) The height of the curve above the ground (3) The distance along the horizontal axis
Learner guessed: (2) The height of the curve above the ground
Broadly (teaching): You might naturally wonder if the derivative describes the height of the curve above the ground, since height is usually the first number you read off a graph. The derivative of a function at a point measures how steeply the curve is rising or falling there, not how high it sits above the axis. The height tells you where the point is located, while the derivative tells you the rate at which that height is changing as you move across the graph.
  - Separate position from tilt: A point high above the horizontal axis can be completely flat, while a point touching the axis can be climbing sharply.
  - Read the climb: The derivative looks only at the slant of the curve at that one spot: a positive derivative means rising, and a negative derivative means falling.
Broadly: The hands-on part didn't build, so here it is in words. [interactive dropped: checks: shape 2 (arc) runs off the canvas at the default setting; shape 2 (arc) leaves the canvas at u=150; shape 2 (arc) leaves the canvas at u=50; shape 2 (arc) leaves the canvas at u=60; shape 2 (arc) leaves the canvas at u=70; shape 2 (arc) leaves the canvas at u=80; shape 2 (arc) leaves the canvas at u=90; shape 2 (arc) leaves the canvas at u=100]
Broadly (check): Imagine a horizontal road high up along a mountain ridge. What can you say about its height and its derivative?
  (1) Its height is large, but its derivative is zero. [right]
  (2) Its height is zero, because its derivative is zero. [wrong idea: Thinking derivative determines location]
  (3) Its height is large, and its derivative is also large. [wrong idea: Confusing derivative with function height]
Learner picked: (3) Its height is large, and its derivative is also large., gut: think-so (thinking: If it's way up on a high mountain ridge, its height is really high, so I still feel like its derivative would have to be high too.)
Broadly (verdict notquite): A large height simply means it is far above the ground. Because the road is level and not climbing, its derivative is zero.
  [wrong idea: Confusing derivative with function height]
Broadly (contrast): A rocket sits on the launch pad at sea level, pointing straight up, about to blast off. Right at the ground, its height is zero, but its path climbs vertically. What is true about its derivative right there?
  (1) Its derivative is very large. [right]
  (2) Its derivative cannot be measured.
  (3) Its derivative is zero.
Learner picked: (3) Its derivative is zero. (thinking: Since it's right on the ground at height zero, I'd assume the derivative is zero too.)
Broadly (fix): The height is zero because the rocket is on the ground, but its derivative is huge because the climb is nearly straight up. Height tells you where the curve sits, while the derivative tells you how steeply it climbs. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 2: Derivative as Slope (another go at the same Fact) (Fact: The derivative of a function at a point measures how steeply the curve is rising or falling there, not how high it sits above the axis.)
Broadly (re-teach, angle: analogy) [another contrast: the wrong idea is deep]
Broadly (teaching): You felt like being way up high means the derivative has to be high too. Height tells you where you are, while the derivative tells you how tilted your path is right then. The derivative of a function at a point measures how steeply the curve is rising or falling there, not how high it sits above the axis. Derivative measures the rate of tilt at a single spot on the curve, regardless of how far that spot is from the ground.
  - Think of an elevator: When an elevator sits parked on the top floor of a skyscraper, its altitude is huge, but its speed is zero because it is not moving up or down.
  - Altitude versus tilt: On a graph, height is your altitude, while the derivative is the tilt of your path at that moment.
  - Where the picture stops: An elevator moves in time, while a curve lies frozen across space, but both separate where you stand from how steeply your path climbs.
Broadly (check): A submarine rests completely still on the surface of the ocean at water level, where height is zero. Then it tilts its nose downward at a sharp angle to dive. Right as it begins to dive, what is true about its derivative?
  (1) The derivative is zero because the submarine is at water level. [wrong idea: Confusing derivative with function height]
  (2) The derivative is negative because the submarine's path tilts downward. [right]
Learner picked: (2) The derivative is negative because the submarine's path tilts downward., gut: think-so (thinking: The elevator example kind of makes sense—height is where it is, but derivative is how it's tilting, so diving downward would mean it's negative.)
Broadly (verdict it): The derivative tracks the slant of the path. A downward tilt gives a negative derivative, even right at zero height.

## Step 3: Exponential Slope Proportionality (Fact: For any exponential function, doubling the height of the curve always doubles the slope of the curve.)
Broadly (hunch): Suppose an exponential curve rises until its height doubles. What happens to its steepness? Options: (1) The steepness doubles as well (2) The steepness stays exactly the same (3) The steepness grows by one unit
Learner guessed: (1) The steepness doubles as well
Broadly (teaching): You thought the steepness doubles as well. That is exactly what happens on an exponential curve. For any exponential function, doubling the height of the curve always doubles the slope of the curve. Multiplying the curve's height by any factor stretches the entire graph vertically by that same factor, which scales its steepness by that factor too.
  - Look at an example curve: Take the curve 2^x. At x = 1, its height is 2; one step later at x = 2, its height doubles to 4.
  - Compare the climb: Because every vertical distance on the graph has been stretched by 2, every rise over run from that point onward is also twice as steep.
  - State the rule: This holds everywhere on any exponential curve: whenever the height doubles, the slope of the curve doubles right along with it.
Broadly (check): A colony of bacteria grows exponentially. Between noon and 1:00 PM, the population triples from 1,000 to 3,000. How fast is the population growing at 1:00 PM compared to noon?
  (1) It is growing nine times as fast as at noon. [wrong idea: Assuming exponential growth squares the rate instead of scaling in direct proportion]
  (2) It is growing at the exact same rate as at noon. [wrong idea: Confusing proportional scaling with an unchanging growth rate]
  (3) It is growing three times as fast as at noon. [right]
Learner picked: (1) It is growing nine times as fast as at noon., gut: guessing (thinking: Since it grows so fast exponentially, tripling the amount probably means it multiplies by 3 again or squares it, so nine times as fast?)
Broadly (verdict notquite): The rate scales in direct proportion to the amount present, not its square. Tripling the amount makes it climb three times as fast, not nine.
  [wrong idea: Assuming exponential growth squares the rate instead of scaling in direct proportion]
Broadly (contrast): A yeast culture grows exponentially. From morning to evening, its total count increases tenfold, going from 500 to 5,000 cells. How does its rate of growth in the evening compare to morning?
  (1) It grows one hundred times as fast.
  (2) It grows at the same speed.
  (3) It grows ten times as fast. [right]
Learner picked: (3) It grows ten times as fast. (thinking: Since it grew tenfold, the rate just scales by the same number, so ten times as fast.)
Broadly (fix): The rate scales in direct proportion to the amount present, not its square. Having ten times as many cells means they produce ten times as many new cells each minute. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 4: Exponential Slope Proportionality (another go at the same Fact) (Fact: For any exponential function, doubling the height of the curve always doubles the slope of the curve.)
Broadly (re-teach)
Broadly (fresh check, same teaching): At a point on an exponential graph where the height is 5, the slope is 4. Later on the curve, the height reaches 20. What is the slope at that new point?
  (1) The slope is 16, because multiplying the height by 4 multiplies the slope by 4. [right]
  (2) The slope is 19, because the height increased by 15. [wrong idea: Adding the change in height directly to the slope instead of scaling by the multiplier]
  (3) The slope is 64, because multiplying the height by 4 squares the slope. [wrong idea: Squaring the multiplier rather than scaling directly by it]
Learner picked: (1) The slope is 16, because multiplying the height by 4 multiplies the slope by 4., gut: think-so (thinking: Going from 5 to 20 is multiplying by 4, so the slope 4 should also multiply by 4 to get 16, just like the bacteria multiplying by the same amount.)
Broadly (verdict it): That's it. Since the height became 4 times as large, the slope also became 4 times as large.

## Step 5: The Natural Base e (Fact: The number e is chosen so that the tangent line to eˣ at x = 0 has a slope of exactly 1.)
Broadly (hunch): At x = 0, the curve eˣ has a height of 1. What slope was the number e defined to produce there? Options: (1) A slope of 1 (2) A slope equal to 2.718 (3) A slope of 0
Learner guessed: (1) A slope of 1
Broadly (teaching): You thought the slope would be 1. That is exactly the number mathematicians designed base e to give at that crossing point. The number e is chosen so that the tangent line to eˣ at x = 0 has a slope of exactly 1. Every exponential curve crosses height 1 at x = 0, but choosing base e sets its slope there to exactly match its height.
  - Different bases give different initial slopes: Every exponential curve bˣ passes through the point (0, 1). If b is 2, the curve climbs with a slope of about 0.693 at that point, while base 3 climbs with a slope of about 1.099.
  - Tuning the base to hit 1: Because base 2 is too gentle and base 3 is too steep, there is one base between them whose slope at (0, 1) is exactly 1. We name that special base e, which is roughly 2.718.
Broadly (check): Suppose you draw the tangent line to 2ˣ at x = 0 and compare it to the tangent line to eˣ at x = 0. How do their slopes compare?
  (1) Both curves have a slope of exactly 1 because both pass through height 1 at x = 0. [wrong idea: Thinking all exponential bases have a slope of 1 at x = 0]
  (2) The tangent line to 2ˣ is less steep than the tangent line to eˣ. [right]
  (3) The tangent line to 2ˣ is steeper than the tangent line to eˣ. [wrong idea: Thinking smaller bases produce steeper slopes]
Learner picked: (1) Both curves have a slope of exactly 1 because both pass through height 1 at x = 0., gut: guessing (thinking: Since they both cross at height 1, doesn't that mean their slope is 1 there too?)
Broadly (verdict notquite): All exponential curves share the same height of 1 at x = 0, but their steepness depends on the base. Only base e was tuned to make that slope exactly 1.
  [wrong idea: Thinking all exponential bases have a slope of 1 at x = 0]
Broadly (contrast): Compare the curve 10ˣ to eˣ at x = 0. Both curves pass through height 1. What is the slope of 10ˣ at that point?
  (1) It is much steeper than 1. [right]
  (2) It has a slope of exactly 1.
  (3) It has a slope of exactly 10.
Learner picked: (1) It is much steeper than 1. (thinking: Base 3 was already steeper than 1, so base 10 must be climbing way steeper than 1.)
Broadly (fix): Every exponential curve passes through height 1 at x = 0, but a larger base climbs much faster. Only eˣ was specifically chosen to have a slope of exactly 1 there. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 6: The Natural Base e (another go at the same Fact) (Fact: The number e is chosen so that the tangent line to eˣ at x = 0 has a slope of exactly 1.)
Broadly (re-teach)
Broadly (fresh check, same teaching): If you look at the tangent line to eˣ right at x = 0, what makes base e special compared to any other base?
Learner: It is the only base where the slope is exactly 1 at that point., gut: think-so (thinking: The text says e was picked between 2 and 3 so the slope right at (0, 1) is exactly 1.)
Broadly (verdict it): That's it. Base e is uniquely tuned so that its slope equals 1 right where it crosses height 1.
  [held: The answer correctly identifies e as the single base yielding a tangent slope of 1 at x = 0.]

## Step 7: The Natural Base e (Fact: Because the slope equals the height at height 1, the slope of eˣ equals its height at every point.)
Broadly (hunch): Across the entire curve of eˣ, how does its slope compare to its height at any given point? Options: (1) The slope always equals the height (2) The slope is always greater than the height (3) The slope stays flat at 1 everywhere
Learner guessed: (1) The slope always equals the height
Broadly (teaching): Across the entire curve of eˣ, the slope always equals the height. Because the slope equals the height at height 1, the slope of eˣ equals its height at every point. Scaling the height of an exponential curve always scales its slope by the exact same amount.
  - Start at height 1: At x = 0, the curve eˣ has a height of 1 and a slope of 1. Here, the slope and the height match exactly.
  - Scale up along the curve: When the curve climbs to any other point, its height is multiplied by some number k. Because it is an exponential curve, its slope is also multiplied by that exact same number k.
  - The match stays everywhere: Multiplying both the starting height 1 and the starting slope 1 by k means the new height is k and the new slope is k.
Broadly (check): At a certain point on the curve eˣ, the height reaches 7.3. What is the slope of the curve at that point?
  (1) The slope is 1, because base e was defined to have a slope of 1. [wrong idea: Thinking the slope stays 1 everywhere because it started at 1]
  (2) The slope is higher than 7.3, because exponential curves get steeper as they rise. [wrong idea: Believing slope and height change by different amounts as x increases]
  (3) The slope is 7.3, because the slope matches the height at every point. [right]
Learner picked: (2) The slope is higher than 7.3, because exponential curves get steeper as they rise., gut: guessing (thinking: Since exponential curves shoot up super fast as they get higher, I feel like the steepness has to be even bigger than the height.)
Broadly (verdict notquite): The curve does get steeper, but its slope scales at the exact same rate as its height. It never pulls ahead.
  [wrong idea: Believing slope and height change by different amounts as x increases]
Broadly (contrast): Suppose the curve eˣ climbs from height 1 up to height 4. How many times steeper did the curve become?
  (1) Less than 4 times steeper
  (2) Exactly 4 times steeper [right]
  (3) More than 4 times steeper
Learner picked: (2) Exactly 4 times steeper (thinking: Going from height 1 to height 4 is 4 times the height, and the rule said slope and height scale by the exact same amount, so it must be exactly 4 times steeper.)
Broadly (fix): Multiplying the height by 4 multiplies the slope by exactly 4. Because height and slope scale together, the slope never pulls ahead of the height. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 8: The Natural Base e (another go at the same Fact) (Fact: Because the slope equals the height at height 1, the slope of eˣ equals its height at every point.)
Broadly (re-teach)
Broadly (fresh check, same teaching): If you look at a point on the curve eˣ where the slope is 12, what must the height be at that same point, and why?
Learner: The height has to be 12 too, because on eˣ the slope and height always match each other everywhere., gut: think-so (thinking: Since it started at 1 and 1, and multiplies by the same amount for both, if the slope is 12 the height should just be 12 as well.)
Broadly (verdict it): Spot on. Starting at 1 and scaling both values by the exact same amount keeps them locked together across the entire curve.
  [held: The answer correctly states that the height must be 12 because the slope and height match everywhere on eˣ.; The reasoning traces the scaling from the starting point of (1, 1) where both multiply by the exact same amount.]

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The derivative is the slope of the curve, not just how high it is. For an exponential curve, whenever the height multiplies, the slope multiplies by that same amount. The special number e was picked so that at height 1, its slope is also 1. Since both the height and slope start at 1 and always multiply by the exact same number everywhere else, the slope always matches the height, so the derivative of eˣ is just eˣ.
Broadly: You tied slope and height together cleanly, showing how e's starting slope of 1 keeps them matching everywhere as the curve climbs. That completely explains why the derivative of eˣ is eˣ.
  [landed]

## Close
Broadly: You saw that picking a base whose slope matches its height at the start locks the two together across the entire curve. Next, we will look at how this matching property makes eˣ show up naturally whenever a quantity's growth is driven by its own current size.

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
      "note": "Broadly re-taught the distinction between height and slope using an elevator altitude analogy after the rocket contrast failed to break the misconception.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The concrete analogies and targeted contrast questions helped this lost beginner gradually separate slope from height and understand proportional scaling. By the end, the learner gave a complete and articulate synthesis explaining why the derivative of eˣ is eˣ."
}

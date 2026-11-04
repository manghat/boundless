Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: What does the derivative of a curve tell you at any single point? Options: (1) The steepness or slope of the curve at that exact point. (2) The total area trapped beneath the curve up to that point. (3) The height of the curve above the horizontal axis.
  Learner chose: The height of the curve above the horizontal axis. (wrong) Thinking: I remember it being how high up the curve is at that spot.
- Q: When you write out the slope formula for bˣ, why does the original bˣ factor out? Options: (1) Because shifting x to x+h adds a fixed constant slope across the whole curve. (2) Because b^(x+h) splits into bˣ times bʰ, leaving bˣ outside the change step. (3) Because the power rule brings the exponent x down in front of the base.
  Learner chose: I don't know Thinking: I really don't know, this algebra looks completely over my head.
- Q: Why is the number e chosen as the natural base for calculus? Options: (1) It is the only base where the curve crosses the vertical axis at a height of 1. (2) It is the only base that forces the derivative to level off to zero. (3) It is the only base whose curve has a slope of exactly 1 at x = 0.
  Learner chose: It is the only base where the curve crosses the vertical axis at a height of 1. (wrong) Thinking: Since the derivative is just the height, maybe it's chosen because of the height being 1.

## Route
1. Derivative as Slope: The derivative measures how steeply a graph rises or falls at a point, not how high it sits. [ungrounded]
2. Multiplying Powers (detour): Adding numbers in an exponent corresponds to multiplying powers with that same base, so b^(m + n) equals b^m times b^n. [page 9, exact]
3. Exponential Slope Multiplier: Because b^(x+h) equals b^x times b^h, the height b^x factors out of the slope limit entirely. [page 3, exact] | The remaining limit factor (b^h - 1)/h is precisely the slope of the curve b^x at x = 0. [page 4, exact]
4. The Natural Base e: The number e is chosen as the unique base where the slope of the curve at x = 0 is exactly 1. [page 5, exact] | Because the slope multiplier at x = 0 is 1 for base e, the derivative of e^x at any point is simply e^x. [page 5, exact]

## Sources
[1] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[3] 6.3: Derivatives of Exponential Functions - K12 LibreTexts (https://k12.libretexts.org/Bookshelves/Mathematics/Calculus/06%3A_Differentiation_-_Multi-Step_Differentiation/6.03%3A_Derivatives_of_Exponential_Functions)
[4] Derivative of the Exponential Function | Calculus I (https://courses.lumenlearning.com/calculus1/chapter/derivative-of-the-exponential-function/)
[5] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[6] 6.7 Integrals, Exponential Functions, and Logarithms - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/6-7-integrals-exponential-functions-and-logarithms)
[7] 1.2 Exponents and Scientific Notation - College Algebra 2e | OpenStax (https://openstax.org/books/college-algebra-2e/pages/1-2-exponents-and-scientific-notation)
[8] 5.2 Properties of Exponents and Scientific Notation - Intermediate Algebra 2e | OpenStax (https://openstax.org/books/intermediate-algebra-2e/pages/5-2-properties-of-exponents-and-scientific-notation)
[9] uww.edu (https://www.uww.edu/documents/rock/academics/exponent_properties.pdf)
[10] Product Rule (https://content.byui.edu/file/b8b83119-9acc-4a7b-bc84-efacf9043998/1/Math-1-10-1.html)
- [1][2][3] *(Source: OpenStax Calculus Volume 1, Section 3.9 / LibreTexts Mathematics)*
- [1][3] Let the exponential function be $f(x) = b^x$, with $b > 0$, assumed to be defined for every real number and continuous
- [3] $$\frac{d}{dx}[b^x] = \lim_{h \to 0} \frac{b^{x+h} - b^x}{h}$$
- [4][5] The term $\lim_{h \to 0} \frac{b^h - 1}{h}$ represents the derivative of the exponential function at $x = 0$ (the slope of the tangent line to $y = b^x$ at $(0, 1)$)
- [4][5] The number $e$ is specifically chosen/defined as the unique base for which this limit (the slope of the tangent line at $(0, 1)$) equals $1$
- [5] *(Source: MIT OpenCourseWare, 18.013A Calculus with Applications)*
- [5] Its value at argument $0$ is $1$: $\exp(0) = 1$
- [5] It is its own derivative: $\frac{d}{dx}[\exp(x)] = \exp(x)$
- [5] The slope at $0$ is $1$
- [5] At any point $x$, the tangent line to the curve $y = \exp(x)$ hits the horizontal axis ($y = 0$) at $x - 1$
- [6] *(Source: OpenStax Calculus Volume 1, Section 6.7: "Integrals, Exponential Functions, and Logarithms")*
- [6] Define $y = e^x$ as the inverse function of $x = \ln(y)$
- [7][8] **Rule Name:** Product Property for Exponents / Product Rule of Exponents
- [8] $$a^m \cdot a^n = a^{m+n}$$
- [7][9] **Verbatim Principle:** When multiplying two terms or powers that share the same base, you keep the base and add the exponents
- [9][10] **Rule Name:** Product of like bases / Product Rule
- [9] $$a^m \cdot a^n = a^{m+n}$$
- [9] **Verbatim Statement:** *"To multiply powers with the same base, add the exponents and keep the common base."*
- [9] $$b^{m + n} = b^m \cdot b^n$$

## Step 1: Derivative as Slope (Fact: The derivative measures how steeply a graph rises or falls at a point, not how high it sits.)
Broadly (hunch): What does the slope of a curve describe at any given point? Options: (1) How steep the graph is (2) How far above zero the graph sits (3) How wide the graph stretches
Learner guessed: (1) How steep the graph is
Broadly (teaching): You thought about how steep the graph is at that spot. That matches what slope captures. The derivative measures how steeply a graph rises or falls at a point, not how high it sits. Slope compares the vertical change to horizontal change along the line touching the curve, rather than the distance from the baseline.
  - Height is just vertical position: A curve can sit very high above the horizontal axis while remaining completely flat.
  - Derivative tracks tilt: If you take a step to the right, derivative measures how much the curve rises or drops over that step.
  - Separate the two ideas: A high point can have a flat slope of zero, while a point right on the axis can shoot upward very steeply.
Broadly (check): A horizontal flat line sits 100 units above the horizontal axis. What is its derivative?
  (1) 100, because the line is 100 units above the axis. [wrong idea: confusing derivative with height]
  (2) 0, because the line does not rise or fall as you move across it. [right]
  (3) 1, because every step to the right advances by 1 unit. [wrong idea: confusing steepness with rate of change of position along a slope]
Learner picked: (1) 100, because the line is 100 units above the axis., gut: think-so (thinking: If the line is at 100, isn't the value of the line 100? That's how high it is, so I feel like the derivative must be 100.)
Broadly (verdict notquite): That is the vertical height of the line. The derivative only measures steepness, which is zero here.
  [wrong idea: confusing derivative with height]
Broadly (contrast): A ramp starts on the ground at height 0 and climbs steeply upward. What is its derivative at the bottom where height is 0?
  (1) It is greater than 0, because the ramp is tilted upward. [right]
  (2) It is 1, because the ramp starts at a single point.
  (3) It is 0, because the ramp is at ground level there.
Learner picked: (3) It is 0, because the ramp is at ground level there. (thinking: If it starts at height 0 right on the ground, then it's at 0.)
Broadly (fix): Height tells you where the ramp is located, while the derivative tells you how steep it climbs. Even at height 0, the ramp is tilted upward, so its derivative is greater than 0. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 2: Derivative as Slope (another go at the same Fact) (Fact: The derivative measures how steeply a graph rises or falls at a point, not how high it sits.)
Broadly (re-teach, angle: analogy) [another contrast: the wrong idea is deep]
Broadly (teaching): You are looking at where the curve sits right now, which is its height. But derivative is about movement: how sharply it is tilting upward or downward at that spot. The derivative measures how steeply a graph rises or falls at a point, not how high it sits. Height tells you where a point is, while derivative tells you the slope of the path passing through it.
  - Think of driving along a road: Your altitude on a GPS tells you how high you are above sea level. Your speedometer and the tilt of the road tell you how steeply you are climbing.
  - Separate altitude from tilt: You could be cruising across a flat desert plateau 5,000 feet up in the air with zero climb. Or you could be at sea level, pointing straight up a cliff face.
  - Map this to curves: The altitude is the curve's height. The steepness of the climb is the derivative. A real car has an engine and wheels, but the graph only has this tilt.
Broadly (check): A hiker stands at sea level on the beach, right at height 0, facing a cliff that goes straight up. How does the steepness of the path compare to the hiker's height?
  (1) The steepness is zero, because the hiker is standing at height zero. [wrong idea: confusing derivative with height]
  (2) The steepness is large, even though the hiker's height is zero. [right]
Learner picked: (2) The steepness is large, even though the hiker's height is zero., gut: think-so (thinking: Wait, the cliff is straight up so that's really steep, even if you are down at sea level. So steepness isn't the same as altitude.)
Broadly (verdict it): That's it. Height tells you where the spot is, while steepness tells you how fast the ground is climbing.

## Step 3: Exponential Slope Multiplier (Fact: Because b^(x+h) equals b^x times b^h, the height b^x factors out of the slope limit entirely.)
Broadly (hunch): When rewriting b^(x + h) using rules of powers, what does it split into? Options: (1) b^x times b^h (2) b^x plus b^h (3) b^x raised to the power h
Learner guessed: (2) b^x plus b^h
Broadly (teaching): Adding powers in the exponent might feel like adding the pieces b^x and b^h together. Because b^(x+h) equals b^x times b^h, the height b^x factors out of the slope limit entirely. Adding exponents corresponds to multiplying powers with the same base.
  - A concrete number check: Take base 2 with x = 3 and h = 2: 2^(3+2) is 2^5, which equals 32.
  - Multiplying the pieces: Notice that 2^3 is 8 and 2^2 is 4, and 8 times 4 gives 32, not 8 plus 4.
  - Splitting the power: In general, adding in an exponent means multiplying powers: b^(x+h) equals b^x times b^h.
  - Factoring the slope: In the slope fraction (b^(x+h) - b^x)/h, rewriting the first term gives (b^x * b^h - b^x)/h, letting b^x pull out cleanly in front.
Broadly (check): How does b^(x+h) - b^x simplify when calculating the slope of b^x?
  (1) It turns into (b*x + b*h) - b^x, which cannot factor. [wrong idea: thinking the base distributes directly over addition]
  (2) It turns into b^x * (b^h - 1), which pulls b^x out. [right]
  (3) It turns into b^x + b^h - b^x, which leaves only b^h. [wrong idea: thinking adding exponents means adding the powers]
Learner picked: (3) It turns into b^x + b^h - b^x, which leaves only b^h., gut: guessing (thinking: The algebra is really confusing, but in my head plus usually means plus, so having b^x + b^h feels right and then subtracting b^x leaves b^h.)
Broadly (verdict notquite): Adding exponents means multiplying powers, not adding them. The power b^(x+h) splits into b^x times b^h.
  [wrong idea: thinking adding exponents means adding the powers]
Broadly (contrast): What is the value of 2^(1 + 2)?
  (1) 5
  (2) 6
  (3) 8 [right]
Learner picked: (3) 8 (thinking: 1 + 2 is 3, so 2 to the third power is 2 times 2 times 2, which is 8.)
Broadly (fix): Adding exponents means multiplying the powers: 2^1 times 2^2 is 2 times 4, which is 8. Adding the powers instead would give 2 plus 4, which is 6. [wrong idea broke]

Detour: stepping down from Exponential Slope Multiplier to Multiplying Powers (missing: rules of exponents)

## Step 4: Multiplying Powers (Fact: Adding numbers in an exponent corresponds to multiplying powers with that same base, so b^(m + n) equals b^m times b^n.)
Broadly (hunch): When you have 2^(1 + 2), which arithmetic move matches its value? Options: (1) 2^1 times 2^2 (2) 2^1 plus 2^2 (3) 2 times (1 + 2)
Learner guessed: (1) 2^1 times 2^2
Broadly (teaching): You thought 2^(1 + 2) matches 2^1 + 2^2, using addition rather than multiplication outside the exponent. Adding numbers in an exponent corresponds to multiplying powers with that same base, so b^(m + n) equals b^m times b^n. An exponent counts repeated factors of the base, so combining counts multiplies those repeated factors together.
  - Count the repeated factors: The expression b^m means multiplying m copies of b, and b^n means multiplying n copies of b.
  - Multiply the two groups: Multiplying b^m by b^n puts all m copies of b and all n copies of b into one continuous chain of multiplication.
  - Total the count: That chain contains m + n total factors of b, which is written as b^(m + n).
Broadly (check): How can you rewrite 3^(4 + k)?
  (1) 3^4 + 3^k [wrong idea: adding separate powers instead of multiplying them]
  (2) 3^4 times k [wrong idea: multiplying the base by the added exponent term]
  (3) 3^4 times 3^k [right]
Learner picked: (1) 3^4 + 3^k, gut: think-so (thinking: Since there is a plus sign between 4 and k, it makes sense that you add the two parts together.)
Broadly (verdict notquite): Adding in the exponent does not split into an addition of separate powers. The exponent counts factors, so adding to the exponent multiplies by another power.
  [wrong idea: adding separate powers instead of multiplying them]
Broadly (contrast): What is the value of 2^(1 + 2)?
  (1) 12
  (2) 8 [right]
  (3) 6
Learner picked: (2) 8 (thinking: 1 plus 2 is 3, and 2 to the third power is 2 times 2 times 2, which is 8.)
Broadly (fix): Adding the numbers in the exponent gives 2^3, which equals 8. Adding separate powers gives 2^1 + 2^2, which is only 6. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 5: Multiplying Powers (another go at the same Fact) (Fact: Adding numbers in an exponent corresponds to multiplying powers with that same base, so b^(m + n) equals b^m times b^n.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Which product of powers gives 5^(2 + 3)?
  (1) 5^2 + 5^3 [wrong idea: adding separate powers instead of multiplying them]
  (2) 5^2 * 5^3 [right]
  (3) (5 * 5)^(2 * 3) [wrong idea: multiplying the bases together while keeping the exponents separate]
Learner picked: (2) 5^2 * 5^3, gut: guessing (thinking: They keep telling me that adding the exponent turns into multiplying the powers instead of adding them.)
Broadly (verdict partly): That's it. Multiplying 2 factors of 5 by 3 factors of 5 gives 5 factors of 5 in total.
  [held: The option you picked is right.]
  [missing: Multiplying powers means combining repeated factors of the base rather than simply following an arbitrary rule.]
  [miss read as: missing-piece]

## Step 6: Multiplying Powers (another go at the same Fact) (Fact: Adding numbers in an exponent corresponds to multiplying powers with that same base, so b^(m + n) equals b^m times b^n.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noted that adding in the exponent turns into multiplying powers, and wondered why that happens instead of adding them. Adding numbers in an exponent corresponds to multiplying powers with that same base, so b^(m + n) equals b^m times b^n. An exponent counts how many times the base is multiplied, so joining two groups of multiplied bases totals their counts by addition.
  - Calculate 2^(1 + 2) directly: Adding 1 + 2 gives 3, so 2^(1 + 2) is 2^3, which is 2 * 2 * 2 = 8.
  - Test adding the separate powers: Calculating 2^1 + 2^2 gives 2 + 4 = 6, which does not equal 8.
  - Test multiplying the separate powers: Calculating 2^1 times 2^2 gives 2 * 4 = 8, because one 2 multiplied by two more 2s makes three 2s multiplied together.
Broadly (check, in your own words): If you calculate 2^(2 + 1), why does it equal 2^2 times 2^1 rather than 2^2 plus 2^1?
Learner: Because 2^(2 + 1) is 2 to the third which is 8, and multiplying 4 times 2 gives 8, but adding 4 plus 2 only gives 6., gut: think-so (thinking: The numbers show it pretty clearly: 2^3 is 8. If you add 4 and 2 you only get 6, but multiplying 4 and 2 gives 8.)
Broadly (verdict it): Calculating the values directly makes the distinction concrete. Seeing 8 match 4 times 2 shows exactly why the powers multiply rather than add.
  [held: Evaluating the actual numerical values of 2^(2 + 1) versus 2^2 times 2^1 confirms both equal 8.; Evaluating 2^2 plus 2^1 shows it yields 6, directly demonstrating why addition of separate powers fails to match.]

Back from the detour through Multiplying Powers

## Step 7: Exponential Slope Multiplier (another go at the same Fact) (Fact: Because b^(x+h) equals b^x times b^h, the height b^x factors out of the slope limit entirely.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You saw with numbers how adding in the exponent means multiplying the powers: 2^(2 + 1) is 8, which is 4 times 2. Because b^(x+h) equals b^x times b^h, the height b^x factors out of the slope limit entirely. Replacing b^(x+h) with b^x times b^h puts b^x into both terms on top of the slope fraction, so it factors cleanly out in front.
  - Pick numbers for the slope fraction: Take base 2 at x = 3 with a step h = 1. The change in height is 2^(3 + 1) - 2^3.
  - Split the first power into a product: Because adding numbers in an exponent means multiplying powers, 2^(3 + 1) becomes 2^3 * 2^1.
  - Spot the shared number: The top now reads (2^3 * 2^1) - (2^3 * 1), which is 8 * 2 - 8 * 1.
  - Factor the original height out: Since 8 sits in both terms, pull it out front: 8 * (2 - 1), which is 2^3 * (2^1 - 1).
Broadly (check): If you calculate the slope fraction's top part for 3^(x + h) - 3^x, what does it factor into?
  (1) It factors into 3^x * (3^h - 1). [right]
  (2) It cancels out to leave 3^h. [wrong idea: thinking the two terms cancel by subtraction]
  (3) It combines into 3^(x + h - x) to give 3^h. [wrong idea: thinking subtraction distributes directly into the exponent]
Learner picked: (1) It factors into 3^x * (3^h - 1)., gut: think-so (thinking: The example with 2 had 2^3 * (2^1 - 1), so with 3 and x and h, pulling 3^x out front to get 3^x * (3^h - 1) matches that pattern.)
Broadly (verdict it): Because 3^(x+h) equals 3^x * 3^h, 3^x pulls out of both parts, leaving (3^h - 1).

## Step 8: Exponential Slope Multiplier (Fact: The remaining limit factor (b^h - 1)/h is precisely the slope of the curve b^x at x = 0.)
Broadly (hunch): What geometric feature of the curve b^x does the limit of (b^h - 1)/h as h nears zero measure? Options: (1) The slope at x = 0 (2) The height at x = 1 (3) The slope at x = 1
Learner guessed: I don't know
Broadly (teaching): Looking at the fraction (b^h - 1)/h, you might wonder which spot on the curve it actually describes. The remaining limit factor (b^h - 1)/h is precisely the slope of the curve b^x at x = 0. At x = 0, the curve's height is b^0 which equals 1, so the slope fraction between x = 0 and x = 0 + h is exactly (b^h - 1)/h.
  - Check the slope at zero for a concrete base: Take 2^x at the point where x = 0. Its height there is 2^0, which is 1.
  - Write the rise over run: Step forward by a tiny gap h to 0 + h. The new height is 2^h, so the rise divided by the run is (2^h - 1)/h.
  - Read the factor for any base: For any base b, the height at x = 0 is b^0 = 1, so the slope between x = 0 and x = h is always (b^h - 1)/h.
Broadly (check): If someone wants to find the slope of the curve 4^x at x = 0, which expression gives it as the gap h nears zero?
  (1) (4^h - 1)/h [right]
  (2) 4^0 / h [wrong idea: confusing the slope at x = 0 with the height of the curve]
  (3) (4^(1 + h) - 4)/h [wrong idea: thinking the factor gives the slope at x = 1 instead of x = 0]
Learner picked: (2) 4^0 / h, gut: guessing (thinking: Since we're looking at x = 0, shouldn't it have 4^0 in it divided by h? The others have 1 or h in weird places.)
Broadly (verdict notquite): The slope is the change in height divided by the run h, not the height itself. The height at x = 0 is 1, but the slope comes from the rise (4^h - 1) over h.
  [wrong idea: confusing the slope at x = 0 with the height of the curve]
Broadly (contrast): A flat horizontal line sits at a height of 5 everywhere. What is its slope?
  (1) 5 / h
  (2) 5
  (3) 0 [right]
Learner picked: (3) 0 (thinking: We talked about flat lines earlier with the desert plateau and the ramp—if it's completely flat, it isn't climbing at all, so the slope has to be 0.)
Broadly (fix): Slope measures how much the height changes across a step, not how tall the graph sits. Because a flat line does not rise or fall, its change in height is zero. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 9: Exponential Slope Multiplier (another go at the same Fact) (Fact: The remaining limit factor (b^h - 1)/h is precisely the slope of the curve b^x at x = 0.)
Broadly (re-teach)
Broadly (fresh check, same teaching): For the curve 5^x, what does the fraction (5^h - 1)/h measure as h nears zero?
  (1) The slope of 5^x at x = 0. [right]
  (2) The vertical height of 5^x when x reaches 1. [wrong idea: confusing the slope fraction with the vertical height of the curve]
  (3) The slope of 5^x at any point along the curve. [wrong idea: thinking the fraction gives the slope at any x instead of specifically at zero]
Learner picked: (1) The slope of 5^x at x = 0., gut: think-so (thinking: The text directly says that the remaining limit factor (b^h - 1)/h is precisely the slope of the curve at x = 0, so with 5 it should be the slope at x = 0.)
Broadly (verdict it): Because the height at x = 0 is 1, (5^h - 1)/h is the rise over run starting right at zero.

## Step 10: The Natural Base e (Fact: The number e is chosen as the unique base where the slope of the curve at x = 0 is exactly 1.)
Broadly (hunch): What is the slope of the curve y = e^x right as it crosses the vertical axis at x = 0? Options: (1) 1 (2) 0 (3) e
Learner guessed: (1) 1
Broadly (teaching): You thought all exponential bases have a slope of 1 at x = 0. The number e is chosen as the unique base where the slope of the curve at x = 0 is exactly 1. Different bases give different slopes at x = 0, and e is picked so this slope matches 1.
  - Slopes differ by base: Every curve b^x passes through the vertical axis at height 1, but they cross at different angles. For base 2, the slope at x = 0 is about 0.693, which is shallower than 1.
  - The base between 2 and 3: For base 3, the slope at x = 0 is about 1.099, which is steeper than 1. The special number e, roughly 2.718, is picked right between them to make that slope turn out to be exactly 1.
Broadly (check): How does the steepness of 2^x compare to e^x right as both cross the vertical axis at x = 0?
  (1) The curve 2^x is less steep at x = 0 than e^x. [right]
  (2) The curve 2^x is steeper at x = 0 than e^x. [wrong idea: thinking smaller bases are steeper]
  (3) Both curves have the exact same steepness at x = 0. [wrong idea: thinking all exponential curves have the same slope at x = 0]
Learner picked: (3) Both curves have the exact same steepness at x = 0., gut: guessing (thinking: Doesn't every curve b^x pass through the axis at height 1? If they both cross at height 1, I feel like they must have the same steepness right there.)
Broadly (verdict notquite): Both curves cross at the same height, but they cross at different angles. Only e^x has a slope of 1 there.
  [wrong idea: thinking all exponential curves have the same slope at x = 0]
Broadly (contrast): Imagine the graph of 100^x alongside 2^x right at x = 0. What does the steepness look like as each curve passes through that point?
  (1) The curve 100^x climbs much more steeply than 2^x. [right]
  (2) The curve 2^x climbs much more steeply than 100^x.
  (3) Both curves share the exact same slope.
Learner picked: (1) The curve 100^x climbs much more steeply than 2^x. (thinking: 100 grows way faster than 2, so it makes sense that 100^x would shoot up way steeper.)
Broadly (fix): Crossing at the same height does not mean crossing at the same tilt. A much larger base shoots upward far faster right through that crossing point, giving it a much steeper slope. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 11: The Natural Base e (another go at the same Fact) (Fact: The number e is chosen as the unique base where the slope of the curve at x = 0 is exactly 1.)
Broadly (re-teach)
Broadly (fresh check, same teaching): If you look at the curve 3^x right at x = 0, how does its slope compare to 1, and why?
Learner: Its slope is steeper than 1, around 1.1, because 3 is bigger than e., gut: think-so (thinking: The text says base 3 has a slope of about 1.099 at x = 0, which is steeper than 1, and e is around 2.718 where the slope is exactly 1.)
Broadly (verdict it): The slope of 3^x at x = 0 climbs steeper than 1 because 3 is larger than e. Since e is where the slope hits 1 exactly, larger bases cross that point even more steeply.
  [held: The answer correctly states that 3^x has a slope steeper than 1 at x = 0.; The reasoning connects this steeper slope to base 3 being larger than the base e, where the slope is exactly 1.]

## Step 12: The Natural Base e (Fact: Because the slope multiplier at x = 0 is 1 for base e, the derivative of e^x at any point is simply e^x.)
Broadly (hunch): Knowing that the slope of e^x at x = 0 is 1, how does the derivative of e^x compare to its height e^x at any point? Options: (1) It equals e^x (2) It equals 1 (3) It equals x * e^(x-1)
Learner guessed: (1) It equals e^x
Broadly (teaching): You thought that the derivative equals e^x. That intuition puts the pieces together exactly. Because the slope multiplier at x = 0 is 1 for base e, the derivative of e^x at any point is simply e^x. The derivative of any exponential b^x equals b^x times its slope at x = 0, which is 1 for base e.
  - The factored formula: The derivative of any curve b^x is b^x multiplied by the slope at x = 0.
  - Multiplying by one: For base e, the slope at x = 0 is exactly 1, so the derivative becomes e^x times 1.
Broadly (check): At a point where the curve e^x reaches a height of 7, what is its slope?
  (1) The slope is 1, because base e always has a slope of 1. [wrong idea: thinking the slope remains 1 everywhere along the curve]
  (2) The slope is 7, because the slope matches the height at that point. [right]
  (3) The slope is 7 times e, because the base multiplies the height. [wrong idea: multiplying height by e instead of the base slope multiplier]
Learner picked: (1) The slope is 1, because base e always has a slope of 1., gut: guessing (thinking: We just said base e has a slope of 1, so wouldn't the slope just be 1?)
Broadly (verdict notquite): The slope is 1 only at x = 0. Everywhere else, the slope equals the height at that point.
  [wrong idea: thinking the slope remains 1 everywhere along the curve]
Broadly (contrast): As you move right along the curve eˣ, the graph gets visibly steeper and steeper. What is happening to its slope as it rises?
  (1) The slope grows larger. [right]
  (2) The slope drops to 0.
  (3) The slope stays 1.
Learner picked: (1) The slope grows larger. (thinking: If the graph is getting steeper and steeper as it goes up, that means the steepness or slope is increasing.)
Broadly (fix): The slope of eˣ is 1 only at x = 0, where the curve has a height of 1. As the curve climbs higher, its slope climbs with its height. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 13: The Natural Base e (another go at the same Fact) (Fact: Because the slope multiplier at x = 0 is 1 for base e, the derivative of e^x at any point is simply e^x.)
Broadly (re-teach)
Broadly (fresh check, same teaching): If the curve e^x has climbed to a height of 50 at some point, what is its slope right there, and why?
Learner: The slope is 50, because for e^x the slope matches the height since you just multiply by 1., gut: think-so (thinking: The teaching says the derivative is the height times the slope at zero, which is 1. So 50 times 1 is 50.)
Broadly (verdict it): The slope matches 50 exactly. Multiplying the height by 1 means the steepness always equals the height on this curve.
  [held: The slope at height 50 is correctly identified as 50.; The reasoning shows that the derivative equals the height multiplied by the slope at x = 0, which is 1.]

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: When you find the slope of an exponential curve, the height part pulls out front because adding powers means multiplying them. That leaves you multiplying the height by whatever the slope is at x = 0. For the special number e, that slope at x = 0 is picked to be exactly 1, so the slope at any point is just the height e^x times 1, which stays e^x.
Broadly: You tied every piece together, showing how the power rule pulls out the height and leaves only the slope at zero, which base e fixes at 1. That explains completely why the slope ends up equaling the height itself.
  [landed]

## Close
Broadly: You saw that every exponential curve grows at a rate proportional to its height, and choosing the base e simply makes that multiplier 1 so the slope and height match. From here, you can see how other bases like 2^x grow at a rate tied to their own height, scaled by that natural baseline.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [
    {
      "step": 4,
      "note": "Broadly falsely claimed \"You thought 2^(1 + 2) matches 2^1 + 2^2\", when the learner had actually selected option 1, \"2^1 times 2^2\"."
    },
    {
      "step": 0,
      "note": "Broadly praised the learner for \"showing how the power rule pulls out the height\", confusing exponent multiplication properties with the calculus power rule."
    }
  ],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 2,
      "note": "Broadly re-taught the concept using an analogy comparing height and slope to GPS altitude versus road tilt.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly re-taught exponent multiplication using a concrete worked arithmetic example calculating 2^(1 + 2).",
      "newAngle": true
    },
    {
      "step": 7,
      "note": "Broadly re-taught factoring the slope fraction using a numerical worked example with base 2.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly adapted well to the lost beginner by detouring to foundation exponent rules and using concrete numerical examples when algebra failed to land. As a result, the learner successfully synthesized and explained the entire chain of reasoning in their own words."
}

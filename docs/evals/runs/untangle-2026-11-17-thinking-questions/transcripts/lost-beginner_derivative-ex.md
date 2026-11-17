Goal: Explain why the derivative of eˣ is eˣ

## Edge Finding
- Q: Say an exponential curve reaches twice as high at point B as it did at point A. What happens to its slope at point B? Options: (1) The slope becomes twice as steep as at point A. (2) The slope becomes four times as steep as at point A. (3) The slope stays exactly the same as at point A.
  Learner chose: I don't know Thinking: I really don't know how the slope changes on an exponential curve.
- Q: Where does the curve bˣ cross the vertical axis? Options: (1) At height 1. (2) At height 0. (3) At height equal to b.
  Learner chose: At height 1. (right) Thinking: Anything to the power of 0 is 1, so when x is 0 it should be at 1.
- Q: If you know the slope of bˣ right at x = 0 is m, what is the slope of bˣ everywhere else? Options: (1) The height bˣ multiplied by m. (2) The height bˣ plus m. (3) The constant value m across the whole curve.
  Learner chose: I don't know Thinking: I really have no idea how the slope at zero connects to the slope everywhere else.
- Q: What is the slope of the curve eˣ right at x = 0? Options: (1) The slope is 0. (2) The slope is exactly 1. (3) The slope is about 2.718.
  Learner chose: I don't know Thinking: I know it crosses at 1 when x is 0, but I don't know what the slope would be.

## Route
1. Exponential Growth Rate (detour): In exponential growth, having more means adding more each second. [page 8]
2. Exponential slope and height: When an exponential curve doubles in height, its slope also doubles. [ungrounded]
3. The slope at zero as a multiplier: The slope of the curve bˣ at any point is its slope at x = 0 multiplied by bˣ. [ungrounded]
4. The special base e: At x = 0, the curve eˣ has a slope of exactly 1. [page 5, exact] | The derivative of eˣ is eˣ because its multiplier at x = 0 is 1. [page 5, exact]

## Sources
[1] 3.9 Derivatives of Exponential and Logarithmic Functions - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions)
[2] 3.9: Derivatives of Exponential and Logarithmic Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/03%3A_Derivatives/3.09%3A_Derivatives_of_Exponential_and_Logarithmic_Functions)
[3] Derivatives of Exponential and Logarithmic Functions (https://www2.math.uconn.edu/ClassHomePages/Math1071/Textbook2/sec_Ch3Sec9.html)
[4] Calculus I - Derivatives of Exponential and Logarithm Functions (https://tutorial.math.lamar.edu/classes/calci/diffexplogfcns.aspx)
[5] 18.013A Calculus with Applications, Fall 2001, Online Textbook (https://ocw.mit.edu/ans7870/18/18.013a/textbook/chapter02/section01.html)
[6] The Exponential Function | Highlights of Calculus | Mathematics | MIT OpenCourseWare (https://ocw.mit.edu/courses/res-18-005-highlights-of-calculus-spring-2010/resources/the-exponential-function/)
[7] Ch. 6 Key Concepts - Calculus Volume 1 | OpenStax (https://openstax.org/books/calculus-volume-1/pages/6-key-concepts)
[8] 6.8: Exponential Growth and Decay - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Calculus/Calculus_(OpenStax)/06%3A_Applications_of_Integration/6.08%3A_Exponential_Growth_and_Decay)
[9] 4.1 Exponential Functions - Precalculus 2e | OpenStax (https://openstax.org/books/precalculus-2e/pages/4-1-exponential-functions)
[10] 4.1: Exponential Functions - Mathematics LibreTexts (https://math.libretexts.org/Bookshelves/Precalculus/Precalculus_1e_(OpenStax)/04%3A_Exponential_and_Logarithmic_Functions/4.01%3A_Exponential_Functions)
- [1] **Section:** *3.9 Derivatives of Exponential and Logarithmic Functions*
- [2] **Authors:** Gilbert Strang & Edwin “Jed” Herman
- [1][2] **Publication / Platform:** OpenStax (Rice University)
- [1] Begins with the general exponential function \(B(x) = b^x\) where \(b > 0\)
- [3] Applies the limit definition of the derivative
- [4] **Section:** *Section 3.6 : Derivatives of Exponential and Logarithm Functions*
- [4] **Publication / Platform:** Paul's Notes
- [4] Begins by setting \(f(x) = a^x\) and noting that the standard power rule cannot be used because the exponent is the variable and the base is fixed
- [4] Sets \(a = e\)
- [4] Evaluates this limit to \(1\), leading directly to the property that the derivative of the natural exponential function satisfies \(f'(x) = e^x\)
- [5] **Course / Resource:** *18.013A Calculus with Applications, Fall 2001 (Online Textbook, Chapter 2)*
- [6] **Course / Resource:** *18.013A Calculus with Applications, Fall 2001 (Online Textbook, Chapter 2)* / *Highlights of Calculus*
- [5][6] **Publication / Platform:** MIT OpenCourseWare (Massachusetts Institute of Technology)
- [5] Its value for argument \(0\) is \(1\) (\(\exp(0) = 1\))
- [5] It is its own derivative (\(\frac{dy}{dx} = y\))
- [5] At \(x = 0\), the slope is \(1\)
- [5] At any point \(x\), the tangent line to the curve \(y = \exp(x)\) intercepts the x-axis (hits \(0\)) at \(x - 1\)
- [5] Uses the property that \(\exp(x)\) is its own derivative with value \(1\) at \(0\) to generate its Taylor/power series expansion term-by-term
- [5] Differentiating term-by-term returns the exact same infinite series
- [7] In other words, $y' = ky$."
- [8] where $y_0$ represents the initial state and $k$ is a positive constant (the growth constant)
- [8] This is a key feature of exponential growth."*
- [9] *"If the growth rate is proportional to the amount present, the function models exponential growth."*
- [10] A function that models exponential growth grows by a rate proportional to the amount present."*
- [8] **Support:** Because the instantaneous rate of change (rate added per unit time) is given by $y' = ky$ (or $\frac{dy}{dt} \propto y$), an increase in the current value $y$ directly results in a larger rate of increase $\frac{dy}{dt}$

## Step 1: Exponential slope and height (Fact: When an exponential curve doubles in height, its slope also doubles.)
Broadly (hunch): Say an exponential curve grows twice as tall at a new point. What happens to its steepness there? Options: (1) It stays the same (2) It becomes twice as steep (3) It becomes four times as steep
Learner guessed: (2) It becomes twice as steep
Broadly (teaching): You thought that reaching twice the height makes the curve twice as steep. When an exponential curve doubles in height, its slope also doubles. Scaling the vertical values of the curve by a factor scales its steepness by the exact same factor.
  - Look at an example curve: Take the curve 2^x. At x = 1, its height is 2, and nearby it rises by about 1.39 units for every 1 unit across.
  - Double the height: Step forward to x = 2, where the height doubles to 4. Every vertical difference between nearby points is now stretched to twice what it was before.
  - The steepness doubles too: Because the vertical change doubled over the same horizontal step, the slope at height 4 is about 2.77—exactly twice the slope at height 2.
  - The general rule: On any exponential curve, multiplying the height by any factor multiplies the slope by that same factor.
Broadly (check): A colony of bacteria grows exponentially. When the population triples from 500 to 1,500, what happens to the rate at which new bacteria are being added per hour?
  (1) The rate stays the same. [wrong idea: Slope remains constant, confusing exponential curves with straight lines]
  (2) The rate triples. [right]
  (3) The rate multiplies by nine. [wrong idea: Exponential growth causes rate to square or increase by powers rather than scale proportionally]
Learner pressed: I'm lost

Detour: stepping down from Exponential slope and height to Exponential Growth Rate

## Step 2: Exponential Growth Rate (Fact: In exponential growth, having more means adding more each second.)
Broadly (hunch): Imagine two separate dishes of bacteria growing exponentially, one holding 100 cells and one holding 1,000 cells. Which dish adds more new cells over the next minute? Options: (1) The dish with 100 cells (2) The dish with 1,000 cells (3) Both dishes add the same amount
Learner guessed: (2) The dish with 1,000 cells
Broadly (teaching): You pictured the dish with 1,000 cells adding more, and that matches how exponential growth works. In exponential growth, having more means adding more each second. Each existing member contributes to the new growth, so a larger group produces more additions in the same window of time.
  - Growth comes from what is already there: If each cell splits once an hour, every single cell is responsible for making a new one.
  - Compare a small group to a large group: A dish with 100 cells produces 100 new cells in that hour, while a dish with 1,000 cells produces 1,000 new cells in the same hour.
  - The addition rate scales with size: Because the new pieces come directly from the current total, a larger current total always yields a larger incoming flow of additions.
Broadly (check): Two savings accounts earn interest exponentially at the same yearly rate. Account A holds $200 and Account B holds $800. What happens to the money added to each account over the next month?
  (1) Both accounts add the exact same dollar amount because they share the same rate. [wrong idea: equal additions regardless of total amount]
  (2) Account A adds more dollars than Account B so smaller amounts can catch up. [wrong idea: smaller accounts grow faster in raw amount to catch up]
  (3) Account B adds more dollars than Account A because it has more money generating gains. [right]
Learner picked: (1) Both accounts add the exact same dollar amount because they share the same rate., gut: guessing (thinking: Since they have the exact same interest rate, wouldn't they add the same amount?)
Broadly (verdict notquite): Sharing the same percentage rate means every dollar earns its own share. Because Account B has four times as many dollars, it earns four times as much interest.
  [miss read as: wrong-idea, surface]

## Step 3: Exponential Growth Rate (another go at the same Fact) (Fact: In exponential growth, having more means adding more each second.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed both accounts share the exact same percentage rate, which makes it tempting to think they add the same cash. But that shared percentage takes a cut of the whole balance, so a larger balance turns that rate into more actual dollars. In exponential growth, having more means adding more each second. Because growth is calculated as a fraction of what already exists, a larger starting balance produces a larger payout.
  - Give both balances the same 10% rate: Picture two accounts that both earn 10% each year: Account A has $100, while Account B has $1,000.
  - Compute the dollars added to the smaller balance: Account A takes 10% of $100, which adds exactly $10 over the year.
  - Compute the dollars added to the larger balance: Account B takes 10% of $1,000, which adds $100 over the exact same year.
  - Compare the additions: Even with identical percentage rates, Account B adds $100 while Account A adds only $10 because Account B had ten times as much money to begin with.
Broadly (check): Two colonies of yeast both double every 2 hours. Colony X has 50 yeast cells right now, and Colony Y has 200 yeast cells right now. Over the next 2 hours, which colony adds more cells?
  (1) Colony X adds more cells because smaller groups have more room to expand. [wrong idea: Smaller groups add more to catch up to larger ones]
  (2) Colony Y adds more cells because it starts with more cells reproducing. [right]
  (3) Both colonies add the same number of cells because they share the same doubling speed. [wrong idea: Matching rates mean matching additions regardless of size]
Learner picked: (2) Colony Y adds more cells because it starts with more cells reproducing., gut: think-so (thinking: Colony Y starts with 200, so doubling adds 200, while Colony X only adds 50.)
Broadly (verdict it): That's it. Colony Y adds 200 cells while Colony X adds only 50.

Back from the detour through Exponential Growth Rate

## Step 4: Exponential slope and height (another go at the same Fact) (Fact: When an exponential curve doubles in height, its slope also doubles.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You wondered what happens to the steepness of an exponential curve when it grows twice as tall. It becomes twice as steep. When an exponential curve doubles in height, its slope also doubles. Because an exponential curve adds new amount in direct proportion to how much is already there, doubling the height doubles how fast it rises.
  - Count the rise at height 100: Imagine a population of 100 cells that grows by 10% each hour. Over that hour, those 100 cells add 10 new cells, meaning the graph rises by 10 units.
  - Double the height to 200: Later, the population reaches 200 cells. Because having more means adding more each second, those 200 cells now add 20 new cells in that same hour.
  - Compare the two slopes: At height 100, the curve climbed 10 units in one hour; at height 200, it climbs 20 units in one hour. Doubling the height from 100 to 200 doubled the climb from 10 to 20, making the slope twice as steep.
Broadly (check): A colony of cells grows exponentially. When the population triples from 300 to 900, what happens to the slope of its growth curve?
  (1) The slope stays the exact same. [wrong idea: Slope remains constant like a straight line]
  (2) The slope becomes three times as steep. [right]
  (3) The slope increases by 3 units. [wrong idea: Slope increases additively rather than multiplicatively]
Learner picked: (2) The slope becomes three times as steep., gut: think-so (thinking: When the height tripled from 300 to 900, it climbed 3 times as much, so the steepness should triple too.)
Broadly (verdict it): That's it. Because the height tripled, the rate of new cells being added also tripled, so the slope tripled.

## Step 5: The slope at zero as a multiplier (Fact: The slope of the curve bˣ at any point is its slope at x = 0 multiplied by bˣ.)
Broadly (hunch): If a curve's slope is proportional to its height, which point's slope determines the multiplier for the whole curve? Options: (1) The slope at x = 0 (2) The slope at x = 1 (3) The average slope across all points
Learner guessed: I don't know
Broadly (teaching): Every point on an exponential curve scales its slope directly from its height, and tracing that back to height 1 points to where x is 0. The slope of the curve bˣ at any point is its slope at x = 0 multiplied by bˣ. At x = 0 the height is 1, so the slope at that starting point sets the constant multiplier for every other height.
  - Every exponential curve starts at height 1: When x is 0, b⁰ equals 1. The steepness right at that crossing is a fixed number.
  - Height scales the slope directly: Because steepness scales with height, reaching a height of bˣ makes the slope bˣ times whatever slope the curve had at height 1.
Broadly (check): A curve y = 3ˣ has a slope of about 1.1 right at x = 0. When x = 2, the curve reaches a height of 9. What is its slope at x = 2?
  (1) The slope is 9.9, found by multiplying the starting slope 1.1 by the height 9. [right]
  (2) The slope stays 1.1, because the base 3 sets the same steepness everywhere. [wrong idea: thinking slope stays constant]
  (3) The slope is 10.1, found by adding the height 9 to the starting slope 1.1. [wrong idea: adding slope instead of multiplying by height]
Learner picked: (3) The slope is 10.1, found by adding the height 9 to the starting slope 1.1., gut: guessing (thinking: I remember the height is 9, so maybe you just add that to the 1.1?)
Broadly (verdict notquite): Slopes scale in proportion to height, so you multiply rather than add.
  [miss read as: wrong-idea, surface]

## Step 6: The slope at zero as a multiplier (another go at the same Fact) (Fact: The slope of the curve bˣ at any point is its slope at x = 0 multiplied by bˣ.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): Adding the height to the starting slope feels natural, but scaling steepness actually works by multiplying. The slope of the curve bˣ at any point is its slope at x = 0 multiplied by bˣ. Because the slope doubles whenever the height doubles, climbing to any new height scales the slope up by that same multiplier.
  - Check the starting point at height 1: Look at y = 2ˣ. At x = 0, the height is 2⁰ = 1, and the curve has a slope of about 0.693.
  - Double the height and scale the slope: Move to x = 1, where the height doubles from 1 to 2. Because the height grew by 2 times, the slope also grows by 2 times: 2 × 0.693 = 1.386.
  - Double the height once more: Move to x = 2, where the height becomes 4. That height is 4 times the start, so the slope is 4 times the starting slope: 4 × 0.693 = 2.772.
  - Multiply height by the starting slope: Notice we never add 4 to 0.693 to get 4.693; instead, we multiply the height 4 by the starting slope 0.693 to get the true slope.
Broadly (check): A curve y = 4ˣ has a slope of about 1.39 right at x = 0 where its height is 1. When x = 1, the curve reaches a height of 4. What is its slope at x = 1?
  (1) About 5.39, found by adding the height 4 to the starting slope 1.39. [wrong idea: The slope at a new point is found by adding the height to the starting slope instead of multiplying them.]
  (2) About 1.39, because the slope at x = 0 remains the slope across the curve. [wrong idea: The slope stays the same as the starting slope regardless of height.]
  (3) About 5.56, found by multiplying the height 4 by the starting slope 1.39. [right]
Learner picked: (3) About 5.56, found by multiplying the height 4 by the starting slope 1.39., gut: think-so (thinking: The example showed multiplying the height by the slope at 0, not adding, so 4 times 1.39.)
Broadly (verdict it): That's it. Because the height grew by a factor of 4, the starting slope of 1.39 also multiplies by 4.

## Step 7: The special base e (Fact: At x = 0, the curve eˣ has a slope of exactly 1.)
Broadly (hunch): Different bases produce different slopes at x = 0; what slope was the base e chosen to have there? Options: (1) 0 (2) 1 (3) e
Learner guessed: I don't know
Broadly (teaching): Different exponential bases produce different starting slopes at the vertical axis, and e was picked to give the simplest slope possible. At x = 0, the curve eˣ has a slope of exactly 1. The constant e is specifically defined as the base that makes the initial steepness at x = 0 equal 1.
  - Compare 2ˣ and 3ˣ: At x = 0, the curve 2ˣ has a slope of about 0.69, while the curve 3ˣ has a steeper slope of about 1.10.
  - Find the middle ground: Because 0.69 is less than 1 and 1.10 is greater than 1, there is a base between 2 and 3 whose slope at x = 0 lands on 1.
  - Name the base e: That exact base is the number e (about 2.718), defined so that at x = 0, the curve eˣ has a slope of exactly 1.
Broadly (check): Since the slope of bˣ at any point is its slope at x = 0 multiplied by its height bˣ, what is the slope of eˣ at a point where its height is 7?
  (1) The slope is 1, because the slope of eˣ never changes. [wrong idea: thinking the slope stays 1 everywhere]
  (2) The slope is 7, because you multiply the height 7 by the starting slope of 1. [right]
  (3) The slope is 8, because you add the starting slope of 1 to the height 7. [wrong idea: adding the starting slope instead of multiplying]
Learner picked: (1) The slope is 1, because the slope of eˣ never changes., gut: guessing (thinking: Wait, it said e was chosen to make the slope 1, so isn't the slope just 1?)
Broadly (verdict notquite): The slope of 1 only happens at x = 0. Everywhere else, the slope grows with the curve's height.
  [wrong idea: thinking the slope stays 1 everywhere]
Broadly (contrast): A line with a slope of 1 stays at a slope of 1 everywhere. What happens to the steepness of the curve eˣ as it climbs higher and higher?
  (1) It stays at a slope of 1.
  (2) It levels off and flattens out.
  (3) It gets steeper and steeper. [right]
Learner picked: (3) It gets steeper and steeper. (thinking: Since it's an exponential curve climbing higher, it shoots up and gets steeper and steeper.)
Broadly (fix): A slope of 1 only happens at x = 0, where the curve's height is 1. As the curve climbs higher, its slope grows to match each new height. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 8: The special base e (another go at the same Fact) (Fact: At x = 0, the curve eˣ has a slope of exactly 1.)
Broadly (re-teach)
Broadly (fresh check, same teaching): The curve eˣ has a slope of 1 at x = 0, and the slope everywhere is that starting slope times the height. What is the slope of eˣ at a point where its height is 5?
  (1) The slope is 1, because e was picked to keep the slope equal to 1. [wrong idea: Thinking the slope never changes and remains 1 everywhere on eˣ]
  (2) The slope is 5, found by multiplying the height 5 by the starting slope 1. [right]
  (3) The slope is 6, found by adding the height 5 to the starting slope 1. [wrong idea: Adding the height to the initial slope instead of multiplying]
Learner picked: (2) The slope is 5, found by multiplying the height 5 by the starting slope 1., gut: think-so (thinking: We multiply the height by the starting slope, so 5 times 1 gives 5.)
Broadly (verdict it): That's it. Multiplying the height by the starting slope of 1 means the slope matches the height exactly.

## Step 9: The special base e (Fact: The derivative of eˣ is eˣ because its multiplier at x = 0 is 1.)
Broadly (hunch): What is the rate of change of the curve eˣ at any point x? Options: (1) 1 (2) eˣ (3) x · eˣ⁻¹
Learner guessed: (2) eˣ
Broadly (teaching): The rate of change of eˣ at any point x is eˣ. The derivative of eˣ is eˣ because its multiplier at x = 0 is 1. Multiplying the curve's height by 1 leaves the height unchanged.
  - A specific point: When eˣ reaches a height of 10, its slope is the starting slope times that height: 1 times 10, which is 10.
  - Another height: When eˣ reaches a height of 250, its slope is 1 times 250, which is 250.
  - The general rule: At any point x, the height is eˣ. Multiplying that height by the starting slope of 1 leaves the slope as eˣ.
Broadly (check): A curve y = 3ˣ has a slope of about 1.10 at x = 0. Why is the derivative of 3ˣ not equal to 3ˣ?
  (1) Because 3ˣ crosses the vertical axis at a height greater than 1. [wrong idea: Confusing the multiplier with the height crossing at x = 0]
  (2) Because its multiplier at x = 0 is 1.10 instead of 1. [right]
  (3) Because the slope of 3ˣ stays 1.10 at every single point. [wrong idea: Thinking non-e curves have a constant slope]
Learner picked: (3) Because the slope of 3ˣ stays 1.10 at every single point., gut: guessing (thinking: Since it said the slope at zero is 1.10, maybe it just stays 1.10 instead of changing to match 3ˣ?)
Broadly (verdict notquite): The slope of 3ˣ scales with its height, getting steeper as it grows. The starting slope of 1.10 is only the multiplier.
  [miss read as: wrong-idea, surface]

## Step 10: The special base e (another go at the same Fact) (Fact: The derivative of eˣ is eˣ because its multiplier at x = 0 is 1.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noticed the starting slope at zero, but remember that exponential curves steepen as they climb rather than staying at one constant slope. The derivative of eˣ is eˣ because its multiplier at x = 0 is 1. The slope at any point is the slope at x = 0 multiplied by the current height, and multiplying by 1 leaves the height unchanged.
  - Check another base first: For the curve 2ˣ, the slope at x = 0 is about 0.693. When 2ˣ climbs to a height of 8, its slope is 0.693 × 8 = 5.544, which is not 8.
  - Calculate the slope for eˣ at a height of 8: For eˣ, the slope at x = 0 is exactly 1. When eˣ climbs to that same height of 8, its slope is 1 × 8 = 8.
  - Calculate the slope for eˣ at a height of 50: When eˣ climbs higher to a height of 50, its slope is 1 × 50 = 50.
  - See what happens at any height: At any point x, the height is eˣ, so its slope is 1 × eˣ = eˣ.
Broadly (check): For the curve y = 4ˣ, the slope at x = 0 is about 1.39. What is the slope of 4ˣ at a point where its height is 10?
  (1) The slope is 13.9, because the height 10 is multiplied by 1.39. [right]
  (2) The slope is 10, because the slope always equals the height. [wrong idea: The derivative of every exponential curve equals its height]
  (3) The slope is 1.39, because the curve keeps its starting slope. [wrong idea: The slope of an exponential curve stays constant at its slope at zero]
Learner picked: (1) The slope is 13.9, because the height 10 is multiplied by 1.39., gut: think-so (thinking: The example did the slope at 0 times the height, so 1.39 times 10 gives 13.9.)
Broadly (verdict it): The slope anywhere is the multiplier at zero times the height. 1.39 × 10 gives 13.9.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: For exponential curves, the slope at any point is just whatever the height is multiplied by the starting slope at zero. With e^x, the starting slope at zero was chosen to be exactly 1. So when you multiply the height by 1, the slope just stays the same as the height, which is e^x.
Broadly: You connected how the slope at any point multiplies height by the starting slope, and how eˣ having a starting slope of 1 keeps the slope matching the height. That completely carries why the derivative of eˣ is eˣ.
  [landed]

## Close
Broadly: You saw that every exponential curve scales its slope directly with its height, but only the base e starts with a multiplier of exactly 1 so its slope matches its height perfectly. Next, you can see how that unchanged rate of change makes eˣ the natural building block for calculus whenever anything grows in proportion to its current size.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 3,
      "note": "Broadly retaught Exponential Growth Rate using a worked example comparing dollar yields on savings accounts with identical interest rates.",
      "newAngle": true
    },
    {
      "step": 4,
      "note": "Broadly retaught how exponential slope scales with height using a concrete worked example of a cell population growing over an hour.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly retaught the slope at zero as a multiplier using a step-by-step numerical worked example with powers of 2.",
      "newAngle": true
    },
    {
      "step": 10,
      "note": "Broadly retaught why the derivative of eˣ is eˣ by introducing a contrasting worked example between the base 2 and the base e.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively supported the lost beginner by detouring to foundational intuition about growth rates and providing concrete numerical worked examples whenever checks were missed. This allowed the learner to build a solid geometric understanding and explain the goal clearly in their own words."
}

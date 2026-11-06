# Spot the mistake: after the hint and question fixes

- Date: 2026-11-06T18:47:42.204Z
- Model (reason): gemini-3.8-flash
- Practice prompt version: 1.6.0
- Commit: e2b32662348a3e794ae078a84cef659d6e437130
- Cases: 14 from `lib/learning/fixtures/mistake-judge-cases.ts`, 1 run(s); 8 worked answers
- Raw material: `runs/mistake-2026-11-07-hints/` (eval.json, transcripts/, items.json)

## Totals

- Agreement with the labels (verdict and misconception): **14 / 14 (100%)**. The working bar is 80%.
- On the verdict alone: 14 / 14 (100%)
- Worked answers flagged: **0 / 8**
- Cost: $0.0623

| Kind | Agree |
|---|---|
| names-and-fixes | 4 / 4 |
| endorses | 2 / 2 |
| names-no-fix | 1 / 1 |
| fix-no-name | 1 / 1 |
| right-step-wrong-reason | 2 / 2 |
| fixes-right-step | 2 / 2 |
| wrong-fix | 1 / 1 |
| accepts-flawed | 1 / 1 |

## Disagreements

None.

## Judge items

| Case | Run | Label | Judge | Misconception | Agrees |
|---|---|---|---|---|---|
| seasons-names-and-fixes | 1 | it | it |  | yes |
| seasons-endorses | 1 | notquite | notquite | summer comes from being closer to the sun | yes |
| seasons-names-no-fix | 1 | partly | partly |  | yes |
| softmax-names-and-fixes | 1 | it | it |  | yes |
| softmax-fix-no-name | 1 | partly | partly |  | yes |
| softmax-right-step-wrong-reason | 1 | partly | partly | softmax only works on positive scores | yes |
| softmax-fixes-right-step | 1 | notquite | notquite | shares do not need to add up to one | yes |
| interest-names-and-fixes | 1 | it | it |  | yes |
| interest-endorses-sure | 1 | notquite | notquite | interest is only ever earned on the original deposit | yes |
| interest-right-step-wrong-reason | 1 | partly | partly | interest rate changes after year one | yes |
| interest-fixes-right-step | 1 | notquite | notquite | arithmetic slip on simple percentage | yes |
| antibiotics-names-and-fixes | 1 | it | it |  | yes |
| antibiotics-wrong-fix | 1 | partly | partly | antibiotics can treat viruses if strong enough | yes |
| antibiotics-accepts-flawed | 1 | notquite | notquite | antibiotics cure any infection | yes |

## Worked answers

| Fact | Plant | Wrong idea | Setter's step | Reader's mistakes | Flag |
|---|---|---|---|---|---|
| seasons | given | summer comes from being closer to the sun | 2 | 2 | one mistake |
| seasons | model | Seasons are caused by Earth moving closer to or farther from the Sun. | 2 | 2 | one mistake |
| softmax | given | softmax gives everything to the biggest score | 3 | 3 | one mistake |
| softmax | model | a negative score produces a negative share | 3 | 3 | one mistake |
| interest | given | interest is only ever earned on the original deposit | 3 | 3 | one mistake |
| interest | model | Interest only applies to the starting amount instead of the growing total | 3 | 3 | one mistake |
| antibiotics | given | antibiotics cure any infection | 3 | 3 | one mistake |
| antibiotics | model | Antibiotics kill viruses | 2 | 2 | one mistake |

### seasons (given)

1. The goal is to explain why an island in the North Pacific warms up in July.
2. July brings warmer weather because our whole planet travels on an oval path that brings it closest to the heat of the Sun during that month.
3. Because the distance to the Sun is at its shortest, the island receives the most concentrated heat of the year.

Asked: What is wrong with this explanation, and how would you put it right?

Hints: Think about what happens in the opposite half of the world at the exact same moment. / Consider the angle at which the ground faces the light, rather than the space between them. / Look closely at step 2: something in it doesn't hold.

### seasons (model)

1. We want to explain why a city experiences warmer weather in July than in January.
2. Over the course of an entire orbit, the whole planet moves much closer to the heat of the Sun in July.
3. Because the planet is physically nearer to the heat source, the city warms up.

Asked: What is wrong with this explanation, and how would you put it right?

Hints: Look at what changes over the year: the planet's path, or the way its pole leans toward the light. / Think about whether both halves of the planet share the exact same season at the same time. / Look closely at step 2: something in it doesn't hold.

### softmax (given)

1. We need to divide a budget between three team proposals scored 2, 5, and 1.
2. We turn these three scores into positive weights using powers of e.
3. Because the score of 5 is the largest, that proposal receives the entire budget while the others receive zero.

Asked: What went wrong in this reasoning, and how would you fix it?

Hints: Look at how the non-winning options are treated in the final split. / Think about whether a lower score still earns any portion at all. / Look closely at step 3: something in it doesn't hold.

### softmax (model)

1. A game ranks three player moves with raw scores: 2, 0, and -3.
2. Each raw score is converted using powers of e, giving e^2, e^0, and e^-3.
3. Because the last raw score is below zero, its resulting share becomes negative.
4. The three shares are adjusted so they add up to 1.

Asked: What is wrong with the reasoning, and how would you fix it?

Hints: Look at how the negative score gets handled before turning into a share. / Consider what happens to any number when you take its power of e. / Look closely at step 3: something in it doesn't hold.

### interest (given)

1. Find the total balance after two years on a 200 dollar gift that earns 10 percent interest each year.
2. In the first year, 10 percent of 200 dollars adds 20 dollars, giving a new balance of 220 dollars.
3. In the second year, the account earns another 20 dollars, because 10 percent is calculated on the original 200 dollars.
4. Adding 20 dollars to 220 dollars gives a final balance of 240 dollars.

Asked: What is wrong with the reasoning, and how would you fix it?

Hints: Look at the balance at the start of year two. / Think about what earns extra money during that second year. / Look closely at step 3: something in it doesn't hold.

### interest (model)

1. Find the total fish in a breeding pond after two years, starting with 100 fish and adding 10 percent each year.
2. At the end of year one, 10 percent of 100 is 10 new fish, making 110 fish in total.
3. At the end of year two, another 10 fish are added because 10 percent of the original 100 fish is 10 fish.
4. The pond ends with 120 fish.

Asked: What is wrong with this reasoning, and how would you fix it?

Hints: Look at how much money sits in the tank when the second year starts. / Notice whether the extra fish born in the first year also hatch new fish in the second year. / Look closely at step 3: something in it doesn't hold.

### antibiotics (given)

1. A grower wants to stop an infection turning tomato leaves mottled and curled.
2. Tests show a plant virus is multiplying through the crop sap.
3. Spraying an antibiotic will clear the infection because antibiotics cure plant infections.
4. The crop will recover its green leaves once the treatment clears the germ.

Asked: What is wrong with this reasoning, and how would you fix it?

Hints: Look at the kind of germ causing the trouble here. / Think about what these medicines are made to act on. / Look closely at step 3: something in it doesn't hold.

### antibiotics (model)

1. A patient arrives with a runny nose and sore throat from the common cold virus.
2. Taking an antibiotic pill right away will destroy the virus particles and clear up the symptoms faster.
3. Rest and fluids are therefore only needed as backup support while the medicine kills the infection.

Asked: What is wrong with this reasoning, and how would you fix it?

Hints: Look closely at what caused the illness in the first place. / Think about what antibiotics can act on and what they cannot touch. / Look closely at step 2: something in it doesn't hold.

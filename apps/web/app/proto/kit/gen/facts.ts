// PROTOTYPE (#224). The 12 shared Facts, each with a goal, a hunch and a learner's hunch answer.
export const FACTS = [
  { n: 1, subject: "Maths", goal: "Understand what a derivative actually is", fact: "The derivative of f(x) is the limit of [f(x + h) − f(x)] / h as h shrinks toward zero.", hunch: "If you want the slope of a curve at one single point, how could you get it when a slope needs two points?", answer: "maybe you just pick two points really far apart so you can see the slope clearly?" },
  { n: 2, subject: "Maths", goal: "Get why Pythagoras' theorem is true, not just memorise it", fact: "In a right triangle, the square on the hypotenuse equals the sum of the squares on the other two sides.", hunch: "Draw a square on each side of a right triangle. How do you think the biggest square's area compares with the other two?", answer: "the big one is probably bigger than both put together" },
  { n: 3, subject: "Physics", goal: "Understand why we have seasons", fact: "Earth's tilt makes sunlight strike a hemisphere more directly during its summer, so the same beam heats a smaller area.", hunch: "Why do you think it's warmer in summer than in winter?", answer: "because the Earth is closer to the Sun in summer" },
  { n: 4, subject: "Physics", goal: "Understand how pendulum clocks keep time", fact: "A pendulum's period depends on its length, not its mass (for small swings).", hunch: "If you swap a pendulum's bob for one twice as heavy, what happens to how long each swing takes?", answer: "heavier swings faster, it falls harder" },
  { n: 5, subject: "CS", goal: "Understand how neural networks work from the ground up", fact: "A neuron's output is a weighted sum of its inputs plus a bias, passed through an activation.", hunch: "A neuron gets three numbers in. How do you think it turns them into one number out?", answer: "it adds them up I guess" },
  { n: 6, subject: "CS", goal: "Learn the classic algorithms for coding interviews", fact: "Binary search finds an item in a sorted list in about log₂(n) steps by halving the range each time.", hunch: "In a sorted list of 1,000 numbers, about how many looks do you think you'd need to find one, if you're clever?", answer: "maybe 100? you'd skip ahead in tens" },
  { n: 7, subject: "Economics", goal: "Understand the arguments about rent control", fact: "A price ceiling set below equilibrium creates a shortage.", hunch: "If the government caps rents below what the market would charge, what happens to the number of flats people can find?", answer: "more people can afford one so more people get housed" },
  { n: 8, subject: "Economics", goal: "Start investing sensibly in my twenties", fact: "Compound interest grows faster over time because each period's interest itself earns interest.", hunch: "At 8% a year, how do you think the growth in year 30 compares with the growth in year 1?", answer: "about the same, 8% is 8%" },
  { n: 9, subject: "Biology", goal: "Understand enzymes for my A-level biology", fact: "Enzyme activity rises with temperature up to an optimum, then falls sharply as the enzyme denatures.", hunch: "If you keep heating an enzyme reaction, what do you think happens to how fast it goes?", answer: "it keeps going faster, heat speeds everything up" },
  { n: 10, subject: "Biology", goal: "Understand how genetic diseases are inherited", fact: "When two carriers (Aa × Aa) have children, about one in four shows the recessive trait.", hunch: "Two parents both carry one copy of a recessive gene but don't show the trait. What share of their children do you think will show it?", answer: "none, if the parents don't have it the kids can't" },
  { n: 11, subject: "Language", goal: "Speak basic Spanish for a trip", fact: "Spanish adjectives agree with their noun in gender and number (el gato negro / las casas blancas).", hunch: "If 'negro' means black in 'el gato negro', how would you say 'the black houses' (las casas)?", answer: "las casas negro" },
  { n: 12, subject: "Language", goal: "Start learning Japanese", fact: "Japanese puts the verb at the end of the clause (subject–object–verb), where English puts it in the middle.", hunch: "'I eat sushi' in Japanese uses watashi (I), sushi, and tabemasu (eat). What order do you think they go in?", answer: "watashi tabemasu sushi, same as English" },
] as const;

export function userPrompt(f: (typeof FACTS)[number]) {
  return `Goal: ${f.goal}
Current stop: ${f.subject}
Fact to teach: ${f.fact}
Hunch asked: ${f.hunch}
Learner's hunch: ${f.answer}

Teach this Fact now, through an Interactive.`;
}

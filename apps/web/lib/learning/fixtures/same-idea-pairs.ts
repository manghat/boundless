/**
 * Labelled Same Idea pairs: two concepts as they arrive on a learner's map
 * (label plus neutral definition), and whether they are one idea at the same
 * grain. The hard cases are the ones a map holds side by side: part-whole,
 * narrower/broader, prerequisite and sibling ideas. Used to choose the
 * similarity floor below which a pair never goes to the model
 * (`lib/learning/same-idea.ts`). Cosine similarities from the embedding model
 * live in `same-idea-similarities.json`, written by
 * `scripts/same-idea-thresholds.ts`; re-run it when the pairs or the embedding
 * model change.
 */

export type PairKind =
  /** Same idea, different words. */
  | "paraphrase"
  /** Same idea under another name. */
  | "synonym"
  /** One is a part of the other. */
  | "part-whole"
  /** One is a narrower case of the other. */
  | "narrower"
  /** One is needed before the other. */
  | "prerequisite"
  /** Siblings under one parent. */
  | "sibling"
  /** Same topic, different idea. */
  | "related"
  | "unrelated";

export type Idea = [label: string, definition: string];
export type LabelledPair = { a: Idea; b: Idea; same: boolean; kind: PairKind };

const same = (kind: "paraphrase" | "synonym", a: Idea, b: Idea): LabelledPair => ({ a, b, same: true, kind });
const diff = (kind: Exclude<PairKind, "paraphrase" | "synonym">, a: Idea, b: Idea): LabelledPair => ({ a, b, same: false, kind });

export const SAME_IDEA_PAIRS: LabelledPair[] = [
  // Calculus
  same("paraphrase", ["Derivative", "The instantaneous rate of change of a function at a point."], ["Rate of change at a point", "How fast a function's output changes as its input changes, at one input."]),
  same("synonym", ["Chain rule", "The derivative of a composition is the outer derivative times the inner derivative."], ["Derivative of a composite function", "Differentiating f(g(x)) gives f'(g(x)) times g'(x)."]),
  same("paraphrase", ["Derivative of e^x", "The exponential function e^x is its own derivative."], ["e^x is its own derivative", "Differentiating e to the x gives e to the x back."]),
  same("synonym", ["Antiderivative", "A function whose derivative is the given function."], ["Indefinite integral", "The family of functions whose derivative is the integrand, plus a constant."]),
  same("paraphrase", ["Fundamental theorem of calculus", "Integration and differentiation are inverse operations."], ["Integrals undo derivatives", "The area function of f has derivative f, linking integrals and derivatives."]),
  same("paraphrase", ["Limit", "The value a function approaches as its input approaches some point."], ["Limit of a function", "What f(x) gets arbitrarily close to as x gets close to a."]),
  same("synonym", ["Slope of the tangent line", "The steepness of the line touching a curve at one point."], ["Derivative as tangent slope", "The derivative at a point is the slope of the tangent there."]),
  diff("narrower", ["Derivative", "The instantaneous rate of change of a function at a point."], ["Partial derivative", "The rate of change of a multivariable function along one variable, holding others fixed."]),
  diff("prerequisite", ["Limit", "The value a function approaches as its input approaches some point."], ["Derivative", "The instantaneous rate of change of a function at a point."]),
  diff("sibling", ["Derivative", "The instantaneous rate of change of a function at a point."], ["Integral", "The accumulated area under a curve over an interval."]),
  diff("sibling", ["Product rule", "The derivative of a product is f'g plus fg'."], ["Quotient rule", "The derivative of a quotient is (f'g minus fg') over g squared."]),
  diff("sibling", ["Chain rule", "The derivative of a composition is the outer derivative times the inner derivative."], ["Product rule", "The derivative of a product is f'g plus fg'."]),
  diff("part-whole", ["Riemann sum", "Approximating area under a curve by summing rectangles."], ["Definite integral", "The exact signed area under a curve between two bounds."]),
  diff("related", ["Derivative of e^x", "The exponential function e^x is its own derivative."], ["Derivative of ln x", "The derivative of the natural logarithm is 1 over x."]),
  diff("narrower", ["Taylor series", "Representing a function as an infinite sum of terms from its derivatives at a point."], ["Maclaurin series", "A Taylor series centred at zero."]),
  diff("related", ["Local maximum", "A point where a function is larger than at all nearby points."], ["Critical point", "A point where the derivative is zero or undefined."]),
  diff("prerequisite", ["Derivative", "The instantaneous rate of change of a function at a point."], ["Gradient descent", "Repeatedly stepping against the gradient to minimise a function."]),
  diff("sibling", ["Second derivative", "The derivative of the derivative; how the rate of change itself changes."], ["Concavity", "Whether a curve bends upward or downward."]),

  // Machine learning
  same("paraphrase", ["Gradient descent", "Repeatedly stepping against the gradient to minimise a function."], ["Minimising by following the negative gradient", "An optimisation method that moves parameters downhill on the loss surface."]),
  same("synonym", ["Backpropagation", "Computing gradients of the loss with respect to every weight by applying the chain rule backwards through the network."], ["Backward pass", "Propagating error gradients from the output layer back to the inputs to get each weight's gradient."]),
  same("synonym", ["Loss function", "A number measuring how wrong a model's predictions are."], ["Cost function", "The quantity training minimises, scoring the model's errors."]),
  same("paraphrase", ["Overfitting", "A model fits the training data so closely that it does badly on new data."], ["Memorising the training set", "When a model learns noise in its training examples and fails to generalise."]),
  same("synonym", ["Learning rate", "How big a step gradient descent takes each update."], ["Step size", "The multiplier on the gradient in each parameter update."]),
  same("synonym", ["Activation function", "The nonlinearity a neuron applies to its weighted sum."], ["Nonlinearity", "The function applied after each layer's linear step so the network isn't just linear."]),
  same("synonym", ["Sigmoid", "The S-shaped function 1 over 1 plus e to the minus x, squashing values into 0 to 1."], ["Logistic function", "An S-curve mapping any real number into the range zero to one."]),
  same("paraphrase", ["Forward pass", "Running inputs through the network layer by layer to get an output."], ["Computing the network's output", "Feeding an input through each layer's weights and activations in turn."]),
  same("synonym", ["Weights", "The learned numbers that scale each input to a neuron."], ["Parameters of a neural network", "The connection strengths a network adjusts during training."]),
  same("paraphrase", ["Softmax", "Turns a vector of scores into probabilities that sum to one."], ["Normalising scores into a probability distribution", "Exponentiating each score and dividing by the total."]),
  same("synonym", ["Cross-entropy loss", "A loss comparing predicted probabilities with the true class, punishing confident mistakes."], ["Log loss", "The negative log of the probability the model gave the correct answer."]),
  same("paraphrase", ["Regularisation", "Adding a penalty to discourage overly complex models."], ["Penalising model complexity", "Constraining weights during training so the model generalises better."]),
  diff("narrower", ["Gradient descent", "Repeatedly stepping against the gradient to minimise a function."], ["Stochastic gradient descent", "Gradient descent using the gradient from one random example or mini-batch at a time."]),
  diff("part-whole", ["Neuron", "A unit that sums weighted inputs and applies an activation."], ["Neural network", "Layers of connected neurons that map inputs to outputs."]),
  diff("part-whole", ["Hidden layer", "A layer of neurons between the input and the output."], ["Neural network", "Layers of connected neurons that map inputs to outputs."]),
  diff("prerequisite", ["Chain rule", "The derivative of a composition is the outer derivative times the inner derivative."], ["Backpropagation", "Computing gradients of the loss with respect to every weight by applying the chain rule backwards through the network."]),
  diff("sibling", ["Sigmoid", "The S-shaped function 1 over 1 plus e to the minus x, squashing values into 0 to 1."], ["ReLU", "The activation max of zero and x."]),
  diff("sibling", ["Overfitting", "A model fits the training data so closely that it does badly on new data."], ["Underfitting", "A model too simple to capture the pattern in the data."]),
  diff("narrower", ["Regularisation", "Adding a penalty to discourage overly complex models."], ["L2 regularisation", "Adding the sum of squared weights to the loss."]),
  diff("sibling", ["L1 regularisation", "Adding the sum of absolute weights to the loss, pushing some to zero."], ["L2 regularisation", "Adding the sum of squared weights to the loss."]),
  diff("related", ["Forward pass", "Running inputs through the network layer by layer to get an output."], ["Backpropagation", "Computing gradients of the loss with respect to every weight by applying the chain rule backwards through the network."]),
  diff("related", ["Learning rate", "How big a step gradient descent takes each update."], ["Momentum", "Adding a fraction of the previous update to the current one to smooth descent."]),
  diff("part-whole", ["Attention head", "One learned way of weighting other tokens when building a token's representation."], ["Multi-head attention", "Several attention heads run in parallel and combined."]),
  diff("sibling", ["Training set", "The examples a model learns its parameters from."], ["Validation set", "Held-out examples used to tune choices and detect overfitting."]),
  diff("related", ["Loss function", "A number measuring how wrong a model's predictions are."], ["Gradient", "The vector of partial derivatives pointing in the direction of steepest increase."]),
  diff("narrower", ["Activation function", "The nonlinearity a neuron applies to its weighted sum."], ["ReLU", "The activation max of zero and x."]),
  diff("sibling", ["Precision", "Of the items predicted positive, the fraction that are positive."], ["Recall", "Of the truly positive items, the fraction the model found."]),
  diff("related", ["Convolution", "Sliding a small filter across an input and summing products at each position."], ["Pooling", "Downsampling a feature map by taking the max or average of each patch."]),
  diff("related", ["Embedding", "A learned vector representing a token or item."], ["One-hot encoding", "A vector with a single one marking a category."]),

  // Linear algebra
  same("synonym", ["Matrix multiplication", "Combining two matrices by taking dot products of rows with columns."], ["Matrix product", "The matrix whose entries are row-by-column dot products of two matrices."]),
  same("paraphrase", ["Dot product", "Summing the products of matching entries of two vectors."], ["Inner product of vectors", "Multiply two vectors entry by entry and add up the results."]),
  same("paraphrase", ["Eigenvector", "A nonzero vector a matrix only stretches, never turns."], ["Direction a transformation only scales", "A vector whose direction is unchanged when the linear map is applied."]),
  same("synonym", ["Linear transformation", "A function on vectors that preserves addition and scaling."], ["Linear map", "A mapping between vector spaces that respects vector addition and scalar multiplication."]),
  same("paraphrase", ["Determinant", "How much a matrix scales area or volume."], ["Volume scaling factor of a matrix", "The factor by which a linear map stretches space, with sign for orientation."]),
  same("synonym", ["Matrix inverse", "The matrix that undoes a given matrix's transformation."], ["Inverse of a matrix", "A matrix A inverse with A times A inverse equal to the identity."]),
  diff("sibling", ["Eigenvector", "A nonzero vector a matrix only stretches, never turns."], ["Eigenvalue", "The factor by which a matrix stretches its eigenvector."]),
  diff("prerequisite", ["Dot product", "Summing the products of matching entries of two vectors."], ["Matrix multiplication", "Combining two matrices by taking dot products of rows with columns."]),
  diff("sibling", ["Dot product", "Summing the products of matching entries of two vectors."], ["Cross product", "A vector perpendicular to two 3D vectors with length equal to their parallelogram's area."]),
  diff("related", ["Determinant", "How much a matrix scales area or volume."], ["Matrix inverse", "The matrix that undoes a given matrix's transformation."]),
  diff("part-whole", ["Basis vector", "One of a set of vectors whose combinations reach every vector in the space."], ["Basis", "A set of independent vectors spanning a vector space."]),
  diff("narrower", ["Matrix", "A rectangular grid of numbers representing a linear map."], ["Identity matrix", "The square matrix with ones on the diagonal that leaves vectors unchanged."]),
  diff("related", ["Span", "All the vectors reachable by combining a set of vectors."], ["Linear independence", "No vector in the set is a combination of the others."]),
  diff("sibling", ["Rank", "The number of independent columns of a matrix."], ["Null space", "All vectors a matrix sends to zero."]),

  // Probability and statistics
  same("synonym", ["Expected value", "The probability-weighted average of a random variable's outcomes."], ["Mean of a random variable", "The long-run average value a random variable takes."]),
  same("synonym", ["Standard deviation", "The typical distance of values from the mean; square root of variance."], ["Spread around the mean", "How far values usually sit from the average, in the data's units."]),
  same("synonym", ["Bayes' theorem", "Updating the probability of a hypothesis given evidence: P(H|E) = P(E|H)P(H)/P(E)."], ["Bayes' rule", "Reversing a conditional probability using the prior and the likelihood."]),
  same("synonym", ["Normal distribution", "The symmetric bell-shaped distribution set by its mean and standard deviation."], ["Gaussian distribution", "A bell curve distribution, with density proportional to e to the minus x squared over two."]),
  same("paraphrase", ["Conditional probability", "The probability of an event given that another has happened."], ["Probability of A given B", "P(A and B) divided by P(B)."]),
  same("paraphrase", ["Central limit theorem", "Averages of many independent samples are approximately normally distributed."], ["Sample means tend to a bell curve", "However the data is distributed, the mean of large samples is nearly normal."]),
  same("synonym", ["p-value", "The probability of results at least this extreme if the null hypothesis were true."], ["Observed significance level", "How surprising the data would be under the null hypothesis."]),
  diff("sibling", ["Mean", "The sum of values divided by how many there are."], ["Median", "The middle value when data are sorted."]),
  diff("related", ["Variance", "The average squared distance from the mean."], ["Standard deviation", "The typical distance of values from the mean; square root of variance."]),
  diff("narrower", ["Probability distribution", "A description of how likely each outcome of a random variable is."], ["Binomial distribution", "The number of successes in n independent yes/no trials."]),
  diff("prerequisite", ["Conditional probability", "The probability of an event given that another has happened."], ["Bayes' theorem", "Updating the probability of a hypothesis given evidence: P(H|E) = P(E|H)P(H)/P(E)."]),
  diff("sibling", ["Prior", "What you believe about a hypothesis before seeing the evidence."], ["Posterior", "What you believe about a hypothesis after updating on the evidence."]),
  diff("related", ["Correlation", "How strongly two variables move together."], ["Causation", "One variable changing brings about a change in another."]),
  diff("sibling", ["Type I error", "Rejecting a null hypothesis that is true."], ["Type II error", "Failing to reject a null hypothesis that is false."]),
  diff("related", ["Confidence interval", "A range that would contain the true value in a stated share of repeated samples."], ["p-value", "The probability of results at least this extreme if the null hypothesis were true."]),
  diff("narrower", ["Regression", "Modelling how an outcome depends on input variables."], ["Logistic regression", "Modelling the probability of a yes/no outcome with a sigmoid of a linear combination."]),
  diff("related", ["Logistic regression", "Modelling the probability of a yes/no outcome with a sigmoid of a linear combination."], ["Linear regression", "Fitting a straight line that minimises squared errors."]),

  // Physics
  same("synonym", ["Newton's second law", "Net force equals mass times acceleration."], ["F = ma", "An object's acceleration is the net force on it divided by its mass."]),
  same("paraphrase", ["Conservation of energy", "Energy is never created or destroyed, only changed in form."], ["Energy stays constant in a closed system", "The total energy of an isolated system does not change over time."]),
  same("synonym", ["Velocity", "The rate of change of position, with direction."], ["Speed with direction", "How fast and which way an object moves."]),
  same("paraphrase", ["Inertia", "An object's resistance to changes in its motion."], ["Newton's first law", "An object keeps its velocity unless a net force acts on it."]),
  diff("sibling", ["Kinetic energy", "Energy an object has because it moves: one half m v squared."], ["Potential energy", "Stored energy from an object's position or configuration."]),
  diff("related", ["Velocity", "The rate of change of position, with direction."], ["Acceleration", "The rate of change of velocity."]),
  diff("sibling", ["Newton's second law", "Net force equals mass times acceleration."], ["Newton's third law", "Every force has an equal and opposite force on the other body."]),
  diff("narrower", ["Force", "A push or pull that changes an object's motion."], ["Friction", "A force resisting sliding between surfaces."]),
  diff("related", ["Momentum", "Mass times velocity; conserved when no external force acts."], ["Kinetic energy", "Energy an object has because it moves: one half m v squared."]),
  diff("prerequisite", ["Vectors", "Quantities with both size and direction."], ["Velocity", "The rate of change of position, with direction."]),

  // Programming
  same("synonym", ["Recursion", "A function solving a problem by calling itself on smaller inputs."], ["Recursive function", "A function defined in terms of itself, with a base case to stop."]),
  same("synonym", ["Hash table", "A structure mapping keys to values by hashing keys into array slots."], ["Hash map", "A key-value store that finds entries in constant average time using a hash function."]),
  same("paraphrase", ["Big-O notation", "Describing how an algorithm's cost grows with input size, ignoring constants."], ["Asymptotic time complexity", "The growth rate of running time as the input gets large."]),
  same("synonym", ["Binary search", "Finding an item in a sorted list by halving the search range each step."], ["Bisection search on a sorted array", "Repeatedly comparing with the middle element to discard half the remaining items."]),
  same("synonym", ["Closure", "A function together with the variables it captured from where it was defined."], ["Lexical closure", "A function that remembers the scope it was created in."]),
  same("paraphrase", ["Immutability", "Values that cannot be changed after they are created."], ["Immutable data", "Data that, once made, is never modified; changes make new copies."]),
  diff("sibling", ["Stack", "A last-in, first-out collection."], ["Queue", "A first-in, first-out collection."]),
  diff("sibling", ["Depth-first search", "Exploring a graph by going as deep as possible before backtracking."], ["Breadth-first search", "Exploring a graph level by level from the start node."]),
  diff("narrower", ["Sorting algorithm", "A procedure that puts items in order."], ["Merge sort", "Sorting by splitting in halves, sorting each, and merging."]),
  diff("sibling", ["Merge sort", "Sorting by splitting in halves, sorting each, and merging."], ["Quicksort", "Sorting by partitioning around a pivot and recursing on each side."]),
  diff("prerequisite", ["Recursion", "A function solving a problem by calling itself on smaller inputs."], ["Merge sort", "Sorting by splitting in halves, sorting each, and merging."]),
  diff("related", ["Hash table", "A structure mapping keys to values by hashing keys into array slots."], ["Hash function", "A function turning a key into a fixed-size number."]),
  diff("part-whole", ["Base case", "The input a recursive function answers directly without recursing."], ["Recursion", "A function solving a problem by calling itself on smaller inputs."]),
  diff("related", ["Pointer", "A variable holding the memory address of another value."], ["Reference", "An alias that refers to an existing variable."]),
  diff("sibling", ["Compiler", "Translates a whole program to machine code before it runs."], ["Interpreter", "Runs a program by executing its statements one at a time."]),

  // Chemistry and biology
  same("synonym", ["Photosynthesis", "Plants turning light, water and carbon dioxide into sugar and oxygen."], ["How plants make food from light", "Using sunlight to build glucose from CO2 and water, releasing oxygen."]),
  same("synonym", ["DNA replication", "Copying a DNA molecule before a cell divides."], ["Copying the genome", "Unzipping the double helix and building a matching strand on each half."]),
  same("synonym", ["Covalent bond", "Atoms sharing pairs of electrons."], ["Electron-pair bond", "A chemical bond formed when two atoms share electrons."]),
  same("synonym", ["Catalyst", "A substance that speeds up a reaction without being used up."], ["Reaction accelerator", "Something that lowers a reaction's activation energy and is left unchanged."]),
  diff("sibling", ["Mitosis", "Cell division giving two identical cells."], ["Meiosis", "Cell division giving four cells with half the chromosomes."]),
  diff("sibling", ["Covalent bond", "Atoms sharing pairs of electrons."], ["Ionic bond", "Attraction between oppositely charged ions after electrons transfer."]),
  diff("part-whole", ["Chloroplast", "The organelle where photosynthesis happens."], ["Photosynthesis", "Plants turning light, water and carbon dioxide into sugar and oxygen."]),
  diff("narrower", ["Catalyst", "A substance that speeds up a reaction without being used up."], ["Enzyme", "A protein that catalyses a specific biochemical reaction."]),
  diff("related", ["DNA", "The double-helix molecule carrying genetic instructions."], ["RNA", "A single-stranded molecule that carries and translates genetic information."]),
  diff("sibling", ["Transcription", "Making an RNA copy of a gene."], ["Translation", "Building a protein from an RNA message."]),

  // Economics
  same("synonym", ["Opportunity cost", "The value of the best alternative you give up when choosing."], ["Cost of the next-best option", "What you forgo by taking one choice over another."]),
  same("synonym", ["Inflation", "A general rise in prices over time."], ["Rising price level", "Money buys less as prices across the economy go up."]),
  diff("sibling", ["Supply", "How much producers will sell at each price."], ["Demand", "How much buyers will purchase at each price."]),
  diff("related", ["Inflation", "A general rise in prices over time."], ["Interest rate", "The price of borrowing money, as a percentage."]),
  diff("narrower", ["Elasticity", "How much one quantity responds to a change in another."], ["Price elasticity of demand", "The percentage change in quantity demanded for a percentage change in price."]),

  // Unrelated across topics
  diff("unrelated", ["Derivative", "The instantaneous rate of change of a function at a point."], ["Photosynthesis", "Plants turning light, water and carbon dioxide into sugar and oxygen."]),
  diff("unrelated", ["Hash table", "A structure mapping keys to values by hashing keys into array slots."], ["Normal distribution", "The symmetric bell-shaped distribution set by its mean and standard deviation."]),
  diff("unrelated", ["Inflation", "A general rise in prices over time."], ["Eigenvector", "A nonzero vector a matrix only stretches, never turns."]),
  diff("unrelated", ["Sigmoid", "The S-shaped function 1 over 1 plus e to the minus x, squashing values into 0 to 1."], ["Mitosis", "Cell division giving two identical cells."]),
  diff("unrelated", ["Newton's second law", "Net force equals mass times acceleration."], ["Binary search", "Finding an item in a sorted list by halving the search range each step."]),
  diff("unrelated", ["Opportunity cost", "The value of the best alternative you give up when choosing."], ["Covalent bond", "Atoms sharing pairs of electrons."]),
  diff("unrelated", ["Recursion", "A function solving a problem by calling itself on smaller inputs."], ["Kinetic energy", "Energy an object has because it moves: one half m v squared."]),
  diff("unrelated", ["Bayes' theorem", "Updating the probability of a hypothesis given evidence: P(H|E) = P(E|H)P(H)/P(E)."], ["Chloroplast", "The organelle where photosynthesis happens."]),
  diff("unrelated", ["Softmax", "Turns a vector of scores into probabilities that sum to one."], ["Supply", "How much producers will sell at each price."]),
  diff("unrelated", ["Determinant", "How much a matrix scales area or volume."], ["Transcription", "Making an RNA copy of a gene."]),
];

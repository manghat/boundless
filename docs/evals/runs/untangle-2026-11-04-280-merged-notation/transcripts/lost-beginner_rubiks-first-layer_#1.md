Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the faces of a standard cube? Options: (1) They move around the cube and swap places with other colors. (2) They stay in the exact same positions relative to each other. (3) They swap places only with the center on the opposite side.
  Learner chose: I don't know Thinking: I really don't know much about how Rubik's cubes work.
- Q: What makes an edge piece correctly solved in the white cross? Options: (1) Its white sticker matches the white center, regardless of the side color. (2) Its white sticker matches the white center and its other sticker matches the adjacent center. (3) Its white sticker matches the white center and its other sticker matches both neighboring corners.
  Learner chose: I don't know Thinking: I really have no idea how the cross works yet.
- Q: How do you know which slot a corner piece belongs in? Options: (1) Find the three centers whose colors match all three colors on the corner. (2) Find the two edges whose front colors match any two colors on the corner. (3) Find any slot on the top layer where the white sticker points upward.
  Learner chose: I don't know Thinking: I really don't know how to tell where the corner pieces go.

## Route
1. Cube Anatomy: A Rubik's cube has three types of pieces: single-color centers that do not change relative positions, two-color edges, and three-color corners. [page 1]
2. Cube Notation: The six faces of the cube are named by single capital letters: F for Front, R for Right, U for Up, L for Left, B for Back, and D for Down. [page 1, exact] | A single letter denotes a 90-degree clockwise turn, an added prime mark denotes a counterclockwise turn, and the number 2 denotes a 180-degree turn. [page 1, exact]
3. The First-Layer Cross: A cross edge is properly solved only when both of its colors match the two centers it sits between. [ungrounded]
4. First-Layer Corners: Each corner belongs between the three centers that match all three of its colors, and can be brought down from the opposite layer into place. [page 2]

## Sources
[1] mit.edu (https://web.mit.edu/sp.268/www/rubik.pdf)
[2] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[3] Rubik's® | Never Stop Solving (https://rubiks.com/)
- [1] **Reference:** *SP.268: The Mathematics of the Rubik's Cube* (Introduction to Group Theory and Permutation Puzzles, March 17, 2009)
- [1] `Front` = `F`, `Right` = `R`, `Down` = `D`, `Up` = `U`, `Left` = `L`, `Back` = `B`
- [1] A standard capital letter (e.g., `F`) denotes rotating the front face 90 degrees clockwise
- [1] A counterclockwise rotation is denoted by lowercase letters (`f`) or by adding a prime mark (`F'`)
- [1] A 180-degree turn is denoted by adding a superscript 2 (`F²`) or the move followed by a 2 (`F2`)
- [1] Uses one letter for the center cubies
- [1] Uses two letters for the edge cubies
- [1] Uses three letters for the corner cubies, designating the faces of the cube the cubie belongs to (e.g., the red square at `FUR`, yellow at `RUF`, blue at `URF`, green at `ULB`)
- [2][3] **Reference:** *Rubik's® 3×3 Solve Guide: Learn to solve the Rubik's Cube in 8 steps*
- [2] Rotate the top layer so the `CORNER` matches its `CENTER`, then determine whether a `Left` or `Right Trigger` is required to slide the `CORNER` into the bottom layer
- [2] If a white `CORNER` is facing any direction in the bottom layer, perform a `Right Trigger` with that piece on the bottom right of the front face to bring it to the top layer, reposition it, and repeat until all four white `CORNER`s are placed between their `CENTER` pieces in the bottom layer

## Step 1: Cube Anatomy (Fact: A Rubik's cube has three types of pieces: single-color centers that do not change relative positions, two-color edges, and three-color corners.)
Broadly (hunch): When you turn any side of a standard Rubik's cube, what happens to the six center pieces? Options: (1) They stay in the same position relative to each other (2) They swap places with edge pieces (3) They move to the outer corners
Learner guessed: (1) They stay in the same position relative to each other
Broadly (teaching): You thought that the center pieces stay in the same position relative to each other, and that is spot on. A Rubik's cube has three types of pieces: single-color centers that do not change relative positions, two-color edges, and three-color corners. The six centers are mounted directly to a rigid internal core, while edges and corners travel around them.
  - The core anchors the centers: Each center piece has one colored face and connects straight to the internal spindle, so turning any face rotates a center in place without moving it to any other face.
  - Edges connect pairs of centers: Between every two neighboring centers sits an edge piece, which carries exactly two colored stickers.
  - Corners tie three sides together: At each outer point of the cube sits a corner piece, which always displays three distinct colors.
Broadly (check): Suppose you locate a piece on the cube that has both red and green on it. What kind of piece is it, and where can it travel?
  (1) It is an edge piece, and it can only ever travel between edge slots on the cube. [right]
  (2) It is a corner piece that currently shows only two of its three sides. [wrong idea: Corners can have only two colors visible]
  (3) It is an edge piece, and it can move into any corner or edge slot on the cube. [wrong idea: Piece types can interchange roles or transform during turns]
Learner picked: (3) It is an edge piece, and it can move into any corner or edge slot on the cube., gut: guessing (thinking: It has two colors so it's definitely an edge, but when you twist the cube I feel like pieces can end up anywhere.)
Broadly (verdict notquite): A two-color piece cannot fit into a three-color corner slot. Its physical shape keeps it strictly in edge positions.
  [wrong idea: Piece types can interchange roles or transform during turns]
Broadly (contrast): Say you scramble the cube with fifty turns. Where can an edge piece end up?
  (1) In any corner or edge slot on the cube
  (2) In any edge slot on the cube [right]
  (3) In any slot including the centers
Learner picked: (2) In any edge slot on the cube (thinking: You just said it can't fit into a corner slot, so it has to only stay in edge spots.)
Broadly (fix): No matter how many times you turn the cube, an edge piece only fits between two centers. It can never swap into a three-color corner slot or become a center. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy (another go at the same Fact) (Fact: A Rubik's cube has three types of pieces: single-color centers that do not change relative positions, two-color edges, and three-color corners.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You see a piece sitting in the middle of a face, surrounded by other pieces. How many colors does it have?
  (1) It has exactly one color. [right]
  (2) It has exactly two colors. [wrong idea: Confusing center pieces with two-color edge pieces]
  (3) It has exactly three colors. [wrong idea: Assuming all outside pieces carry three colors like corners]
Learner picked: (1) It has exactly one color., gut: think-so (thinking: The middle piece is the center piece, and centers only have one color.)
Broadly (verdict it): That's it. A piece in the middle of a face is a center piece, and centers only have one color.

## Step 3: Cube Notation (Fact: The six faces of the cube are named by single capital letters: F for Front, R for Right, U for Up, L for Left, B for Back, and D for Down.)
Broadly (hunch): In standard cube guides, what does a single capital letter like F or R stand for? Options: (1) The face of the cube you are looking at (2) The color of a specific sticker (3) A complete turn around the whole cube
Learner guessed: (1) The face of the cube you are looking at
Broadly (teaching): A single capital letter does point to a face relative to your view, though each letter picks out a specific side rather than only the one facing straight toward you. The six faces of the cube are named by single capital letters: F for Front, R for Right, U for Up, L for Left, B for Back, and D for Down. Each face takes the first letter of its position relative to how you hold the cube.
  - Fixed perspective: Hold the cube steady in front of you. The side looking right at you is Front (F), while the top side is Up (U) and the bottom side is Down (D).
  - Surrounding sides: The side on your right hand is Right (R), the side on your left hand is Left (L), and the opposite side facing away from you is Back (B).
Broadly (check): You hold a cube so the red face points directly toward you and the yellow face points toward the ceiling. Which face does the yellow side represent in this grip?
  (1) The D face, because the top and bottom faces share the D label. [wrong idea: Confusing the vertical axis directions]
  (2) The U face, because the side pointing toward the ceiling is the top side relative to your grip. [right]
  (3) The F face, because standard move letters match a piece's color rather than its position in your hands. [wrong idea: Letters denote fixed colors rather than relative directions]
Learner picked: (3) The F face, because standard move letters match a piece's color rather than its position in your hands., gut: guessing (thinking: I get confused by whether the letters are for the colors or the sides you are holding.)
Broadly (verdict notquite): Letters describe the orientation of the cube relative to you, not fixed colors. The side directly facing you is F.
  [miss read as: wrong-idea, surface]

## Step 4: Cube Notation (another go at the same Fact) (Fact: The six faces of the cube are named by single capital letters: F for Front, R for Right, U for Up, L for Left, B for Back, and D for Down.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): It is completely natural to wonder if the letters stand for colors like Red or Blue. In cube notation, however, the letters never stand for colors; they describe where the face sits relative to your hands. The six faces of the cube are named by single capital letters: F for Front, R for Right, U for Up, L for Left, B for Back, and D for Down. The letters name the six spatial directions relative to your view, regardless of which colors happen to be on those sides.
  - Case 1: Blue facing your right hand: Hold the cube so the blue side points directly toward your right hand. In this position, the blue side is the Right (R) face because it points to the right.
  - Case 2: Turn the whole cube: Now twist the entire cube in your hands so the green side points toward your right hand instead. The blue side is no longer R; the green side is now the Right (R) face.
  - The key contrast: Colors move, but the six directional positions stay fixed relative to your body: Front (F), Right (R), Up (U), Left (L), Back (B), and Down (D).
Broadly (check): You hold the cube so the green center faces directly at you. Then you tilt the whole cube upward so the green center now points straight up at the ceiling. What letter names the green side now?
  (1) The U face, because the green side is now pointing in the upward direction. [right]
  (2) The F face, because green was initially identified as the front side of the cube. [wrong idea: Cube face letters stay permanently attached to a color once identified.]
Learner picked: (1) The U face, because the green side is now pointing in the upward direction., gut: think-so (thinking: Since it got tilted to face up at the ceiling, it becomes the Up face now.)
Broadly (verdict it): That's it. Cube letters always match the direction a side faces relative to you, so pointing up makes it U.

## Step 5: Cube Notation (Fact: A single letter denotes a 90-degree clockwise turn, an added prime mark denotes a counterclockwise turn, and the number 2 denotes a 180-degree turn.)
Broadly (hunch): If a letter like F means turning the front face clockwise, how is turning that same face the other way written? Options: (1) With an added prime mark (2) With a minus sign (3) With a small circle
Learner guessed: (2) With a minus sign
Broadly (teaching): Using a minus sign is an intuitive guess for reversing a turn. Cube notation marks that reverse turn with a small tick mark instead. A single letter denotes a 90-degree clockwise turn, an added prime mark denotes a counterclockwise turn, and the number 2 denotes a 180-degree turn. Standard notation keeps every turn command to one letter by using a prime mark for counterclockwise and a 2 for a half turn.
  - Read the mark after the letter: A bare letter like R turns that face 90 degrees clockwise as you look right at it. Adding a prime mark, written as R', turns that same face 90 degrees counterclockwise.
  - Double the turn with a 2: Adding the number 2, written as R2, turns that face 180 degrees. Turning 180 degrees clockwise reaches the exact same position as turning 180 degrees counterclockwise.
Broadly (check): A guide asks you to undo a move written as U. What move undoes it?
  (1) U2, because adding a 2 turns the face back the opposite way. [wrong idea: Thinking the number 2 reverses the direction of a turn]
  (2) U, because applying the same letter again returns the face to its start. [wrong idea: Thinking repeating the exact same move reverses it]
  (3) U', because a prime mark turns the face 90 degrees counterclockwise. [right]
Learner picked: (1) U2, because adding a 2 turns the face back the opposite way., gut: guessing (thinking: U2 has a 2 so maybe it turns it all the way around to undo it.)
Broadly (verdict notquite): A 2 means a 180-degree turn, not a reversal. That turns the face twice as far instead of undoing it.
  [miss read as: wrong-idea, surface]

## Step 6: Cube Notation (another go at the same Fact) (Fact: A single letter denotes a 90-degree clockwise turn, an added prime mark denotes a counterclockwise turn, and the number 2 denotes a 180-degree turn.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): You thought adding a 2 turns the face back the other way to undo it. A 2 means turning a face twice as far in the same circle, while a prime mark reverses the direction. A single letter denotes a 90-degree clockwise turn, an added prime mark denotes a counterclockwise turn, and the number 2 denotes a 180-degree turn. The base letter sets the face, an added prime mark flips the turn direction from clockwise to counterclockwise, and the number 2 sets the turn angle to 180 degrees.
  - Look at what U2 actually does: Starting from a solved face, a U turn moves a piece one quarter turn clockwise. Performing U2 turns that face two quarter turns, or 180 degrees, landing the piece directly across from where it began.
  - Compare U2 to U': Because U moved the piece one quarter turn clockwise, U2 pushes it even further to a half turn. To pull that piece straight back to its original slot, you must turn one quarter turn counterclockwise, written with a prime mark as U'.
Broadly (check): You make a single move written as L. Which move returns that left face back to its starting position?
  (1) L, because repeating the same letter cancels out the first turn. [wrong idea: Thinking repeating the same bare letter cancels the previous turn]
  (2) L2, because the 2 reverses the direction of the turn. [wrong idea: Thinking the number 2 reverses or undoes a move rather than doubling it]
  (3) L', because the prime mark turns the face 90 degrees counterclockwise. [right]
Learner picked: (3) L', because the prime mark turns the face 90 degrees counterclockwise., gut: think-so (thinking: The prime mark means counterclockwise, which pulls it back to where it was.)
Broadly (verdict it): L moved the face 90 degrees clockwise, so turning it 90 degrees counterclockwise with L' restores its original position.

## Step 7: The First-Layer Cross (Fact: A cross edge is properly solved only when both of its colors match the two centers it sits between.)
Broadly (hunch): When solving the four edges of the white cross, what must each white edge align with? Options: (1) Both the white center and its adjacent side center (2) Only the white center piece (3) The corners on either side of it
Learner guessed: I don't know
Broadly (teaching): To solve the four edges of the white cross, each edge needs to match more than just the white face. A cross edge is properly solved only when both of its colors match the two centers it sits between. Every edge piece has two colored stickers, so it joins two adjacent faces at the same time.
  - Look at one edge piece: Picture the white-and-red edge piece sitting next to the white center on top.
  - Check the side sticker: Its white sticker matches the top white center, but its red sticker faces the blue center on the side.
  - See why both colors matter: Even though it looks like part of a white cross on top, it does not belong beside the blue face; it must sit between the white and red centers so both stickers match.
Broadly (check): A cube has all four white edge stickers surrounding the white center on top. How can you tell if the white cross is actually solved?
  (1) Check that the side sticker of each white edge matches the center piece right beside it. [right]
  (2) Check that all four edge stickers on the top face are white, because forming a solid plus on top completes the cross. [wrong idea: matching one face color is enough]
  (3) Check that the side sticker of each white edge matches the corner pieces on either side of it. [wrong idea: edges must align with corners first]
Learner picked: (2) Check that all four edge stickers on the top face are white, because forming a solid plus on top completes the cross., gut: guessing (thinking: If you already have a white plus sign around the white center, that looks like the cross is done.)
Broadly (verdict notquite): Getting white on top is only half the piece. The side sticker of each edge must also match the center it touches.
  [wrong idea: matching one face color is enough]
Broadly (contrast): A white-and-orange edge piece sits with its white sticker beside the white center on top, but its orange sticker touches the green center on the front. What happens if you leave it there and finish the cube?
  (1) The edge is already correct, because its white sticker completes the white cross on top.
  (2) The green center piece will shift over during later turns to match the orange sticker.
  (3) The edge will stay in the wrong spot, so the orange and green faces cannot be solved. [right]
Learner picked: (3) The edge will stay in the wrong spot, so the orange and green faces cannot be solved. (thinking: Since the orange sticker is touching green instead of matching an orange center, and centers don't move, it's in the wrong place.)
Broadly (fix): Matching only the top white sticker leaves the edge piece in the wrong slot on the cube. An edge piece connects two faces at once, so both of its colors must match the centers it sits between. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 8: The First-Layer Cross (another go at the same Fact) (Fact: A cross edge is properly solved only when both of its colors match the two centers it sits between.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A white-and-blue edge piece needs to go into the white cross on top. Where does this edge belong?
  (1) Directly between the white center and the green center. [wrong idea: edges belong between opposite-colored centers rather than matching ones]
  (2) Beside any side center, as long as its white sticker touches the white center. [wrong idea: an edge belongs beside any center on the side as long as one sticker matches the top]
  (3) Directly between the white center and the blue center. [right]
Learner picked: (3) Directly between the white center and the blue center., gut: think-so (thinking: Since it has white and blue, it has to match both the white center and the blue center.)
Broadly (verdict it): That's it. Both stickers must line up with the matching centers for the edge to be solved.

## Step 9: First-Layer Corners (Fact: Each corner belongs between the three centers that match all three of its colors, and can be brought down from the opposite layer into place.)
Broadly (hunch): How do you identify the exact spot where a corner piece belongs on the cube? Options: (1) By finding the three centers whose colors match its three stickers (2) By checking which face currently has the most stickers of that color (3) By lining it up with any edge piece on the top face
Learner guessed: (1) By finding the three centers whose colors match its three stickers
Broadly (teaching): Looking for the three centers whose colors match its three stickers spots the right home for each corner. Each corner belongs between the three centers that match all three of its colors, and can be brought down from the opposite layer into place. Centers never change places, so every piece's home is fixed by matching colors to the centers bordering it.
  - Spot the three stickers: Pick up a corner piece with white, red, and green stickers.
  - Locate the meeting point: Find the white, red, and green center pieces on the cube: they touch at exactly one corner position.
  - Insert from the opposite layer: Position the piece in the layer directly across from its destination, then turn the faces to bring it down into place between those three matching centers.
Broadly (check): A corner piece has white, orange, and blue stickers, and the white center is on top. Where does this corner belong to complete the first layer?
  (1) In any top-layer corner spot, as long as its white sticker points up. [wrong idea: Matching only the top color to the top face]
  (2) In the top layer, between the white, orange, and blue centers. [right]
  (3) In the bottom layer, directly under the white center. [wrong idea: Believing corners belong opposite their colors]
Learner picked: (1) In any top-layer corner spot, as long as its white sticker points up., gut: guessing (thinking: Since we're doing the first layer on the white face, I feel like as long as the white part is facing up on any corner it should work.)
Broadly (verdict notquite): The other two stickers matter too. If its blue and orange stickers do not touch the blue and orange centers, the layer will not be solved.
  [wrong idea: Matching only the top color to the top face]
Broadly (contrast): A corner with white, red, and green stickers sits on top with white facing up, between the white, orange, and blue centers. What happens to the sides of that top layer?
  (1) The side colors clash with the centers next to them. [right]
  (2) The side colors turn into white as well.
  (3) The side colors match their centers automatically.
Learner picked: (1) The side colors clash with the centers next to them. (thinking: The red and green stickers are touching orange and blue centers, so the colors don't match up on the sides.)
Broadly (fix): Putting white on top isn't enough if the red and green stickers are touching orange and blue centers. A corner only fits where all three of its colors match every center around it. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 10: First-Layer Corners (another go at the same Fact) (Fact: Each corner belongs between the three centers that match all three of its colors, and can be brought down from the opposite layer into place.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A corner piece has white, red, and blue stickers. Where does this piece belong on the cube, and why?
Learner: It belongs between the white, red, and blue center pieces so all three colors match the sides they touch., gut: think-so (thinking: Since it has white, red, and blue, it has to go where those three exact centers meet so the colors match.)
Broadly (verdict it): You nailed the exact meeting point and why it matters. Looking at all three colors anchors the piece in its only true home.
  [held: The answer places the piece between the white, red, and blue centers.; The reasoning shows that all three colors must match their neighboring centers.]

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you use letters like F, U, and R to turn the faces clockwise, or add a prime mark to turn them counterclockwise, though R means turning the right side toward you. First you make a white cross where the edge pieces match both the white center and the side centers, not just the white top. Then you put the corners into place by matching all three of their colors to the three centers they sit between so the sides line up too.
Broadly: You clearly explained how both edges and corners must match their neighboring centers to solve the layer. We'll go back over which way a clockwise face turn moves, since an R turn actually rotates away from you.
  [missed, reopened: turn-modifiers]

## Step 11: Cube Notation (another go at the same Fact) (Fact: A single letter denotes a 90-degree clockwise turn, an added prime mark denotes a counterclockwise turn, and the number 2 denotes a 180-degree turn.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noted that letters turn faces clockwise and a prime mark turns them counterclockwise, while wondering if R means turning the right side toward you. A single letter denotes a 90-degree clockwise turn, an added prime mark denotes a counterclockwise turn, and the number 2 denotes a 180-degree turn. Each face turn is defined by looking straight at that face as a clock face, where clockwise moves the top edge away from you for the right side.
  - Look directly at the right face as a clock: Face the right side square-on: 12 o'clock sits on top and 3 o'clock sits at the back.
  - Track a 90-degree clockwise turn: The move R rotates that face clockwise by 90 degrees, moving a piece from 12 o'clock toward 3 o'clock, which rolls the top of that right face upward and away from you, not toward you.
  - Track the counterclockwise and half turns: The move R' rotates 90 degrees counterclockwise, rolling the top toward you from 12 to 9 o'clock, while R2 rotates 180 degrees from 12 straight to 6 o'clock.
Broadly (check): A guide asks you to perform F2. What physical turn does this move describe?
  (1) A 180-degree turn of the front face. [right]
  (2) Two full 360-degree turns of the front face. [wrong idea: Thinking the number 2 means two full rotations]
  (3) A 90-degree counterclockwise turn of the front face. [wrong idea: Confusing the number 2 with a counterclockwise turn]
Learner picked: (1) A 180-degree turn of the front face., gut: sure (thinking: The 2 means a 180-degree turn of that face.)
Broadly (verdict it): The number 2 indicates a half turn of 180 degrees on that face.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you follow move letters like F, R, and U to turn faces clockwise, where a letter like R turns clockwise like a clock facing that side, moving away from you instead of toward you. A prime mark turns it counterclockwise and a 2 turns it 180 degrees. First you make a cross by putting the edge pieces where their colors match both the top center and the side centers. Then you put the corners in the right spots where all three of their colors match the three centers around them.
Broadly: You tied every piece together, showing how the face turns and modifiers direct each move to lock both the cross edges and corners against their matching centers. You've got the full foundation to solve the first layer.
  [landed]

## Close
Broadly: You saw that solving a piece means matching every color it carries to its surrounding centers, not just placing the white side up. With your entire white layer locked securely into place, you can turn your attention to slotting the four middle-layer edge pieces right beside their matching centers.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly retaught cube face notation using contrasting cases of turning the whole cube so blue or green faced right.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly retaught turn modifiers by contrasting what U2 does versus how U' reverses a move.",
      "newAngle": true
    },
    {
      "step": 11,
      "note": "Broadly retaught clockwise face turns using a clock-face worked example to clarify that an R turn moves away from the solver.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly supported this beginner effectively, utilizing concrete contrasts and clock analogies whenever notation proved difficult. Catching and reteaching the lingering misconception during the final explanation allowed the learner to clearly understand and articulate the entire process."
}

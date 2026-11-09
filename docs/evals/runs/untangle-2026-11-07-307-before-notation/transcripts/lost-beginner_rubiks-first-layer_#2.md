Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What determines which color belongs on a face of the cube? Options: (1) The single color on the center piece of that face. (2) The color shared by the majority of edge pieces on that side. (3) The color shared by the four corner pieces on that side.
  Learner chose: I don't know Thinking: I'm not really sure how a Rubik's cube works yet.
- Q: When is an edge piece of the cross fully solved? Options: (1) When its base color aligns with the center of the base face. (2) When its side color matches the corner piece sitting next to it. (3) When its colors match both the base center and the side center.
  Learner chose: I don't know Thinking: I really don't know much about solving a Rubik's cube or what the cross is.
- Q: How do you find the correct target slot for an unsolved corner piece? Options: (1) Find the junction surrounded by the three centers matching all its colors. (2) Place it in whichever base corner currently has an incorrect sticker facing up. (3) Find any slot where two of its colors match the edges next to it.
  Learner chose: I don't know Thinking: I really don't know how to track where corner pieces go.

## Route
1. Cube Pieces and Centers: The center piece of each face never moves relative to other centers, so its color defines that entire face. [ungrounded] | Edge pieces each have two colors and sit between centers, while corner pieces each have three colors. [ungrounded]
2. Move Notation Basics: Each face is named by its position (U for Up, D for Down, L for Left, R for Right, F for Front, B for Back), and a single letter means turning that face 90 degrees clockwise. [page 4, exact] | An apostrophe after a letter denotes a 90-degree counter-clockwise turn, while a 2 denotes a 180-degree turn. [page 1, exact]
3. The White Cross: A white edge piece is correctly placed only when its white sticker meets the white center and its other sticker matches the adjacent side center. [page 1] | Gathering white edges on the yellow face lets you align each edge's side color with its center before turning that face twice with an F2 move into the white face. [page 2, exact]
4. First Layer Corners: To insert a corner piece, place the white cross on the bottom and position the corner directly above where it belongs using U turns. [page 1] | When a corner sits at the front-right position, the move sequence R U R' drops it cleanly into the bottom layer without breaking the cross. [page 1, exact]

## Sources
[1] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[2] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[3] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[4] Rubik's Cube: How to Read Algorithms (Full Notation Guide) (https://www.youtube.com/watch?v=24eHm4ri8WM)
[5] Notations | Solving the Rubik's Cube (https://masterthecube.wordpress.com/notations/)
[6] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
- [1] **Author / Attribution:** Shelley Chang (appropriated by Lucas Garron)
- [1] **Face Letter by itself (e.g., F):** Turn that face 90 degrees clockwise with respect to the center of the cube
- [1] **Letter with an apostrophe (F'):** Denotes a 90 degree counter-clockwise turn
- [1] **Letter followed by 2 (F2):** Denotes 2 turns, i.e., a 180 degree turn
- [1] **Part 1: First Layer Edges (Cross):** Build a cross on the first layer with the four white edges
- [1] Each white edge piece has another color sticker that must match the center piece adjacent to it
- [1] Once completed, keep the white cross on the bottom face for the rest of the solve
- [1] Locate a corner piece with a white sticker (found in top layer or bottom layer)
- [1] If on the top layer, rotate **U** until it is directly above where it needs to go, holding the cube so the corner is at the **UFR** (Up-Front-Right) position
- [1] `R U R'`
- [1] `F' U' F`
- [1] Doing `R U2 R'` or `F' U2 F` reduces the case to one of the above
- [1] If a white corner is on the bottom layer, replace it with a different corner piece from the top layer to bring it up to the top layer, then solve using the cases above
- [2] **Publisher:** Rubik's / Spin Master
- [2] Bring all white edge pieces to surround the yellow center on the **UP** face
- [2] Note: As you place the white edges, rotate the **UP** face on top of the cube to make space to slide another white edge around the yellow center
- [2] With the yellow face on top, match the white edge piece's adjoining tile to its center piece by rotating the **UP** face
- [2] Rotate the front face twice (an `F2` turn) to join the white edge with the bottom white center
- [2] Repeat for all four white edge pieces until the white cross is formed on the bottom layer
- [2] Move a white corner above the empty bottom corner target to avoid disrupting placed pieces
- [2] **The Right Trigger:** (commonly `R U R'`)
- [2] **The Left Trigger:** (commonly `L' U' L`)
- [3] **Governing Body:** World Cube Association (Official Competition Regulations)
- [4][5] `F` = Front face
- [4][5] `B` = Back face
- [4][6] `U` = Up / Top face
- [4][5] `D` = Down / Bottom face
- [4][5] `L` = Left face
- [4][5] `R` = Right face
- [1][4] A bare letter denotes a **90-degree clockwise** turn of that face (viewed directly facing that face)
- [1][4][5] A letter followed by a prime symbol `'` (or inverted symbol `i`) denotes a **90-degree counter-clockwise** turn
- [1][4] A letter followed by the number `2` denotes a **180-degree** turn (e.g., `R2`, `U2`, `F2`)

## Step 1: Cube Pieces and Centers (Fact: The center piece of each face never moves relative to other centers, so its color defines that entire face.)
Broadly (hunch): When you twist a Rubik's cube, which pieces stay locked in place relative to one another? Options: (1) The center pieces (2) The corner pieces (3) The edge pieces
Learner guessed: (1) The center pieces
Broadly (teaching): You thought the center pieces stay locked in place relative to one another, and that is exactly how the cube is built. The center piece of each face never moves relative to other centers, so its color defines that entire face. All six centers are anchored to a single rigid internal spindle that only lets them rotate on the spot.
  - Look inside the mechanism: Inside the cube sits a fixed three-dimensional core with six stems pointing in opposite directions.
  - Notice how centers behave: Turning any side rotates a center piece in place, but it cannot travel to another position or swap with another center.
  - Read the solved state: Because opposite and adjacent centers never change places, the center piece tells you which color must eventually fill every other square on that face.
Broadly (check): A scrambled cube has a green center facing you and a red center on top. How will those two faces look once the cube is fully solved?
  (1) The front face takes whatever color belongs to the majority of its corner pieces. [wrong idea: The outer pieces dictate what color the face should become]
  (2) The front face must become all green, and the top face must become all red. [right]
  (3) The front face could end up with any color depending on your first solving steps. [wrong idea: Any color can end up on any face depending on how you scramble and solve]
Learner picked: (3) The front face could end up with any color depending on your first solving steps., gut: guessing (thinking: I feel like it depends on how you choose to turn it or which color you start solving first.)
Broadly (verdict notquite): Center pieces cannot swap positions with one another. Their fixed core means the front face must end up green.
  [wrong idea: Any color can end up on any face depending on how you scramble and solve]
Broadly (contrast): A cube sits on a table with its blue center facing up. Can you turn the outer layers so that the top face ends up entirely orange without turning the cube in your hands?
  (1) Yes, if you solve the orange face before the others.
  (2) Yes, if you bring orange pieces to the top layer first.
  (3) No, the top face must always become completely blue. [right]
Learner picked: (3) No, the top face must always become completely blue. (thinking: Since the center can't move and it's blue, the whole top has to match it and stay blue.)
Broadly (fix): Center pieces are physically anchored to each other and cannot swap places. Because the blue center stays on top, that top face can only ever be solved as blue. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Pieces and Centers (another go at the same Fact) (Fact: The center piece of each face never moves relative to other centers, so its color defines that entire face.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A scrambled cube has a white center on top and an orange center facing you. You want to make the top face fully yellow. Can you do this just by turning the layers?
  (1) Yes, you can collect all the yellow pieces around the white center piece. [wrong idea: You can solve a face to a color that does not match its center piece]
  (2) No, because the white center piece cannot move, the top face must become white. [right]
  (3) Yes, turning the layers enough times can move a yellow center onto the top face. [wrong idea: Turning layers enough times can swap or move center pieces to different faces]
Learner picked: (2) No, because the white center piece cannot move, the top face must become white., gut: think-so (thinking: Since the center on top is white and centers can't move, that side has to end up white.)
Broadly (verdict it): That's it. Since center pieces never trade places, the top center determines that the entire top face must end up white.

## Step 3: Cube Pieces and Centers (Fact: Edge pieces each have two colors and sit between centers, while corner pieces each have three colors.)
Broadly (hunch): How many colored stickers are on a single corner piece? Options: (1) Two stickers (2) Three stickers (3) Four stickers
Learner guessed: (2) Three stickers
Broadly (teaching): You thought a corner piece has three stickers, and that is spot on. Edge pieces each have two colors and sit between centers, while corner pieces each have three colors. Each piece's role is fixed by where it sits on the cube's frame: between two faces, or meeting at three.
  - Edges connect two faces: An edge piece sits directly between two center pieces, so it always displays exactly two colored stickers.
  - Corners join three faces: A corner piece sits at the vertex where three faces meet, so it always displays three colored stickers.
Broadly (check): You spot a loose piece on the table with white and blue stickers. Where can this piece go on the cube?
  (1) It can go into an edge slot sitting between the white and blue centers. [right]
  (2) It can go into any corner slot that borders both white and blue faces. [wrong idea: Confusing edge pieces with corner pieces]
  (3) It can go into any edge or corner slot on the white face. [wrong idea: Believing any piece can move to any position regardless of color count]
Learner picked: (3) It can go into any edge or corner slot on the white face., gut: guessing (thinking: Since it has white on it, I guess it can go into any spot on the white side.)
Broadly (verdict notquite): Pieces cannot switch roles. A two-colored piece cannot fit into a three-colored corner position.
  [wrong idea: Believing any piece can move to any position regardless of color count]
Broadly (contrast): You want to put a corner piece into the space directly between two center pieces. What happens?
  (1) It fits into that space.
  (2) It does not fit into that space. [right]
  (3) It turns into an edge piece.
Learner picked: (2) It does not fit into that space. (thinking: Corners have three stickers and fit where three sides meet, so it won't fit between just two centers.)
Broadly (fix): A corner piece has three colors and only fits where three faces meet. The space between two centers holds an edge piece, which has two colors. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 4: Cube Pieces and Centers (another go at the same Fact) (Fact: Edge pieces each have two colors and sit between centers, while corner pieces each have three colors.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A piece has red, white, and blue stickers on it. What kind of slot must this piece fit into?
  (1) Either an edge slot or a corner slot [wrong idea: Thinking color count does not determine piece type and it could fit in either slot]
  (2) An edge slot between two centers [wrong idea: Thinking pieces with three colors can sit directly between two centers]
  (3) A corner slot where three faces meet [right]
Learner picked: (3) A corner slot where three faces meet, gut: think-so (thinking: It has three different colors, so it has to be a corner piece where three sides meet.)
Broadly (verdict it): That's it. Corner pieces have three colors and fit where three faces meet.

## Step 5: Move Notation Basics (Fact: Each face is named by its position (U for Up, D for Down, L for Left, R for Right, F for Front, B for Back), and a single letter means turning that face 90 degrees clockwise.)
Broadly (hunch): What turn does the single letter R instruct you to make? Options: (1) Turn the right face 90 degrees clockwise (2) Turn the right face 180 degrees (3) Turn the front face to the right side
Learner guessed: I don't know
Broadly (teaching): A single letter like R gives you both the face to turn and which way to turn it. Each face is named by its position (U for Up, D for Down, L for Left, R for Right, F for Front, B for Back), and a single letter means turning that face 90 degrees clockwise. Letters label the cube's six faces from where you hold it, and a plain letter defaults to one standard quarter turn in the clockwise direction.
  - Look at the Right face: Hold the cube in your hands and look directly at the side on your right. Turning that Right face 90 degrees clockwise—just like hands moving on a clock face—is written as R.
  - Name the six faces: Every side gets its name from your viewpoint: U for Up, D for Down, L for Left, R for Right, F for Front, and B for Back.
  - Read a single letter: Whenever you see one of these letters standing alone, turn that exact face 90 degrees clockwise as if you were looking straight at it.
Broadly (check): You hold a cube with the green face on top (Up) and the red face directly in front of you (Front). What physical move does the instruction F tell you to make?
  (1) Turn the front red face 180 degrees so it flips upside down. [wrong idea: A plain letter means a full half turn instead of a single quarter turn]
  (2) Turn the front red face clockwise from the perspective of looking at the top face. [wrong idea: Clockwise direction is always viewed from the front rather than looking directly at the face being turned]
  (3) Turn the front red face 90 degrees clockwise as you look at it. [right]
Learner picked: (2) Turn the front red face clockwise from the perspective of looking at the top face., gut: guessing (thinking: Since the green side is on top, I guess you turn it clockwise looking down from the top?)
Broadly (verdict notquite): F stands for the Front face, and clockwise rotation must always be judged while looking directly at that specific face.
  [miss read as: wrong-idea, surface]

## Step 6: Move Notation Basics (another go at the same Fact) (Fact: Each face is named by its position (U for Up, D for Down, L for Left, R for Right, F for Front, B for Back), and a single letter means turning that face 90 degrees clockwise.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You wondered if clockwise meant looking down from the top face. Clockwise always means looking straight at the face you are turning, as if it were a wall clock directly in front of your eyes. Each face is named by its position (U for Up, D for Down, L for Left, R for Right, F for Front, B for Back), and a single letter means turning that face 90 degrees clockwise. Every face has its own viewpoint, so clockwise is always decided by looking directly at that specific face.
  - Picture a clock on each face: Imagine every side of the cube has a standard wall clock painted flat on it, with 12 pointing toward that side's own ceiling.
  - Turn to face the target side: To turn the Right face, turn your eyes to look squarely at the Right side, so its clock faces you dead on.
  - Follow that face's clock hands: Turn that layer one quarter turn in the direction its own clock hands move.
Broadly (check): You hold the cube and need to make the move R. How do you find which way the layer turns?
  (1) Look straight at the front face and turn the right layer in the direction the front clock points. [wrong idea: Clockwise is judged from looking at the front face even when turning a side face.]
  (2) Look directly at the right face and turn it a quarter turn the way hands move on a clock facing you. [right]
  (3) Look down at the top face and rotate the right layer along the clock direction seen from above. [wrong idea: Clockwise is always determined from looking down at the top face.]
Learner picked: (2) Look directly at the right face and turn it a quarter turn the way hands move on a clock facing you., gut: think-so (thinking: The clock comparison helps—you have to look straight at the right side like a wall clock and turn it like clock hands.)
Broadly (verdict it): That's it. Looking straight at the right face gives you the correct clockwise direction.

## Step 7: Move Notation Basics (Fact: An apostrophe after a letter denotes a 90-degree counter-clockwise turn, while a 2 denotes a 180-degree turn.)
Broadly (hunch): What does an apostrophe after a move letter, like F', tell you to do? Options: (1) Turn that face counter-clockwise (2) Turn that face twice (3) Turn the opposite face instead
Learner guessed: I don't know
Broadly (teaching): Whether an apostrophe means turning backward or doing something else entirely is what we need to pin down. An apostrophe after a letter denotes a 90-degree counter-clockwise turn, while a 2 denotes a 180-degree turn. The apostrophe signals the reverse of the plain clockwise turn, while the number two signals turning that face twice as far.
  - Look directly at the front face: If you look straight at the front face, a normal F move turns it 90 degrees clockwise, following clock hands.
  - Add the apostrophe to reverse it: An F' move turns that same front face 90 degrees counter-clockwise, like running the clock backward.
  - Use a 2 to double the turn: An F2 move turns that front face 180 degrees, which is two quarter turns in a row.
  - The rule for any face: An apostrophe always reverses a letter's 90-degree clockwise turn to counter-clockwise, and a 2 always turns that face 180 degrees.
Broadly (check): You see the move sequence R followed by R'. Where do the pieces on that right face end up compared to where they started?
  (1) They end up rotated 180 degrees from their starting positions. [wrong idea: Thinking an apostrophe means another turn forward instead of reversing the previous turn]
  (2) They end up rotated 90 degrees counter-clockwise from their starting positions. [wrong idea: Confusing an apostrophe with a double turn]
  (3) They end up exactly back in their starting positions. [right]
Learner picked: (1) They end up rotated 180 degrees from their starting positions., gut: guessing (thinking: You do R and then R' so that's two moves on the right side, maybe it adds up to turning it around 180 degrees?)
Broadly (verdict notquite): An apostrophe denotes a counter-clockwise turn rather than another clockwise turn. That reverses the first move.
  [miss read as: wrong-idea, surface]

## Step 8: Move Notation Basics (another go at the same Fact) (Fact: An apostrophe after a letter denotes a 90-degree counter-clockwise turn, while a 2 denotes a 180-degree turn.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): Doing two moves on the same face can add their degrees together, but only when they turn the same way. When one move turns counter-clockwise, it unwinds the first turn instead of adding to it. An apostrophe after a letter denotes a 90-degree counter-clockwise turn, while a 2 denotes a 180-degree turn. The apostrophe reverses a 90-degree clockwise turn into a 90-degree counter-clockwise turn, whereas a 2 doubles the turn to 180 degrees.
  - Count degrees on a single turn: Turning a face like R moves it 90 degrees clockwise, bringing 12 on a clock face to 3.
  - Apostrophe means turn back: The mark in R' means 90 degrees counter-clockwise: from 3, turning 90 degrees counter-clockwise takes you back 90 degrees to 0.
  - Number 2 means double the turn: The number 2 in R2 means 180 degrees: two 90-degree turns that add up to 180 degrees.
Broadly (check): Starting from a solved cube, you turn the top face with U and then turn it with U2. Where does the top face end up relative to its start?
  (1) It turns 270 degrees clockwise, because 90 degrees and 180 degrees add together. [right]
  (2) It ends up back at its starting position, because three quarter turns complete a full loop. [wrong idea: Assuming every multi-turn sequence resets the face to start]
  (3) It turns 90 degrees counter-clockwise, because the 2 undoes the first turn. [wrong idea: Treating U2 as an undo move like an apostrophe]
Learner picked: (1) It turns 270 degrees clockwise, because 90 degrees and 180 degrees add together., gut: think-so (thinking: U is 90 degrees and U2 is 180 degrees, so adding them together makes 270 degrees.)
Broadly (verdict it): That's it. Turning 90 degrees clockwise and then another 180 degrees clockwise brings the total turn to 270 degrees.

## Step 9: The White Cross (Fact: A white edge piece is correctly placed only when its white sticker meets the white center and its other sticker matches the adjacent side center.)
Broadly (hunch): What makes a white edge piece truly solved in the cross? Options: (1) Its side color matches the adjacent center (2) It only touches the white center sticker (3) It sits anywhere in the white face layer
Learner guessed: I don't know
Broadly (teaching): You might wonder whether putting white next to white is enough to finish a cross piece. A white edge piece is correctly placed only when its white sticker meets the white center and its other sticker matches the adjacent side center. Every edge piece belongs between two specific centers, so both of its colored stickers must align with the centers they touch.
  - Look at the white-and-red edge: Picture the edge piece that carries both white and red. If its white sticker touches the white center, but its red sticker sits against the blue center, the piece is in the wrong place.
  - Check both sides together: To truly belong, that edge piece must touch both the white center and the red center at the same time.
  - Apply the rule across the cross: A white edge piece is correctly placed only when its white sticker meets the white center and its other sticker matches the adjacent side center.
Broadly (check): A cube has all four white edges touching the white center, forming a white plus sign, but the green-and-white edge sits next to the orange center. What does this mean for the cross?
  (1) The cross is complete, but only if the nearby white corner pieces match the orange center. [wrong idea: Corners define the cross edges]
  (2) The cross is complete, because all four white stickers form a plus sign with the white center. [wrong idea: Matching only one color is enough]
  (3) The cross is not complete, because the green sticker must line up with the green center. [right]
Learner picked: (2) The cross is complete, because all four white stickers form a plus sign with the white center., gut: guessing (thinking: If all four white edges touch the white center and form a plus sign, the cross looks totally done.)
Broadly (verdict notquite): Only the white side is matched so far. An edge piece must match both of the centers it touches to be solved.
  [wrong idea: Matching only one color is enough]
Broadly (contrast): You look at the blue face of the cube. The edge piece next to the white center has a red sticker touching the blue center. Is that edge piece in the correct spot?
  (1) Yes, because edge pieces can match any neighboring side center.
  (2) Yes, because the edge piece already touches the white center.
  (3) No, because the edge's side sticker must match the blue center. [right]
Learner picked: (3) No, because the edge's side sticker must match the blue center. (thinking: Since the red sticker is touching the blue center instead of matching it, it has to match both sides to be in the right place.)
Broadly (fix): Every edge piece belongs between two exact centers. Matching just the white face leaves the piece in the wrong spot unless its side color matches that side's center too. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 10: The White Cross (another go at the same Fact) (Fact: A white edge piece is correctly placed only when its white sticker meets the white center and its other sticker matches the adjacent side center.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You see a white-and-blue edge piece with its blue sticker touching the blue center. What else must be true for this edge piece to be solved?
  (1) Its white sticker can touch any side center next to the blue face. [wrong idea: Touching any center on the other side is enough once one color matches]
  (2) Nothing else, because matching its blue sticker to the blue center solves it. [wrong idea: One matching sticker is enough to consider an edge piece solved]
  (3) Its white sticker must touch the white center. [right]
Learner picked: (3) Its white sticker must touch the white center., gut: think-so (thinking: Both colors have to line up with their matching centers, so the white side has to touch the white center.)
Broadly (verdict it): That's it. An edge piece is only solved when both of its stickers match their own centers.

## Step 11: The White Cross (Fact: Gathering white edges on the yellow face lets you align each edge's side color with its center before turning that face twice with an F2 move into the white face.)
Broadly (hunch): How do you transfer an edge lined up on the opposite face directly into the cross? Options: (1) Turn that face 180 degrees (2) Turn that face 90 degrees clockwise (3) Turn the top face counter-clockwise
Learner guessed: I don't know
Broadly (teaching): Transferring an edge from the opposite face to the cross takes just a half turn once its side matches. Gathering white edges on the yellow face lets you align each edge's side color with its center before turning that face twice with an F2 move into the white face. A 180-degree turn sweeps the edge directly from the top face to the bottom face without twisting the piece.
  - Collect on yellow: Say a white-and-red edge rests on the top yellow face, with its red sticker pointing out over a side.
  - Match the side center: Turn the top layer until the red sticker sits directly above the red center piece.
  - Flip into white: Face that red side directly and turn it twice with F2 to drop the edge into the bottom white face, locking both colors in place.
Broadly (check): A white-and-blue edge sits on the yellow face with its blue sticker touching the orange center. What happens if you perform F2 on that front face right away?
  (1) The edge lands on the white face, but its blue sticker fails to match its side center. [right]
  (2) The edge lands on the white face with its white sticker facing out instead of down. [wrong idea: F2 flips an edge upside down so its white sticker ends up on the wrong side.]
  (3) The edge stays on the yellow face because all four white edges must move together. [wrong idea: An edge cannot move from yellow to white unless all four edges are already gathered.]
Learner picked: (2) The edge lands on the white face with its white sticker facing out instead of down., gut: guessing (thinking: If you just flip it right down without matching it first, maybe the white sticker ends up facing the wrong way.)
Broadly (verdict notquite): A half turn of the front face preserves the orientation of the stickers. The white sticker reaches the bottom, but the blue sticker sits on the orange face.
  [miss read as: wrong-idea, surface]

## Step 12: The White Cross (another go at the same Fact) (Fact: Gathering white edges on the yellow face lets you align each edge's side color with its center before turning that face twice with an F2 move into the white face.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Turning a face around swings the whole piece in a half circle rather than flipping which sticker faces out. The white sticker stays pointing the way it should, but the piece lands under the wrong side center. Gathering white edges on the yellow face lets you align each edge's side color with its center before turning that face twice with an F2 move into the white face. Rotating the matching side face 180 degrees carries the edge piece in a smooth arc straight from yellow to white while keeping its side sticker matched.
  - Picture the swing: Picture the front face of the cube as a wheel. An edge sitting at the top edge of this wheel swings down to the bottom edge when you give the wheel a half turn with F2.
  - Watch the stickers travel: Because the wheel turns flat against itself, the outward-facing sticker never twists or points sideways; it rides the outer rim from top to bottom.
  - Why matching first matters: If you line up the edge's side color with that wheel's center first, the swing lands the white sticker on white and locks the side color into its own matching side.
Broadly (check): A white-and-green edge sits on the yellow face with its green sticker touching the red center. What goes wrong if you turn that red face twice with an F2 move right away?
  (1) The edge lands on the white face with its green sticker facing white. [wrong idea: Turning 180 degrees flips the sticker orientation relative to the face]
  (2) The edge stays on the yellow face because the move only rotates the four corners. [wrong idea: F2 breaks the corner pieces instead of moving edges]
  (3) The edge lands on the white face under the red center instead of the green center. [right]
Learner picked: (3) The edge lands on the white face under the red center instead of the green center., gut: think-so (thinking: The wheel idea makes sense, it just swings down to the bottom, so it lands on white but under red instead of green.)
Broadly (verdict it): That's it. The edge swings cleanly to the white face, but because it was never lined up with green first, its green sticker sits against red.

## Step 13: First Layer Corners (Fact: To insert a corner piece, place the white cross on the bottom and position the corner directly above where it belongs using U turns.)
Broadly (hunch): Where should an unsolved corner piece be moved before running an insertion move? Options: (1) Directly above its target slot (2) On the exact opposite bottom corner (3) Anywhere on the middle layer
Learner guessed: I don't know
Broadly (teaching): Getting a corner piece into position first sets it up so a simple move can drop it right in. To insert a corner piece, place the white cross on the bottom and position the corner directly above where it belongs using U turns. Turning the top layer moves corner pieces around without altering the completed cross resting on the bottom.
  - Hold the cube steady: Turn your cube so the completed white cross rests on the bottom face, pointing down.
  - Spot the target slot: Look at a corner piece with white, red, and blue stickers: its home slot sits on the bottom between the white, red, and blue centers.
  - Position the piece: Rotate the top layer with U turns until that white-red-blue piece sits directly above the slot between the red and blue centers.
Broadly (check): You hold the cube with the white cross on the bottom. You want to place the white-green-orange corner piece. Where should you position it before inserting it?
  (1) In the top layer, directly above the slot between the green and orange centers. [right]
  (2) In the bottom layer, between the green and orange centers, by turning the bottom face. [wrong idea: Thinking the corner should go directly into its bottom slot by rotating the bottom layer]
  (3) In the top layer, directly above the slot between the green and red centers. [wrong idea: Matching only one color to any adjacent top center regardless of the other side color]
Learner picked: (2) In the bottom layer, between the green and orange centers, by turning the bottom face., gut: guessing (thinking: Since we want to place it in the bottom layer between green and orange, maybe we just turn the bottom face to put it there.)
Broadly (verdict notquite): Turning the bottom face would break up the solved white cross. Keep the cross safe on the bottom and move pieces using the top layer.
  [miss read as: wrong-idea, surface]

## Step 14: First Layer Corners (another go at the same Fact) (Fact: To insert a corner piece, place the white cross on the bottom and position the corner directly above where it belongs using U turns.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): Turning the bottom face does bring a slot right to a piece, but it spins the solved white cross out of alignment. Keeping the white cross on the bottom and moving only the top layer brings the corner into place without disturbing your cross. To insert a corner piece, place the white cross on the bottom and position the corner directly above where it belongs using U turns. Turning the top layer with U turns leaves the bottom cross completely undisturbed while moving the corner right over its home slot.
  - Case 1: Turning the bottom layer: If you turn the bottom face to position a corner piece, the white edges you already solved twist away from their matching side centers, breaking the cross.
  - Case 2: Turning the top layer: If you keep the white cross resting safely on the bottom and turn only the top face with U turns, the white cross stays intact while the corner glides right over its target slot.
  - The key contrast: The solved bottom layer must stay still, so you always move the unsolved corner in the top layer directly above its home slot.
Broadly (check): You hold the cube with the solved white cross on the bottom. Why do you use U turns instead of D turns to line up an unsolved white corner?
  (1) U turns change the corner stickers' colors to match the centers. [wrong idea: U turns change the corner stickers' colors to match the centers.]
  (2) D turns rotate the bottom face and break the solved cross pieces out of place. [right]
  (3) Corner pieces can only physically turn when they sit on the top face. [wrong idea: Corner pieces can only physically turn when they sit on the top face.]
Learner picked: (2) D turns rotate the bottom face and break the solved cross pieces out of place., gut: think-so (thinking: Turning the bottom face would mess up the white cross that was already made down there, so you have to turn the top face instead.)
Broadly (verdict it): That's it. Turning the bottom breaks the cross you just finished, while U turns leave the cross alone.

## Step 15: First Layer Corners (Fact: When a corner sits at the front-right position, the move sequence R U R' drops it cleanly into the bottom layer without breaking the cross.)
Broadly (hunch): What sequence of moves inserts a top-front-right corner down into place? Options: (1) Right clockwise, Up clockwise, Right counter-clockwise (2) Right clockwise, Up counter-clockwise, Right clockwise (3) Front clockwise, Up clockwise, Front counter-clockwise
Learner guessed: I don't know
Broadly (teaching): Finding the sequence that drops a corner down into its slot without disturbing the cross comes down to a three-move trigger. When a corner sits at the front-right position, the move sequence R U R' drops it cleanly into the bottom layer without breaking the cross. R lifts the target slot up to meet the corner, U connects the corner into that slot, and R' returns the slot to the bottom layer with the cross intact.
  - Open the slot: Hold the cube with the white cross on the bottom. Turning the right face with an R move lifts the target bottom-right slot up into the top layer, temporarily bringing a cross edge with it.
  - Pair the pieces: A U turn moves the top layer clockwise, locking your front-right white corner into that lifted slot.
  - Restore the bottom: Turning the right face back down with an R' move lowers the newly completed corner into the bottom layer and puts the cross edge right back where it started.
Broadly (check): You hold the cube with the white cross on the bottom and run the R move to start inserting a corner. What happens if you stop after R and forget to do the remaining moves?
  (1) All four pieces of the white cross scatter across the other faces of the cube. [wrong idea: Thinking an unreversed turn permanently scrambles the entire bottom face.]
  (2) The corner sits locked into the bottom layer, but with its colors flipped. [wrong idea: Thinking an R move alone places the corner into the bottom layer.]
  (3) A white cross edge stays pulled up into the top layer instead of returning to the bottom. [right]
Learner picked: (2) The corner sits locked into the bottom layer, but with its colors flipped., gut: guessing (thinking: I remember the move is meant to drop the corner in, so maybe stopping early just leaves the corner stuck down there the wrong way.)
Broadly (verdict notquite): R lifts the bottom slot upward instead of sending anything down. The corner never enters the bottom layer until the final R' move lowers it.
  [wrong idea: Thinking an R move alone places the corner into the bottom layer.]
Broadly (contrast): A corner piece sits in the top layer. You make an R turn to start inserting it. Where is that corner piece right after that single turn?
  (1) In the middle layer
  (2) In the bottom layer
  (3) In the top layer [right]
Learner picked: (1) In the middle layer (thinking: If R means turning the right side towards me, wouldn't that pull the top corner down into the middle?)
Broadly (fix): An R turn turns the right face up, so it lifts the bottom slot to the top rather than pushing the corner down. The corner only drops into the bottom layer when you finish the sequence with R'. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 16: First Layer Corners (another go at the same Fact) (Fact: When a corner sits at the front-right position, the move sequence R U R' drops it cleanly into the bottom layer without breaking the cross.)
Broadly (re-teach, angle: picture) [another contrast: the wrong idea is deep]
Broadly (teaching): If you picture an R turn bringing the top corner toward you, it feels like it should plunge straight down into the bottom. Looking at the right face like a clock face shows that turning it clockwise actually lifts that piece up and away. When a corner sits at the front-right position, the move sequence R U R' drops it cleanly into the bottom layer without breaking the cross. The R turn lifts the target bottom slot to the top layer, U pairs the corner into that slot, and R' brings the slot and corner back down together.
  - Look at the clock face: Look straight at the right side of the cube. A clockwise turn means the front edge sweeps upward, so the front-top corner moves up and back toward the top-rear position.
  - Lift the slot up: Because that R turn rotates upward at the front, it drags the white cross piece and the empty target slot from the bottom face straight up into the top layer.
  - Join and pull down: A U turn rotates the top layer to tuck the corner into that lifted slot, and the reverse turn R' brings both of them down into the bottom layer at the same time.
Broadly (check): You place an unsolved white corner in the top layer at the front-right. What happens to the bottom-right slot when you make the first move, R?
  (1) The slot stays in the bottom layer and receives the corner directly. [wrong idea: Thinking an R move alone places the corner into the bottom layer.]
  (2) The slot shifts sideways across the bottom to the front-left corner. [wrong idea: Thinking an R turn moves pieces along the front face instead of the right side slice.]
  (3) The slot swings up into the top layer to meet the corner. [right]
Learner picked: (3) The slot swings up into the top layer to meet the corner., gut: think-so (thinking: Looking at the right side like a clock, turning it clockwise sweeps the front up, so the slot at the bottom actually gets pulled up to the top layer.)
Broadly (verdict it): That's it. Turning the right face clockwise lifts the bottom slot up to the top, where the U move can pair the corner into it.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you start by making a white cross where both stickers on each edge match the white center and the side centers, usually by lining them up on yellow and doing an F2 turn. Then you keep the white cross on the bottom and use U turns to line up corner pieces directly over where they need to go, and you do R U R' to lift the bottom slot up, connect the corner, and bring it back down.
Broadly: You tied the whole layer together, from matching both edge colors into the cross with double turns to positioning each corner above its slot and inserting it with R U R'. That complete chain shows you understand how standard notation puts every piece where it belongs.
  [landed]

## Close
Broadly: You saw that solving a piece means bringing its target slot up to greet it before tucking both back down together. With your entire white layer locked solid on the bottom, the middle layer begins by aligning edges in the top layer using the exact same tuck-and-return logic.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [
    {
      "step": 15,
      "note": "Broadly stated that an R move pulls a white cross edge into the top layer, whereas an R turn moves the bottom cross edge (DR) into the middle layer (FR)."
    }
  ],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 6,
      "note": "Broadly re-taught move notation using the visual image of looking directly at a wall clock on each face.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly re-taught notation modifiers using a worked example that added and subtracted degrees of rotation.",
      "newAngle": true
    },
    {
      "step": 12,
      "note": "Broadly re-taught edge transfer with a mental picture of the front face turning like a wheel rim.",
      "newAngle": true
    },
    {
      "step": 14,
      "note": "Broadly re-taught corner positioning using contrasting cases of turning the bottom layer versus the top layer.",
      "newAngle": true
    },
    {
      "step": 16,
      "note": "Broadly re-taught corner insertion using a clock face picture on the right side showing how the turn sweeps upward.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The tutor supported the beginner well by providing concrete visual comparisons and contrasting cases whenever initial checks failed. Despite a minor mechanical inaccuracy describing which layer a cross edge moves to during an R turn, the learner successfully mastered and articulated the entire first-layer process."
}

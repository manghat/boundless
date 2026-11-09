Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the cube faces? Options: (1) They trade places with edge pieces around them. (2) They stay in the exact same positions relative to each other. (3) They swap positions with each other as the layers turn.
  Learner chose: They stay in the exact same positions relative to each other. (right) Thinking: The centers are fixed in place relative to each other.
- Q: Can a piece with two colors ever end up in a corner spot? Options: (1) Yes, but only before the first layer is solved. (2) No, a two-color piece can only ever fill an edge spot. (3) Yes, if you rotate the cube along two different axes.
  Learner chose: No, a two-color piece can only ever fill an edge spot. (right) Thinking: A two-color piece is an edge, so it can only go in an edge spot.
- Q: What does an apostrophe mark on a move letter tell you to do? Options: (1) Turn the opposite face clockwise by one quarter turn. (2) Turn that face counterclockwise by one quarter turn. (3) Turn that face two times in a row.
  Learner chose: Turn that face counterclockwise by one quarter turn. (right) Thinking: The apostrophe means prime, which is counterclockwise.
- Q: How do you tell which direction is clockwise for the bottom face? Options: (1) Look straight at the bottom face and follow clockwise from there. (2) Follow the clockwise direction as seen while looking down at the top. (3) Turn it to the right because the bottom mirrors the front face.
  Learner chose: Look straight at the bottom face and follow clockwise from there. (right) Thinking: You have to look directly at whichever face you are turning to see which way is clockwise.
- Q: When is a white edge piece truly solved in the white cross? Options: (1) When all four white edges sit on top regardless of their side colors. (2) When its white sticker matches the white center face. (3) When its white sticker matches white and its second sticker matches the side center.
  Learner chose: When its white sticker matches the white center face. (wrong) Thinking: Since we solve it one sticker at a time, getting the white sticker lined up with the white center means that piece is solved.
- Q: How do you find the correct slot for a white-blue-red corner piece? Options: (1) Place it between the white, blue, and red center pieces. (2) Place it opposite to the yellow-blue-red corner piece. (3) Place it into whichever white corner slot is currently empty.
  Learner chose: Place it into whichever white corner slot is currently empty. (wrong) Thinking: Since we just solve one sticker at a time, any empty white corner slot will work as long as the white sticker is on top.

## Route
1. Cube Anatomy and Fixed Centers: Center pieces only rotate in place and never swap positions with other centers. | A piece with two colors is an edge piece and can only ever go into an edge slot.
2. Face Turn Notation: A letter with an apostrophe means turning that face counterclockwise by a quarter turn. | Clockwise direction is decided by looking directly at the face you are turning.
3. White Cross Edges: A white edge piece is only solved when its white sticker touches the white center and its side sticker matches the center piece of that side face. [page 2, exact] | Matching a top-layer edge's side sticker to its side center and turning that face 180 degrees moves the edge into the white cross correctly aligned. [page 3, exact]
4. First Layer Corners: A corner piece belongs only in the specific slot where all three of its colors match the three adjacent center pieces. [page 3, exact] | Repeating the move sequence R U R' U' with a corner above its target slot cycles the piece until it sits properly oriented in the bottom layer. [page 3, exact]

## Sources
[1] Meep. (https://meep.cubing.net/wcanotation.html)
[2] cubeskills.com (https://www.cubeskills.com/uploads/pdf/tutorials/the-beginners-method-for-solving-the-rubiks-cube.pdf)
[3] umich.edu (https://public.websites.umich.edu/~umcubing/Solutions/Solve_The_Cube_Beginner_Method.pdf)
[4] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[5] Rubik's Cube Notation Chart: Every Move Explained | CuberPal (https://www.cuberpal.com/blog/rubiks-cube-notation)
[6] Beginner's Method | WikiCube | Fandom (https://rubiks.fandom.com/wiki/Beginner%27s_Method)
- [1][2][3][4] The information below is drawn directly from published solving guides and standard puzzle references (including the World Cube Association notation regulations, CubeSkills, and standard beginner method guides)
- [5] The cube has 6 faces, designated by capital letters representing the point of view
- [5][6] **U**: Up (top face)
- [5][6] **D**: Down (bottom face)
- [5][6] **F**: Front
- [5][6] **B**: Back
- [5][6] **L**: Left
- [5][6] **R**: Right
- [5] Turns are defined looking directly at the given face
- [1] **A single letter** (e.g., `R`, `U`, `F`): Turn that face **90° clockwise** (a quarter-turn)
- [1][5] **A letter with an apostrophe / prime** (e.g., `R'`, `U'`, `F'`): Turn that face **90° counterclockwise** (anticlockwise)
- [1][5] **A letter followed by the number 2** (e.g., `R2`, `U2`, `F2`): Turn that face **180°** (half-turn) in either direction
- [2] **Target State of the First Layer:** The White face is entirely solved (all 9 stickers are white), and the side-facing stickers on each of the 4 edges and 4 corners match the adjacent side center pieces (forming solid 1×3 blocks on the Front, Right, Back, and Left faces)
- [2][4] Solving follows two main sequential phases: **Step 1 (The White Cross)** and **Step 2 (The White Corners)**
- [2][4] **Goal:** Place the 4 white edge pieces around the White center so that the white sticker is on the White face and each edge's secondary color matches its adjacent center (Green, Red, Blue, Orange)
- [3] Standard beginner tutorials use either the direct cross method or the "Daisy" intermediate step
- [2] Look at the non-white sticker of an edge on the U face
- [3] Turn `U` until that color matches the center directly below it on the front/side
- [3] Turn that face **180°** (e.g., `F2`)
- [3] *Effect:* The edge moves from the U layer down into the D layer, aligning the white sticker with the White center and the secondary sticker with its matching side center
- [3] Repeat for all 4 edges
- [2] If a cross edge is in its correct place on the White face but its colors are inverted (flipped in place)
- [2] Hold the cube with the flipped edge facing Front (`F`) and the White center on Up (`U`)
- [2] Execute: `F U' R U`
- [2] *Effect:* This kicks the edge out, re-orients the colors, and inserts it back into the cross without disturbing the other solved cross edges
- [3][4] Once all four edges are placed, **turn the cube over** so the completed **White Cross is on the bottom (D face)**, with the **Yellow center on the Up (U) face** for all subsequent steps
- [3][4] **Goal:** Insert the 4 corner pieces containing a White sticker into the bottom (D) layer, correctly oriented and positioned between the matching center colors
- [3] Find a corner piece with a White sticker plus two other colors (e.g., White-Red-Green)
- [3] Turn the `U` layer until that corner is positioned **directly above its target location** in the bottom layer (between the Red, Green, and White centers)
- [4] Hold the cube so this corner piece is in the **front-right-up (UFR) position**
- [3] Sequence: **`R U R' U'`**
- [5] `R`: Lifts the bottom-right corner slot into the top layer
- [5] `U`: Moves the top layer to swap/insert the corner into the slot
- [5] `R'`: Restores the right side of the cross back to the D layer, pulling the corner into the bottom layer
- [5] `U'`: Restores the top layer orientation
- [3] Repeat `R U R' U'` **1, 3, or 5 times** until the corner sits in the bottom layer with its White sticker pointing down and its other two colors matching the adjacent side faces
- [4] If the White sticker faces **Right**: execute **`R U R'`**
- [4] If the White sticker faces **Up**: execute **`R U2 R' U'`**, which turns the piece so the White sticker faces the side, then insert
- [3][4] *Case: The White corner is already in the bottom (D) layer, but in the wrong slot or misoriented (white not facing down):*
- [3] Perform **`R U R' U'`** once
- [3][4] *Effect:* This displaces the corner out of the bottom layer and brings it into the top (U) layer
- [3] Re-position it above its correct target slot with `U` moves and apply the insertion algorithm
- [3] Repeat this process for all 4 corners
- [3] *Final State:* The bottom (White) face is completely White, and the bottom row of stickers on the Front, Right, Back, and Left faces all match their respective center pieces, completing the first layer

## Step 1: White Cross Edges (Fact: A white edge piece is only solved when its white sticker touches the white center and its side sticker matches the center piece of that side face.)
Broadly (hunch): When placing a white edge piece next to the white center, what else needs to match for that edge to be in the right place? Options: (1) The side sticker must match the side center piece next to it (2) The edge piece only needs to match the white center piece (3) The side sticker must match the corner pieces on either side of it
Learner guessed: (2) The edge piece only needs to match the white center piece
Broadly (teaching): Matching just the white center puts the piece on the white face, but that edge piece also has another color sharing that physical block. A white edge piece is only solved when its white sticker touches the white center and its side sticker matches the center piece of that side face. Every edge piece is a single solid block with two colors, so both colors must match their respective centers at the same time to be in the correct slot.
  - Edges have two stickers: An edge piece cannot be split into separate colors; its white sticker and its side sticker move together as one physical unit.
  - Centers define the faces: Because center pieces do not move relative to one another, the side center tells you exactly which colored edge belongs on that side.
  - Both colors must align: Putting the white sticker by the white center while ignoring the side sticker leaves the edge in the wrong spot or facing the wrong way.
Broadly (check): A white-and-red edge piece has its white sticker touching the white center, but its red sticker sits next to the blue center. What does this mean for that piece?
  (1) The edge is already solved because its white sticker is in the white cross. [wrong idea: an edge is solved as long as its white sticker connects to the white face]
  (2) The edge is in the wrong slot because its red sticker does not match the side center. [right]
  (3) The edge is in the right slot, but the blue center needs to rotate to become red. [wrong idea: centers can be turned to fix mismatches rather than moving the edge]
Learner picked: (2) The edge is in the wrong slot because its red sticker does not match the side center., gut: think-so (thinking: The lesson said both colors have to match, so if the red sticker doesn't match the side center, it's in the wrong slot.)
Broadly (verdict it): The piece belongs between the white center and the red center, not the blue one.

## Step 2: White Cross Edges (Fact: Matching a top-layer edge's side sticker to its side center and turning that face 180 degrees moves the edge into the white cross correctly aligned.)
Broadly (hunch): If a white edge is in the top layer with its side color already matching the front center, what move puts it into the bottom white cross? Options: (1) A 180-degree turn of that front face (2) A quarter turn of the top face (3) A quarter turn of the right face
Learner guessed: (1) A 180-degree turn of that front face
Broadly (teaching): A 180-degree turn of that front face does bring the edge down. Matching a top-layer edge's side sticker to its side center and turning that face 180 degrees moves the edge into the white cross correctly aligned. A half turn of the matched face flips the edge from top to bottom while keeping its side color locked to that center.
  - Line up the side color: Turn the top layer until the edge's side sticker matches the center piece right below it.
  - Swing it to the bottom: Turn that matched face 180 degrees to land the white sticker against the white center.
Broadly (check): A white-and-green edge piece sits in the top layer with its white sticker facing up and its green sticker touching the red center. What must you do before turning any face 180 degrees?
  (1) Turn the red face 180 degrees right away to bring the white sticker to the bottom. [wrong idea: turning the face immediately without matching the side center first]
  (2) Turn the top layer until the green sticker sits directly above the green center. [right]
  (3) Flip the edge upside down so the green sticker points up toward the ceiling. [wrong idea: flipping the edge in place before moving the top layer]
Learner picked: (2) Turn the top layer until the green sticker sits directly above the green center., gut: think-so (thinking: The lesson said to line up the side color first by turning the top layer until it matches the center.)
Broadly (verdict it): That's it. Matching green to green first ensures the 180-degree turn lands both colors in place.

## Step 3: First Layer Corners (Fact: A corner piece belongs only in the specific slot where all three of its colors match the three adjacent center pieces.)
Broadly (hunch): How do you know which slot a corner piece with white, red, and green stickers belongs in? Options: (1) The slot sitting between the white, red, and green centers (2) Any open slot that currently has a white face (3) Whichever slot is closest to the corner piece right now
Learner guessed: (1) The slot sitting between the white, red, and green centers
Broadly (teaching): You looked for the slot sitting between the white, red, and green centers. That exact meeting point of those three centers is the only place it fits. A corner piece belongs only in the specific slot where all three of its colors match the three adjacent center pieces. Each corner piece has three stickers, and center pieces never swap places.
  - Look at all three stickers: Every corner piece has three distinct colors that permanently travel together on that single plastic piece.
  - Find the matching center trio: Find the three centers on the cube that share those exact three colors.
  - Locate the shared corner: The single slot where those three centers meet is the only spot on the whole cube where that corner piece can be solved.
Broadly (check): A corner piece in the bottom layer has its white sticker on the white face, but its other two stickers are blue and orange, sitting between the blue and red centers. What does this mean for that corner?
  (1) The corner is solved because its blue sticker matches the blue center next to it. [wrong idea: matching one side center is enough to solve a corner]
  (2) The corner is solved because its white sticker correctly matches the white center. [wrong idea: only matching the primary face color matters]
  (3) The corner is in the wrong slot because the orange sticker sits next to a red center instead of orange. [right]
Learner picked: (3) The corner is in the wrong slot because the orange sticker sits next to a red center instead of orange., gut: think-so (thinking: The lesson says all three colors have to match the adjacent centers, so it's in the wrong slot.)
Broadly (verdict it): That's it. It must sit between the white, blue, and orange centers to be solved.

## Step 4: First Layer Corners (Fact: Repeating the move sequence R U R' U' with a corner above its target slot cycles the piece until it sits properly oriented in the bottom layer.)
Broadly (hunch): With a white corner piece positioned in the top layer directly above its matching slot, what sequence is repeated to insert it?
Learner: R U R' U'
Broadly (teaching): You picked R U R' U'. Repeating the move sequence R U R' U' with a corner above its target slot cycles the piece until it sits properly oriented in the bottom layer. Each repetition changes the piece's position and twist between the top and bottom slots.
  - Position the piece: Hold the cube so the target bottom slot sits at the front right, directly beneath the corner piece.
  - Apply the sequence: Perform R U R' U' to drop the corner down into the slot.
  - Repeat until oriented: If the corner enters the slot twisted the wrong way, keep repeating R U R' U' until its white sticker points down.
Broadly (check): A corner piece is in its target bottom slot after one round of R U R' U', but its white sticker faces the right side instead of down. What should you do next?
  (1) Repeat R U R' U' from the same position until the white sticker points down. [right]
  (2) Rotate the entire cube to insert the corner from a different angle. [wrong idea: rotate the whole cube to try a different sequence or slot]
  (3) Perform the moves backward to reset the piece and try another sequence. [wrong idea: undo the moves with inverse turns]
Learner picked: (1) Repeat R U R' U' from the same position until the white sticker points down., gut: think-so (thinking: The text said to keep repeating R U R' U' until the white sticker points down.)
Broadly (verdict it): That's it. Running the sequence again twists the corner in place until it is oriented correctly.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross by lining up each white edge's side color with its matching center and turning that face 180 degrees. Then you put the white corner pieces right above the slot where their three colors match the centers, and keep doing R U R' U' until the white sticker faces down.
Broadly: You laid out the whole path clearly, from aligning each edge's side center for the cross to positioning and cycling the matching corners with R U R' U'. You have everything needed to solve the first layer.
  [landed]

## Close
Broadly: You shifted from matching single stickers to seeing each piece as an unbreakable unit that belongs only between its matching centers. With your first layer completely locked into place, the middle layer starts by lining up edge pieces above those same side centers.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The teaching effectively resolved the learner's initial misconception about solving single stickers independently. Concrete multi-color scenarios allowed the learner to clearly explain both cross and corner steps of the first layer."
}

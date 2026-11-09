Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: Which pieces determine what color each completed face of the cube must be? Options: (1) The six center pieces, because their positions relative to each other never change. (2) The first edge piece you place, because the remaining colors build around it. (3) The eight corner pieces, because they contain three colors each.
  Learner chose: The six center pieces, because their positions relative to each other never change. (right) Thinking: The center pieces don't move around, so they tell you what color the side has to be.
- Q: When is an edge piece considered properly solved in the white cross? Options: (1) When its white sticker faces the white center, regardless of the side sticker's color. (2) When its white sticker touches the white center and its side sticker matches the side center. (3) When its side sticker matches both adjacent corner stickers on that face.
  Learner chose: When its white sticker faces the white center, regardless of the side sticker's color. (wrong) Thinking: Since we're doing the white cross, as long as the white sticker is matched up with the white center, that edge piece is done.
- Q: How do you identify the exact spot where a specific first-layer corner piece belongs? Options: (1) Look for the spot surrounded by the three centers whose colors match the corner piece. (2) Look for the spot whose front center matches the corner, while the side center can differ. (3) Look for any available slot on the top layer where the white sticker can point upward.
  Learner chose: Look for any available slot on the top layer where the white sticker can point upward. (wrong) Thinking: Since we're doing the white layer, you just need a corner slot where the white sticker can face up.

## Route
1. Notation and piece anatomy: Center pieces never move relative to each other and define the solved color of each face.
2. First-Layer Cross: A white edge piece is only solved when its white sticker touches the white center and its side sticker matches the neighboring side center. [page 2] | Rotating the top layer to match a white edge's side sticker to its center and then turning that face 180 degrees moves the edge correctly into the white cross. [page 6, exact]
3. First-Layer Corners: A corner piece belongs in the single slot where all three of its colors match the colors of the three adjacent center pieces. [page 6] | Positioning a white corner directly above its target slot and executing a trigger move such as R U R' or L' U' L inserts the corner without disturbing the cross. [page 6, exact]

## Sources
[1] vixra.org (https://vixra.org/pdf/2201.0038v2.pdf)
[2] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[3] website-files.com (https://cdn.prod.website-files.com/6a60d3f468ef7bcb557441c1/6ab13a8a81eca35c7ab17e5d_26_RUBIKS_SolveGuide_8.5x14_ONLINE.pdf)
[4] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[5] brandeis.edu (https://www.cs.brandeis.edu/~storer/JimPuzzles/RUBIK/Rubik3x3x3/SOLUTIONS/Rubik3x3x3SolutionMarshal.pdf)
[6] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
- [1] `F` = Front face
- [1] `B` = Back face
- [1] `R` = Right face
- [1] `L` = Left face
- [1] `U` = Up (top) face
- [1] `D` = Down (bottom) face
- [1][2] A single letter by itself (e.g., `F`, `R`, `U`) denotes a 90° clockwise rotation of that face
- [1][2] A letter followed by an apostrophe or prime symbol (e.g., `F'`, `R'`, `U'`, `D'`) denotes a 90° counter-clockwise rotation
- [1][2] A letter followed by the number `2` (e.g., `F2`, `U2`, `R2`) denotes a 180° rotation (two turns)
- [3][4] **Centers:** 1 colored tile, fixed to the core, does not move; determines face color
- [3][4] Opposite color pairs: White is opposite Yellow, Green is opposite Blue, and Orange is opposite Red
- [3][5] **Edges:** 2 colored tiles (12 total edges)
- [3] **Corners:** 3 colored tiles (8 total corners)
- [3][6] **Step 1: The Daisy:** Move all 4 white edge pieces around the yellow center piece on the Up (`U`) face
- [6] Match the adjoining non-white color of a white edge on the `U` layer to its corresponding side center piece by rotating `U`
- [6] Turn that front face 180° (`F2`) to move the white edge to the bottom layer matching the white center
- [6] Repeat for all four edges until the white cross is completed on the bottom
- [6] Position a corner containing white in the top layer directly above its intended target slot in the bottom layer
- [6] Use basic trigger moves (e.g., Right Trigger: `R U R'`; Left Trigger: `L' U' L`) to insert and orient the white corner into the bottom layer without disturbing the cross
- [2] **First Layer Edges:** Place the 4 white edge pieces in position adjacent to the white center piece, ensuring the side color of each edge matches the adjoining side center

## Step 1: First-Layer Cross (Fact: A white edge piece is only solved when its white sticker touches the white center and its side sticker matches the neighboring side center.)
Broadly (hunch): When solving an edge piece for the white cross, what must its non-white sticker match? Options: (1) Any adjacent center color (2) The center color directly beside it (3) The opposite center color
Learner guessed: (2) The center color directly beside it
Broadly (teaching): You noticed that the side sticker has to match the center piece right next to it. A white edge piece is only solved when its white sticker touches the white center and its side sticker matches the neighboring side center. Every edge piece belongs in only one exact slot on the cube because it has two specific colors.
  - Look at both stickers: An edge piece is a single solid plastic block with two stickers that always travel together.
  - Check the side center: Placing the white sticker against the white center solves only half the piece if the other color sits next to the wrong side center.
  - Align the pair: The edge is fully solved only when both of its colors line up with the two matching center pieces at the same time.
Broadly (check): A cube shows a white cross on top, but the white-and-red edge sits next to the blue center. What needs to happen to this edge?
  (1) Rotate the blue center piece until its color turns into red. [wrong idea: centers can be turned to match the edges]
  (2) Leave it in place, because the white cross on top is already complete. [wrong idea: only top color matters]
  (3) Move it to the slot between the white center and the red center. [right]
Learner picked: (3) Move it to the slot between the white center and the red center., gut: think-so (thinking: The teaching said both colors have to line up with the matching centers, so it needs to go between white and red.)
Broadly (verdict it): That's it. Both colors on the edge must match both neighboring centers to be in the right slot.

## Step 2: First-Layer Cross (Fact: Rotating the top layer to match a white edge's side sticker to its center and then turning that face 180 degrees moves the edge correctly into the white cross.)
Broadly (hunch): Once a white edge on the yellow face matches its side center, how many degrees do you turn that front face to drop it to the white face? Options: (1) 90 degrees (2) 180 degrees (3) 270 degrees
Learner guessed: (2) 180 degrees
Broadly (teaching): A 180-degree turn of that matching face places the edge on the opposite side. Rotating the top layer to match a white edge's side sticker to its center and then turning that face 180 degrees moves the edge correctly into the white cross. White sits directly opposite yellow on a standard cube, so half a turn carries the edge piece from top to bottom.
  - Line up the side color: Turn the top layer until the edge piece's side sticker matches its adjacent side center.
  - Flip to the bottom: Turn that matching side face 180 degrees to sweep the white sticker down onto the white cross.
Broadly (check): A white-and-green edge sits on the top layer with its green sticker already lined up with the green center. What happens if you turn the green face only 90 degrees instead of 180 degrees?
  (1) The edge piece reaches the white face, but with its colors flipped upside down. [wrong idea: turning the face flips the sticker orientations instead of moving the piece through space]
  (2) The edge piece stops in the middle layer instead of reaching the white face. [right]
  (3) The white sticker reaches the white center, but the green sticker ends up misaligned. [wrong idea: a quarter turn reaches the opposite face]
Learner picked: (2) The edge piece stops in the middle layer instead of reaching the white face., gut: think-so (thinking: 180 degrees goes all the way to the bottom face, so only turning it 90 degrees means it stops in the middle.)
Broadly (verdict it): That's it. A 90-degree turn leaves the piece halfway between the yellow and white faces.

## Step 3: First-Layer Corners (Fact: A corner piece belongs in the single slot where all three of its colors match the colors of the three adjacent center pieces.)
Broadly (hunch): How do you know which bottom corner slot a corner piece belongs in? Options: (1) Match all three of its colors to the three adjacent centers (2) Find any slot where the white sticker can face the bottom (3) Match only its white sticker and one side center
Learner guessed: (1) Match all three of its colors to the three adjacent centers
Broadly (teaching): Matching all three colors to the neighboring centers is how you spot its home. A corner piece belongs in the single slot where all three of its colors match the colors of the three adjacent center pieces. Each corner piece has three colored stickers, and only one corner slot on the cube touches the three centers of those exact colors.
  - Read the three colors: Look at the corner piece you want to place, such as one with white, green, and red stickers.
  - Find the matching center pieces: Look around the cube for the white, green, and red centers. The single corner space touching all three of those centers is the piece's only correct slot.
Broadly (check): You hold a corner piece with white, blue, and orange stickers. Which slot does it belong in?
  (1) The slot between the white, blue, and orange centers. [right]
  (2) The slot between the white center and the blue center, next to the red center. [wrong idea: only match two colors]
  (3) Any open corner slot on the face with the white center. [wrong idea: any slot on the white face]
Learner picked: (1) The slot between the white, blue, and orange centers., gut: sure (thinking: The lesson just said it goes in the slot where all three colors match the three adjacent centers, so white, blue, and orange.)
Broadly (verdict it): That is it. Those three centers identify the unique home for that piece.

## Step 4: First-Layer Corners (Fact: Positioning a white corner directly above its target slot and executing a trigger move such as R U R' or L' U' L inserts the corner without disturbing the cross.)
Broadly (hunch): Where should a bottom corner piece sit on the top layer right before you execute a trigger move to insert it? Options: (1) Directly above its intended target slot (2) Directly opposite its target slot across the cube (3) Any position on the top layer
Learner guessed: (1) Directly above its intended target slot
Broadly (teaching): You placed it directly above its intended target slot. Positioning a white corner directly above its target slot and executing a trigger move such as R U R' or L' U' L inserts the corner without disturbing the cross. The trigger lifts the target slot to pair with the corner and immediately pulls the cross edge back down into place.
  - Line up the corner: Turn the top layer until the corner piece sits directly above the slot between its three matching centers.
  - Execute the trigger move: A three-move trigger such as R U R' or L' U' L opens the slot, pairs the corner into it, and returns the disturbed cross edge to the bottom.
Broadly (check): A white corner piece sits directly above its target slot on the right side. You perform R U, pairing the corner with its slot on the top layer. Why must you finish with R'?
  (1) It clears the top layer so the next corner piece can rotate freely into position. [wrong idea: R' is only needed to prepare the top layer for the next corner piece]
  (2) It rotates the corner piece in place so its white sticker faces the front instead of the top. [wrong idea: R' reorients the corner's white sticker without moving any other piece]
  (3) It restores the white cross edge from the right face back down to the bottom layer. [right]
Learner picked: (3) It restores the white cross edge from the right face back down to the bottom layer., gut: think-so (thinking: The text mentioned that the trigger returns the disturbed cross edge back down, so R' must restore the white cross edge.)
Broadly (verdict it): That's it. The initial R move temporarily lifted a white cross edge, and R' brings it back down with the corner now attached.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: First you make the white cross by lining up the side color of each white edge with its matching center and turning it 180 degrees down to the white face. Then for each corner, you match all three colors to the three centers around the slot, put it right above that spot, and use moves like R U R' to put it in place without messing up the cross.
Broadly: You tied each step together cleanly, from matching edge sides to drop them into the cross, right through positioning corners above their matching centers and inserting them with R U R'. That complete sequence solves the whole first layer.
  [landed]

## Close
Broadly: You saw that solving a piece means locking in all of its colors with their matching centers, not just getting the white sticker onto the white face. With your entire white layer solved and aligned with every side center, you will now insert the middle-layer edges without disturbing that base.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session was logically structured, starting by confirming foundational knowledge and systematically walking through edge alignment, cross construction, and corner insertion. The learner understood the mechanics at each step and accurately synthesized the full first-layer solution."
}

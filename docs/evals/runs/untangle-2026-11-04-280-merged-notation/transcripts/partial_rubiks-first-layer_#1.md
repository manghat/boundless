Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What determines which color belongs on a face of the cube? Options: (1) The color that shows up on the most stickers of that face. (2) The single color of the fixed piece in the middle of that face. (3) The colors shown on the three-color pieces at the corners of that face.
  Learner chose: The single color of the fixed piece in the middle of that face. (right) Thinking: The center piece never moves, so its color tells you what that side is supposed to be.
- Q: What does an apostrophe after a move letter indicate? Options: (1) Turn that face two quarter turns instead of one. (2) Turn the opposite face in the standard clockwise direction. (3) Turn that face counterclockwise when looking directly at that face.
  Learner chose: Turn that face counterclockwise when looking directly at that face. (right) Thinking: The apostrophe means prime, which is counterclockwise.
- Q: When is a white cross edge piece truly solved? Options: (1) When its white sticker matches the white center and its second sticker matches the side center. (2) When its white sticker faces the same direction as the white center piece. (3) When its side sticker matches the color of the neighboring corner piece.
  Learner chose: When its white sticker matches the white center and its second sticker matches the side center. (right) Thinking: An edge has two colors, so both the white side and the other color have to line up with their centers.
- Q: An edge piece sits between its two matching centers, but its colors are swapped. What must happen to fix it? Options: (1) Move the piece into another layer so a turn can flip its orientation before returning it. (2) Rotate only the middle center piece until the colors align with the edge. (3) Twist the piece ninety degrees in place without moving neighboring pieces.
  Learner chose: Move the piece into another layer so a turn can flip its orientation before returning it. (right) Thinking: You can't just twist a piece in place or turn just a center, so you have to move it out to flip it and bring it back.
- Q: How do you identify the exact spot where a specific corner piece belongs? Options: (1) Place it in any open corner space on the face matching its bottom sticker. (2) Place it next to any two edge pieces that share at least one of its colors. (3) Find the corner space bordered by the three centers that share the piece's three colors.
  Learner chose: Find the corner space bordered by the three centers that share the piece's three colors. (right) Thinking: A corner has three colors, so it needs to go between the three centers that have those same colors.
- Q: What must you do to keep your solved cross intact while bringing a corner piece into the first layer? Options: (1) Move the cross piece out of the way, insert the corner, and bring the cross piece back. (2) Turn only the opposite face so the solved cross never moves at all. (3) Let the cross break during corner placement and restore the cross edges afterward.
  Learner chose: Turn only the opposite face so the solved cross never moves at all. (wrong) Thinking: Since the cross is already solved, those pieces shouldn't have to move again.

## Route
1. Notation and piece anatomy: The six center pieces never move relative to each other and define the solved color of each face. | A move letter followed by an apostrophe means turning that face counterclockwise when looking directly at it.
2. The first layer cross: A correctly solved cross edge matches both the base center and the side center next to it. | An edge piece in the correct slot with colors reversed must be moved out of its layer to flip its orientation.
3. First Layer Corners: To prepare a corner piece for insertion into the bottom layer, place it in the top layer directly above its matching slot. [page 6] | Inserting a corner piece into the bottom layer requires temporarily moving a solved cross edge out of position and immediately restoring it. [ungrounded]

## Sources
[1] WCA 3x3 (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[2] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
[3] Beginner's Guide | SolveTheCube (https://solvethecube.com/)
[4] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[5] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[6] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
- [1] According to the **World Cube Association (WCA) Regulations (Article 12: Notation)**
- [1] `F` = Front face
- [1] `B` = Back face
- [1] `R` = Right face
- [1] `L` = Left face
- [1] `U` = Upper face
- [1] `D` = Bottom face
- [1][2] Denoted with an apostrophe (prime): `F'`, `B'`, `R'`, `L'`, `U'`, `D'` (or `Fi`, `Bi`, `Ri`, `Li`, `Ui`, `Di` in older Rubik's guides where `i` stands for inverted)
- [1] `F2`, `B2`, `R2`, `L2`, `U2`, `D2`
- [2][3][4] **Centers:** Fixed to the internal core; 6 single-tile center pieces that do not move relative to one another
- [4] Standard color opposites: White opposite Yellow, Blue opposite Green, Orange opposite Red
- [3] **Edges:** 12 edge pieces with 2 colors/tiles each
- [3] **Corners:** 8 corner pieces with 3 colors/tiles each
- [3][4] **Layers vs Faces:** Solved layer-by-layer rather than face-by-face
- [2][5] The first layer requires edge and corner side colors to match their adjacent lateral center pieces, not just the primary face color
- [2][5] **Objective:** Align the 4 white edge pieces around the white center piece such that the secondary color of each edge matches the adjoining side center
- [6] Bring all four white edge pieces to surround the **Yellow** center on the `U` face
- [6] Rotate the `U` face until the lateral edge color matches its side center
- [6] Execute **`F2`** on that face to rotate the edge 180° onto the bottom `D` face (matching the white center)
- [6] Repeat for all 4 edges
- [6] **Objective:** Position the 4 white corner pieces into the bottom layer so that all three colors on each corner match the corresponding adjacent centers
- [6] **Setup:** Place the white corner in the top layer directly above its intended target slot in the bottom layer

## Step 1: First Layer Corners (Fact: To prepare a corner piece for insertion into the bottom layer, place it in the top layer directly above its matching slot.)
Broadly (hunch): Where should a corner piece sit before moving it down into its final bottom corner spot? Options: (1) Directly above its matching bottom slot (2) Directly opposite its matching bottom slot on the other side (3) Anywhere in the top layer
Learner guessed: (1) Directly above its matching bottom slot
Broadly (teaching): Directly above its matching bottom slot is right on target. Putting the corner piece straight over its destination sets it up for the moves that drop it in. To prepare a corner piece for insertion into the bottom layer, place it in the top layer directly above its matching slot. Lining the corner up directly over its slot lets a short sequence drop it down without disturbing other solved corners.
  - Find the target slot: Look at the three colors on the corner piece. Find the single corner space in the bottom layer that sits between those exact three centers.
  - Turn only the top layer: Spin the top face until the corner piece sits straight over that bottom slot. Turning the top layer keeps the solved bottom cross completely safe.
Broadly (check): A corner piece with white, red, and blue stickers sits in the top layer. Where should you place it before inserting it into the white bottom layer?
  (1) Directly above the corner space between the white, orange, and green centers. [wrong idea: Line up with opposite centers to cross over]
  (2) Any corner space in the top layer, as long as white is facing up. [wrong idea: Corner can be dropped from any top position]
  (3) Directly above the corner space between the white, red, and blue centers. [right]
Learner picked: (3) Directly above the corner space between the white, red, and blue centers., gut: sure (thinking: The lesson said to put it directly above its matching slot, so it goes right above the white, red, and blue centers.)
Broadly (verdict it): That's it. Placing the piece straight above the red, blue, and white centers lines it up to land right where its three colors match.

## Step 2: First Layer Corners (Fact: Inserting a corner piece into the bottom layer requires temporarily moving a solved cross edge out of position and immediately restoring it.)
Broadly (hunch): How do you slide a top-layer corner into the bottom layer without permanently scrambling the solved cross? Options: (1) Turn a side face to lift the slot up, slide the corner in, and turn the side face back down (2) Turn only the bottom layer so the cross pieces never move from their spots (3) Slide the corner piece directly into the bottom layer using only horizontal turns
Learner guessed: (2) Turn only the bottom layer so the cross pieces never move from their spots
Broadly (teaching): Turning only the bottom layer would move the cross edges away from their matching side centers. Inserting a corner piece into the bottom layer requires temporarily moving a solved cross edge out of position and immediately restoring it. The side face must turn upward to accept the corner piece, which displaces an edge until that side face turns back.
  - Open the slot: Turning a vertical side face lifts a solved cross edge into the top layer and exposes the bottom corner slot.
  - Pair and return: Turning the top face places the corner into that slot, and turning the side face back down restores the cross edge.
Broadly (check): You lift the right face to catch a corner in the top layer. What happens if you forget to turn the right face back down?
  (1) The matching cross edge remains displaced in the top layer instead of returning to the bottom. [right]
  (2) The corner stays unsolved in the top layer while the cross remains fully intact. [wrong idea: a cross edge never moved in the first place]
  (3) The center piece on the right face stays twisted out of alignment with its neighbors. [wrong idea: only the center piece is affected]
Learner picked: (1) The matching cross edge remains displaced in the top layer instead of returning to the bottom., gut: think-so (thinking: The text mentioned that lifting the side displaces an edge into the top layer until you turn it back down.)
Broadly (verdict it): Turning the face back down is the exact move that brings the displaced cross edge back home.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross by lining up the edge stickers with both the white center and the side centers. Then to do the corners, you put each corner piece in the top layer directly above its matching slot, lift the side to grab it, and turn the side back down so the cross edge returns to its spot.
Broadly: You clearly explained building the cross by matching both centers, then setting corners above their slots and temporarily moving the cross edge to bring them home. That fully ties together how the whole first layer comes together.
  [landed]

## Close
Broadly: You saw that solving a corner means briefly moving a solved cross piece out of the way so it can bring the corner back down with it. Solving the middle layer begins with that exact trade: knocking an edge out of place to pair it with its partner before restoring the layer below.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly effectively diagnosed the learner's misconception about moving already-solved pieces and taught the corner positioning and insertion mechanics cleanly. The learner demonstrated solid understanding on both checks and gave a clear, accurate explanation of the entire process."
}

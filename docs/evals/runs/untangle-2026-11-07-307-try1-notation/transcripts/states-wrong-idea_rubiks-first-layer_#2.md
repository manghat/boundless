Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: Which pieces determine the solved color of each face on a standard cube? Options: (1) The four edge pieces bordering that face. (2) The single center piece in the middle of that face. (3) The four corner pieces on that face.
  Learner chose: The single center piece in the middle of that face. (right) Thinking: The center piece never moves relative to the other centers, so it sets the color for that whole side.
- Q: What does an apostrophe mark on a face letter mean in standard notation? Options: (1) Turn that face one hundred eighty degrees. (2) Turn that face a quarter turn counterclockwise. (3) Turn the opposite parallel face a quarter turn clockwise.
  Learner chose: Turn that face a quarter turn counterclockwise. (right) Thinking: An apostrophe or prime symbol means a counterclockwise turn instead of a clockwise one.
- Q: When is an edge piece on the cross correctly placed? Options: (1) When its side sticker matches any touching corner piece. (2) When its top sticker matches the cross center color. (3) When both of its stickers match their neighboring centers.
  Learner chose: When both of its stickers match their neighboring centers. (right) Thinking: An edge has two colors, so it needs to line up with both the center of the cross face and the adjacent side center.
- Q: An edge sits in the right slot on the cross, but its colors are swapped. What must happen to fix it? Options: (1) Move it out of the cross to flip its orientation on another face. (2) Insert the adjacent corner piece to rotate the edge in place. (3) Turn that cross face two full turns in either direction.
  Learner chose: Move it out of the cross to flip its orientation on another face. (right) Thinking: Since the colors are backwards, it's not actually solved yet, so taking it out to flip it around makes sense.
- Q: How do you find where a specific corner piece belongs in the first layer? Options: (1) Match only the face color shared with the solved cross. (2) Place it directly under any cross edge sharing one of its colors. (3) Match its three colors to the three centers meeting at that corner.
  Learner chose: Match its three colors to the three centers meeting at that corner. (right) Thinking: A corner has three colors, so it has to fit between the three centers that match those exact colors.
- Q: Why can you not simply turn the bottom face to put a corner into the top layer directly? Options: (1) Direct turns disrupt the already solved cross edges on that face. (2) Corner pieces cannot move directly into a face containing an edge. (3) Turning the bottom face alters the position of the center pieces.
  Learner chose: Direct turns disrupt the already solved cross edges on that face. (right) Thinking: Turning the face to bring a corner up would move the cross edges that are already solved out of place, and solved pieces shouldn't be disturbed.

## Route
1. Notation and piece types: The six center pieces are fixed to the core and never change position relative to each other. | A letter with an apostrophe means turning that face ninety degrees counterclockwise when looking directly at it.
2. The first-layer cross: Every edge piece has two colored stickers and belongs between two matching center pieces. | A flipped edge requires rotating it out of its home spot to reorient its colors before restoring the layer.
3. First-layer corners: A corner piece belongs between the three centers that share its three colors. | Inserting a corner requires moving the target slot away from the cross temporarily, bringing the corner in, and restoring the cross.
4. First Layer Insertion Sequences: The four-move sequence R U R' U' lifts a front-right corner into the top layer and cycles its orientation without permanently displacing bottom cross edges. [page 2, exact] | A first layer is fully solved when the white face is complete and each adjacent bottom-row sticker matches its lateral center piece. [page 2, exact]

## Sources
[1] worldcubeassociation.org (https://regulations.worldcubeassociation.org/history/files/2014-04-03/wca-regulations-and-guidelines.pdf)
[2] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[3] Rubik's Cube: How to Read Algorithms (Full Notation Guide) (https://www.youtube.com/watch?v=24eHm4ri8WM)
[4] Cube Notation | Master Cube Moves &mdash; Cube.Academy (https://www.cube.academy/cube-notation)
[5] Understanding Rubik’s Cube Notation For Every WCA Puzzle (https://www.cubelelo.com/blogs/cubing/understanding-rubik-s-cube-notation-for-every-wca-puzzle)
[6] Meep. (https://meep.cubing.net/wcanotation.html)
- [1] Here are the primary sources, exact notations, and procedural steps from authoritative guides (the official **World Cube Association (WCA) Regulations**
- [2] Here are the primary sources, exact notations, and procedural steps from authoritative guides (the official **World Cube Association (WCA) Regulations** and the official **Rubik’s® 3×3 Solve Guide**
- [3][4][5] Standard notation uses capital letters to represent each of the six outer faces of the puzzle
- [3][4][5] `F` = Front face
- [3][4][5] `B` = Back face
- [3][4][5] `U` = Up (top) face
- [3][4][5] `D` = Down (bottom) face
- [3][4][5] `L` = Left face
- [3][4][5] `R` = Right face
- [2][3][4][6] **Plain letter** (e.g., `F`, `R`, `U`): Rotates that face **90° clockwise** as if facing that side directly
- [2][3][4][6] **Letter with prime / apostrophe `'`** (e.g., `F'`, `R'`, `U'`): Rotates that face **90° counter-clockwise**
- [2][3][4][6] **Letter with `2`** (e.g., `F2`, `R2`, `U2`): Rotates that face **180°** (two quarter turns in either direction)
- [2] **Center Pieces**: Have 1 color tile, are fixed to the core, and never move relative to one another
- [2] They determine the target color of each face (e.g., White is opposite Yellow, Green opposite Blue, Orange opposite Red)
- [2] **Orientation rule during Stage 1**: Yellow center stays on the **Up (`U`)** face; White center stays on the **Down (`D`)** face
- [2] **Goal**: Place all 4 white edge pieces into the `U` layer surrounding the yellow center
- [2] **State of things**: White edges move to the top face (`U`); corner positions do not matter yet
- [2] Locate a white edge anywhere on the cube
- [2] If the space directly above it on `U` is occupied by an already placed white edge, turn `U` (or `U'`) to clear a space before bringing the next edge up
- [2] Rotate the face containing that edge (e.g., `F`, `R`, or `L`) so the white sticker faces `U`
- [2] Repeat until all 4 white edges surround the yellow center
- [2] **Goal**: Move all 4 white edges from `U` to the `D` face with their side colors aligned to the adjacent center pieces
- [2] Solves the bottom cross where each white edge matches both the white center and its adjacent lateral center (Red, Blue, Orange, Green)
- [2] **Order of actions** (repeated for all 4 edges)
- [2] Identify its adjacent side color (e.g., Green)
- [2] Rotate the **`U` face** until that side color aligns directly above its matching center piece
- [2] Turn that matching side face twice (**`180°` / double turn: `F2`, `R2`, `B2`, or `L2`**)
- [2] *Result*: The edge travels from the `U` layer to the `D` layer, joining the white center while matching its side center
- [2] Repeat for the remaining 3 edges
- [2] **Goal**: Place and orient the 4 white corner pieces correctly on the bottom (`D`) layer between matching center pieces
- [2] **Right Trigger / "Sexy Move"**: `R U R' U'` (or in classic beginner entry: `R U R'`)
- [2] **Left Trigger**: `L' U' L U` (or `L' U' L`)
- [2] **Case A: White corner is in the top (`U`) layer**
- [2] Turn `U` until the corner is positioned directly above its target slot (between the two side centers matching the corner's non-white stickers)
- [2] Hold the cube so the target position is on the front-right (or front-left)
- [2] Execute the matching Trigger (`R U R' U'` on the right, or `L' U' L U` on the left) until the corner drops into the bottom layer with white facing down and side colors aligned
- [2] Position the piece above the target slot and execute `R U R' U'` three times (or an initial double turn setup `R U2 R'`) to bring the white tile to the side, then insert using Case A
- [2] Perform `R U R' U'` with the piece at the bottom-right of the front face
- [2] *What it does*: Lifts that piece into the `U` layer without permanently displacing any solved cross edges
- [2] Then proceed with Case A
- [2] **Terminal State**: The White face is entirely solved on the bottom, and all four adjacent bottom-row tiles match the centers of their respective sides (forming complete bottom-layer "T" shapes)

## Step 1: First Layer Insertion Sequences (Fact: The four-move sequence R U R' U' lifts a front-right corner into the top layer and cycles its orientation without permanently displacing bottom cross edges.)
Broadly (hunch): When a corner sits right above its target slot on the front-right, what does repeating R U R' U' do to that piece? Options: (1) It drops the corner into place and turns its colors until white faces down (2) It moves the corner directly across to the back-left slot (3) It swaps the corner with the center piece directly below it
Learner guessed: (1) It drops the corner into place and turns its colors until white faces down
Broadly (teaching): Repeating R U R' U' does indeed cycle the piece through different orientations until the colors align. The four-move sequence R U R' U' lifts a front-right corner into the top layer and cycles its orientation without permanently displacing bottom cross edges. The first two moves lift the corner and cross edge out of the bottom, while the matching counterclockwise moves bring that cross edge back down undamaged.
  - Lift and displace: Turning R brings the bottom cross edge and the front-right slot up into the top layer, and U pushes that piece aside.
  - Restore the bottom: Turning R' immediately pulls the cross edge back to its home in the bottom layer, and U' resets the top layer's alignment.
  - Cycle the orientation: Because the bottom cross edge is restored after each repetition, repeating the four moves twists the corner piece through new orientations without wrecking your solved cross.
Broadly (check): A corner piece is in its correct bottom front-right slot, but its colors are twisted the wrong way. Why do you apply R U R' U' instead of simply twisting the bottom face?
  (1) A bottom face turn moves the already solved cross edges out of their matching positions. [right]
  (2) A corner physically cannot change its twist while remaining in the bottom layer. [wrong idea: The corner cannot rotate unless it is placed into the top layer first by mechanical core design.]
  (3) A bottom face turn scatters the corner's stickers across opposite sides of the cube. [wrong idea: Turning the bottom face permanently scrambles the corner colors across other faces.]
Learner picked: (1) A bottom face turn moves the already solved cross edges out of their matching positions., gut: sure (thinking: Turning the bottom face would mess up the cross edges that are already solved in place.)
Broadly (verdict it): That's it. Turning the bottom face directly would drag the solved cross edges away from their centers, whereas R U R' U' safely returns those edges.

## Step 2: First Layer Insertion Sequences (Fact: A first layer is fully solved when the white face is complete and each adjacent bottom-row sticker matches its lateral center piece.)
Broadly (hunch): What visual pattern forms on each side of the cube when the entire first layer is correctly finished? Options: (1) A small upside-down T shape matching each side center (2) A solid two-by-three block on every side (3) A checkerboard pattern along the bottom row
Learner guessed: (1) A small upside-down T shape matching each side center
Broadly (teaching): A small upside-down T shape on each side shows the bottom row and the center colors lining up together. A first layer is fully solved when the white face is complete and each adjacent bottom-row sticker matches its lateral center piece. Every piece on that layer has side stickers that must line up with the cube's fixed side centers to count as truly solved.
  - Check the main face: The white cross and all four white corners come together to fill the white face completely.
  - Check the surrounding band: Each side face now has three bottom stickers that must share the same color as the center piece directly above them.
Broadly (check): A learner fills the white face with white stickers, but the green side has two red stickers in its bottom corners next to a green center. How would you describe this layer?
  (1) The layer is fully solved because every sticker on the white face is white. [wrong idea: Thinking solving a layer only requires matching the solid face on bottom]
  (2) The layer is unfinished because those bottom-row stickers do not match their side center. [right]
  (3) The layer is fully solved once you rotate the side center piece to match those corners. [wrong idea: Thinking the side centers need to rotate rather than the corner pieces moving]
Learner picked: (2) The layer is unfinished because those bottom-row stickers do not match their side center., gut: sure (thinking: The pieces have other stickers on the sides that have to line up with the side centers too, not just the white face.)
Broadly (verdict it): That's it. A layer is only finished when the outer edges and corners match their lateral centers as well as the main face.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you use standard notation where letters mean clockwise turns and apostrophes mean counterclockwise turns to build a cross matching the fixed centers. You have to line up every edge with both its top and side center because edges have two colors. Each layer is solved one sticker at a time, so a solved piece never has to move again. Next, you find corners that share all three neighboring center colors and insert them with sequences like R U R' U' because that sequence cycles the corner's orientation while restoring the cross edges. So the layer is completely solved when the bottom face is solid and each side shows a small upside-down T matching its center.
Broadly: You've got a great hold on how moves like R U R' U' slot three-colored corners without breaking the cross. We'll go back over the idea that solved pieces never have to move again, since inserting or flipping pieces requires moving them out of the way temporarily.
  [missed, reopened: edge-flipped-edge-requires-temporary-layer-shift; edge-corner-insertion-preserves-cross]

## Step 3: The first-layer cross (Fact: A flipped edge requires rotating it out of its home spot to reorient its colors before restoring the layer.)
Broadly (hunch): An edge sits in the right slot on the cross, but its colors are swapped. What must happen to fix it?
Learner: (skipped)
Broadly (teaching): When an edge has its colors swapped in place, you cannot flip it without taking it out of that spot first. A flipped edge requires rotating it out of its home spot to reorient its colors before restoring the layer. Edge pieces only change which color faces where when they turn onto a neighboring face, which moves them out of their slot.
  - Check the 2 stickers: Look at the white-red edge in slot 1 of your cross: 1 sticker faces the bottom white center and 1 faces the red side center, but the colors are swapped.
  - Take it out with 1 turn: Turn the front face by 90 degrees: the edge leaves slot 1 and moves to 1 side position on the middle layer.
  - Reorient on 1 other face: Turn the top face by 90 degrees to steer the white sticker so it can meet its center, which changes its direction by 90 degrees relative to the cross.
  - Put it back in 1 spot: Rotate the side back by 90 degrees: the edge enters slot 1 with both of its 2 stickers now matching both centers, and the cross has all 4 edges intact.
Broadly (check): Suppose 3 cross edges are already solved, and the 4th edge is in its home slot with its colors reversed. Why can you not solve it by simply rotating the face that holds that edge back and forth in place?
  (1) Turning that face forward and back flips the 2 stickers while keeping the edge in that slot. [wrong idea: Turning the face back and forth can flip an edge without sending it anywhere else]
  (2) Edge pieces can twist 180 degrees in their slot as long as no other layer is turned. [wrong idea: Edges can be twisted in place like corners without moving to another layer]
  (3) Turning the edge out of that face is required to change which sticker points toward the cross. [right]
Learner picked: (3) Turning the edge out of that face is required to change which sticker points toward the cross., gut: sure (thinking: To flip an edge so the right color faces the cross, you have to move it out of its spot onto another face first before bringing it back.)
Broadly (verdict it): That's it. Edges only reorient by traveling onto an adjacent face before coming back.

## Step 4: First-layer corners (Fact: Inserting a corner requires moving the target slot away from the cross temporarily, bringing the corner in, and restoring the cross.)
Broadly (hunch): Why can you not simply turn the bottom face to put a corner into the top layer directly?
Learner: (skipped)
Broadly (teaching): Turning the layer directly turns everything in it together, including pieces you already solved. Inserting a corner requires moving the target slot away from the cross temporarily, bringing the corner in, and restoring the cross. Moving the slot opens up room for the corner while keeping the cross pieces safe to return immediately after.
  - Count the solved pieces: Start with 4 solved cross edges sitting in the bottom layer and 0 solved corners in that layer.
  - Open 1 slot: Lift 1 target corner slot away from the bottom face, which displaces exactly 1 cross edge temporarily while 3 edges stay put.
  - Slide the piece: Turn the layer with the corner to drop 1 piece directly into that lifted slot.
  - Restore the layer: Turn the slot back down to rejoin the cross, returning the displaced edge so all 4 cross edges and 1 corner are now solved.
Broadly (check): A learner wants to slide a corner into the bottom layer without disturbing the 4 solved cross edges. What role does moving the target slot away first play?
  (1) It flips the stickers on the corner piece while keeping all 4 cross edges fixed in place. [wrong idea: Moving the slot changes the colors on the corner piece directly]
  (2) It permanently removes one cross edge so the new corner has room to fit. [wrong idea: Moving the slot permanently removes one edge to make space for the corner]
  (3) It opens a path to receive the corner before returning the cross pieces to their spots. [right]
Learner picked: (3) It opens a path to receive the corner before returning the cross pieces to their spots., gut: sure (thinking: Lifting the slot moves a cross piece out of the way temporarily so the corner can get in, and then you bring the cross piece right back.)
Broadly (verdict it): That's it. Taking the slot out lets the corner join it so both can drop back into the cross together.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you follow move notation where standard letters mean clockwise and apostrophes mean counterclockwise. First, you build a cross around one center, lining up all four edges with both their face center and side centers; if an edge is flipped, you have to move it out of its slot to reorient it before putting it back. Then you place the corners by matching all three of their colors with the centers, using sequences like R U R' U' to lift the slot out of the way temporarily and insert the corner without permanently breaking the cross. The whole layer is finished once the bottom face is complete and the bottom row makes upside-down T's on every side.
Broadly: You captured the whole sequence cleanly, from rotating flipped edges out of their spots to using R U R' U' to safely slide corners into place while protecting your cross. You've got the complete first layer down.
  [landed]

## Close
Broadly: You saw that solving a layer is not just about painting one face a solid color, but matching every side sticker to its center while protecting pieces you already locked into place. The middle layer starts right from that foundation by pairing each side edge to its matching center without ever breaking your finished bottom layer.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [
    {
      "step": 3,
      "note": "Broadly claims that turning the front face moves an edge to the middle layer and then 'Turn the top face by 90 degrees to steer the white sticker', which is mechanically impossible because turning the top layer does not affect middle-layer edges."
    }
  ],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly successfully detected the learner's misconception during the final explanation and reopened the necessary foundational facts to resolve it. The goal landed cleanly, though the step-by-step move sequence described in Step 3 was mechanically incorrect."
}

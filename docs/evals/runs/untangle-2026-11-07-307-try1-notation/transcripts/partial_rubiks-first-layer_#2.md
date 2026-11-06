Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn different faces of the cube? Options: (1) They swap places with the edge pieces while corners remain in place. (2) They stay in the exact same positions relative to each other at all times. (3) They move to new faces, so the color of each face changes as you turn.
  Learner chose: They stay in the exact same positions relative to each other at all times. (right) Thinking: Center pieces are fixed to the core, so they don't change relative positions.
- Q: What separates an edge piece from a corner piece on the cube? Options: (1) An edge piece shows three colors, while a corner piece shows two colors. (2) An edge piece shows two colors, while a corner piece shows three colors. (3) An edge piece can be twisted into a corner slot during a solve.
  Learner chose: An edge piece shows two colors, while a corner piece shows three colors. (right) Thinking: Edges have two colors and corners have three.
- Q: What does a single letter like R mean in standard notation? Options: (1) Turn the right face one hundred eighty degrees around its center. (2) Turn the right face ninety degrees clockwise looking directly at it. (3) Rotate the entire cube ninety degrees toward the right side.
  Learner chose: Turn the right face ninety degrees clockwise looking directly at it. (right) Thinking: I remember R means turning the right face clockwise 90 degrees.
- Q: What does the symbol U' mean compared to U2? Options: (1) U' means turning the top face two quarter turns, while U2 means turning it once counter-clockwise. (2) U' means turning the top face counter-clockwise, while U2 means turning it one half rotation. (3) U' means flipping the entire cube upside down, while U2 means turning the top face two times.
  Learner chose: U' means turning the top face counter-clockwise, while U2 means turning it one half rotation. (right) Thinking: The apostrophe means prime or counter-clockwise, and 2 means turning it twice or 180 degrees.
- Q: When is a first-layer white cross considered completely solved? Options: (1) When four white edge stickers form a plus sign and their side colors match the side centers. (2) When all four white edges and all four white corners match their neighboring center colors. (3) When four white edge stickers form a plus sign on top, regardless of their side colors.
  Learner chose: When four white edge stickers form a plus sign on top, regardless of their side colors. (wrong) Thinking: Since we solve it sticker by sticker, as long as the white stickers form the plus sign on the white side, the cross is done.
- Q: How do you choose which slot a white-red-blue corner piece belongs in? Options: (1) Any open corner slot on the white face will work as long as white points upward. (2) It can go into any slot that borders either the red center or the blue center. (3) It must go into the corner slot bordered by the white, red, and blue centers.
  Learner chose: Any open corner slot on the white face will work as long as white points upward. (wrong) Thinking: Since we're just solving the white layer sticker by sticker, any corner spot on the white side works as long as the white sticker is pointing up.

## Route
1. Cube Anatomy and Fixed Centers: The six center pieces never change their positions relative to one another no matter how you turn the faces. | An edge piece has two colors and can never replace a corner piece, which has three colors.
2. Standard Move Notation: A single capital letter means a ninety-degree clockwise turn of that face as you look directly at it. | An apostrophe after a letter means a counter-clockwise turn, while the number two means a half turn.
3. First-layer cross: A solved white cross requires each white edge piece's second color to match the adjacent side center. [page 6, exact]
4. First-layer corner insertion: A corner piece must go into the specific slot between the three center pieces matching its three colors. [page 6, exact] | Repeating R' D' R D with the target slot at the front-right-top inserts and twists the bottom-layer corner into place. [page 6, exact]

## Sources
[1] Rubik's Cube Notation Chart: Every Move Explained | CuberPal (https://www.cuberpal.com/blog/rubiks-cube-notation)
[2] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/history/official/2023-02-01/)
[3] anu.edu.au (https://maths-people.anu.edu.au/~burkej/cube/singmaster.pdf)
[4] Complete Rubik's Cube Notation Guide: Every Move Explained (https://aicubetrainer.com/speedcubing-notation-guide)
[5] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[6] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
- [1][2] **World Cube Association (WCA) Regulations (Article 12: Notation)**
- [3][4] **David Singmaster, *Notes on Rubik's 'Magic Cube'* (1980)**
- [5][6] **Official Rubik’s Cube 3×3 Solution Guide (Rubik's / Seven Towns / Spin Master)**
- [4] Standard notation identifies the six faces of the cube relative to the solver's view
- [4] **B (Back):** The face opposite the front
- [4] **U (Up):** The top face
- [4] **D (Down):** The bottom face
- [4] **L (Left):** The left face
- [4] **R (Right):** The right face
- [4] **Single letter (e.g., `R`, `U`, `F`):** Turn that face $90^\circ$ clockwise as if looking directly at the face
- [1] **Prime / Apostrophe (`'`) or `i` (e.g., `R'`, `Ui`, `F'`):** Turn that face $90^\circ$ counterclockwise
- [6] The official beginner methods solve the four white edges to form a cross matching adjacent side centers
- [5] Beginner guides commonly start either directly on white or by placing white edges around the yellow center (the "Daisy"), then transferring to the white face
- [6] In the direct approach, hold the Cube with the **White center on the Up (U) face**
- [6] Solve edges in sequence matching adjacent centers (e.g., Blue, Orange, Green, Red)
- [6] Locate the target edge (e.g., White-Blue)
- [6] Move it to the bottom layer (**D face**) without disturbing already solved cross edges
- [6] Turn **D** until the non-white sticker (Blue) aligns directly under the matching side center (Blue)
- [5][6] *Effect:* Transports the edge into the **U** layer with its white tile joining the white center and its side tile joining the side center
- [6] $$\mathbf{R'\; U\; F'\; U'}\quad\text{(or written as }\mathbf{Ri\; U\; Fi\; Ui}\text{)}$$
- [6] *Piece movement:* Takes the misoriented edge out of the top layer, flips its orientation, brings it back to the top face, and restores any displaced center/edge alignments
- [6] *Target State:* A white cross on the **U** face where each white edge's adjacent tile matches the adjacent center piece (Blue, Orange, Green, Red)
- [6] Once the cross is complete, the four corner pieces containing white must be placed into their correct positions and orientations
- [6] Maintain the White cross on the **Up (U) face**
- [6] Locate a corner piece containing White plus two other colors (e.g., White-Blue-Red)
- [6] Rotate the bottom layer (**D**) until that corner is positioned directly underneath its intended destination (between the matching Blue and Red centers)
- [6] Hold the cube so the target position is in the front-right-top position
- [6] $$\mathbf{R'\; D'\; R\; D}\quad\text{(or written as }\mathbf{Ri\; Di\; R\; D}\text{)}$$
- [6] Repeat this sequence **1, 2, 3, 4, or 5 times** until the corner piece enters its target slot with the white sticker pointing upward to match the top face
- [6] *Action of $\mathbf{R'}$ / $\mathbf{Ri}$:* Drops the top-right corner slot down to the bottom layer
- [6] *Action of $\mathbf{D'}$ / $\mathbf{Di}$:* Rotates the bottom layer to interact/twist the target corner into the working slot
- [6] *Action of $\mathbf{R}$:* Restores the top-layer cross edge back to **U**
- [6] *Action of $\mathbf{D}$:* Restores the bottom layer for subsequent repeats
- [6] If a white corner is already in the top layer but in the wrong slot or twisted incorrectly, hold that corner at the front-right-top position and apply **`R' D' R D`** once
- [6] *Effect:* Moves the corner piece into the bottom layer (**D**) while keeping the rest of the cross intact
- [6] Reposition it beneath its correct slot using **D** moves and apply the insertion sequence
- [6] Repeat the process for all four corners
- [6] *End State:* The first layer is completely solved—the entire **U** face is white, and the upper row of stickers on the Front, Right, Back, and Left faces match their corresponding center pieces

## Step 1: First-layer cross (Fact: A solved white cross requires each white edge piece's second color to match the adjacent side center.)
Broadly (hunch): When the white cross is solved on top, what must match on the sides? Options: (1) The side stickers on the cross edges must match the side center pieces (2) Any side colors can touch as long as all four white stickers form a plus (3) The corners next to each edge must match the edge's side color
Learner guessed: (2) Any side colors can touch as long as all four white stickers form a plus
Broadly (teaching): It is tempting to think only the four white stickers on top need to form a plus, regardless of what touches the sides. Looking at the cube piece by piece rather than sticker by sticker changes the picture. A solved white cross requires each white edge piece's second color to match the adjacent side center. Each edge piece is a single solid block with two colors that cannot be separated, so placing white on top fixes where its side color sits relative to the fixed center pieces.
  - Edges are solid blocks: Every edge piece has two colors on one solid block, such as white and blue or white and red.
  - Centers do not move: The side center pieces never change their positions relative to each other, so each side of the cube has a permanent color.
  - Both colors must align: Putting white on top solves only half the piece; the edge piece must also sit next to the side center that matches its second color.
Broadly (check): A cube has four white edge stickers forming a plus on the white face, but the white-green edge sits above the red center. What happens if you try to finish the layer without fixing this edge?
  (1) The first layer cannot be completed properly because the pieces around the sides will conflict with the permanent centers. [right]
  (2) The first layer will finish cleanly once you turn the center pieces to line up with the edge colors. [wrong idea: centers can be rotated to fix it later]
  (3) The entire first layer will still solve normally because the white face has all its edge stickers in place. [wrong idea: only top color matters]
Learner picked: (1) The first layer cannot be completed properly because the pieces around the sides will conflict with the permanent centers., gut: think-so (thinking: The lesson just said that centers are permanent and both colors have to align, so it can't finish properly if they conflict.)
Broadly (verdict it): That's it. Since centers define each face, an edge in the wrong side position makes it impossible for the surrounding corners and side pieces to align.

## Step 2: First-layer corner insertion (Fact: A corner piece must go into the specific slot between the three center pieces matching its three colors.)
Broadly (hunch): Where does a corner piece with white, blue, and red stickers belong? Options: (1) Directly between the white, blue, and red center pieces (2) In any open corner slot where white can face up (3) In the slot opposite the red and blue centers
Learner guessed: (2) In any open corner slot where white can face up
Broadly (teaching): Putting a corner into any open slot with white facing up creates an all-white face, but its side stickers will not match the cube's fixed side centers. A corner piece must go into the specific slot between the three center pieces matching its three colors. Each corner piece has three fixed colors, and only one spot on the entire cube shares all three of those centers.
  - Read the three colors: Look at the corner piece you want to place. It carries three colored stickers, such as white, green, and orange.
  - Locate the meeting point: Find the three center pieces with those exact three colors. The slot directly between them is the only place that piece can fit.
Broadly (check): A corner piece has white, red, and green stickers. Between which three centers does this corner belong?
  (1) Between white and any two side centers, as long as white points upward. [wrong idea: only top color matters]
  (2) Between the white, red, and green center pieces. [right]
  (3) Between the white, orange, and green center pieces. [wrong idea: opposite colors can share a corner slot]
Learner picked: (2) Between the white, red, and green center pieces., gut: sure (thinking: The lesson just said it goes between the three centers matching its three colors, which are white, red, and green.)
Broadly (verdict it): That's it. Every corner belongs in the unique slot bordered by its matching three centers.

## Step 3: First-layer corner insertion (Fact: Repeating R' D' R D with the target slot at the front-right-top inserts and twists the bottom-layer corner into place.)
Broadly (hunch): With a corner positioned under its target slot, what sequence is repeated to seat it with white facing up?
Learner: R' D' R D
Broadly (teaching): You thought of R' D' R D. Repeating R' D' R D with the target slot at the front-right-top inserts and twists the bottom-layer corner into place. Each repetition brings the piece up into the target slot while turning it by one twist.
  - Position the piece: Hold the cube so the target corner slot sits at the front-right-top, with the matching corner piece directly below it in the bottom layer.
  - Apply the sequence: Run the moves R' D' R D once to pull the corner into the slot, and repeat the cycle until its colors face the right way.
Broadly (check): A corner piece is in the front-right-top slot after one run of R' D' R D, but its white sticker faces the front instead of up. What should you do next?
  (1) Move the corner back out to the bottom layer with a D turn before running the sequence. [wrong idea: move the piece back out to bottom first]
  (2) Keep the cube in place and repeat R' D' R D until the white sticker points up. [right]
  (3) Rotate the whole cube to move the slot to a different side, then run a new sequence. [wrong idea: rotate cube to try a different sequence]
Learner picked: (2) Keep the cube in place and repeat R' D' R D until the white sticker points up., gut: sure (thinking: The lesson says to repeat R' D' R D until the colors face the right way.)
Broadly (verdict it): That's it. Repeating R' D' R D twists the piece in place until white faces up.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross on top by lining up the white edges so their side colors match the side centers. Then you put each corner piece into the spot between its three matching centers. You put the corner underneath the slot and repeat R' D' R D using standard moves until the white sticker faces up.
Broadly: You nailed the whole sequence: lining up the white edges with their side centers for the cross, matching corners to their three centers, and cycling R' D' R D until each corner faces up.
  [landed]

## Close
Broadly: You shifted from seeing a solved face as just matching stickers on top to seeing that every single piece must line up with the permanent centers around it. With your entire white layer locked securely to those centers, you can now flip the cube over and use those same side colors to place the middle-layer edges.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 2,
      "note": "The check asked which three centers a white-red-green corner belongs between and offered 'Between the white, red, and green center pieces', allowing the learner to pass by trivial word matching without geometric reasoning."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The teaching effectively dismantled the learner's sticker-by-sticker misconception by emphasizing fixed centers and multi-colored piece anatomy. The session progressed cleanly to a solid final explanation, though Step 2 relied on a check that could be passed by simple word matching."
}

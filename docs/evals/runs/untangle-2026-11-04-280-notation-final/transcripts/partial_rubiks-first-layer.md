Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the center pieces when you turn the outer faces? Options: (1) Center pieces drift until the entire puzzle is scrambled. (2) Center pieces swap places with each other around the core. (3) Center pieces stay fixed opposite their matching colors.
  Learner chose: Center pieces stay fixed opposite their matching colors. (right) Thinking: I remember reading that centers don't move and stay fixed in place.
- Q: What does an apostrophe after a face letter mean in standard notation? Options: (1) Turn that face one quarter turn counterclockwise. (2) Turn that face a full half turn. (3) Turn the middle layer behind that face.
  Learner chose: Turn that face one quarter turn counterclockwise. (right) Thinking: I remember the apostrophe means prime, which is counterclockwise.
- Q: When is a white edge piece correctly placed in the white cross? Options: (1) When its white sticker touches the white center and its side sticker touches the matching side center. (2) When its white sticker sits on the white face, regardless of its second sticker. (3) When it connects directly to two matching corner pieces on the bottom layer.
  Learner chose: When its white sticker sits on the white face, regardless of its second sticker. (wrong) Thinking: Since we're doing the white cross, as long as the white sticker is on the white face, that sticker is solved.
- Q: How do you identify the correct slot for a white corner piece? Options: (1) Any open corner slot on the white face will work. (2) The slot directly below where the piece starts in the top layer. (3) The slot bordered by the three centers that share that corner's three colors.
  Learner chose: Any open corner slot on the white face will work. (wrong) Thinking: Since we're just solving the white face one sticker at a time, any open corner spot on the white side works as long as white is facing up.

## Route
1. Cube Anatomy and Notation: Center pieces never change their positions relative to each other. | An apostrophe after a face letter means turning that face counterclockwise.
2. The White Cross: A white edge piece is solved only when its white tile matches the white center and its second tile matches the adjacent side center. [page 6]
3. First Layer Corners: Each corner piece has three colors and belongs in the unique spot between the three centers sharing those exact colors. [page 3]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] World Cube Association Competition regulations (https://regulations.worldcubeassociation.org/history/files/regulations2010.html)
[3] mit.edu (https://web.mit.edu/sp.268/www/rubik.pdf)
[4] kenblackbox.com (https://www.kenblackbox.com/cube/solving/cubesolving.pdf)
[5] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
[6] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
- [1][2] **Source:** *World Cube Association Competition Regulations (Article 12: Notation)*
- [2] **F** = Front face
- [2] **B** = Back face
- [2] **R** = Right face
- [2] **L** = Left face
- [2] **U** = Upper face
- [2] **D** = Bottom face
- [2] **12a1 (Clockwise, 90 degrees):** `F`, `B`, `R`, `L`, `U`, `D`
- [2] **12a2 (Counter-clockwise, 90 degrees):** Denoted with an apostrophe (prime): `F'`, `B'`, `R'`, `L'`, `U'`, `D'`
- [3][4] **Source:** *SP.268: The Mathematics of the Rubik's Cube (Tom Davis / MIT Course Notes)*
- [3] Sides are defined as: `Front (F)`, `Right (R)`, `Down (D)`, `Up (U)`, `Left (L)`, `Back (B)`
- [3] `F` means to rotate the front face 90 degrees clockwise
- [3] A counter-clockwise rotation is denoted by lowercase letters or by adding a prime mark: `f` or `F'`
- [3] A 180-degree turn is denoted by adding a superscript 2 (`F²`) or a number 2 (`F2`)
- [3] **Centers:** 1 letter (e.g., `U`, `F`)
- [3] **Edges:** 2 letters (e.g., `UR`, `FL`)
- [3] **Corners:** 3 letters (e.g., `FUR`, `RUF`, `URF`, `ULB`), where the first letter denotes the specific face tile of the cubie being referenced
- [5][6] **Source:** *The Rubik’s Cube 3x3 Solution Guide*
- [6] The puzzle consists of three horizontal layers: **Top Layer**, **Middle Layer**, and **Bottom Layer**
- [6] Three piece types: 6 Center pieces (single fixed tile), 12 Edge pieces (two colored tiles), and 8 Corner pieces (three colored tiles)
- [6] Fixed face opposites: White is opposite Yellow, Blue is opposite Green, Orange is opposite Red
- [5][6] Solved intuitively by placing edge pieces so their colors match both the top center (White) and the adjacent vertical side centers (Blue, Orange, Green, Red)
- [3] Positions the 4 corner pieces matching the top face and two adjacent lateral center colors

## Step 1: The White Cross (Fact: A white edge piece is solved only when its white tile matches the white center and its second tile matches the adjacent side center.)
Broadly (hunch): When a white edge sits on the white face, what else must match for it to be solved? Options: (1) The side center beside it (2) The corners next to it (3) Nothing else needs to match
Learner guessed: (3) Nothing else needs to match
Broadly (teaching): If nothing else matches, the white face might look complete while the sides of that first layer remain scrambled. A white edge piece is solved only when its white tile matches the white center and its second tile matches the adjacent side center. Every edge piece is a single plastic block with two stickers that always travel together between two specific centers.
  - Look at the whole piece: An edge piece is not just one colored sticker; it is a single block with two fixed colors that never separate.
  - Check both neighbors: Because center pieces define the color of each face, an edge block sits directly between two center pieces.
  - Match both sides: For that block to be in its true home, its white side must line up with the white center while its side color lines up with that side's center.
Broadly (check): Suppose you place an edge with white and blue stickers so the white sticker sits next to the white center, but the blue sticker touches the red center. What is true about this edge?
  (1) The edge is in the wrong slot because its blue sticker does not match the red center. [right]
  (2) The edge is in the correct slot, but it needs to be flipped over in place. [wrong idea: twisting or flipping fixes neighboring center mismatches in place]
  (3) The edge is already solved because its white sticker aligns with the white center. [wrong idea: only the white side matters for first layer steps]
Learner picked: (1) The edge is in the wrong slot because its blue sticker does not match the red center., gut: think-so (thinking: The lesson just said both sides have to match the centers, so blue has to match the side center instead of red.)
Broadly (verdict it): That's it. Both colors of the edge piece must match the two centers it sits between.

## Step 2: First Layer Corners (Fact: Each corner piece has three colors and belongs in the unique spot between the three centers sharing those exact colors.)
Broadly (hunch): How do you know which corner slot a corner piece belongs in? Options: (1) Match all three of its colors to the three surrounding centers (2) Put it in any open slot on the matching top face (3) Line up two of its tiles with any two matching edges
Learner guessed: (1) Match all three of its colors to the three surrounding centers
Broadly (teaching): Matching all three of its colors to the three surrounding centers is spot on. Each corner piece has three colors and belongs in the unique spot between the three centers sharing those exact colors. Center pieces define the color of each face, so three meeting faces share only one matching corner spot.
  - Read the three stickers: Every corner piece has three distinct colored stickers on it.
  - Locate the matching face centers: Because the centers never move relative to each other, exactly one spot on the cube touches all three of those colors.
Broadly (check): You hold a corner piece with white, green, and red stickers. Which slot does it belong in?
  (1) The slot between the white, green, and orange centers. [wrong idea: only matching one adjacent side center]
  (2) Any corner spot touching the white center. [wrong idea: any slot on the face works]
  (3) The unique slot between the white, green, and red centers. [right]
Learner picked: (3) The unique slot between the white, green, and red centers., gut: sure (thinking: The text just said it goes in the unique spot between the centers sharing those exact colors.)
Broadly (verdict it): That is it. That single slot is the only place where all three colors match their centers.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you make the white cross by lining up the edge pieces so both colors match the white center and the side centers. Then you put the corners into the unique spots between their three matching centers using standard turns. Once a piece is in its spot, you don't touch it again.
Broadly: You clearly caught how the cross edges must match both centers before placing each corner between its three matching center colors. You have tied the foundational cross directly into finishing the corners.
  [landed]

## Close
Broadly: You saw that solving a piece on the first layer means matching every one of its colors to its surrounding centers, not just getting white onto the white face. With the entire first layer solved and locked to its matching centers, you will flip the cube upside down to place the edges of the middle layer.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session clearly taught piece placement relative to fixed centers, resolving the learner's initial misconception about sticker-by-sticker solving. The learner accurately applied the rules on both checks and synthesized the two main concepts in their final explanation."
}

Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What determines which color a solved face must become? Options: (1) The color showing on the majority of edge pieces on that face. (2) The choice of whichever corner piece you put into place first. (3) The single fixed center piece located in the middle of that face.
  Learner chose: The single fixed center piece located in the middle of that face. (right) Thinking: The center piece never moves, so that tells you what color the face is supposed to be.
- Q: What does an apostrophe mark on a move letter signify? Options: (1) Turn that face one quarter turn counter-clockwise. (2) Turn the face directly opposite to that face clockwise. (3) Turn that face two full quarter turns instead of one.
  Learner chose: Turn that face one quarter turn counter-clockwise. (right) Thinking: The apostrophe means prime, which is counter-clockwise.
- Q: When is an edge piece considered properly placed in the first layer cross? Options: (1) When its white sticker matches the white center, regardless of side colors. (2) When its side colors line up neatly with the corner pieces next to it. (3) When its colors match both the bottom center and the adjacent side center.
  Learner chose: When its white sticker matches the white center, regardless of side colors. (wrong) Thinking: Since you solve it one sticker at a time, once the white sticker connects to the white center, that edge piece is solved and doesn't need to move.
- Q: Where must a corner piece with white, red, and blue stickers go? Options: (1) Between any two faces as long as the white sticker rests on the white face. (2) Across from the white center between the orange and green faces. (3) Directly between the white, red, and blue center pieces.
  Learner chose: Between any two faces as long as the white sticker rests on the white face. (wrong) Thinking: As long as the white sticker is on the white face, that sticker is solved and stays there.

## Route
1. Notation and cube anatomy: Center pieces never move relative to each other and define the final color of each face. | A letter followed by an apostrophe means a counter-clockwise quarter turn looking directly at that face.
2. The first layer cross: A white edge piece is properly placed only when its white sticker matches the white center and its side sticker matches the neighboring center. [page 4, exact] | Turning a matched side face 180 degrees moves a white edge directly into position on the bottom face. [page 2, exact]
3. First layer corners: A corner piece belongs between the three centers whose colors match all three of its stickers. [page 4, exact] | Turning the top face until a corner sits directly above its destination slot sets it up to drop into the bottom layer. [page 3, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] Meep. (https://meep.cubing.net/wcanotation.html)
[3] mit.edu (https://web.mit.edu/sp.268/www/rubik.pdf)
[4] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
[5] Client Challenge (https://www.scribd.com/document/688288777/Rubik-s-Cube-Move-Notations-Explanation-Rubiksplace-com)
[6] website-files.com (https://cdn.prod.website-files.com/6a60d3f468ef7bcb557441c1/6ab13a8a81eca35c7ab17e5d_26_RUBIKS_SolveGuide_8.5x14_ONLINE.pdf)
- [1][2] ### Source 1: *World Cube Association Regulations* (Article 12: Notation) & Standard WCA Notation Reference
- [2][3] `F` = Front face
- [2][3] `B` = Back face
- [2][3] `U` = Up face (Top)
- [2][3] `D` = Down face (Bottom)
- [2][3] `L` = Left face
- [2][3] `R` = Right face
- [2][3][4] **Plain Letter (e.g., `F`, `R`, `U`):** Rotate that face 90 degrees clockwise relative to looking directly at that face
- [2][3][4] **Apostrophe / Prime / Inverted (e.g., `F'`, `R'`, `U'`, or historically `Fi`, `Ri`, `Ui`):** Rotate that face 90 degrees counter-clockwise
- [2][3][5] **Number 2 (e.g., `F2`, `R2`, `U2`):** Rotate that face 180 degrees (in either direction)
- [2][5] `x`, `y`, `z` rotate the entire puzzle 90° clockwise along the axes corresponding to `R`, `U`, and `F` moves respectively
- [2] Apostrophe denotes counter-clockwise
- [3] ### Source 2: MIT Mathematics / Group Theory Rubik's Analysis (Davis, 2009)
- [3][6] **Center cubies:** 1 face color; fixed in relation to the core and define the solved color of each face
- [3][6] **Edge cubies:** 2 face colors (12 edges total); named by the two faces they bridge (e.g., `UF`, `UR`, `FR`)
- [3][6] **Corner cubies:** 3 face colors (8 corners total); named by the three faces they touch (e.g., `URF`, `ULB`)
- [3][6] Single-face moves operate strictly as permutations on cycles of 4 edge cubies and 4 corner cubies while keeping center cubies in fixed relative orientation
- [4] The guides define solving the White layer first
- [4] **Goal State:** Four white edge pieces placed on the designated face such that the white sticker is aligned with the white center, and the edge piece’s second color matches its adjacent side center piece
- [6] **Daisy Setup (Intermediate Stage in Official Guides):** Place 4 white edge pieces around the yellow center on the `U` face
- [2][3] Turn that matched face 180 degrees using **`F2`** (or `R2`, `L2`, `B2` depending on the matching face)
- [4] **Goal State:** All four white corner pieces correctly permuted and oriented between their matching adjacent lateral centers, completing the entire first layer
- [3] Rotate `U` until the corner piece is directly above its target bottom-layer slot (positioned at the **`URF`** slot)

## Step 1: The first layer cross (Fact: A white edge piece is properly placed only when its white sticker matches the white center and its side sticker matches the neighboring center.)
Broadly (hunch): When a white edge touches the white center, what else has to match for that piece to be solved? Options: (1) The side center piece next to it (2) The corner pieces next to it (3) Nothing else on that piece
Learner guessed: (3) Nothing else on that piece
Broadly (teaching): Matching just the white sticker is tempting because the white face starts coming together. But every edge piece has two stickers that move as one solid block. A white edge piece is properly placed only when its white sticker matches the white center and its side sticker matches the neighboring center. An edge piece is one rigid piece with two colors, so it sits between two centers and must line up with both.
  - Look at the whole piece: An edge piece always carries two stickers, never just one.
  - Check both neighbors: The edge sits directly between two faces. Its white sticker touches the white center, and its other sticker rests against the face next door.
  - Confirm the alignment: If the side sticker does not match that neighboring center, the edge is in the wrong slot even if the white sticker looks right.
Broadly (check): A white edge piece is on the bottom face with its white sticker touching the white center. Its side sticker does not match the neighboring center. What must happen to this edge piece?
  (1) It must move to a different slot so both of its stickers match their centers. [right]
  (2) It can stay in that same slot and just be turned so the side sticker matches. [wrong idea: an edge can be twisted or flipped in place to fix a side mismatch]
  (3) It should stay right where it is because its white sticker is already solved. [wrong idea: matching bottom color only is sufficient]
Learner picked: (1) It must move to a different slot so both of its stickers match their centers., gut: think-so (thinking: The text said both of its stickers have to match their centers, so it has to move to a different slot.)
Broadly (verdict it): Both stickers belong to one piece, so it must travel to where both neighboring centers match.

## Step 2: The first layer cross (Fact: Turning a matched side face 180 degrees moves a white edge directly into position on the bottom face.)
Broadly (hunch): When a white edge on top lines up with its matching side center, how far do you turn that side face to bring it to the bottom? Options: (1) A quarter turn (2) A half turn (3) A full three-quarter turn
Learner guessed: (2) A half turn
Broadly (teaching): A half turn puts the piece right on the bottom face. Turning a matched side face 180 degrees moves a white edge directly into position on the bottom face. A 180-degree turn sweeps an edge from the top layer straight to the bottom layer while keeping its side sticker aligned with that side center.
  - Line up the side sticker: First turn the top face until the edge piece's side sticker matches the side center.
  - Send it to the bottom: Turn that matched side face 180 degrees to sweep the white sticker down to the bottom face.
Broadly (check): A white edge sits in the top layer. Its side sticker matches its side center. What move sends this piece to the bottom face without breaking that side match?
  (1) Turn the matched side face 90 degrees. [wrong idea: a single quarter turn is enough to reach the opposite layer]
  (2) Turn the top face 180 degrees. [wrong idea: turning the top face moves pieces between layers]
  (3) Turn the matched side face 180 degrees. [right]
Learner picked: (3) Turn the matched side face 180 degrees., gut: sure (thinking: The lesson just said turning the matched side face 180 degrees moves it directly to the bottom face.)
Broadly (verdict it): That's it. A 180-degree turn carries the edge directly from the top face to the bottom face.

## Step 3: First layer corners (Fact: A corner piece belongs between the three centers whose colors match all three of its stickers.)
Broadly (hunch): Where does a corner piece with white, red, and blue stickers need to end up? Options: (1) Between the white, red, and blue centers (2) In any open slot on the white face (3) Between any two matching side colors
Learner guessed: (1) Between the white, red, and blue centers
Broadly (teaching): A corner piece with white, red, and blue stickers belongs between the white, red, and blue centers. A corner piece belongs between the three centers whose colors match all three of its stickers. Each corner piece has three colored stickers, so all three adjoining faces must match those exact colors for the piece to be in the right spot.
  - Check every sticker on the corner piece: Every corner piece has three stickers, and none of those colors can be ignored.
  - Find the three matching center pieces: Look around the cube for the three fixed centers that share those three exact colors.
Broadly (check): A corner piece has white, green, and orange stickers. It sits in the bottom layer with its white sticker facing down, between the white, red, and green centers. What is true about this piece?
  (1) It is in the right place because its white sticker faces the white center. [wrong idea: matching one or two colors is sufficient]
  (2) It is in the wrong place because its orange sticker does not match the red center. [right]
  (3) It is in the right place because its green sticker matches the green center. [wrong idea: only side colors matter once on bottom]
Learner picked: (2) It is in the wrong place because its orange sticker does not match the red center., gut: think-so (thinking: The lesson says all three colors have to match their centers, so if orange doesn't match red it's in the wrong place.)
Broadly (verdict it): That's it. A corner piece only belongs between the three centers that share all three of its colors.

## Step 4: First layer corners (Fact: Turning the top face until a corner sits directly above its destination slot sets it up to drop into the bottom layer.)
Broadly (hunch): Where do you position a bottom-layer corner piece on the top layer before solving it down? Options: (1) Directly above its matching slot (2) Opposite from its matching slot (3) Directly above any empty slot
Learner guessed: (1) Directly above its matching slot
Broadly (teaching): Positioning the corner directly above its matching slot prepares it to go in. Turning the top face until a corner sits directly above its destination slot sets it up to drop into the bottom layer. Lining up the corner above its destination slot ensures it enters between its matching centers when lowered.
  - Identify the destination: Find the bottom slot flanked by the three centers matching your corner's stickers.
  - Rotate the top face: Turn the top face until that corner piece sits straight over that destination slot.
Broadly (check): A corner piece has white, red, and green stickers and rests in the top layer. The bottom face is white. What position must this piece reach before dropping it into the bottom layer?
  (1) Directly above the slot on the opposite side of the cube from the red and green centers. [wrong idea: aligning side sticker with opposite center instead of direct column]
  (2) Directly above any slot that contains an unsolved bottom corner. [wrong idea: any top layer corner position works before dropping]
  (3) Directly above the slot between the white, red, and green centers. [right]
Learner picked: (3) Directly above the slot between the white, red, and green centers., gut: sure (thinking: The text says to put it directly above its destination slot between its matching centers, which are white, red, and green.)
Broadly (verdict it): That is it. Placing it right above the matching red and green centers prepares it to drop into the correct home.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross by lining up the side stickers of white edges with their side centers and doing 180 degree turns to send them down. Then for corners, you match all three colors by putting the corner piece on top directly above its matching slot between the right centers and dropping it in.
Broadly: You've got both parts of the first layer clear, from matching edges to their side centers for 180-degree turns to lining up three-color corners directly above their slots before dropping them down. That connects every piece of the solve neatly.
  [landed]

## Close
Broadly: You shifted from placing single stickers to tracking entire pieces by all their neighboring centers at once. The middle layer begins by positioning edge pieces in the top layer directly above their matching side centers, using that same alignment habit.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 2,
      "note": "The check could be passed by simply repeating the teaching's exact phrase \"Turn that matched side face 180 degrees\" without requiring any independent deduction or application."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly successfully shifted the learner from a sticker-by-sticker misconception to treating pieces as rigid units across both edges and corners. While Step 2's check accepted a verbatim echo of the text, the learner demonstrated complete understanding in their final explanation."
}

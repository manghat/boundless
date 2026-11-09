Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What determines which color belongs on a face of the cube? Options: (1) The color of the corner pieces currently on that face. (2) The color of the single center piece fixed in the middle of that face. (3) The color shared by the majority of edge pieces around that face.
  Learner chose: The color of the single center piece fixed in the middle of that face. (right) Thinking: The center piece doesn't move around, so that tells you what color the side is.
- Q: What does an apostrophe mark next to a face letter mean in standard notation? Options: (1) Turn the middle slice directly behind that face clockwise. (2) Turn that face two full quarter-turns in either direction. (3) Turn that face one quarter-turn counterclockwise.
  Learner chose: Turn that face one quarter-turn counterclockwise. (right) Thinking: The apostrophe means prime, which is turning counterclockwise.
- Q: When is an edge piece of the base cross properly solved? Options: (1) When both of its colors match the colors of the nearest corner piece. (2) When its colors match both the base center and the adjacent side center. (3) When its base color simply faces the same direction as the base center.
  Learner chose: When its base color simply faces the same direction as the base center. (wrong) Thinking: As long as the sticker matching the base center color is in place, that piece is solved.
- Q: Where must a corner piece sit before you insert it into the first layer? Options: (1) Between two already solved edge pieces regardless of center colors. (2) In any corner slot on the layer directly opposite the base face. (3) Directly aligned with the three center pieces matching its three colors.
  Learner chose: Directly aligned with the three center pieces matching its three colors. (right) Thinking: You want it lined up with the colors it matches so it goes straight in and doesn't have to move again.
- Q: What happens when you repeat the four-move corner sequence on a corner already in its correct slot but twisted wrong? Options: (1) It swaps the adjacent center pieces while keeping the corner in place. (2) It twists the corner in place while preserving the rest of the solved cross edges. (3) It moves the corner piece out to the far side of the cube without changing its twist.
  Learner chose: It twists the corner in place while preserving the rest of the solved cross edges. (right) Thinking: The sequence should twist the corner piece until it matches right, without messing up the edges that are already solved.

## Route
1. Notation and cube anatomy: Center pieces never move relative to each other and define the solved color of each face. | A letter with an apostrophe means turning that face counterclockwise instead of clockwise.
2. First-layer corners: A first-layer corner belongs between the three centers matching all three of its sticker colors. | Repeating a standard four-move trigger cycles a corner piece into its slot until its base color faces correctly.
3. White cross edges: A white cross edge is fully solved only when its white sticker matches the white center and its second sticker matches the side center next to it. [page 4, exact] | Turning an opposite or top layer brings the non-white sticker over its matching side center so a half-turn inserts the edge correctly into the cross. [page 6, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/history/official/2022-01-01/)
[3] mit.edu (https://web.mit.edu/sp.268/www/rubik.pdf)
[4] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[5] How to Solve a Rubik's Cube: Beginner's Method (7 Steps) (https://www.cubelelo.com/blogs/cubing/how-to-solve-a-rubiks-cube-beginners-method)
[6] How to Solve a Rubik's Cube Easy Beginner Method (https://www.kevingittemeier.com/how-to-solve-rubiks-cube-easy/)
- [1][2] The following notes draw from standard authoritative references: the official **World Cube Association (WCA) Regulations (Article 12: Notation)**
- [3] The following notes draw from standard authoritative references: the official **World Cube Association (WCA) Regulations (Article 12: Notation)** and well-established university reference guides, including the MIT course paper *The Mathematics of the Rubik's Cube* (SP.268)
- [4] The following notes draw from standard authoritative references: the official **World Cube Association (WCA) Regulations (Article 12: Notation)** and well-established university reference guides, including the MIT course paper *The Mathematics of the Rubik's Cube* (SP.268) and the widely circulated instructional guide *How to Solve the Rubik's Cube* by Shelley Chang (curated/appropriated by Lucas Garron, Stanford/WCA community)
- [3] The faces are designated relative to orientation
- [3] **F**: Front face
- [3] **B**: Back face
- [3] **L**: Left face
- [3] **R**: Right face
- [3] **U**: Up (top) face
- [5] **D**: Down (bottom) face
- [4] **Letter alone (e.g., F, R, U, D, L, B):** A 90-degree clockwise turn with respect to the center of that face
- [4] **Letter with an apostrophe (prime) (e.g., F', R', U', D'):** A 90-degree counter-clockwise turn
- [4] **Letter followed by 2 (e.g., F2, R2, U2):** A 180-degree turn (2 quarter turns)
- [4] Standard layer-by-layer methods solve the first layer in two distinct sub-steps: **Part 1: First Layer Edges (The Cross)** and **Part 2: First Layer Corners**
- [4] **Goal State:** Form a cross (conventionally white) on the chosen first-layer face
- [4] Every white edge piece has two stickers; the second sticker must match the color of the adjacent side center piece
- [4] **Identify the pieces:** Locate the four edge pieces containing the white sticker
- [6] Move edges into the layer directly opposite or bring them to the top layer around the center
- [4][6] Align the adjacent non-white sticker with its matching lateral center piece
- [6] Rotate that lateral face by 180 degrees (e.g., `F2` or `R2`) to insert the edge into the first layer
- [4] **State after Part 1:** Four edge pieces are correctly permuted and oriented around the white center piece, matching all four adjoining side center colors
- [4] The cube is then turned so that this white cross rests on the bottom (**D face**) for corner insertion
- [4] **Goal State:** Place and orient the four corner pieces belonging to the bottom white layer, leaving the entire first layer solved
- [4][5] Identify a corner piece with a white sticker (each corner has three stickers: white plus two side colors)
- [4] Turn the top layer (`U`) until that corner piece sits directly above the slot where it belongs (between the two centers matching its other two colors)
- [4] Hold the cube so this corner piece is in the **UFR** (Up-Front-Right) position, directly above the **DFR** (Down-Front-Right) target slot
- [4] *Move:* `R U R'`
- [4] *Move:* `F' U' F`
- [4] *Move Sequence:* `R U2 R'` (or `F' U2 F`)
- [4] *What it does:* Re-orients the corner sticker so that white is no longer pointing up, reducing it to either Case A or Case B
- [4] After this sequence, re-align the corner over the target slot with `U` moves and apply Case A or Case B
- [4] *Action:* Replace it by bringing a different piece down using `R U R'` (or `F' U' F`)
- [4] *What it does:* Lifts the trapped white corner up into the top layer without disturbing the cross edges already in place
- [4] Once in the top layer, handle it using Case A, B, or C
- [4] **Completion State:** Repeat the process for all four corners until the white face is entirely solved and the lateral stickers of all four corners match their corresponding center faces, completing the entire first layer

## Step 1: White cross edges (Fact: A white cross edge is fully solved only when its white sticker matches the white center and its second sticker matches the side center next to it.)
Broadly (hunch): When a white edge piece sits next to the white center, what else needs to match for that edge to be solved? Options: (1) The side center color right next to it (2) The corner pieces on either side of it (3) Nothing else, as long as white faces white
Learner guessed: (3) Nothing else, as long as white faces white
Broadly (teaching): It feels like having white face white should be enough to finish that edge. But because every edge piece carries two colors, matching white on one face is only half the job. A white cross edge is fully solved only when its white sticker matches the white center and its second sticker matches the side center next to it. Every edge piece connects two adjacent faces, so it must fit both fixed center colors at the same time to be in its true place.
  - Edges have two stickers: Every edge piece on a cube holds exactly two colors and sits between two faces.
  - Centers define the faces: The white center marks the white face, while the neighboring center marks the side face.
  - Both stickers must align: If the white sticker meets the white center but the side sticker does not match the side center next to it, the edge is in the wrong slot.
Broadly (check): A white-blue edge sits on the white face with its white sticker touching the white center, but its other sticker touches the red center. What does this mean for that piece?
  (1) The edge piece is in the wrong slot because its blue sticker does not match the red center. [right]
  (2) The edge piece is solved because the red center can turn to become the blue face. [wrong idea: Centers can be swapped to fix the edge]
  (3) The edge piece is solved because its white sticker already aligns with the white center. [wrong idea: White face alone solves the piece]
Learner picked: (1) The edge piece is in the wrong slot because its blue sticker does not match the red center., gut: think-so (thinking: The text said if the side sticker does not match the side center next to it, the edge is in the wrong slot.)
Broadly (verdict it): That's it. An edge is only solved when both of its stickers match their adjacent centers.

## Step 2: White cross edges (Fact: Turning an opposite or top layer brings the non-white sticker over its matching side center so a half-turn inserts the edge correctly into the cross.)
Broadly (hunch): Once a white edge's side sticker matches its side center in the top layer, how do you drop it into the bottom cross? Options: (1) Turn that side face 180 degrees (2) Turn the top face 180 degrees (3) Turn the bottom face 90 degrees
Learner guessed: (1) Turn that side face 180 degrees
Broadly (teaching): Turning that side face 180 degrees does the job once the side sticker is lined up. Turning an opposite or top layer brings the non-white sticker over its matching side center so a half-turn inserts the edge correctly into the cross. A half-turn flips the edge directly into the cross while keeping its side color locked with the matching side center.
  - Line up the side color: Turn the top layer until the non-white sticker sits right over the center of the same color.
  - Insert the edge: Give that side face a half-turn to flip the edge down into the white layer.
Broadly (check): A white-green edge is in the top layer. Its green sticker does not match the red center beneath it. What happens if you do a half-turn of that red face right away?
  (1) The edge lands in the cross misaligned. [right]
  (2) The edge lands solved beside the red center. [wrong idea: Turning the face automatically solves the piece]
  (3) The white sticker fails to reach the base. [wrong idea: White center will not accept the edge]
Learner picked: (1) The edge lands in the cross misaligned., gut: think-so (thinking: The green sticker has to match the center first or it will be misaligned.)
Broadly (verdict it): The white sticker reaches the cross, but the green sticker touches the red center instead of green.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross by lining up the edge piece's side color with its side center, then turning that face halfway to put it by the white center so both colors match. Then you put the white corners into the right spots between the three matching centers using standard moves until they fit.
Broadly: You've got how lining up the side center first lets a half-turn lock each cross edge into place with both colors matching, and how the corners then go between their three centers. That pulls the whole first layer together cleanly.
  [landed]

## Close
Broadly: You saw that every edge belongs to two centers at once, so matching just the white face is only half the job. Building the middle layer starts from that exact same rule: every edge piece has two colors that must match both adjacent centers before you lock it in.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session targeted the learner's specific gap around edge alignment directly and effectively. The learner grasped both cross construction and corner placement, successfully explaining the full first-layer process in their own words."
}

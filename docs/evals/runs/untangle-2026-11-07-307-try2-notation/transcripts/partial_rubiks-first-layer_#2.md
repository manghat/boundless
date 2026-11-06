Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What does a single letter turn like U mean you should do? Options: (1) Turn the top face counter-clockwise as if looking straight down at it. (2) Turn the top face clockwise while keeping your eyes fixed on the front face. (3) Turn the top face clockwise as if you were looking straight down at it.
  Learner chose: Turn the top face clockwise as if you were looking straight down at it. (right) Thinking: U means up face clockwise, like looking right at a clock on that face.
- Q: What determines which color belongs on a fully solved face? Options: (1) The color of the center piece on that face. (2) The colors on the corner pieces currently on that face. (3) Whichever color appears most often across that face.
  Learner chose: The color of the center piece on that face. (right) Thinking: The center piece never moves relative to the other centers, so it tells you what color that whole side should be.
- Q: When is an edge piece on the white cross considered correctly placed? Options: (1) Its side sticker matches the corner piece sitting next to it. (2) Its white sticker matches the white center and its side sticker matches the side center. (3) Its white sticker matches the white center, regardless of the side sticker.
  Learner chose: Its white sticker matches the white center, regardless of the side sticker. (wrong) Thinking: Since you solve it one sticker at a time, getting the white sticker lined up with the white center means that part is solved and shouldn't matter about the side yet.
- Q: How do you identify the exact spot where a specific corner piece belongs? Options: (1) Find the spot surrounded by the three centers that share all three of the corner's colors. (2) Find a spot between two other corners that already have their bottom colors aligned. (3) Find any spot that shares the bottom center's color and at least one adjacent edge color.
  Learner chose: Find the spot surrounded by the three centers that share all three of the corner's colors. (right) Thinking: A corner has three colors, so it has to go where those three center colors meet.
- Q: Why do standard corner insertion sequences lift an edge out of the cross before putting it back? Options: (1) They twist the corner piece in place without moving it out of its slot. (2) They intentionally break the cross so you can reorient the centers. (3) They bring the slot up to grab the corner and then drop it back down to protect the cross.
  Learner chose: I don't know Thinking: I thought solved pieces shouldn't have to move again, so I don't really get why you'd move an edge out of the cross.

## Route
1. Faces and Basic Notation: A face turn letter without an apostrophe means turning that face clockwise while looking straight at that face. | Center pieces never change their positions relative to one another regardless of turns.
2. The First-Layer Cross: A cross edge is correctly solved only when its white sticker matches the white center and its side sticker matches the adjacent lateral center. [page 4, exact] | The move sequence F U' R U orients a flipped cross edge into position without permanently disrupting already solved cross pieces. [page 6, exact]
3. First-Layer Corners: Performing R' D' R moves an incorrectly trapped corner into the bottom layer while preserving the rest of the solved cross. [page 4, exact]

## Sources
[1] thejokerhouse.com (https://thejokerhouse.com/en/content/104-rubiks-cube-notation)
[2] Notation | Cubing History (https://www.cubinghistory.com/3x3/3x3Notation)
[3] World Cube Association (https://www.worldcubeassociation.org/)
[4] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[5] How to Solve a Rubik's Cube: Beginner's Method Step by Step (https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/)
[6] Step 1: First Layer Edges (https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/step-1-first-layer-edges/)
- [1][2][3] **David Singmaster / *Notes on Rubik’s “Magic Cube”* (1979) & Cubing History / WCA Standards:** Defines the standard outer-layer turn notation (Singmaster notation)
- [4] **Official Rubik’s Brand Solve Guide (*rubiks.com*):** Official beginner solution structure, definitions of piece anatomy, orientation rules, and fundamental trigger mechanics
- [5][6] **Ruwix Beginner Layer-by-Layer Guide:** Standardized algorithmic beginner breakdown detailing state transitions, exact move sequences, and piece manipulations for the first layer
- [1][2] The standard outer-turn notation defines rotations around the six faces
- [1] **U** = Up face
- [1] **D** = Down face
- [1] **F** = Front face
- [1] **B** = Back face
- [1] **L** = Left face
- [1] **R** = Right face
- [1] A single capital letter (e.g., **R**, **U**, **F**) indicates a **90-degree clockwise** turn looking directly at that specific face
- [1] A letter followed by an apostrophe or "prime" (e.g., **R'**, **U'**, **F'**) indicates a **90-degree counterclockwise** turn
- [1] A letter followed by the number 2 (e.g., **R2**, **U2**, **F2**) indicates a **180-degree double turn** (half-turn)
- [5] Solving the first layer is split strictly into two consecutive stages: **Stage 1: The White Cross (First-Layer Edges)** followed by **Stage 2: The White Corners**
- [4][6] **Goal State:** Form a white cross on the target face (traditionally White) where every white edge piece is not only oriented with white facing the base/top, but also permuted so its adjacent side sticker matches the lateral center piece (e.g., White-Red edge matches White center and Red center)
- [6] **Invariant:** Center pieces never swap positions relative to each other; they determine the color of each face
- [4] *State:* White edge is on the opposite face (e.g., U) with its non-white sticker matching the adjacent lateral center
- [4] *Action:* Turn that lateral face 180 degrees (e.g., **F2**)
- [4] *Effect on State:* Transits the edge piece directly into the target layer; pairs the white sticker with the white center while preserving the lateral center match
- [6] *State:* Three cross edges are in place; the fourth edge is at the target layer position but flipped/inverted (wrong orientation)
- [6] *Sequence:* **F U' R U**
- [6] **F**: Moves the incorrectly oriented edge into the equator/middle slice
- [6] **U'**: Rotates the top layer to bring the target/empty slot over the insertion point
- [6] **R**: Brings the edge up into the top layer in the correct orientation
- [6] **U**: Realigns the top layer, restoring previously placed cross pieces to their matching lateral centers
- [6] *Sequence:* **F' U' R U**
- [6] *Effect on State:* Combines a quarter-turn offset to unseat the edge followed by an insertion cycle, properly orienting the white edge into the cross without permanently misaligning established edges
- [5] **Starting State:** The cross is fully intact
- [4] The target corner pieces have three colors (White and two adjacent lateral colors)
- [4] **Setup Rule:** Rotate the opposite layer until the target corner sits directly in the vertical column of its intended solved position (between the two matching lateral centers)
- [4] *Sequence:* Perform **R' D' R** (or an official Right Trigger sequence) once
- [4] *Effect on State:* Ejects the trapped corner piece into the opposite layer without breaking the remaining solved pieces, enabling setup under the correct target column

## Step 1: The First-Layer Cross (Fact: A cross edge is correctly solved only when its white sticker matches the white center and its side sticker matches the adjacent lateral center.)
Broadly (hunch): When you put a white edge piece next to the white center, what else needs to match for it to count as solved? Options: (1) Nothing else needs to match yet (2) The edge's side sticker must match the side center (3) The corners next to it must match
Learner guessed: (1) Nothing else needs to match yet
Broadly (teaching): It is tempting to think nothing else needs to match once the white sticker joins the white center. But because every edge piece has two colored stickers locked together on one piece of plastic, treating it as just one sticker will run you into trouble. A cross edge is correctly solved only when its white sticker matches the white center and its side sticker matches the adjacent lateral center. An edge piece has two inseparable colors, so placing it requires lining up both of those colors with the centers they belong to.
  - Edges have two colors: Every edge piece is a single solid block with two stickers that can never be separated.
  - Centers are fixed anchors: The white center sits next to four side centers—like red, blue, orange, and green—which never move relative to each other.
  - Both colors must align: If an edge's white sticker meets the white center while its other color touches the wrong side center, that edge is in the wrong slot.
Broadly (check): Suppose the white-and-red edge piece sits next to the white center, but its red sticker touches the blue center. What does this mean for that piece?
  (1) The piece is solved because you can rotate the side centers later to match the red sticker. [wrong idea: The centers can be rotated later to fix mismatched side colors]
  (2) The piece is not solved because its red sticker does not match the adjacent red center. [right]
  (3) The piece is solved because its white sticker already aligns with the white center. [wrong idea: Only the base face color needs to match]
Learner picked: (2) The piece is not solved because its red sticker does not match the adjacent red center., gut: think-so (thinking: The lesson just said both colors have to match their centers, so if red is touching blue it's not solved.)
Broadly (verdict it): That's it. An edge is only solved when both of its stickers match their adjacent centers.

## Step 2: The First-Layer Cross (Fact: The move sequence F U' R U orients a flipped cross edge into position without permanently disrupting already solved cross pieces.)
Broadly (hunch): If a cross edge is in the right place but flipped upside down, how do you fix it without losing your other cross pieces? Options: (1) Turn it away to a middle layer, adjust the top, and slot it back in (2) Force-twist the single edge piece in place (3) Take apart all previous cross edges and rebuild them
Learner guessed: (1) Turn it away to a middle layer, adjust the top, and slot it back in
Broadly (teaching): Turning the edge away into a middle position, adjusting, and slotting it back in is exactly the path that works. The move sequence F U' R U orients a flipped cross edge into position without permanently disrupting already solved cross pieces. Each move takes the edge out along a different plane and brings the top layer back to its original alignment at the end.
  - Displace the flipped edge: Turning F swings the flipped edge into the middle layer on the right side.
  - Position and insert: Turning U' prepares an open slot at the top, and turning R swings the edge up so its colors line up correctly.
Broadly (check): After performing F U' R to fix a flipped edge, why must you finish with U?
  (1) It locks the edge piece permanently into the top center so subsequent face turns cannot move it. [wrong idea: The final move locks the edge so future face turns cannot move it]
  (2) It restores the top layer so the rest of the solved cross pieces line back up with their centers. [right]
  (3) It flips the target edge piece so its white sticker faces outward. [wrong idea: The final move flips the target edge piece]
Learner picked: (2) It restores the top layer so the rest of the solved cross pieces line back up with their centers., gut: think-so (thinking: The text mentioned bringing the top layer back to its original alignment at the end without permanently disrupting solved pieces.)
Broadly (verdict it): That's it. U' moved the top layer temporarily to receive the edge, so U reverses that offset.

## Step 3: First-Layer Corners (Fact: Performing R' D' R moves an incorrectly trapped corner into the bottom layer while preserving the rest of the solved cross.)
Broadly (hunch): What happens to a stuck corner piece when you perform R' D' R? Options: (1) It drops down into the bottom layer without breaking the cross (2) It flips in place inside the top layer (3) It locks the entire right side from turning
Learner guessed: (1) It drops down into the bottom layer without breaking the cross
Broadly (teaching): You expect the stuck corner to drop into the bottom layer without breaking the cross. Performing R' D' R moves an incorrectly trapped corner into the bottom layer while preserving the rest of the solved cross. R' pulls the corner down, D' swings it out of the path of the right face, and R restores the displaced cross edge.
  - Open the slot: Turning R' lowers the trapped corner piece and the right-hand cross edge together into the bottom layer.
  - Tuck it away: Turning D' rotates the bottom layer so the corner moves clear of the right face entirely.
  - Restore the cross: Turning R swings the right face back up, putting the cross edge back in place while leaving the corner free below.
Broadly (check): Suppose you run R' and then D' to free a trapped corner, but you forget the final turn R. What happens to your cube?
  (1) The trapped corner is freed into the bottom layer, but one solved cross edge remains displaced. [right]
  (2) The trapped corner stays stuck in the top layer because the sequence never finished. [wrong idea: The corner fails to exit the top layer without the final lift]
  (3) Every piece of your solved cross breaks apart and scrambles across the cube. [wrong idea: The entire cross is scrambled rather than just the one edge lowered by R']
Learner picked: (1) The trapped corner is freed into the bottom layer, but one solved cross edge remains displaced., gut: think-so (thinking: The text said R' lowers the cross edge and R restores the displaced cross edge, so without R it stays displaced.)
Broadly (verdict it): That's it. D' leaves the corner in the bottom layer, and without R, the right cross edge never returns to the top.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you make the white cross by lining up both colors on the edge pieces with their matching centers. You can use moves like F U' R U if an edge is flipped so it goes in without messing up the other pieces. Then you use sequences like R' D' R to move corners around into the right spots while keeping the cross safe.
Broadly: You've got the whole sequence down, from matching both colors of each cross edge to using moves like F U' R U and R' D' R to slot everything in without breaking earlier work. That wraps up how the first layer fits together.
  [landed]

## Close
Broadly: You saw that solving a piece means locking both of its colors to their matching centers, even if that means temporarily stepping a finished piece out of the way to do it. With every corner now tucked neatly under its matching cross edge, you flip the cube over to slide middle-layer edges into place without disturbing your solved white face.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 2,
      "note": "The check was passed by recognizing that U \"restores the top layer\", directly echoing the teaching statement that it \"brings the top layer back to its original alignment at the end\" without requiring the learner to reason through the move mechanics."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The teaching effectively helped the partial understander grasp the structural logic of edge alignment and move sequences. The learner successfully retained each mechanism and synthesized the entire first-layer solving process in their own words."
}

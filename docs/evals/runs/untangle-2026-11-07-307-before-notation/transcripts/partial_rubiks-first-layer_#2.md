Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What determines which color a face of the cube must end up being? Options: (1) Whichever face you decide to place your starting color on. (2) The single fixed color piece in the middle of each face. (3) The color on the corner pieces that you solve first.
  Learner chose: The single fixed color piece in the middle of each face. (right) Thinking: The center piece doesn't move relative to the others, so it tells you what color the side has to be.
- Q: What does an apostrophe after a move letter tell you to do? Options: (1) Turn that face one half turn instead of a quarter turn. (2) Turn that face counterclockwise looking directly at it. (3) Turn the face opposite to that letter in a clockwise direction.
  Learner chose: Turn that face counterclockwise looking directly at it. (right) Thinking: The prime mark means counterclockwise.
- Q: When is an edge piece of the cross fully solved? Options: (1) When both colors on the edge line up with their matching centers. (2) When the top color matches the center of the cross face. (3) When it sits between two corners sharing the same color.
  Learner chose: When the top color matches the center of the cross face. (wrong) Thinking: As long as the sticker matches the cross face, that part is done.
- Q: How do you know where a specific corner piece belongs in the first layer? Options: (1) Check all three of its colors against the three neighboring centers. (2) Put it in any corner slot that shares its base color. (3) Match its side colors to the edge pieces already in place.
  Learner chose: Put it in any corner slot that shares its base color. (wrong) Thinking: Since we just need to get that face's color in place, any corner slot with that main color should work.

## Route
1. Cube Anatomy and Notation: Center pieces never move relative to one another and define each face's color. | An apostrophe after a face letter means a ninety-degree turn counterclockwise while looking straight at that face.
2. First Layer Cross: A first-layer edge is only solved when its base sticker matches the base center and its side sticker matches the adjacent center. [page 6] | Once the white cross is completed, keeping it on the bottom face frees up the top layer to maneuver corner pieces. [page 6]
3. First Layer Corners: A corner belongs in the unique slot where the cube's three surrounding center colors match the three colors on that corner piece. [page 6] | When a corner is above its target slot with its white sticker facing right, the move sequence R U R' inserts it correctly. [page 6, exact]

## Sources
[1] thejokerhouse.com (https://thejokerhouse.com/en/content/104-rubiks-cube-notation)
[2] Notation | Cubing History (https://www.cubinghistory.com/3x3/3x3Notation)
[3] Cubing Standard #2: Basic 3x3x3 Moves | standards (https://standards.cubing.net/draft/2/basic-3x3x3-moves/)
[4] Rubik's Cube: How to Read Algorithms (Full Notation Guide) (https://www.youtube.com/watch?v=24eHm4ri8WM)
[5] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
[6] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
- [1][2][3] *(Referencing David Singmaster’s 1978/1979 notation foundation and standard World Cube Association [WCA] usage)*
- [1][2] **Origin & System:** Known as Singmaster notation, devised by mathematician David Singmaster in late 1978 and published in *Notes on Rubik's "Magic Cube"* (1979)
- [3] Six clockwise 90° face turns (imagining the face as a clock face, turning the layer clockwise from the outside of that face)
- [3] `U` (Up)
- [3] `D` (Down)
- [3] `L` (Left)
- [3] `R` (Right)
- [3] `F` (Front)
- [3] `B` (Back)
- [3][4][5] Designated by an apostrophe (`'`), pronounced *“prime”* (or written as `i` for *“inverted”* in older/introductory guides)
- [3] `U'`, `L'`, `F'`, `R'`, `B'`, `D'`
- [3] `U2`, `L2`, `F2`, `R2`, `B2`, `D2`
- [6] *(Official university course resource / academic paper repository)*
- [6] A single letter (e.g., `F`) = turn that face 90 degrees clockwise with respect to the center of the cube
- [6] Apostrophe (e.g., `F'`) = 90 degree counter-clockwise turn
- [6] Number 2 (e.g., `F2`) = 2 turns (180 degree turn)
- [6] Objective: Build a cross of four white edges on the first layer
- [6] Matching requirement: The non-white sticker on each edge piece must match the center piece adjacent to it
- [6] Transition rule: Once the cross is finished, keep the white cross on the bottom face for the rest of the solve
- [6] Locate a corner piece with a white sticker (found either on the top layer or bottom layer)
- [6] If on top: Rotate `U` until the piece is directly above where it needs to go, holding the cube so that this corner is at the `UFR` (Up-Front-Right) position
- [6] Sequences given for the white sticker cases
- [6] Right orientation: `R U R'`
- [6] Front orientation: `F' U' F`
- [6] Top orientation: `R U2 R'` or `F' U2 F` (used to reduce to one of the above cases)
- [6] Bottom layer handling: If the white corner is on the bottom layer, replace it with a different corner piece from the top layer to move it to the top layer

## Step 1: First Layer Cross (Fact: A first-layer edge is only solved when its base sticker matches the base center and its side sticker matches the adjacent center.)
Broadly (hunch): When you put a white edge piece into the white cross, what does its other colored sticker need to line up with? Options: (1) The center piece right next to it (2) Any edge piece of the same color (3) Nothing until the corners are solved
Learner guessed: (3) Nothing until the corners are solved
Broadly (teaching): You might expect the other sticker to wait its turn until later stages, but every edge piece is locked to both colors at once. A first-layer edge is only solved when its base sticker matches the base center and its side sticker matches the adjacent center. An edge piece has two permanent colors, so placing only one color leaves the piece in the wrong spot on the cube.
  - Edges belong between two specific faces: Every edge piece holds two stickers that can never be separated from each other.
  - One match is not enough: Placing the white side of a white-and-red edge next to the white center still leaves it unsolved if its red side sits next to the blue center.
  - Align both centers together: The edge is only in its true home when the base sticker touches the base center and the side sticker touches the matching side center.
Broadly (check): Suppose you build a white cross on top, and all four white stickers form a plus sign around the white center. Why might the cross still need fixing before moving on?
  (1) The side stickers on the edge pieces might not line up with the neighboring face centers. [right]
  (2) It does not need fixing at all as long as all four white stickers match the white face. [wrong idea: White face alone defines success]
  (3) The edge pieces need to match the center of the opposite face instead of the adjacent faces. [wrong idea: Opposite colors dictate edge alignment]
Learner picked: (1) The side stickers on the edge pieces might not line up with the neighboring face centers., gut: think-so (thinking: The text just said the side stickers have to line up with the neighboring face centers.)
Broadly (verdict it): A white cross is only truly solved when each edge piece matches both the white center and the adjacent side center.

## Step 2: First Layer Cross (Fact: Once the white cross is completed, keeping it on the bottom face frees up the top layer to maneuver corner pieces.)
Broadly (hunch): After completing the cross on the white face, where is it easiest to keep that face while solving the rest of the layer? Options: (1) On the bottom face (2) On the top face (3) Facing toward you
Learner guessed: (2) On the top face
Broadly (teaching): Keeping the cross on top lets you keep an eye on it, but holding it underneath changes how you work. Once the white cross is completed, keeping it on the bottom face frees up the top layer to maneuver corner pieces. Moving pieces across the top layer lets you position corners freely without disturbing the solved cross underneath.
  - Flip to the bottom: Turn the entire cube over so the completed white cross rests on the bottom face.
  - Use the top as a runway: The top layer now acts as an open workspace where you can turn corner pieces into position above their target slots without breaking your finished cross.
Broadly (check): You finish the white cross and turn the cube so white is on the bottom. Why does this make inserting the first-layer corners easier?
  (1) It locks the cross pieces in place so turning any side face cannot move them. [wrong idea: Holding the cross on the bottom locks the pieces mechanically]
  (2) It lets you spin the top layer freely to position corners without breaking the cross. [right]
  (3) It keeps the cross visible so you can confirm its alignment after every single turn. [wrong idea: Looking at the cross is needed to track progress]
Learner picked: (2) It lets you spin the top layer freely to position corners without breaking the cross., gut: sure (thinking: The lesson specifically said it frees up the top layer to position corners without breaking the cross.)
Broadly (verdict it): That's it. The top layer becomes an open staging area, leaving your solved cross protected underneath.

## Step 3: First Layer Corners (Fact: A corner belongs in the unique slot where the cube's three surrounding center colors match the three colors on that corner piece.)
Broadly (hunch): How do you tell which exact corner slot a three-colored corner piece needs to go into? Options: (1) Look at the colors of all three centers around the slot (2) Pick any open corner on the white side (3) Match the corner to the color of the nearest edge
Learner guessed: (2) Pick any open corner on the white side
Broadly (teaching): Picking any open corner on the white side would place the white sticker on the base, but it would leave the other two sides mismatched. A corner belongs in the unique slot where the cube's three surrounding center colors match the three colors on that corner piece. Each corner piece sits at the junction of three faces, so all three of its colors must align with their corresponding centers.
  - Read the corner's three colors: Look at the corner piece you want to place, such as one with white, green, and red stickers.
  - Locate the three matching centers: Find the one spot on the cube where the white, green, and red center pieces all meet.
Broadly (check): You hold a corner piece with white, blue, and orange stickers, and white is on the bottom. Which slot does this piece belong in?
  (1) The slot sitting between the white center and the blue center, next to any third face. [wrong idea: Match base and only one side]
  (2) The single slot bordered by the white, blue, and orange centers. [right]
  (3) Any corner spot on the bottom layer that currently needs a white sticker. [wrong idea: Match only base color]
Learner picked: (2) The single slot bordered by the white, blue, and orange centers., gut: sure (thinking: The text just said a corner belongs where the three surrounding center colors match the piece's three colors.)
Broadly (verdict it): That's it. Every corner piece has exactly one correct slot on the cube where all three colors match.

## Step 4: First Layer Corners (Fact: When a corner is above its target slot with its white sticker facing right, the move sequence R U R' inserts it correctly.)
Broadly (hunch): With the white cross on the bottom and a corner on top facing right, what basic moves lift the slot, pull the corner in, and restore the cross? Options: (1) R U R' (2) F' U' F (3) R U2 R'
Learner guessed: (1) R U R'
Broadly (teaching): R U R' lifts the target slot up, pairs it with the corner piece, and pulls both down together. When a corner is above its target slot with its white sticker facing right, the move sequence R U R' inserts it correctly. R brings the slot up to meet the corner, U connects them into a matched pair, and R' puts them down while restoring the white cross.
  - Lift and match: Turning the right face clockwise with R brings the target slot up to the top layer. Then U turns the top layer clockwise, locking the corner into that slot.
  - Protect the cross: Lifting with R temporarily breaks one arm of your white cross. The final move R' brings that white edge straight back down, finishing the corner without disturbing the cross.
Broadly (check): Suppose you position a corner piece directly above its target slot with its white sticker facing right, and you turn R and then U. What happens if you skip the final R'?
  (1) The corner stays unsolved on top, but the white cross remains completely intact. [wrong idea: White cross stays intact anyway]
  (2) The corner is already resting in its home slot, but its colors are twisted backward. [wrong idea: Corner is fully in its home slot already]
  (3) The corner stays paired with its slot, but the white cross remains broken. [right]
Learner picked: (3) The corner stays paired with its slot, but the white cross remains broken., gut: think-so (thinking: The text mentioned that R breaks an arm of the white cross and R' brings it back down, so without R' the cross stays broken.)
Broadly (verdict it): The moves R and U join the pieces together on top, but you need R' to bring them down and restore the cross.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: First, you solve the white cross by making sure both colors on each edge match the white center and the side centers. Then you put the white cross on the bottom so you can turn the top layer without breaking it. Finally, you find the right corner pieces by matching all three colors to the centers and use moves like R U R' to put them in place.
Broadly: You tied every step together, from matching the cross edges to centers to keeping white on the bottom so R U R' can slide each matched corner home. That captures the entire first layer.
  [landed]

## Close
Broadly: You saw that solving a piece means locking in all of its matching side colors, not just the base face. With that entire first layer complete on the bottom, you can move straight to slotting in the middle layer's edge pieces.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 2,
      "note": "The check could be passed simply by matching the option's wording ('lets you spin the top layer freely to position corners without breaking the cross') directly to the teaching without requiring independent reasoning."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly guided the learner through each component of solving the first layer, culminating in a clear, accurate learner explanation at the end. Step 2's check, however, could be passed by direct echo of the taught text rather than requiring novel application."
}

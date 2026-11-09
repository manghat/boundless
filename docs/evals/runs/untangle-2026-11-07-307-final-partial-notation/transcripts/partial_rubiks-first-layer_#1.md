Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What decides which color a solved face must be? Options: (1) The color of the majority of edge pieces along that face's rim. (2) The single color of the fixed center piece on that face. (3) Any color you choose to assemble on that side first.
  Learner chose: The single color of the fixed center piece on that face. (right) Thinking: The center piece never moves, so that tells you what color the side has to be.
- Q: What direction does an apostrophe mark mean when placed after a face letter? Options: (1) Turn that face ninety degrees counterclockwise. (2) Turn that face ninety degrees clockwise. (3) Turn that face one hundred eighty degrees.
  Learner chose: Turn that face ninety degrees counterclockwise. (right) Thinking: The apostrophe is called prime, which means turning it counterclockwise.
- Q: When is a white edge piece truly solved in the white cross? Options: (1) Its white sticker touches the white center and its side sticker matches the side center. (2) Its side sticker matches the colors of the two adjacent corner pieces. (3) Its white sticker matches the white center, regardless of the side sticker's color.
  Learner chose: Its white sticker matches the white center, regardless of the side sticker's color. (wrong) Thinking: Since you solve it one sticker at a time, once the white sticker connects to the white center, that edge piece is done.
- Q: How do you identify the specific slot where a loose corner piece belongs? Options: (1) Find the slot bordered by the three center pieces that match its three stickers. (2) Pair it with any adjacent edge piece that shares at least one color. (3) Place it into any open corner space that borders the white center.
  Learner chose: Place it into any open corner space that borders the white center. (wrong) Thinking: Since you solve the layer one sticker at a time, you just put it anywhere on the white face where there is an open corner.

## Route
1. Cube Anatomy and Notation: Center pieces never change their positions relative to each other and define the final color of each face. | An apostrophe after a face letter signifies a ninety-degree turn in the counterclockwise direction when looking directly at that face.
2. The White Cross: A white edge piece is only solved when its white sticker touches the white center and its side sticker matches the side center. [page 2, exact] | Turning a matching side face 180 degrees sends a white edge from the yellow top face directly into the solved white cross. [page 5, exact]
3. First Layer Corners: A corner piece belongs in the single slot where all three of its colors match the three adjacent centers. [page 5, exact] | The move sequence R U R' inserts a corner from the top-right position into the bottom-right slot when white faces the right side. [page 2, exact]

## Sources
[1] worldcubeassociation.org (https://regulations.worldcubeassociation.org/history/files/2014-04-03/wca-regulations-and-guidelines.pdf)
[2] cubeskills.com (https://www.cubeskills.com/uploads/pdf/tutorials/the-beginners-method-for-solving-the-rubiks-cube.pdf)
[3] jperm.net (https://jperm.net/3x3/moves)
[4] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
[5] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[6] okstate.edu (https://open.library.okstate.edu/app/uploads/sites/26/2019/07/rubikscube.beilfuss.ti_.f18.pdf)
- [1][2] From **WCA Regulations (Article 12: Notation, Regulation 12a1)** and standard instructional texts
- [1] `F` = Front face
- [1] `B` = Back face
- [1] `R` = Right face
- [1] `L` = Left face
- [1] `U` = Upper face
- [1] `D` = Bottom (Down) face
- [1][3] **Clockwise (90°):** Denoted by the single capital letter (`F`, `B`, `R`, `L`, `U`, `D`), defined as rotating 90 degrees clockwise *as if looking directly at that specific face*
- [1][4] **Counter-clockwise / Anti-clockwise (90°):** Denoted by the letter followed by a prime symbol `'` (or inverted `i` in some classic literature): `F'`, `B'`, `R'`, `L'`, `U'`, `D'`
- [1][2] **Double Turn (180°):** Denoted by the letter followed by the number `2`: `F2`, `B2`, `R2`, `L2`, `U2`, `D2`
- [2][5][6] Standard layer-by-layer methods divide the first layer (typically using the **White** face as the starting layer) into two distinct sequential stages: **The White Cross** followed by **The White Corners**
- [2][4] **Goal:** Correctly position and orient the 4 white edge pieces around the white center piece so that each edge's non-white sticker also matches the adjacent center piece color (Green, Red, Blue, Orange)
- [5] *State & Action:* Hold the cube with the **Yellow center** on the `U` face
- [5] *Movement:* Bring all 4 white edge pieces to the `U` face surrounding the yellow center
- [5] Rotate `U` as necessary to make space so inserting a new white edge does not kick out an existing one
- [5] *Result:* Yellow center in the middle with 4 white petals on the `U` layer
- [5] *State & Action:* Keep Yellow on `U` (White is on `D`)
- [5] Rotate `U` until that adjacent tile aligns with its matching side center piece
- [5] *Execution:* Rotate that matching front face 180 degrees (`F2`)
- [5] *Resulting State:* Moves that white edge to the bottom (`D`) face, correctly aligned with both the White center and the side center
- [5] *Repeat:* Perform for all four white edges until the complete White Cross is on the bottom layer
- [2] If an edge is placed at its correct destination on the white face but the stickers are inverted (flipped cross edge where the white tile is on the side and the color tile is on the white face)
- [2] *Move Sequence:* **`F U' R U`**
- [2][5] `U` (or matching center alignment followed by `F2`) realigns the cross and centers without displacing existing solved edges
- [2][5] **Goal:** Place and orient all 4 white corner pieces into the first layer so the entire bottom face is white, and the lateral stickers form solid matching bars with the side centers
- [5] *Orientation:* Hold the cube with the solved white cross on the bottom (`D` face)
- [5] *Action:* Identify a corner piece in the top (`U`) layer that has a white sticker
- [5] *Movement:* Rotate the `U` layer to position the corner piece directly above its intended target slot (the slot between the two centers matching the corner's other two colors)
- [2] *Sequence:* **`R U R'`**
- [2] *Sequence:* **`U R U' R'`**
- [2] *Sequence:* **`(R U2 R') U' (R U R')`**
- [2] *Effect:* `R U2 R'` rotates the orientation of the corner piece so the white tile faces the side; `U'` positions it above its target slot; `R U R'` inserts it into the bottom layer
- [2] If a white corner is already in the bottom layer (`D`) but in the wrong slot or oriented incorrectly (white tile not facing down)
- [2] *Setup:* Hold the cube so the misoriented corner is at the Front-Right-Down position
- [2] *Sequence:* **`R U R'`**
- [2][5] *Effect:* Displaces the corner from the bottom layer and places it safely into the top (`U`) layer while preserving the White Cross
- [2] From there, apply the relevant insertion case above

## Step 1: The White Cross (Fact: A white edge piece is only solved when its white sticker touches the white center and its side sticker matches the side center.)
Broadly (hunch): When you put a white edge piece next to the white center, what else needs to match for it to be in the right spot? Options: (1) Nothing else, just the white sticker (2) The color of the side center next to it (3) The corner pieces on either side
Learner guessed: (1) Nothing else, just the white sticker
Broadly (teaching): Matching just the white sticker puts a piece on the white face, but each edge piece actually connects two faces at once. A white edge piece is only solved when its white sticker touches the white center and its side sticker matches the side center. An edge piece has two colored stickers permanently joined together, so its position depends on both neighboring centers.
  - Every edge piece has two stickers: Because an edge sits between two faces, its two colors never separate from each other.
  - Centers set the target colors: The center piece of each face never moves, which defines that entire face's final color.
  - Both stickers must match their centers: Line up the white sticker with the white center, and make sure the side sticker aligns with the side center beside it.
Broadly (check): A white edge piece sits touching the white center, but its red sticker touches the blue center. What needs to happen?
  (1) Rotate the blue center piece until its color turns red to match the edge. [wrong idea: rotate side center to match edge]
  (2) Move it out, because its red sticker must align with the red center. [right]
  (3) Leave it alone, because its white sticker is already connected to the white center. [wrong idea: white face only]
Learner picked: (2) Move it out, because its red sticker must align with the red center., gut: think-so (thinking: The lesson just said both stickers must match their centers and the side sticker has to align with the side center, so it must need to align with the red center.)
Broadly (verdict it): That's it. An edge piece is only solved when both of its stickers match both neighboring centers.

## Step 2: The White Cross (Fact: Turning a matching side face 180 degrees sends a white edge from the yellow top face directly into the solved white cross.)
Broadly (hunch): If a white edge sits on the top layer matching its side center, what turn puts it onto the opposite bottom face? Options: (1) A 90-degree turn of that side face (2) A 180-degree turn of that side face (3) A 180-degree turn of the top face
Learner guessed: (2) A 180-degree turn of that side face
Broadly (teaching): A 180-degree turn of that side face brings the piece directly down to the opposite side. Turning a matching side face 180 degrees sends a white edge from the yellow top face directly into the solved white cross. Opposite faces on a cube sit a half-turn apart, so rotating the matching side face 180 degrees preserves the side center match while placing the white sticker against the white bottom center.
  - Line up the side sticker: Start with a white edge piece on the yellow top face, and turn the top until the edge's side sticker matches its side center.
  - Turn that side face 180 degrees: Rotate that matching side face a half-turn, moving the edge from the yellow top face to the white bottom face.
Broadly (check): A white edge piece on the yellow top face has a side sticker that matches its side center. What happens if you turn that side face only 90 degrees instead of 180 degrees?
  (1) The white edge stays on the yellow top face without moving at all. [wrong idea: returns to original spot]
  (2) The white edge stops in the middle layer instead of reaching the white cross. [right]
  (3) The white edge reaches the white bottom face, but sits twisted sideways. [wrong idea: quarter turn reaches the opposite face]
Learner picked: (2) The white edge stops in the middle layer instead of reaching the white cross., gut: think-so (thinking: A 180-degree turn sends it all the way to the bottom cross, so a 90-degree turn would just leave it halfway in the middle.)
Broadly (verdict it): That's it. A 90-degree turn leaves the edge halfway down in the middle layer, so it needs another 90 degrees to enter the white cross.

## Step 3: First Layer Corners (Fact: A corner piece belongs in the single slot where all three of its colors match the three adjacent centers.)
Broadly (hunch): Where does a corner piece with white, red, and blue stickers belong on the cube? Options: (1) In any open slot on the white face (2) Between the white, red, and blue centers (3) Next to any red or blue edge
Learner guessed: (1) In any open slot on the white face
Broadly (teaching): Putting a corner piece into any open slot on the white face seems like it would complete the side, but every corner has three colored stickers rather than just white. A corner piece belongs in the single slot where all three of its colors match the three adjacent centers. Each corner piece bridges three faces at once, so all three of its colors must line up with the fixed centers around that specific corner.
  - Read the three colors: Look at the three stickers on the corner piece you want to place, such as white, green, and orange.
  - Locate the three matching centers: Find the unique intersection on the cube where the white center, green center, and orange center all meet.
Broadly (check): A corner piece has white, red, and green stickers. It sits in the bottom layer touching the white center, between the red center and the blue center. What tells you whether this piece is in its correct home?
  (1) It is in the wrong home because its green sticker does not match the adjacent blue center. [right]
  (2) It is in its correct home because two of its stickers match both the white and red centers. [wrong idea: two colors are sufficient]
  (3) It is in its correct home because its white sticker already connects directly to the white center. [wrong idea: white face only]
Learner picked: (1) It is in the wrong home because its green sticker does not match the adjacent blue center., gut: think-so (thinking: The lesson says all three colors must match the centers around it, so if the green doesn't match blue it's in the wrong home.)
Broadly (verdict it): That's it. A corner piece belongs only where all three stickers match the three surrounding centers.

## Step 4: First Layer Corners (Fact: The move sequence R U R' inserts a corner from the top-right position into the bottom-right slot when white faces the right side.)
Broadly (hunch): What move sequence brings a prepared corner down into its bottom-right slot while keeping the cross safe?
Learner: R U R'
Broadly (teaching): R U R' brings that corner piece straight into place while preserving your cross. The move sequence R U R' inserts a corner from the top-right position into the bottom-right slot when white faces the right side. R lifts the target slot up to the top layer, U pairs the corner into it, and R' restores the slot to the bottom.
  - Lift the slot: Turning the right face clockwise with R brings the bottom-right corner slot up to the top layer.
  - Connect and restore: Turning U connects the corner into that open slot, and R' brings the pair back down without breaking the white cross.
Broadly (check): A corner sits in the top-right spot with white facing right. What happens if you do R and U, but forget the final R'?
  (1) The corner piece stays separated on the top layer without joining the slot. [wrong idea: the piece never entered the slot]
  (2) The corner reaches the bottom layer, but its white sticker faces the side. [wrong idea: the corner enters the bottom backwards]
  (3) The corner connects to the slot, but stays lifted in the top layer. [right]
Learner picked: (3) The corner connects to the slot, but stays lifted in the top layer., gut: think-so (thinking: The lesson says R lifts the slot and U connects the corner into it, while R' brings it back down, so without R' it connects but stays up top.)
Broadly (verdict it): That is it. R' is the turn that brings the joined slot back down to the bottom.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross by lining up the side stickers of white edges with their centers and turning them 180 degrees down to the white center. Then you place the corner pieces into the spots where all three colors match the three centers around them. You can use moves like R U R' to insert a corner into its slot.
Broadly: You nailed how the white cross pieces must match both centers before flipping down 180 degrees, and how corners belong where all three colors match their centers. You also clearly connected using R U R' to put that matched corner right into place.
  [landed]

## Close
Broadly: You shifted from seeing the white face as a flat collection of stickers to tracking whole, multi-colored pieces matched against fixed centers. The middle layer begins with that exact awareness: tracking two-colored edge pieces that have no white on them at all, slotting them between their matching side centers.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The teaching successfully helped the learner overcome the misconception of solving individual stickers by emphasizing whole-piece positioning relative to fixed centers. Through concrete scenario checks, the learner grasped the mechanics of both the cross and corner insertion, culminating in an accurate final explanation."
}

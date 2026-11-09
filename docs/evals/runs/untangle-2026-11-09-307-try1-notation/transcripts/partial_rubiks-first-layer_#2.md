Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What determines which color belongs on a finished face? Options: (1) The colors found on the majority of corner pieces (2) The color of the edge pieces along the top rim (3) The single colored square fixed in the center
  Learner chose: The single colored square fixed in the center (right) Thinking: The center piece never moves, so that tells you what color the face is.
- Q: What does an apostrophe mark on a move letter tell you to do? Options: (1) Turn the opposite face in the standard clockwise direction (2) Turn that face two full quarter turns instead of one (3) Turn that face counterclockwise instead of clockwise
  Learner chose: Turn that face counterclockwise instead of clockwise (right) Thinking: The apostrophe means prime, which is counterclockwise.
- Q: When is an edge piece considered properly placed in the first-layer cross? Options: (1) When its base color touches the center, regardless of the side color (2) When its colors line up with both the base center and the side center (3) When its side color matches the corner pieces beside it
  Learner chose: When its colors line up with both the base center and the side center (right) Thinking: An edge has two colors, so it has to match both the face it's on and the center on the side.
- Q: An edge piece sits in the right spot on the cross, but its colors are swapped. What must happen to fix it? Options: (1) Rotate the entire bottom layer until both colors swap places automatically (2) Move the piece out of the cross layer before rotating it back into position (3) Twist the piece in place without moving any other face
  Learner chose: Twist the piece in place without moving any other face (wrong) Thinking: Since it's already in the right spot, you wouldn't move it out of the layer—you just need to flip or twist that piece where it is.
- Q: How do you confirm a corner piece belongs in a specific corner slot? Options: (1) Check that it contains the base face color anywhere on the piece (2) Check that all three of its colors match the three adjacent centers (3) Check that its base color matches the base and one side color matches a neighbor
  Learner chose: Check that all three of its colors match the three adjacent centers (right) Thinking: A corner has three colors, so to be in the right spot all three colors have to match the centers around it.
- Q: Why is a specific sequence used to slide a corner into the first layer instead of a single face turn? Options: (1) A single face turn can only move edge pieces rather than corner pieces (2) A single face turn displaces already solved cross edges from the layer (3) A single face turn would rotate the center square away from its slot
  Learner chose: A single face turn displaces already solved cross edges from the layer (right) Thinking: Turning a whole face would mess up the cross edges that are already done, and they shouldn't move once they're solved.

## Route
1. Notation and cube anatomy: Center pieces never change position relative to each other. | A letter followed by an apostrophe means turn that face counterclockwise.
2. First-layer corners: Each corner piece has three colors that must match the three surrounding centers. | Inserting a corner piece requires moving the target slot out of the way so existing cross edges remain intact.
3. The White Cross: Gathering the four white edges around the yellow center makes it easy to position them before locking them into the bottom. [page 5, exact] | Matching an edge's side color to its center on the yellow face and turning that face 180 degrees drops the piece into the solved cross position. [page 6, exact] | A flipped edge must be turned out of the bottom layer to reorient its colors before placing it back into the cross. [page 5, exact]

## Sources
[1] worldcubeassociation.org (https://regulations.worldcubeassociation.org/history/files/2014-04-03/wca-regulations-and-guidelines.pdf)
[2] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[3] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[4] iitm.ac.in (https://www.cse.iitm.ac.in/~kalyantv/pdf/Rubix_cube_solution.pdf)
[5] How to Solve a Rubik's Cube &mdash; Cube.Academy (https://www.cube.academy/how-to-solve-a-rubiks-cube)
[6] How to Solve a 3x3 Cube for Beginners | GANCUBE Tutorial (https://www.gancube.com/pages/layer-by-layer-guide-of-gancube)
- [1] **World Cube Association (WCA) Regulations & Guidelines (Article 12: Notation)**
- [2] *Standard body for twisty puzzle rules and notation conventions.*
- [3][4] **Official Rubik’s® 3×3 Solution Guide / CSE IIT Madras Archive**
- [4] *Foundational beginner layer-by-layer reference guide.*
- [5][6] **GAN Cube / Cube Academy Layer-by-Layer Beginner Tutorials**
- [5][6] *Widely used manufacturer training references for standard layer-by-layer (LBL) first-layer execution.*
- [5] Solving the first layer is split into two sequential sub-steps: **The White Cross** followed by **The White Corners**
- [5][6] **Build the Daisy (Yellow Center on `U`, White on `D`):**
- [5][6] *Starting state:* Cube held with Yellow center on `U`
- [5][6] *Target state:* 4 white edge pieces positioned on the `U` layer around the yellow center sticker, with their white faces pointing up
- [5] If a white edge is in the middle layer: Turn that vertical face (`F` or `R` or `L`) by 90° to place the white sticker onto `U`
- [6] If the destination spot on `U` already has a solved white edge: Rotate the `U` layer (`U` or `U'`) first to insert into an empty or non-white slot
- [5] If an edge is flipped on the bottom layer: Rotate the bottom layer to a clear side, execute `F'`, then rotate the top layer out of the way, and bring the edge up
- [5][6] **Align and Drop to Form the White Cross:**
- [5][6] Inspect its secondary (non-white) side color
- [5][6] Rotate the `U` face until that secondary color matches the center piece below it (e.g., Red aligns with Red center)
- [6] Turn that matching face **180°** (e.g., `F2`, `R2`, `L2`, or `B2`)
- [5][6] *Result:* Moves the edge piece from the top (`U`) layer directly down to the bottom (`D`) layer, locked into its correct place between the White center and the side center
- [6] Repeat for the remaining 3 white edges
- [5][6] *End state of Step 1:* A complete White Cross on the `D` face, with all 4 edge side colors aligned with their respective side centers
- [5] **Hold Orientation:** Keep the completed **White Cross on the bottom (`D`)** and Yellow center on top (`U`)
- [5] **Right Trigger ("Righty Alg"):** `R U R' U'`
- [5] *What it does:* Moves the corner in the top-right position (`U-R-F`) down into the bottom-right slot (`D-R-F`) and twists it, cycling top-layer edges temporarily
- [5] **Left Trigger ("Lefty Alg"):** `L' U' L U`
- [5] Search the **top (`U`) layer** for a corner piece containing a **White** sticker
- [6] Identify the other two colors on that corner piece (e.g., White-Red-Green)
- [5][6] Turn the `U` layer to position the piece directly above the corner slot where it belongs (between the matching Red and Green centers)
- [5] **Case A (White sticker faces Right):** Execute `R U R' U'` **1 time**
- [5] *Result:* The corner is inserted correctly into the `D` layer with White pointing down
- [5][6] **Case B (White sticker faces Front):** Execute `U R U' R'` (or execute `R U R' U'` **5 times**)
- [5][6] *Result:* Corner is oriented and inserted
- [5] **Case C (White sticker faces Up):** Execute `R U R' U'` **3 times**
- [5] *Result:* Twists the white face to the side, then down into position
- [5] Place the corner at the front-right (`D-R-F`)
- [5] Execute `R U R' U'` once to extract it into the top (`U`) layer without disrupting existing solved cross pieces
- [5] Follow steps 1–4 above to insert it properly
- [6] **End State:** All 4 bottom corners are placed and oriented, the entire **White face is completed**, and the outer ring of the bottom layer matches all four lateral center colors (First Layer complete)

## Step 1: The White Cross (Fact: Gathering the four white edges around the yellow center makes it easy to position them before locking them into the bottom.)
Broadly (hunch): When setting up white edge pieces to build the cross, where is it easiest to collect them first? Options: (1) Around the yellow center on the opposite face (2) Directly around the white center on the bottom (3) Along the middle layer ring
Learner guessed: (2) Directly around the white center on the bottom
Broadly (teaching): Collecting the white edges directly around the white center seems like the shortest path, but doing that means every piece you add risks knocking out one you already aligned. Gathering the four white edges around the yellow center makes it easy to position them before locking them into the bottom. The yellow face gives you a free staging area on top where edges can move around without disturbing completed parts of the cross below.
  - Collect without aligning: Bring each white edge up to surround the yellow center, forming a daisy pattern where white petals face up.
  - Prepare for the bottom: Sitting on the yellow face allows each edge to freely turn until its side color matches its side center.
Broadly (check): A white edge sits around the yellow center, and you turn the top layer to match its red side sticker with the red center. What step puts it into its final spot?
  (1) Rotate the whole cube so the red face becomes the new bottom face. [wrong idea: rotate entire cube]
  (2) Turn the red face a half turn to drop the edge down to the white center. [right]
  (3) Turn the middle slice to bring the white center up to meet the edge piece. [wrong idea: move through middle slice]
Learner picked: (2) Turn the red face a half turn to drop the edge down to the white center., gut: think-so (thinking: Once the colors line up you turn that face to drop it down into the white bottom.)
Broadly (verdict it): A 180-degree turn of that side face sends the edge straight into the cross with both colors aligned.

## Step 2: The White Cross (Fact: Matching an edge's side color to its center on the yellow face and turning that face 180 degrees drops the piece into the solved cross position.)
Broadly (hunch): Once a white edge's side color matches the side center below it, how far do you turn that side face to join it to the white center? Options: (1) A half turn of 180 degrees (2) A quarter turn of 90 degrees (3) Three quarter turns of 270 degrees
Learner guessed: (1) A half turn of 180 degrees
Broadly (teaching): A half turn of 180 degrees brings the piece straight down to the opposite side. Matching an edge's side color to its center on the yellow face and turning that face 180 degrees drops the piece into the solved cross position. The white face sits directly opposite the yellow face, so a half turn swings the edge from the top layer to the bottom layer while keeping its matched side color aligned.
  - Align the side color: Turn the top layer until the edge's side sticker matches the center piece right below it.
  - Swing it to the bottom: Turn that matching side face 180 degrees so the white sticker meets the white center.
Broadly (check): A white-and-green edge sits in the yellow layer. You turn the top layer until green touches the blue center, then turn the blue face 180 degrees. What goes wrong on the bottom?
  (1) The white sticker ends up facing outward along the side instead of pointing down toward white. [wrong idea: Turning 180 degrees flips the sticker orientation so white cannot face white]
  (2) The edge arrives in the bottom layer, but its green sticker meets the wrong side center. [right]
  (3) The edge cannot reach the solved position because it must be inserted from its own home layer rather than an opposite face. [wrong idea: Edges must be inserted only from their own home layer, not opposite faces]
Learner picked: (2) The edge arrives in the bottom layer, but its green sticker meets the wrong side center., gut: think-so (thinking: You're supposed to match the edge's side color to its center, but here green touched blue instead of matching its center.)
Broadly (verdict it): That's it. Because the side color was paired with blue instead of green before the 180-degree turn, it lands out of line with the side centers.

## Step 3: The White Cross (Fact: A flipped edge must be turned out of the bottom layer to reorient its colors before placing it back into the cross.)
Broadly (hunch): If a cross edge sits in the bottom layer with its colors flipped, what is needed to orient it? Options: (1) Move it out of the bottom layer to change its orientation (2) Twist the edge piece in place without moving faces (3) Rotate the entire cube upside down
Learner guessed: (2) Twist the edge piece in place without moving faces
Broadly (teaching): Twisting an edge piece in place without moving faces isn't possible on a physical cube. A flipped edge must be turned out of the bottom layer to reorient its colors before placing it back into the cross. Rotating faces can only reorient a piece's stickers by moving that piece into a different layer first.
  - Lift the piece out: Turning the side face moves the flipped edge out of the bottom layer and up into the middle or top layer.
  - Reorient and return: Once it leaves the bottom layer, turning adjacent faces changes which sticker points downward so you can place it back correctly.
Broadly (check): A white-and-red edge is between the white and red centers, but the white sticker faces front instead of down. What is the very first thing you must do to fix it?
  (1) Turn the red face to bring the edge out of the bottom layer. [right]
  (2) Turn the bottom white face until the colors flip over. [wrong idea: rotate the bottom layer]
  (3) Spin the edge piece directly where it sits without disturbing other layers. [wrong idea: force the piece in place]
Learner picked: (1) Turn the red face to bring the edge out of the bottom layer., gut: think-so (thinking: The lesson said turning the side face moves the flipped edge out of the bottom layer.)
Broadly (verdict it): That's it. Taking the edge out of the bottom layer is the only way face turns can change which direction its colors face.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make a daisy by putting the white edges around the yellow center. Then you line up each edge's side color with its center and do a 180-degree turn to drop it down to make the white cross. Once an edge is placed in the bottom it stays there, and then you use move sequences to slide each corner into place matching the three centers.
Broadly: You clearly explained building the daisy, dropping the matched edges with a 180-degree turn, and slotting the corners. We'll go back over what has to happen when a cross edge arrives flipped in the bottom layer.
  [missed, reopened: fix-flipped-cross-edge; wrong idea stated: a flipped edge stays in the bottom layer instead of being turned out]

## Step 4: The White Cross (another go at the same Fact) (Fact: A flipped edge must be turned out of the bottom layer to reorient its colors before placing it back into the cross.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You mentioned that once an edge piece reaches the bottom layer it stays there, but an edge sitting upside down cannot change how its stickers point while remaining in place. A flipped edge must be turned out of the bottom layer to reorient its colors before placing it back into the cross. Cube pieces can only change which direction their stickers point by rotating through other layers.
  - Check the flipped edge: Look at the edge piece sitting upside down in the bottom layer with its colors misoriented.
  - Turn out of bottom layer: Turn the piece out of the bottom layer to allow its colors to reorient.
  - Reorient colors: Change the orientation of the edge's colors while it is out of the bottom layer.
  - Place back into cross: Turn the reoriented edge piece back into the bottom layer of the cross.
Broadly (check): A white-and-orange cross edge sits in the bottom layer with white facing the front center instead of the bottom center. Why can a single turn of the bottom face never solve it?
  (1) Turning the bottom face only changes which side center the edge touches, not which way its stickers point. [right]
  (2) Turning the bottom face leaves the piece in the bottom layer where its stickers automatically flip over. [wrong idea: a flipped edge stays in the bottom layer instead of being turned out]
Learner picked: (1) Turning the bottom face only changes which side center the edge touches, not which way its stickers point., gut: think-so (thinking: Turning the bottom face just spins it around the bottom layer, so the white part stays on the side and doesn't flip downward.)
Broadly (verdict it): That's it. Rotating the bottom layer just travels the piece around the same ring, leaving white pointing outward.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you start by putting the white edges around the yellow center to make a daisy. Then you match each edge's side color with its center and do a 180-degree turn to drop it into the white cross. If an edge is flipped upside down, you have to move it out of the bottom layer to change the direction its stickers face before putting it back. Finally, you use move sequences to put each corner into its spot so all three colors match the centers around it.
Broadly: You've linked the whole sequence cleanly, from gathering edges on yellow and dropping them down to taking a flipped piece out of the bottom layer before placing the corners. That brings all the pieces together.
  [landed]

## Close
Broadly: You saw that an edge piece cannot be flipped where it sits, but must leave its layer so a turn can change which way its stickers point. Next, you will bring in standard notation moves like R, U, and F to pop that flipped piece out and insert it correctly in one fluid sequence.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 3,
      "note": "The correct option 'Turn the red face to bring the edge out of the bottom layer' directly mirrored the teaching's phrasing ('moves the flipped edge out of the bottom layer') and was accepted without requiring reasoning."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly repeated the abstract steps for removing and reorienting a flipped edge rather than providing a concrete worked example with moves or pieces.",
      "newAngle": false
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively scaffolded the first-layer cross concepts and caught the learner's persistent misconception about flipped edges during the goal synthesis. The subsequent re-teach and check successfully clarified the mechanism, allowing the learner to accurately explain the entire process."
}

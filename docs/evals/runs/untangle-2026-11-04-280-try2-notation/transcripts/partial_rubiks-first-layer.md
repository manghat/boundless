Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: Which pieces determine what color each face of a standard cube will be when solved? Options: (1) The single center piece on that face. (2) The four edge pieces along that face's borders. (3) The four corner pieces on that face.
  Learner chose: The single center piece on that face. (right) Thinking: The center piece never moves relative to the other centers, so it sets the face color.
- Q: What does an apostrophe after a face letter tell you to do? Options: (1) Turn that face one quarter turn counterclockwise. (2) Turn the opposite face one quarter turn clockwise. (3) Turn that face a half turn, or 180 degrees.
  Learner chose: Turn that face one quarter turn counterclockwise. (right) Thinking: The apostrophe means prime, which is counterclockwise.
- Q: When is an edge piece of the white cross considered properly placed? Options: (1) When both of its neighboring corner pieces already show their matching white stickers. (2) When its white sticker touches the white center, regardless of its other sticker. (3) When its white sticker touches the white center and its other sticker matches the side center.
  Learner chose: When its white sticker touches the white center, regardless of its other sticker. (wrong) Thinking: As long as the white sticker is matched up with the white center, that sticker is done.
- Q: How do you identify the exact spot where a white corner piece belongs? Options: (1) Place it in any corner slot on the white face, then swap the side edges later. (2) Line up its white sticker and match only one of the two neighboring side centers. (3) Look at its three colors and find the spot between those three matching centers.
  Learner chose: Place it in any corner slot on the white face, then swap the side edges later. (wrong) Thinking: Since we're doing the white layer sticker by sticker, putting the white sticker on the white face gets that piece in place.

## Route
1. Cube Anatomy and Moves: Center pieces never move relative to one another and define the final color of each face. | An apostrophe after a move letter means turn that face counterclockwise by ninety degrees.
2. The White Cross: A white cross edge is only in place when its side color matches the center piece of that side face. [page 1] | Turning the front face twice moves an aligned edge from the top layer directly into the bottom white cross. [page 1, exact]
3. First Layer Corners: Each corner piece belongs between the three specific centers that match all three of its colors. [page 1] | The move sequence R U R' lifts the right slot, catches the top corner, and places it into the bottom layer. [page 1, exact]

## Sources
[1] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
- [1] *Source: Rubik's® 3x3 Solve Guide (Rubiks.com)
- [1] Rotate the `UP` face to match an `EDGE` to its side `CENTER`
- [1] Rotate the front face twice (an `F2` turn) to join the white `EDGE` with the white `CENTER` on the bottom layer
- [1] Repeat across all four white edge pieces until the white cross is formed on the bottom layer
- [1] **Right Trigger:** Lift the right side, push the top layer with the index finger, return the right side down (standard notation: `R U R'`)
- [1] **Left Trigger:** Lift the left side, push the top layer, return the left side down (standard notation: `L' U' L`)
- [1] If a corner is stuck facing any direction in the bottom layer, perform a **Right Trigger** (`R U R'`) with that piece positioned at the bottom right of the front face to move it into the top layer
- [1] Match the corner piece diagonally to its matching center by turning the `UP` layer
- [1] Execute the corresponding **Left Trigger** or **Right Trigger** to slide the corner into its correct position between the centers on the bottom layer

## Step 1: The White Cross (Fact: A white cross edge is only in place when its side color matches the center piece of that side face.)
Broadly (hunch): When setting a white edge piece into the cross, how many colors on that piece need to match a center piece? Options: (1) Only the white sticker (2) Both stickers on the edge (3) All three stickers on the piece
Learner guessed: (1) Only the white sticker
Broadly (teaching): Looking at only the white sticker is an easy habit to fall into when focusing on building the cross. A white cross edge is only in place when its side color matches the center piece of that side face. An edge piece has two stickers that always travel together, so both stickers must align with their matching centers.
  - Every edge joins two faces: An edge piece has two distinct colored stickers fixed to the exact same plastic block.
  - Centers are fixed anchors: The center piece of each face sets that face's final color and never shifts position relative to other centers.
  - Both colors must connect: Putting the white sticker by the white center satisfies only half the piece; its other sticker must touch the matching side center to line up with the rest of the cube.
Broadly (check): A cube has a white-red edge piece with its white sticker touching the white center, but its red sticker sits next to the blue center. What does this mean for that piece?
  (1) The piece is correctly placed because its white sticker already aligns with the white center. [wrong idea: only top color matters]
  (2) The piece is in the wrong slot and must move so red meets the red center. [right]
  (3) The piece is correctly placed because you can turn the blue center later to become red. [wrong idea: rotate side center to fix]
Learner picked: (2) The piece is in the wrong slot and must move so red meets the red center., gut: think-so (thinking: The lesson just said both stickers have to match their centers, so red has to meet the red center.)
Broadly (verdict it): That's it. Both colors on an edge must connect to their matching centers for the piece to be solved.

## Step 2: The White Cross (Fact: Turning the front face twice moves an aligned edge from the top layer directly into the bottom white cross.)
Broadly (hunch): Once a white edge's side sticker matches its side center on top, how many turns of that face send it down to the white center? Options: (1) One quarter turn (2) Two quarter turns (3) Three quarter turns
Learner guessed: (2) Two quarter turns
Broadly (teaching): Two quarter turns is right on point: turning that face twice sends the edge piece down to the opposite side. Turning the front face twice moves an aligned edge from the top layer directly into the bottom white cross. A half turn carries an edge piece straight across a face from top to bottom while keeping its matched colors aligned.
  - Match the side sticker: Keep the white center on the bottom and turn the top layer until the edge's side sticker matches the front center.
  - Turn the front face twice: Turning the front face twice swings the edge 180 degrees from the top layer directly into the bottom white cross.
Broadly (check): A white-blue edge sits in the top layer with its blue sticker matching the blue center. You hold the cube with the blue center on the front face and the white center on the bottom. What move puts that edge into the white cross?
  (1) Turn the top layer twice. [wrong idea: must turn the top layer instead]
  (2) Turn the front face twice. [right]
  (3) Turn the front face one quarter turn clockwise. [wrong idea: a single quarter turn is enough]
Learner picked: (2) Turn the front face twice., gut: sure (thinking: The lesson specifically said turning the front face twice moves an aligned edge directly into the bottom white cross.)
Broadly (verdict it): Turning the front face twice swings the aligned edge straight from the top layer into the bottom white cross.

## Step 3: First Layer Corners (Fact: Each corner piece belongs between the three specific centers that match all three of its colors.)
Broadly (hunch): How do you know which slot a white corner piece belongs in? Options: (1) Any open spot on the white face (2) Between the three centers sharing its colors (3) Directly opposite its matching edge
Learner guessed: (1) Any open spot on the white face
Broadly (teaching): Putting a corner into any open spot on the white face seems direct, but each corner has three stickers that must all line up. Each corner piece belongs between the three specific centers that match all three of its colors. Center pieces define the colors of their faces, so a corner must touch all three centers it shares colors with.
  - Read all three colors: Every corner piece has three stickers. A white corner has white plus two side colors, like red and green.
  - Locate the matching centers: Find the three center pieces that have those exact three colors. The slot where those three faces meet is the only spot where that corner belongs.
Broadly (check): A corner piece has white, orange, and green stickers. Between which three centers does this corner belong?
  (1) Between the white center, the orange center, and the green center. [right]
  (2) Between the white center and any two side centers on the bottom layer. [wrong idea: only matching white matters]
  (3) Between the white center, the orange center, and the blue center. [wrong idea: matching any single side color alongside white is enough]
Learner picked: (1) Between the white center, the orange center, and the green center., gut: sure (thinking: The lesson just said it belongs between the three specific centers that match all three of its colors, so white, orange, and green.)
Broadly (verdict it): That's it. Every corner must sit where its three colors meet the matching three centers.

## Step 4: First Layer Corners (Fact: The move sequence R U R' lifts the right slot, catches the top corner, and places it into the bottom layer.)
Broadly (hunch): What three-move sequence inserts a corner from the top right into the bottom layer? Options: (1) R U R' (2) R' U' R (3) F R F'
Learner guessed: (1) R U R'
Broadly (teaching): R U R' is the move sequence you thought of for bringing a corner down into the bottom layer. The move sequence R U R' lifts the right slot, catches the top corner, and places it into the bottom layer. R opens the bottom-right target slot into the top layer, U connects the corner piece to it, and R' restores the slot back down to the bottom face.
  - Open the slot: Turning R brings the bottom-right corner slot up into the top layer.
  - Pair and return: Turning U swings the corner piece into that lifted slot, and turning R' pulls the slot and piece back down into the bottom layer.
Broadly (check): You execute R and U to connect a corner piece to the right slot. Why must you complete the sequence with R'?
  (1) It rotates the corner piece in place on the top layer. [wrong idea: moves affect top layer only]
  (2) It resets all pieces to their starting positions before the move. [wrong idea: undoes entire progress]
  (3) It sends the paired slot back down into the bottom layer. [right]
Learner picked: (3) It sends the paired slot back down into the bottom layer., gut: sure (thinking: The text said R' restores the slot back down to the bottom face and pulls it into the bottom layer.)
Broadly (verdict it): Right. R lifted the slot up, so R' returns it to the bottom layer.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross on the bottom by lining up edge pieces with their side centers and turning the front face twice. Then you find where each corner piece goes by matching its three colors to the three centers, and you use R U R' to put each corner sticker in its spot.
Broadly: You tied each step together clearly, from matching edge colors before turning them down to using R U R' to seat every three-colored corner. That completes the whole first layer just as you set out to do.
  [landed]

## Close
Broadly: You shifted from tracking single stickers to tracking entire pieces by matching every color on a piece to its neighbor centers. Solving the middle layer builds straight on this matching habit by using edge pieces that have no yellow on them at all.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session addressed the learner's misconception about solving single stickers rather than full pieces through targeted checks and clear mechanical explanations. The learner successfully answered all application checks and accurately synthesized the full first-layer solving process in their own words."
}

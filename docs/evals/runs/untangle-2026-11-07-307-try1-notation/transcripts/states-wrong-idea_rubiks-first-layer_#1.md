Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the outer faces? Options: (1) They swap places with edges and corners as the faces turn. (2) They stay in fixed spots opposite the same colors every time. (3) They rotate across the cube to trade places with opposing centers.
  Learner chose: They stay in fixed spots opposite the same colors every time. (right) Thinking: Center pieces don't move around relative to each other, so their positions and opposite colors stay fixed.
- Q: What turn does the notation U prime tell you to make? Options: (1) Turn the top face two times in a clockwise direction. (2) Turn the top face ninety degrees counterclockwise looking from above. (3) Turn the top face ninety degrees clockwise looking from above.
  Learner chose: Turn the top face ninety degrees counterclockwise looking from above. (right) Thinking: U means the top face (up), and the prime symbol means counterclockwise by ninety degrees.
- Q: When is a white cross piece considered properly placed? Options: (1) When its white sticker touches white and its other sticker touches the matching side center. (2) When its side sticker matches the neighboring white corner piece. (3) When its white sticker matches the white center, regardless of the side.
  Learner chose: When its white sticker touches white and its other sticker touches the matching side center. (right) Thinking: For an edge piece to be solved, both of its colors have to match the centers they sit between—white to white, and the side color to its side center.
- Q: What must you do to fix an edge piece that sits in the right slot with its colors reversed? Options: (1) Turn its own face four times until the colors flip into place. (2) Turn the whole cube upside down so the opposite center flips the edge. (3) Move it out into an adjacent layer, rotate that face, and guide it back in.
  Learner chose: Move it out into an adjacent layer, rotate that face, and guide it back in. (right) Thinking: You can't flip an edge in place just by spinning its own face or turning the whole cube, so you have to move it out to another layer, reorient it, and put it back.
- Q: How do you identify the exact slot where a corner piece belongs? Options: (1) Find the spot bordered by the three centers whose colors match the corner. (2) Place it in any open corner slot on the face sharing its top color. (3) Match its two outer colors to the nearest bottom edges regardless of centers.
  Learner chose: Find the spot bordered by the three centers whose colors match the corner. (right) Thinking: A corner has three colors, so it has to go into the spot between the three centers that match those colors.
- Q: How do you place a corner into the bottom layer without breaking a completed cross? Options: (1) Turn the target slot up, bring the corner in, and turn the slot back down. (2) Disassemble the adjacent cross edge, put the corner in, then rebuild the edge. (3) Slide the corner directly in using only turns of the bottom face.
  Learner chose: Slide the corner directly in using only turns of the bottom face. (wrong) Thinking: Since the cross edges are already solved, they shouldn't move again, so you just slide the corner straight into the bottom face.

## Route
1. Notation and piece types: Center pieces never change their positions relative to one another. | A letter with an apostrophe means turning that face counterclockwise while looking directly at it.
2. The first-layer cross: A complete cross requires each edge piece to match both the base center and its side center. | Fixing an edge that is in place but flipped requires turning it out of its slot to reorient it.
3. Inserting first-layer corners: To place a corner without breaking the cross, you lift its target slot into the top layer, turn the top to bring the corner in, and turn the slot back down. [page 1, exact] | With the white cross on the bottom and a corner directly above its slot, executing R U R' inserts the corner when its white sticker faces right. [page 1, exact] | With the white cross on the bottom and a corner directly above its slot, executing F' U' F inserts the corner when its white sticker faces front. [page 1, exact]

## Sources
[1] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[2] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[3] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
[4] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[5] worldcubeassociation.org (https://regulations.worldcubeassociation.org/history/files/2014-04-03/wca-regulations-and-guidelines.pdf)
[6] Rubik's Cube: How to Read Algorithms (Full Notation Guide) (https://www.youtube.com/watch?v=24eHm4ri8WM)
- [1] **Source URL:** `https://web.stanford.edu/~garron/cubing/beginner.pdf`
- [1] **F, B, R, L, U, D:** A letter by itself designates a $90^\circ$ clockwise turn of that face with respect to the center of the cube
- [1] **Apostrophe / Prime (`'`):** A letter with an apostrophe (e.g., `F'`) denotes a $90^\circ$ counter-clockwise turn
- [1] **Double Turns (`2`):** A letter followed by the number 2 (e.g., `F2`) denotes 2 turns, i.e., a $180^\circ$ turn
- [1] **Objective:** Solve the four white edge pieces to build a cross on the first layer
- [1] **Constraint:** Each white edge piece has a secondary sticker color; that secondary color must match the adjacent center piece
- [1] **Cube Orientation Change:** Once the cross is finished, keep the white cross on the bottom face ($D$) for the remainder of the solve
- [1] **Objective:** Fill in all four corner pieces that have a white sticker
- [1] If it is in the top layer, rotate `U` until the corner is directly above where it belongs, held at the **UFR** (Up-Front-Right) position
- [1] If the white sticker faces Right: execute `R U R'` (inserts the corner into the bottom layer with white facing down)
- [1] If the white sticker faces Front: execute `F' U' F` (inserts the corner into the bottom layer correctly)
- [1] If the white sticker faces Up (top): execute `R U2 R'` or `F' U2 F` to reorient the piece and reduce it to one of the two above cases, followed by inserting it
- [1] If the white corner piece is already on the bottom layer but misoriented or in the wrong slot: replace it with a non-white corner from the top layer to move the targeted corner up into the top layer, then solve it using the cases above
- [2][3] **Source Reference:** *The Rubik’s Cube Guide / Solution Set*
- [2][3] **6 Center Pieces:** Fixed to the internal core; they do not move relative to one another
- [2] They define the solved color of each face (Standard scheme: White opposite Yellow, Blue opposite Green, Red opposite Orange)
- [3] **12 Edge Pieces:** Pieces with two colored stickers
- [3] **8 Corner Pieces:** Pieces with three colored stickers
- [3] Clockwise turn: `F`, `B`, `R`, `L`, `U`, `D`
- [3] Counter-clockwise (inverted) turn: Denoted by an apostrophe or lowercase `i` (e.g., `Fi`, `Li`, `Ri` / `F'`, `L'`, `R'`)
- [3] **Action:** Identify white edge pieces scattered across the cube
- [3] **Goal:** Align each white edge piece with the white center and match its second color directly with the corresponding adjacent lateral center (e.g., white-red edge aligned with white and red centers)
- [3] **Order:** Must be solved before corner placement to establish the primary directional anchor
- [1][3] **Action:** Locate corner pieces containing a white sticker
- [1] **State manipulation:** Position the corner directly above its target slot between the matching two lateral colored centers
- [1][2] **Trigger Move / Key Sequence:** Move the target slot up, rotate the top layer to insert the piece, and bring the slot back down to maintain previously placed cross edges intact
- [4][5] **Source Reference:** World Cube Association Official Regulations (Article 12: Notation)
- [1][6] **`F` (Front):** Rotate the front face $90^\circ$ clockwise
- [6] **`B` (Back):** Rotate the back face $90^\circ$ clockwise
- [6] **`L` (Left):** Rotate the left face $90^\circ$ clockwise
- [6] **`R` (Right):** Rotate the right face $90^\circ$ clockwise
- [6] **`U` (Up):** Rotate the upper/top face $90^\circ$ clockwise
- [6] **`D` (Down):** Rotate the lower/bottom face $90^\circ$ clockwise
- [1][6] **Prime (`'`):** Indicates an anti-clockwise (counter-clockwise) rotation of $90^\circ$
- [1][6] **Double (`2`):** Indicates a rotation of $180^\circ$ (e.g., `R2`, `U2`)

## Step 1: Inserting first-layer corners (Fact: To place a corner without breaking the cross, you lift its target slot into the top layer, turn the top to bring the corner in, and turn the slot back down.)
Broadly (hunch): When inserting a corner into the bottom layer, why move the target slot up into the top layer first? Options: (1) To connect it directly to the corner before returning down (2) To make room for turning the bottom face independently (3) To spin the center pieces into matching orientations
Learner guessed: (1) To connect it directly to the corner before returning down
Broadly (teaching): You bring the slot up to connect it directly to the corner before returning down. To place a corner without breaking the cross, you lift its target slot into the top layer, turn the top to bring the corner in, and turn the slot back down. Moving the slot up lets the top layer join the pieces together, and moving it back down restores the cross piece while dropping the corner into place.
  - Lift the slot: Turning a side face moves the empty target slot into the top layer, temporarily lifting one solved cross edge out of the base.
  - Join and return: Turning the top layer pairs the corner into that slot, and turning the side face back down restores the cross edge while tucking the corner in.
Broadly (check): A solver lifts a corner's target slot into the top layer and pairs the corner into it, but then stops without making another turn. What is true of the cube at that moment?
  (1) All four cross edges remain solved in the base layer, while the corner waits above. [wrong idea: all pieces in the base layer remain solved throughout the sequence]
  (2) The corner and slot are paired in the top layer, but one cross edge remains out of the base. [right]
  (3) The corner is seated in the bottom layer, but it sits between the wrong side centers. [wrong idea: the corner stays in the base layer automatically]
Learner picked: (2) The corner and slot are paired in the top layer, but one cross edge remains out of the base., gut: sure (thinking: Lifting the slot brought one cross edge up into the top layer to meet the corner, so until that face is turned back down, that cross edge is still out of place.)
Broadly (verdict it): Lifting the slot brought one cross edge up with it. Turning the slot back down is what restores the cross edge to the base.

## Step 2: Inserting first-layer corners (Fact: With the white cross on the bottom and a corner directly above its slot, executing R U R' inserts the corner when its white sticker faces right.)
Broadly (hunch): If a white corner sits in the top-front-right spot with white facing right, what sequence places it into the bottom layer? Options: (1) R U R' (2) F' U' F (3) R U2 R'
Learner guessed: (1) R U R'
Broadly (teaching): R U R' is exactly the sequence that places it into the bottom layer. With the white cross on the bottom and a corner directly above its slot, executing R U R' inserts the corner when its white sticker faces right. R lifts the target slot to meet the corner, U pairs the white stickers, and R' returns them together to the bottom layer.
  - Lift the slot: Turning R brings the bottom-right slot into the top layer along with its cross edge.
  - Join and restore: Turning U pairs the corner into the slot, and turning R' puts the paired slot and cross edge back into the bottom layer.
Broadly (check): A corner piece with white facing right sits in the top layer directly above its slot. A solver turns R and then U, pairing the pieces. What does the final turn R' do?
  (1) It separates the corner from its matching slot pieces. [wrong idea: undoes the pairing move]
  (2) It twists the corner in place to face a different direction. [wrong idea: rotates corner orientation in place]
  (3) It lowers the paired corner and its cross edge back into the bottom layer. [right]
Learner picked: (3) It lowers the paired corner and its cross edge back into the bottom layer., gut: sure (thinking: R' undoes the lift from R, bringing the paired corner and the cross edge back down into the bottom layer.)
Broadly (verdict it): That's it. R' restores the lifted cross edge while seating the newly joined corner into place.

## Step 3: Inserting first-layer corners (Fact: With the white cross on the bottom and a corner directly above its slot, executing F' U' F inserts the corner when its white sticker faces front.)
Broadly (hunch): If a white corner sits in the top-front-right spot with white facing front, what sequence places it into the bottom layer?
Learner: F' U' F
Broadly (teaching): Using F' U' F targets the front-facing sticker directly. With the white cross on the bottom and a corner directly above its slot, executing F' U' F inserts the corner when its white sticker faces front. Turning F' lifts the bottom slot up to meet the front sticker, U' sweeps the corner in to pair with its edge, and F restores the cross to the bottom.
  - Open the slot: Turning F' brings the bottom slot up into the top layer along the front face.
  - Connect the corner: Turning U' drives the corner into the lifted slot, pairing white sticker to white sticker.
Broadly (check): A corner sits directly above its slot with its white sticker facing front. The solver turns F' and then U'. What does the final turn F do to the cube?
  (1) It returns the paired corner and its cross edge down into the bottom layer. [right]
  (2) It twists the corner in place to face its white sticker to the right side. [wrong idea: twists the corner sticker orientation in the top layer]
  (3) It separates the corner from the edge so the cross edge can drop down alone. [wrong idea: undoes the pairing rather than restoring the cross]
Learner picked: (1) It returns the paired corner and its cross edge down into the bottom layer., gut: sure (thinking: F' lifted the slot up, U' paired the corner, so turning F reverses the lift and brings the corner and cross edge back down to the bottom layer.)
Broadly (verdict it): That's it. Turning F undoes the lift from F', putting the cross edge back and placing the corner in its solved spot.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first build a cross around the base center because the centers are fixed and define the colors of each face. You make sure each edge piece matches both the base center and its side center, and if an edge is flipped, you turn it out into another layer to reorient it so it can go back in correctly. Each layer is solved one sticker at a time, so a solved piece never has to move again. Then you insert the corners between their three matching centers by lifting the target slot into the top layer, pairing the corner with it, and turning the face back down because that restores the cross edge while putting the corner into the base. You use moves like R U R' if the white sticker faces right or F' U' F if it faces front, because standard notation tells you which face to turn ninety degrees clockwise or counterclockwise to connect the pieces and bring them home.
Broadly: You described how the cross pieces anchor to their centers and how moves like R U R' and F' U' F bring corners home by lifting and restoring the slot. We'll go back over whether solved pieces ever need to move out of place temporarily to let new pieces in.
  [missed, reopened: slot-lift-and-insert]

## Step 4: Inserting first-layer corners (another go at the same Fact) (Fact: To place a corner without breaking the cross, you lift its target slot into the top layer, turn the top to bring the corner in, and turn the slot back down.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noted that once an edge piece is solved, solved pieces never move again. In fact, a solved cross piece must move out of the base momentarily to collect its corner before coming right back. To place a corner without breaking the cross, you lift its target slot into the top layer, turn the top to bring the corner in, and turn the slot back down. Moving the slot temporarily takes one solved edge out of the base, but turning that face back down restores the edge with the corner attached.
  - Step 1: Count the solved base edges: Before placing a corner, all 4 white cross edges sit solved in the base.
  - Step 2: Move 1 solved edge away: Turning 1 side face lifts the target slot into the top layer, leaving only 3 cross edges in the base and 1 in the top.
  - Step 3: Connect the pieces: Turning the top face by 1 quarter-turn brings the corner piece into that lifted slot.
  - Step 4: Return all pieces: Turning the side face 1 quarter-turn back down restores that 1 cross edge, giving 4 solved cross edges plus 1 solved corner.
Broadly (check): A solver starts with 4 completed cross edges in the bottom layer, lifts an empty corner slot into the top layer, and stops. How many solved cross edges are currently in the bottom layer?
  (1) All 4 cross edges remain in the bottom layer. [wrong idea: solved pieces never move again during the solve]
  (2) Exactly 3 cross edges remain in the bottom layer. [right]
Learner picked: (2) Exactly 3 cross edges remain in the bottom layer., gut: sure (thinking: Lifting the corner slot lifts one of the cross edges into the top layer, leaving only 3 cross edges in the bottom layer until it's turned back down.)
Broadly (verdict it): Lifting the target slot pulls one cross edge into the top layer. It stays out until you turn that side face back down.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you start by making a cross around the base center, matching each edge piece to both the base and its side center. If an edge is flipped, you move it out to reorient it and put it back. Then, to place the corners between their three matching centers, you actually have to lift the slot up into the top layer—which temporarily moves a solved cross edge out of place—pair the corner with it, and bring the slot back down to restore the cross edge with the corner in place. You use standard move notation like R U R' if the white sticker faces right or F' U' F if it faces front to lift the slot, connect the pieces, and return them to the base.
Broadly: You tied every piece together, showing how lifting the slot temporarily displaces a cross edge so you can pair the corner and bring them both down. You've got the full first-layer solve down cleanly.
  [landed]

## Close
Broadly: You saw that placing a piece without breaking solved work always means temporarily lifting that work out of the way and bringing it right back down. Solving the second layer starts with that exact same rhythm: using the top layer to connect an edge with its corner before restoring the bottom layer.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly re-taught how lifting the target slot temporarily displaces a cross edge using a numbered step-by-step worked example (\"Step 1: Count the solved base edges\").",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The teaching effectively introduced corner insertion notation and caught the learner's persistent misconception during the goal explanation. Broadly re-taught the underlying mechanics with a concrete numerical walkthrough, allowing the learner to fully grasp and explain the process."
}

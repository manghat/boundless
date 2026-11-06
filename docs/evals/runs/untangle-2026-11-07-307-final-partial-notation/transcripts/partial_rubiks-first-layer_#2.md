Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What decides which color a face on a standard cube must become? Options: (1) The color of the single center piece fixed in the middle of that side. (2) The color shared by the majority of edge pieces currently on that side. (3) The color of the four corner pieces already sitting around that side.
  Learner chose: The color of the single center piece fixed in the middle of that side. (right) Thinking: The center piece never moves so it sets the color for that whole side.
- Q: What does an apostrophe after a face letter tell you to do? Options: (1) Turn that face one quarter-turn clockwise while looking directly at it. (2) Turn that face one quarter-turn counterclockwise while looking directly at it. (3) Turn that face two quarter-turns in either direction.
  Learner chose: Turn that face one quarter-turn counterclockwise while looking directly at it. (right) Thinking: The apostrophe means prime, which is counterclockwise.
- Q: What makes a white cross on the top face fully solved? Options: (1) All four edge stickers on the top face show white, regardless of side colors. (2) Each white edge piece also matches the color of the side center it touches. (3) The four top corners match the center color before placing the edges.
  Learner chose: All four edge stickers on the top face show white, regardless of side colors. (wrong) Thinking: As long as you get the white stickers in a cross on top, that part is done and solved.
- Q: Where does a corner piece with white, red, and blue stickers belong? Options: (1) In the slot between the white center and the centers opposite red and blue. (2) In the corner slot sitting between the white, red, and blue center pieces. (3) In any corner slot adjacent to the white center piece.
  Learner chose: In the corner slot sitting between the white, red, and blue center pieces. (right) Thinking: A corner has three colors, so it has to go between the three matching centers: white, red, and blue.
- Q: Why can you not simply twist a side face up to insert a bottom corner directly into the top layer? Options: (1) The upward turn changes the fixed relationship between the center colors. (2) The upward turn pushes an already solved cross edge out of position. (3) The corner piece physically blocks the rotation of the adjacent faces.
  Learner chose: The upward turn pushes an already solved cross edge out of position. (right) Thinking: Turning the side up will move an edge that is already in place on top, and once a piece is solved it shouldn't be moved.

## Route
1. Notation and cube anatomy: Center pieces never move relative to each other and define the final color of each face. | A letter followed by an apostrophe means a quarter-turn counterclockwise when looking directly at that face.
2. First Layer Cross: A white cross is only solved when each white edge piece also matches the color of the side center piece beside it. [page 3, exact] | Matching a white edge to its side center on top and turning that side twice moves the edge into the white cross without disturbing the others. [page 3, exact]
3. First Layer Corners: Turning a side face down to grab a corner piece and restoring that side puts the corner into position while keeping the cross edges intact. [page 6, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/history/official/2019-05-01/)
[3] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[4] How to Solve a Rubik's Cube: Beginner's Method Step by Step (https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/)
[5] Step 1: First Layer Edges (https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/step-1-first-layer-edges/)
[6] How To Solve The White Corners Of The Rubik's Cube (https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/step-2-first-layer-corners/)
- [1][2] **Document Reference**: *WCA Regulations*, Article 12: Notation (Regulation 12a)
- [2] `F` = Front face
- [2] `B` = Back face
- [2] `R` = Right face
- [2] `L` = Left face
- [2] `U` = Upper face
- [2] `D` = Bottom face
- [2] Marked with an apostrophe: `F'`, `B'`, `R'`, `L'`, `U'`, `D'`
- [2] Marked with a `2`: `F2`, `B2`, `R2`, `L2`, `U2`, `D2`
- [3] **Source**: *Rubik’s® 3×3 Solve Guide* (rubiks.com)
- [3] **State/Goal**: Move all 4 white edge pieces to surround the yellow center piece on the `UP` face
- [3] Bring white edge tiles to the top face
- [3] As you place them, rotate the `UP` face to clear an empty spot so sliding in another white edge around the yellow center does not kick out previously placed white edges
- [3] **State/Goal**: Move all white edges from the yellow face down to the white face, forming the white cross on the bottom layer while aligning their secondary colors with the respective center pieces
- [3] Keep the yellow face on top
- [3] Match one white edge’s adjoining side tile to its corresponding center piece by rotating the `UP` face
- [3] Rotate the front face twice (`F2`) to join the white edge with the white center on the bottom face
- [3] Repeat this sequence for all 4 white edges
- [3] **State/Goal**: Move the 4 white corner pieces into the bottom face so each corner’s two side tiles match their respective center faces, completing the entire first layer
- [3] Position a white corner in the top layer directly above the empty bottom-corner position where it belongs to avoid disrupting corners already placed
- [3] **Right Trigger**: `R U R' [U']` (Hand mechanics: right thumb on middle tile of the right side’s bottom face, middle/ring fingers on the top layer to turn the right face, index finger turns the top layer, then rotate the right hand back to the start)
- [3] **Left Trigger**: `L' U' L [U]` (performed symmetrically with the left hand)
- [3] If a corner is stuck in the bottom layer facing any direction: perform a Right Trigger with the piece on the bottom-right front face to bring it up to the top layer
- [3] Once the corner is in the top layer, align it and execute the trigger to drop it into the bottom layer without disturbing the cross
- [4] **Source**: *Ruwix: Beginner's Method Step by Step*
- [5] **Goal**: Build the cross directly on the white face, ensuring every edge tile aligns with both the white center and the adjacent side center
- [5] Move sequence: `F U' R U`
- [5] `F` takes the edge into the equator (middle layer)
- [5] `U'` brings the target slot into position on top
- [5] `R` rotates the edge back into the top face in the correct orientation
- [5] `U` restores the original top layer alignment
- [5] Move sequence: `F' U' R U` (or `F2` followed by `F U' R U`)
- [6] **Goal**: Insert each corner with the white face pointing to the top layer, using standard algorithms depending on where the white sticker faces
- [6] Move sequence: `R' D' R`
- [6] Changes: Drops the right slot down, draws the corner in from the bottom layer, and restores the right cross edge
- [6] Move sequence: `F D F'`
- [6] Changes: Moves the front slot out of the way, slides the corner piece in, and restores the front cross edge
- [6] Move sequence: `R' D2' R D R' D' R`
- [6] Alternative sequence: `R2 D' R2 D R2`
- [6] Changes: Re-orients the bottom-facing sticker to a side-facing sticker, then cycles it into the target top slot without breaking existing cross edges

## Step 1: First Layer Cross (Fact: A white cross is only solved when each white edge piece also matches the color of the side center piece beside it.)
Broadly (hunch): When you put a white edge next to the white center, what else needs to match for that edge to be fully solved? Options: (1) The side center right next to it (2) The corner pieces on that same face (3) The yellow center directly opposite
Learner guessed: (1) The side center right next to it
Broadly (teaching): Matching the side center right next to that edge is exactly what finishes the placement. A white cross is only solved when each white edge piece also matches the color of the side center piece beside it. An edge piece has two colored stickers, so both colors must match their respective centers to sit in the correct spot on the cube.
  - Look at both stickers on the edge piece: Every edge piece has two colors, such as white and green, rather than just one.
  - Connect the edge to the white center: The white sticker aligns with the white center on the white face.
  - Match the edge to its side center: The second sticker on that same edge piece must line up directly with the side center piece that shares its color.
Broadly (check): A cube shows four white edge stickers surrounding the white center, but the white-orange edge sits next to the red center piece. What does this mean for the cross?
  (1) The cross is already solved because all four white stickers form a plus shape on the white face. [wrong idea: top color match is sufficient]
  (2) The cross is not solved because that edge piece does not match the side center piece beside it. [right]
  (3) The cross is solved now, but the red center piece must be twisted to match the orange edge later. [wrong idea: center pieces can be realigned later]
Learner picked: (2) The cross is not solved because that edge piece does not match the side center piece beside it., gut: think-so (thinking: The lesson just said that each white edge piece also has to match the side center piece beside it.)
Broadly (verdict it): That's it. Since the white-orange edge sits against the red center instead of the orange center, the edge is in the wrong slot.

## Step 2: First Layer Cross (Fact: Matching a white edge to its side center on top and turning that side twice moves the edge into the white cross without disturbing the others.)
Broadly (hunch): Once a white edge's side color matches its side center, how far do you turn that front face to drop it onto the white face? Options: (1) One quarter turn (2) A half turn of two clicks (3) Three quarter turns
Learner guessed: (2) A half turn of two clicks
Broadly (teaching): A half turn of two clicks is right on target: turning that side face twice brings the piece directly around to meet the white face. Matching a white edge to its side center on top and turning that side twice moves the edge into the white cross without disturbing the others. Rotating that single side face by two turns sweeps only the matching edge down to the opposite side, leaving all other cross edges where they were.
  - Align the side color: First line up the white edge piece with its matching side center piece in the top layer.
  - Turn the side twice: Turn that matching side face twice to deposit the white edge piece directly into the white cross.
Broadly (check): Two white edges are already solved in the white cross. You match a third white edge to its blue side center on top and turn the blue face twice. What happens to the two edges already solved?
  (1) They get knocked out of place and must be rebuilt from scratch. [wrong idea: turning any face displaces all previously solved cross edges]
  (2) They stay intact in their solved spots while the third edge joins them. [right]
  (3) They move to the opposite face and trade places with each other. [wrong idea: only one edge piece can be inserted before the rest reset]
Learner picked: (2) They stay intact in their solved spots while the third edge joins them., gut: think-so (thinking: The text just said turning that side twice moves it into the cross without disturbing the others, so solved pieces don't have to move.)
Broadly (verdict it): That's it. Turning only the blue face sweeps its edge down to the white cross without affecting the other sides.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you make the white cross by lining up the white edges with their matching side centers and turning the face twice so you don't mess up pieces that are already solved. Then you use notation turns to drop each corner into its spot between the right centers one piece at a time so once a piece is put in it never has to move again.
Broadly: You've got how the cross comes together by matching edge colors to side centers and spinning them into place without messing up the rest. Let's look back at how corners get brought in, because solved pieces actually step aside briefly and come right back.
  [missed, reopened: inserting-first-layer-corners; wrong idea stated: solved pieces never move during corner insertion]

## Step 3: First Layer Corners (Fact: Turning a side face down to grab a corner piece and restoring that side puts the corner into position while keeping the cross edges intact.)
Broadly (hunch): How do you place a corner piece into the solved layer without permanently ruining your cross?
Learner: (skipped)
Broadly (teaching): You mentioned that once a piece is put in, it never has to move again to solve the corners. Turning a side face down to grab a corner piece and restoring that side puts the corner into position while keeping the cross edges intact. Moving the side temporarily opens the slot and displaces an edge, but reversing that exact move brings the edge right back.
  - Displace 1 edge: Turn the right face down 1 quarter-turn to bring its corner slot down to grab the corner piece, which temporarily swings 1 white cross edge out of place.
  - Load 1 corner: Turn the bottom face 1 quarter-turn to slide the corner piece into that open slot.
Broadly (check): You have turned the right side down 1 turn to meet a corner, and then slid the corner into the slot with 1 bottom turn. What must happen on the 3rd move?
  (1) Leave the side face alone so the new corner stays locked without disturbing any other pieces. [wrong idea: solved pieces never move during corner insertion]
  (2) Turn the front face down 1 turn to push the remaining bottom corners into their slots. [wrong idea: all faces move in one continuous loop]
  (3) Turn the right side back up 1 turn to restore the displaced cross edge to the top layer. [right]
Learner picked: (3) Turn the right side back up 1 turn to restore the displaced cross edge to the top layer., gut: think-so (thinking: The text said reversing the move restores the side and brings the edge right back.)
Broadly (verdict it): That's it. Turning the side face back lifts both the new corner and the original cross edge right into place.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first build the white cross by matching each white edge to its side center and turning that face twice. Then to get the corners into place between their matching centers, you turn a side face down to grab the corner, slide it in, and then turn the side back up to restore the edge piece that had to temporarily step aside.
Broadly: You've got the whole sequence down, from matching the edge with its center before turning it into the cross, to bringing the side down and restoring it so the cross stays intact. You're ready to solve the entire first layer.
  [landed]

## Close
Broadly: You saw that every piece on the first layer belongs to a specific slot anchored by its neighbor centers, so moving one into place always means protecting what you already lined up. Solving the middle layer starts right from those anchored center colors as you feed edges in from below without unseating your finished first layer.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 1,
      "note": "The correct option merely repeated the teaching's phrasing ('does not match the side center piece beside it') rather than requiring reasoning about why the white-orange edge did not match the red center."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The teaching effectively helped the learner understand the mechanics of building the first layer, successfully catching and fixing a misconception during the goal explanation. By addressing how pieces temporarily step aside to insert corners, the learner was able to articulate the complete solution in their own words."
}

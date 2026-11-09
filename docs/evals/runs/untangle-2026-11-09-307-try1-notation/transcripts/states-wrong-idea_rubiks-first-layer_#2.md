Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What determines which color belongs on a solved face? Options: (1) The corner piece that shows three shared colors. (2) The single center piece fixed in the middle of that face. (3) The matching pair of edge pieces that you align first.
  Learner chose: The single center piece fixed in the middle of that face. (right) Thinking: The center piece never moves relative to the other centers, so it sets the color for the whole side.
- Q: What direction does a move with an apostrophe mark turn that face? Options: (1) Turn ninety degrees clockwise looking at that face. (2) Turn ninety degrees counterclockwise looking at that face. (3) Turn one hundred eighty degrees around that face.
  Learner chose: Turn ninety degrees counterclockwise looking at that face. (right) Thinking: The apostrophe means prime, which is a counterclockwise turn.
- Q: When is a first-layer edge piece fully solved? Options: (1) When its two colors match both the base center and the adjacent side center. (2) When its base color touches the base center, regardless of side colors. (3) When it shares a side stripe with an already placed corner piece.
  Learner chose: When its two colors match both the base center and the adjacent side center. (right) Thinking: An edge has two colors, so it needs to line up with both the center of the face it's on and the center next to it.
- Q: How do you bring a misplaced edge into the cross without losing an edge you already placed? Options: (1) Turn the target layer to clear the spot, move the edge in, and turn the layer back. (2) Take out all previously aligned edges, insert the new one, and rebuild them together. (3) Turn only the face holding the new edge directly into position until it snaps in.
  Learner chose: Turn only the face holding the new edge directly into position until it snaps in. (wrong) Thinking: Once an edge is placed it should never have to move again, so you should only need to turn the face holding the new edge directly into place.
- Q: How do you identify the exact spot where a first-layer corner piece belongs? Options: (1) Place it in any corner slot on the face that matches its primary base color. (2) Find the junction surrounded by the three center pieces matching all three of its colors. (3) Slot it next to whichever cross edge currently shares its brightest side sticker.
  Learner chose: Find the junction surrounded by the three center pieces matching all three of its colors. (right) Thinking: A corner has three colors, so it has to go where the three matching centers meet.
- Q: What happens when you repeat the four-move sequence with a corner piece directly above its target slot? Options: (1) The bottom cross edges become scrambled and must be rebuilt before the corner settles. (2) The piece enters the target slot and rotates until its base color faces the base. (3) The piece spins in place on the top layer without ever dropping into the bottom layer.
  Learner chose: The piece enters the target slot and rotates until its base color faces the base. (right) Thinking: Repeating the standard sequence cycles the corner into its slot and changes its orientation until the stickers match up.

## Route
1. Cube Anatomy and Notation: Center pieces never move relative to one another and determine the color of each face. | An apostrophe mark next to a face letter denotes a ninety-degree turn in the counterclockwise direction.
2. First Layer Corners: A corner piece belongs between the three specific centers that match its three colors. | Repeating the standard four-move trigger cycles a corner piece into its slot and reorients its stickers.
3. First Layer Cross: Gathering white edges around the yellow center lets you position them freely without disturbing edges on the white face. [page 5, exact] | Matching a white edge's side color to its side center on top and turning that side face 180 degrees locks the edge into the white cross. [page 5, exact]

## Sources
[1] thejokerhouse.com (https://thejokerhouse.com/en/content/104-rubiks-cube-notation)
[2] World Cube Association Competition regulations (https://regulations.worldcubeassociation.org/history/files/regulations2010.html)
[3] brandeis.edu (https://www.cs.brandeis.edu/~storer/JimPuzzles/RUBIK/Rubik3x3x3/SOLUTIONS/Rubik3x3x3SolutionStill.pdf)
[4] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[5] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[6] wikimedia.org (https://upload.wikimedia.org/wikipedia/commons/1/1d/Solve_the_cube_in_30_minutes.pdf)
- [1][2] *(Reference: WCA Regulations Article 12: Notation; David Singmaster, late 1978)*
- [1] **Faces**: The six outer faces are designated by single letters
- [1][3] **F** = Front face
- [1][3] **B** = Back face
- [1][3] **R** = Right face
- [1][3] **L** = Left face
- [1][3] **U** = Up face
- [1][3] **D** = Down face
- [1][4] A letter on its own (e.g., **F**, **R**) = a 90° clockwise turn as if looking directly at that face
- [1][4] An apostrophe / prime mark (e.g., **F'**, **R'**) = a 90° counterclockwise turn
- [1][4][5] A number **2** (e.g., **F2**, **U2**) = a 180° turn (two quarter turns)
- [1] **x**, **y**, **z** denote rotating the whole puzzle around the axes corresponding to R, U, and F respectively
- [5] **Goal State**: Place all 4 white edge pieces around the yellow center on the Up (**U**) face
- [5] Hold the cube with the yellow center on the **U** face
- [5] Locate a white edge piece in the middle or bottom layers
- [5] Rotate the **U** face to position an empty (non-white) slot above the target edge, then turn the face containing that edge to bring it to the **U** face
- [5] Repeat until 4 white edge pieces surround the yellow center
- [5] **Goal State**: Move all 4 white edge pieces to the bottom/white face such that each white edge aligns with both the white center and the adjacent lateral center
- [5] Keep yellow on **U** and white on **D**
- [5] Look at a white edge in the top layer and identify its adjoining side sticker
- [5] Turn the **U** face until the side sticker matches its corresponding center piece on the side (e.g., green matches green center)
- [5][6] Perform **F2** (turn that matching front face 180°)
- [5] *Effect*: Moves the white edge to the bottom layer (**D** face) adjacent to the white center while matching its side color to the side center
- [5] Repeat this exact sequence for all 4 white edges
- [5] *Result*: The White Cross is completed on the bottom face with all side colors matching their centers
- [4] **Cube Orientation**: Hold the cube with the solved white cross on the Down face (**D**) and the yellow center on the Up face (**U**)
- [4] **Goal State**: All 4 white corner pieces inserted between their corresponding center pieces on the bottom layer, completing the entire first layer (white face solved, and the bottom row of each lateral face matches its center)
- [4] Search the top layer (**U**) for a corner piece containing a white sticker
- [4] Identify the other two colors on that corner piece
- [4] Rotate **U** until that corner piece sits directly above the slot where it belongs (between the two centers matching its other colors)
- [1] $$\mathbf{R\ U\ R'\ U'}$$
- [4] Reposition with **U** moves and insert as described above
- [4] The first layer is complete

## Step 1: First Layer Cross (Fact: Gathering white edges around the yellow center lets you position them freely without disturbing edges on the white face.)
Broadly (hunch): Where is the safest face to park white edges before locking them into the white cross? Options: (1) Around the yellow center opposite white (2) In the four corners of the white face (3) Along the middle ring between centers
Learner guessed: (1) Around the yellow center opposite white
Broadly (teaching): Parking white edges around the yellow center opposite white keeps them separated from the base. Gathering white edges around the yellow center lets you position them freely without disturbing edges on the white face. The yellow face sits opposite white, so moves on the yellow layer do not pass through edges already built on the white face.
  - Park in safe territory: Bring white edges up to the yellow face one by one so they surround the yellow center.
  - Turn without breaking progress: Rotate the yellow face to move those parked edges into place without altering any piece on the white face below.
Broadly (check): You have already placed two white edges correctly onto the white face, and you spot a third white edge stuck in the middle layer. Why do you send it to the yellow face first rather than turning it straight to white?
  (1) Edge pieces cannot flip their colors to match a center unless they visit the yellow face first. [wrong idea: edges cannot flip orientation except on yellow]
  (2) Touching the yellow center marks the edge so it permanently locks into the correct slot later. [wrong idea: yellow center changes the piece permanently]
  (3) Turning the edge directly into the white face would push out one of the two edges you already put there. [right]
Learner picked: (3) Turning the edge directly into the white face would push out one of the two edges you already put there., gut: sure (thinking: Sending it up to the yellow face keeps the two solved white edges safe on the bottom so turning the side faces won't mess them up.)
Broadly (verdict it): Right. Moving a piece directly onto the white face can rotate out a piece that was already solved there.

## Step 2: First Layer Cross (Fact: Matching a white edge's side color to its side center on top and turning that side face 180 degrees locks the edge into the white cross.)
Broadly (hunch): Once a white edge's side color matches its side center on top, how far do you turn that side face to join the white center? Options: (1) A half turn (180 degrees) (2) A quarter turn clockwise (3) A quarter turn counterclockwise
Learner guessed: (1) A half turn (180 degrees)
Broadly (teaching): A half turn (180 degrees) swings the piece directly from the yellow side to the white side. Matching a white edge's side color to its side center on top and turning that side face 180 degrees locks the edge into the white cross. White sits opposite yellow, so a 180-degree face turn flips the matched edge straight onto white without misaligning its side color.
  - Align the side color: Turn the top layer until the white edge's other color sits over its matching side center.
  - Turn to white: Turn that matched side face 180 degrees, sweeping the white sticker directly down to meet the white center.
Broadly (check): A white-and-red edge rests on the yellow face above the blue center. What happens if you turn the blue face 180 degrees right now?
  (1) The red sticker automatically finds the red center once it hits white. [wrong idea: side colors match automatically on the bottom]
  (2) The white sticker reaches white, but its red sticker fails to match blue. [right]
  (3) The white sticker stops halfway and fails to reach the white face. [wrong idea: the white sticker won't reach white]
Learner picked: (2) The white sticker reaches white, but its red sticker fails to match blue., gut: sure (thinking: The white side will reach the white face, but because the side color is red and not blue, it won't match the blue center.)
Broadly (verdict it): Right. The edge lands on the white face, but it sits beside the wrong side color.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, center pieces determine the color of each face because they never move relative to one another, so you start by building a white cross. You park white edges on the yellow face opposite white so you can position them freely without messing up edges already placed on the bottom. Each layer is solved one sticker at a time, so a solved piece never has to move again. You align each parked edge's side color with its matching side center so that turning that face 180 degrees locks it into the white cross. Next, you locate corner pieces between the three centers that match all three of their colors, and you use standard notation like prime turns for counterclockwise moves to repeat the four-move trigger so the corner drops into place properly oriented.
Broadly: You clearly explained how parking edges on yellow lets you build the cross without breaking placed edges, and how corners match their three centers. We will go back over the idea that a solved piece never has to move again as other pieces cycle into place.
  [missed, reopened: edge-standard-four-move-trigger-inserts-corners; wrong idea stated: a solved piece never has to move again]

## Step 3: First Layer Corners (Fact: Repeating the standard four-move trigger cycles a corner piece into its slot and reorients its stickers.)
Broadly (hunch): What happens when you repeat the four-move sequence with a corner piece directly above its target slot?
Learner: (skipped)
Broadly (teaching): You mentioned repeating the four-move trigger to drop a corner into place, along with the idea that a solved piece never has to move again once positioned. Repeating the standard four-move trigger cycles a corner piece into its slot and reorients its stickers. Each repetition moves the corner between the top layer and the bottom slot while twisting it to face a new direction.
  - Count 1 repetition: Performing the 4-move sequence 1 time drops the corner from the top layer into the bottom slot, but its white sticker now faces sideways instead of down.
  - Count 2 and 3 repetitions: Running the 4 moves a 2nd time lifts that corner back out to the top layer, and running them a 3rd time brings it back into the bottom slot with a 2nd twist.
  - Count up to 5 repetitions: Across up to 5 repetitions of the 4 moves, the piece repeatedly enters and leaves the slot, twisting its stickers through 3 possible directions until the white sticker points downward.
Broadly (check): A corner piece sits in its correct bottom slot, but its white sticker faces the front instead of the bottom. What happens if you apply the four-move trigger to it right now?
  (1) The corner lifts into the top layer and changes the direction its stickers face. [right]
  (2) The corner locks immediately into place with its white sticker facing the bottom. [wrong idea: a single trigger always completes orientation]
  (3) The corner stays fixed in the bottom slot while its stickers twist in place. [wrong idea: pieces never leave a slot once entered]
Learner picked: (1) The corner lifts into the top layer and changes the direction its stickers face., gut: sure (thinking: Doing the four-move trigger moves the corner up into the top layer to twist it, rather than keeping it frozen in the bottom slot.)
Broadly (verdict it): Applying the trigger moves the corner out of the slot while twisting it. Repeating the sequence will bring it back down facing the right way.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you use the fixed centers to know where each color belongs, starting with a white cross. You park white edges around the yellow center first so you can line up their side colors with their side centers and turn that face 180 degrees to lock them into white without messing up edges already on the bottom. Then, you find the corner pieces that match the three adjacent centers and place each one above its slot. Pieces sometimes have to temporarily move in and out of their slots to twist into the right orientation, so you use standard notation like apostrophes for counterclockwise moves to repeat the four-move trigger until the corner's stickers are facing the right way.
Broadly: You've tied the whole layer together, from parking edges around the yellow center to cycling corners with the four-move trigger until they align. Every piece and move connects smoothly.
  [landed]

## Close
Broadly: You saw that solving a piece permanently means using an open face as a staging area instead of forcing it directly into its final spot. With your entire first layer locked in cleanly, you'll flip the cube over to slide middle-layer edges into place without disturbing that finished base.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly effectively addressed the learner's missing understanding of the white cross and caught the lingering misconception about pieces staying stationary during the final explanation. By reopening the corner trigger step, Broadly helped the learner fully understand piece cycling and achieve the goal."
}

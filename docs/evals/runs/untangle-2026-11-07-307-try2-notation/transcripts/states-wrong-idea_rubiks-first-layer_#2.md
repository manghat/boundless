Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What determines which color a face of the cube will be when fully solved? Options: (1) The first corner piece you place in that layer (2) The color that already appears on the majority of edge pieces on that side (3) The single fixed center piece in the middle of that side
  Learner chose: The single fixed center piece in the middle of that side (right) Thinking: The center piece never moves relative to the others, so that tells you what color the face has to be.
- Q: What direction does the turn go when a letter has an apostrophe after it, like R'? Options: (1) A half turn of one hundred eighty degrees (2) A ninety-degree clockwise turn looking from the opposite side (3) A ninety-degree counterclockwise turn facing that side
  Learner chose: A ninety-degree counterclockwise turn facing that side (right) Thinking: The apostrophe means prime, which is a counterclockwise turn.
- Q: When is an edge piece considered properly solved in the white cross? Options: (1) When its white sticker faces up and its second sticker matches the side center next to it (2) When its side color matches the corner pieces sitting directly beside it (3) When its white sticker faces up on the white side, regardless of its other color
  Learner chose: When its white sticker faces up on the white side, regardless of its other color (wrong) Thinking: Since we solve it one sticker at a time, once the white sticker is facing up on the white side, that piece is solved.
- Q: How do you identify the one slot where a specific corner piece belongs? Options: (1) Any corner slot in that layer works as long as the white sticker points up (2) Find the junction where all three adjacent center colors match the corner colors (3) Find two side centers that match, regardless of the color of the third center
  Learner chose: Any corner slot in that layer works as long as the white sticker points up (wrong) Thinking: Since we solve it one sticker at a time, any slot on the white side works as long as the white sticker is pointing up.

## Route
1. Faces and Move Notation: A cube center piece never changes position relative to other centers, so its color identifies that whole face. | An apostrophe next to a face letter means a ninety-degree turn counterclockwise while looking directly at that face.
2. The White Cross: An edge piece has two colors and must align with both center pieces to be solved. [page 3, exact] | Placing all four white edges around the yellow center makes matching them to their side centers easy. [page 2, exact] | Turning a matched edge's side face by 180 degrees brings it down into the completed white cross. [page 2, exact]
3. First-Layer Corners: A corner piece has three colors and belongs in the one slot between all three matching centers. [page 3, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[3] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[4] iitm.ac.in (https://www.cse.iitm.ac.in/~kalyantv/pdf/Rubix_cube_solution.pdf)
[5] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/history/official/2023-02-01/)
[6] Rubik's Cube: How to Read Algorithms (Full Notation Guide) (https://www.youtube.com/watch?v=24eHm4ri8WM)
- [1] *Official international governing body for twisty puzzle competitions
- [2][3] *Official publisher/brand manual defining standard beginner layer-by-layer methods
- [4] *Academic archive of the standardized foundational guide and algorithm sets
- [5] The World Cube Association Article 12 defines outer slice face moves for $N \times N \times N$ cubes based on standard orientation
- [5] **$F$**: Front face
- [5] **$B$**: Back face
- [5] **$R$**: Right face
- [5] **$L$**: Left face
- [5] **$U$**: Upper face
- [5] **$D$**: Bottom (Down) face
- [5] **Clockwise 90°:** Denoted by the bare letter: `F`, `B`, `R`, `L`, `U`, `D`
- [6] (Clockwise when looking directly at that specific face
- [5][6] **Counter-clockwise (Anti-clockwise) 90°:** Denoted by a prime symbol or `i` (in older guides): `F'`, `B'`, `R'`, `L'`, `U'`, `D'` (or `Fi`, `Bi`, `Ri`, `Li`, `Ui`, `Di`)
- [5] **180° Turn:** Denoted by a following numeral 2: `F2`, `B2`, `R2`, `L2`, `U2`, `D2`
- [3] The official guides require solving the first layer strictly layer-by-layer (not sticker-by-sticker), preserving fixed center positions
- [2][3] Standard beginner convention designates **White** as the primary first layer, opposite **Yellow**
- [2] **Goal / Target State:** The 4 white edge pieces are placed around the yellow center piece on the Upper (`U`) face
- [2] Centers do not move relative to one another (Yellow remains on `U`, White remains on `D`)
- [2] White edge pieces are lifted sequentially from the middle or bottom layers onto the `U` face
- [2] Locate a white edge piece
- [2][6] If a white edge is trapped or misoriented, rotate the outer slice containing it (such as `F` or `R`) to swing it into position
- [2] Rotate the `U` face (`U`, `U'`, or `U2`) before bringing a new white edge up, clearing any already-placed white edge pieces so they are not knocked out
- [2] Hold the cube with the Daisy on the `U` face (Yellow center on top)
- [2][5] Perform a $180^\circ$ rotation of that lateral face (e.g., `F2` or `R2`)
- [3] Surrounding completed cross edges remain intact
- [6] `R'`: Lowers the target slot out of the top layer
- [6] `D'`: Sweeps the corner piece into position/alters its orientation
- [6] `R`: Restores the top cross edge
- [6] `D`: Restores the bottom layer for subsequent cycling
- [3] If a corner piece is already in the target layer but flipped or in the wrong slot, execute the sequence once to evict it into the opposite layer, then re-insert it into its proper position

## Step 1: The White Cross (Fact: An edge piece has two colors and must align with both center pieces to be solved.)
Broadly (hunch): When you put a white edge in place, what does its other color need to match? Options: (1) The center piece on its side (2) Any edge next to it (3) The yellow center opposite it
Learner guessed: (1) The center piece on its side
Broadly (teaching): Matching the side center piece alongside the white center is exactly what makes the piece fit into the whole cube. An edge piece has two colors and must align with both center pieces to be solved. Every edge piece is a single solid block with two colored stickers that always move together.
  - Look at an edge piece as one solid block: An edge piece never has just one color. It always has two colors sharing a single plastic block that moves as one unit.
  - Compare both colors to their neighbors: One color belongs next to the white center, while the other color belongs next to a side center.
  - Confirm both sides line up: If only the white sticker touches the white center while the side sticker mismatches the side center, the piece is in the wrong place.
Broadly (check): A white-and-red edge piece has its white sticker next to the white center, but its red sticker sits next to the blue center. What describes this piece?
  (1) It is solved because the white sticker touches the white center. [wrong idea: Matching one face is enough to solve an edge piece]
  (2) It is unsolved because the red sticker does not match the red center. [right]
  (3) It is half-solved because only one of its two stickers is in place. [wrong idea: Stickers can be solved independently of their piece]
Learner picked: (2) It is unsolved because the red sticker does not match the red center., gut: sure (thinking: The edge is a single physical block with two colors, so both stickers have to match their centers. Since red is next to blue, it's not solved.)
Broadly (verdict it): That's it. An edge piece is only solved when both of its colors line up with both matching centers.

## Step 2: The White Cross (Fact: Placing all four white edges around the yellow center makes matching them to their side centers easy.)
Broadly (hunch): Where do beginner methods gather white edges before making the white cross? Options: (1) Around the yellow center (2) Directly on the white side (3) Scattered across the middle layer
Learner guessed: (2) Directly on the white side
Broadly (teaching): Putting the edges directly on the white side sounds direct, but gathering them around the yellow center first is the beginner trick. Placing all four white edges around the yellow center makes matching them to their side centers easy. You can turn the layer with the yellow center freely to match each edge's other color without breaking any edges you already solved.
  - Gather on the opposite side: The yellow center sits opposite the white center. Bring all four white edge pieces up around the yellow center first.
  - Line up one side color: Turn the layer with the yellow center until one edge's side color matches its side center. Because the other edges are still on this yellow side, turning it does not mess up any finished pieces.
Broadly (check): You have all four white edge pieces gathered around the yellow center, and the white-and-green edge sits over the orange center. What move lines it up with the green center?
  (1) Turn the layer with the yellow center until the green sticker sits over the green center. [right]
  (2) Flip the white-and-green edge piece in place so its green sticker meets the orange center. [wrong idea: flip the edge piece in place instead of rotating the layer]
  (3) Turn the green side face until green meets the white-and-green edge piece. [wrong idea: turn the side face instead of the layer holding the edges]
Learner picked: (1) Turn the layer with the yellow center until the green sticker sits over the green center., gut: sure (thinking: We rotate the yellow face to match the edge's side sticker to the green center piece.)
Broadly (verdict it): That's it. Rotating that layer moves the edge piece around until its green sticker lines up with the green center, leaving the rest of the cube safe.

## Step 3: The White Cross (Fact: Turning a matched edge's side face by 180 degrees brings it down into the completed white cross.)
Broadly (hunch): How many degrees do you turn a side face to flip an edge from the top face to the bottom face? Options: (1) 180 degrees (2) 90 degrees clockwise (3) 90 degrees counter-clockwise
Learner guessed: (1) 180 degrees
Broadly (teaching): Turning a side face 180 degrees carries an edge straight from the top face down to the bottom face. Turning a matched edge's side face by 180 degrees brings it down into the completed white cross. A half turn of that side face swings the edge piece directly from the yellow center to the opposite white center while keeping its side color lined up.
  - Match the side sticker first: Keep the white-and-blue edge around the yellow center until its blue sticker lines up with the blue center.
  - Swing it down to white: Turn the blue side face by 180 degrees, carrying the white sticker down next to the white center while the blue sticker stays locked to blue.
Broadly (check): You have lined up a white-and-red edge over the red center at the top. Why does turning that red side face 180 degrees solve this edge in the white cross?
  (1) It moves the white sticker to the bottom face, even though it breaks the match on the red side. [wrong idea: a 180-degree turn separates the edge's side sticker from its center]
  (2) It brings the white sticker next to the white center while keeping the red sticker aligned with the red center. [right]
  (3) It rotates the red face just 90 degrees to move the edge onto the side layer. [wrong idea: a 90-degree turn is what places an edge into the opposite face]
Learner picked: (2) It brings the white sticker next to the white center while keeping the red sticker aligned with the red center., gut: sure (thinking: Turning the red face 180 degrees brings the white sticker down to match the white center, while the red sticker stays aligned with the red center.)
Broadly (verdict it): That's it. Swapping the top edge to the bottom along the red face places white with white and keeps red with red.

## Step 4: First-Layer Corners (Fact: A corner piece has three colors and belongs in the one slot between all three matching centers.)
Broadly (hunch): How many colored centers must touch the slot where a single corner piece belongs? Options: (1) Three centers (2) Two centers (3) Four centers
Learner guessed: (1) Three centers
Broadly (teaching): Three centers is right on the mark. A corner piece has three colors and belongs in the one slot between all three matching centers. Each corner piece is a single solid block whose three colored stickers must line up with the three faces that meet at that point.
  - Look at all three stickers: A corner piece is one solid piece with three colors, such as white, red, and blue.
  - Find the meeting point of their centers: There is only one place on the cube where those exact three colors meet.
Broadly (check): A corner piece has white, blue, and orange stickers. Which slot does this piece belong in?
  (1) Any corner slot between the white and blue centers, regardless of the third center. [wrong idea: matching two colors is enough to solve a corner]
  (2) Any corner slot in the white layer where the white sticker can point toward the white face. [wrong idea: only the primary face color matters for placement]
  (3) The single corner slot located between the white, blue, and orange centers. [right]
Learner picked: (3) The single corner slot located between the white, blue, and orange centers., gut: sure (thinking: The corner is one solid piece with three colors, so it has to go into the specific spot where the white, blue, and orange centers meet.)
Broadly (verdict it): That's it. All three stickers on the piece must align with their three matching center pieces.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you identify each face by its fixed center piece because the centers never change positions relative to each other, and you use standard notation where a letter with an apostrophe means a counterclockwise turn. Then you gather all four white edge pieces around the yellow center so that you can freely rotate that layer to align each edge's side color with its matching side center piece without disrupting other pieces. Once an edge's side sticker matches its center, you turn that side face 180 degrees so that the edge swings directly down to form the white cross with both colors properly aligned. Each layer is solved one sticker at a time, so a solved piece never has to move again. Finally, you place each corner piece into the exact slot between its three matching colored centers because a corner is a solid piece with three stickers that must all line up with their adjacent faces.
Broadly: You clearly explained how pieces have multiple colors that must match all their adjacent centers, from building the cross around yellow to slotting corners between three centers. We will go back over the idea that the cube is solved sticker by sticker rather than piece by piece.
  [missed, reopened: edge-piece-two-colors; wrong idea stated: a cube is solved one sticker at a time]

## Step 5: The White Cross (another go at the same Fact) (Fact: An edge piece has two colors and must align with both center pieces to be solved.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): A cube cannot be solved one sticker at a time because each piece is a solid block. Putting a white sticker on the white face only solves half of that piece. An edge piece has two colors and must align with both center pieces to be solved. The two colors are fixed to one solid block, so aligning only one color can still leave the other color pointing at the wrong center.
  - Count the stickers on a single edge block: Pick up 1 edge piece, such as the white-and-blue edge: it has exactly 2 colored stickers that are permanently attached to the same piece of plastic.
  - Place 1 sticker next to its center: Turn the piece so its 1 white sticker touches the 1 white center. Now check the remaining 1 sticker on that same block: it is blue.
  - Check the second center match: Look at the side center next to that blue sticker. If that 1 side center is red instead of blue, only 1 of the 2 colors matches, so 0 whole edges are solved.
  - Verify the required total of 2 matches: A solved edge must match 2 out of 2 adjacent centers: the white sticker touches the white center, and the blue sticker touches the blue center.
Broadly (check): A white-and-orange edge piece sits in the white cross layer with its white sticker touching the white center, but its orange sticker sits next to the green center. Why is this edge unsolved?
  (1) Any white edge can fit into any white edge slot, regardless of what its second color is. [wrong idea: Edge pieces can fit into any edge slot regardless of their second color]
  (2) The edge is actually solved on the white side, and only its side sticker needs to be corrected later. [wrong idea: Matching one sticker on the target face is sufficient to solve the piece]
  (3) The solid block has two colors, so it is unsolved until both stickers match their adjacent centers. [right]
Learner picked: (3) The solid block has two colors, so it is unsolved until both stickers match their adjacent centers., gut: sure (thinking: The edge is a single physical block with two stickers, so just matching white isn't enough—both stickers have to line up with their matching centers.)
Broadly (verdict it): That's it. An edge is a single physical piece with two colors, so both must align with their centers to be solved.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you read move notation where an apostrophe indicates a counterclockwise turn, and you use the fixed center pieces to know which color belongs on each face. Instead of solving sticker by sticker, you have to solve whole pieces at once because each edge and corner is a solid block with multiple colors. You first gather the four white edges around the yellow center, rotate that layer until each edge's side color matches its side center, and turn that face 180 degrees to form the white cross. Finally, you solve each corner piece by putting it into the specific slot where all three of its colors match the adjacent center pieces.
Broadly: You clearly laid out how center pieces define each face and how whole pieces—both edges and corners—must match all adjacent centers at once. That completes your explanation of solving the first layer cleanly.
  [landed]

## Close
Broadly: You shifted from seeing a face as a set of separate stickers to seeing each piece as a solid, multi-colored block that belongs in exactly one place. From here, you will learn the four-move sequence that tucks those three-colored corners right into their target slots without breaking your white cross.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 5,
      "note": "Broadly re-taught that an edge piece has two colors using a worked example with specific numbers after the learner stated that layers are solved one sticker at a time.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively guided the learner through cube notation and first-layer mechanics. When the learner revealed a persistent misconception during the goal explanation, Broadly appropriately reopened the relevant Fact with a concrete worked example to resolve it."
}

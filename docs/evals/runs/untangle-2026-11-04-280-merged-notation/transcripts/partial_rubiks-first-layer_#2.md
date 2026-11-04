Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: Which pieces determine the solved color of each face? Options: (1) The four middle edge pieces on that face. (2) The single center piece on that face. (3) The four corner pieces on that face.
  Learner chose: The single center piece on that face. (right) Thinking: Center pieces don't move around, so they set the color for the whole side.
- Q: What direction does a move with an apostrophe indicate? Options: (1) Turning that face counterclockwise. (2) Turning the face directly across from it. (3) Turning that face two quarter turns.
  Learner chose: Turning that face counterclockwise. (right) Thinking: The apostrophe means prime, which is counterclockwise.
- Q: What makes a white cross edge fully solved? Options: (1) Its side color touches any matching corner piece next to it. (2) Its white sticker touches the white center piece. (3) Its white sticker touches white and its side color touches that side center.
  Learner chose: Its white sticker touches the white center piece. (wrong) Thinking: Since we're doing the white cross, the white sticker just needs to connect to the white center.
- Q: Where must a corner piece with white, blue, and red stickers go? Options: (1) Between the white, blue, and red center pieces. (2) Into any of the four corner spots on the white face. (3) Between the blue and red centers on the opposite yellow face.
  Learner chose: Between the white, blue, and red center pieces. (right) Thinking: A corner has three colors, so it needs to fit between those three matching centers.
- Q: What happens when a corner is directly beneath its target spot and you repeat the four-move trigger sequence? Options: (1) It trades places with the opposite corner on the bottom layer. (2) It enters the target slot and twists until the white sticker faces down. (3) It keeps the corner in place while flipping the adjacent edge piece.
  Learner chose: I don't know Thinking: I'm not sure what the four-move trigger does to the corner if you keep repeating it.

## Route
1. Faces and Notation: A cube's center pieces never change position relative to each other. | An apostrophe after a face letter means turning that face counterclockwise.
2. The First-Layer Cross: A cross edge is solved only when its colors line up with both the white center and the adjacent side center. [ungrounded] | Turning a side face brings an aligned edge directly up into the top layer without twisting its orientation. [ungrounded]
3. First-Layer Corners: A first-layer corner must sit directly below its target position in the bottom layer before being inserted. [ungrounded]

## Sources
[1] worldcubeassociation.org (https://regulations.worldcubeassociation.org/history/files/2014-04-03/wca-regulations-and-guidelines.pdf)
[2] randelshofer.ch (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[3] cubelelo.com (https://www.cubelelo.com/blogs/cubing/understanding-rubik-s-cube-notation-for-every-wca-puzzle)
[4] David Singmaster Solution (https://van-ness.com/Kurt/Hobbies/RubiksCube/3x3x3/DavidSingmasterSolution.htm)
[5] speedsolving.com (https://www.speedsolving.com/wiki/index.php/Singmaster_notation)
- [1][2] **Standards Body / Governing Reference:** World Cube Association competition regulations
- [2] `F` = Front face
- [2] `B` = Back face
- [2] `R` = Right face
- [2] `L` = Left face
- [2] `U` = Upper face
- [2] `D` = Bottom (Down) face
- [2][3] **12a2 (Counter clockwise, 90 degrees):** Denoted by an apostrophe (`'`), pronounced prime: `F'`, `B'`, `R'`, `L'`, `U'`, `D'`
- [2] **12a3 / 12a4 (180 degrees / Half-turn):** Denoted by a `2`: `F2`, `B2`, `R2`, `L2`, `U2`, `D2` (or `2'` for counter-clockwise half-turns)
- [4] **Author / Reference:** David Singmaster, Polytechnic of the South Bank, London
- [4] Defines the six faces of the cube by their initials: `R` (Right), `L` (Left), `F` (Front), `B` (Back), `U` (Up), `D` (Down)
- [5] Single letters denote a 90-degree (quarter turn) clockwise rotation of that face
- [5] Appending `'` (or `-1` / `i`) denotes a 90-degree counterclockwise rotation
- [5] Appending `2` denotes a 180-degree turn (half turn)

## Step 1: The First-Layer Cross (Fact: A cross edge is solved only when its colors line up with both the white center and the adjacent side center.)
Broadly (hunch): When an edge piece is properly placed in the white cross, what does its non-white sticker touch? Options: (1) Any adjacent center sticker (2) The center sticker of the same color (3) A matching corner piece sticker
Learner guessed: (2) The center sticker of the same color
Broadly (teaching): You pictured the non-white sticker matching the center sticker of that same color. That exact match is what locks the whole piece into place. A cross edge is solved only when its colors line up with both the white center and the adjacent side center. Every edge piece has two colored stickers, so both stickers must meet their matching fixed center pieces at the same time.
  - Two stickers per edge: An edge piece always belongs between two specific centers because it carries two colors.
  - Fixed center anchors: Because center pieces never move relative to each other, an edge piece has only one correct slot on the entire cube.
  - Checking both sides: Matching white to the white center puts the piece on the right face, but matching the side color puts it in the right slot.
Broadly (check): A white-and-red edge piece has its white sticker next to the white center, but its red sticker is next to the green center. What must happen to solve this piece?
  (1) Leave it in place, because its white sticker already touches the white center. [wrong idea: matching only top color]
  (2) Move it to the slot between the white center and the red center. [right]
  (3) Rotate the green center piece until its color matches the red sticker. [wrong idea: centers can be turned to match placed edges]
Learner picked: (2) Move it to the slot between the white center and the red center., gut: think-so (thinking: The teaching just said it has to go between the white center and the red center so both colors line up.)
Broadly (verdict it): That's it. It belongs strictly between the white and red centers so both colors line up.

## Step 2: The First-Layer Cross (Fact: Turning a side face brings an aligned edge directly up into the top layer without twisting its orientation.)
Broadly (hunch): If a white edge matches its side center in the middle layer, how do you move it to the top face? Options: (1) Turn that side face ninety degrees (2) Turn the top face ninety degrees (3) Turn the entire cube upside down
Learner guessed: (1) Turn that side face ninety degrees
Broadly (teaching): Turning that side face brings the edge directly where it belongs. When the side colors already match, a simple face turn sweeps the piece up to the white center while keeping its colors facing the right way. Turning a side face brings an aligned edge directly up into the top layer without twisting its orientation. Rotating the matching side face carries the edge along that face's outer circle, so its side sticker stays glued to that face all the way up to the top.
  - Match the side sticker: When an edge piece has white on one side and a color on the other, start by lining up that non-white sticker with its matching side center.
  - Turn that face directly: Turn the matched side face toward the top layer. The edge travels along the rim of that face, arriving at the white center with both colors in place.
Broadly (check): A white-and-green edge sits in the bottom layer with its green sticker touching the green center. What happens when you turn the green face a half turn toward the top?
  (1) The edge arrives at the top, but its green sticker faces up instead of white. [wrong idea: Turning the face twists the stickers backward]
  (2) The edge moves into the middle layer and needs another turn to reach the top. [wrong idea: Edges in the bottom layer need to be moved to the middle layer first]
  (3) The edge slots into the top layer with both its white and green stickers matched. [right]
Learner picked: (3) The edge slots into the top layer with both its white and green stickers matched., gut: think-so (thinking: The text said turning that face directly brings the edge up with both colors in place.)
Broadly (verdict it): Rotating that face carries the green sticker right along with it. The piece joins the white center with both colors aligned.

## Step 3: First-Layer Corners (Fact: A first-layer corner must sit directly below its target position in the bottom layer before being inserted.)
Broadly (hunch): Before inserting a corner piece into the top layer, where should it be positioned? Options: (1) Directly underneath its goal slot (2) Directly opposite on the top layer (3) In any random bottom corner slot
Learner guessed: (1) Directly underneath its goal slot
Broadly (teaching): Placing the corner piece directly underneath its goal slot puts it in position to be inserted. A first-layer corner must sit directly below its target position in the bottom layer before being inserted. Moving a corner into the top layer only lifts it straight up into the spot directly above it without disturbing the rest of the layer.
  - Find the matching slot: Look at the three colors on your corner piece and find the top-layer spot sitting between those same three center colors.
  - Turn the bottom layer: Rotate the bottom face until the corner piece sits in the column directly underneath that target spot.
Broadly (check): A corner piece with white, green, and orange stickers sits in the bottom layer under the red and blue centers. What move prepares this piece to go into the white layer?
  (1) Lift it straight into the top layer immediately from where it rests. [wrong idea: insert immediately regardless of position]
  (2) Turn the bottom layer until the piece sits directly under the green and orange centers. [right]
  (3) Rotate the top layer until the green and orange centers meet the corner. [wrong idea: rotate the entire cube or top layer instead of bottom]
Learner picked: (2) Turn the bottom layer until the piece sits directly under the green and orange centers., gut: think-so (thinking: The text says to turn the bottom layer until the corner sits directly under the target spot.)
Broadly (verdict it): That lines the corner up directly below its target slot so lifting it puts it between the correct centers.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross by lining up each edge's side sticker with its center and turning that face up to the white center. Once an edge is placed, it stays solved and never needs to move again. Then you find the white corners, move the bottom layer so each corner is right under where it needs to go between its matching centers, and lift them straight up one by one to finish the layer.
Broadly: You clearly laid out how aligning the edges with their side centers sets up the cross, and how positioning corners right below their target spots completes the layer. That wraps up how the pieces come together for the first layer.
  [landed]

## Close
Broadly: You saw that every piece belongs to a specific address defined by its side centers, not just the white face alone. From there, repeating a four-move sequence will lift that primed corner straight into its home without disturbing the cross.

---

{
  "prematureAdvance": [
    {
      "step": 0,
      "note": "Broadly closed after the learner explicitly expressed the wrong idea that \"Once an edge is placed, it stays solved and never needs to move again\" and thought corners are just \"lift[ed] straight up\"."
    }
  ],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [
    {
      "step": 3,
      "note": "Broadly stated that \"Moving a corner into the top layer only lifts it straight up into the spot directly above it without disturbing the rest of the layer\", which is physically impossible on a Rubik's cube without multi-move algorithms that temporarily displace other pieces."
    }
  ],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": false,
  "summary": "Broadly covered basic edge and corner alignment concepts but completely omitted move notation and the mechanics of corner insertion. As a result, the learner finished the session retaining the explicit misconception that solved pieces never move again."
}

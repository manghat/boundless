Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the white center piece relative to the yellow center piece when you turn faces? Options: (1) The white center always stays on the side opposite the yellow center. (2) The white center can swap spots with the yellow center. (3) The white center can move to sit next to the yellow center.
  Learner chose: The white center always stays on the side opposite the yellow center. (right) Thinking: Center pieces are fixed relative to each other, so white is always opposite yellow.
- Q: What turn does a move marked with an apostrophe indicate? Options: (1) Turn the face directly opposite the listed face clockwise. (2) Turn that face a half circle instead of a quarter circle. (3) Turn that face counterclockwise looking directly at it.
  Learner chose: I don't know Thinking: I'm not sure what the apostrophe means in cube notation yet.
- Q: How can you tell if a white cross edge piece is in its correct place? Options: (1) Its white sticker matches the white center and its side sticker matches the side center. (2) Its white sticker matches the white center, regardless of the side sticker. (3) Its white sticker matches the white center and its side sticker matches an adjacent corner.
  Learner chose: Its white sticker matches the white center and its side sticker matches the side center. (right) Thinking: An edge piece has two colors, so the white side has to match the white center and the other color has to line up with the center next to it.
- Q: What must happen if moving a new edge into the cross pushes a solved edge out of place? Options: (1) Rotate the entire cube so the displaced edge becomes part of a different layer. (2) Leave the displaced edge out until all other cross pieces are inserted. (3) Move the new edge into position and reverse the initial turn to bring the solved edge back.
  Learner chose: Move the new edge into position and reverse the initial turn to bring the solved edge back. (right) Thinking: If putting a new piece in bumps an already solved edge, you'd have to undo that bump or restore it so the solved piece stays solved.
- Q: How do you identify the exact spot where a corner piece belongs? Options: (1) Find the spot framed by the three centers sharing its three colors. (2) Find any open corner slot on the face sharing its top color. (3) Find where its main face color and any one side edge color meet.
  Learner chose: Find the spot framed by the three centers sharing its three colors. (right) Thinking: A corner has three colors, so it has to go in the corner spot where all three matching center pieces meet.
- Q: What does a properly solved first layer look like on its sides? Options: (1) The bottom face is solid, and each side forms a matching row with its center. (2) The bottom face is solid, but side colors do not need to match their centers yet. (3) The bottom face is solid, and two opposing sides match their centers while two stay mixed.
  Learner chose: The bottom face is solid, and each side forms a matching row with its center. (right) Thinking: The bottom face should all be one color, and all the side stickers on that layer have to line up with their matching center pieces.

## Route
1. The First-Layer Cross: A completed cross edge must match both the face center color and the adjacent side center color. | Inserting an edge piece into the cross often requires a temporary turn to make room followed by restoring solved edges.
2. First-Layer Corners: A first-layer corner piece has three colors and belongs between the three centers that share those exact colors. | A solved first layer forms a solid color on the base face and a matching row of three stickers on every adjacent side.
3. Move Notation: An apostrophe after a face letter means a 90-degree counter-clockwise turn of that face. [page 2, exact] | The number 2 after a face letter means a 180-degree turn of that face. [page 2, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] WCA 3x3 (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[3] Rubik's Cube - Wikipedia (https://en.wikipedia.org/wiki/Rubik%27s_Cube)
[4] WCA Regulations - January 2026 | World Cube Association (https://www.worldcubeassociation.org/posts/wca-regulations-january-2026)
[5] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[6] The LBL Method for Beginners | Speed Cubing Made Simple (https://speedcubeshop.com/a/blog/the-lbl-method-for-beginners-speed-cubing-made-simple)
- [1][2] **URL:** `https://www.worldcubeassociation.org/regulations/#puzzles` / WCA Regulations & Guidelines
- [3][4] **Origin/Context:** The official governing body for twisty puzzle competitions; defines standard Singmaster-derived face move notation
- [2] `F` = Front face
- [2] `B` = Back face
- [2] `R` = Right face
- [2] `L` = Left face
- [2] `U` = Up / Upper face
- [2] `D` = Down / Bottom face
- [2][5] An apostrophe (e.g., `F'`, `R'`, `U'`, `L'`) = 90° counter-clockwise turn
- [2][5] The number 2 (e.g., `F2`, `R2`, `U2`) = 180° turn (half turn)
- [5] **URL:** Stanford University student/faculty archive document
- [5][6] **Context:** University-hosted algorithmic breakdown of the Layer-by-Layer (LBL) method
- [5] **Goal:** Solve the four white edges to build a cross on the first layer
- [5] When completed, the white sticker matches the white center, and the secondary color matches the adjacent center piece
- [5] **Transfer to Base:** Execute a `180°` face turn (such as `F2`, `R2`, `B2`, or `L2` depending on which face is matched) to rotate the edge into the white face
- [5] **State Change:** The edge piece moves from the top layer to the bottom layer while preserving the alignment of its non-white sticker with the lateral center
- [5][6] The bottom layer displays an all-white face, and all 4 side edges and corners form matched `T`-shapes (or solid bottom rows) matching the respective lateral center pieces

## Step 1: Move Notation (Fact: An apostrophe after a face letter means a 90-degree counter-clockwise turn of that face.)
Broadly (hunch): When a move letter has an apostrophe next to it, which way does that face turn? Options: (1) Clockwise (2) Counter-clockwise (3) A full 180-degree turn
Learner guessed: (2) Counter-clockwise
Broadly (teaching): Counter-clockwise is the exact direction an apostrophe signals. An apostrophe after a face letter means a 90-degree counter-clockwise turn of that face. The bare letter stands for a standard quarter-turn clockwise, so the apostrophe marks its opposite direction.
  - The baseline turn: A face letter written alone, like R or U, directs a 90-degree clockwise turn as you look straight at that face.
  - The inverted turn: Adding an apostrophe, like R' or U', tells you to rotate that same face 90 degrees counter-clockwise instead.
Broadly (check): You hold the cube looking directly at the green face and carry out the move F, followed by F'. Where do the pieces on the green face end up?
  (1) Every piece on the green face returns to its starting position. [right]
  (2) Every piece on the green face ends up turned 180 degrees from where it started. [wrong idea: Both turns move the face in the same direction, accumulating a half turn.]
  (3) The entire cube is turned upside down while the green face stays in place. [wrong idea: The apostrophe inverts the entire cube rather than turning the face backward.]
Learner picked: (1) Every piece on the green face returns to its starting position., gut: sure (thinking: F turns it 90 degrees clockwise, and F' turns it 90 degrees counter-clockwise right back, so everything ends up back where it started.)
Broadly (verdict it): A 90-degree clockwise turn followed by a 90-degree counter-clockwise turn brings the face right back to where it began.

## Step 2: Move Notation (Fact: The number 2 after a face letter means a 180-degree turn of that face.)
Broadly (hunch): When the number 2 appears right after a face letter, how far does that face turn? Options: (1) A quarter turn (90 degrees) (2) A half turn (180 degrees) (3) Two full turns (720 degrees)
Learner guessed: (2) A half turn (180 degrees)
Broadly (teaching): A half turn of 180 degrees is exactly what the number 2 indicates. The number 2 after a face letter means a 180-degree turn of that face. A single face letter means one quarter turn of 90 degrees, so adding 2 doubles that turn to 180 degrees.
  - Doubling a turn: A letter alone tells you to turn that face 90 degrees. Placing a 2 right after it tells you to turn that face twice in a row, making a 180-degree turn.
  - Turn direction: Turning a face 180 degrees clockwise lands every piece in the same spot as turning it 180 degrees counter-clockwise. Because of that, a 180-degree turn reaches the same state in either direction.
Broadly (check): You look directly at the front face and carry out the move F2. How does the final position compare if you turn the face clockwise versus counter-clockwise?
  (1) The pieces end up in the exact same position either way. [right]
  (2) The pieces end up in two opposite positions depending on which way you turn. [wrong idea: Direction changes the outcome of a 180-degree turn]
  (3) The pieces end up back in their original starting positions. [wrong idea: A 2 move returns the face to its starting state]
Learner picked: (1) The pieces end up in the exact same position either way., gut: sure (thinking: Turning 180 degrees clockwise or counter-clockwise puts every piece in the exact same spot because a half turn in either direction ends up halfway around the circle.)
Broadly (verdict it): Turning 180 degrees clockwise lands every piece in the exact same spot as turning 180 degrees counter-clockwise.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you follow move notation where a letter means a 90-degree clockwise turn, an apostrophe means a 90-degree counter-clockwise turn, and a 2 means a 180-degree turn. You use these moves to build the cross first because edge pieces have two colors that must match both the face center and side center. Each layer is solved one sticker at a time, so a solved piece never has to move again. Then you insert the corners because they have three colors that need to line up with all three matching centers, so the first layer ends up completely solid on the bottom with matching rows around the sides.
Broadly: You clearly understand how moves turn the faces and how edge and corner pieces match their centers to complete the bottom layer. We'll revisit what happens when bringing in a new edge piece so already placed pieces aren't lost.
  [missed, reopened: edge-inserting-edges-without-breaking-solved-ones; wrong idea stated: a solved piece never moves again when inserting new pieces]

## Step 3: The First-Layer Cross (Fact: Inserting an edge piece into the cross often requires a temporary turn to make room followed by restoring solved edges.)
Broadly (hunch): What must happen if moving a new edge into the cross pushes a solved edge out of place?
Learner: (skipped)
Broadly (teaching): You noted that once a piece is solved it never has to move again, but bringing in new pieces often forces an already solved piece out of position for a moment. Inserting an edge piece into the cross often requires a temporary turn to make room followed by restoring solved edges. The path needed to bring a new edge into place frequently passes through a spot already occupied by a solved edge.
  - Count the solved edges: Imagine 2 of the 4 cross edges are already solved in place.
  - Make 1 temporary turn: To slot the 3rd edge in, turning its target face 90 degrees pushes 1 of your 2 solved edges out of position.
  - Insert the edge: Moving the target piece into the cross now completes that 3rd edge.
  - Restore the displaced piece: Turning that first face 90 degrees back brings the displaced solved edge right back into place, leaving all 3 edges solved.
Broadly (check): You have 3 cross edges solved in place. Bringing the 4th edge into its slot knocks 1 of the solved edges away. What do you do to finish the cross?
  (1) Find a way to slide the 4th piece in without letting any solved edge leave its spot at any point. [wrong idea: a solved piece must never move again]
  (2) Place the 4th edge and then reverse the turn that bumped the solved edge to bring it back. [right]
  (3) Finish putting the 4th edge in and leave the bumped edge to be re-solved from scratch at the very end. [wrong idea: displaced pieces should be left alone and fixed later as new steps]
Learner picked: (2) Place the 4th edge and then reverse the turn that bumped the solved edge to bring it back., gut: sure (thinking: You temporarily move a solved edge out of the way to get the new edge in, and then you reverse that move to bring the solved edge back.)
Broadly (verdict it): That's it. Making room temporarily lets you insert the piece, and reversing that turn restores the solved edge.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you follow move notation where a face letter alone is a 90-degree clockwise turn, an apostrophe makes it 90 degrees counter-clockwise, and a 2 means a 180-degree turn. You start by making the cross with edges matching both the center and side centers, which sometimes means temporarily displacing a solved piece and then reversing your move to restore it. Then you place the corner pieces matching all three adjacent centers until the bottom face is solid and each side has a matching row.
Broadly: You tied notation, building the cross while protecting solved edges, and placing the three-colored corners cleanly together. You have the whole first layer and its notation down.
  [landed]

## Close
Broadly: You see that every move on the cube can be undone by turning that same face right back the opposite way. That exact undo idea is how you solve the middle layer next without scrambling the first layer you just built.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The tutor efficiently targeted the unknown move notation identified in edge finding. When the learner revealed a persistent misconception during the goal explanation, the tutor effectively reopened the relevant fact and helped the learner achieve complete understanding."
}

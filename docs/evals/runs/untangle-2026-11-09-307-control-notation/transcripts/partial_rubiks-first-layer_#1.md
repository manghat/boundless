Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the white center piece when you turn faces on the cube? Options: (1) It stays opposite the yellow center and only rotates in place. (2) It can swap places with any adjacent edge piece on that face. (3) It moves to a different face as the turns shift the layers around.
  Learner chose: It stays opposite the yellow center and only rotates in place. (right) Thinking: The center pieces don't actually change faces, they just stay put in the middle.
- Q: What turn does the symbol U' tell you to make? Options: (1) Turn the top face a quarter turn counterclockwise looking down at it. (2) Turn the top face two quarter turns in a row. (3) Turn the entire cube upside down without moving any face.
  Learner chose: Turn the top face a quarter turn counterclockwise looking down at it. (right) Thinking: U means the up face, and the apostrophe means counterclockwise.
- Q: What makes a white edge piece correctly placed in the white cross? Options: (1) Its white sticker matches the white center and its second color matches the side center. (2) Its white sticker matches the white center, regardless of its second color. (3) Its white sticker sits next to any two solved white corner pieces.
  Learner chose: Its white sticker matches the white center, regardless of its second color. (wrong) Thinking: Since we're just solving the white layer one sticker at a time, having the white sticker match the white center should mean it's solved.
- Q: How do you know which corner slot a white-red-blue corner piece belongs in? Options: (1) It belongs in any corner slot that has a white sticker on top. (2) It belongs where the white, red, and blue center pieces meet. (3) It belongs in either corner slot next to the red-blue edge piece.
  Learner chose: It belongs in any corner slot that has a white sticker on top. (wrong) Thinking: Since we're just solving the white layer one sticker at a time, any corner spot on the white side should work as long as the white sticker is there.

## Route
1. Notation and piece types: Center pieces never change their positions relative to each other on a standard cube. | An apostrophe after a face letter means turning that face counterclockwise while looking directly at it.
2. The first-layer cross: A white edge piece is only solved when its white sticker meets the white center and its other color matches the side center. [page 6] | Turning the front face twice moves an aligned white edge from the top face down to form the white cross on the bottom. [page 6, exact]
3. First-layer corners: A corner piece belongs between the three centers that share all three of its colors. [page 6]

## Sources
[1] Rubik's Cube: How to Read Algorithms (Full Notation Guide) (https://www.youtube.com/watch?v=24eHm4ri8WM)
[2] Meep. (https://meep.cubing.net/wcanotation.html)
[3] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[4] Understanding Rubik’s Cube Notation For Every WCA Puzzle (https://www.cubelelo.com/blogs/cubing/understanding-rubik-s-cube-notation-for-every-wca-puzzle)
[5] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
[6] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
- [1][2] **F** = Front face
- [1][2] **B** = Back face
- [1][2] **R** = Right face
- [1][2] **L** = Left face
- [1][2] **U** = Up face
- [1][2] **D** = Down face
- [2][3][4] **Base letter alone** (e.g., `F`, `R`, `U`): Turn that face **90 degrees clockwise** relative to that face
- [1][2][3][5] **Letter with apostrophe / prime** (e.g., `F'`, `R'`, `U'`, or legacy `Fi`, `Ri`, `Ui`): Turn that face **90 degrees counter-clockwise**
- [1][2][3][4] **Letter followed by 2** (e.g., `F2`, `R2`, `U2`): Rotate that face **180 degrees**
- [3][6] **Goal**: Solve the four white edge pieces around the white center so each adjoining colored tile matches its lateral center piece
- [6] Move the four white edge pieces around the yellow center piece
- [6] Rotate the Up face (`U` / `U'`) until the adjoining tile of a white edge piece matches its side center piece
- [6] Rotate the front face twice (`F2`) to position the white edge to the bottom (white face)
- [6] Repeat for all four white edge pieces until the white cross is completed on the bottom layer
- [6] With the white cross on the bottom (yellow face on top), place each white corner piece directly above the target bottom slot
- [5] *(or transcribed in older notation: $R \ U \ Ri \ Ui$)*

## Step 1: The first-layer cross (Fact: A white edge piece is only solved when its white sticker meets the white center and its other color matches the side center.)
Broadly (hunch): When you put a white edge next to the white center, what else needs to match? Options: (1) Nothing else needs to match (2) The side color must match the side center (3) The opposite corner must match
Learner guessed: (1) Nothing else needs to match
Broadly (teaching): It looks tempting to think nothing else needs to match as long as the white sticker is next to the white center. Every edge piece is one solid plastic block carrying two colors at once. A white edge piece is only solved when its white sticker meets the white center and its other color matches the side center. Edge pieces cannot be split apart, so matching only one sticker leaves the rest of the layer misaligned with the neighboring faces.
  - Look at the whole piece: An edge is a single physical piece with two visible stickers that always stay joined together.
  - Check the side face: If the white side touches the white center, look at the edge piece's second color on the side wall.
  - Line up both centers: The edge only sits in its true home when that second color lines up with the side center of the exact same color.
Broadly (check): A white edge piece sits beside the white center, but its second color is green while the side center is red. What happens if you leave it there and finish the white cross?
  (1) The white cross will be completely correct because all four white stickers meet the white center. [wrong idea: only top color matters]
  (2) The adjacent corner pieces will be able to bridge the difference between the green and red faces later. [wrong idea: corners can fix mismatched edges]
  (3) The white cross will be broken because the green sticker will not align with its matching green center. [right]
Learner picked: (3) The white cross will be broken because the green sticker will not align with its matching green center., gut: think-so (thinking: The text just said it's only solved when the other color matches the side center, so if green doesn't match red it's not right.)
Broadly (verdict it): That's it. That edge belongs between the white center and the green center, not next to the red center.

## Step 2: The first-layer cross (Fact: Turning the front face twice moves an aligned white edge from the top face down to form the white cross on the bottom.)
Broadly (hunch): After matching an edge's side color on the top face, what turn brings it down to the white center on the bottom? Options: (1) A single quarter turn of the front face (2) A half turn of the front face (3) A quarter turn of the top face
Learner guessed: (2) A half turn of the front face
Broadly (teaching): A half turn of the front face brings the piece straight across. Turning the front face twice moves an aligned white edge from the top face down to form the white cross on the bottom. A half turn flips an edge 180 degrees from the top of that face straight down to the bottom without disturbing the other solved sides.
  - Line up the side color: First turn the top face until the edge piece's side sticker matches its side center on the front face.
  - Turn the front face twice: Rotate the front face two quarter turns, written as F2, to swing the piece to the bottom face.
Broadly (check): A white-blue edge sits on the top face with its blue sticker matched to the blue front center. What happens to this piece when you turn the front face twice?
  (1) It travels across to the back face while staying on the top. [wrong idea: a half turn moves the piece to the opposite side face]
  (2) It stops halfway down on the side of the front face without reaching the white center. [wrong idea: quarter turn versus half turn confusion]
  (3) It joins the white center on the bottom while staying matched to the blue center. [right]
Learner picked: (3) It joins the white center on the bottom while staying matched to the blue center., gut: think-so (thinking: The text said turning the front face twice moves it down to form the white cross on the bottom.)
Broadly (verdict it): Right. The two front turns swing the white sticker to the bottom and keep blue lined up with blue.

## Step 3: First-layer corners (Fact: A corner piece belongs between the three centers that share all three of its colors.)
Broadly (hunch): How do you know which slot a corner piece belongs in? Options: (1) Any open corner on the white face (2) The slot between the three matching centers (3) Opposite the matching centers
Learner guessed: (1) Any open corner on the white face
Broadly (teaching): Putting a corner into any open spot on the white face will place white on the face, but its side stickers must also line up with the rest of the cube. A corner piece belongs between the three centers that share all three of its colors. Each corner piece has three stickers, and center pieces never change places, so only one unique corner slot touches those exact three centers.
  - Look at all three colors on the corner: A corner piece is a single solid block with three colored stickers, such as white, green, and red.
  - Find the matching centers: Because center pieces define the color of each face, you look for the spot where the white, green, and red center faces meet.
Broadly (check): A corner piece has white, red, and green stickers. You put it in the corner spot between the white, red, and blue centers. What happens to this corner piece?
  (1) It is placed correctly because its white sticker still matches the white center. [wrong idea: only matching the base face color is needed]
  (2) It is in the wrong slot because its green sticker sits against a blue center. [right]
  (3) It can be turned in place so the green sticker changes to blue. [wrong idea: corners can swap stickers between faces]
Learner picked: (2) It is in the wrong slot because its green sticker sits against a blue center., gut: think-so (thinking: The lesson says it belongs between the three centers that share all three colors, so green doesn't go with blue.)
Broadly (verdict it): That's it. A corner only belongs between the three centers that share all three of its colors.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross on the bottom by lining up each edge piece's side color with its matching center and turning the front twice. Then you put each corner piece into the spot between the three centers that match all its colors so every sticker fits into place permanently.
Broadly: You nailed how both the edges and corners have to lock into all their matching centers to complete the first layer. You brought the whole sequence together smoothly.
  [landed]

## Close
Broadly: You discovered that pieces are defined by every color they carry rather than just the white face alone. With every first-layer piece locked to its matching side centers, you can turn the cube upside down to place the edges of the middle layer without disturbing what you just built.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [
    {
      "step": 0,
      "note": "Broadly tells the learner to \"turn the cube upside down to place the edges of the middle layer\", which is misleading because the white cross and first layer were already built on the bottom."
    }
  ],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The session successfully addressed the learner's misconception about matching only single stickers, guiding them to understand multi-sticker piece alignment for both edges and corners. The learner passed all application checks and accurately explained the first-layer procedure in their own words."
}

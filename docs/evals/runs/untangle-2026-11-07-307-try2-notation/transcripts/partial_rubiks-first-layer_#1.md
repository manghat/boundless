Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the cube faces? Options: (1) They stay in the exact same positions relative to each other. (2) They rotate to different sides of the cube whenever you turn an outer face. (3) They swap positions with each other just like the corners and edges.
  Learner chose: They stay in the exact same positions relative to each other. (right) Thinking: I remember that the center pieces never move away from each other.
- Q: What does an apostrophe after a move letter indicate? Options: (1) Turn that face one half-turn of 180 degrees. (2) Turn that face one quarter-turn counterclockwise. (3) Turn the opposite face in the standard clockwise direction.
  Learner chose: Turn that face one quarter-turn counterclockwise. (right) Thinking: I remember the apostrophe means counterclockwise, like prime.
- Q: What makes a white edge piece correctly placed in the cross? Options: (1) Its side sticker matches the colors of the two adjacent corner pieces. (2) Its white sticker touches the white center and its side sticker matches the side center. (3) Its white sticker touches the white center regardless of what color its other sticker touches.
  Learner chose: Its white sticker touches the white center and its side sticker matches the side center. (right) Thinking: To make the cross, the white part has to match the white center and the side color has to line up with that side's center.
- Q: A white-red edge is between the white and red centers, but white touches red and red touches white. What must happen to fix it? Options: (1) Swap it with the opposite edge so the two flipped pieces cancel each other out. (2) Turn the red face two times to invert the colors without changing layers. (3) Move the edge into the middle layer so a side turn can rotate its orientation.
  Learner chose: Turn the red face two times to invert the colors without changing layers. (wrong) Thinking: Since it's already between white and red, I just need to turn that face twice to flip the stickers around without messing up other spots.
- Q: How do you identify the exact spot where a white corner piece belongs? Options: (1) Put it in any corner slot that currently has an empty white space. (2) Find the corner slot surrounded by the three center colors on that piece. (3) Match its non-white front sticker to the front center, ignoring the third color.
  Learner chose: Find the corner slot surrounded by the three center colors on that piece. (right) Thinking: A corner has three colors, so it needs to go between the three centers that have those same colors.
- Q: How can you tell that the entire first layer is solved rather than just one face? Options: (1) The white face is complete and each adjacent side has a matching row of three colors. (2) All four corners match their side centers even if the edges belong to other sides. (3) All nine stickers on the white face match, regardless of the sides.
  Learner chose: The white face is complete and each adjacent side has a matching row of three colors. (right) Thinking: Solving the whole layer means the white side is done and the top row on all the surrounding sides matches up too.

## Route
1. Notation and piece types: Center pieces have one sticker and never move relative to each other. | A letter with an apostrophe means a quarter-turn counterclockwise looking directly at that face.
2. First-layer corners: A corner belongs between the three centers that share its three colors. | A fully solved first layer forms a solid color on the bottom and a matching row of three stickers on each side.
3. The White Cross: Turning a face 180 degrees moves an edge piece directly to the opposite side of that face rather than flipping its colors in place. [page 1, exact]

## Sources
[1] WCA 3x3 (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[2] How to Solve a Rubik's Cube: Beginner's Method Step by Step (https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/)
[3] 3x3 Rubik's Cube Notation for Scrambles and Algorithms (https://in.speedcube.com.au/blogs/notation-guides/3x3-rubiks-cube-notation)
[4] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[5] How to Solve a Rubik's Cube: Beginner's Method (7 Steps) (https://www.cubelelo.com/blogs/cubing/how-to-solve-a-rubiks-cube-beginners-method)
[6] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
- [1][2] **F**: Front face
- [1] **B**: Back face
- [1][2] **R**: Right face
- [1][2] **L**: Left face
- [1][2] **U**: Upper / Top face
- [1][2] **D**: Bottom / Down face
- [1][2][3] **Plain letter (e.g., `F`, `R`, `U`, `L`, `D`)**: Clockwise turn of 90 degrees as viewed directly facing that side
- [1][2] **Apostrophe / Prime (e.g., `F'`, `R'`, `U'`, `L'`, `D'`)**: Counter-clockwise turn of 90 degrees
- [1] **Number 2 (e.g., `F2`, `R2`, `U2`, `L2`, `D2`)**: 180-degree turn (clockwise or counter-clockwise produces identical piece locations)
- [4] White is standardly opposite Yellow, Blue is opposite Green, Orange is opposite Red
- [5] Form the cross
- [5] **Corners (8 pieces)**: Have 3 colors
- [6] The selected base face (standardly **White**) is completely filled
- [1] Rotate that matching face 180 degrees (`F2`, `R2`, `B2`, or `L2`) to flip the edge down to the White center
- [1] *Result*: Piece flips directly into the cross correctly oriented
- [6] Hold the cube with the solved **White Cross on the `D` (Bottom) face** and the **Yellow center on the `U` (Top) face**
- [5] Identify all three colors on the corner (White + Color A + Color B)
- [5] *(Right counter-clockwise, Down counter-clockwise, Right clockwise, Down clockwise)*
- [4] *Piece movement*: The moves temporarily drop the slot into the `D` layer, slide the piece into position, restore the White cross edge with `R`, and reset the `D` layer with `D`

## Step 1: The White Cross (Fact: Turning a face 180 degrees moves an edge piece directly to the opposite side of that face rather than flipping its colors in place.)
Broadly (hunch): What happens to an edge piece when you turn its face 180 degrees? Options: (1) It moves straight to the opposite side of that face (2) It flips its colors while staying in the same slot (3) It turns ninety degrees into an adjacent corner slot
Learner guessed: (2) It flips its colors while staying in the same slot
Broadly (teaching): Turning a face brings pieces around a circle rather than inverting them where they sit. Turning a face 180 degrees moves an edge piece directly to the opposite side of that face rather than flipping its colors in place. Every face turn swings pieces along the outer boundary of that face around its fixed center.
  - Edge motion: An edge sits between two corners along one face. Rotating that face rotates the four edge positions around the center.
  - The half-turn: A 180-degree turn is two quarter-turns in the same direction. It carries the piece straight across to the opposite edge position on that face.
Broadly (check): A white-blue edge sits in the top layer. You rotate the blue face by 180 degrees. Where does the white-blue edge end up?
  (1) In the middle layer on the side, one quarter-turn away from the top. [wrong idea: a 180 degree turn puts an edge onto a neighboring side face]
  (2) In the top layer at the same spot, with its white and blue stickers swapped. [wrong idea: turn the face twice to flip the edge in place]
  (3) In the bottom layer on the blue face, directly across from where it started. [right]
Learner picked: (3) In the bottom layer on the blue face, directly across from where it started., gut: think-so (thinking: The text just said a 180-degree turn carries the piece directly across to the opposite side of that face, so it goes to the bottom directly across from where it started.)
Broadly (verdict it): A 180-degree turn of the blue face carries the piece from the top edge straight to the opposite edge on the bottom.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The goal is to solve the first layer by using letter moves to put each piece in place one sticker at a time. First you make the white cross by lining up the edges with their centers, and then you put the white corners between their three matching centers so they never have to move again.
Broadly: You've got that corners must sit between their matching centers and the cross edges line up with their centers. We'll go back over standard move notation and how full pieces move rather than single stickers.
  [missed, reopened: edge-prime-notation-means-counterclockwise; edge-first-layer-solved-means-matching-side-bands; flip-edge-via-double-turn; wrong idea stated: a piece can be placed one sticker at a time]

## Step 2: Notation and piece types (Fact: A letter with an apostrophe means a quarter-turn counterclockwise looking directly at that face.)
Broadly (hunch): What does an apostrophe after a move letter indicate?
Learner: (skipped)
Broadly (teaching): A letter with an apostrophe means a quarter-turn counterclockwise looking directly at that face. A letter with an apostrophe means a quarter-turn counterclockwise looking directly at that face. The apostrophe marks an inverted turn, rotating that face by 90 degrees in the counterclockwise direction instead of clockwise.
  - Look at 1 face directly: Look straight at the right face with a standard 12-hour clock in mind, where the top edge points to 12.
  - Count 90 degrees: A normal move turns the face 90 degrees clockwise, moving 12 toward 3.
  - Reverse by 90 degrees: An apostrophe reverses the direction, turning the face 90 degrees counterclockwise so 12 moves toward 9.
Broadly (check): You look directly at the front face. What movement does the symbol F' direct you to make?
  (1) Turn the front face 90 degrees counterclockwise. [right]
  (2) Turn the front face 180 degrees around. [wrong idea: an apostrophe means turning twice or 180 degrees]
  (3) Turn the front face 90 degrees clockwise. [wrong idea: ignoring the apostrophe and turning clockwise]
Learner picked: (1) Turn the front face 90 degrees counterclockwise., gut: sure (thinking: The text said an apostrophe means a quarter-turn counterclockwise, so F' means turning the front face 90 degrees counterclockwise.)
Broadly (verdict it): That's it. Looking straight at that face, the apostrophe directs a quarter-turn counterclockwise.

## Step 3: First-layer corners (Fact: A fully solved first layer forms a solid color on the bottom and a matching row of three stickers on each side.)
Broadly (hunch): How can you tell that the entire first layer is solved rather than just one face?
Learner: (skipped)
Broadly (teaching): You looked at putting each piece in place one sticker at a time to complete the layer. Pieces move as solid blocks with multiple stickers, so solving a layer means looking beyond just the main face. A fully solved first layer forms a solid color on the bottom and a matching row of three stickers on each side. The 4 edge pieces and 4 corner pieces each carry side colors that must align with the side centers while their bottom stickers complete the bottom face.
  - Count the bottom stickers: The bottom face has 1 center, 4 edges, and 4 corners, giving 9 stickers that must all show 1 solid color.
  - Count the surrounding faces: There are 4 vertical faces surrounding the bottom, each touching 2 of the bottom corners and 1 bottom edge.
  - Count the matching side rows: Those 3 pieces on each side expose 3 outer stickers, creating 1 matching row of 3 stickers on all 4 sides.
Broadly (check): A cube has all 9 stickers on the bottom face showing solid white, but the red side shows white-red-blue in its bottom row. What does this show about the bottom layer?
  (1) The layer is solved as long as the 4 bottom edges match their side centers. [wrong idea: the edges alone determine if the layer is solved]
  (2) The layer is solved because all 9 stickers on the bottom face are solid white. [wrong idea: only the bottom face needs to be a solid color]
  (3) The layer is unsolved because at least one side row fails to form 3 matching stickers. [right]
Learner picked: (3) The layer is unsolved because at least one side row fails to form 3 matching stickers., gut: think-so (thinking: The text says a fully solved first layer has a matching row of three stickers on each side, so since one side doesn't match, it isn't solved.)
Broadly (verdict it): That's it. A solved layer requires a solid bottom face and matching 3-sticker rows on every side.

## Step 4: The White Cross (another go at the same Fact) (Fact: Turning a face 180 degrees moves an edge piece directly to the opposite side of that face rather than flipping its colors in place.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You mentioned placing each piece one sticker at a time, but stickers cannot move separately from their plastic block. When an edge turns, both of its colors travel together across the face. Turning a face 180 degrees moves an edge piece directly to the opposite side of that face rather than flipping its colors in place. Rotating a face turns the entire two-sticker block around the center to the opposite slot instead of turning it around inside its own slot.
  - Start at position 0 degrees: Take a green edge piece sitting at the very top (0 degrees) of the green face.
  - Turn 90 degrees: One quarter-turn moves the whole piece 90 degrees around the center to the right side of the face.
  - Turn another 90 degrees to reach 180 degrees: A second 90-degree turn brings the total rotation to 180 degrees, landing the piece at the bottom (180 degrees), directly opposite where it started.
Broadly (check): A white-orange edge sits on the left side of the orange face. If you turn the orange face 180 degrees to try to fix its orientation, what happens to that piece?
  (1) The piece stays on the left side of the orange face with its colors inverted. [wrong idea: turning a face 180 degrees flips the edge in place]
  (2) The piece travels across the orange center to the right side of the orange face. [right]
Learner picked: (2) The piece travels across the orange center to the right side of the orange face., gut: sure (thinking: The text says turning 180 degrees carries the piece directly opposite across the center, not flipping it in place, so it goes from the left to the right side.)
Broadly (verdict it): That's it. A 180-degree turn sends the edge directly across the face to the opposite slot.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The goal is to solve the first layer by using letter moves, where regular letters mean clockwise turns and apostrophes mean quarter-turns counterclockwise. You move whole pieces instead of single stickers. You first make the white cross matching the side centers, and then put the corners between their three centers so the bottom is white and each side has a matching row of three.
Broadly: You got hold of move notation, matching centers for the cross, and building the full matching side rows with the corners. We'll go back over how turning a face 180 degrees moves an edge piece across rather than flipping it in place.
  [missed, reopened: flip-edge-via-double-turn]

## Step 5: The White Cross (another go at the same Fact) (Fact: Turning a face 180 degrees moves an edge piece directly to the opposite side of that face rather than flipping its colors in place.)
Broadly (re-teach, angle: interactive)
Broadly (teaching): You noted that you move whole pieces instead of single stickers to build the cross. Here is what turning a face 180 degrees actually does to an edge piece sitting on it. Turning a face 180 degrees moves an edge piece directly to the opposite side of that face rather than flipping its colors in place. The entire face rotates around its center like a wheel, carrying any edge along a half-circle path to the opposite edge position.
  - Check the starting edge: Look at the orange face in the diagram. Slider turns is set to 0, showing a white-and-orange edge piece resting at the top.
  - Slide turns to 180: Slide turns from 0 to 180 degrees. Watch the edge piece swing along the outer circle around the orange center instead of staying in place.
  - Observe the final slot: At 180 degrees, the piece sits at the bottom edge position directly opposite where it started, rather than flipping its colors in the top slot.
Broadly (interactive): {"kind":"figure","title":"Rotating an Edge Around a Face","caption":"Turn the face by sliding turns to see where the edge piece travels.","description":"A square face with an edge piece rotating around a fixed center as turns increases from 0 to 180 degrees.","width":260,"height":260,"params":[{"name":"turns","label":"turns","min":0,"max":180,"step":90,"value":0,"unit":"°"}],"shapes":[{"type":"rect","x":30,"y":30,"width":200,"height":200,"tone":"clay","fill":false},{"type":"circle","cx":130,"cy":130,"r":16,"tone":"ember","fill":true},{"type":"text","x":115,"y":135,"text":"Center","tone":"ink"},{"type":"circle","cx":"130 + 70 * sin(turns * pi / 180)","cy":"130 - 70 * cos(turns * pi / 180)","r":18,"tone":"living","fill":true},{"type":"text","x":"115 + 70 * sin(turns * pi / 180)","y":"135 - 70 * cos(turns * pi / 180)","text":"Edge","tone":"ink"}]}
Broadly (check): A white-green edge sits in the correct top-layer spot, but its colors are inverted: white faces the side and green faces the top. Why does turning that green face 180 degrees fail to solve the piece?
  (1) It sends the edge down to the bottom layer instead of keeping it in the cross. [right]
  (2) It leaves the edge sitting on the right-hand side of the green face instead of the bottom. [wrong idea: Turning 180 degrees moves the piece only one quarter-turn away to an adjacent edge.]
  (3) It keeps the piece in the top layer but leaves the two colors flipped the wrong way. [wrong idea: Turning 180 degrees flips the stickers of an edge piece right where it sits.]
Learner picked: (1) It sends the edge down to the bottom layer instead of keeping it in the cross., gut: sure (thinking: The text says turning the face 180 degrees swings the piece along a half-circle to the opposite edge position across from where it started, so it would go down to the bottom layer instead of staying in the cross at the top.)
Broadly (verdict it): That's it. Turning the face 180 degrees carries the edge directly across to the opposite side of the cube.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The goal is to solve the first layer using move notation where an apostrophe means counterclockwise. You make the white cross by matching edges with their side centers, remembering that turning a face 180 degrees moves an edge piece straight across to the opposite side rather than flipping its colors in place. Then you place the corners between their three matching centers so the whole white bottom is complete and all four sides have a matching row of three.
Broadly: You've tied every piece together, from counterclockwise prime moves to why a 180-degree turn moves an edge across rather than flipping it. You've clearly shown what it takes to finish the entire first layer.
  [landed]

## Close
Broadly: You saw that an edge piece cannot simply be flipped in place by spinning its face. Next, we will take that flipped edge out into a neighboring layer so you can turn it around and set it back cleanly.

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
      "note": "Broadly retaught edge rotation after the learner omitted it during goal explanation, using a step-by-step worked example with angles around the green face.",
      "newAngle": true
    },
    {
      "step": 5,
      "note": "Broadly retaught the 180-degree edge rotation fact using an interactive rotating diagram showing the piece travelling around the face.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively addressed the learner's persistent misconception about in-place edge flipping and placing pieces sticker-by-sticker. Through targeted re-teaching using a worked example and an interactive figure, the learner successfully consolidated and explained all key concepts."
}

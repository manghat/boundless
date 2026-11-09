Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the faces of the cube? Options: (1) They stay locked in the exact same positions relative to each other. (2) They move around the cube and swap places with each other. (3) They swap with their opposite centers each time a middle ring turns.
  Learner chose: They stay locked in the exact same positions relative to each other. (right) Thinking: The center pieces are fixed to the core, so turning the outer faces doesn't change where they are relative to each other.
- Q: What does an apostrophe after a move letter mean, like in the move labeled U'? Options: (1) Turn that face two times in a row. (2) Flip the entire cube upside down before turning. (3) Turn that face counterclockwise looking straight at it.
  Learner chose: Turn that face counterclockwise looking straight at it. (right) Thinking: An apostrophe means prime, which is a counterclockwise turn of that face.
- Q: What makes a single edge piece in the top cross correctly placed? Options: (1) Its top color matches the top center, regardless of the side color. (2) Its top color matches the top center and its side color matches the side center. (3) Its side color matches the adjacent corner pieces rather than the side center.
  Learner chose: Its top color matches the top center, regardless of the side color. (wrong) Thinking: An edge is in the right spot as long as the top sticker matches the top face.
- Q: How do you identify the exact corner spot where a white corner piece belongs? Options: (1) Place it in any available corner spot on the white face as long as white points upward. (2) Look at the other two colors on that corner and find the spot between those two matching side centers. (3) Match just one of its side colors to a side center and ignore the third color.
  Learner chose: Place it in any available corner spot on the white face as long as white points upward. (wrong) Thinking: Since we just solve the face sticker by sticker, any corner where the white sticker faces up should be fine.

## Route
1. Cube Anatomy and Notation: The six center pieces never change position relative to each other on a standard cube. | An apostrophe after a move letter means to turn that face counterclockwise looking straight at it.
2. The White Cross: The first step gathers all four white edge pieces onto the yellow center face to create a daisy shape. [page 4, exact] | Rotating the top face until a white edge's side color matches the side center, then turning that face twice, puts the edge into the solved white cross. [page 4, exact]
3. First Layer Corners: A completed first layer requires each white corner piece to sit in the bottom layer with all of its side colors matching the adjacent side centers. [page 4, exact]

## Sources
[1] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[2] How to Solve a Rubik's Cube | WIRED (https://www.youtube.com/watch?v=R-R0KrXvWbc)
[3] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[4] website-files.com (https://cdn.prod.website-files.com/6a60d3f468ef7bcb557441c1/6ab13a8a81eca35c7ab17e5d_26_RUBIKS_SolveGuide_8.5x14_ONLINE.pdf)
[5] cubeskills.com (https://www.cubeskills.com/uploads/pdf/tutorials/the-beginners-method-for-solving-the-rubiks-cube.pdf)
[6] wikimedia.org (https://upload.wikimedia.org/wikipedia/commons/1/1d/Solve_the_cube_in_30_minutes.pdf)
- [1][2][3][4][5] The following high-trust sources—the **World Cube Association (WCA) Regulations (Article 12: Notation)**, the **Official Rubik’s Cube 3×3 Solution Guide (Rubiks.com)**, and standard tournament/training guides (CubeSkills / Tyson Mao & WCA co-founder tutorial via WIRED)—define the standard notation and the exact sequence of steps to solve the first layer
- [1] The cube has 6 faces
- [5][6] Each face rotation is denoted by a single capital letter, representing a 90° clockwise turn when looking directly at that face
- [5][6] **Prime (`'`) or Inverse (`i`)**: Indicates a 90° counterclockwise/inverted turn (e.g., `U'`, `R'`, `F'`, or older Rubik's print `Ui`, `Ri`, `Fi`)
- [4][5] **`2`**: Indicates a 180° turn (two quarter turns) (e.g., `F2`, `U2`)
- [6] Center pieces never change their positions relative to one another
- [1][6] Standard Rubik's color scheme: **White** opposite **Yellow**, **Green** opposite **Blue**, and **Red** opposite **Orange**
- [1][6] The color of the center tile defines the color of that face
- [2][4] The official beginner’s layer-by-layer method divides Layer 1 into three consecutive stages: **The Daisy (Setup)**, **The White Cross**, and **The White Corners**
- [4][6] **Goal State:** Yellow center on the `U` (top) face surrounded by 4 white edge pieces (resembling a flower/daisy)
- [4][6] Hold the cube so the **Yellow center is on top (`U` face)** and the **White center is on bottom (`D` face)**
- [4] Locate a piece with a white edge tile on the cube
- [4][6] **If a white edge is in the middle layer:** Rotate that side up to the top using `R` or `L'`
- [4][6] If a previously placed white edge is already in that target `U` spot, clear the way first by rotating the top face with `U` or `U'`
- [4] **If a white edge is on the front face flipped (white facing Front, non-white facing Up):** Execute `F' R` or `F R` to move it into the middle layer and up to the top
- [4] **If a white edge is on the bottom face (`D` face) with white facing down:** Rotate that vertical face twice (`F2`, `R2`, `L2`, or `B2`) to bring it directly to the top face
- [4][6] **State Change:** 4 white edge pieces are placed on the `U` face surrounding the yellow center
- [4] **Goal State:** A cross of 4 white edge pieces on the bottom (`D` face) around the White center piece, where each edge piece’s secondary color matches the adjacent side center piece (Green-Green, Red-Red, Blue-Blue, Orange-Orange)
- [4] Keep the Yellow center facing **`U`** and White facing **`D`**
- [4] Look at the non-white sticker of one white edge piece currently on the `U` face
- [4] Rotate only the **`U` face** (`U` or `U'`) until that secondary color aligns directly with the center piece of the same color on the side face (making that face the Front `F` face)
- [4] Perform **`F2`**
- [4] The white sticker joins the white center on the bottom, while its side sticker remains aligned with the side center
- [4] Repeat this process for the remaining three white edge pieces on the `U` face
- [4] **Resulting State:** The white cross is fully formed on the `D` face, with all 4 edge side colors aligned with their corresponding centers
- [4] **Goal State:** All four white corner pieces are positioned and oriented correctly in the bottom layer, completing the entire White face and the complete bottom row of all 4 vertical faces
- [4] Keep the White cross on the bottom (**`D` face**) and Yellow on top (**`U` face**)

## Step 1: The White Cross (Fact: The first step gathers all four white edge pieces onto the yellow center face to create a daisy shape.)
Broadly (hunch): Before building the white cross on the bottom, where do beginner guides recommend gathering the four white edges first? Options: (1) Around the yellow center on top (2) Directly around the white center (3) Scattered across the middle layer
Learner guessed: (1) Around the yellow center on top
Broadly (teaching): You thought about gathering the four white edges around the yellow center on top, and that staging spot is exactly where beginner methods start. The first step gathers all four white edge pieces onto the yellow center face to create a daisy shape. Placing the white edges around the opposite yellow center lets you freely park each edge without disturbing already aligned pieces.
  - Spot the yellow center: Hold the cube so the yellow center faces upward as your working area.
  - Park all four white edges: Bring each of the four white edge pieces up to surround that yellow center.
  - Form the daisy shape: Once the four white petal edges sit around the yellow center, the staging daisy is complete.
Broadly (check): Why assemble the four white edges around the yellow center first instead of placing them straight onto the white center?
  (1) Edges become permanently locked once they touch the white center face. [wrong idea: edges are permanently locked once touching their matching color]
  (2) It lets you position each edge without worrying yet about aligning side centers or disturbing already placed edges. [right]
  (3) Moving an edge to the yellow face automatically flips its white sticker to point the right way. [wrong idea: the opposite face orientation flips edge sticker colors]
Learner picked: (2) It lets you position each edge without worrying yet about aligning side centers or disturbing already placed edges., gut: sure (thinking: Putting them around the yellow center first gives you a staging area where you can collect all the edges freely without messing up edges you already positioned.)
Broadly (verdict it): That's it. Staging edges on the yellow face gives you a safe workspace to prepare them one by one.

## Step 2: The White Cross (Fact: Rotating the top face until a white edge's side color matches the side center, then turning that face twice, puts the edge into the solved white cross.)
Broadly (hunch): Once a white edge sits by the yellow center, how do you transfer it to match both centers on the bottom? Options: (1) Turn that vertical face twice right away (2) Match its side color to the side center, then turn that face twice (3) Turn the entire cube upside down without turning faces
Learner guessed: (1) Turn that vertical face twice right away
Broadly (teaching): Turning that vertical face twice right away sends the white edge directly to the bottom. If its side sticker does not match that side center first, it ends up in the wrong spot on the bottom face. Rotating the top face until a white edge's side color matches the side center, then turning that face twice, puts the edge into the solved white cross. Lining up the side color first guarantees the edge matches both its side center and the white center once turned 180 degrees down.
  - Match the side center: Turn the top face until the side sticker on your white edge shares its color with the center right below it.
  - Turn down 180 degrees: Turn that matched side face twice to carry the white sticker down onto the white face.
Broadly (check): A white-and-red edge sits on the top face next to the yellow center, but directly above the green center. What move must happen before turning the red face twice?
  (1) Rotate the bottom white face until the red center aligns underneath the green face. [wrong idea: rotate bottom face]
  (2) Rotate the top face until the red side of the edge sits above the red center. [right]
  (3) Turn the green face twice immediately to send the white sticker down to the bottom. [wrong idea: turn down immediately]
Learner picked: (2) Rotate the top face until the red side of the edge sits above the red center., gut: sure (thinking: We need to turn the top face so the red sticker lines up over the red center first, and then turn that face twice down to the white side.)
Broadly (verdict it): That's it. Aligning the red sticker with the red center first ensures it lands solved when turned twice.

## Step 3: First Layer Corners (Fact: A completed first layer requires each white corner piece to sit in the bottom layer with all of its side colors matching the adjacent side centers.)
Broadly (hunch): What must match for a white corner to be fully solved in the bottom layer? Options: (1) Only the white face needs to be fully white (2) The white sticker and both side stickers must match their centers (3) The corner only needs to match one adjacent side center
Learner guessed: (1) Only the white face needs to be fully white
Broadly (teaching): Making the entire bottom face solid white is tempting, but a face is only truly solved as part of a layer. A completed first layer requires each white corner piece to sit in the bottom layer with all of its side colors matching the adjacent side centers. Each corner piece has three distinct stickers that belong between three specific centers, not just the white one.
  - Three stickers on one piece: Every corner piece has three colored faces that stay locked together. Turning a corner puts all three colors into new spots at the same time.
  - Matching both side walls: A white corner placed at the bottom must match the white center on the bottom and the two side centers next to it.
Broadly (check): A corner piece with white, red, and blue stickers sits in the bottom layer with its white sticker facing down. Its red sticker touches the green center, and its blue sticker touches the red center. What is true about this piece?
  (1) It is in the wrong slot and must move between the red and blue centers. [right]
  (2) It is in the right slot but oriented the wrong way. [wrong idea: Piece is in the right spot but twisted]
  (3) It is completely solved because white faces the bottom. [wrong idea: Matching one face means the piece is solved]
Learner picked: (1) It is in the wrong slot and must move between the red and blue centers., gut: sure (thinking: Even though white is facing down, the piece has three colors on it that stay together. Its red and blue sides don't match green and red, so it's in the wrong spot entirely and has to go between the red and blue centers.)
Broadly (verdict it): That's it. A corner belongs only where all three of its colors match the three adjacent centers.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you start by gathering all four white edge pieces around the yellow center to form a daisy because that lets you stage the edges without messing anything up. Then you turn the top face to line up each edge's side color with its matching center and turn that face twice so the edge lands properly in the white cross. You solve the layer one sticker at a time, so once a piece is solved it never has to move again. Finally, you place each white corner into the bottom layer so that its white sticker faces down and its other two colors match their adjacent side centers because a corner piece only belongs where all three of its colors match.
Broadly: You clearly explained how building the daisy and matching side colors forms the cross, and how corner pieces need all three colors aligned. We'll go back over the idea of solving sticker by sticker versus piece by piece.
  [missed, reopened: first-layer-corner-alignment; wrong idea stated: You solve the cube sticker by sticker instead of piece by piece]

## Step 4: First Layer Corners (another go at the same Fact) (Fact: A completed first layer requires each white corner piece to sit in the bottom layer with all of its side colors matching the adjacent side centers.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You mentioned solving the layer sticker by sticker, but each corner is a single physical block holding 3 stickers at once. Because those 3 colors are glued together, solving one sticker on a face does not mean the piece is where it belongs. A completed first layer requires each white corner piece to sit in the bottom layer with all of its side colors matching the adjacent side centers. Every corner piece has 3 fixed colors that move as one unit, so it only fits in the 1 specific corner slot bounded by those 3 matching center colors.
  - Count the stickers on a corner block: Look at 1 physical corner piece: it always carries exactly 3 stickers, such as 1 white, 1 orange, and 1 green sticker.
  - Check the surrounding center faces: On the cube, find the 3 centers that share those exact colors: the 1 white bottom center, the 1 orange side center, and the 1 green side center.
  - Match all 3 sides at once: Because those 3 stickers cannot detach from each other, there is only 1 slot out of 4 bottom corners where all 3 colors touch their matching centers.
Broadly (check): A cube has all 4 white corner stickers facing down on the bottom, but the blue side face shows 1 orange sticker and 1 blue sticker along its bottom corners. How many of the 4 first-layer corners are solved?
  (1) Fewer than 4 corners are solved because at least 1 corner piece does not match its side center. [right]
  (2) All 4 corners are solved because the entire bottom white face is complete. [wrong idea: You solve the cube sticker by sticker instead of piece by piece.]
Learner picked: (1) Fewer than 4 corners are solved because at least 1 corner piece does not match its side center., gut: sure (thinking: Since one of the corners has an orange sticker on the blue side instead of matching the blue center, that piece is in the wrong spot even if its white sticker faces down. You can't just solve one sticker at a time—all three colors on the corner block have to match their centers.)
Broadly (verdict it): That's it. A corner is only solved when its white sticker faces down and both of its side colors match the adjacent side centers.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first bring the four white edge pieces up around the yellow center to make a daisy staging area. Next, you line up each edge's side sticker with its matching side center and turn that face 180 degrees so it joins the white cross correctly. Finally, you place each corner piece—treating all three of its glued-together stickers as one unit—into the exact bottom slot where its white side faces down and both of its side colors match their adjacent centers.
Broadly: You laid out the whole path clearly, from gathering the daisy and matching each edge to locking every corner piece into place by all three of its colors. That brings the entire first layer together.
  [landed]

## Close
Broadly: You saw that solving a piece means locking every color on that piece to its matching center, not just making a single face look right. Next, you will take that exact same matching rule up into the middle layer to place edge pieces that do not have any white or yellow on them.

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
      "note": "Broadly re-taught corner placement using a specific worked example with white, orange, and green stickers to counter the sticker-by-sticker misconception.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly structured the progression well and accurately checked understanding at each step. When the learner expressed a persistent misconception during the goal explanation, Broadly appropriately re-taught the concept using a worked example."
}

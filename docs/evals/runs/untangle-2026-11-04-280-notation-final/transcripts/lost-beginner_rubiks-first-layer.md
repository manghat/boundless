Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the outer faces? Options: (1) They swap positions with other centers across the cube. (2) They shift into corner or edge spots on that face. (3) They stay in their spots and only rotate in place.
  Learner chose: I don't know Thinking: I'm not really sure how the inside pieces work.
- Q: How do you know a white edge piece is truly in the right place for the cross? Options: (1) Its white sticker forms a plus sign on the white face, regardless of the side sticker. (2) Its side sticker matches any neighboring corner piece on that side. (3) Its white sticker touches the white center and its side sticker touches the matching side center.
  Learner chose: I don't know Thinking: I'm not sure how to know if an edge piece is in the exact right spot.
- Q: How do you find the exact spot where a specific white corner piece belongs? Options: (1) Line it up with any two edge pieces that already have matching colors. (2) Match its three colors to the three centers surrounding that corner slot. (3) Put it into any open corner slot on the white face.
  Learner chose: I don't know Thinking: I really don't know how to track where corner pieces go.

## Route
1. Cube Anatomy: The six center pieces never change position relative to each other, so each center determines the true color of its face. [page 4]
2. Move Notation: A single face letter means a ninety-degree clockwise turn, an apostrophe indicates a counterclockwise turn, and the number two indicates a half turn. [page 1, exact]
3. The Daisy: Placing all four white edge pieces around the yellow center builds the daisy on the top face. [page 5]
4. The White Cross: Matching a white edge's side color to its matching side center and turning that face twice sends the edge to the white face in its correct position. [page 5, exact]
5. First Layer Corners: A first layer is solved only when each corner piece matches the white face and the colors of both adjacent side centers. [page 4]

## Sources
[1] WCA 3x3 (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[2] Client Challenge (https://www.scribd.com/document/699038584/Wca-Regulations-and-Guidelines-1)
[3] jperm.net (https://jperm.net/3x3/moves)
[4] Beginner's Guide | SolveTheCube (https://solvethecube.com/)
[5] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[6] How to solve a Rubik’s cube | Step by Step Beginner Instructions + VID (https://in.speedcube.com.au/pages/how-to-solve-a-rubiks-cube)
- [1][2] `F` (Front face)
- [1][2] `B` (Back face)
- [1][2] `R` (Right face)
- [1][2] `L` (Left face)
- [1][2] `U` (Upper face)
- [1][2] `D` (Bottom / Down face)
- [1][2] **Clockwise, 90 degrees**: Base letter alone (`F`, `B`, `R`, `L`, `U`, `D`)
- [1][2] **Counterclockwise, 90 degrees**: Marked with an apostrophe / prime (`F'`, `B'`, `R'`, `L'`, `U'`, `D'`)
- [1] **180 degrees (double turn)**: Designated with a `2` (`F2`, `B2`, `R2`, `L2`, `U2`, `D2`)
- [1] **Counterclockwise 180 degrees**: Designated with `2'` (`F2'`, `B2'`, `R2'`, `L2'`, `U2'`, `D2'`)
- [1][3] Rotations of the entire puzzle: `x` (follows `R`), `y` (follows `U`), and `z` (follows `F`)
- [4] The center pieces do not move and dictate the color of that face
- [5][6] The yellow center is kept at the top of the cube, with the white face facing downward or opposite
- [5] Build a "White Daisy" around the yellow center by positioning all four white edge pieces in the top layer (`U` face surrounding the yellow center)
- [5] If a space needs to be cleared to slide a white edge in around the yellow center, rotate the `U` face
- [5] While keeping the yellow center on top, rotate the `U` face until the side color of a white edge matches the center piece of that side
- [5] Once aligned, rotate that front face twice (`F2`) to move the white edge to join the white center on the bottom face
- [5] Repeat for all four edge pieces to complete the white cross on the bottom layer
- [4] A solved first layer requires that every piece's color matches both the primary face (white) and the adjoining side center pieces

## Step 1: Cube Anatomy (Fact: The six center pieces never change position relative to each other, so each center determines the true color of its face.)
Broadly (hunch): When you twist any face of the cube, what happens to the center piece in the middle of that face? Options: (1) It swaps places with an edge (2) It stays in the center of its face (3) It moves to a corner position
Learner guessed: (2) It stays in the center of its face
Broadly (teaching): You noticed that the piece in the middle stays put on its face, just turning in place. The six center pieces never change position relative to each other, so each center determines the true color of its face. All six centers are bolted to a rigid internal core, meaning they can only spin in place while edges and corners travel around them.
  - The core locks the centers: Inside the cube sits a fixed three-dimensional cross holding all six center pieces together.
  - Faces can turn, but centers cannot swap: Twisting an outer layer spins its center piece around its screw, but never moves that center to any other spot on the cube.
  - Centers define the target faces: Because opposite and adjacent centers never swap, the center piece's sticker tells you what color that whole side must become when solved.
Broadly (check): Say you see green edge pieces gathered around the red center piece. How do you tell if that red face is almost solved?
  (1) It is in the wrong place, because every piece on that side must match the red center. [right]
  (2) It is almost solved, because the red center will swap with the green center on the next step. [wrong idea: Centers move to match whichever color has the most pieces on a side]
  (3) It is almost solved, because gathering matching colors anywhere creates a completed side. [wrong idea: Any color can become any face if you assemble pieces there]
Learner picked: (2) It is almost solved, because the red center will swap with the green center on the next step., gut: guessing (thinking: If they're all green, maybe the middle red part just swaps out with the green center later to finish it.)
Broadly (verdict notquite): The centers never swap with each other. The green pieces must be moved to the side with the green center instead.
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy (another go at the same Fact) (Fact: The six center pieces never change position relative to each other, so each center determines the true color of its face.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You wondered if a red center piece can swap places with the green center later to finish a face. Centers can spin in place, but they can never swap spots with one another. The six center pieces never change position relative to each other, so each center determines the true color of its face. All six centers are bolted to a rigid core inside the cube, so no amount of twisting can ever swap their positions.
  - Picture the inner core: Picture a solid 3D cross hidden in the heart of the cube with six fixed arms. Each arm holds one center piece on a post.
  - Watch what twists and what stays: When you turn an outer face, that center piece simply spins on its own post like a wheel on an axle. It cannot detach, jump to another arm, or switch places with any other center.
  - See why the center rules the face: Since the red center can never move to where the green center sits, you cannot move a center to match surrounding edges. You must always bring the outer pieces to their matching center.
Broadly (check): Say you want to build the blue face, but the blue center piece is currently surrounded by orange and yellow edges. What must you do?
  (1) Bring the blue outer pieces over to the face where the blue center sits. [right]
  (2) Move the blue center piece into a face where the outer blue pieces are already gathered. [wrong idea: Center pieces can swap places with each other to complete a face]
  (3) Turn the orange and yellow edges until their colors change into blue pieces. [wrong idea: Twisting edges changes the identity of the center]
Learner picked: (1) Bring the blue outer pieces over to the face where the blue center sits., gut: think-so (thinking: Since the center post can't move, you have to bring the blue pieces to it.)
Broadly (verdict it): That's it. Because the blue center cannot leave its spot, the blue face must be built right around it.

## Step 3: Move Notation (Fact: A single face letter means a ninety-degree clockwise turn, an apostrophe indicates a counterclockwise turn, and the number two indicates a half turn.)
Broadly (hunch): In cube notation, what does adding an apostrophe after a letter, like F', tell you to do? Options: (1) Turn that face counterclockwise (2) Turn that face twice in a row (3) Turn the entire cube upside down
Learner guessed: I don't know
Broadly (teaching): Adding an apostrophe after a face letter changes which way you turn that face. A single face letter means a ninety-degree clockwise turn, an apostrophe indicates a counterclockwise turn, and the number two indicates a half turn. Every face turn is described as looking directly at that face as if it were a clock face.
  - Clockwise base turn: A bare letter like R or U means turn that face ninety degrees clockwise, like hands on a clock moving forward.
  - Apostrophe for counterclockwise: An apostrophe mark reverses the direction to ninety degrees counterclockwise.
  - Number two for a half turn: A number two after the letter means turn that face one hundred and eighty degrees, which is two ninety-degree turns in either direction.
Broadly (check): What move returns a face to its original spot after you turn it with U?
  (1) Turn the top face with U'. [right]
  (2) Turn the top face with U2. [wrong idea: Turning the face in the same direction twice reverses a quarter turn]
  (3) Turn the top face with U again. [wrong idea: Repeating the exact same move undoes it]
Learner picked: (2) Turn the top face with U2., gut: guessing (thinking: If you already turned it once with U, maybe turning it two times with U2 brings it back all the way around.)
Broadly (verdict notquite): A U2 turn spins the face a half circle, leaving it halfway across from where it started. A counterclockwise turn is needed to undo a clockwise turn.
  [miss read as: wrong-idea, surface]

## Step 4: Move Notation (another go at the same Fact) (Fact: A single face letter means a ninety-degree clockwise turn, an apostrophe indicates a counterclockwise turn, and the number two indicates a half turn.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): Turning a face twice does spin it further, but a full circle takes four quarter turns, not two. A single face letter means a ninety-degree clockwise turn, an apostrophe indicates a counterclockwise turn, and the number two indicates a half turn. A full circle takes three hundred and sixty degrees, so a ninety-degree turn goes one quarter of the way, an apostrophe reverses that ninety-degree turn, and a two turns one hundred and eighty degrees.
  - Count degrees in a full circle: A full circle is three hundred and sixty degrees, which equals four ninety-degree turns: ninety, one hundred and eighty, two hundred and seventy, three hundred and sixty.
  - Measure what the number two turns: A single face letter is one ninety-degree clockwise turn, so adding a two means two ninety-degree turns: ninety plus ninety equals one hundred and eighty degrees, which is only a half turn.
  - Use an apostrophe to undo ninety degrees: A bare letter turns ninety degrees clockwise, and adding an apostrophe turns ninety degrees counterclockwise to bring you back to zero degrees.
Broadly (check): Starting from zero degrees, what position does a face reach if you apply R2?
  (1) It completes a half turn at one hundred and eighty degrees. [right]
  (2) It finishes a full circle at three hundred and sixty degrees. [wrong idea: a two turns the face all the way around back to the start]
  (3) It stops at ninety degrees clockwise. [wrong idea: a single letter turn and a two turn are identical quarter turns]
Learner picked: (1) It completes a half turn at one hundred and eighty degrees., gut: think-so (thinking: The text says adding a two means two turns of ninety, so ninety plus ninety is one hundred and eighty, a half turn.)
Broadly (verdict it): That's it. Two ninety-degree turns equal one hundred and eighty degrees.

## Step 5: The Daisy (Fact: Placing all four white edge pieces around the yellow center builds the daisy on the top face.)
Broadly (hunch): When setting up the white daisy, which center piece sits in the middle of the four white edges? Options: (1) The yellow center (2) The white center (3) The green center
Learner guessed: (1) The yellow center
Broadly (teaching): You thought the yellow center sits in the middle of those four white edges. Placing all four white edge pieces around the yellow center builds the daisy on the top face. Yellow sits directly opposite white, so parking white edges around yellow keeps them free to align with side faces later.
  - Spot the yellow center: Hold the cube so the yellow center face points straight up as your top face.
  - Gather the white edges: Bring each of the four edge pieces showing white up to that top face, placing white petals around yellow.
Broadly (check): Say you are building the daisy and three white edges already surround the yellow center. Which piece belongs in the remaining spot on that face?
  (1) The fourth edge piece showing white. [right]
  (2) A corner piece showing white. [wrong idea: Confusing corner pieces with edge pieces when filling the pattern]
  (3) An edge piece showing only the side color. [wrong idea: Thinking the remaining spot must match the side center color right away]
Learner picked: (2) A corner piece showing white., gut: guessing (thinking: Maybe you need a corner piece to fill in the rest of the white parts around it.)
Broadly (verdict notquite): Corners sit at the angles with three colors, not along the flat sides of the center. The daisy only uses edge pieces.
  [wrong idea: Confusing corner pieces with edge pieces when filling the pattern]
Broadly (contrast): Look at the four spots directly touching the yellow center piece. What kind of piece sits in each of those four spots?
  (1) An edge piece [right]
  (2) A center piece
  (3) A corner piece
Learner picked: (1) An edge piece (thinking: They just said the daisy only uses edge pieces, so it must be edge pieces touching the center.)
Broadly (fix): Edge pieces sit between centers and touch the yellow center directly on each side. Corner pieces sit at the diagonal outer points and cannot fill edge spots. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 6: The Daisy (another go at the same Fact) (Fact: Placing all four white edge pieces around the yellow center builds the daisy on the top face.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You see a white edge piece on the bottom face while making the daisy. Where do you need to bring that piece?
  (1) Beside the yellow center on the top face. [right]
  (2) Into a corner spot on the top face. [wrong idea: Thinking edges belong in the corner positions of the top face]
  (3) Beside the white center on the bottom face. [wrong idea: Thinking white edges belong next to the white center immediately instead of staging at yellow first]
Learner picked: (1) Beside the yellow center on the top face., gut: think-so (thinking: The daisy puts the white edge pieces around the yellow center on top.)
Broadly (verdict it): That's it. Every white edge goes next to the yellow center to complete the daisy.

## Step 7: The White Cross (Fact: Matching a white edge's side color to its matching side center and turning that face twice sends the edge to the white face in its correct position.)
Broadly (hunch): Once a white edge's side sticker matches its side center, how far do you turn that face to send the white sticker to the bottom white center? Options: (1) A half turn of 180 degrees (2) A single quarter turn of 90 degrees (3) Three quarter turns of 270 degrees
Learner guessed: I don't know
Broadly (teaching): Turning that face twice swings the edge all the way from the top down to the white center on the bottom. Matching a white edge's side color to its matching side center and turning that face twice sends the edge to the white face in its correct position. The white face sits directly opposite the yellow face, so a half turn moves the aligned edge from the top face down to the bottom face.
  - Line up the side color: Look at an edge piece in your daisy, like the white-and-red edge: turn the top face until red sits directly over the red side center.
  - Turn that face twice: Turn that red face twice so the edge flips from the yellow top face all the way down to the white bottom face.
  - Repeat for every edge: Matching a white edge's side color to its matching side center and turning that face twice sends the edge to the white face in its correct position.
Broadly (check): A white-and-green edge piece rests in the daisy. The green center piece is on your right. What must you do before turning the right face twice?
  (1) Turn the right face twice right away to send white straight to the bottom. [wrong idea: Turning the face twice without aligning the side center first]
  (2) Move a white-and-green corner piece into place between those two faces first. [wrong idea: Thinking corner pieces must be placed before edges can align]
  (3) Turn the top face until the green sticker sits over the green side center. [right]
Learner picked: (1) Turn the right face twice right away to send white straight to the bottom., gut: guessing (thinking: Since the green center is already on the right, maybe you just turn that right side twice right away to send it down.)
Broadly (verdict notquite): Turning the face before matching the colors sends white down beside the wrong center. You must match green to the green center first.
  [wrong idea: Turning the face twice without aligning the side center first]
Broadly (contrast): A white-and-blue edge sits in the daisy above the red center. What happens if you turn that red face twice right now?
  (1) The blue sticker matches the blue center.
  (2) The blue sticker sits against the red center. [right]
  (3) The white sticker stays on the yellow face.
Learner picked: (2) The blue sticker sits against the red center. (thinking: If it's above the red center and you turn that face, the blue part is going to end up next to red instead of where it should be.)
Broadly (fix): Turning the face early lands white on the bottom, but the blue edge is stuck against the wrong red center. Matching blue to blue on top first ensures both colors land in the right position. [wrong idea broke]
  [miss read as: missing-piece]

## Step 8: The White Cross (another go at the same Fact) (Fact: Matching a white edge's side color to its matching side center and turning that face twice sends the edge to the white face in its correct position.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A white-and-orange edge piece sits directly above the orange center. What move sends it into place on the white face?
  (1) Turn the top face twice. [wrong idea: Turning the top face away after matching the colors]
  (2) Turn the orange face twice. [right]
  (3) Turn the orange face one time. [wrong idea: Turning the face once (a quarter turn) instead of twice]
Learner picked: (2) Turn the orange face twice., gut: think-so (thinking: Since the orange colors are already lined up over each other, you turn that orange face twice to send it down to the white side.)
Broadly (verdict it): That's it. Turning the matched face twice swings the edge from yellow straight down to white.

## Step 9: First Layer Corners (Fact: A first layer is solved only when each corner piece matches the white face and the colors of both adjacent side centers.)
Broadly (hunch): What must match for a white corner piece to be correctly placed in the solved first layer? Options: (1) Both side colors must match the side centers (2) Only the white face sticker needs to match (3) Only one side color needs to match
Learner guessed: I don't know
Broadly (teaching): A corner piece has three colored stickers, so making white match on the bottom is only part of placing it. A first layer is solved only when each corner piece matches the white face and the colors of both adjacent side centers. Every corner piece sits at the meeting point of three faces, so its three colors must align with all three surrounding centers.
  - Look at one corner piece: Consider a corner piece with white, red, and blue stickers. Its white sticker must sit on the white face, while its red sticker touches the red center's face and its blue sticker touches the blue center's face.
  - Notice the common trap: If you put that white-red-blue piece between the red and green centers, its white sticker will look fine on the white face, but its blue sticker will clash with the green center.
  - Match all three sides: A first layer is solved only when each corner piece matches the white face and the colors of both adjacent side centers.
Broadly (check): A corner piece on the white face shows white on the bottom, orange on the left, and blue on the right. The left center is orange, but the right center is green. Is this corner piece in the right spot?
  (1) Yes, because the white sticker is already facing the white bottom face. [wrong idea: Matching white is enough to solve the piece]
  (2) No, because the blue sticker does not match the adjacent green center. [right]
  (3) Yes, because the orange sticker correctly matches the left orange center. [wrong idea: Matching one side center is enough]
Learner picked: (1) Yes, because the white sticker is already facing the white bottom face., gut: guessing (thinking: The white sticker is on the white face, so I think that means it's in the right spot.)
Broadly (verdict notquite): Having white on the bottom is not enough on its own. The side stickers must also match both adjacent centers.
  [wrong idea: Matching white is enough to solve the piece]
Broadly (contrast): A corner has white, red, and blue stickers, and sits on the white face between the orange and green centers. What will you see when looking at the cube?
  (1) The side colors clash with the side centers. [right]
  (2) The side colors match the side centers.
  (3) The corner piece is fully solved.
Learner picked: (1) The side colors clash with the side centers. (thinking: The piece has red and blue, but the centers are orange and green, so those colors don't match up.)
Broadly (fix): A corner piece belongs only between the centers that match all its colors. Just having its white sticker on the white face leaves the red and blue sides mismatched against orange and green. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 10: First Layer Corners (another go at the same Fact) (Fact: A first layer is solved only when each corner piece matches the white face and the colors of both adjacent side centers.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A corner piece has white, red, and green stickers. Which centers must surround its spot for it to belong there?
Learner: It needs to go between the white, red, and green centers., gut: think-so (thinking: The piece has white, red, and green, so all three centers touching it have to match those exact colors.)
Broadly (verdict it): You've got it. Every corner sits at the meeting of three faces, so all three colors have to line up with their matching centers.
  [held: The corner piece must be surrounded by centers matching all three of its colors.]

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: First, the center pieces stay put and tell you what color each side is, with letters telling you which way to turn the sides. You put the white edges around the yellow center to make a daisy, then match each edge's side color to its center and turn that side twice to send it down to the white cross. Finally, you put the white corner pieces in, making sure all three of their colors line up with the white bottom and both side centers next to them.
Broadly: You tied every piece together cleanly, from fixed centers guiding the daisy and the white cross down to locking in each corner with its neighboring centers. That shows how the whole first layer connects.
  [landed]

## Close
Broadly: You saw that solving a piece means locking it to every center it touches, not just matching the white face. With that solid white foundation keyed to all four side centers, you are ready to slide the middle layer edges right between them.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 2,
      "note": "Broadly re-taught cube anatomy using a vivid visual angle of a rigid 3D cross and wheel-on-axle core.",
      "newAngle": true
    },
    {
      "step": 4,
      "note": "Broadly re-taught move notation using a worked-example angle counting degrees in circle arithmetic.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly adapted well to the lost beginner by offering concrete pictorial and arithmetic angles whenever an initial check failed. The contrast questions successfully corrected misconceptions about pieces and centers, enabling the learner to explain the full first-layer solution clearly."
}

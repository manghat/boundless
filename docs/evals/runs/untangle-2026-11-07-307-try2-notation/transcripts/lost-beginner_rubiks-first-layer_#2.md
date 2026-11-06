Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the faces of the cube? Options: (1) They stay in the exact same positions relative to each other. (2) They swap places across faces as the layers turn. (3) They wander freely around the core until the cube is solved.
  Learner chose: I don't know Thinking: I really don't know, I've never looked closely at how the pieces inside work.
- Q: How do you tell which direction to turn a face when you read a single letter like R? Options: (1) Turn that face clockwise from the view of the front face. (2) Turn that face counter-clockwise while looking directly at that face. (3) Turn that face clockwise while looking directly at that face.
  Learner chose: I don't know Thinking: I always thought R just meant pull the right side towards you, none of these look like that so I don't really know.
- Q: When is a white cross on the bottom face fully correct? Options: (1) When the four white edges and all four white corners match their side centers. (2) When the four white edges also match the side center next to each one. (3) When four white edges make a cross on the bottom face.
  Learner chose: I don't know Thinking: I really don't know, I've never solved a cross before.
- Q: How do you know which slot a corner piece belongs in? Options: (1) It belongs in the slot bordered by the three centers matching its three colors. (2) It belongs in the slot directly opposite the corner with matching colors. (3) It belongs in any corner slot showing the base face color.
  Learner chose: I don't know Thinking: I really don't know, I've never tried placing the corners properly.

## Route
1. Cube Anatomy: The six center pieces have one color each and never change positions relative to one another. [page 4, exact] | An edge piece has two colored stickers, while a corner piece has three colored stickers. [page 2, exact]
2. Move Notation: A single letter turns that face 90 degrees clockwise looking straight at that face. [page 2, exact] | An apostrophe indicates a 90-degree counter-clockwise turn, while the number 2 indicates a 180-degree double turn. [page 2, exact]
3. The First Layer Cross: A solved cross matches all four base edge stickers to the base center and their side stickers to the adjacent center colors. [page 2, exact] | When a top white edge is flipped in place, the move sequence F U' R U orients the edge correctly without losing the cross. [page 2, exact]
4. First Layer Corners: A corner piece belongs in the unique slot located between the three centers matching all three of its colors. [page 2, exact] | The move sequence R U R' lifts the target slot, inserts an oriented corner, and restores the adjacent cross edge. [page 2, exact]

## Sources
[1] worldcubeassociation.org (https://regulations.worldcubeassociation.org/history/files/2014-04-03/wca-regulations-and-guidelines.pdf)
[2] cubeskills.com (https://www.cubeskills.com/uploads/pdf/tutorials/the-beginners-method-for-solving-the-rubiks-cube.pdf)
[3] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
[4] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[5] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
[6] How to Solve a Rubik's Cube: Beginner's Method Step by Step (https://ruwix.com/the-rubiks-cube/how-to-solve-the-rubiks-cube-beginners-method/)
- [1] Based on official and established cubing instructional sources—including the **World Cube Association (WCA) Regulations**
- [2] Based on official and established cubing instructional sources—including the **World Cube Association (WCA) Regulations**, **CubeSkills** (by Feliks Zemdegs)
- [3][4] Based on official and established cubing instructional sources—including the **World Cube Association (WCA) Regulations**, **CubeSkills** (by Feliks Zemdegs), and the **Official Rubik’s Cube Solution Guide**
- [2][5] Cube faces are defined relative to how the cube is held
- [6] **F** = Front face
- [6] **U** = Up (top) face
- [6] **D** = Down (bottom) face
- [6] **L** = Left face
- [6] **R** = Right face
- [2] **Single letter (e.g., `U`, `R`, `F`)**: Turn that specified face **90 degrees clockwise** relative to looking directly at that face
- [2] **Letter with prime symbol (`'`) (e.g., `U'`, `R'`, `F'`)**: Turn that specified face **90 degrees anti-clockwise** (counter-clockwise)
- [2] **Letter with the number 2 (e.g., `U2`, `R2`, `F2`)**: Turn that specified face a **double turn (180 degrees)**
- [4][5] **Center pieces**: Have 1 colored tile and do not move relative to the internal core; they define the color of each face
- [2][5] **Edge pieces**: Have 2 colored stickers; there are 4 edge pieces per layer
- [2][5] **Corner pieces**: Have 3 colored stickers; there are 4 corner pieces per layer
- [2][4] **Layer 1 Solved State**: The chosen base face (conventionally White) has all 4 edge pieces and all 4 corner pieces correctly positioned and oriented such that the white stickers are on the face and their adjacent side stickers match the corresponding lateral center pieces (forming a solid color face and a matching "T" or band around the top layer edges/corners)
- [2] The first layer is solved in **two sequential stages**
- [2][5] **The Cross (Edges)**
- [2] **The First Layer Corners**
- [2] **Objective**: Correctly position and orient the 4 white edge pieces around the white center piece
- [2][5] **Success Condition**: The white stickers form a cross on the white face, and the non-white sticker on each edge matches the lateral center piece (e.g., White-Red edge matches White center and Red center)
- [2] *State*: A white edge piece is in the correct slot in the top layer, but flipped (the non-white color is on top and the white sticker is on the front side)
- [2] *Move Sequence*: `F U' R U`
- [2] `F`: Takes the edge out of the top layer and moves it into the equator/right side
- [2] `U'`: Displaces the top layer to prepare an open slot for insertion
- [2] `R`: Brings the edge back up to the top layer with the white sticker facing up
- [2] `U`: Restores the alignment of the top layer and other cross edges
- [2] **Objective**: Position and orient the 4 white corner pieces into their correct locations between the matching colored centers
- [2][4] **Success Condition**: The entire white face is fully solved, and the top perimeter row of stickers matches the adjacent center colors
- [2] Hold the cube with the cross face on the Up (U) face (or on the Down (D) face depending on variant; CubeSkills beginner guide uses White on `U` for cross and solves corners directly, or places the corner in the layer adjacent to the target slot)
- [2] Position it directly below/adjacent to where it belongs (between the centers matching those two colors)
- [2] *State*: A corner is in the top layer but is either in the wrong slot or oriented incorrectly
- [2] *Move Sequence*: `R U R'` (or `R' D' R D` depending on orientation perspective)
- [2] *Effect*: Ejects the corner piece into the free layer without permanently scrambling the existing cross edges
- [2] *Move Sequence*: `R U R'`
- [2] *Effect*: Pairs the corner sticker to the top face and locks it in place, restoring the right-side cross edge
- [2] *Move Sequence*: `U R U' R'`
- [2] *Effect*: Clears the slot with `U`, lifts the cross edge with `R`, drops the corner in with `U'`, and restores the edge with `R'`
- [2] *Move Sequence*: `(R U2 R') U' (R U R')`
- [2] `R U2 R'`: Brings the corner up, does a double turn to change the white sticker from the bottom/top facing to the side, and restores the cross
- [2] `U'`: Positions the corner into the standard insertion setup
- [2] `R U R'`: Inserts the now-oriented corner into the solved first-layer position

## Step 1: Cube Anatomy (Fact: The six center pieces have one color each and never change positions relative to one another.)
Broadly (hunch): When you turn the faces of a standard cube, how do the center stickers move relative to each other? Options: (1) They trade places across the cube (2) They remain in fixed positions opposite each other (3) They move to the outer corners
Learner guessed: (1) They trade places across the cube
Broadly (teaching): You might expect the center stickers to trade places across the cube as you twist the sides. The six center pieces have one color each and never change positions relative to one another. Each center piece is attached directly to the fixed internal core of the cube.
  - Looking at opposite faces: On a standard cube, look straight at the white center sticker. Directly opposite it through the core, you will find the yellow center sticker.
  - Turning the cube faces: Twist any outer layer as many times as you like. The edge and corner pieces scramble, but that white center remains directly opposite the yellow center.
  - The rule for all six centers: Because every center piece sits on a fixed axle linked to the core, the six center pieces have one color each and never change positions relative to one another.
Broadly (check): A standard cube has a white center opposite yellow, blue opposite green, and red opposite orange. After scrambling the cube thoroughly, which center will be opposite the red center?
  (1) Any of the other five centers could end up opposite red, depending on the scramble. [wrong idea: Scrambling moves centers just like corners and edges to random locations]
  (2) The red center moves across the cube to sit opposite the spot where red started. [wrong idea: Opposite centers swap places during turns so the red center ends up opposite its own starting place]
  (3) The orange center will always remain opposite the red center. [right]
Learner picked: (1) Any of the other five centers could end up opposite red, depending on the scramble., gut: guessing (thinking: If you scramble it really well, it feels like any piece can end up anywhere.)
Broadly (verdict notquite): Center pieces do not scramble into new positions like edges or corners do. Their relative arrangement never changes, so the opposite center is always the same.
  [wrong idea: Scrambling moves centers just like corners and edges to random locations]
Broadly (contrast): Say you hold a cube with the blue center facing you and the green center facing away. What happens to the green center when you turn the top face three times?
  (1) It stays directly opposite the blue center. [right]
  (2) It moves to the left or right side face.
  (3) It travels to the top or bottom layer.
Learner picked: (1) It stays directly opposite the blue center. (thinking: Since the tutor just said blue and green are anchored and always stay opposite each other, I guess turning the top doesn't move them.)
Broadly (fix): Turning outer layers moves the edge and corner pieces, but center pieces stay anchored to the core. Blue and green will always remain on opposite sides of each other. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy (another go at the same Fact) (Fact: The six center pieces have one color each and never change positions relative to one another.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Say you hold a scrambled cube with the white center on top. How do you find which side needs to end up all yellow when solved?
  (1) Look at the center on the bottom face, because yellow stays opposite white. [right]
  (2) Count which face has the most yellow corner and edge pieces right now. [wrong idea: You have to count yellow stickers across the faces to find the right side]
  (3) Pick any side touching the white face, then solve the yellow pieces there. [wrong idea: Solving one face lets you pick any unused adjacent face for the next color]
Learner picked: (1) Look at the center on the bottom face, because yellow stays opposite white., gut: think-so (thinking: Since white and yellow are always opposite each other, the bottom center must be where yellow goes.)
Broadly (verdict it): It. The center piece on that side already tells you the final color of the face.

## Step 3: Cube Anatomy (Fact: An edge piece has two colored stickers, while a corner piece has three colored stickers.)
Broadly (hunch): How many colored stickers are on a corner piece? Options: (1) One color (2) Two colors (3) Three colors (4) Four colors
Learner guessed: (3) Three colors
Broadly (teaching): You thought a corner piece has three colors, and that is spot on. An edge piece has two colored stickers, while a corner piece has three colored stickers. Each piece sits where its face planes meet: edges join two faces, while corners meet at three.
  - Look at an edge piece: Find a piece sitting between just two centers, like the piece between white and red. It is a single plastic block with exactly two colored stickers.
  - Look at a corner piece: Now look at the point where three sides meet, like white, red, and blue. That single block carries three colored stickers.
  - Count the faces they touch: An edge piece has two colored stickers, while a corner piece has three colored stickers, because of where each piece sits on the cube.
Broadly (check): You want to find the piece that belongs directly between the white center and the green center. What kind of piece are you looking for?
  (1) A piece with two colored stickers, because it sits between two centers. [right]
  (2) A piece with three colored stickers, because it connects two faces to the core. [wrong idea: Confusing edges and corners based on count of colors]
Learner picked: (2) A piece with three colored stickers, because it connects two faces to the core., gut: guessing (thinking: Wait, does it need three colors because of the core? I'm getting mixed up about how many stickers connect to the centers.)
Broadly (verdict notquite): A piece with three colored stickers is a corner piece. A spot between only two centers needs an edge piece with two colored stickers.
  [miss read as: wrong-idea, surface]

## Step 4: Cube Anatomy (another go at the same Fact) (Fact: An edge piece has two colored stickers, while a corner piece has three colored stickers.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You wondered if a piece between two centers needs three colors to hook into the core. Inside the cube, pieces do hook into the core, but a piece's stickers only show up on the outside faces it touches. An edge piece has two colored stickers, while a corner piece has three colored stickers. Each movable block shows one sticker for every outside face it reaches, so a border block shows two and a tip block shows three.
  - Picture the outside of a border block: Look at the straight boundary between the top face and the front face. A block sitting right along that border only reaches those two flat outside surfaces, so it can only show two colored stickers.
  - Picture the outside of a corner tip: Now look at the point where top, front, and right meet to form a point. That single block reaches three separate outside surfaces, giving it three colored stickers.
  - Look past the hidden stem: Both kinds of pieces reach inside toward the core, but those internal parts have no stickers at all. An edge piece has two colored stickers, while a corner piece has three colored stickers.
Broadly (check): Imagine popping out a single corner piece from the cube and holding it in your hand. How many visible colored stickers are on that loose plastic block?
  (1) Three colored stickers, because it sits where three faces meet. [right]
  (2) Two colored stickers, because it only connects two adjacent faces. [wrong idea: Confusing corner pieces with edge pieces having two visible faces]
  (3) Four colored stickers, because one extra color faces inward toward the core. [wrong idea: Counting hidden interior stems as colored faces]
Learner picked: (1) Three colored stickers, because it sits where three faces meet., gut: think-so (thinking: The tip meets three outside surfaces, and the inside stem doesn't have stickers, so it must just be three.)
Broadly (verdict it): A corner piece touches three outside faces at once, so it carries three colored stickers.

## Step 5: Move Notation (Fact: A single letter turns that face 90 degrees clockwise looking straight at that face.)
Broadly (hunch): When you see a single capital letter like R, which direction does that face turn? Options: (1) Clockwise looking straight at that face (2) Counter-clockwise looking straight at that face (3) A full 180-degree rotation
Learner guessed: I don't know
Broadly (teaching): A single capital letter tells you which face to turn and which way around the clock to move it. A single letter turns that face 90 degrees clockwise looking straight at that face. Standard notation treats every side as a clock face viewed directly from the front.
  - Look straight at the Right face: Imagine looking directly at the right side of the cube, just like looking at a wall clock.
  - Turn like the hands of a clock: Turning that face clockwise moves its top edge away from you toward the back, through one quarter turn (90 degrees).
  - The rule for any bare letter: Whenever you see a single letter by itself, turn that face 90 degrees clockwise looking straight at that face.
Broadly (check): You are holding a cube facing Front and read the move D (Down). Which way do you turn the bottom face?
  (1) Look directly at the bottom face and turn it 90 degrees counter-clockwise. [wrong idea: Confusing standard clockwise with counter-clockwise]
  (2) Turn the bottom face clockwise as seen looking down through the top of the cube. [wrong idea: Clockwise from the user's top-down perspective instead of looking straight at the face]
  (3) Look directly at the bottom face and turn it 90 degrees clockwise. [right]
Learner picked: (2) Turn the bottom face clockwise as seen looking down through the top of the cube., gut: guessing (thinking: If I'm holding the cube from the front and looking down at it, wouldn't I just turn the bottom clockwise from where I'm looking?)
Broadly (verdict notquite): Each move is judged looking straight at its own face. Looking down from the top inverts the clock direction of the bottom face.
  [wrong idea: Clockwise from the user's top-down perspective instead of looking straight at the face]
Broadly (contrast): You look directly at the Front face and read the move B (Back). Looking straight at that Back face, which way does its top edge move during B?
  (1) To the right, like a clock face you are looking straight at [right]
  (2) To the left, matching what looks clockwise from the Front face
  (3) Straight down toward the bottom of the cube
Learner picked: (1) To the right, like a clock face you are looking straight at (thinking: If I'm looking straight at the back face like a clock, the top of a clock turns right when it goes clockwise.)
Broadly (fix): Every move is judged looking straight at that face, not through the cube from another side. Looking directly at the Back face, a clockwise turn sweeps its top edge to the right, just like the hands on a wall clock. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 6: Move Notation (another go at the same Fact) (Fact: A single letter turns that face 90 degrees clockwise looking straight at that face.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You see the move U. Which way does the top face turn?
  (1) Turn the top face counter-clockwise as seen looking straight down at that top face. [wrong idea: Turning counter-clockwise when seeing a single letter]
  (2) Turn the top face clockwise as seen looking straight down at that top face. [right]
  (3) Turn the top face clockwise as seen looking straight at the front of the cube. [wrong idea: Clockwise from the front viewpoint instead of looking straight at the turned face]
Learner picked: (2) Turn the top face clockwise as seen looking straight down at that top face., gut: think-so (thinking: U means top, and the rule says you look straight at that face and turn it clockwise like a clock.)
Broadly (verdict it): That's it. You look directly at the top face and turn it 90 degrees like hands on a clock.

## Step 7: Move Notation (Fact: An apostrophe indicates a 90-degree counter-clockwise turn, while the number 2 indicates a 180-degree double turn.)
Broadly (hunch): What does an apostrophe after a face letter tell you to do? Options: (1) Turn that face twice (2) Turn that face counter-clockwise (3) Turn that face clockwise
Learner guessed: I don't know
Broadly (teaching): An apostrophe after a face letter reverses the turn into counter-clockwise, rather than going clockwise. An apostrophe indicates a 90-degree counter-clockwise turn, while the number 2 indicates a 180-degree double turn. Modifiers tell you how far and in which direction to twist the face from its standard clockwise turn.
  - Read R' on the right face: Look straight at the right face: instead of turning 90 degrees clockwise like a clock, turn it 90 degrees counter-clockwise.
  - Read R2 on the right face: Look straight at the right face and turn it two quarter-turns, giving a full 180-degree double turn.
  - Apply the rule across all letters: An apostrophe indicates a 90-degree counter-clockwise turn, while the number 2 indicates a 180-degree double turn.
Broadly (check): You see the move sequence F' followed by F2. What does this sequence do to the front face?
  (1) Turns the front face 90 degrees counter-clockwise, then 180 degrees in a double turn. [right]
  (2) Turns the front face 180 degrees clockwise, then 90 degrees counter-clockwise. [wrong idea: Confusing apostrophe with double turn]
  (3) Turns the front face 90 degrees clockwise, then turns two adjacent faces by 90 degrees. [wrong idea: Thinking the number 2 means two individual clockwise quarter turns in opposite directions or something else]
Learner picked: (3) Turns the front face 90 degrees clockwise, then turns two adjacent faces by 90 degrees., gut: guessing (thinking: Wait, does the 2 mean two faces, or does the apostrophe just do the normal turn? These symbols are confusing.)
Broadly (verdict notquite): F' reverses direction to counter-clockwise, not clockwise. The number 2 applies entirely to that same face as a 180-degree double turn.
  [miss read as: wrong-idea, surface]

## Step 8: Move Notation (another go at the same Fact) (Fact: An apostrophe indicates a 90-degree counter-clockwise turn, while the number 2 indicates a 180-degree double turn.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): A letter alone tells you which face to turn, while any symbol added right after it changes how far or which direction that same face turns. An apostrophe indicates a 90-degree counter-clockwise turn, while the number 2 indicates a 180-degree double turn. The letter names the single face, and the modifier tells you whether to reverse the normal clockwise turn or double the 90-degree turn to 180 degrees.
  - Count degrees for a base turn: A single letter like U turns that one face 90 degrees clockwise looking straight at it.
  - Reverse direction with an apostrophe: Adding an apostrophe, like U', keeps the turn at 90 degrees on that same face, but reverses the direction to 90 degrees counter-clockwise.
  - Double the angle with the number 2: Adding the number 2, like U2, doubles that 90-degree turn into a 180-degree double turn on that single face, not two separate faces.
Broadly (check): You see the move R' followed by R2. How does the right face move?
  (1) It turns 90 degrees counter-clockwise, and then turns 90 degrees counter-clockwise again. [wrong idea: The number 2 indicates a single 90-degree turn twice in reverse]
  (2) It turns 90 degrees clockwise, and then two faces turn 90 degrees. [wrong idea: An apostrophe means a clockwise turn and 2 means turning two faces]
  (3) It turns 90 degrees counter-clockwise, and then turns 180 degrees. [right]
Learner picked: (3) It turns 90 degrees counter-clockwise, and then turns 180 degrees., gut: think-so (thinking: The apostrophe means counter-clockwise 90 degrees, and the 2 means double turn to 180 degrees.)
Broadly (verdict it): The apostrophe specifies a 90-degree counter-clockwise turn on the right face. The 2 then turns that same face through a 180-degree double turn.

## Step 9: The First Layer Cross (Fact: A solved cross matches all four base edge stickers to the base center and their side stickers to the adjacent center colors.)
Broadly (hunch): What makes a white cross correctly solved on a cube? Options: (1) Only the white face shows a four-edge plus sign (2) Each white edge also matches the center on its side (3) All four corner pieces are also placed
Learner guessed: I don't know
Broadly (teaching): A white cross might look done just because white edges surround the white center, but each of those edge pieces also has a second sticker that must line up. A solved cross matches all four base edge stickers to the base center and their side stickers to the adjacent center colors. An edge piece has two colored stickers, so it sits correctly only when both colors match the two centers it touches.
  - Look at one edge piece: Picture the white-and-red edge piece on the white face: its white sticker touches the white center, and its red sticker points outward onto the red face.
  - Check the neighbor center: If that red sticker sits next to the blue center instead of the red center, that piece is in the wrong slot even though its white side looks right.
  - Match both stickers on every cross edge: A solved cross matches all four base edge stickers to the base center and their side stickers to the adjacent center colors.
Broadly (check): You look at the green base face and see four green edge stickers surrounding the green center. The white sticker on the green-and-white edge sits next to the orange center. What does this tell you about the cross?
  (1) The cross is solved because all four edge stickers on the base match the green center. [wrong idea: Matching the base face color is sufficient for the cross to be solved]
  (2) The cross is not solved because the edge must match the adjacent corner piece colors first. [wrong idea: Edges must match corners rather than adjacent centers]
  (3) The cross is not solved because the green-and-white edge does not match the white center. [right]
Learner picked: (1) The cross is solved because all four edge stickers on the base match the green center., gut: guessing (thinking: Well, if all four green edges are around the green center, doesn't that mean the cross on green is done?)
Broadly (verdict notquite): Having all green stickers on the green face is only half the job. Every edge has a second color that must match its adjacent center.
  [wrong idea: Matching the base face color is sufficient for the cross to be solved]
Broadly (contrast): All four blue stickers surround the blue center on the bottom face, but the red sticker on the blue-and-red edge touches the yellow center. Is this edge solved in place?
  (1) Yes, because edge side colors match the corners later.
  (2) No, because its red sticker does not match the red center. [right]
  (3) Yes, because its blue sticker matches the bottom center.
Learner picked: (2) No, because its red sticker does not match the red center. (thinking: The tutor just explained that both colors have to match their centers, so if red is touching yellow instead of red, it isn't solved.)
Broadly (fix): Matching just the bottom face is not enough. Each edge piece has two colors, so it must match both the bottom center and its side center to be solved. [wrong idea broke]
  [miss read as: missing-piece]

## Step 10: The First Layer Cross (another go at the same Fact) (Fact: A solved cross matches all four base edge stickers to the base center and their side stickers to the adjacent center colors.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You see four yellow edge stickers surrounding the yellow center on the bottom. How can you confirm that the yellow cross is solved?
  (1) Check that the four corner pieces also match the yellow center. [wrong idea: Cross completion depends on the corners being placed first]
  (2) Check that each side sticker on the four edges matches its adjacent center color. [right]
  (3) Check that all four edge stickers on the bottom are yellow. [wrong idea: Matching the base face color is sufficient for the cross to be solved]
Learner picked: (2) Check that each side sticker on the four edges matches its adjacent center color., gut: think-so (thinking: Since edges have two colors, having yellow on the bottom isn't enough, each side sticker has to match its neighbor center too.)
Broadly (verdict it): That's it. An edge is only solved when both of its stickers match their centers.

## Step 11: The First Layer Cross (Fact: When a top white edge is flipped in place, the move sequence F U' R U orients the edge correctly without losing the cross.)
Broadly (hunch): If a white edge is in its right spot but flipped upside down, what must an algorithm do? Options: (1) Flip the center piece underneath it (2) Turn the entire cube upside down once (3) Take the edge out, turn its orientation, and restore the top layer
Learner guessed: I don't know
Broadly (teaching): A sequence must dislodge the flipped piece, twist it to the right orientation, and put it back without undoing any cross pieces you already finished. When a top white edge is flipped in place, the move sequence F U' R U orients the edge correctly without losing the cross. The moves knock the flipped edge out of its slot, roll it to match its colors, and place it back into position while keeping the rest of the cross intact.
  - Spot the flipped edge: Picture a white-and-red edge piece sitting between the white center on top and the red center on the front, but its red sticker faces up and its white sticker faces front.
  - Dislodge and orient: Turning F swings that edge out to the side layer, and U' clears the top slot to make room for it.
  - Insert and restore: Turning R rolls the white sticker so it faces upward, and U rotates the top face back to lock the white sticker alongside the white center.
  - The sequence: When a top white edge is flipped in place, the move sequence F U' R U orients the edge correctly without losing the cross.
Broadly (check): Suppose you are solving the white cross with white on top and blue in front. The white-and-blue edge sits in the front-top slot, but its blue sticker faces up. Why do you apply the sequence F U' R U?
  (1) Because a single face turn cannot flip an edge piece without permanently misaligning that face's cross edges. [right]
  (2) Because the four moves swap the misplaced edge with a neighboring top corner piece to complete the layer. [wrong idea: The sequence is used to swap the edge with an adjacent corner piece]
  (3) Because edge pieces can be rotated on their own axis directly inside their current slot without leaving it. [wrong idea: Edges can be twisted in place without moving out of their slot]
Learner picked: (2) Because the four moves swap the misplaced edge with a neighboring top corner piece to complete the layer., gut: guessing (thinking: All those letters in a row are really confusing. Maybe it swaps the piece with a corner to get everything in the layer done?)
Broadly (verdict notquite): Corners are not part of building the cross. This sequence targets only the edge piece to flip its stickers.
  [miss read as: lost]

## Step 12: The First Layer Cross (another go at the same Fact) (Fact: When a top white edge is flipped in place, the move sequence F U' R U orients the edge correctly without losing the cross.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Letters in a sequence aren't swapping edges with corners to finish the layer. This sequence deals strictly with the flipped edge itself, rolling its white sticker up while keeping every solved cross piece safe. When a top white edge is flipped in place, the move sequence F U' R U orients the edge correctly without losing the cross. It rolls the flipped edge onto an adjacent side, tilts its white sticker upward, and pulls the top layer back to realign the cross.
  - Swing it aside: Picture the front edge stuck upside down between the white top and the front center. Turning F drops that edge onto the right side, so its white sticker still faces forward while the edge moves sideways.
  - Clear the target: Turning U' swings the top layer's home slot to the right side, making an open runway for the edge to enter.
  - Roll and re-lock: Turning R rolls the edge up so white points straight up into the top layer. Turning U rotates the top face back, locking the white sticker into place next to the white center without breaking any other cross piece.
Broadly (check): White is on top and orange is in front. The white-and-orange edge sits right between their centers, but orange faces up and white faces front. What does performing F U' R U accomplish?
  (1) It turns the white sticker upward into its home slot while keeping the other cross edges safe. [right]
  (2) It swaps the flipped edge with an adjacent top corner to fill the empty corner space. [wrong idea: The sequence swaps an edge piece with a corner piece.]
  (3) It rotates the entire front face upside down so both colors reverse across all four layers. [wrong idea: The sequence just turns the entire front face upside down without preserving the rest of the cross.]
Learner picked: (1) It turns the white sticker upward into its home slot while keeping the other cross edges safe., gut: think-so (thinking: The explanation says it rolls the white sticker so it points up into the slot without breaking the rest of the cross.)
Broadly (verdict it): That's it. It flips the edge piece right side up and restores the cross alignment.

## Step 13: First Layer Corners (Fact: A corner piece belongs in the unique slot located between the three centers matching all three of its colors.)
Broadly (hunch): How do you pick the correct slot for a corner piece with white, red, and blue stickers? Options: (1) Place it next to any white corner (2) Place it between the white, red, and blue centers (3) Place it directly opposite the white center
Learner guessed: (2) Place it between the white, red, and blue centers
Broadly (teaching): You placed it between the white, red, and blue centers. A corner piece belongs in the unique slot located between the three centers matching all three of its colors. Every corner piece has three fixed sticker colors that can only line up simultaneously where those exact three center faces meet.
  - Spot the three colors on the corner: Look at the corner piece in your hand: for instance, one with white, green, and orange stickers.
  - Find where those three center faces meet: Locate the white center, the green center, and the orange center on the cube, which all meet at one single corner pocket.
  - Match all three colors to identify the slot: A corner piece belongs in the unique slot located between the three centers matching all three of its colors.
Broadly (check): A corner piece has white, red, and green stickers. You see a slot bordered by the white, red, and blue centers. Why does this corner not belong in that slot?
  (1) It belongs there as long as the white and red stickers line up with their matching centers. [wrong idea: Matching only two of the three colors is enough]
  (2) It can fit in any white slot on the first layer regardless of which side centers surround it. [wrong idea: Corners can be placed anywhere on the white face regardless of side centers]
  (3) The slot requires a corner with white, red, and blue stickers instead of green. [right]
Learner picked: (1) It belongs there as long as the white and red stickers line up with their matching centers., gut: guessing (thinking: Well, two of the colors match—white and red—so can't it just go there as long as those two line up?)
Broadly (verdict notquite): All three colors must match their surrounding centers. Sharing two colors still leaves the third face mismatched.
  [wrong idea: Matching only two of the three colors is enough]
Broadly (contrast): You place a white-red-green corner piece into the slot between the white, red, and blue centers, lining up white and red. What happens on the blue side?
  (1) A green sticker sits on the blue side, clashing with the blue center. [right]
  (2) The entire first layer finishes correctly because two colors matched.
  (3) The green sticker turns blue to match the rest of that side.
Learner picked: (1) A green sticker sits on the blue side, clashing with the blue center. (thinking: Since the piece has green instead of blue, the green part is going to end up on the blue side and clash with it.)
Broadly (fix): Matching two colors leaves the third sticker facing the wrong center. A corner piece only solves when all three of its colors match the three centers around its slot. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 14: First Layer Corners (another go at the same Fact) (Fact: A corner piece belongs in the unique slot located between the three centers matching all three of its colors.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You want to place a corner piece that has white, orange, and blue stickers. Which centers must touch the corner's home slot, and why?
Learner: It needs to go between the white, orange, and blue centers, because all three colors have to match their centers or else one side won't match., gut: think-so (thinking: Since corners have three colors, it has to touch the white, orange, and blue centers so none of them clash.)
Broadly (verdict it): All three colors have to line up with their matching centers. You've nailed why each corner has only one true home.
  [held: The answer correctly identifies that all three centers touching the slot must match all three colors on the corner piece so none of the sides clash.]

## Step 15: First Layer Corners (Fact: The move sequence R U R' lifts the target slot, inserts an oriented corner, and restores the adjacent cross edge.)
Broadly (hunch): When putting a corner into the top layer using the moves R U R', what is the purpose of the final R' turn? Options: (1) To restore the cross edge that was displaced (2) To twist the bottom-layer center piece (3) To rotate the opposite corner in place
Learner guessed: I don't know
Broadly (teaching): When putting a corner into the first layer, every turn has an exact job, including the final turn that resets the pieces you disturbed. The move sequence R U R' lifts the target slot, inserts an oriented corner, and restores the adjacent cross edge. Turning R brings the bottom cross edge and slot up to meet the incoming corner, and turning R' puts that cross edge back where it was while bringing the newly placed corner down into place.
  - Lift the slot: The first turn, R, rotates the right face upward. This lifts the target corner slot and pulls the right cross edge up into the top layer.
  - Insert the corner: The second turn, U, rotates the top face. This slides the waiting corner piece directly into the lifted slot.
  - Restore the cross edge: The final turn, R', reverses the first move. This sends the target slot back down to complete the first layer while restoring the adjacent cross edge to its home.
Broadly (check): A solver positions an oriented corner in the top layer, performs R and U, but stops before turning R'. What is the state of their cube?
  (1) The corner is left floating loose in the top layer, but the bottom cross stays completely intact. [wrong idea: The final move only adjusts the corner and leaves the cross untouched.]
  (2) The corner and cross are both fully placed in the bottom layer, but the corner colors face the wrong directions. [wrong idea: R' is only needed to turn the corner's colors around.]
  (3) The corner sits locked with its slot in the top layer, while the adjacent cross edge remains displaced from the base. [right]
Learner picked: (1) The corner is left floating loose in the top layer, but the bottom cross stays completely intact., gut: guessing (thinking: If you stop before doing the last move, it feels like the corner just didn't get inserted and the bottom cross is still fine.)
Broadly (verdict notquite): The cross does not stay intact during R. The initial R move pulled the right cross edge up, so skipping R' leaves that cross edge out of position.
  [wrong idea: The final move only adjusts the corner and leaves the cross untouched.]
Broadly (contrast): You have a completed cross on the bottom. You turn the R face 90 degrees clockwise once, lift a corner slot, and do not touch the cube again. What happened to the bottom cross?
  (1) It stayed completely intact on the bottom face.
  (2) One of its four edges was pulled out of the bottom layer. [right]
  (3) All four of its edges were rotated out of place.
Learner picked: (2) One of its four edges was pulled out of the bottom layer. (thinking: The tutor just said turning R pulls the right cross edge up, so one of the edges gets pulled out of the bottom.)
Broadly (fix): Turning R pulls the right cross edge up into the top layer along with the corner slot. The final R' turn is required to put that cross edge back into the bottom layer. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 16: First Layer Corners (another go at the same Fact) (Fact: The move sequence R U R' lifts the target slot, inserts an oriented corner, and restores the adjacent cross edge.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Why does the sequence R U R' need the final R' move instead of stopping right after R and U?
Learner: Because the first move pulled a cross edge out of the bottom, so R' puts that cross edge back where it belongs along with the corner., gut: think-so (thinking: The tutor just explained that turning R pulled an edge out of the cross up to the top, so R' has to undo that and put the cross edge back in the bottom.)
Broadly (verdict it): That's exactly it. Turning R brings that cross edge up to meet the corner, so R' has to bring them both back down to restore the cross.
  [held: The answer correctly explains that R pulls a cross edge out of position and R' reverses that move to restore the edge to the bottom along with the corner.]

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make a cross on one side where all the edge pieces match their center colors on both sides, not just the base. If an edge is flipped the wrong way, you can use moves like F U' R U to flip it without messing up the rest of the cross. Then you put in the corners by finding the spot where all three center colors match the corner's stickers, and you can insert them using moves like R U R' so the cross edge gets put back in place.
Broadly: You tied the whole layer together, from matching edges to centers to slotting corners with R U R' so the cross stays intact. You've got the complete first layer down.
  [landed]

## Close
Broadly: You saw that every corner belongs to three matching centers, and inserting one safely means always restoring the cross edge you pulled out to make room. With your first layer completely locked into place, the next challenge is solving the four edges of the middle layer without disturbing that base.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 13,
      "note": "The question asks where a piece with 'white, red, and blue stickers' goes, and option 2 is the only option that repeats 'white, red, and blue centers', giving away the answer through trivial word matching."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly re-taught edge and corner piece anatomy using a picture in words focusing on outer surfaces versus the hidden core stem.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly re-taught move notation using a worked example breaking down degrees of turn for base moves and modifiers.",
      "newAngle": true
    },
    {
      "step": 12,
      "note": "Broadly re-taught the edge-flipping sequence using a step-by-step spatial picture of moving and realigning the edge.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly supported the lost beginner effectively by resolving misconceptions through concrete contrasts and visual re-teach angles. This allowed the learner to synthesize the notation, cross assembly, and corner insertions into a clear final explanation."
}

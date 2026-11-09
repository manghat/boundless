Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the cube's faces? Options: (1) They trade places only with the center directly opposite them. (2) They stay in the exact same positions relative to each other. (3) They move around the cube and can swap spots with each other.
  Learner chose: I don't know Thinking: I really don't know much about how a Rubik's cube works inside, I usually just twist it randomly.
- Q: What turn does a move marked with an apostrophe tell you to make? Options: (1) A one-hundred-eighty-degree turn of that face. (2) A ninety-degree turn of that face counter-clockwise. (3) A ninety-degree turn of the face directly opposite it.
  Learner chose: I don't know Thinking: I have no idea what the apostrophe means in cube notation.
- Q: What makes a white cross on the bottom face fully correct? Options: (1) All four white edges sit on the bottom face, regardless of their side colors. (2) All four white edges sit on the bottom and their side colors match the side centers. (3) All four white edges sit on the bottom and opposite side colors match each other.
  Learner chose: I don't know Thinking: I really don't know, I've never managed to solve a cross before.
- Q: How can you tell that the first layer is completely solved? Options: (1) The entire bottom face is solid and all bottom corner stickers match each other. (2) The entire bottom face is one solid color, even if side colors differ. (3) The entire bottom face is solid and each side shows a matching row with its center.
  Learner chose: I don't know Thinking: I really don't know, I've never solved a layer before.

## Route
1. Cube Anatomy and Centers: The six center pieces have one color tile each and stay fixed in place relative to each other, defining each face's solved color. [page 3, exact] | Edge pieces have two color tiles and sit between centers, while corner pieces have three color tiles and sit at the outer vertices. [page 3, exact]
2. Face Move Notation: A plain capital letter turns that face 90 degrees clockwise looking directly at it, where U is Up, D is Down, F is Front, B is Back, L is Left, and R is Right. [page 5, exact] | An apostrophe after a letter means a 90-degree counterclockwise turn, and the number 2 means a 180-degree turn. [page 5, exact]
3. The Daisy: With the yellow center on top and white on the bottom, bring all four white edge pieces to the top face around the yellow center to form a daisy pattern. [page 3, exact]
4. The White Cross: Turn the top layer until a white edge's side color matches its side center, make that side the front, and turn it 180 degrees with F2 to seat it on the bottom. [page 3, exact]
5. First-Layer Corners: Find a corner piece with a white tile in the top layer and turn the top face until it sits directly above the slot between its two matching side centers. [page 3, exact] | Use the right trigger R U R' or the left trigger L' U' L to lift the target bottom slot, slide the corner in, and seat it without breaking the cross. [page 3, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/history/official/2023-02-01/)
[3] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[4] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
[5] mit.edu (https://web.mit.edu/sp.268/www/rubik.pdf)
[6] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
- [1][2] The following information is compiled directly from authoritative sources: the **World Cube Association (WCA) Regulations (Article 12: Notation)**
- [3][4] The following information is compiled directly from authoritative sources: the **World Cube Association (WCA) Regulations (Article 12: Notation)**, the **Official Rubik’s® 3×3 Solution Guide**
- [5] The following information is compiled directly from authoritative sources: the **World Cube Association (WCA) Regulations (Article 12: Notation)**, the **Official Rubik’s® 3×3 Solution Guide**, and **MIT OpenCourseWare (SP.268: The Mathematics of the Rubik’s Cube)**
- [5][6] Standard notation represents rotations of individual faces relative to the perspective of looking directly at that face
- [5] **`F`** = Front face
- [5] **`B`** = Back face
- [5] **`U`** = Up (top) face
- [5] **`D`** = Down (bottom) face
- [5] **`L`** = Left face
- [5] **`R`** = Right face
- [5][6] **Plain Letter (e.g., `F`, `R`, `U`):** Rotate that face **90° clockwise**
- [5][6] **Apostrophe / Prime / Lowercase `i` (e.g., `F'`, `R'`, `U'` or `Fi`, `Ri`, `Ui`):** Rotate that face **90° counterclockwise** (spoken as "prime" or "inverted")
- [5] **Number 2 (e.g., `F2`, `R2`, `U2`):** Rotate that face **180°**
- [3][5][6] **Centers:** 1 color tile; fixed in position relative to each other; define the solved color of each face
- [3][5][6] **Edges:** 2 color tiles; positioned between two centers
- [3][5][6] **Corners:** 3 color tiles; positioned at the vertices
- [3] The standard beginner method solves the **White Layer** by first using the yellow face as a staging area, constructing the cross, and then placing the corners
- [3] **Starting State:** The cube is oriented with the **Yellow center on the Up (`U`) face** and the **White center on the Down (`D`) face**
- [3] **Goal:** Position all 4 white edge pieces into the `U` layer surrounding the yellow center (the non-white stickers of these edges face outward around the perimeter)
- [3] Locate white edge pieces anywhere on the cube
- [3] Rotate the `U` face to clear an empty spot (where a non-white edge is adjacent to yellow) above the slot where a white edge will enter
- [3] Bring white edges to the `U` face using single or half turns of the respective side (`F`, `R`, `B`, or `L`)
- [3] **Resulting State:** A "daisy" pattern on the top face: 4 white edge tiles surrounding the yellow center tile
- [3] **Starting State:** The daisy on the `U` face; white center on the `D` face
- [3] **Goal:** Move all 4 white edges down to the `D` face so their colors match both the white center on `D` and the respective side centers (`F`, `R`, `B`, `L`)
- [3] Look at one white edge piece currently on the `U` face
- [3] Inspect its adjacent (non-white) color tile
- [3] Turn the top layer (**`U`** or **`U'`**) until that non-white tile matches the center piece of the same color on the side face
- [3] Make that matched side the Front face (**`F`**), then perform **`F2`** (a 180° rotation of the front face)
- [3] **What this changes:** The edge swings 180° directly from the `U` layer down into the `D` layer, aligning its white tile with the white center and its side tile with the side center
- [3] **Resulting State:** The white cross is complete on the bottom (`D`) face, with the 4 edge side-stickers matching their adjacent center colors
- [3] **Starting State:** White cross on the bottom (`D` face); 4 corner slots remain unsolved
- [3] **Right Trigger:** `R U R'` (or `R U Ri`)
- [3] **Left Trigger:** `L' U' L` (or `Li Ui L`)
- [3] **Positioning above target slot:** Search the top (`U`) layer for a corner piece with a white sticker
- [3] Rotate the `U` face until that corner piece is positioned directly above the slot between the matching two colored center pieces on the bottom layer
- [3] *Piece movement:* `R` lifts the bottom corner slot up; `U` drives the white corner into the slot; `R'` restores the white cross and places the corner solved into the `D` layer
- [3] *Piece movement:* `L'` lifts the bottom corner slot up; `U'` drives the corner in; `L` restores the cross and seats the corner solved
- [3] **If the white sticker faces Up (Top):** Hold the corner above its intended slot on the right front and execute **`R U2 R'`**
- [3] This shifts the white sticker from the top face to a side face without disturbing the bottom cross, reducing the case to a Left or Right Trigger
- [3] If a white corner is already in the bottom layer but twisted or in the wrong position, place that corner at the front-right and execute a Right Trigger (**`R U R'`**)
- [3] *Piece movement:* This kicks the trapped corner out into the top layer (`U`) while maintaining the white cross, allowing it to be solved via the normal trigger procedure
- [3][4] **Final Resulting State:** The entire white face is fully solved on the `D` layer, and the bottom row of all 4 side faces (`F`, `R`, `B`, `L`) matches their respective center pieces, completing the first layer

## Step 1: Cube Anatomy and Centers (Fact: The six center pieces have one color tile each and stay fixed in place relative to each other, defining each face's solved color.)
Broadly (hunch): When you twist the sides of a Rubik's cube, what happens to the six center pieces relative to each other? Options: (1) They stay fixed in place relative to each other (2) They swap places with edge pieces (3) They shift into corner slots
Learner guessed: (1) They stay fixed in place relative to each other
Broadly (teaching): You guessed that the six center pieces stay fixed in place relative to each other, and that picture gets right to how the cube is built. The six center pieces have one color tile each and stay fixed in place relative to each other, defining each face's solved color. The six centers are mounted to a rigid internal spindle, so turning any outer face merely rotates pieces around them without changing where the centers sit relative to one another.
  - Look at the core: Hold a cube with the white center facing down and the yellow center facing up. No matter how many times you turn the front, back, or side layers, white stays directly opposite yellow.
  - Notice the single tile: Every center piece shows just one color tile, unlike the edge or corner pieces that travel around the outside.
  - The fixed rule: Because these six centers never change positions relative to one another, each center piece tells you the exact color that face must become when solved.
Broadly (check): You scramble a standard cube and see a blue tile in the middle of the front face. What does this tell you about that face when the cube is solved?
  (1) That face might end up any color, depending on where the corner pieces settle. [wrong idea: Centers move around and must be grouped to match the corners]
  (2) The front face could become green if you do an even number of turns. [wrong idea: Turning faces can swap the positions of opposite centers]
  (3) The entire front face must be solved to all blue. [right]
Learner picked: (1) That face might end up any color, depending on where the corner pieces settle., gut: guessing (thinking: I feel like when everything is scrambled up, the corners or outer pieces might end up deciding what color the face turns into.)
Broadly (verdict notquite): Corner pieces travel around the cube, but the centers never change positions relative to each other. The center piece always dictates the solved color of that face.
  [wrong idea: Centers move around and must be grouped to match the corners]
Broadly (contrast): Say you hold a cube with the red center on top and rotate the outer layers until four green corners sit on the top face. What color must the rest of that top face be solved to match?
  (1) Any color you choose
  (2) Green
  (3) Red [right]
Learner picked: (3) Red (thinking: Since the center in the middle is red, the rest of the face has to match that center.)
Broadly (fix): Corners move freely, but the center piece never leaves its face. The red center defines that face, so the other pieces must be brought to match it. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy and Centers (another go at the same Fact) (Fact: The six center pieces have one color tile each and stay fixed in place relative to each other, defining each face's solved color.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Suppose the white center is facing you and the green center is on the right. After twisting random outer faces twenty times, where is the green center compared to the white center?
  (1) It could be on any side of the white center, depending on which faces were turned. [wrong idea: Twisting outer faces can move center pieces to different positions relative to each other.]
  (2) It has moved directly opposite the white center. [wrong idea: Turning faces scrambles center pieces so they swap across from one another.]
  (3) It is still on the right of the white center. [right]
Learner picked: (3) It is still on the right of the white center., gut: think-so (thinking: Since the centers are stuck on an inside spindle and don't change spots with each other, green should still be on the right of white.)
Broadly (verdict it): That's it. The center pieces stay fixed relative to each other no matter how much you turn the faces.

## Step 3: Cube Anatomy and Centers (Fact: Edge pieces have two color tiles and sit between centers, while corner pieces have three color tiles and sit at the outer vertices.)
Broadly (hunch): How many color tiles does a corner piece on a Rubik's cube have? Options: (1) One tile (2) Two tiles (3) Three tiles
Learner guessed: (3) Three tiles
Broadly (teaching): You thought a corner piece has two tiles. Edge pieces have two color tiles and sit between centers, while corner pieces have three color tiles and sit at the outer vertices. Each piece's position on the 3D grid dictates how many outer faces it touches at once.
  - Look at an outer vertex: Pick up a corner of the cube and notice it touches three faces at the same time: top, front, and right. Because it meets three faces at that outer vertex, that single plastic corner piece carries three color tiles.
  - Look between two centers: Now find a piece sitting along a border between two centers. It borders only two faces, so that single edge piece carries two color tiles.
  - The general rule: A Rubik's cube has distinct piece types based on location: edge pieces have two color tiles and sit between centers, while corner pieces have three color tiles and sit at the outer vertices.
Broadly (check): You pull a single physical piece out of a scrambled cube and see it has exactly two color tiles: red and yellow. Where does this piece belong on the solved cube?
  (1) In the middle of either the red face or the yellow face. [wrong idea: Thinking pieces can act as centers or go anywhere]
  (2) Directly between the red center and the yellow center. [right]
  (3) At an outer vertex where three faces meet. [wrong idea: Confusing edge and corner piece structures]
Learner picked: (1) In the middle of either the red face or the yellow face., gut: guessing (thinking: Since it has red and yellow on it, maybe it goes in the middle of one of those faces.)
Broadly (verdict notquite): The middle of a face is a center piece, which only has one color tile. A piece with two color tiles must go between two centers as an edge.
  [miss read as: wrong-idea, surface]

## Step 4: Cube Anatomy and Centers (another go at the same Fact) (Fact: Edge pieces have two color tiles and sit between centers, while corner pieces have three color tiles and sit at the outer vertices.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): You thought a two-color piece might belong in the middle of a face. But the middle of each face only ever holds a single tile. Edge pieces have two color tiles and sit between centers, while corner pieces have three color tiles and sit at the outer vertices. Each piece's role is fixed by where it sits on the cube: centers touch one face, edges touch two, and corners touch three.
  - The middle of a face: Look at the center of any face: it only ever exposes one flat square, so a center piece has only one color tile.
  - Between two centers: Look right between two centers: that spot straddles two faces at once, which is why an edge piece has two color tiles.
  - At the outer vertex: Look at an outer vertex: it meets three different faces at once, which is why a corner piece has three color tiles.
Broadly (check): You see a piece sitting at an outer vertex of the cube. How many color tiles does this piece have?
  (1) Three color tiles, because it meets three faces at that point. [right]
  (2) Two color tiles, because it sits between faces. [wrong idea: Confusing corners with two-tile edge pieces]
  (3) One color tile, because it shows a single solid piece. [wrong idea: Confusing corners with single-tile center pieces]
Learner picked: (1) Three color tiles, because it meets three faces at that point., gut: think-so (thinking: The outer vertex is a corner, and it touches three different sides, so it has three colors.)
Broadly (verdict it): That's it. Because an outer vertex touches three faces at the same time, its corner piece has three color tiles.

## Step 5: Face Move Notation (Fact: A plain capital letter turns that face 90 degrees clockwise looking directly at it, where U is Up, D is Down, F is Front, B is Back, L is Left, and R is Right.)
Broadly (hunch): When you see a plain single letter like R in cube notation, which turn does it describe? Options: (1) A 90-degree clockwise turn (2) A 90-degree counterclockwise turn (3) A 180-degree half turn
Learner guessed: I don't know
Broadly (teaching): A plain single letter tells you to turn that specific face ninety degrees clockwise as if you were looking directly at it. A plain capital letter turns that face 90 degrees clockwise looking directly at it, where U is Up, D is Down, F is Front, B is Back, L is Left, and R is Right. Each letter names the face by its position, and the bare letter stands for the standard one-quarter turn clockwise.
  - Look at the front face: Hold the cube in your hands and look straight at the front face. The letter F means you turn that front face one quarter turn clockwise, exactly like a clock hand moving from 12 to 3.
  - Check the other faces: If the letter is R, you look directly at the right face and turn it a quarter turn clockwise. If it is U, you look directly at the top face and turn it a quarter turn clockwise.
  - The general rule: A plain capital letter turns that face 90 degrees clockwise looking directly at it, where U is Up, D is Down, F is Front, B is Back, L is Left, and R is Right.
Broadly (check): You hold the cube and need to execute the move U. Which physical motion does this call for?
  (1) Turn the top face 90 degrees counterclockwise while looking down at it. [wrong idea: Turning the face counterclockwise instead of clockwise]
  (2) Turn the top face 90 degrees clockwise while looking down at it. [right]
  (3) Tilt the entire cube upward 90 degrees so the bottom face moves to the front. [wrong idea: Rotating the entire cube rather than turning a single face]
Learner picked: (3) Tilt the entire cube upward 90 degrees so the bottom face moves to the front., gut: guessing (thinking: U stands for up, so maybe it means tilting the whole cube up.)
Broadly (verdict notquite): The letter U moves only the top face layer. The rest of the cube stays in place.
  [wrong idea: Rotating the entire cube rather than turning a single face]
Broadly (contrast): You hold the cube still and make the move R. What happens to the center piece on the front face?
  (1) It moves up to the top face.
  (2) It moves over to the right face.
  (3) It stays exactly where it was. [right]
Learner picked: (3) It stays exactly where it was. (thinking: R only turns the right face (pulling it towards me), so the front center shouldn't move at all.)
Broadly (fix): A face move turns only that one slice of the cube, leaving the other faces where they are. Since the letter R turns only the right face, the front center never moves. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 6: Face Move Notation (another go at the same Fact) (Fact: A plain capital letter turns that face 90 degrees clockwise looking directly at it, where U is Up, D is Down, F is Front, B is Back, L is Left, and R is Right.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Imagine you are looking straight at the front face and see the instruction F. How should you turn that front face?
  (1) Turn the front face 180 degrees clockwise. [wrong idea: Turning the face 180 degrees instead of 90 degrees for a plain letter]
  (2) Turn the front face 90 degrees counterclockwise. [wrong idea: Turning the face counterclockwise instead of clockwise for a plain letter]
  (3) Turn the front face 90 degrees clockwise. [right]
Learner picked: (3) Turn the front face 90 degrees clockwise., gut: think-so (thinking: The letter F stands for front, and a plain letter means turning it clockwise like a clock.)
Broadly (verdict it): That's it. A plain letter always turns that face one quarter turn clockwise, like a clock hand.

## Step 7: Face Move Notation (Fact: An apostrophe after a letter means a 90-degree counterclockwise turn, and the number 2 means a 180-degree turn.)
Broadly (hunch): What kind of turn does an apostrophe mark on a move, such as U'? Options: (1) A 90-degree counterclockwise turn (2) A 90-degree clockwise turn (3) A 180-degree half turn
Learner guessed: I don't know
Broadly (teaching): An apostrophe tells you to reverse the standard turn. An apostrophe after a letter means a 90-degree counterclockwise turn, and the number 2 means a 180-degree turn. The apostrophe indicates an inverse turn against clock direction, while the number 2 indicates two quarter turns in a row.
  - Look at a single face: Looking directly at the right face, a plain R turns it 90 degrees clockwise, like hands on a clock.
  - Reverse the motion: Writing an apostrophe as R' reverses that motion, turning the right face 90 degrees counterclockwise.
  - Double the turn: Adding a 2 as R2 turns that face a full half circle of 180 degrees.
  - The modifier rule: Across every face letter, an apostrophe always means a 90-degree counterclockwise turn, and a 2 always means a 180-degree turn.
Broadly (check): You see the move L' written in a solve sequence. Looking directly at the left face, how should you turn it?
  (1) Turn the left face 180 degrees in either direction. [wrong idea: Apostrophe means a half-turn]
  (2) Turn the left face 90 degrees clockwise. [wrong idea: Turn direction matches a plain letter]
  (3) Turn the left face 90 degrees counterclockwise. [right]
Learner picked: (2) Turn the left face 90 degrees clockwise., gut: guessing (thinking: L is left, so maybe the apostrophe just means do the regular clockwise turn for that side?)
Broadly (verdict notquite): That is the turn for a plain L. An apostrophe reverses the direction to counterclockwise.
  [miss read as: wrong-idea, surface]

## Step 8: Face Move Notation (another go at the same Fact) (Fact: An apostrophe after a letter means a 90-degree counterclockwise turn, and the number 2 means a 180-degree turn.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): A plain letter already means a regular clockwise turn. The apostrophe is there to tell you to reverse that turn. An apostrophe after a letter means a 90-degree counterclockwise turn, and the number 2 means a 180-degree turn. The apostrophe flips a standard clockwise quarter turn into its opposite direction, while a 2 doubles it into a half turn.
  - Side by side: F versus F': Looking straight at the front face, a plain F turns that face 90 degrees clockwise, just like a clock's hands.
  - The single difference: the apostrophe: When an apostrophe is added to make F', the direction switches to the exact opposite: 90 degrees counterclockwise.
  - The other modifier: 2: When a 2 is added instead to make F2, the turn doubles in size to a 180-degree turn.
Broadly (check): Looking straight at the top face, how does making the move U compare to making the move U'?
  (1) Both moves turn the top face 90 degrees clockwise. [wrong idea: The apostrophe is cosmetic and does not change the clockwise direction]
  (2) U turns the top face 90 degrees clockwise, while U' turns it a full 180 degrees. [wrong idea: The apostrophe means a half turn]
  (3) U turns the top face 90 degrees clockwise, while U' turns it 90 degrees counterclockwise. [right]
Learner picked: (3) U turns the top face 90 degrees clockwise, while U' turns it 90 degrees counterclockwise., gut: think-so (thinking: U is the regular clockwise turn, and adding the apostrophe makes it go the opposite way, which is counterclockwise.)
Broadly (verdict it): That's it. The apostrophe switches the standard clockwise turn into a counterclockwise turn.

## Step 9: The Daisy (Fact: With the yellow center on top and white on the bottom, bring all four white edge pieces to the top face around the yellow center to form a daisy pattern.)
Broadly (hunch): Where do the four white edges gather to form the staging pattern called the daisy? Options: (1) Around the yellow center on the top face (2) Around the white center on the bottom face (3) Around the green center on the front face
Learner guessed: I don't know
Broadly (teaching): The daisy gathers all four white edge pieces right on the top face, encircling the yellow center. With the yellow center on top and white on the bottom, bring all four white edge pieces to the top face around the yellow center to form a daisy pattern. Assembling the white edges around the yellow center first lets you align each one's side color freely before sending it down to form the white cross.
  - Hold the cube in position: Keep the yellow center facing up as your top face, which places the white center on the bottom.
  - Bring the white edges up: Find each of the four edge pieces that has a white tile, and turn the faces to lift them onto the top face around the yellow center.
Broadly (check): You hold a cube with the yellow center on top and look down at the top face. Which layout shows that the daisy pattern is finished?
  (1) The four edge slots around the yellow center show white tiles, regardless of what sits in the corners. [right]
  (2) The four edge slots around the yellow center show white tiles, and their side colors must all match the side centers. [wrong idea: Believing the daisy must match side colors immediately]
  (3) The four corner slots around the yellow center show white tiles, while the edge slots remain mixed. [wrong idea: Confusing edge pieces with corner pieces]
Learner picked: (2) The four edge slots around the yellow center show white tiles, and their side colors must all match the side centers., gut: guessing (thinking: I think the white edges have to go around yellow, but I'm guessing their sides probably have to match the side centers already to be finished.)
Broadly (verdict notquite): Side centers do not need to match yet. The daisy only gathers the four white edges on top; matching each edge to its side center happens when sending it to the bottom.
  [miss read as: wrong-idea, surface]

## Step 10: The Daisy (another go at the same Fact) (Fact: With the yellow center on top and white on the bottom, bring all four white edge pieces to the top face around the yellow center to form a daisy pattern.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): You noticed that the white edges need to surround the yellow center, but you wondered if their side colors must already match the side centers too. With the yellow center on top and white on the bottom, bring all four white edge pieces to the top face around the yellow center to form a daisy pattern. The daisy is just a temporary staging ring on top, so the side colors do not need to match the side centers yet.
  - Case A: looking at side centers: Imagine you get four white edges around the yellow center, but you stop because the red and blue edge sides do not line up with the red and blue center tiles.
  - Case B: the actual daisy: Now look at the exact requirement: yellow is in the center, and four white tiles sit in the four edge spots right next to it, regardless of what color sits on their sides.
  - The key difference: Case A worries about aligning the sides too early, while Case B is already a complete daisy because matching the sides happens in a later step.
Broadly (check): A friend brings four white edges around the yellow center, but none of their side colors match the side centers. What should they do next?
  (1) Keep adjusting the edges on top until each side color matches its adjacent center before calling the daisy done. [wrong idea: The side colors of the white edges must already align with side centers for the daisy to be complete.]
  (2) Count the daisy as fully formed, because the side colors do not need to match their side centers yet. [right]
Learner picked: (2) Count the daisy as fully formed, because the side colors do not need to match their side centers yet., gut: think-so (thinking: The explanation says the daisy is just a staging step and the sides don't have to match the side centers yet, just the four white edges around yellow.)
Broadly (verdict it): That's it. As long as the four white edges surround the yellow center on top, the daisy pattern is complete.

## Step 11: The White Cross (Fact: Turn the top layer until a white edge's side color matches its side center, make that side the front, and turn it 180 degrees with F2 to seat it on the bottom.)
Broadly (hunch): Once a white edge's side color matches its side center, what move swings it down into the bottom cross? Options: (1) A 180-degree front turn (F2) (2) A single 90-degree clockwise front turn (F) (3) A 90-degree counterclockwise front turn (F')
Learner guessed: I don't know
Broadly (teaching): A half turn swings that matched edge from the top face straight down to the bottom face. Turn the top layer until a white edge's side color matches its side center, make that side the front, and turn it 180 degrees with F2 to seat it on the bottom. Rotating the matching front face 180 degrees places the white tile next to the bottom white center while keeping its side color locked with its side center.
  - Match the side tile: Look at the daisy on top: find the white-and-red edge, and turn the top layer until its red tile sits directly above the red center.
  - Hold and turn 180 degrees: Face the red side directly as front and make the move F2 to send that white-and-red edge to the bottom.
  - The rule for each edge: Turn the top layer until a white edge's side color matches its side center, make that side the front, and turn it 180 degrees with F2 to seat it on the bottom.
Broadly (check): You have a white-and-blue edge in the daisy on top. What happens if you make the move F2 before its blue tile matches the blue center on the front?
  (1) The white tile reaches the bottom face, but its blue side tile does not match the front center. [right]
  (2) The turn cannot be completed because the mismatched colors lock the front face. [wrong idea: F2 requires matching first or the cube mechanically jams]
  (3) The edge lands on the bottom, and the front center turns along with it to match. [wrong idea: Turning F2 moves the center piece along with the edge to fix the mismatch]
Learner picked: (3) The edge lands on the bottom, and the front center turns along with it to match., gut: guessing (thinking: If I turn the whole front face around with F2, maybe the center piece turns with it so it still matches up anyway?)
Broadly (verdict notquite): Centers never change places with face turns. The edge arrives at the bottom next to the wrong side color.
  [miss read as: wrong-idea, surface]

## Step 12: The White Cross (another go at the same Fact) (Fact: Turn the top layer until a white edge's side color matches its side center, make that side the front, and turn it 180 degrees with F2 to seat it on the bottom.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): A face turn does rotate the center piece in place, but it never changes which color center sits on that face. Turn the top layer until a white edge's side color matches its side center, make that side the front, and turn it 180 degrees with F2 to seat it on the bottom. Center pieces stay fixed relative to each other, so a front turn swings the edge down into place without changing the front center's color.
  - Case A: F2 without matching: Hold the green center as front with a white-and-red edge above it. Turning F2 swings the edge to the bottom, but the green center stays green, leaving red paired with green on the side.
  - Case B: Match first, then F2: Turn the top layer until the white-and-red edge sits above the red center. Now facing red as front, turning F2 swings the white edge to the bottom, locking red against red.
  - The rule for every white edge: Turn the top layer until a white edge's side color matches its side center, make that side the front, and turn it 180 degrees with F2 to seat it on the bottom.
Broadly (check): A white-and-orange edge sits on top above the orange center. Why must you face that orange center directly before making the move F2?
  (1) Because F2 turns only the front face, so the matching orange pair swings together to the bottom. [right]
  (2) Because F2 rotates all four side faces at once to lock the edge into every side center. [wrong idea: F2 moves all four side centers at the same time]
  (3) Because turning F swings the orange center piece across to meet the edge's other colors. [wrong idea: Turning F changes the color of the front center piece to match the edge]
Learner picked: (1) Because F2 turns only the front face, so the matching orange pair swings together to the bottom., gut: think-so (thinking: Since F turns the front face, facing orange directly means that turning F2 will swing the orange edge straight down while staying on the orange side.)
Broadly (verdict it): That's it. Since orange is front, F2 swings that matched orange edge down while keeping it locked to its center.

## Step 13: First-Layer Corners (Fact: Find a corner piece with a white tile in the top layer and turn the top face until it sits directly above the slot between its two matching side centers.)
Broadly (hunch): Before inserting a white corner into the bottom layer, where should you place it? Options: (1) Directly above its matching bottom slot (2) Directly opposite its matching bottom slot (3) Anywhere in the bottom layer
Learner guessed: I don't know
Broadly (teaching): Before moving a white corner down into the bottom layer, line it up directly above the slot where it belongs. Find a corner piece with a white tile in the top layer and turn the top face until it sits directly above the slot between its two matching side centers. A corner piece belongs between the specific centers matching all its colors, so lining it up directly overhead ensures it goes into the right home.
  - Look at the corner's side colors: Take a top corner that has a white tile, a green tile, and an orange tile.
  - Find where those colors meet: Look around the cube for the green center and the orange center; the slot between them on the bottom layer is that piece's true destination.
  - Position it overhead: Turn the top face until that white-green-orange corner sits directly over that corner slot between the green and orange centers.
  - The alignment rule: Find a corner piece with a white tile in the top layer and turn the top face until it sits directly above the slot between its two matching side centers.
Broadly (check): A corner in the top layer has white, red, and blue tiles. Between which two side centers must you place this corner before solving it into the bottom layer?
  (1) Between the red center and the blue center. [right]
  (2) Directly above any single red center, ignoring the blue tile. [wrong idea: Match only one side color to an edge]
  (3) Above any empty bottom slot, because the white tile will solve it anyway. [wrong idea: Any bottom slot works as long as the white tile points down]
Learner picked: (3) Above any empty bottom slot, because the white tile will solve it anyway., gut: guessing (thinking: Since white goes on the bottom face, maybe as long as you put it in any empty bottom spot with the white facing down it works out fine.)
Broadly (verdict notquite): Each corner piece has three specific colors, so placing it into the wrong slot will misalign its sides even if the white face looks finished.
  [wrong idea: Any bottom slot works as long as the white tile points down]
Broadly (contrast): A corner piece with white, red, and green tiles is placed into the slot between the blue and orange centers with its white tile facing down. What does the cube look like on that corner?
  (1) The white bottom face cannot be formed because a white tile cannot face down in that slot.
  (2) The white bottom face is complete, but its red and green sides clash with the blue and orange centers. [right]
  (3) The white bottom face is complete, and the red and green sides automatically line up with the cube.
Learner picked: (2) The white bottom face is complete, but its red and green sides clash with the blue and orange centers. (thinking: White would be facing down on the bottom, but the other two colors are red and green, so they won't match blue and orange.)
Broadly (fix): Putting the white tile on the bottom face is only part of the job. Because every corner has three colors, putting it into the wrong slot leaves its side colors clashing with the centers next to it. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 14: First-Layer Corners (another go at the same Fact) (Fact: Find a corner piece with a white tile in the top layer and turn the top face until it sits directly above the slot between its two matching side centers.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A corner piece in the top layer has white, green, and orange tiles. Why must you place it above the green and orange centers instead of the red and blue centers?
Learner: Because its side colors are green and orange, so it has to go between the green and orange centers or the sides won't match., gut: think-so (thinking: The corner has green and orange on it besides white, so if you put it between red and blue the sides will be mismatched with the centers.)
Broadly (verdict it): Spot on. Matching the green and orange side tiles to their centers ensures the corner belongs in that exact slot.
  [held: The answer correctly explains that the corner's side colors must match the adjacent centers so the side faces do not clash.]

## Step 15: First-Layer Corners (Fact: Use the right trigger R U R' or the left trigger L' U' L to lift the target bottom slot, slide the corner in, and seat it without breaking the cross.)
Broadly (hunch): What three-move sequence is known as the right trigger for seating a corner into the right slot?
Learner: I don't know
Broadly (teaching): No worries if you hadn't met the trigger moves yet. Use the right trigger R U R' or the left trigger L' U' L to lift the target bottom slot, slide the corner in, and seat it without breaking the cross. Lifting the bottom slot up to the top layer lets the corner join it before both swing back down together, leaving the rest of the bottom cross intact.
  - Lift the slot: When a corner sits on top directly above its target slot on the right, turning R lifts that slot up into the top layer.
  - Slide the corner in: Turning U slides the corner piece directly into the open slot.
  - Seat without breaking the cross: Turning R' brings the slot and the corner back down to the bottom layer, restoring the cross edges that R temporarily disturbed.
  - The left trigger mirror: The mirror sequence L' U' L does the exact same job on the left side, lifting the left slot, sliding the corner in, and restoring the cross.
Broadly (check): Say you have a corner above its bottom slot on the right. Why must you finish the sequence with R' after turning R and U?
  (1) It returns the lifted slot and its new corner to the bottom layer, restoring the cross. [right]
  (2) It rotates the corner piece in place on the top face so the white tile points up. [wrong idea: R' is just to flip the corner tiles around on top.]
  (3) It pulls the opposite left corner into place so both sides solve at once. [wrong idea: R' moves the opposite left side of the cube.]
Learner picked: (2) It rotates the corner piece in place on the top face so the white tile points up., gut: guessing (thinking: Since R pulls the right side towards me, R' must turn it back the other way, maybe to twist the corner around so the white sticker faces up on top.)
Broadly (verdict notquite): R' turns the entire right face back down, not just the top corner in place. It brings the paired slot back into the bottom layer.
  [miss read as: missing-piece]

## Step 16: First-Layer Corners (another go at the same Fact) (Fact: Use the right trigger R U R' or the left trigger L' U' L to lift the target bottom slot, slide the corner in, and seat it without breaking the cross.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Turning R' does reverse the turn made by R, but its main job is not to twist a piece in the top layer. Instead, it pulls the lifted slot all the way back down to the bottom face. Use the right trigger R U R' or the left trigger L' U' L to lift the target bottom slot, slide the corner in, and seat it without breaking the cross. Lifting the bottom slot up with the first turn lets you drop the corner right into it, and turning back down seats the corner while putting your bottom cross edge straight back where it belongs.
  - Open the elevator: Picture the right bottom slot as an elevator car holding one branch of your white cross. Turning R sends that elevator up to the top floor to meet the corner piece.
  - Step inside: With the elevator waiting on the top floor, turning U slides the waiting corner piece directly inside it.
  - Ride back down: Turning R' reverses the elevator's trip, carrying both the corner and the white cross edge back down to the bottom layer where they belong.
  - Mirror on the left: When the corner belongs on the left side, L' U' L runs the exact same elevator ride: lift the left slot, slide the corner in, and return it home.
Broadly (check): Suppose you run the left trigger L' U' L to insert a corner. Why is the final L turn necessary?
  (1) It rotates the corner piece in place on the top face so its colors line up. [wrong idea: The final move twists or orients the piece in the top layer.]
  (2) It returns the lifted bottom slot and its white cross edge back to the bottom layer. [right]
  (3) It slides the corner sideways into the opposite front slot. [wrong idea: The final move moves the corner to a different side of the cube.]
Learner picked: (2) It returns the lifted bottom slot and its white cross edge back to the bottom layer., gut: think-so (thinking: The elevator picture makes sense: L' brought the slot up like an elevator, U put the piece in, and the last turn L brings the elevator back down to the bottom with the cross edge.)
Broadly (verdict it): That's it. L' lifted that bottom slot out of place, so L brings it and your cross edge safely back down.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make a daisy by putting four white edges around the yellow center on top. Then you match each edge's side color to the side center and turn that face with F2 to flip it down into a white cross on the bottom. After that, you put each corner with white above its matching side centers and use moves like R U R' or L' U' L like an elevator to pull the slot up, slide the corner in, and bring it back down so the white face and the bottom sides match.
Broadly: You laid out the whole path cleanly, from building the daisy and rotating edges down with F2 to slotting the corners into place with triggers. Every piece connects right where it needs to.
  [landed]

## Close
Broadly: You saw that every piece has its own assigned home matching the centers, and that moving a piece into place always means temporarily lifting a slot and putting it right back down so earlier work stays safe. Solving the middle layer starts from that exact same elevator trick to slot in the four side edges without disturbing your finished white face.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [
    {
      "step": 3,
      "note": "Broadly falsely tells the learner \"You thought a corner piece has two tiles\" even though the learner had correctly guessed \"(3) Three tiles\"."
    }
  ],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly reteaches edge and corner anatomy by contrasting where single-tile centers, two-tile edges, and three-tile corners sit on the cube.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly reteaches notation modifiers by placing F, F', and F2 side by side to contrast their directions and degrees.",
      "newAngle": true
    },
    {
      "step": 10,
      "note": "Broadly reteaches the daisy by contrasting Case A (prematurely matching side colors) with Case B (the actual daisy requirement of only gathering edges around yellow).",
      "newAngle": true
    },
    {
      "step": 12,
      "note": "Broadly reteaches inserting edges into the cross by contrasting what happens when turning F2 without matching against matching first then turning F2.",
      "newAngle": true
    },
    {
      "step": 16,
      "note": "Broadly reteaches the trigger sequence using an elevator picture in words to illustrate lifting the slot, loading the corner, and returning down.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly supported this beginner well by using contrasting cases and the vivid elevator analogy to make abstract spatial turns intuitive. By the end, the learner thoroughly understood the procedure and explained the full solution sequence in their own words."
}

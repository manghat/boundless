Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: You peel off no stickers and turn the faces freely. What happens to the white center relative to the yellow center? Options: (1) The white center always stays directly opposite the yellow center. (2) The white center moves opposite yellow only after an even number of turns. (3) The white center can move beside the yellow center.
  Learner chose: I don't know Thinking: I honestly don't know, I've never really paid attention to how the centers move.
- Q: A white edge sits beside the white center, but its other color does not match the adjacent center. What must happen? Options: (1) Move it out and align it with its matching side center. (2) Leave it in place because the white side is completed. (3) Keep it there until the corners align the remaining sides.
  Learner chose: I don't know Thinking: I'm not really sure how solving a layer works, so I don't know what you're supposed to do with it.
- Q: Where does the white-red-green corner piece belong when solving the white layer? Options: (1) Between the white and red centers, regardless of the third center. (2) In any corner slot that currently has a white face available. (3) Directly between the white, red, and green center pieces.
  Learner chose: I don't know Thinking: I really don't know where it's supposed to go.

## Route
1. Cube Pieces and Centers: The six center pieces never move relative to each other and define the color of each face. [ungrounded] | Edges have two colors and sit between centers, while corners have three colors and sit at the vertices. [page 3]
2. Move Notation: The six faces are named U for upper, D for down, L for left, R for right, F for front, and B for back. [page 1, exact] | A plain letter means a clockwise quarter turn, an apostrophe mark means counter-clockwise, and a 2 means a half turn. [page 1, exact]
3. The White Cross: Each white edge piece must match the white center on one side and the adjacent side center on the other. [page 3] | A white edge in position but facing the wrong way can be reoriented with the move sequence F U' R U. [page 3, exact]
4. First Layer Corners: To solve a corner, hold the white cross on the bottom face and place the corner in the top layer directly above its matching centers. [page 6] | A corner piece positioned above its target slot on the front-right is inserted into the bottom layer using R U R'. [page 3, exact]

## Sources
[1] World Cube Association Competition regulations (https://regulations.worldcubeassociation.org/history/files/regulations2010.html)
[2] WCA 3x3 (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[3] cubeskills.com (https://www.cubeskills.com/uploads/pdf/tutorials/the-beginners-method-for-solving-the-rubiks-cube.pdf)
[4] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
[5] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
[6] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
- [1][2] **Source:** *World Cube Association (WCA) Regulations, Article 12: Notation*
- [1][2] **F** = Front face
- [1][2] **B** = Back face
- [1][2] **R** = Right face
- [1][2] **L** = Left face
- [1][2] **U** = Upper face
- [1][2] **D** = Bottom / Down face
- [1][2] **Clockwise 90 degrees:** Single letter alone (`F`, `B`, `R`, `L`, `U`, `D`)
- [1][2][3] **Counter-clockwise (Anti-clockwise) 90 degrees:** A letter followed by a prime symbol (`'`) (`F'`, `B'`, `R'`, `L'`, `U'`, `D'`)
- [4][5] *(Note: Beginner print guides often write `i` or "inverted", e.g., `Ri`, `Ui`, `Fi`
- [2][3][6] **180 degrees (Double turn):** A letter followed by the number 2 (`F2`, `B2`, `R2`, `L2`, `U2`, `D2`)
- [6] **Sources:** *How to Solve the Rubik’s Cube* (Shelley Chang / Lucas Garron, Stanford University)
- [3] **Sources:** *How to Solve the Rubik’s Cube* (Shelley Chang / Lucas Garron, Stanford University); *The Beginner's Method for Solving the Rubik's Cube* (CubeSkills / Feliks Zemdegs)
- [3] **Objective:** Correctly position the 4 white edge pieces around the white center piece
- [3][6] Each white edge piece has two colors; when completed, the non-white sticker must match the adjacent center piece
- [3] When an edge is in place but oriented backwards (white is facing side, non-white facing white face)
- [3] CubeSkills sequence: `F U' R U`
- [6] **Sources:** *How to Solve the Rubik’s Cube* (Shelley Chang / Lucas Garron)
- [3] **Sources:** *How to Solve the Rubik’s Cube* (Shelley Chang / Lucas Garron); *CubeSkills Beginner Method*
- [6] Keep the completed white cross on the bottom face (`D`)
- [6] The unsolved corners are manipulated from the top layer (`U`)
- [6] Turn `U` until the white corner piece sits directly above its target location (between the two matching color centers) at the front-right-top position (`UFR`)
- [3][6] Move sequence: `R U R'`
- [6] Garron sequence: `F' U' F`
- [3] CubeSkills sequence: `U R U' R'`
- [6] Move sequence to reposition: `R U2 R'` or `F' U2 F` (followed by `U'` to align)
- [3] CubeSkills exact sequence: `(R U2 R') U' (R U R')`
- [3] Extract using: `R U R'`

## Step 1: Cube Pieces and Centers (Fact: The six center pieces never move relative to each other and define the color of each face.)
Broadly (hunch): If you turn any face of a standard cube, what happens to the positions of the center colors relative to each other? Options: (1) They stay fixed in place relative to opposite centers (2) They shift around and swap opposite sides (3) They wander freely across the whole cube
Learner guessed: (2) They shift around and swap opposite sides
Broadly (teaching): Turning faces might make it look like the center colors shift around and swap opposite sides, but the centers stay locked in place relative to one another. The six center pieces never move relative to each other and define the color of each face. Each center piece connects directly to a rigid internal core, so twisting any face merely spins a center in place without changing which centers are opposite or adjacent.
  - The core locks the centers: Inside the cube sits a fixed three-dimensional cross. All six center pieces are anchored to this single internal core.
  - Turning spins rather than moves: When you turn an outer face, its center piece rotates around its own axle, but it never travels to a different side of the cube.
  - Centers tell you where colors belong: Because their relationship never changes, opposite centers remain opposite forever, setting the solved color of each entire face.
Broadly (check): A standard cube has a white center opposite a yellow center. If you turn several faces in any random direction, what is opposite the white center?
  (1) The center that matches whichever edges surround the white face, because edge pieces determine the face colors. [wrong idea: The center changes color to match adjacent edges]
  (2) Any color could end up opposite the white center, because the moves scatter all pieces across the cube. [wrong idea: Centers scramble and swap places with turns]
  (3) The yellow center always stays opposite the white center, because center pieces cannot change their positions relative to each other. [right]
Learner picked: (2) Any color could end up opposite the white center, because the moves scatter all pieces across the cube., gut: guessing (thinking: When I scramble a cube, everything looks completely mixed up, so it feels like any color could end up on the other side.)
Broadly (verdict notquite): Centers never change places relative to each other. Their fixed internal core keeps the same colors opposite no matter how many faces you turn.
  [wrong idea: Centers scramble and swap places with turns]
Broadly (contrast): You hold a scrambled cube with the green center on top. Where is the blue center?
  (1) Directly on the bottom [right]
  (2) On one of the side faces
  (3) Right next to the green center
Learner picked: (1) Directly on the bottom (thinking: Since the tutor just said blue is opposite green and locked across from it, if green is on top then blue has to be on the bottom.)
Broadly (fix): Turning the outer layers moves the edge and corner pieces, but the internal core holds opposite centers locked across from each other. Because green and blue are opposite centers, blue is always directly on the bottom when green is on top. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Pieces and Centers (another go at the same Fact) (Fact: The six center pieces never move relative to each other and define the color of each face.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You see a scrambled cube where a face is half-covered in red stickers, but the center piece on that face is green. What color should that entire face be when fully solved?
  (1) Green, because the fixed center piece dictates the solved color of that face. [right]
  (2) Red, because most of the stickers currently visible on that face are red. [wrong idea: Majority sticker color dictates the solved face]
  (3) Whichever color you choose first, because any face can be solved to any color. [wrong idea: The solver can choose any color for any face]
Learner picked: (1) Green, because the fixed center piece dictates the solved color of that face., gut: think-so (thinking: The explanation keeps saying the center piece never moves and tells you what color the face has to be, so it must have to be green.)
Broadly (verdict it): That's it. The center piece never leaves its side, so it sets the solved color for the whole face.

## Step 3: Cube Pieces and Centers (Fact: Edges have two colors and sit between centers, while corners have three colors and sit at the vertices.)
Broadly (hunch): How many colored stickers are on a single edge piece of a Rubik's cube? Options: (1) One sticker (2) Two stickers (3) Three stickers
Learner guessed: (2) Two stickers
Broadly (teaching): You thought an edge piece has two stickers, and that hits it right on the head. Edges have two colors and sit between centers, while corners have three colors and sit at the vertices. Each piece is defined by how many outside faces meet at its spot on the 3x3 grid.
  - Edges connect two faces: An edge sits along an outer boundary between two adjacent centers, so it only ever has two colored faces.
  - Corners connect three faces: A corner sits at the outer point where three faces meet, so it always carries three colored faces.
Broadly (check): You inspect a loose piece taken out of a Rubik's cube and see it has red, white, and blue stickers on it. Where does this piece belong on the cube?
  (1) At a vertex where the red, white, and blue faces meet, because it is a corner piece. [right]
  (2) Between the red and blue centers, because three colors share a side border. [wrong idea: Confusing edge and corner piece types by sticker count]
  (3) Anywhere on the white face, because pieces can fit into any open slot. [wrong idea: Thinking pieces can move anywhere regardless of sticker count]
Learner picked: (2) Between the red and blue centers, because three colors share a side border., gut: guessing (thinking: It has red and blue, so maybe it goes between those centers along the side border.)
Broadly (verdict notquite): Side borders between two centers only have room for two stickers. A piece with three colors is a corner and belongs at a vertex.
  [miss read as: missing-piece]

## Step 4: Cube Pieces and Centers (another go at the same Fact) (Fact: Edges have two colors and sit between centers, while corners have three colors and sit at the vertices.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): A side border between two centers only touches two faces, so it only has room for two stickers. A piece with three stickers touches three faces at once, which only happens at the outer point of a cube. Edges have two colors and sit between centers, while corners have three colors and sit at the vertices. A border between two faces only exposes two colored sides, whereas a vertex point joins three faces and exposes three.
  - Case 1: The border between two faces: Look at the straight slot directly between the red center and the blue center. That spot touches only two faces (red and blue), meaning any piece sitting there can only ever show two stickers: it is an edge.
  - Case 2: The point where three faces meet: Now look at the outer point where the red, blue, and white faces all meet at a tip. That vertex touches three distinct faces at once, so only a piece with three stickers can fit there: it is a corner.
  - Why three colors cannot sit between two centers: If you tried to slide a three-sticker piece between just the red and blue centers, its third sticker would be stuck inside the cube with no face to show on.
Broadly (check): You pick up a piece from a disassembled cube that has only yellow and orange stickers on it. Where can this piece fit into the cube?
  (1) Between the yellow and orange centers, because a side border touches exactly two faces. [right]
  (2) At an outer vertex point, because it can leave one of the three meeting faces blank. [wrong idea: Pieces with two colors can sit at a corner vertex.]
Learner picked: (1) Between the yellow and orange centers, because a side border touches exactly two faces., gut: think-so (thinking: It only has two stickers, and the explanation said the straight spot between two centers only touches two faces, so it must go between yellow and orange.)
Broadly (verdict it): That's it. A spot directly between two centers touches only two faces, exactly matching a two-color edge piece.

## Step 5: Move Notation (Fact: The six faces are named U for upper, D for down, L for left, R for right, F for front, and B for back.)
Broadly (hunch): In standard cube notation, which face does the letter U stand for? Options: (1) Upper face (2) Under face (3) Unit face
Learner guessed: (1) Upper face
Broadly (teaching): You thought U stands for the upper face, and that is spot on. The six faces are named U for upper, D for down, L for left, R for right, F for front, and B for back. Each face takes the first letter of where it sits from your point of view as you hold the cube.
  - Hold the cube in front of you: When you hold the cube at eye level, the face looking straight back at you is the front face, written as F.
  - Look at the sides, top, and bottom: The face directly above is U for upper, the face underneath is D for down, the face to your left is L for left, and the face to your right is R for right.
  - Check the hidden side: The face facing directly away from you on the opposite side of front is B for back.
  - The naming rule: The six faces are named U for upper, D for down, L for left, R for right, F for front, and B for back.
Broadly (check): You hold the cube with the green center facing you and the white center on top. Which face does the yellow center belong to if yellow sits opposite white?
  (1) U, because it sits directly across from the top face. [wrong idea: Thinking opposite faces share the same letter or position]
  (2) D, because yellow sits on the face directly underneath. [right]
  (3) B, because yellow is on the bottom face. [wrong idea: Confusing bottom/down with back because both start with B]
Learner picked: (3) B, because yellow is on the bottom face., gut: guessing (thinking: If it's on the bottom, I guess B makes sense because B starts the word bottom.)
Broadly (verdict notquite): B stands for back, not bottom. The bottom face is called D for down.
  [wrong idea: Confusing bottom/down with back because both start with B]
Broadly (contrast): You hold the cube with blue facing you and white on top. Which letter names the face looking directly away from you?
  (1) D, because it faces away from your front view.
  (2) B, because it is the back face of the cube. [right]
  (3) F, because it is opposite the front face.
Learner picked: (2) B, because it is the back face of the cube. (thinking: The tutor just corrected me that B stands for back, so the face looking away from me in the back has to be B.)
Broadly (fix): The face facing directly away from you is B for back. The face on the bottom is D for down, never B. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 6: Move Notation (another go at the same Fact) (Fact: The six faces are named U for upper, D for down, L for left, R for right, F for front, and B for back.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You hold the cube with red facing you and yellow on top. What letter names the face resting on the table directly underneath?
  (1) U, because it sits underneath the cube. [wrong idea: Thinking U names the bottom or lower face.]
  (2) D, because it is the down face. [right]
  (3) B, because it is the bottom face. [wrong idea: Thinking B stands for bottom instead of back.]
Learner picked: (2) D, because it is the down face., gut: sure (thinking: The tutor made sure to say the bottom is called D for down, not B.)
Broadly (verdict it): That's it. The bottom side is named down, so it takes the letter D.

## Step 7: Move Notation (Fact: A plain letter means a clockwise quarter turn, an apostrophe mark means counter-clockwise, and a 2 means a half turn.)
Broadly (hunch): What turn does a letter with a prime mark like R' represent? Options: (1) A clockwise quarter turn (2) A counter-clockwise quarter turn (3) A full 180-degree turn
Learner guessed: (3) A full 180-degree turn
Broadly (teaching): A prime mark like R' does not mean a 180-degree turn, but changes the direction of the turn. A plain letter means a clockwise quarter turn, an apostrophe mark means counter-clockwise, and a 2 means a half turn. Each face turn needs to tell you both which way to twist and how far to go.
  - Looking at a single face: Look straight at the right face: turning it a quarter turn like the hands of a clock is written simply as R.
  - Reversing the direction: Turning that same right face in the opposite direction against the clock gets an apostrophe mark, written as R'.
  - Turning halfway around: Twisting that face two quarter turns around brings it halfway, which is marked with a 2, written as R2.
  - The turn rule: A plain letter means a clockwise quarter turn, an apostrophe mark means counter-clockwise, and a 2 means a half turn.
Broadly (check): A solving guide tells you to make the move F2. What should you do to the front face?
  (1) Turn the front face halfway around. [right]
  (2) Turn the front face counter-clockwise by one quarter turn. [wrong idea: Number 2 means turning counter-clockwise]
  (3) Turn the front face clockwise, then turn the face behind it. [wrong idea: Number 2 means turning two different faces]
Learner picked: (3) Turn the front face clockwise, then turn the face behind it., gut: guessing (thinking: Since there is a 2, maybe you turn the front face first and then do the second face behind it.)
Broadly (verdict notquite): F2 applies only to the front face. The 2 shows how far to twist that single face.
  [miss read as: wrong-idea, surface]

## Step 8: Move Notation (another go at the same Fact) (Fact: A plain letter means a clockwise quarter turn, an apostrophe mark means counter-clockwise, and a 2 means a half turn.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): A 2 does not bring in a second face. It tells you how many quarter turns to make on that same face. A plain letter means a clockwise quarter turn, an apostrophe mark means counter-clockwise, and a 2 means a half turn. The letter names the one face to move, and the mark or number after it tells how far and which way to turn that face.
  - Count 1 quarter turn clockwise: Look at the front face. Turning it 1 quarter turn clockwise is written as F.
  - Count 1 quarter turn counter-clockwise: Turning that same face 1 quarter turn the other way, counter-clockwise, gets an apostrophe mark, written as F'.
  - Add 2 quarter turns together: Turning that same front face 1 quarter turn and then 1 more makes 2 quarter turns, which is a 180-degree half turn, written as F2.
Broadly (check): A guide tells you to make the move L'. What turn do you make?
  (1) Turn the left face a half turn. [wrong idea: an apostrophe mark means a half turn]
  (2) Turn the left face a clockwise quarter turn. [wrong idea: a plain letter means counter-clockwise]
  (3) Turn the left face a counter-clockwise quarter turn. [right]
Learner picked: (3) Turn the left face a counter-clockwise quarter turn., gut: think-so (thinking: The little mark means counter-clockwise, so L' should be turning the left face counter-clockwise.)
Broadly (verdict it): That's it. The apostrophe mark means one quarter turn counter-clockwise.

## Step 9: The White Cross (Fact: Each white edge piece must match the white center on one side and the adjacent side center on the other.)
Broadly (hunch): When a white edge is correctly placed in the white cross, what must its other sticker match? Options: (1) The center piece right next to it (2) The yellow center on top (3) Any corner piece nearby
Learner guessed: (1) The center piece right next to it
Broadly (teaching): The center piece right next to it is exactly what it must match. Each white edge piece must match the white center on one side and the adjacent side center on the other. An edge piece has two colored stickers that sit permanently between two specific face centers.
  - Look at one edge: Take the white-and-blue edge piece: it has one white sticker and one blue sticker.
  - Line up both sides: Putting the white sticker next to the white center only solves half the job; the blue sticker must also line up with the blue center.
  - The full cross rule: Every one of the four white edge pieces must connect the white center to its matching side center to form a true cross.
Broadly (check): Suppose you put the white-green edge next to the white center, but its green sticker touches the red center. What is true about this piece?
  (1) The piece needs to move because its green sticker does not match the green center. [right]
  (2) The piece is correctly placed because its white sticker already touches the white center. [wrong idea: Matching one face is enough to count as placed]
  (3) The piece is correctly placed as long as the nearest corner pieces also show red. [wrong idea: Corners determine edge positions rather than side centers]
Learner picked: (2) The piece is correctly placed because its white sticker already touches the white center., gut: guessing (thinking: Well, the white side is what we're solving first, so if the white sticker is touching the white center, I feel like that side is already good.)
Broadly (verdict notquite): Matching white alone is not enough. The edge's other color must match the center it touches on the side.
  [wrong idea: Matching one face is enough to count as placed]
Broadly (contrast): Suppose all four white edges touch the white center, but their side colors are all mismatched with the side centers. If you turn the cube to look at the side faces, what do you see?
  (1) The side colors do not match their side centers, so the sides are broken. [right]
  (2) The entire first layer is fully solved because the white face has a cross.
  (3) The side colors form stripes that line up with every side center.
Learner picked: (1) The side colors do not match their side centers, so the sides are broken. (thinking: The tutor said matching just white isn't enough because the sides are still mixed up, so the side colors don't match.)
Broadly (fix): Matching only the white face leaves the sides mixed up and unsolved. An edge is only in place when both of its colors line up with both centers. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 10: The White Cross (another go at the same Fact) (Fact: Each white edge piece must match the white center on one side and the adjacent side center on the other.)
Broadly (re-teach)
Broadly (fresh check, same teaching): Suppose you move the white-and-blue edge piece so its white sticker touches the white center. How do you check if this piece is in its correct spot?
Learner: You have to check if the blue sticker matches up with the blue center next to it., gut: think-so (thinking: The explanation said matching white is only half of it, and the blue part has to match the blue center too.)
Broadly (verdict it): The blue sticker must line up with the blue center beside it. Seeing that an edge bridges two specific centers completes the cross.
  [held: The answer checks whether the second color matches its adjacent center piece.; The reasoning explains that matching the white sticker alone is only half the job.]

## Step 11: The White Cross (Fact: A white edge in position but facing the wrong way can be reoriented with the move sequence F U' R U.)
Broadly (hunch): If a white edge is between the correct centers but white faces the side, what kind of move is needed? Options: (1) A sequence that flips the edge in place (2) Peeling the sticker off and turning it (3) Turning only the bottom layer once
Learner guessed: (3) Turning only the bottom layer once
Broadly (teaching): Turning only the bottom layer once would carry the edge away from its matching centers. A white edge in position but facing the wrong way can be reoriented with the move sequence F U' R U. The sequence lifts the flipped edge into the top layer, turns its orientation, and drops it back down aligned.
  - Look at the flipped edge: Imagine the white-and-red edge sits directly between the white center and the red center on front, but its white sticker faces front while red touches white.
  - Kick it into the upper layer: Turn F clockwise to lift that edge to the left side, then turn U' counter-clockwise to pull the edge safely into the top layer.
  - Roll and seat the piece: Turn R clockwise to shift the edge's orientation so the white sticker faces outward, then turn U clockwise to bring it straight back into position facing white.
  - The reorienting sequence: Whenever a white edge sits in its proper spot between both matching centers but white faces the side, the four-move sequence F U' R U flips it into place.
Broadly (check): A white-and-green edge piece is between the white and green centers, but white faces the side instead of the white center. How do you flip it in place without scrambling solved pieces?
  (1) Rotate the entire cube so the green face becomes the white face. [wrong idea: an edge can be reoriented by simply rotating the entire cube]
  (2) Hold that edge in front and perform the sequence F U' R U. [right]
  (3) Turn the front face 180 degrees using F2. [wrong idea: a single face turn can flip an edge in place]
Learner picked: (3) Turn the front face 180 degrees using F2., gut: guessing (thinking: Since the piece is just flipped the wrong way around on the front, turning it halfway around with F2 seems like it would flip it over.)
Broadly (verdict notquite): F2 moves the edge to the opposite side of the cube. It does not flip the two stickers in place.
  [wrong idea: a single face turn can flip an edge in place]
Broadly (contrast): Say the white-and-red edge sits in the front layer touching the white center. You turn the front face once with F. What happens to that edge?
  (1) It flips upside down without leaving its spot.
  (2) It stays in its spot with its two colors swapped.
  (3) It moves to a different spot on the front face. [right]
Learner picked: (3) It moves to a different spot on the front face. (thinking: When you turn the front face, the pieces around the edge rotate along with it, so it would move to a different spot instead of staying put.)
Broadly (fix): Turning a face moves an edge to a completely different side of that face. No single face turn can ever flip an edge piece while keeping it in the same spot. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 12: The White Cross (another go at the same Fact) (Fact: A white edge in position but facing the wrong way can be reoriented with the move sequence F U' R U.)
Broadly (re-teach)
Broadly (fresh check, same teaching): The white-and-red edge is between the white and red centers on the front, but its white sticker faces front. Which sequence of turns flips it so white faces white?
  (1) Turn the upper face twice using U2. [wrong idea: turning only the top or bottom layer can reorient a trapped front edge]
  (2) Turn the front face twice using F2. [wrong idea: a single face turn can flip an edge in place]
  (3) Run the sequence F U' R U. [right]
Learner picked: (3) Run the sequence F U' R U., gut: sure (thinking: The explanation literally says the four-move sequence F U' R U flips it into place when the white sticker faces the side.)
Broadly (verdict it): That's it. This four-move sequence pulls the edge into the top layer, turns its orientation, and sets it back in place correctly.

## Step 13: First Layer Corners (Fact: To solve a corner, hold the white cross on the bottom face and place the corner in the top layer directly above its matching centers.)
Broadly (hunch): When solving the first layer corners, where is it easiest to keep the completed white cross? Options: (1) On the bottom face (2) On the top face (3) On the left face
Learner guessed: (2) On the top face
Broadly (teaching): Keeping the white cross on the top face leaves it right in your sight, but it also means the pieces you are trying to move into place must come up from underneath. To solve a corner, hold the white cross on the bottom face and place the corner in the top layer directly above its matching centers. Holding the solved cross on the bottom leaves the top layer free to spin corners directly over the slots where they belong.
  - Look at one target corner: Take the corner with white, red, and green stickers: it must end up touching the white, red, and green center pieces.
  - Turn the cross to the bottom: Hold the cube so the white cross faces the bottom (D face), which puts the white center down and keeps your solved edges safe underneath.
  - Line it up above its slot: Rotate only the top layer (U) until that white-red-green corner sits directly above the gap between the red and green side centers.
Broadly (check): You want to insert the white-orange-blue corner into the white layer. Where should you place it before starting your insertion moves?
  (1) Anywhere in the top layer, because the insertion move will pull it toward the white side regardless of the centers below. [wrong idea: Any open slot in the top layer works regardless of the centers below]
  (2) Directly in the bottom layer next to the white center, turning the bottom layer to meet it. [wrong idea: The corner must be placed on the bottom layer first]
  (3) In the top layer directly above the corner slot between the orange and blue centers, while holding white on the bottom. [right]
Learner picked: (1) Anywhere in the top layer, because the insertion move will pull it toward the white side regardless of the centers below., gut: guessing (thinking: Since we're just spinning the top layer to get it ready, maybe it doesn't matter where on top it starts as long as it's in the top layer.)
Broadly (verdict notquite): If the corner sits over the wrong centers, inserting it will put it in the wrong corner slot. It must sit directly above the matching orange and blue centers.
  [miss read as: wrong-idea, surface]

## Step 14: First Layer Corners (another go at the same Fact) (Fact: To solve a corner, hold the white cross on the bottom face and place the corner in the top layer directly above its matching centers.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): Spinning the top layer brings the corner ready above, but the spot right beneath it decides where it lands. If you drop it straight down into the wrong slot, the colors around it will clash. To solve a corner, hold the white cross on the bottom face and place the corner in the top layer directly above its matching centers. Moving a corner straight down into the bottom layer only solves it if the two side centers right beneath it match its non-white stickers.
  - The mismatched drop: Picture a white-red-blue corner sitting above the green and orange centers. Dropping it straight down puts white on the bottom, but red sits against orange and blue sits against green, leaving the piece in the wrong home.
  - The matched drop: Now turn only the top layer until that same white-red-blue corner sits right above the red and blue centers. Dropping it down now matches white to the bottom, red to red, and blue to blue.
  - The rule for every corner: With the white cross kept safely on the bottom face, always line up the corner directly over its two matching side centers before sending it down.
Broadly (check): You hold the white cross on the bottom and spot the white-orange-green corner in the top layer. Why must you spin the top layer until that corner sits between the orange and green faces before inserting it?
  (1) Any bottom slot solves the corner as long as the white sticker touches the white center on the bottom face. [wrong idea: The corner can be solved anywhere as long as white touches the white center.]
  (2) The insertion move steers the corner diagonally across the cube into the correct slot no matter where on top it started. [wrong idea: Any position in the top layer works because the move will steer it to its matching colors automatically.]
  (3) The corner drops straight down into the slot beneath it, so that slot must already be flanked by orange and green. [right]
Learner picked: (3) The corner drops straight down into the slot beneath it, so that slot must already be flanked by orange and green., gut: think-so (thinking: The explanation says if it drops down into the wrong centers the colors will clash, so it has to be right above the matching orange and green slot before dropping down.)
Broadly (verdict it): That's it. Corners move straight down into the bottom layer, so the matching side centers must sit directly below them first.

## Step 15: First Layer Corners (Fact: A corner piece positioned above its target slot on the front-right is inserted into the bottom layer using R U R'.)
Broadly (hunch): What sequence of moves inserts a prepared corner down into its slot on the front-right? Options: (1) R U R' (2) L D L' (3) F B F'
Learner guessed: (1) R U R'
Broadly (teaching): You thought of R U R', which brings the piece right down into its place. A corner piece positioned above its target slot on the front-right is inserted into the bottom layer using R U R'. R opens the slot up to the top layer, U pairs the corner into it, and R' brings the solved pair back down.
  - Open the slot: Hold the cube with the white cross on the bottom and the white-blue-red target slot at the bottom front-right. Turning the right face with R lifts the front-right slot up into the top layer.
  - Connect the corner: Turn the top face with U. This rotates the white corner piece directly into the lifted slot, joining the colors together.
  - Restore the base: Turn the right face back down with R'. This returns the lifted slot to the bottom layer, putting the white cross edge back and locking the solved corner into place.
  - The rule: Whenever a corner sits above its destination on the front-right, the three-move sequence R U R' drops and seats it into the bottom layer.
Broadly (check): A corner piece sits directly above its matching front-right slot. Why is R' needed at the end of the insertion sequence?
  (1) It twists the front and right center pieces back into their starting orientations. [wrong idea: R prime reorients the center pieces]
  (2) It restores the bottom white edge that was lifted up during the first turn. [right]
  (3) It rotates the top layer so the next corner piece lines up over its centers. [wrong idea: R prime is just an extra turn to position the next top piece]
Learner picked: (1) It twists the front and right center pieces back into their starting orientations., gut: guessing (thinking: When you turn the side face, I guess it messes up the centers on the front and right, so R' probably turns them back the way they were.)
Broadly (verdict notquite): Centers never change their relative positions or need resetting. R' moves the right face pieces back down to the bottom.
  [wrong idea: R prime reorients the center pieces]
Broadly (contrast): You do only the move R on a solved cube. What happens to the right center piece relative to all the other centers?
  (1) It swaps places with the front center piece.
  (2) It spins out of alignment and must be reset.
  (3) It stays in the same place facing its original direction. [right]
Learner picked: (3) It stays in the same place facing its original direction. (thinking: We learned earlier that center pieces never move or change where they are, so turning R would just leave the center where it is.)
Broadly (fix): Center pieces never move relative to each other when a face turns. The move R' is needed to bring the lifted white edge back down to the bottom, not to fix any centers. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 16: First Layer Corners (another go at the same Fact) (Fact: A corner piece positioned above its target slot on the front-right is inserted into the bottom layer using R U R'.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You place a corner above its front-right slot and do the moves R and U. What still needs to happen before that corner is solved in the first layer?
  (1) The lifted slot must be turned back down to the bottom layer with R'. [right]
  (2) Nothing, because connecting the corner to the slot in the top layer finishes placing it. [wrong idea: The corner is already in place once R and U connect it]
  (3) The top layer must turn once more with U' to push the piece down. [wrong idea: A second top layer turn is needed to seat the piece]
Learner picked: (1) The lifted slot must be turned back down to the bottom layer with R'., gut: think-so (thinking: The sequence is R U R', so after R and U you still have to do R' to bring the slot back down to the bottom layer.)
Broadly (verdict it): That's it. Turning the right face back down seats the paired corner into the bottom layer and repairs the white cross.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you start by making a white cross where each white edge lines up with the white center and the side center next to it, using F U' R U if an edge is flipped. Then you keep the white cross on the bottom and line up each corner piece in the top layer right above the matching colored centers. Finally, you put each corner down into the bottom layer using the moves R U R'.
Broadly: You laid out how matching the edges creates the cross, keeping it on the bottom lines up the top corners, and R U R' drops them into place. Every piece of solving the layer connects smoothly.
  [landed]

## Close
Broadly: You saw that every corner insertion is really a temporary lift of the cross that must be brought right back down to keep the foundation intact. The middle layer starts directly from this habit, lifting an edge into place and undoing the turn so your solved white layer stays completely unbroken.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [
    {
      "step": 11,
      "note": "Broadly stated that turning 'F clockwise' lifts the edge 'to the left side', but a clockwise turn of the front face moves the top edge to the right side."
    }
  ],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly re-taught edge and corner piece identification using a contrasting case between a two-face border and a three-face vertex.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly re-taught move notation turns using a step-by-step worked example counting quarter turns on the front face.",
      "newAngle": true
    },
    {
      "step": 14,
      "note": "Broadly re-taught corner placement using contrasting cases comparing a mismatched drop to a matched drop.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The structured explanations and concrete contrasting cases effectively guided this beginner through cube geometry and notation. The learner was able to fully explain the entire first-layer solving process in their own words by the end."
}

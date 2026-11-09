Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the outer faces? Options: (1) They remain in the same relative spots and show which color belongs on each side. (2) They stay in the middle of each face but shift their colors relative to each other. (3) They swap places and can move to any position on the cube.
  Learner chose: I don't know Thinking: I honestly don't know, I've never paid attention to how the middle pieces work.
- Q: What confirms that a white edge piece is solved in the cross? Options: (1) Its two stickers line up with the colors of the two neighboring corner pieces. (2) Its white sticker touches the white center and its other sticker matches that side center. (3) Its white sticker touches the white center regardless of its other sticker.
  Learner chose: I don't know Thinking: I'm not sure how solving the cross works or what makes an edge fully solved.
- Q: How do you identify the exact slot where a specific corner piece belongs? Options: (1) Find the spot where the three surrounding center colors match all three stickers on that corner. (2) Match its side color to one adjacent edge piece regardless of the other center. (3) Place it in any available corner slot that sits directly on the white face.
  Learner chose: I don't know Thinking: I really don't know how to tell where a specific corner is supposed to go.

## Route
1. Cube Anatomy: The six center pieces never move relative to each other and define the final color of each face. [page 3] | White is always opposite Yellow, Blue is opposite Green, and Red is opposite Orange. [page 3]
2. Move Notation: Each uppercase letter represents a clockwise quarter turn of that face as if looking directly at it. [page 3, exact] | An apostrophe indicates a counterclockwise quarter turn, while the number 2 indicates a half turn of 180 degrees. [page 3, exact]
3. The White Cross: To complete the cross, each white edge piece must align with both the white center and the adjacent side center. [page 3] | Matching a white edge's side color on the yellow top face and performing an F2 turn sends it into the white cross. [page 3, exact]
4. First Layer Corners: A first-layer corner piece belongs directly between the three centers that share its three colors. [page 3] | Positioning a corner above its target slot and executing R U R' or L' U' L inserts it into the bottom layer. [page 3, exact]

## Sources
[1] Rubik's Cube Notation Chart: Every Move Explained | CuberPal (https://www.cuberpal.com/blog/rubiks-cube-notation)
[2] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[3] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[4] jperm.net (https://jperm.net/3x3/moves)
[5] Rubik's Cube: How to Read Algorithms (Full Notation Guide) (https://www.youtube.com/watch?v=24eHm4ri8WM)
[6] Cube Notation | Master Cube Moves &mdash; Cube.Academy (https://www.cube.academy/cube-notation)
- [1][2] *(Source: World Cube Association Regulations: Article 12 Notation
- [3] *(Source: World Cube Association Regulations: Article 12 Notation; Rubik’s Official Guide
- [4] *(Source: World Cube Association Regulations: Article 12 Notation; Rubik’s Official Guide; J Perm Move Notation Guide
- [4][5] **U** = Up face
- [4][5] **D** = Down face
- [4][5] **L** = Left face
- [4][5] **R** = Right face
- [4][5] **F** = Front face
- [4][5] **B** = Back face
- [3][4][6] Each single uppercase letter means a **clockwise** quarter turn (90°), as if looking directly at that face
- [3][4][6] **Apostrophe / Prime (`'`)** (e.g., `U'`, `R'`, `F'`): Rotates the face **counterclockwise** by 90°
- [3][4][6] **Number 2** (e.g., `U2`, `R2`, `F2`): Rotates the face two quarter turns (180°) in either direction
- [4][5] Double-layer (wide) turns are marked by a lowercase `w` following the letter (e.g., `Uw`, `Rw`) or by lowercase letters (`u`, `r`)
- [4][6] Entire-cube rotations follow coordinate axes: **x** (follows R), **y** (follows U), and **z** (follows F)
- [3] *(Source: Rubik's Official 3×3 Solve Guide
- [3] **Centers are Fixed:** The center pieces do not move relative to one another and define the final color of each face
- [3] White is opposite Yellow
- [3] Blue is opposite Green
- [3] Red is opposite Orange
- [3] To solve the first layer, each piece's side stickers must align with the adjacent center colors, not merely match the base color
- [3] *(Source: Official Rubik’s Solution Guide / Beginner's Layer-by-Layer
- [3] **Orientation:** The Yellow center is held at the top (U face)
- [3] **The Daisy:** Four white edge pieces are brought to surround the yellow center on the U face
- [3] Rotate the top layer `U` until the secondary color of a white edge piece matches its corresponding side center
- [3] Perform an `F2` (180° rotation of the front face) to send the white edge down to the bottom (D face), connecting with the white center
- [3] Position the target corner directly above its intended slot in the bottom layer using `U` or `U'` moves
- [3] **Right Trigger:** `R U R'` (used to insert a corner facing right)
- [3] **Left Trigger:** `L' U' L` (used to insert a corner facing left)

## Step 1: Cube Anatomy (Fact: The six center pieces never move relative to each other and define the final color of each face.)
Broadly (hunch): When you twist the sides of a standard Rubik's cube, what happens to the six center stickers? Options: (1) They stay fixed in place relative to each other (2) They swap positions across the cube (3) They move to corner spots
Learner guessed: (1) They stay fixed in place relative to each other
Broadly (teaching): You thought that they stay fixed in place relative to each other, and that picture captures how the puzzle is built. The six center pieces never move relative to each other and define the final color of each face. Each center piece is attached directly to the internal central core, so turning any side merely spins the center on its spindle without moving it to another position.
  - Look at the core: Inside the cube sits a rigid, six-armed cross with one center piece mounted on each arm.
  - Turn any outer layer: Edges and corners travel between different faces as you twist, but each center only rotates in place on its own arm.
  - Read the solved color: Because the centers never swap places, the color of the center sticker tells you which color that entire face must be when solved.
Broadly (check): A scrambled cube shows a red center piece facing you. How do you know what color that front face must be when fully solved?
  (1) The entire front face must be red, because the red center piece marks where red belongs. [right]
  (2) By checking which color corner piece you decide to bring to the front first. [wrong idea: centers can migrate to different faces]
  (3) By counting which color currently appears most often across the eight surrounding pieces of that face. [wrong idea: the dominant outer pieces dictate the face color]
Learner picked: (3) By counting which color currently appears most often across the eight surrounding pieces of that face., gut: guessing (thinking: If the rest of the pieces are scrambled, maybe you figure it out by seeing what color is showing up the most on that side right now?)
Broadly (verdict notquite): Outer pieces travel freely and can end up anywhere during a scramble. The center piece alone determines the final face color.
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy (another go at the same Fact) (Fact: The six center pieces never move relative to each other and define the final color of each face.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): Counting the pieces currently on a side feels intuitive when everything is scrambled, but outer pieces constantly swap sides while centers never do. The six center pieces never move relative to each other and define the final color of each face. Outer edge and corner pieces can move to any face during turns, while the six center pieces are physically locked to the internal core.
  - Case 1: The outer pieces lie: Picture a side that has eight green outer stickers and a blue center piece. As soon as you twist the cube, those eight green pieces travel away to other faces, proving that outer stickers do not decide where a color belongs.
  - Case 2: The center piece stays: Now look at that blue center piece in the middle of the same side. No matter how many outer layers you turn, that blue center piece never swaps positions with any other center piece.
  - The difference: Outer pieces travel freely around the cube, but the center piece on each face cannot move relative to the other centers and dictates what color must fill that entire face.
Broadly (check): You see a side on a scrambled cube with seven yellow stickers and one white center piece. What color will that entire side be when the cube is solved?
  (1) Yellow, because yellow covers almost the entire side right now. [wrong idea: Majority color of the surrounding pieces dictates the solved face]
  (2) White, because the center piece never leaves and defines that face. [right]
Learner picked: (2) White, because the center piece never leaves and defines that face., gut: think-so (thinking: Okay, that example makes sense. Even if all the outer pieces are yellow, the middle piece is locked to the core and stays white.)
Broadly (verdict it): The center piece anchors the face. All seven yellow pieces must eventually leave to make room for white.

## Step 3: Cube Anatomy (Fact: White is always opposite Yellow, Blue is opposite Green, and Red is opposite Orange.)
Broadly (hunch): On a standard cube, which color sits directly on the opposite side of white? Options: (1) Yellow (2) Blue (3) Green
Learner guessed: (1) Yellow
Broadly (teaching): Yellow sits directly on the other side of white. White is always opposite Yellow, Blue is opposite Green, and Red is opposite Orange. The cube's internal core holds the six center pieces in three fixed, opposite pairs.
  - Pairs are fixed: Because the centers cannot move relative to each other, opposite colors never change.
  - The three pairings: White pairs with Yellow, Blue pairs with Green, and Red pairs with Orange.
Broadly (check): You hold a cube with the green center on top and the red center facing you. Which center is on the bottom face?
  (1) The blue center [right]
  (2) The yellow center [wrong idea: Thinking yellow is opposite green]
  (3) The orange center [wrong idea: Confusing color pairs with warm versus cool groupings]
Learner picked: (3) The orange center, gut: guessing (thinking: Red is in front so maybe the opposite color is on the bottom?)
Broadly (verdict notquite): Orange sits opposite Red, not Green. Green sits opposite Blue.
  [miss read as: wrong-idea, surface]

## Step 4: Cube Anatomy (another go at the same Fact) (Fact: White is always opposite Yellow, Blue is opposite Green, and Red is opposite Orange.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You thought the bottom face paired with the front. Opposites always run through straight across: front pairs with back, while top pairs with bottom. White is always opposite Yellow, Blue is opposite Green, and Red is opposite Orange. The six centers sit on three straight poles crossing through the core, locking each color to its one opposite partner.
  - Three crossing axes: Picture three straight rods meeting in the core like jacks: one rod runs up-and-down, one runs left-to-right, and one runs front-to-back.
  - Opposites share a rod: Each rod holds two centers at its outer ends. The front face shares a rod only with the back face, and the top face shares a rod only with the bottom face.
  - The locked colors: No matter how you tilt the cube in your hands, the two ends of each rod keep their colors: White opposite Yellow, Blue opposite Green, and Red opposite Orange.
Broadly (check): You hold a cube with the blue center facing you and the white center on top. Which center faces directly away from you on the back?
  (1) The orange center [wrong idea: Confusing color pairs]
  (2) The green center [right]
  (3) The yellow center [wrong idea: The face opposite the front is the bottom or top]
Learner picked: (2) The green center, gut: think-so (thinking: The front shares a straight rod with the back, and Blue is paired with Green, so Green must be on the back.)
Broadly (verdict it): That's it. The front-to-back rod connects blue directly to green on the other side.

## Step 5: Move Notation (Fact: Each uppercase letter represents a clockwise quarter turn of that face as if looking directly at it.)
Broadly (hunch): When a guide writes the single letter R, what kind of movement does it ask for? Options: (1) A clockwise quarter turn of the right face (2) A counterclockwise quarter turn of the right face (3) A full half-turn of the right face
Learner guessed: I don't know
Broadly (teaching): A single letter tells you to turn that specific face one quarter turn clockwise. Each uppercase letter represents a clockwise quarter turn of that face as if looking directly at it. Every face needs a standard orientation so that clockwise always means the same direction relative to that face.
  - Name the face: The letter names the face to move, such as R for Right, L for Left, or U for Up.
  - Look straight at it: Imagine looking square at that face so its clock direction is clear.
  - Turn clockwise: Turn that face one quarter turn in the direction a clock's hands move.
Broadly (check): You look directly at the top face and execute the move U. Which way does the top face turn?
  (1) One half turn of 180 degrees [wrong idea: Thinking letters indicate half turns]
  (2) One quarter turn clockwise [right]
  (3) One quarter turn counterclockwise [wrong idea: Confusing clockwise with counterclockwise]
Learner picked: (3) One quarter turn counterclockwise, gut: guessing (thinking: U stands for up, so maybe you turn it against the normal way, counterclockwise?)
Broadly (verdict notquite): A letter by itself always means clockwise, not counterclockwise. Counterclockwise uses an extra symbol.
  [miss read as: wrong-idea, surface]

## Step 6: Move Notation (another go at the same Fact) (Fact: Each uppercase letter represents a clockwise quarter turn of that face as if looking directly at it.)
Broadly (re-teach, angle: analogy)
Broadly (teaching): You wondered if an uppercase letter like U means turning counterclockwise instead of the normal way. Every plain uppercase letter always turns in the standard clockwise direction. Each uppercase letter represents a clockwise quarter turn of that face as if looking directly at it. A plain letter always uses the natural, clockwise direction of an analog clock dial looking straight at that side.
  - The wall clock analogy: Picture a wall clock hanging flat on the side you want to move. The face of the clock looks straight out at you.
  - Follow the clock hands: A plain uppercase letter acts just like turning the hands on that clock forward. It always sweeps clockwise, never backward.
  - One quarter of a round: The hands sweep forward just ninety degrees, from twelve to three. Unlike a real clock that ticks all day, the cube move stops after exactly one quarter turn.
Broadly (check): You look directly at the right side of the cube and see the move R. Which motion matches that letter?
  (1) Turn the right face ninety degrees clockwise. [right]
  (2) Turn the right face one hundred eighty degrees clockwise. [wrong idea: An uppercase letter means turning a full circle or half turn.]
  (3) Turn the right face ninety degrees counterclockwise. [wrong idea: A plain uppercase letter turns counterclockwise.]
Learner picked: (1) Turn the right face ninety degrees clockwise., gut: think-so (thinking: The clock hands go clockwise from 12 to 3, which is a quarter turn or ninety degrees.)
Broadly (verdict it): That's it. A single uppercase letter always means one ninety-degree clockwise quarter turn looking straight at that side.

## Step 7: Move Notation (Fact: An apostrophe indicates a counterclockwise quarter turn, while the number 2 indicates a half turn of 180 degrees.)
Broadly (hunch): If a regular letter means a clockwise turn, what does a letter followed by an apostrophe mean? Options: (1) A counterclockwise turn of that face (2) A double turn of that face (3) Turning the opposite face instead
Learner guessed: (1) A counterclockwise turn of that face
Broadly (teaching): A counterclockwise turn of that face is exactly what that mark shows. An apostrophe indicates a counterclockwise quarter turn, while the number 2 indicates a half turn of 180 degrees. The apostrophe reverses the standard clockwise turn, while the number 2 doubles the turn into a half circle.
  - Reverse with an apostrophe: A plain letter turns that face ninety degrees clockwise. Adding an apostrophe, like R' or U', turns that same face ninety degrees counterclockwise.
  - Double with a two: Placing the number 2 after any face letter means two quarter turns. That turns that face 180 degrees in a half circle.
Broadly (check): A sequence directs you to do the move R followed immediately by R'. Where do the pieces on the right face end up compared to where they started?
  (1) They remain turned ninety degrees while the left face moves instead. [wrong idea: Thinking an apostrophe turns a different face]
  (2) They end up exactly back in their starting spots. [right]
  (3) They end up rotated 180 degrees from their start. [wrong idea: Thinking an apostrophe continues in the same direction or doubles it]
Learner picked: (3) They end up rotated 180 degrees from their start., gut: guessing (thinking: You do R which turns it once, and then R' which is another turn, so maybe doing two moves in a row turns it 180 degrees?)
Broadly (verdict notquite): R turns ninety degrees clockwise, and R' turns ninety degrees counterclockwise. Reversing the turn brings the pieces back to where they started.
  [miss read as: wrong-idea, surface]

## Step 8: Move Notation (another go at the same Fact) (Fact: An apostrophe indicates a counterclockwise quarter turn, while the number 2 indicates a half turn of 180 degrees.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Doing two turns in a row can rotate a face 180 degrees, but only when both turns push in the exact same direction. An apostrophe indicates a counterclockwise quarter turn, while the number 2 indicates a half turn of 180 degrees. An apostrophe reverses the direction of a turn back toward the start, whereas the number 2 doubles the turn forward in a half circle.
  - Picture a clock face: Picture a clock hand resting at the 12. A plain letter turns that hand clockwise one quarter turn, landing squarely on the 3.
  - The apostrophe steps backward: An apostrophe does not push the hand forward to the 6. It winds the hand counterclockwise by ninety degrees, walking it straight back from the 3 to the 12.
  - The number 2 continues forward: To reach the 6 across the dial, you must turn twice as far. The number 2 marks that half turn of 180 degrees.
Broadly (check): You look straight at the front face and perform the move F2. Where does a piece originally sitting at the top edge of that front face land?
  (1) It rests at the right edge, ninety degrees from where it started. [wrong idea: Confusing a half turn of 180 degrees with a single quarter turn]
  (2) It rests at the top edge, returning right back to where it started. [wrong idea: Thinking the number 2 cancels the move back to the starting point like an apostrophe]
  (3) It rests at the bottom edge, directly opposite from where it started. [right]
Learner picked: (3) It rests at the bottom edge, directly opposite from where it started., gut: think-so (thinking: The 2 means a half turn of 180 degrees, like moving from the 12 all the way around to the 6, so from the top to the bottom.)
Broadly (verdict it): The 2 indicates a 180-degree half turn, sweeping the piece halfway around the circle to the opposite edge.

## Step 9: The White Cross (Fact: To complete the cross, each white edge piece must align with both the white center and the adjacent side center.)
Broadly (hunch): When a white edge piece is in the right spot on the white side, what else must match? Options: (1) Its side color must match the adjacent center (2) Its corner pieces must also be white (3) No other stickers need to match
Learner guessed: I don't know
Broadly (teaching): A white edge piece has two colored stickers, so placing it requires looking at more than just the white face. To complete the cross, each white edge piece must align with both the white center and the adjacent side center. Every edge piece bridges two faces, so its position is only correct when both of its colors meet their matching centers.
  - Look at a single edge: Take the white-and-red edge piece. It has two stickers: one white and one red.
  - Check both faces: If you put its white sticker against the white center, its red sticker sits on a side face right next to a side center.
  - Match both centers: If that red sticker sits next to an orange center, the edge is in the wrong place. To complete the cross, each white edge piece must align with both the white center and the adjacent side center.
Broadly (check): A cube has all four white edges touching the white center, but the white-green edge sits next to the blue center. What does this mean for the cross?
  (1) The cross is not complete because that edge does not match its adjacent side center. [right]
  (2) The cross is finished because all four white stickers form a plus sign on the white face. [wrong idea: Matching the white face alone means the cross is complete]
  (3) The cross is finished because blue is the opposite of green across the cube. [wrong idea: Edges can match any opposite center instead of the true center]
Learner picked: (2) The cross is finished because all four white stickers form a plus sign on the white face., gut: guessing (thinking: If all four white edges are touching the white middle, doesn't that mean the white cross shape is already done on that face?)
Broadly (verdict notquite): Having white on the white face is only half the job. The side color must also match the center next to it.
  [wrong idea: Matching the white face alone means the cross is complete]
Broadly (contrast): Suppose every white edge touches the white center, but the white-red edge sits against the orange center. What happens if you try to solve the rest of the cube from here?
  (1) The side centers will shift to match where the red sticker landed.
  (2) The pieces will not line up because that edge is in the wrong slot. [right]
  (3) The entire cube will solve normally because the white face is done.
Learner picked: (2) The pieces will not line up because that edge is in the wrong slot. (thinking: Since the red sticker doesn't match the orange middle, and centers can't move, it must mean it's in the wrong spot so nothing else will line up.)
Broadly (fix): A white cross shape on one face is only half the job. Because center pieces cannot move, each edge piece must match its side center or the rest of the layer cannot fit together. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 10: The White Cross (another go at the same Fact) (Fact: To complete the cross, each white edge piece must align with both the white center and the adjacent side center.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You place the white-blue edge piece into the cross. What tells you that this piece is in its correct home?
  (1) Its white sticker touches the white center and its blue sticker touches any side center. [wrong idea: Matching any side center counts as long as the white sticker touches the white center]
  (2) Its white sticker touches the white center and its blue sticker touches the blue center. [right]
  (3) Its white sticker touches the white center and its sides touch two blue corner pieces. [wrong idea: Touching corner pieces defines the edge position rather than centers]
Learner picked: (2) Its white sticker touches the white center and its blue sticker touches the blue center., gut: sure (thinking: Both colors have to match their centers, so white touches white and blue has to touch blue.)
Broadly (verdict it): That's it. Both colors of the edge piece now meet their matching centers.

## Step 11: The White Cross (Fact: Matching a white edge's side color on the yellow top face and performing an F2 turn sends it into the white cross.)
Broadly (hunch): If a white edge is positioned on top around the yellow center, how do you send it straight down to connect with the white center? Options: (1) Turn that front face two quarter turns (2) Turn the top face counterclockwise once (3) Turn the bottom face clockwise once
Learner guessed: I don't know
Broadly (teaching): Bringing a white edge piece to the top yellow face lets you steer it directly over its matching side center before swinging it down. Matching a white edge's side color on the yellow top face and performing an F2 turn sends it into the white cross. A half turn of 180 degrees swings the edge from the top face straight to the bottom white face while keeping its side color locked with the side center.
  - Line up the side color: Suppose the white-red edge sits on the top face next to the yellow center, with red facing front. Turn the top layer until the red sticker sits directly over the red center.
  - Swing it to the bottom: Turn the front face twice by doing an F2 turn. The edge flips from the top yellow layer straight to the bottom white layer, with white meeting white and red staying with red.
  - The general move: Matching a white edge's side color on the yellow top face and performing an F2 turn sends it into the white cross.
Broadly (check): A white-blue edge sits in the top yellow layer with its white sticker facing up and its blue sticker aligned with the green front center. If you perform an F2 turn right now, what happens to that edge?
  (1) It stays in the top layer because an F2 move only shifts pieces that already match the front center. [wrong idea: Turning the front face leaves the edge piece stuck in the yellow top layer]
  (2) It lands properly in the white cross because a 180-degree turn always puts the white piece in its correct slot. [wrong idea: Turning the face 180 degrees automatically aligns the edge to its proper home regardless of what center was matched first]
  (3) It lands on the white face, but its blue sticker sits next to the green center instead of its matching blue center. [right]
Learner picked: (2) It lands properly in the white cross because a 180-degree turn always puts the white piece in its correct slot., gut: guessing (thinking: The F2 turn sends the white piece to the bottom face, so doing that turn should just solve it into the cross.)
Broadly (verdict notquite): Not quite. An F2 turn moves the edge to the bottom, but because it was aligned with green instead of blue, its blue side will be stuck next to the green center.
  [miss read as: missing-piece]

## Step 12: The White Cross (another go at the same Fact) (Fact: Matching a white edge's side color on the yellow top face and performing an F2 turn sends it into the white cross.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): An F2 turn always swings an edge to the bottom white face, just as you saw. But reaching the white face only solves that piece if its side sticker lands next to the right side center too. Matching a white edge's side color on the yellow top face and performing an F2 turn sends it into the white cross. An F2 turn swings the edge straight down that same face, so the side sticker stays with its matching center only if it was already lined up on that face.
  - Case 1: The side color does not match: Picture a white-orange edge on the yellow top face, resting directly above the red front center. Turning that front face twice (an F2 turn) drops white to the bottom, but leaves orange stranded beside the red center. The edge is on the white face, but the cross is not solved.
  - Case 2: The side color matches first: Now turn the top layer first until that same white-orange edge rests directly above the orange front center. Turning the front face twice (an F2 turn) swings it down the orange face: white meets white at the bottom, and orange stays locked with orange.
  - The difference: The F2 turn only travels down the face you turn. Matching the side color before the F2 turn is what guarantees both colors land in place.
Broadly (check): A white-green edge sits in the top yellow layer with its white sticker facing up and its green sticker touching the red center. What step must happen before you do an F2 turn?
  (1) Turn the top layer until the white sticker sits over the green center, so the white color leads the move downward. [wrong idea: The white sticker must match the side center instead of the side sticker]
  (2) Perform the F2 turn immediately, because sending the white sticker to the bottom face solves the cross piece on its own. [wrong idea: An F2 turn alone solves the piece regardless of side alignment]
  (3) Turn the top layer until the green sticker sits over the green center, so the F2 turn brings both colors into place. [right]
Learner picked: (3) Turn the top layer until the green sticker sits over the green center, so the F2 turn brings both colors into place., gut: think-so (thinking: The green side has to line up over the green center first, then turning the front twice swings it down so both colors match.)
Broadly (verdict it): That's it. Aligning green with green first means the 180-degree turn connects both the white and green centers.

## Step 13: First Layer Corners (Fact: A first-layer corner piece belongs directly between the three centers that share its three colors.)
Broadly (hunch): Which centers should surround the correct home slot for a corner piece with white, red, and blue stickers? Options: (1) White, red, and blue centers (2) White, green, and orange centers (3) Yellow, red, and blue centers
Learner guessed: (1) White, red, and blue centers
Broadly (teaching): A corner with white, red, and blue stickers sits between the white, red, and blue centers. A first-layer corner piece belongs directly between the three centers that share its three colors. Each corner piece has three colored stickers and must match the face color defined by each adjacent center.
  - Examine the three stickers: Look at a corner piece such as white-red-blue, noting all three colors on that single piece.
  - Locate the meeting point of those faces: Find the white center on the bottom, the red center on one side, and the blue center on the other.
  - Match the piece to its unique slot: The only slot where all three colors can line up with their respective faces is directly between those three centers.
Broadly (check): You want to find the home slot for a corner piece with white, orange, and green stickers. Where on the cube does this piece belong?
  (1) Between the white, red, and blue centers because they sit opposite the corner's side colors. [wrong idea: Opposite centers define the corner's home instead of adjacent ones.]
  (2) Directly in the corner spot where the white, orange, and green centers all meet. [right]
  (3) In any corner slot touching the white center, as long as its white sticker points downward. [wrong idea: Matching only the white face is enough to place a first-layer corner.]
Learner picked: (3) In any corner slot touching the white center, as long as its white sticker points downward., gut: guessing (thinking: Since we're doing the white layer, maybe any corner on the bottom works as long as the white part is pointing down?)
Broadly (verdict notquite): A corner must match all three adjacent faces, not just the white face. If the other two colors don't touch their matching centers, the layer won't be solved.
  [miss read as: wrong-idea, surface]

## Step 14: First Layer Corners (another go at the same Fact) (Fact: A first-layer corner piece belongs directly between the three centers that share its three colors.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): Putting the white sticker on the bottom face puts white in the right place, but every corner piece has two other colored stickers that also need a home. A first-layer corner piece belongs directly between the three centers that share its three colors. Each corner piece has three fixed colors, so only the slot flanked by those exact three centers lets all three stickers match their faces.
  - The near miss: Picture a white-red-blue corner placed on the bottom between the white, green, and red centers with white facing down. Its white side looks solved, but its blue sticker sits on a green face, clashing with the green center.
  - The matched slot: Now slide that same piece between the white, red, and blue centers. With white facing down, its red sticker meets the red face and its blue sticker meets the blue face.
  - The one difference: A corner only belongs where all three of its colors match the three adjacent centers, not just the white one.
Broadly (check): A corner piece with white, blue, and red stickers sits in the bottom layer with its white sticker facing down. Its red sticker touches the red center, but its blue sticker touches the orange center. What does this tell you about the corner's position?
  (1) The corner is in the correct slot because matching two of its three centers is enough to secure its place. [wrong idea: A corner is placed correctly as long as two of its three colors match their centers]
  (2) The corner is in the wrong slot because it must sit between the white, blue, and red centers. [right]
  (3) The corner is in the correct slot because its white sticker faces down and matches the white layer. [wrong idea: Any corner slot in the white layer will do as long as the white sticker faces down]
Learner picked: (2) The corner is in the wrong slot because it must sit between the white, blue, and red centers., gut: think-so (thinking: The blue sticker is touching orange instead of blue, and the example showed that all three colors have to match their three centers.)
Broadly (verdict it): Every corner has only one true home on the entire cube: between the three centers that match all three of its colors.

## Step 15: First Layer Corners (Fact: Positioning a corner above its target slot and executing R U R' or L' U' L inserts it into the bottom layer.)
Broadly (hunch): Where should a bottom-layer corner be placed on the top layer before using an algorithm to insert it? Options: (1) Directly above its target slot (2) On the opposite side from its target slot (3) Directly below the yellow center piece
Learner guessed: I don't know
Broadly (teaching): To send a bottom-layer corner into its home spot, you line it up on the top layer first. Positioning a corner above its target slot and executing R U R' or L' U' L inserts it into the bottom layer. Lifting the target slot into the top layer pairs it with the corner before returning the cross piece safely down.
  - Line up the corner: Hold the cube with white on the bottom. Turn the top layer until the white-red-blue corner sits on top directly over the corner slot formed by the white, red, and blue centers.
  - Open the slot: If the corner sits on the front-right, turning the right face clockwise with R brings the bottom slot up to meet the top layer.
  - Pair and return: Turn the top layer with U to slide the corner into the slot, then turn R' to pull both back down without breaking the white cross.
  - Mirror for the left: Positioning a corner above its target slot and executing R U R' or L' U' L inserts it into the bottom layer.
Broadly (check): A white-orange-green corner piece sits directly above the slot between the white, orange, and green centers. Why does the move R U R' or L' U' L start by turning a side face upward?
  (1) It brings the empty bottom slot up to the top layer so the corner can join it. [right]
  (2) It shifts the yellow center out of the way so the top layer can turn freely. [wrong idea: Turning the side face moves the yellow center away to clear room for insertion.]
  (3) It rotates the white center to face up so it can connect with the corner piece directly. [wrong idea: Turning the side face flips the white center piece to face the top layer.]
Learner picked: (3) It rotates the white center to face up so it can connect with the corner piece directly., gut: guessing (thinking: When you turn the side up, maybe it brings the white center up to the top so it can meet the corner directly?)
Broadly (verdict notquite): Centers never change their positions relative to one another. The upward turn brings the target slot itself up to meet the corner.
  [miss read as: wrong-idea, surface]

## Step 16: First Layer Corners (another go at the same Fact) (Fact: Positioning a corner above its target slot and executing R U R' or L' U' L inserts it into the bottom layer.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Centers stay locked in the middle of their faces, so turning a side never brings the white center up to the top. What actually rises to meet the top layer is the empty bottom corner slot and the cross edge beside it. Positioning a corner above its target slot and executing R U R' or L' U' L inserts it into the bottom layer. Lifting the target slot into the top layer lets the corner join it before pulling them both back down to the white base.
  - Hover over the opening: Picture the cube sitting on its white base. Turn the yellow top layer until the corner piece hovers right above the empty corner space where it belongs.
  - Lift the elevator: Turning the right face up with R acts like an elevator shaft: the bottom slot rises into the top layer, bringing a white cross edge with it while all centers stay put.
  - Step in and ride down: Turning U steps the corner piece into that lifted slot, snapping it next to the white edge. Turning R' sends the elevator back down, placing the corner into the bottom layer while restoring the white cross.
Broadly (check): You place a corner piece directly above its home slot and turn R to start the insertion. What piece from the white layer just moved into the top layer alongside the empty slot?
  (1) A different solved white corner piece, which swaps places with the top corner. [wrong idea: Another solved corner from the bottom is intentionally pulled to the top]
  (2) The white center piece, which rises to touch the top layer. [wrong idea: Turning the side face moves the center piece into the top layer]
  (3) A white cross edge, which rises with the empty slot to meet the corner. [right]
Learner picked: (3) A white cross edge, which rises with the empty slot to meet the corner., gut: think-so (thinking: The elevator picture makes sense: turning R brings the bottom slot up along with the white cross edge next to it, while the center stays in place.)
Broadly (verdict it): That's it. Turning the side lifts that white edge and the empty slot up so the corner can join them before heading back down.
  [miss read as: wrong-idea, surface]

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, the middle pieces show what color goes on each side because they don't move. You make a white cross first, making sure the side colors match their centers by lining them up on top and doing F2. Then you put corners above their spots between the three matching centers, turn the side face toward you to lift the slot up, slide the corner in, and turn it back down.
Broadly: You clearly mapped how the fixed centers anchor both the white cross with F2 and the target slots for each corner. We will just revisit the move notation R U R' and L' U' L for inserting those corners, since your explanation described the physical motion without the notation.
  [missed, reopened: corner-insertion-triggers]

## Step 17: First Layer Corners (another go at the same Fact) (Fact: Positioning a corner above its target slot and executing R U R' or L' U' L inserts it into the bottom layer.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You noted that you turn a side face up to bring the slot into the top layer, slide the corner in, and return it. Let us look at the exact turn counts and the pieces involved, especially since the white center piece stays fixed on the bottom the entire time. Positioning a corner above its target slot and executing R U R' or L' U' L inserts it into the bottom layer. Lifting the target slot into the top layer connects it to the corner piece before the reverse turn restores the base.
  - Step 1: 1 target corner on top: Hold the cube with white on the bottom and green in front. Place 1 white-red-green corner in the top layer, directly over the 1 empty slot between the white, red, and green centers on the right.
  - Step 2: 1 quarter turn up with R: Turn the right face 90 degrees clockwise with R. This lifts 1 corner slot and 1 white-red edge into the top layer, while the white center remains 100% stationary on the bottom face.
  - Step 3: 1 quarter turn with U: Turn the top face 90 degrees clockwise with U. This moves the 1 corner piece directly into the raised slot, matching its white sticker alongside the 1 white edge.
  - Step 4: 1 quarter turn down with R': Turn the right face 90 degrees counterclockwise with R'. This lowers the paired slot back into the bottom layer, leaving all 4 white cross edges intact and the corner solved.
Broadly (check): A corner piece rests on the top-left face directly above its target slot. You execute the 3-move sequence L' U' L. What happens if you stop after only the first 2 turns (L' U')?
  (1) The corner is joined with its slot in the top layer, leaving the white cross broken until the final turn. [right]
  (2) The corner piece sits solved in the bottom layer, but the remaining white corners stay untouched. [wrong idea: Stopping early still leaves the piece locked in the base]
  (3) The white center piece is turned out of place until the final turn brings it back to the bottom face. [wrong idea: The turns move center pieces out of alignment]
Learner picked: (1) The corner is joined with its slot in the top layer, leaving the white cross broken until the final turn., gut: think-so (thinking: The first turn brings the slot and white edge up, and the second turn slides the corner in. But you haven't turned it back down yet to fix the bottom, so the cross is still broken up top.)
Broadly (verdict it): L' lifted the slot and its cross edge up, and U' joined the corner to it. The cross stays disturbed until L returns the pair to the bottom layer.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The middle pieces don't move and tell you what colors go where. First you make a white cross by matching the edge side colors on top and doing F2 to flip them to the bottom. Then you put corners above their matching spots between the three centers and use moves like R U R' or L' U' L to lift the slot up, slide the corner in, and bring it back down to solve the layer.
Broadly: You've tied every piece together: how the fixed centers guide the colors, how F2 drops the matched edges into the cross, and how R U R' or L' U' L brings each corner home. You've got the full first-layer solve clearly in hand.
  [landed]

## Close
Broadly: You saw that every corner insertion temporarily brings a white cross edge into the top layer to catch its partner before returning home. Solving the middle layer begins with that exact same lift-and-pair motion to slot edges between the center pieces without disturbing your finished white face.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 13,
      "note": "The hunch asks which centers surround a corner with \"white, red, and blue stickers\" and offers \"White, red, and blue centers\" as an option, plainly giving away the answer."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 2,
      "note": "Broadly re-taught cube anatomy using contrasting cases of outer stickers traveling versus the center piece staying locked.",
      "newAngle": true
    },
    {
      "step": 4,
      "note": "Broadly re-taught opposite color pairs using a visual picture of three crossing rods running through the core.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly re-taught move notation using an analogy of a wall clock whose hands sweep clockwise.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly re-taught prime and double moves using a clock dial picture showing stepping backward versus continuing forward.",
      "newAngle": true
    },
    {
      "step": 12,
      "note": "Broadly re-taught the F2 cross move using contrasting cases where the side color was not aligned versus aligned first.",
      "newAngle": true
    },
    {
      "step": 14,
      "note": "Broadly re-taught corner placement using contrasting cases of a misplaced corner matching only one face versus matching all three centers.",
      "newAngle": true
    },
    {
      "step": 16,
      "note": "Broadly re-taught corner insertion triggers using an elevator picture showing the bottom slot and cross edge rising to meet the corner.",
      "newAngle": true
    },
    {
      "step": 17,
      "note": "Broadly re-taught corner insertion using a step-by-step worked example with numbered counts and specific moves.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively supported this beginner by offering concrete pictures, analogies, and worked examples whenever an initial check was missed. By the final explanation, the learner showed a clear understanding of the mechanics and standard notation needed to solve the first layer."
}

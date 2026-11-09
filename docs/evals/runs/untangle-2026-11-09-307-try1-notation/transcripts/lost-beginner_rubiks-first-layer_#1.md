Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the relative positions of the center pieces when you turn the faces? Options: (1) The center pieces shift along the perimeter while opposite pairs change. (2) The center pieces keep their exact spatial positions relative to each other. (3) The center pieces swap places to form new color relationships.
  Learner chose: I don't know Thinking: I'm not really sure, I haven't messed with a cube much.
- Q: What turn does a move marked with an apostrophe indicate? Options: (1) Turn that face ninety degrees counterclockwise while looking directly at it. (2) Turn that face one hundred eighty degrees in either direction. (3) Turn the opposite parallel face ninety degrees clockwise.
  Learner chose: I don't know Thinking: I really don't know notation yet, so an apostrophe could mean anything to me.
- Q: What makes an edge piece on the cross face fully solved? Options: (1) Its top color matches the top center and its side color matches the adjacent center. (2) Its side color matches the corner piece sitting directly next to it. (3) Its top color matches the primary face center, regardless of the side color.
  Learner chose: I don't know Thinking: I really don't know how the cross or edges work yet.
- Q: How do you identify the exact slot where an unplaced corner piece belongs? Options: (1) Match two of its colors to any two adjacent edges in the top layer. (2) Place it in any open corner whose top sticker matches the base color. (3) Find the slot bounded by the three centers whose colors match the piece.
  Learner chose: I don't know Thinking: I really don't know how to track where corners go yet.

## Route
1. Move Notation Basics: Each capital letter names a face, and a plain letter means a 90-degree clockwise turn of that face. [page 3, exact] | An apostrophe after a letter means a counter-clockwise turn, and a 2 means a 180-degree turn. [page 3, exact]
2. The Daisy Pattern: Holding the yellow center on top, turning layers lets you bring all four white edge pieces around it to form a daisy. [page 4, exact]
3. Building the White Cross: Turning the top layer matches an edge's side color to its center, and turning that face twice places the edge into the bottom cross. [page 4, exact] | A completed cross has all four white edges on the bottom face matching the white center and each adjacent side center. [page 5, exact]
4. Inserting First-Layer Corners: A corner belongs directly above the bottom slot whose two side centers match that corner's two non-white colors. [page 4, exact] | Executing the sequence R U R' drops a right-facing white corner into its target slot while preserving the white cross. [page 5, exact] | Executing R U R' on a corner trapped in the bottom layer lifts it up into the top layer so it can be solved. [page 4, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] worldcubeassociation.org (https://documents.worldcubeassociation.org/edudoc/competitor-tutorial/tutorial.pdf)
[3] WCA 3x3 (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[4] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[5] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[6] mit.edu (https://web.mit.edu/sp.268/www/rubik.pdf)
- [1][2] **Authority**: World Cube Association (official governing body for twisty puzzle competitions)
- [3] `F` = Front face
- [3] `B` = Back face
- [3] `R` = Right face
- [3] `L` = Left face
- [3] `U` = Upper face
- [3] `D` = Bottom (Down) face
- [3] **Clockwise 90°** (12a1): Unmodified letter (`F`, `B`, `R`, `L`, `U`, `D`)
- [3] **Counter-clockwise 90°** (12a2): Letter with prime/apostrophe (`F'`, `B'`, `R'`, `L'`, `U'`, `D'`)
- [3] **180° turns** (12a3, 12a4): Letter followed by a 2 (`F2`, `B2`, `R2`, `L2`, `U2`, `D2`, or prime variants `F2'`, etc.)
- [4] **Authority**: Official guide by Rubik’s
- [4] **Action**: With the yellow center facing the `U` (top) face, locate white edge pieces and turn layers until all four white edges surround the yellow center
- [4] **State Change**: Leaves the white edges on the top layer around the yellow center before placing them on the bottom
- [4] Keep the yellow face on top
- [4] Look at each white edge piece sitting on the top layer
- [4] Rotate the `U` layer until the adjoining (non-white) color tile on that edge matches the center piece of the adjacent side
- [4] Rotate that matching front face twice (`F2`)
- [4] **State Change**: Joins the white edge piece with the white center on the bottom layer while aligning its second tile to its adjacent side center
- [4] **Repetition**: Repeat for all four white edge pieces until the white cross is completed on the bottom (`D`) face
- [4][5] **Right Trigger**: `R U R'` (derived by Rubik's mechanics: thumb on the bottom right face, fingers turn the right side up, index finger turns `U`, right side turns back down)
- [4][5] **Left Trigger**: `L' U' L`
- [4] Position the white corner piece in the top layer directly above its matching empty corner slot on the bottom layer (between the two matching color centers)
- [4] **If white tile faces right / front**: Execute the appropriate trigger (`Right Trigger` or `Left Trigger`) to slide the corner down into the bottom layer without disrupting the solved cross
- [4] **If white tile is facing upward**: Place the corner between its target centers and perform the Right Trigger twice to reorient the white tile outwards to the side, then insert using a trigger
- [4] **If the corner piece is trapped in the bottom layer**: Perform a Right Trigger while holding that piece at the bottom-right front slot to lift it up into the top layer
- [4] **State Change**: All four white corners are placed in their proper positions between matching side centers with the white faces downward, completing the entire first layer
- [5][6] **Authority**: Educational reference materials from MIT/Stanford departmental courseware
- [5] **Goal**: Build a cross on the first layer where the non-white sticker on each edge matches the adjacent side center
- [5] **Orientation**: Once completed, maintain the white cross on the bottom (`D`) face for the remainder of the solve
- [5] Locate a corner piece containing a white sticker
- [5] If the piece is on the top layer, rotate `U` until the corner is directly above its target bottom slot
- [5] Hold the cube so the target slot is at the front-right position and the piece is at the `UFR` (Up-Front-Right) position
- [5] Execute: `R U R'`
- [5] *Result*: Moves the corner directly into the first layer slot, aligning the white sticker downward and matching the side colors
- [5] Execute: `F' U' F`
- [5] *Result*: Rotates the front slot up, inserts the corner, and restores the front edge
- [5] Execute: `R U2 R'` or `F' U2 F`
- [5] *Result*: Leaves the corner in the top layer but changes its orientation so that the white sticker now faces the side (reducing the state to Case 1 or Case 2)
- [5] Execute: Replace the bottom corner with an unsolved piece from the top layer using `R U R'`
- [5] *Result*: Ejects the target white corner into the top layer to be solved with the above cases
- [5] **Completion State**: All four first-layer corner pieces sit oriented and permuted correctly, completing the entire first layer

## Step 1: Move Notation Basics (Fact: Each capital letter names a face, and a plain letter means a 90-degree clockwise turn of that face.)
Broadly (hunch): In standard notation, what does a plain single letter like F or R tell you to do? Options: (1) Turn that face 90 degrees clockwise (2) Turn that face 90 degrees counter-clockwise (3) Turn that face a full 180 degrees
Learner guessed: I don't know
Broadly (teaching): A plain single letter tells you which face to turn and which way to twist it. Each capital letter names a face, and a plain letter means a 90-degree clockwise turn of that face. Standard notation assigns one letter to each side of the cube so anyone can follow moves without ambiguity.
  - Look at one face: Hold the cube facing you: the front side is called F, and the right side is called R.
  - Follow the turn direction: When you see just the letter F, imagine facing that front side directly like a wall clock, then turn it one quarter-turn clockwise.
  - Apply the rule: Each capital letter names a face, and a plain letter means a 90-degree clockwise turn of that face.
Broadly (check): If you look straight at the top face of your cube, what does the move U instruct you to do?
  (1) Turn the top face 180 degrees clockwise. [wrong idea: Thinking a plain letter turns the face all the way around]
  (2) Turn the top face 90 degrees clockwise. [right]
  (3) Turn the top face 90 degrees counter-clockwise. [wrong idea: Confusing standard clockwise with counter-clockwise]
Learner picked: (3) Turn the top face 90 degrees counter-clockwise., gut: guessing (thinking: I remember it's a quarter turn, but I always mix up clockwise and counter-clockwise when looking from the top.)
Broadly (verdict notquite): A plain letter always points clockwise. Counter-clockwise moves need extra notation.
  [miss read as: wrong-idea, surface]

## Step 2: Move Notation Basics (another go at the same Fact) (Fact: Each capital letter names a face, and a plain letter means a 90-degree clockwise turn of that face.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You had the quarter turn down, but pictured the hands sweeping backward instead of forward. Every plain letter follows the hands of a clock around that face. Each capital letter names a face, and a plain letter means a 90-degree clockwise turn of that face. Standard notation uses a bare face letter to mean one normal clockwise quarter turn as if looking straight at that face.
  - Picture a clock on the face: Look directly at the face named by the letter, like looking at the front of a wall clock.
  - Track the clock hand: Picture a hand pointing straight up toward twelve o'clock, then sweep it to three o'clock.
  - Make the turn: Turn the whole face a quarter turn in that same direction: that 90-degree clockwise turn is what the plain letter commands.
Broadly (check): If you look straight at the right side of the cube, how does the move R turn that face?
  (1) The top of that face turns away from you, clockwise. [right]
  (2) The top of that face turns toward you, counter-clockwise. [wrong idea: A plain letter means counter-clockwise]
Learner picked: (2) The top of that face turns toward you, counter-clockwise., gut: think-so (thinking: I think R means turning the right side towards myself.)
Broadly (verdict notquite): That turns the face backward against a clock's hands. A plain letter always turns clockwise, rolling the top edge away from you.
  [wrong idea: A plain letter means counter-clockwise]
Broadly (contrast): Look straight at the front face F of your cube. When you do the move F, which way does the top edge of that front face move?
  (1) To the left
  (2) To the right [right]
Learner picked: (2) To the right (thinking: If it goes like a clock from 12 towards 3, the top part would move over to the right.)
Broadly (fix): A plain letter always follows the hands of a clock. Moving the top edge left would be turning counter-clockwise toward nine o'clock, but the move F sweeps clockwise from twelve to three. [wrong idea broke]
  [miss read as: slip]

## Step 3: Move Notation Basics (another go at the same Fact) (Fact: Each capital letter names a face, and a plain letter means a 90-degree clockwise turn of that face.)
Broadly (re-teach, angle: picture)
Broadly (fresh check, same teaching): Imagine you look straight at the front face F like a clock face. Where does a point at twelve o'clock move during the turn F?
  (1) It moves to six o'clock. [wrong idea: A plain letter means a full half-turn rather than a quarter turn]
  (2) It moves to nine o'clock. [wrong idea: A plain letter moves counter-clockwise]
  (3) It moves to three o'clock. [right]
Learner picked: (3) It moves to three o'clock., gut: sure (thinking: Going clockwise like a clock, 12 goes over to 3.)
Broadly (verdict it): That is it. A plain letter means a 90-degree clockwise turn, sweeping from twelve to three.

## Step 4: Move Notation Basics (Fact: An apostrophe after a letter means a counter-clockwise turn, and a 2 means a 180-degree turn.)
Broadly (hunch): What direction does an apostrophe mark, such as R' or U', mean to turn? Options: (1) Counter-clockwise (2) Clockwise twice as fast (3) A half turn around
Learner guessed: (1) Counter-clockwise
Broadly (teaching): Counter-clockwise is spot on. An apostrophe after a letter means a counter-clockwise turn, and a 2 means a 180-degree turn. The apostrophe indicates the reverse of the plain clockwise move, while a 2 indicates two quarter-turns.
  - Looking straight at the front face: A plain F turns the face clockwise from 12 toward 3, so F' turns it counter-clockwise from 12 toward 9.
  - Doubling the turn: Turning that same face twice in a row, like F2, carries 12 all the way around to 6.
  - The general rule: An apostrophe after any face letter specifies a counter-clockwise turn, and a 2 specifies a 180-degree turn.
Broadly (check): Looking straight at the top face U like a clock, where does a sticker at twelve o'clock end up after the move U2?
  (1) It ends up at nine o'clock. [wrong idea: Confusing a 2 move with a counter-clockwise quarter-turn]
  (2) It ends up at six o'clock. [right]
  (3) It ends up at three o'clock. [wrong idea: Confusing a 2 move with a single quarter-turn]
Learner picked: (1) It ends up at nine o'clock., gut: guessing (thinking: Wait, if U goes clockwise to 3, does U2 go the other way around to 9? Or is 2 counter-clockwise? I'm getting mixed up.)
Broadly (verdict notquite): That is a 90-degree counter-clockwise turn, written with an apostrophe. A 2 means a 180-degree turn.
  [miss read as: wrong-idea, surface]

## Step 5: Move Notation Basics (another go at the same Fact) (Fact: An apostrophe after a letter means a counter-clockwise turn, and a 2 means a 180-degree turn.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You wondered if a 2 after a letter means turning counter-clockwise, or if it goes the other way around. An apostrophe after a letter means a counter-clockwise turn, and a 2 means a 180-degree turn. A plain move turns 90 degrees clockwise, an apostrophe reverses the direction to counter-clockwise, and a 2 doubles the amount of turn to 180 degrees.
  - Count degrees for a single turn: A plain move like F turns 90 degrees clockwise, while an apostrophe like F' reverses that direction to 90 degrees counter-clockwise.
  - Double the turn for 2: The number 2 indicates two turns in a row: 90 degrees plus 90 degrees equals a 180-degree turn.
  - Track the clock positions: Starting at 12 o'clock, a 90-degree turn reaches 3 o'clock, and adding another 90 degrees brings it directly across to 6 o'clock.
Broadly (check): Looking straight at the front face F like a clock face, where does a sticker at twelve o'clock end up after the move F'?
  (1) It ends up at nine o'clock. [right]
  (2) It ends up at three o'clock. [wrong idea: Treating an apostrophe move as standard clockwise rotation]
  (3) It ends up directly opposite at six o'clock. [wrong idea: Treating an apostrophe as a 180-degree half turn instead of counter-clockwise]
Learner picked: (1) It ends up at nine o'clock., gut: sure (thinking: The apostrophe means counter-clockwise, so going backward from 12 o'clock points it at 9.)
Broadly (verdict it): That's it. Turning 90 degrees counter-clockwise moves the sticker back from 12 o'clock to 9 o'clock.

## Step 6: The Daisy Pattern (Fact: Holding the yellow center on top, turning layers lets you bring all four white edge pieces around it to form a daisy.)
Broadly (hunch): Where do beginner methods gather all four white edge pieces before making the final white cross? Options: (1) Around the yellow center on the top layer (2) Directly into the bottom layer with no setup (3) Along one single side layer
Learner guessed: I don't know
Broadly (teaching): Beginner methods gather all four white edge pieces around the yellow center first to form a pattern called a daisy. Holding the yellow center on top, turning layers lets you bring all four white edge pieces around it to form a daisy. Gathering white edges around the yellow center lets you position them freely without disturbing an already completed white face.
  - Orient the cube: Hold the cube so the yellow center stays on the top face.
  - Locate edge pieces: Find the four edge pieces that each carry a white sticker somewhere on the cube.
  - Rotate into the top layer: Turn the side and front layers to guide each white edge onto the top face surrounding the yellow center.
Broadly (check): A learner holds a cube with the yellow center on top and spots three white edges around it, plus one white edge sitting in the bottom layer. What should they do next to finish the daisy?
  (1) Flip the cube over so the white center is on top and move the piece there. [wrong idea: White edges must surround the white center immediately]
  (2) Turn layers to lift that fourth white edge into the top layer around the yellow center. [right]
  (3) Move the four white corner pieces into the top layer before touching the last edge. [wrong idea: The daisy must also place corner pieces]
Learner picked: (1) Flip the cube over so the white center is on top and move the piece there., gut: guessing (thinking: Since white pieces are supposed to go with the white center eventually, maybe you flip it to put it where it actually belongs?)
Broadly (verdict notquite): The daisy gathers all four white edges around the yellow center on top, not the white center. Keep yellow on top until all four white edges arrive.
  [wrong idea: White edges must surround the white center immediately]
Broadly (contrast): You want to form the daisy pattern. Which center piece should all four white edge pieces surround first?
  (1) The yellow center [right]
  (2) The white center
  (3) The green center
Learner picked: (1) The yellow center (thinking: The teacher just said the daisy gathers the white edges around the yellow center first.)
Broadly (fix): The daisy gathers all four white edges around the yellow center first. That staging area lets you arrange the edges before sending them down to the white center. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 7: The Daisy Pattern (another go at the same Fact) (Fact: Holding the yellow center on top, turning layers lets you bring all four white edge pieces around it to form a daisy.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You are holding the cube with the yellow center on top, and one white edge is still on the front layer. How do you move that white edge into the daisy?
  (1) Bring white corner pieces up next to the yellow center along with it. [wrong idea: White corner pieces must also go around the yellow center to form the daisy]
  (2) Turn the front layer until the white edge piece reaches the top face. [right]
  (3) Turn the whole cube over so the white center faces up first. [wrong idea: The cube must be rotated so the white center faces up before moving any white edge]
Learner picked: (2) Turn the front layer until the white edge piece reaches the top face., gut: think-so (thinking: We keep yellow on top, so I just turn the front layer to bring that white edge up there.)
Broadly (verdict it): That's it. Turning that layer lifts the white edge straight up around the yellow center.

## Step 8: Building the White Cross (Fact: Turning the top layer matches an edge's side color to its center, and turning that face twice places the edge into the bottom cross.)
Broadly (hunch): Once a white edge's side color matches its side center, how many turns of that side face drop it into the white cross? Options: (1) A double turn (180 degrees) (2) A single quarter turn (90 degrees) (3) Three quarter turns
Learner guessed: I don't know
Broadly (teaching): Once the side color of a white edge matches its center, turning that side face twice drops it directly into place on the bottom. Turning the top layer matches an edge's side color to its center, and turning that face twice places the edge into the bottom cross. A 180-degree turn of the side face swings the edge from the top yellow layer to the bottom white layer while keeping its matched colors lined up.
  - Match the side sticker: Look at a white-and-red edge in the top daisy layer: turn the top layer until that red sticker sits right above the red center.
  - Turn that face twice: Turn the red face two times (an F2, R2, L2, or B2 move) so the edge travels down to the white center on the bottom.
  - The general move: Turning the top layer matches an edge's side color to its center, and turning that face twice places the edge into the bottom cross.
Broadly (check): A white-and-blue edge sits in the top daisy layer with its blue sticker aligned over the blue center. What happens if you turn that blue face only once instead of twice?
  (1) The edge stops halfway down in the middle layer instead of reaching the bottom. [right]
  (2) The edge lands on the bottom face next to the white center. [wrong idea: Turning once solves the edge into the bottom layer]
  (3) The edge reaches the bottom face, but its white sticker faces the side. [wrong idea: Turning once swaps the edge's two colors]
Learner picked: (3) The edge reaches the bottom face, but its white sticker faces the side., gut: guessing (thinking: If you only turn it once, maybe it gets down to the bottom anyway but it's twisted sideways?)
Broadly (verdict notquite): One turn does not reach the bottom at all. It moves the edge only 90 degrees into the middle layer.
  [miss read as: wrong-idea, surface]

## Step 9: Building the White Cross (another go at the same Fact) (Fact: Turning the top layer matches an edge's side color to its center, and turning that face twice places the edge into the bottom cross.)
Broadly (re-teach, angle: picture)
Broadly (teaching): A single face turn only moves a piece a quarter turn around the face, stopping halfway between top and bottom. It takes a full half turn—turning that face twice—to carry an edge all the way from top to bottom. Turning the top layer matches an edge's side color to its center, and turning that face twice places the edge into the bottom cross. A 180-degree turn of the matching face brings the white edge straight from the top face down to the bottom face opposite it.
  - Line up the colors: Picture the cube with yellow on top and white on the bottom. Turn the top layer until the side color of your white edge sits directly over its matching side center.
  - Turn once to go halfway: Turn that matching side face one quarter turn: the edge swings off the top face and stops right at the side, halfway down.
  - Turn twice to reach bottom: Turn that same side face a second time: the edge swings the rest of the way down to sit alongside the white center, locking into the bottom cross.
Broadly (check): A white-and-green edge sits in the top layer with green matched to the green center. What happens if you turn that green face twice?
  (1) The edge moves over to the neighboring side center and stays in the top layer. [wrong idea: Turning twice moves the piece sideways to an adjacent face rather than down to the bottom.]
  (2) The edge moves down to the bottom face, joining the white center with its green side still matched. [right]
  (3) The edge travels in a full circle and ends up back in the top layer. [wrong idea: Turning twice sends the piece back to where it started on top.]
Learner picked: (2) The edge moves down to the bottom face, joining the white center with its green side still matched., gut: think-so (thinking: Turning it once went halfway, so turning it twice should bring it all the way down to the bottom white center.)
Broadly (verdict it): Two turns swing the piece a half circle from the top layer directly into the bottom cross.

## Step 10: Building the White Cross (Fact: A completed cross has all four white edges on the bottom face matching the white center and each adjacent side center.)
Broadly (hunch): Besides touching the white center, what else must every white edge piece match to be correct? Options: (1) The center piece of its adjacent side face (2) The corner pieces right next to it (3) The yellow center directly opposite it
Learner guessed: (1) The center piece of its adjacent side face
Broadly (teaching): You thought every white edge piece must match the center piece of its adjacent side face, and that is spot on. A completed cross has all four white edges on the bottom face matching the white center and each adjacent side center. Each edge piece holds two stickers that lock into place only when both colors line up with their matching centers.
  - Look at one edge: Look at the white-and-red edge on the bottom: its white sticker sits beside the white center, while its red sticker touches the red side center.
  - Check the other three: The white-and-blue, white-and-orange, and white-and-green edges sit on the bottom the exact same way beside their own side centers.
  - The completed cross rule: A completed cross has all four white edges on the bottom face matching the white center and each adjacent side center.
Broadly (check): All four white edges sit on the bottom face around the white center, but the blue edge touches the red center and the red edge touches the blue center. What does this mean for the cross?
  (1) The cross is already completed because all four white stickers sit on the bottom face. [wrong idea: Touching the white center alone is enough to count as completed]
  (2) The cross is not completed because those two edges do not match their adjacent side centers. [right]
  (3) The cross is completed because opposite side centers can swap roles freely. [wrong idea: Opposite centers can swap roles freely during cross completion]
Learner picked: (1) The cross is already completed because all four white stickers sit on the bottom face., gut: guessing (thinking: Well, if all the white parts are down there on the white side, doesn't that mean the white cross is made?)
Broadly (verdict notquite): It takes two matched colors to place an edge correctly. A cross is completed only when each edge also matches its adjacent side center.
  [wrong idea: Touching the white center alone is enough to count as completed]
Broadly (contrast): A white-and-orange edge sits on the bottom face beside the white center, but its orange side touches the green center. What happens if you leave it there and try to solve the orange face?
  (1) The edge is already solved because its white side rests on the bottom face.
  (2) The edge will not match the orange center, so the layer will not solve. [right]
  (3) The edge will match if you rotate the entire cube upside down.
Learner picked: (2) The edge will not match the orange center, so the layer will not solve. (thinking: Since the orange side is touching the wrong center (green), both colors need to match their centers or it won't work.)
Broadly (fix): Every edge piece has two colors that must both line up with matching centers. If an edge touches the white center but misses its side center, the cross is not solved. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 11: Building the White Cross (another go at the same Fact) (Fact: A completed cross has all four white edges on the bottom face matching the white center and each adjacent side center.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You look at the bottom face and see all four white edges forming a cross with the white center. What must you check next to know the cross is truly completed?
  (1) Whether the white corner pieces match the side centers as well. [wrong idea: Corners need to be checked before the cross can be considered completed]
  (2) Whether the second color on each white edge matches its adjacent side center. [right]
  (3) Nothing, because four white edges around the white center already complete the cross. [wrong idea: Touching the white center alone is enough to count as completed]
Learner picked: (2) Whether the second color on each white edge matches its adjacent side center., gut: think-so (thinking: The edges have two colors, so both the white part and the other side color have to match their centers.)
Broadly (verdict it): That's it. A completed cross requires each white edge to line up with both the white center and its adjacent side center.

## Step 12: Inserting First-Layer Corners (Fact: A corner belongs directly above the bottom slot whose two side centers match that corner's two non-white colors.)
Broadly (hunch): How do you know which bottom corner slot a white corner piece belongs in? Options: (1) By matching its other two colors to the two side centers (2) By picking any slot that currently has an unsolved corner (3) By checking which side has the most white stickers
Learner guessed: I don't know
Broadly (teaching): Finding where a white corner piece goes comes down to looking at its other two stickers. A corner belongs directly above the bottom slot whose two side centers match that corner's two non-white colors. Every corner piece shares three faces, so its colors must align with the three centers that meet at that corner.
  - Look at one piece: Take a corner piece that has white, red, and blue stickers.
  - Find the matching sides: Look at the cube's side faces until you locate the red center and the blue center.
  - Line it up above its home: Turn the top layer until that white-red-blue corner sits right above the bottom corner between the red center and the blue center.
  - Follow the general rule: A corner belongs directly above the bottom slot whose two side centers match that corner's two non-white colors.
Broadly (check): A corner piece in the top layer has white, green, and orange stickers. Above which bottom slot should you position it before dropping it in?
  (1) Above the slot between the green center and the red center, matching the green sticker. [wrong idea: Matching only one side color instead of both non-white colors]
  (2) Above any bottom slot, because any white corner will complete the white face. [wrong idea: Thinking any corner slot works as long as the white sticker points down]
  (3) Above the slot between the green center and the orange center. [right]
Learner picked: (2) Above any bottom slot, because any white corner will complete the white face., gut: guessing (thinking: Since we're just trying to solve the white layer on the bottom, wouldn't any open corner on the bottom work as long as it has white on it?)
Broadly (verdict notquite): Each corner piece has unique side colors that must match the cube's centers. Dropping it into any random slot scrambles the side layers.
  [wrong idea: Thinking any corner slot works as long as the white sticker points down]
Broadly (contrast): A corner piece with white, red, and blue stickers sits in the bottom layer with its white sticker facing down. It sits between the green center and orange center. What happens to the side faces?
  (1) The side faces will match their centers automatically.
  (2) The side faces will not match their centers. [right]
  (3) The side faces will turn entirely white.
Learner picked: (2) The side faces will not match their centers. (thinking: The teacher just said red and blue would clash with the green and orange centers, so the sides wouldn't match.)
Broadly (fix): Putting white on the bottom makes that face look complete, but the red and blue stickers clash with the green and orange centers. A corner only solves the layer when both of its side colors match the side centers framing that slot. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 13: Inserting First-Layer Corners (another go at the same Fact) (Fact: A corner belongs directly above the bottom slot whose two side centers match that corner's two non-white colors.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A corner piece in the top layer has white, red, and green stickers. Which two side centers must border the bottom slot directly beneath it?
  (1) The red center and the green center. [right]
  (2) The blue center and the orange center. [wrong idea: Thinking the corner should match centers that are opposite to its colors]
  (3) Any two side centers, as long as the white face is on the bottom. [wrong idea: Thinking any corner slot works as long as the white sticker points down]
Learner picked: (1) The red center and the green center., gut: think-so (thinking: The other two colors on the corner besides white are red and green, so it needs to go between the red and green centers.)
Broadly (verdict it): That's it. The corner piece must line up directly above the slot bordered by the centers matching its two non-white colors.

## Step 14: Inserting First-Layer Corners (Fact: Executing the sequence R U R' drops a right-facing white corner into its target slot while preserving the white cross.)
Broadly (hunch): What move sequence drops a corner from the top-right position into the bottom layer slot?
Learner: I really don't know the moves for that.
Broadly (teaching): You don't need to guess the exact moves yet. A three-move trigger is all it takes. Executing the sequence R U R' drops a right-facing white corner into its target slot while preserving the white cross. R lifts the target slot up to meet the corner, U connects the corner into the slot, and R' brings both safely down without breaking the white cross.
  - Open the slot: Hold the cube so the corner piece sits in the top-right position with its white sticker facing right, directly above its target slot. Turning R lifts that bottom-right slot up into the top layer.
  - Join the pair: Turn U clockwise to slide the top layer, pairing the right-facing white corner cleanly with the slot.
  - Restore the bottom: Turn R' counter-clockwise to pull the slot and its new corner back down into the bottom layer, leaving the white cross intact.
Broadly (check): Suppose you position a corner piece directly above its target slot, but you turn only R and U without doing R'. What happens to the white cross on the bottom?
  (1) One edge of the white cross stays pulled up into the top layer instead of back on the bottom. [right]
  (2) All four edges of the white cross get scrambled completely across the entire cube. [wrong idea: Believing all four cross edges get scrambled at once]
  (3) The corner settles into place, and the white cross stays fully solved on the bottom. [wrong idea: Thinking R and U are sufficient to solve the corner and don't affect the bottom]
Learner picked: (2) All four edges of the white cross get scrambled completely across the entire cube., gut: guessing (thinking: If you don't finish the sequence to put things back, turning the cube probably just messes up the whole cross across all the sides.)
Broadly (verdict notquite): Turning only R affects just one edge of the cross, not all four. The final R' simply restores that one lifted piece.
  [miss read as: wrong-idea, surface]

## Step 15: Inserting First-Layer Corners (another go at the same Fact) (Fact: Executing the sequence R U R' drops a right-facing white corner into its target slot while preserving the white cross.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Turning pieces might feel like it scatters the whole cube, but turning a single face only touches the pieces on that one slice. Executing the sequence R U R' drops a right-facing white corner into its target slot while preserving the white cross. Lifting the right slot up with R, turning U to lock the corner into it, and pulling R' back down restores the lifted cross edge to its place on the bottom.
  - Watch the right slice lift: Picture the solved white cross resting flat on the bottom. When you turn R clockwise, only the right vertical slice swings up, bringing one white cross edge along with it while the other three edges stay completely still.
  - Snap the corner into the lifted slice: Turning U swings the top layer horizontally, sliding your right-facing white corner straight into position next to that lifted edge piece.
  - Send the slice back home: Turning R' swings that same right slice right back down to the bottom, bringing both the original white edge and the new corner into place while leaving the rest of the cross untouched.
Broadly (check): Suppose your cube has the white cross solved on the bottom, and you perform R to lift the right slice. Which parts of the white cross actually leave the bottom layer during that move?
  (1) None of the white edges leave the bottom layer. [wrong idea: Turning an outer face leaves all edge pieces stationary and only affects corners.]
  (2) All four white edges leave the bottom layer. [wrong idea: Turning a single outer face moves or scrambles every piece across the entire bottom cross.]
  (3) Only one white edge leaves the bottom layer. [right]
Learner picked: (3) Only one white edge leaves the bottom layer., gut: think-so (thinking: The teacher just said turning R only lifts that one right vertical slice, so only that one edge moves up while the other three stay still.)
Broadly (verdict it): That's it. Only the single white edge sitting on the right slice swings upward, which is why R' can bring it right back down without harming the rest of the cross.

## Step 16: Inserting First-Layer Corners (Fact: Executing R U R' on a corner trapped in the bottom layer lifts it up into the top layer so it can be solved.)
Broadly (hunch): If a white corner piece is stuck in the bottom layer facing the wrong way, what can you do? Options: (1) Use R U R' to lift it out into the top layer (2) Turn the bottom layer until it flips over (3) Disassemble the corner piece by hand
Learner guessed: (1) Use R U R' to lift it out into the top layer
Broadly (teaching): Using R U R' lifts it right out into the top layer. Executing R U R' on a corner trapped in the bottom layer lifts it up into the top layer so it can be solved. R brings the trapped piece up into the top layer, U pushes it away from the right slice, and R' restores the cross edge beneath it.
  - Lift the piece up: Hold the cube so the misoriented corner sits in the bottom-right slot, and turn R to bring that corner into the top layer.
  - Push it clear: Turn U to spin the top layer clockwise, moving the corner off the right face so it won't be dragged back down.
  - Restore the bottom cross: Turn R' counter-clockwise to put the white cross edge back on the bottom. Executing R U R' on a corner trapped in the bottom layer lifts it up into the top layer so it can be solved.
Broadly (check): A corner piece is in the bottom-right slot with its white sticker facing the right side. You turn R, then turn R' immediately without turning U. Where is that corner piece now?
  (1) It rests in the top layer. [wrong idea: Turning the right face back and forth leaves the trapped piece in the top layer.]
  (2) It rests in the bottom layer. [right]
Learner picked: (1) It rests in the top layer., gut: guessing (thinking: If R lifted it up to the top layer, doesn't it stay in the top layer?)
Broadly (verdict notquite): R lifted the corner up, but R' pulled that same slice right back down. Without U to shift it aside, it returns straight to the bottom.
  [miss read as: missing-piece]

## Step 17: Inserting First-Layer Corners (another go at the same Fact) (Fact: Executing R U R' on a corner trapped in the bottom layer lifts it up into the top layer so it can be solved.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You thought turning R' might leave the lifted piece upstairs on its own, but R' turns that same right slice right back down where it started. Executing R U R' on a corner trapped in the bottom layer lifts it up into the top layer so it can be solved. Turning U shoves the lifted corner off the right slice before R' brings that slice back down to protect the cross.
  - The elevator ride up: Picture the right vertical slice as an elevator. When you turn R, that entire slice rides up, carrying the trapped bottom corner along with it to the top floor.
  - Stepping out onto the floor: If the piece stays inside the elevator, sending it back down brings the corner right back to the bottom. Turning U makes the piece step off the elevator onto the safe top layer.
  - Sending the elevator home: Once the corner has stepped off into the top layer, turning R' sends the empty elevator back down, which safely restores your white cross on the bottom.
Broadly (check): Why is the top turn U required before you turn R' to lift out a trapped corner?
  (1) It slides a white cross edge into the bottom layer before the right slice moves. [wrong idea: U is needed to solve the white cross piece rather than rescue the corner piece.]
  (2) It keeps the corner from riding back down to the bottom when the right face turns back down. [right]
Learner picked: (2) It keeps the corner from riding back down to the bottom when the right face turns back down., gut: sure (thinking: The elevator comparison makes sense: turning U pushes the piece off the elevator so turning R' doesn't just pull it back down to the bottom.)
Broadly (verdict it): That's it. Turning U shoves the corner off the right face so R' doesn't drag it right back down.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: First, you put the white edge pieces around the yellow center on top to make a daisy. Then you line up the side color of an edge with its matching center and turn that face twice to send it down to make the white cross on the bottom. After that, you find a white corner and match its other two colors between the right side centers above its slot. Finally, you use R U R' to pull the slot up, slide the corner in, and bring it back down to finish the layer, or use the same moves to kick out a trapped corner.
Broadly: You tied every step together cleanly, from making the daisy down to slotting corners with R U R'. That complete chain shows you have the full first layer in hand.
  [landed]

## Close
Broadly: You saw that every sequence works by lifting a piece up, shoving it safely out of the turning lane, and restoring what was underneath. With your entire white layer locked in place, solving the middle layer uses that very same trick of ducking pieces out of the way before turning a side back down.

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
      "note": "Broadly re-taught move notation by introducing a clock-face visualization to clarify clockwise movement.",
      "newAngle": true
    },
    {
      "step": 5,
      "note": "Broadly re-taught move notation for prime and double turns by breaking down the degree arithmetic (90° + 90° = 180°).",
      "newAngle": true
    },
    {
      "step": 9,
      "note": "Broadly re-taught cross insertion by visualizing a single face turn as moving only halfway down and two turns as reaching the bottom.",
      "newAngle": true
    },
    {
      "step": 15,
      "note": "Broadly re-taught the R U R' sequence by visually tracking how turning R affects only one vertical slice and one cross edge.",
      "newAngle": true
    },
    {
      "step": 17,
      "note": "Broadly re-taught extracting a trapped corner using the analogy of an elevator and stepping off onto the top floor.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly supported the beginner well by responding to incorrect checks with concrete visual metaphors like clock faces, single-slice movements, and elevators. These intuitive models resolved the learner's initial confusion and enabled them to clearly synthesize the entire first-layer process in the final explanation."
}

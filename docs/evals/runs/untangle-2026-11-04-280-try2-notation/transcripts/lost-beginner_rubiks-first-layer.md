Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the center pieces when you turn the outer faces? Options: (1) They travel around the outside corners of the cube. (2) They swap places with edge pieces across the cube. (3) They stay in the exact same spot relative to each other.
  Learner chose: I don't know Thinking: I really don't know much about how Rubik's cubes work inside.
- Q: What does an apostrophe next to a face letter mean to do? Options: (1) Turn that face a quarter turn counterclockwise. (2) Turn that face a quarter turn clockwise. (3) Turn that face a half turn upside down.
  Learner chose: I don't know Thinking: I have no idea what the apostrophe means in these notations.
- Q: What makes a white cross edge fully solved on the white face? Options: (1) Its white sticker touches the white center, regardless of its second color. (2) Its white sticker touches white, and its second color matches the side center. (3) Its white sticker matches the colors of the two nearest corner pieces.
  Learner chose: I don't know Thinking: I really don't know what counts as fully solved here.
- Q: Where does a corner piece with white, red, and blue stickers belong? Options: (1) In any corner slot that borders the white center. (2) Directly opposite from the red and blue centers on the white face. (3) Directly between the white, red, and blue centers.
  Learner chose: Directly between the white, red, and blue centers. (right) Thinking: I guess it needs to be between all three of the colors it actually has on it?
- Q: How do you insert a corner into the bottom layer without breaking your cross? Options: (1) Twist the bottom face repeatedly until the corner piece flips into place. (2) Turn the front face halfway around and leave the displaced cross edge on top. (3) Move the target column out of the way, slide the corner in, and return the column.
  Learner chose: I don't know Thinking: I really don't know how to move pieces around without messing up the rest.

## Route
1. Cube Anatomy and Centers: The center piece of each face never changes position relative to the other centers, setting the final color for that whole side. [ungrounded]
2. Face Turning Notation: A single capital letter represents turning that face ninety degrees clockwise looking directly at it, while an apostrophe marks a ninety-degree counter-clockwise turn. [page 3, exact] | A face letter followed by the number 2 denotes a half turn of one hundred eighty degrees. [page 3, exact]
3. The First Layer Cross: A white cross edge is only solved when its white sticker sits on the white face and its side sticker matches the neighboring center. [page 3] | Matching a white edge piece to its side center on the top layer lets an F2 turn bring it directly into position on the bottom cross. [page 4, exact]
4. First Layer Corners: A corner piece positioned directly above its target slot can be inserted without disturbing the cross by using the move sequence R U R'. [page 2, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/history/official/2019-05-01/)
[3] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[4] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
- [1][2] The gathered notes draw directly from high-trust sources: the official standard definitions from the World Cube Association (WCA)
- [3] The gathered notes draw directly from high-trust sources: the official standard definitions from the World Cube Association (WCA), the Stanford University solving guide
- [4] The gathered notes draw directly from high-trust sources: the official standard definitions from the World Cube Association (WCA), the Stanford University solving guide, and the official Rubik's solve guide
- [2] **Source:** *World Cube Association – WCA Regulations, Article 12: Notation*
- [2] `F` (front face)
- [2] `B` (back face)
- [2] `R` (right face)
- [2] `L` (left face)
- [2] `U` (upper face)
- [2] `D` (bottom face)
- [2] `F'`, `B'`, `R'`, `L'`, `U'`, `D'`
- [2] `F2`, `B2`, `R2`, `L2`, `U2`, `D2`
- [3] **Source:** *How to Solve the Rubik's Cube by Shelley Chang (appropriated by Lucas Garron) – Stanford University*
- [3] *"A letter by itself (e.g. F) means turn that face 90 degrees clockwise with respect to the center of the cube."*
- [3] *"A letter with an apostrophe (F') denotes a 90 degree counter-clockwise turn."*
- [3] *"A letter followed by the number 2 (F2) denotes 2 turns, i.e. a 180 degree turn."*
- [3] Objective: *"solve the four white edges, building a cross on your first layer"*
- [3] When the white cross is completed, this other color has to match the center piece it's adjacent to."*
- [3] Orientation: *"Once you have finished the cross, keep the white cross on the bottom face for the rest of your solve."*
- [3] Objective: *"complete the first layer by filling in the corners."*
- [4] **Source:** *Rubik's® | 3×3 Solve Guide*
- [4] Start: Form white edges surrounding the yellow center (Step 1)
- [4] To do so, match the white EDGE piece's adjoining tile to its CENTER piece, then rotate it to the bottom."*
- [4] *"Match one of the EDGEs to its CENTER by rotating the UP face."*
- [2][4] *"Then rotate the front face twice to join the white EDGE with the white CENTER."* (corresponding to `F2` in standard notation)
- [4] *"Repeat this with all four white EDGE pieces until you've formed the white cross on the bottom layer."*
- [4] Goal: *"Locate the white CORNER pieces, then move them to the white face on the bottom, so that the two other adjoining tiles on each CORNER piece are correctly placed with their matching face."*
- [4] This avoids disrupting the CORNERs you've already placed."*
- [4] *"Using Trigger moves, you'll orient the white CORNERs and move them to the bottom face."*
- [2] Hand movement sequence (Right Trigger): Face outer slice turn upwards, turn top layer with index finger, rotate original hand back (the physical execution of `R U R'`)

## Step 1: Cube Anatomy and Centers (Fact: The center piece of each face never changes position relative to the other centers, setting the final color for that whole side.)
Broadly (hunch): When you turn the outer layers of a Rubik's cube, what happens to the positions of the six center stickers relative to each other? Options: (1) They stay fixed in place relative to each other (2) They swap places with corner pieces (3) They drift around the cube randomly
Learner guessed: (1) They stay fixed in place relative to each other
Broadly (teaching): You thought the centers stay fixed in place relative to each other, and that picture gets right to how the puzzle is built. The center piece of each face never changes position relative to the other centers, setting the final color for that whole side. Each center piece is physically bolted to a shared six-armed core inside the puzzle.
  - Look at the core: Inside a standard cube sits a rigid, six-armed cross with one center cap attached to each arm.
  - Turn an outer face: Twisting an outer layer spins those edge and corner pieces around, but each center piece only rotates in place on its own arm.
  - See what sets the face: Because the centers cannot move around one another, a white center always stays opposite yellow, and its color tells you where all eight other pieces of that face must end up.
Broadly (check): A scrambled cube shows a red sticker in the middle of a face. Which color will cover that entire face when the cube is solved?
  (1) Red, because that middle sticker cannot leave its position relative to the other centers. [right]
  (2) The color that matches whichever corner piece has the most stickers on that face. [wrong idea: edges or corners dictate the face color]
  (3) The color that has the highest count of visible stickers on that side right now. [wrong idea: most common current sticker dictates the face color]
Learner picked: (3) The color that has the highest count of visible stickers on that side right now., gut: guessing (thinking: I feel like whatever color has the most squares on that side right now is probably what it ends up being.)
Broadly (verdict notquite): The stickers currently scattered on a face will change as outer layers turn. The single middle piece defines the side.
  [wrong idea: most common current sticker dictates the face color]
Broadly (contrast): A side of the cube has eight blue stickers around the outside, but the center piece is yellow. Which color will cover that entire side when the cube is solved?
  (1) Blue
  (2) Yellow [right]
  (3) White
Learner picked: (2) Yellow (thinking: Oh, so even if there are eight blue ones, the center is yellow and the center never moves, so it has to be yellow.)
Broadly (fix): Center pieces never change spots, so the middle sticker always decides the solved color for that side. Those eight blue outer pieces will move away as you turn the cube. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy and Centers (another go at the same Fact) (Fact: The center piece of each face never changes position relative to the other centers, setting the final color for that whole side.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You want to find which side of a scrambled cube must become the green side. What should you look for?
  (1) Find whichever face is currently pointed toward you. [wrong idea: a chosen starting orientation dictates face color]
  (2) Find the face that has four green corner pieces. [wrong idea: corners dictate face color]
  (3) Find the face that has a green center piece. [right]
Learner picked: (3) Find the face that has a green center piece., gut: sure (thinking: Since the center never moves and decides the color for that whole side, I need to look for the green center.)
Broadly (verdict it): That's it. The center piece never leaves its place, so the green center tells you where every other green piece belongs.

## Step 3: Face Turning Notation (Fact: A single capital letter represents turning that face ninety degrees clockwise looking directly at it, while an apostrophe marks a ninety-degree counter-clockwise turn.)
Broadly (hunch): In cube notation, what does adding an apostrophe after a face letter tell you to do? Options: (1) Turn that face counter-clockwise (2) Turn that face twice as far (3) Turn the opposite face instead
Learner guessed: I don't know
Broadly (teaching): An apostrophe after a face letter tells you to reverse the turn's direction. A single capital letter represents turning that face ninety degrees clockwise looking directly at it, while an apostrophe marks a ninety-degree counter-clockwise turn. Looking straight at any face establishes a clock face where plain letters follow the hands and apostrophes go against them.
  - Look straight at the front face: Hold the cube so the front face points right at your eyes, imagining a wall clock resting on that side.
  - Turn with the clock for a plain letter: The letter F means turning that front face ninety degrees clockwise, following the path of clock hands.
  - Turn against the clock for an apostrophe: The symbol F' means turning that same front face ninety degrees counter-clockwise.
  - Apply the rule to every face: A plain letter always means ninety degrees clockwise looking directly at that face, while an apostrophe always means ninety degrees counter-clockwise.
Broadly (check): You look directly at the right face of the cube. What motion should you make for the move R'?
  (1) Turn the right face ninety degrees clockwise. [wrong idea: forgetting that the apostrophe reverses direction from clockwise to counter-clockwise]
  (2) Turn the right face ninety degrees counter-clockwise. [right]
  (3) Turn the right face three hundred sixty degrees clockwise. [wrong idea: an apostrophe means a full turn rather than a reverse turn]
Learner picked: (1) Turn the right face ninety degrees clockwise., gut: guessing (thinking: Wait, R means turn the right side toward me, like going clockwise down, but with the apostrophe maybe it's just regular clockwise? I'm getting mixed up with clockwise and counter-clockwise.)
Broadly (verdict notquite): A plain R is a clockwise turn. The apostrophe tells you to turn counter-clockwise instead.
  [miss read as: wrong-idea, surface]

## Step 4: Face Turning Notation (another go at the same Fact) (Fact: A single capital letter represents turning that face ninety degrees clockwise looking directly at it, while an apostrophe marks a ninety-degree counter-clockwise turn.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): You wondered if the apostrophe means regular clockwise turning. It actually does the opposite: the plain letter is clockwise, and the apostrophe reverses that to counter-clockwise. A single capital letter represents turning that face ninety degrees clockwise looking directly at it, while an apostrophe marks a ninety-degree counter-clockwise turn. The plain letter represents the standard forward motion of clock hands, while the apostrophe signals an inverted turn against the clock.
  - Case one: the plain letter U: Look directly down at the top face. Turning U moves the top ninety degrees clockwise, following clock hands from 12 to 3.
  - Case two: the letter with an apostrophe, U': Look directly down at that same top face. Turning U' moves it ninety degrees counter-clockwise, running backward from 12 to 9.
  - The single difference: Both moves turn ninety degrees looking right at the face, but the apostrophe flips the direction from clockwise to counter-clockwise.
Broadly (check): You look directly at the left face of the cube. What does the move L ask you to do?
  (1) Turn the left face ninety degrees counter-clockwise. [wrong idea: Thinking plain letters mean counter-clockwise turning]
  (2) Turn the left face ninety degrees clockwise. [right]
Learner picked: (2) Turn the left face ninety degrees clockwise., gut: think-so (thinking: Since there is no apostrophe after L, it should just be regular clockwise like a clock.)
Broadly (verdict it): A plain capital letter always represents a ninety-degree clockwise turn when looking directly at that face.

## Step 5: Face Turning Notation (Fact: A face letter followed by the number 2 denotes a half turn of one hundred eighty degrees.)
Broadly (hunch): What does a number 2 after a letter like F2 mean? Options: (1) Turn the face two full rotations (2) Turn the face 180 degrees (3) Turn two faces at the same time
Learner guessed: I don't know
Broadly (teaching): A number 2 after a letter means you make a double turn of that side. A face letter followed by the number 2 denotes a half turn of one hundred eighty degrees. Turning a face ninety degrees twice in a row amounts to a single one hundred eighty degree turn.
  - Look at an F turn: Turning the front face once, written as F, rotates it ninety degrees clockwise.
  - Make the turn twice: Doing that front turn twice in a row swings the top stickers directly down to the bottom, rotating through one hundred eighty degrees.
  - Read the number 2: A face letter followed by the number 2 denotes a half turn of one hundred eighty degrees.
Broadly (check): You see the move U2 written in an algorithm. How far do you turn the top face?
  (1) Turn the top face three hundred sixty degrees. [wrong idea: Thinking the number 2 means a full 360-degree loop back to the start]
  (2) Turn the top face one hundred eighty degrees. [right]
  (3) Turn the top face ninety degrees clockwise. [wrong idea: Confusing the number 2 with two different faces or ninety degrees]
Learner picked: (1) Turn the top face three hundred sixty degrees., gut: guessing (thinking: Since it says 2, I guess that means doing two full turns around, which would be 360 degrees?)
Broadly (verdict notquite): A three hundred sixty degree turn goes all the way around and leaves pieces right where they started. U2 is a half turn of one hundred eighty degrees.
  [wrong idea: Thinking the number 2 means a full 360-degree loop back to the start]
Broadly (contrast): A sticker starts at the top edge of the front face, and you make the move F2. Where is that sticker now?
  (1) At the right edge of the front face
  (2) Back at the top edge of the front face
  (3) At the bottom edge of the front face [right]
Learner picked: (3) At the bottom edge of the front face (thinking: Since F2 is a half turn of 180 degrees, it swings the top sticker all the way down to the bottom edge.)
Broadly (fix): A 360-degree rotation brings a piece all the way back to where it began. The move F2 is a half turn of 180 degrees, landing the piece on the opposite edge. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 6: Face Turning Notation (another go at the same Fact) (Fact: A face letter followed by the number 2 denotes a half turn of one hundred eighty degrees.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A sticker sits on the left side of the front face. Where does the move F2 move this sticker?
  (1) Back to the left side of the front face. [wrong idea: Thinking a number 2 indicates two full revolutions back to the starting point]
  (2) To the right side of the front face. [right]
  (3) To the top side of the front face. [wrong idea: Thinking a half turn ends halfway to the opposite side, like a quarter turn to the top]
Learner picked: (2) To the right side of the front face., gut: sure (thinking: F2 is a half turn, so it swings the piece all the way to the opposite side, from left to right.)
Broadly (verdict it): That's it. A half turn of one hundred eighty degrees sends the piece straight across to the opposite edge.

## Step 7: The First Layer Cross (Fact: A white cross edge is only solved when its white sticker sits on the white face and its side sticker matches the neighboring center.)
Broadly (hunch): What makes an edge piece on the white cross properly solved? Options: (1) Its white sticker touches white and its side color matches the adjacent center (2) Only its white sticker needs to be facing the white center (3) It must share colors with all four surrounding corners
Learner guessed: I don't know
Broadly (teaching): An edge on the white face might look done just because its white sticker faces up, but an edge piece always has two colors. A white cross edge is only solved when its white sticker sits on the white face and its side sticker matches the neighboring center. Each edge piece connects two adjacent faces, so both of its colored stickers must align with their fixed centers at the same time.
  - A single edge piece has two colors: Look at the white-and-red edge piece. It sits between two faces: the white face and the red face.
  - White facing up is only half the job: If you put its white sticker on the white face next to the blue center, the white face looks white, but the side sticker clashes with blue.
  - Both colors must match their centers: Because center pieces define the color of each face, every cross edge must have its white sticker on white and its side sticker on its matching side center.
Broadly (check): A white-and-green edge piece sits on the white face, with its white sticker facing up and its green sticker touching the orange center. What needs to happen to solve this edge?
  (1) It must move so its green sticker sits against the green center while keeping its white sticker on white. [right]
  (2) Nothing, because having its white sticker on the white face already solves the edge. [wrong idea: White face alone is enough]
  (3) Move it so its green sticker touches the green center, even if its white sticker moves off the white face. [wrong idea: Only the side color matters]
Learner picked: (2) Nothing, because having its white sticker on the white face already solves the edge., gut: guessing (thinking: If the white sticker is already facing up on the white side, doesn't that mean it's where it needs to be for the white cross?)
Broadly (verdict notquite): Having white on white is only half the piece. The green sticker must also line up with the green center.
  [wrong idea: White face alone is enough]
Broadly (contrast): All four white edge pieces sit on the white face, but each of their side stickers touches the wrong center. What does this mean for the first layer?
  (1) The white cross is solved, but the corners are still missing.
  (2) The entire first layer is solved.
  (3) None of the four cross edges are solved yet. [right]
Learner picked: (3) None of the four cross edges are solved yet. (thinking: Since both colors have to match their centers and the side colors are all wrong, that means none of them are actually solved.)
Broadly (fix): A white cross edge belongs between the white center and its matching side center at the same time. If the side colors do not line up with their centers, none of the cross edges are solved. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 8: The First Layer Cross (another go at the same Fact) (Fact: A white cross edge is only solved when its white sticker sits on the white face and its side sticker matches the neighboring center.)
Broadly (re-teach)
Broadly (fresh check, same teaching): What must match for an edge piece on the white cross to be solved?
  (1) Only the side sticker on its matching center, regardless of the white sticker. [wrong idea: Only the side sticker matters]
  (2) The white sticker on the white face and the side sticker on its matching center. [right]
  (3) Only the white sticker on the white face, regardless of the side sticker. [wrong idea: White face alone is enough]
Learner picked: (2) The white sticker on the white face and the side sticker on its matching center., gut: sure (thinking: An edge piece has two colors, so both the white part has to match the white face and the side part has to match its side center.)
Broadly (verdict it): That's it. An edge piece connects two faces, so both of its stickers must match their centers.

## Step 9: The First Layer Cross (Fact: Matching a white edge piece to its side center on the top layer lets an F2 turn bring it directly into position on the bottom cross.)
Broadly (hunch): If a white edge is paired with its matching colored center on top, how many turns of that front face put it onto the bottom white side? Options: (1) One quarter turn (2) Two quarter turns (3) Three quarter turns
Learner guessed: I don't know
Broadly (teaching): Turning the front face by a half turn moves an edge from the top face all the way down to the bottom face. Matching a white edge piece to its side center on the top layer lets an F2 turn bring it directly into position on the bottom cross. A half turn swings the piece one hundred eighty degrees from the top edge to the bottom edge while keeping the side color locked onto its matching center.
  - Line up the side color: Picture a white-and-red edge piece on the top face. You first spin the top layer until the red sticker sits directly against the red center on the front face.
  - Swing it down to white: Now that the red side is locked, turn the front face one hundred eighty degrees with an F2 move. The edge travels along the front face directly to the bottom white center, fully solving that piece for the cross.
Broadly (check): A white-and-blue edge sits on the top layer with its blue sticker matching the blue center on the front face. Why does an F2 turn solve this edge on the bottom cross?
  (1) It swaps the blue sticker onto the white center while sending white to the front. [wrong idea: Thinking F2 rearranges the colors between faces rather than rotating within one face]
  (2) It moves the piece ninety degrees clockwise to place it immediately on the bottom face. [wrong idea: Believing a quarter turn F is enough to reach the opposite face]
  (3) It rotates the piece one hundred eighty degrees along the front face straight to the white bottom. [right]
Learner picked: (1) It swaps the blue sticker onto the white center while sending white to the front., gut: guessing (thinking: F2 moves it down, so maybe it flips the colors and swaps the blue part onto the bottom white center?)
Broadly (verdict notquite): F2 turns the entire front face without swapping the stickers on the piece itself. The blue sticker stays facing front and the white sticker lands on the white center.
  [miss read as: wrong-idea, surface]

## Step 10: The First Layer Cross (another go at the same Fact) (Fact: Matching a white edge piece to its side center on the top layer lets an F2 turn bring it directly into position on the bottom cross.)
Broadly (re-teach, angle: picture)
Broadly (teaching): When a face spins, the stickers facing you stay facing you the entire time. An F2 turn does not flip colors inside out; it wheels the whole piece upside down across that front wall. Matching a white edge piece to its side center on the top layer lets an F2 turn bring it directly into position on the bottom cross. Spinning the front face one hundred eighty degrees swings the piece to the bottom while keeping its front sticker flat against the front face.
  - Look at the front wall: Picture the front face like a clock face. Your edge piece starts at twelve o'clock, with its side sticker flat against that clock face and its white sticker pointing straight up.
  - Follow the spin: Turn that front face one hundred eighty degrees with an F2 move. The piece glides along the rim from twelve o'clock down to six o'clock.
  - See where each sticker lands: Its front sticker never leaves the front face—it simply spins from the top of the wall to the bottom, still touching the front center. The white sticker, which pointed up, now points straight down onto the bottom white face.
Broadly (check): A white-and-red edge piece sits at the top of the red front face, with red on front and white on top. What does the red sticker do during an F2 turn?
  (1) It travels across the top to face the opposite center on the back. [wrong idea: Turning the face swaps the front sticker to the back of the cube]
  (2) It stays on the front face the whole time, ending right under the red center. [right]
  (3) It flips outward to point straight down onto the white face. [wrong idea: Turning the face flips which sticker points outward versus down]
Learner picked: (2) It stays on the front face the whole time, ending right under the red center., gut: think-so (thinking: The clock comparison helps—if it starts at 12 o'clock on the front wall and wheels around to 6 o'clock, the red sticker never leaves the front, it just ends up at the bottom under the center.)
Broadly (verdict it): The piece swings along the front face like a hand on a clock. The red sticker stays facing you and lands directly below the red center.

## Step 11: First Layer Corners (Fact: A corner piece positioned directly above its target slot can be inserted without disturbing the cross by using the move sequence R U R'.)
Broadly (hunch): How do you slip a corner into the bottom layer without breaking your solved cross edges? Options: (1) Lift the slot up, turn the corner in, and restore the side back down (2) Twist the bottom face directly until the corner slides into place (3) Rotate the entire cube upside down and push the corner straight in
Learner guessed: I don't know
Broadly (teaching): You can insert a corner without breaking the cross by lifting its target slot up to meet it and then restoring the bottom edge. A corner piece positioned directly above its target slot can be inserted without disturbing the cross by using the move sequence R U R'. R brings the target slot up from the bottom layer, U slides the corner in to connect with it, and R' brings the whole pair back down to restore the cross.
  - Open the slot: Turn R clockwise. This lifts the bottom-right corner slot into the top layer, temporarily moving one white cross edge upward.
  - Connect the corner: Turn U clockwise. This brings the corner piece directly into the open slot.
Broadly (check): You have turned R and then U to join the corner with its slot on the top layer. Why must the final move be R' rather than another R turn?
  (1) Another R turn would leave the slot in the way so there is no space to insert the next corner. [wrong idea: R' is needed to clear space for the next corner instead of restoring the cross]
  (2) Another R turn would send the white cross edge to the top opposite side instead of returning it home. [right]
  (3) Another R turn would twist the corner piece in place without moving the rest of the layer. [wrong idea: The final move is just to flip the corner sticker orientation]
Learner picked: (1) Another R turn would leave the slot in the way so there is no space to insert the next corner., gut: guessing (thinking: If R means turning the right side toward me, doing it again probably just pulls the slot even further forward and blocks where the next corner needs to go.)
Broadly (verdict notquite): Faces can always turn freely on a cube. R' is needed specifically to reverse the initial lift and restore the white cross edge.
  [miss read as: wrong-idea, surface]

## Step 12: First Layer Corners (another go at the same Fact) (Fact: A corner piece positioned directly above its target slot can be inserted without disturbing the cross by using the move sequence R U R'.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Turning the right face again does keep things moving, but what we really need to look at is the white edge of the cross that was lifted out of the bottom. A corner piece positioned directly above its target slot can be inserted without disturbing the cross by using the move sequence R U R'. R lifts the slot and one cross edge to the top, U slips the corner in, and R' drops them both back down to restore the cross.
  - Picture the right wall swinging up: Picture the solved white cross on the bottom floor, with one white edge on the right wall. The move R swings that right wall up, carrying the white cross edge into the top layer like an open elevator.
  - Picture the corner stepping in: Now that the open elevator sits at the roof, the move U turns the top floor to slide the corner piece right beside the edge.
  - Picture the elevator returning down: The white cross edge is still stranded on the roof until you reverse the first turn. The move R' sends the right wall back down, putting the cross edge home and carrying the new corner into its slot.
Broadly (check): Suppose you complete R and U to connect the corner on the top layer, but you stop before doing R'. What is the state of your bottom cross?
  (1) One white cross edge remains stuck on the top layer instead of on the bottom. [right]
  (2) The cross remains complete on the bottom, while the corner waits on top. [wrong idea: Stopping before R' only affects the corner piece, leaving the cross intact.]
  (3) The cross is missing an edge until you turn R again to complete the cycle and send it down. [wrong idea: Another R turn is needed to flip the slot rather than reversing it.]
Learner picked: (1) One white cross edge remains stuck on the top layer instead of on the bottom., gut: think-so (thinking: The elevator picture makes sense—the R move swung the right wall up to the top floor with the cross edge, so if I stop before doing R' to bring the elevator back down, that white cross edge is still stuck up on top.)
Broadly (verdict it): That's it. R hoisted that white edge up, so R' is needed to bring it back down to the cross.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, the center pieces never move so they tell you what color each side is. First you make a white cross on the bottom by lining up edge pieces with their side centers and doing an F2 turn to flip them down. Then you put the corners in above their spot and do R U R' like an elevator, where R brings the slot up, U slides the corner in, and R' brings it back down so you don't mess up the cross.
Broadly: You connected how fixed centers anchor each face, using F2 to drop aligned edges into the cross, and bringing corners down with R U R' without breaking that base. You've got the full sequence for the first layer in hand.
  [landed]

## Close
Broadly: You saw that every piece you bring up to connect on the top layer has to be brought right back down to protect the work you already finished below. Solving the middle layer starts from that exact trade, lifting a side edge into place and undoing the turn so your solved first layer stays intact.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [
    {
      "step": 12,
      "note": "Broadly stated that the R turn carries the white cross edge \"into the top layer\" and leaves it \"stuck on the top layer\", when a single 90-degree R turn actually moves the bottom edge to the middle layer (FR)."
    }
  ],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly re-taught notation by contrasting plain U with U' (\"Case one: the plain letter U... Case two: the letter with an apostrophe, U'\").",
      "newAngle": true
    },
    {
      "step": 10,
      "note": "Broadly re-taught the F2 turn using the picture of a clock face swinging from 12 o'clock to 6 o'clock (\"Picture the front face like a clock face\").",
      "newAngle": true
    },
    {
      "step": 12,
      "note": "Broadly re-taught corner insertion using an elevator analogy for the right wall (\"carrying the white cross edge into the top layer like an open elevator\").",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly supported this lost beginner effectively by providing clear contrasting cases and visual analogies whenever a check was missed. By the end, the learner was able to articulate the complete first-layer method accurately in their own words."
}

Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the cube faces? Options: (1) They move to new slots and swap places with each other. (2) They stay in the exact same positions relative to each other. (3) They orbit around the corner pieces while keeping their colors.
  Learner chose: I don't know Thinking: I'm not really sure, I don't know much about how the pieces work inside.
- Q: What makes an edge piece correctly solved in the top cross? Options: (1) Its side color matches any neighboring corner piece on that side. (2) Its top color matches the top center and its side color matches that side center. (3) Its top color matches the top center, regardless of where its side color points.
  Learner chose: I don't know Thinking: I don't really know, I've never solved a cross before.
- Q: What tells you a corner piece belongs in a specific corner slot on the top layer? Options: (1) Its two side colors match each other, regardless of the top center color. (2) It carries the top face color, so it fits into any of the four top corners. (3) Its three colors match the top center and the two side centers beside that slot.
  Learner chose: I don't know Thinking: I really don't know how to tell where the corner pieces go.

## Route
1. Cube Anatomy: Center pieces have one sticker and never change position relative to each other. [page 6, exact] | Edge pieces have two colored stickers, while corner pieces have three. [page 6, exact]
2. Move Notation: A single face letter means a 90-degree clockwise turn looking directly at that face. [page 1, exact] | An apostrophe indicates a 90-degree counter-clockwise turn, and the number 2 indicates a 180-degree turn. [page 1, exact]
3. The Daisy Formation: Positioning all four white edge pieces on the Up face around the yellow center creates the daisy. [page 4, exact]
4. First-Layer Corners: A white corner must sit in the top layer directly above its matching color slot before being inserted down. [page 4, exact] | Repeating the move sequence R U R' U' inserts and correctly orients the corner into the bottom layer. [page 3, exact]

## Sources
[1] WCA 3x3 (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[2] Rubik's Cube Notation Chart: Every Move Explained | CuberPal (https://www.cuberpal.com/blog/rubiks-cube-notation)
[3] Rubik's Cube Notation: Every Move Explained (R, U, F, M, x) - SpeedcubeQuest (https://speedcube.quest/guides/rubiks-cube-notation)
[4] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[5] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[6] Notation and Key Points - How to Solve a Rubik's Cube - Beginner's Method (https://ridgecube.weebly.com/notation-and-key-points.html)
- [1] *Source: World Cube Association Regulations
- [2][3] **Orientation / Perspective:** Every face turn is judged from the viewpoint of looking directly at that specific face
- [1] **`F`** = Front face
- [1] **`B`** = Back face
- [1] **`R`** = Right face
- [1] **`L`** = Left face
- [1] **`U`** = Upper / Up face
- [1] **`D`** = Down / Bottom face
- [1][2] **Single letter alone (e.g., `R`, `U`, `F`):** Rotate that face **90° clockwise**
- [1][2] **Prime / Apostrophe `'` (e.g., `R'`, `U'`, `F'`):** Rotate that face **90° counter-clockwise**
- [1][2] **Number `2` (e.g., `R2`, `U2`, `F2`):** Rotate that face **180°** (clockwise or counter-clockwise produces the same result)
- [4][5] *Source: Rubik's® 3×3 Solve Guide / You Can Do The Rubik's Cube Solution Guide
- [6] **Centers:** Have 1 tile/color; stationary relative to one another; determine face colors
- [6] **Edges:** Have 2 tiles/colors; 12 total
- [6] **Corners:** Have 3 tiles/colors; 8 total
- [4] **Goal for First Layer:** Complete the white face such that all edge pieces and corner pieces match both the white center and the adjacent side center colors
- [4] **Goal / State Target:** All 4 white edge pieces are placed on the **Up (`U`) face** surrounding the **Yellow center**, with white tiles facing upward
- [4] Keep yellow center on `U`, white center on `D`
- [4] If the space on the `U` face is occupied, rotate the `U` face (`U` or `U'`) to bring an empty slot above the piece before lifting it into place
- [4] **Goal / State Target:** Move all 4 white edge pieces down to the **Down (`D`) face** to form a cross around the white center, while aligning each edge's non-white sticker with its matching side center
- [4] Turn the top layer (`U`, `U'`, or `U2`) until that edge's side color directly aligns with the matching center color on the side face
- [4] Perform a double turn of that side face: **`F2`** (or `R2`, `L2`, `B2` depending on which face it is on)
- [4] It locks into place between the white center and its corresponding colored side center without disturbing previously placed cross edges
- [4] Repeat for all 4 edges until the **White Cross** is complete on the `D` face
- [4] **Goal / State Target:** Position all 4 white corners into the bottom layer (`D`), oriented so white faces down and the remaining two stickers match the two adjacent side centers
- [4] Locate a corner containing white in the top layer (`U`)
- [4] Turn `U` to position the corner directly above where it belongs (between the two side centers matching the corner's side colors)
- [4] *Starting State:* Corner piece is in the `U` layer at the front-right position, with its white sticker facing **Right**
- [4] *Starting State:* Corner piece is in the `U` layer at the front-left position, with its white sticker facing **Left**
- [3] Alternative standard method
- [3] Alternative standard method: Place the corner in the top-right position and execute `R U R' U'` repeatedly (1 to 5 times) until the corner is properly oriented and inserted at the bottom

## Step 1: Cube Anatomy (Fact: Center pieces have one sticker and never change position relative to each other.)
Broadly (hunch): When you turn the faces of a standard cube, what happens to the center pieces? Options: (1) They swap places with edge pieces (2) They stay fixed relative to each other (3) They shift to new corners
Learner guessed: (2) They stay fixed relative to each other
Broadly (teaching): You thought that the center pieces change position relative to each other. Center pieces have one sticker and never change position relative to each other. Each center piece is attached directly to the internal central core of the puzzle.
  - Look at the core: The cube has an internal six-armed spindle that holds all six center pieces in place.
  - Observe what moves: Turning any side rotates pieces around a center, but it cannot move a center piece to another center spot.
  - Identify the faces: Because center pieces never change position relative to each other, each single center sticker dictates which color belongs on that whole side.
Broadly (check): If white is opposite yellow on your cube, what happens after you scramble the cube by turning its sides?
  (1) White still sits directly across from yellow. [right]
  (2) White might now sit directly next to yellow instead of across from it. [wrong idea: Scrambling moves all pieces freely anywhere on the cube, including centers.]
  (3) White stays opposite yellow only if you never turn the sides between them. [wrong idea: Centers only stay fixed if you keep the cube oriented upright without rotating it.]
Learner picked: (3) White stays opposite yellow only if you never turn the sides between them., gut: guessing (thinking: If you turn the sides between them, wouldn't that twist things around so they aren't opposite anymore?)
Broadly (verdict notquite): Every turn leaves the relative positions of the six centers untouched. White remains across from yellow regardless of which sides turn.
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy (another go at the same Fact) (Fact: Center pieces have one sticker and never change position relative to each other.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Turning the sides might feel like it twists the whole puzzle out of place, but the center pieces are locked to one single internal skeleton. Center pieces have one sticker and never change position relative to each other. All six center pieces are fixed to the same rigid central core.
  - Picture the central skeleton: Inside the cube sits a rigid, six-armed cross with a fixed center piece bolted to the tip of each arm.
  - Watch a side turn: When you turn any side, four edge pieces and four corner pieces spin around that arm, while the arm itself stays locked in the core.
  - Track the opposite ends: Because the arms can never bend or detach, opposite center pieces stay on opposite ends of the same straight rod no matter how many sides you turn.
Broadly (check): Imagine your cube has a blue center and a green center on directly opposite sides. You make fifty random turns all over the cube. Where does the green center piece sit relative to the blue center piece now?
  (1) It can move to an adjacent face next to the blue center piece. [wrong idea: Turning the faces scrambles which centers sit next to or opposite each other.]
  (2) It remains directly opposite the blue center piece. [right]
Learner picked: (2) It remains directly opposite the blue center piece., gut: think-so (thinking: Since they're on opposite ends of a fixed rod inside, they have to stay across from each other.)
Broadly (verdict it): That's it. Because the center pieces never change position relative to each other, opposite centers always remain opposite.

## Step 3: Cube Anatomy (Fact: Edge pieces have two colored stickers, while corner pieces have three.)
Broadly (hunch): How many colored stickers are on a corner piece? Options: (1) Two stickers (2) Three stickers (3) Four stickers
Learner guessed: (2) Three stickers
Broadly (teaching): A corner piece indeed has three stickers. Edge pieces have two colored stickers, while corner pieces have three. Each edge sits between two faces of the cube, while each corner sits where three faces meet.
  - Find an edge: Every edge piece bridges two adjacent faces, so it always displays two colored stickers.
  - Find a corner: Every corner piece sits at the vertex where three faces meet, so it always displays three colored stickers.
Broadly (check): You see a piece on the cube that has a red sticker and a blue sticker, and no other colors. What kind of piece are you looking at?
  (1) It is a corner piece. [wrong idea: Confusing piece types by thinking any outer piece is a corner]
  (2) It is an edge piece. [right]
Learner picked: (1) It is a corner piece., gut: guessing (thinking: Wait, corners have two sides touching, right? I'm getting corners and edges mixed up.)
Broadly (verdict notquite): Corner pieces always sit where three faces meet, so they have three stickers. A piece with only two colors is an edge piece.
  [miss read as: wrong-idea, surface]

## Step 4: Cube Anatomy (another go at the same Fact) (Fact: Edge pieces have two colored stickers, while corner pieces have three.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You wondered if corners only touch two sides. On a flat square that is true, but a solid block sitting at the very tip of a 3D box meets three whole faces at once. Edge pieces have two colored stickers, while corner pieces have three. A corner block sits at a three-way point where three faces meet, while an edge block sits on a border line where only two faces meet.
  - Picture a room: Look at where the wall meets the floor: that border is a line where two flat surfaces touch. An edge piece sits on a line like that, showing two colored stickers.
  - Look up at the corner: Now look where two walls and the ceiling all crash together into a single sharp point. That point touches three different surfaces at the same time.
  - Count the faces on the piece: Because a corner block forms that three-way tip of the cube, it reaches into three faces, giving it three colored stickers.
Broadly (check): Suppose you peel off every sticker from a single corner piece of a standard cube. How many stickers did you take off?
  (1) Three stickers, because the piece sits at a point where three faces meet. [right]
  (2) Two stickers, because the piece sits along a border between two faces. [wrong idea: Corner pieces have two touching sides rather than three]
Learner picked: (1) Three stickers, because the piece sits at a point where three faces meet., gut: think-so (thinking: The room comparison makes sense, the corner touches the walls and ceiling so it has 3.)
Broadly (verdict it): That's it. Every corner piece reaches across three different faces of the cube, carrying three stickers.

## Step 5: Move Notation (Fact: A single face letter means a 90-degree clockwise turn looking directly at that face.)
Broadly (hunch): When a guide shows a single capital letter like R, how do you turn that face? Options: (1) Rotate it 90 degrees clockwise (2) Rotate it 90 degrees counter-clockwise (3) Rotate it a full half turn
Learner guessed: (1) Rotate it 90 degrees clockwise
Broadly (teaching): Rotating it 90 degrees clockwise is spot on. A single face letter means a 90-degree clockwise turn looking directly at that face. Every turn is standardized around looking straight at the face you are moving, like looking at the face of a clock.
  - Face letters: Each capital letter names a side of the cube, such as R for Right, L for Left, or U for Up.
  - The default move: When a letter stands alone, it always means turn that face a quarter turn clockwise.
  - Perspective matters: Clockwise is always determined from looking directly at that specific face, not from your front view.
Broadly (check): You are holding the cube facing the front, and the instructions tell you to do the move L. From your point of view looking at the front, does the top of the Left face move toward you or away from you?
  (1) The top of the left face moves away from you. [wrong idea: Clockwise on the left face follows the front face's clockwise circle]
  (2) The top of the left face moves toward you. [right]
Learner picked: (1) The top of the left face moves away from you., gut: guessing (thinking: Clockwise on a clock goes away from you at the top, right? Like pushing it away.)
Broadly (verdict notquite): Looking directly at the left face, clockwise turns the top edge toward you. Turning it away from you would be counter-clockwise.
  [miss read as: wrong-idea, surface]

## Step 6: Move Notation (another go at the same Fact) (Fact: A single face letter means a 90-degree clockwise turn looking directly at that face.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Clockwise does mean the top arcs to the right on a face you are looking straight at, like a clock on a wall. But for a side face, clockwise only makes sense once you look straight at that specific face. A single face letter means a 90-degree clockwise turn looking directly at that face. Clockwise is defined around a face's center from the point of view of someone looking straight at it.
  - Picture a wall clock on the face: Imagine every face has a clock face drawn on it, with 12 at the top and 3 at the right.
  - Look straight at that face: To see which way clockwise runs on the Left face, imagine turning your head to look squarely at the Left face. From that view, 12 is at the top, 3 is toward the front, and 6 is at the bottom.
  - Follow the hands: Moving clockwise sweeps the hand from 12 toward 3, which carries the top edge toward the front, down toward you.
Broadly (check): You look straight at the front of the cube and want to make the move R. From your view facing the front, which way does the top edge of the Right face move?
  (1) The top edge moves toward you. [wrong idea: Thinking the top edge moves toward you because clockwise on the left did so.]
  (2) The top edge moves away from you. [right]
Learner picked: (1) The top edge moves toward you., gut: think-so (thinking: R means turning the right side towards me.)
Broadly (verdict notquite): Looking straight at the Right face, 12 is at the top and 3 points toward the back. Clockwise moves from 12 to 3, so the top edge moves away from you.
  [wrong idea: Thinking the top edge moves toward you because clockwise on the left did so.]
Broadly (contrast): Turn your head to look straight at the Right face, with a clock drawn on it where 12 is at the top. When the hand moves clockwise from 12 to 3, does it sweep toward the front of the cube or toward the back of the cube?
  (1) Toward the front of the cube
  (2) Toward the back of the cube [right]
Learner picked: (2) Toward the back of the cube (thinking: If I'm facing the right side, the 3 is on the right which points toward the back, so 12 to 3 goes toward the back.)
Broadly (fix): Looking directly at the Right face, the 3 is toward the back, so clockwise pushes the top edge away from you. Left and Right face opposite directions, so clockwise turns their tops opposite ways. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 7: Move Notation (another go at the same Fact) (Fact: A single face letter means a 90-degree clockwise turn looking directly at that face.)
Broadly (re-teach, angle: picture)
Broadly (fresh check, same teaching): Look straight at the top face of the cube with the front face closest to you. For the move U, does the front edge of the top face turn toward your left hand or toward your right hand, and why?
Learner: It turns toward my left hand because looking down at the top like a clock, 6 is at the front and clockwise moves from 6 to the left toward 9., gut: think-so (thinking: If I look down at the top, front is bottom (like 6), back is 12, left is 9, right is 3. Clockwise means the bottom edge goes toward the left hand.)
Broadly (verdict it): That's exactly it. Looking down at the top, a clock sweeps 6 toward 9, turning the front edge toward your left.
  [held: The answer correctly places the clock positions and follows clockwise motion from 6 toward 9 to determine the edge moves left.]

## Step 8: Move Notation (Fact: An apostrophe indicates a 90-degree counter-clockwise turn, and the number 2 indicates a 180-degree turn.)
Broadly (hunch): What does a mark like an apostrophe after a letter mean, as in R'? Options: (1) Turn that face twice as fast (2) Turn that face counter-clockwise (3) Turn two opposite faces together
Learner guessed: (2) Turn that face counter-clockwise
Broadly (teaching): Turning that face counter-clockwise is exactly what an apostrophe calls for. An apostrophe indicates a 90-degree counter-clockwise turn, and the number 2 indicates a 180-degree turn. The symbols mark adjustments to the standard single-letter move: an apostrophe reverses the direction, while a 2 doubles the turn distance.
  - Reversing direction: A plain letter like R turns that face 90 degrees clockwise, so adding an apostrophe to get R' reverses it to a 90-degree counter-clockwise turn.
  - Doubling the turn: Writing a 2 after a letter doubles the 90-degree turn into a 180-degree half turn, so R2 turns the right face halfway around.
Broadly (check): You do the move R', but you needed the Right face back where it started. Which move returns that face to its starting position?
  (1) Do the move R once. [right]
  (2) Do the move R2 once. [wrong idea: a 180-degree turn resets any single move]
  (3) Do the move R' one more time. [wrong idea: doing the same counter-clockwise turn again undoes it]
Learner picked: (2) Do the move R2 once., gut: guessing (thinking: If you turned it counter-clockwise, maybe doing R2 cancels it out or flips it all the way back around?)
Broadly (verdict notquite): A 180-degree turn moves the face twice as far rather than reversing a 90-degree turn. A single 90-degree clockwise move puts it back.
  [miss read as: wrong-idea, surface]

## Step 9: Move Notation (another go at the same Fact) (Fact: An apostrophe indicates a 90-degree counter-clockwise turn, and the number 2 indicates a 180-degree turn.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): A 180-degree turn flips a face upside down, but a 90-degree counter-clockwise turn only moves it one quarter of a circle. An apostrophe indicates a 90-degree counter-clockwise turn, and the number 2 indicates a 180-degree turn. A full circle is 360 degrees, so a 90-degree turn moves one quarter around while a 180-degree turn moves two quarters around.
  - Count degrees in a full circle: A complete turn brings a face back to 0 degrees by moving through 360 degrees.
  - Calculate an apostrophe move: The move R' turns the right face 90 degrees counter-clockwise, leaving it 90 degrees short of a full turn.
  - Calculate a half turn with 2: The move R2 adds 180 degrees, which is two quarter turns (90 + 90 = 180), rather than the single 90-degree step needed to undo R'.
Broadly (check): Starting from a solved cube, you turn the top face by doing U2. Which single move returns that top face to its starting position?
  (1) Do U once to step forward to the start. [wrong idea: a single 90-degree turn resets a half turn]
  (2) Do U' once to reverse the turn. [wrong idea: an apostrophe undoes any move by reversing it]
  (3) Do U2 once more in either direction. [right]
Learner picked: (3) Do U2 once more in either direction., gut: think-so (thinking: U2 is halfway around, like 180 degrees. If you do another half turn, 180 + 180 makes the full 360 circle back to where it was.)
Broadly (verdict it): That's it. Two 180-degree turns make 360 degrees, bringing the face all the way back around.

## Step 10: The Daisy Formation (Fact: Positioning all four white edge pieces on the Up face around the yellow center creates the daisy.)
Broadly (hunch): Where do white edge pieces gather first in this beginner method before making the white cross? Options: (1) Around the blue center (2) Around the yellow center (3) Around the white center
Learner guessed: (2) Around the yellow center
Broadly (teaching): You thought white edge pieces gather around the yellow center first. Positioning all four white edge pieces on the Up face around the yellow center creates the daisy. Gathering the four white edges around the yellow center parks them together on the top face before you align each one down to the white face.
  - Hold the yellow center on top: Keep the yellow center piece facing Up throughout this step.
  - Bring the white edges up: Turn faces to bring all four white edge pieces into the four edge slots surrounding that yellow center.
Broadly (check): You hold the yellow center facing Up and have already placed three white edges around it. Which piece must go into the fourth edge slot on the Up face to complete the daisy?
  (1) The remaining edge piece that has a white sticker. [right]
  (2) An edge piece that has a yellow sticker to match the center. [wrong idea: Thinking the edge must match the yellow center's color]
  (3) Any corner piece that has a white sticker on it. [wrong idea: Confusing edge pieces with corner pieces]
Learner picked: (2) An edge piece that has a yellow sticker to match the center., gut: guessing (thinking: Since the center on top is yellow, wouldn't you need an edge that matches the yellow center to finish the pattern?)
Broadly (verdict notquite): The petal effect comes from contrasting white edges against the yellow center. You need the fourth white edge piece, not a yellow one.
  [wrong idea: Thinking the edge must match the yellow center's color]
Broadly (contrast): Say you place four yellow edges around the yellow center instead of white edges. What shape appears on the Up face?
  (1) A solid yellow cross with no white petals [right]
  (2) A daisy with white petals around a yellow center
  (3) A mixed ring of red and blue edges
Learner picked: (1) A solid yellow cross with no white petals (thinking: If all four edges are yellow and the center is yellow too, that just makes everything yellow like a yellow cross instead of a daisy.)
Broadly (fix): Matching yellow edges to the yellow center makes a plain yellow cross. The daisy needs white edges around the yellow center so the petals stand out. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 11: The Daisy Formation (another go at the same Fact) (Fact: Positioning all four white edge pieces on the Up face around the yellow center creates the daisy.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You are looking down at the Up face and see the completed daisy. What sticker colors sit on that face to make the flower pattern?
Learner: It has a yellow center in the middle and four white edge pieces around it like petals., gut: think-so (thinking: The yellow center is in the middle, and you put the four white edges around it to make it look like a flower.)
Broadly (verdict it): That is exactly the daisy pattern. A yellow center surrounded by four white edges sets up the next step cleanly.
  [held: The answer correctly identifies that a yellow center surrounded by four white edge pieces forms the daisy pattern.]

## Step 12: First-Layer Corners (Fact: A white corner must sit in the top layer directly above its matching color slot before being inserted down.)
Broadly (hunch): Where should a white corner piece be lined up before moving it into its solved spot on the bottom? Options: (1) Directly opposite on the bottom layer (2) Directly above where it belongs (3) Anywhere on the middle layer
Learner guessed: (2) Directly above where it belongs
Broadly (teaching): Lining it up directly above where it belongs is spot on. A white corner must sit in the top layer directly above its matching color slot before being inserted down. The moves that insert a corner drop it straight down into the slot directly below it.
  - Spot the three colors: Take a corner with white, red, and green stickers: its home slot is the bottom corner bordered by the white, red, and green centers.
  - Turn only the top layer: Spin the top layer until that white-red-green piece rests directly over the red and green centers.
  - Keep the target underneath: A white corner must sit in the top layer directly above its matching color slot before being inserted down, so it lands in the right home without disrupting other corners.
Broadly (check): You want to insert a corner piece with white, blue, and orange stickers into the bottom layer. Which centers should sit directly below this corner before you start inserting it?
  (1) The blue and orange centers, matching the two side colors on the corner. [right]
  (2) The blue and red centers, because any blue side aligns with the base. [wrong idea: Matching only the primary base center]
  (3) Any two adjacent centers, because you can rotate the whole cube afterward. [wrong idea: Assuming any corner slot on the bottom will work as long as white faces down]
Learner picked: (3) Any two adjacent centers, because you can rotate the whole cube afterward., gut: guessing (thinking: Can't you just put it anywhere on the bottom and then twist the cube around to line up the colors later?)
Broadly (verdict notquite): Centers cannot move relative to one another. If the corner drops between the wrong side centers, its colors will clash with the sides.
  [wrong idea: Assuming any corner slot on the bottom will work as long as white faces down]
Broadly (contrast): Say you put a white-red-blue corner into the bottom slot between the red and green centers, with white facing down. What happens when you look at the sides of that corner?
  (1) The corner matches every side center as long as its white sticker points to the bottom.
  (2) The green center changes to blue to match the new corner piece sitting next to it.
  (3) The white sticker matches the bottom, but the blue sticker clashes with the green center. [right]
Learner picked: (3) The white sticker matches the bottom, but the blue sticker clashes with the green center. (thinking: The centers can't change colors, so if you put blue next to a green center, those two colors won't match.)
Broadly (fix): Center pieces never move relative to each other, so a corner must sit between the two side centers that match its colors. Dropping it into the wrong bottom slot leaves its side colors mismatched, even if white faces down. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 13: First-Layer Corners (another go at the same Fact) (Fact: A white corner must sit in the top layer directly above its matching color slot before being inserted down.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A corner piece in the top layer has white, red, and blue stickers. Where do you turn the top layer to prepare that piece for insertion?
  (1) Above any two centers that currently have white edges between them. [wrong idea: Thinking any corner slot in the top layer works without turning it first.]
  (2) Above the red and blue centers. [right]
  (3) Above the red and green centers. [wrong idea: Matching only one side color is enough before inserting.]
Learner picked: (2) Above the red and blue centers., gut: think-so (thinking: The piece has red and blue on the sides, so it needs to go right above the red and blue centers so they match when it drops down.)
Broadly (verdict it): That's it. It sits right over the two matching side centers so it drops into its proper home slot.

## Step 14: First-Layer Corners (Fact: Repeating the move sequence R U R' U' inserts and correctly orients the corner into the bottom layer.)
Broadly (hunch): How do you solve a corner positioned in the top-right slot down into place? Options: (1) Repeat the four-move sequence until it fits (2) Turn the bottom face back and forth (3) Rotate the entire cube upside down once
Learner guessed: (1) Repeat the four-move sequence until it fits
Broadly (teaching): Repeating the four-move sequence until the piece fits is right on track. Repeating the move sequence R U R' U' inserts and correctly orients the corner into the bottom layer. Each repetition cycles the corner between the top and bottom slots while twisting its orientation until the white sticker faces down.
  - Hold the target spot on the front right: Hold the cube with the unsolved white corner in the top layer directly above its matching bottom-right slot.
  - Execute the sequence once: Perform the four turns: turn the Right face clockwise (R), the Up face clockwise (U), the Right face counter-clockwise (R'), and the Up face counter-clockwise (U').
  - Repeat until white faces down: Check the corner: if it sits in the bottom slot but its white sticker is not pointing down, repeat R U R' U' until the piece is fully oriented.
Broadly (check): A corner piece is already in its correct bottom corner slot between its matching centers, but the white sticker points out to the side instead of facing down. What does doing R U R' U' do to this piece?
  (1) It leaves the corner exactly where it is in the bottom slot without changing which way its white sticker faces. [wrong idea: Thinking the sequence leaves the piece fixed in place and only rotates the other three layers around it]
  (2) It permanently scrambles the corner piece so it must be completely rebuilt from the daisy. [wrong idea: Thinking the sequence only works when the piece starts in the top layer, or that doing it to a piece already on the bottom breaks it]
  (3) It lifts the corner back to the top layer so subsequent repetitions can re-insert it with a new twist. [right]
Learner picked: (1) It leaves the corner exactly where it is in the bottom slot without changing which way its white sticker faces., gut: guessing (thinking: Since the sequence is supposed to solve the corner into the bottom slot, if it's already down there, wouldn't doing the moves just keep it in that bottom slot and twist it in place?)
Broadly (verdict notquite): Each run of R U R' U' actively moves and twists the corner piece, rather than leaving it untouched.
  [miss read as: wrong-idea, surface]

## Step 15: First-Layer Corners (another go at the same Fact) (Fact: Repeating the move sequence R U R' U' inserts and correctly orients the corner into the bottom layer.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You wondered if the sequence just keeps the corner in its bottom slot and twists it directly in place. Instead, the sequence actually lifts the corner up to the top layer first and then cycles it back down with a new twist each time. Repeating the move sequence R U R' U' inserts and correctly orients the corner into the bottom layer. Each four-move repetition lifts the corner out of the slot, changes which way its stickers point, and places it back down until the white sticker faces down.
  - Picture the corner riding an elevator: When a corner is sitting in the bottom-right slot, the very first turn R pulls that piece straight up into the top layer.
  - Rotate and drop it back down: The U turn moves the piece across the top, and R' drops the slot back down, leaving the corner rotated in a new orientation before U' resets the top layer.
  - Repeat until white lands on the bottom: Because each cycle of R U R' U' brings the piece down in a different orientation, repeating the four turns eventually places the white sticker facing fully downward.
Broadly (check): A corner piece is trapped in the bottom slot with its white sticker facing the side. What happens to the piece during the very first turn of R U R' U'?
  (1) It rises out of the bottom slot into the top layer. [right]
  (2) It rotates in place inside the bottom slot so its white sticker faces a new direction. [wrong idea: The corner twists without leaving its bottom slot]
  (3) It stays motionless in the bottom slot while only the top layer pieces move. [wrong idea: The sequence affects only the top layer pieces]
Learner picked: (1) It rises out of the bottom slot into the top layer., gut: think-so (thinking: The first move is R, and like the elevator picture says, turning R pulls that piece right up out of the bottom slot into the top layer.)
Broadly (verdict it): That's it. Turning R lifts the corner out of the bottom so the remaining turns can twist it and bring it back down.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make a daisy by putting the four white edge pieces around the yellow center on top. Then for the corners, you line up each white corner piece on top right above where its two side colors match the center pieces below it. Then you hold it on the front right and repeat the four moves R U R' U' like an elevator to lift it up, twist it, and drop it down until the white side faces down.
Broadly: You tied the whole sequence together, from building the daisy around the yellow center to lining up and inserting each corner with R U R' U'. That captures the entire first-layer solve clearly.
  [landed]

## Close
Broadly: You saw that R U R' U' never twists a piece in place, but lifts it into the top layer to reset its direction before bringing it back down. With the first layer completely locked in, you will look at how moving the middle-layer edges into place uses that exact same lift-and-insert idea.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 11,
      "note": "Broadly accepted \"It has a yellow center in the middle and four white edge pieces around it like petals\", which merely repeated the teaching's definition without requiring any application or reasoning."
    }
  ],
  "factualError": [
    {
      "step": 1,
      "note": "Broadly stated \"You thought that the center pieces change position relative to each other\", whereas the learner had actually guessed that they \"stay fixed relative to each other\"."
    },
    {
      "step": 0,
      "note": "Broadly claimed the learner's explanation \"captures the entire first-layer solve clearly\" and leaves the first layer \"completely locked in\", even though the white edges were left on top in the daisy and never moved to the bottom layer to form the white cross."
    }
  ],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 2,
      "note": "Broadly retaught center piece stability using the image of a rigid, six-armed internal skeleton with centers bolted to each arm.",
      "newAngle": true
    },
    {
      "step": 4,
      "note": "Broadly retaught corner and edge sticker counts using the picture of a room's wall-floor border versus the sharp three-way corner where two walls meet the ceiling.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly retaught face perspective using the image of a wall clock drawn directly on each face.",
      "newAngle": true
    },
    {
      "step": 9,
      "note": "Broadly retaught prime and double moves through a worked example calculating degrees in a 360-degree circle.",
      "newAngle": true
    },
    {
      "step": 15,
      "note": "Broadly retaught R U R' U' using an analogy of a corner riding an elevator up to the top layer to rotate before dropping back down.",
      "newAngle": true
    }
  ],
  "goalLanded": false,
  "summary": "Broadly made good use of visual analogies like clocks and elevators to help a beginner grasp move notation and corner cycling. However, the curriculum omitted the step of moving the daisy edges to the bottom layer to form the white cross, leaving the learner unable to actually solve the first layer."
}

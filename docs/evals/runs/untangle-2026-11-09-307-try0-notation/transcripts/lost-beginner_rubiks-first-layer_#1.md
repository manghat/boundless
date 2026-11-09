Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: Which pieces determine what color each solved face must be? Options: (1) The six center pieces, because they stay fixed in place relative to one another. (2) The eight corner pieces, because they contain three colors each. (3) The twelve edge pieces, because they border every face on the cube.
  Learner chose: I don't know Thinking: I honestly have no clue how Rubik's cubes work.
- Q: What makes a white cross piece correctly placed on the top face? Options: (1) Its white sticker touches two completed white corner pieces on that edge. (2) Its white sticker faces up, regardless of what color sits on its side. (3) Its white sticker faces up and its side sticker matches the side center.
  Learner chose: I don't know Thinking: I really don't know much about solving the cross yet.
- Q: How do you identify the exact spot where a white corner piece belongs? Options: (1) Find a slot where at least one of its non-white colors touches a matching edge. (2) Find the slot bounded by the three centers matching all three of its colors. (3) Put it into any open corner slot that touches the white cross.
  Learner chose: I don't know Thinking: I really don't know how to tell where the corner pieces go.

## Route
1. Cube Anatomy: The six center pieces never change position relative to each other and define the solved color of each face. [page 1, exact] | Edges have two colors and sit between centers, while corners have three colors and sit at the tips. [page 4, exact]
2. Move Notation: A single letter turns that face 90 degrees clockwise looking directly at it, while an apostrophe turns it 90 degrees counter-clockwise. [page 2, exact] | A letter followed by the number 2 means turning that face 180 degrees. [page 2, exact]
3. The White Cross: Gathering the four white edges around the yellow center on top lets you match each side color before turning it down. [page 1, exact] | Matching a white edge's side color to its matching lateral center and turning that face 180 degrees locks the edge into the white cross. [page 1, exact]
4. First Layer Corners: A white corner belongs directly between the two side centers that share its other two colors. [page 1, exact] | With the target slot at the front-right bottom, the sequence R U R' U' inserts the corner from the top layer into its slot. [page 2, exact]

## Sources
[1] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[2] cubeskills.com (https://www.cubeskills.com/uploads/pdf/tutorials/the-beginners-method-for-solving-the-rubiks-cube.pdf)
[3] thejokerhouse.com (https://thejokerhouse.com/en/content/104-rubiks-cube-notation)
[4] beresfordlaw.com (https://beresfordlaw.com/wp-content/uploads/2025/03/Cube-PP-1.pdf)
[5] 3x3 Rubik's Cube Notation for Scrambles and Algorithms (https://in.speedcube.com.au/blogs/notation-guides/3x3-rubiks-cube-notation)
[6] Rubik's Cube Notation Chart: Every Move Explained | CuberPal (https://www.cuberpal.com/blog/rubiks-cube-notation)
- [1][2][3] The standard moves and step-by-step procedures documented across official guides (Rubik’s Official 3×3 Guide, David Singmaster / World Cube Association standard notation, and CubeSkills Beginner Guide) provide the necessary foundational details
- [3][4] **U** = Up (top face)
- [3][4] **D** = Down (bottom face)
- [3][4] **F** = Front face
- [3][4] **B** = Back face
- [3][4] **L** = Left face
- [3][4] **R** = Right face
- [2][3][5] **Single letter alone (e.g., `U`, `R`, `F`)**: Turn that face **90° clockwise** as viewed directly looking at that face
- [2][3][4] **Letter followed by an apostrophe / prime (e.g., `U'`, `R'`, `F'`)**: Turn that face **90° counter-clockwise** (anti-clockwise)
- [2][3][6] **Letter followed by 2 (e.g., `U2`, `R2`, `F2`)**: Turn that face **180°** (a double turn; direction does not alter the final position)
- [1][4] **6 Center pieces**: Fixed in position; determine the face color (standard layout: White opposite Yellow, Green opposite Blue, Red opposite Orange)
- [4] **12 Edge pieces**: Contain 2 stickers/colors each
- [4] **8 Corner pieces**: Contain 3 stickers/colors each
- [1] The selected base face (commonly White) is fully solved on the bottom (D)
- [1][2] All 4 bottom edge pieces match both the bottom center and their adjacent lateral centers
- [1] All 4 bottom corner pieces are in their exact slots, matching the bottom center and both adjacent lateral centers
- [1][2] Guides standardly split the first layer into two main phases: **The Cross** and **The First-Layer Corners**
- [1] *Holding orientation: Yellow center on **U** (Up), White center on **D** (Down).*
- [1] Bring all 4 White edge pieces into the top (U) layer around the Yellow center
- [1] If a White edge is in the middle layer, rotate the corresponding side (`R`, `R'`, `L`, or `L'`) to bring it to U
- [1] If a White edge is already in U or moving one disrupts another, turn `U` to clear an open slot before turning the side
- [1] *State result:* Yellow center surrounded by 4 White edge stickers on top
- [1] Look at one White edge in the top (U) layer and observe its side color
- [1] Execute `U` or `U'` until that edge's side color matches the adjacent center piece
- [1] Execute `F2` (180° turn of that matching face)
- [1] *State change:* Moves the edge piece 180° down into the D layer, aligning its White sticker with the White center and its side sticker with the lateral center
- [1] Repeat for the remaining three edges
- [2] Hold that edge in the front: execute **`F U' R U`**
- [2] *State change:* Flips the edge orientation correctly into the cross without disturbing existing cross edges
- [1] *Holding orientation: Keep White on **D** and Yellow on **U**.*
- [1] Identify a corner piece containing White in the top (U) layer
- [1] Rotate `U` / `U'` until the corner is directly above its target slot (positioned between the two side centers matching the corner's other two colors)
- [1] Standard Beginner Algorithm (the 4-move sequence / "Right Trigger" variant)
- [1] Hold the cube so the target slot is at the front-right-bottom corner (between F and R)
- [2] *State change:* `R` brings the bottom-right slot up; `U` turns the top corner into position; `R'` returns the slot back down to D; `U'` resets the top layer
- [2] If White faces Right: **`R U R'`**
- [1][2] If White faces Front: **`U R U' R'`** (or Left Trigger equivalent: **`L' U' L`**)
- [2] If White faces Up: **`(R U2 R') U' (R U R')`**
- [1][2] Hold the piece at the front-right slot and execute **`R U R'`** (or **`R U R' U'`**) once
- [1][2] *State change:* Ejects the corner into the U layer, where it can be solved using the standard positioning procedure
- [1] Repeat until all four corners are placed
- [1] *Final Layer 1 State:* The entire White face is solid, and the bottom row of tiles on the F, R, B, and L faces matches the center piece of each face

## Step 1: Cube Anatomy (Fact: The six center pieces never change position relative to each other and define the solved color of each face.)
Broadly (hunch): When you turn the sides of a Rubik's cube, how do the center stickers move relative to one another? Options: (1) They stay locked in place opposite each other (2) They swap places with edge pieces (3) They rotate freely across the entire cube
Learner guessed: (1) They stay locked in place opposite each other
Broadly (teaching): You noticed that they stay locked in place opposite each other. The six center pieces never change position relative to each other and define the solved color of each face. The six center pieces are physically bolted to a single core inside the puzzle.
  - The core locks the centers: A three-dimensional cross inside the puzzle holds all six center pieces in place.
  - Turns spin centers without moving them: Turning an outer face spins its center piece in place, but cannot shift that center to any other side.
  - Centers tell you where colors belong: Because the centers never trade places, the color of a center piece tells you what color that entire face must be when solved.
Broadly (check): A scrambled cube has a green center piece on one face. Which pieces must surround that green center when the cube is solved?
  (1) Any color pieces you choose, because you can build any face anywhere on the cube. [wrong idea: Any color face can be built around any center]
  (2) Only green pieces, because the center determines the color of that entire face. [right]
  (3) Whichever color appears most often among the corner pieces on that side. [wrong idea: Edge or corner pieces dictate face colors]
Learner picked: (3) Whichever color appears most often among the corner pieces on that side., gut: guessing (thinking: I'm not really sure, maybe you look at the corners around it to see what side it is?)
Broadly (verdict notquite): Corner pieces move around freely as you turn the puzzle. Only the fixed center piece dictates the solved color of the face.
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy (another go at the same Fact) (Fact: The six center pieces never change position relative to each other and define the solved color of each face.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You wondered if the corner pieces around a face reveal what color that side should be. Corners wander all over the puzzle as you turn it, but the center piece anchored in the middle never wanders. The six center pieces never change position relative to each other and define the solved color of each face. Each center piece is attached straight to the fixed internal core, so outer turns only move the surrounding pieces around them.
  - Picture the inner core: Inside the cube sits a rigid six-armed spindle, with one center piece mounted on each arm.
  - Watch the outer layer slide past: When you turn a layer, the corners and edges travel along the outside tracks, but that middle arm never bends or changes spots.
  - Read the permanent anchor: Because corners can migrate anywhere while the center stays put, you look straight at the center piece to know what color belongs on that face.
Broadly (check): You pick up a scrambled cube and look at the face with a blue center sticker. Which color must cover that entire face once the puzzle is completely solved?
  (1) The color that already covers most of the outer corner stickers on that face. [wrong idea: The surrounding corner pieces dictate what color a face should be rather than the center piece.]
  (2) Any color you choose, as long as all nine stickers on that face match in the end. [wrong idea: Any color can be chosen to build on that face as long as all nine stickers end up matching.]
  (3) Blue, matching the fixed center piece in the middle. [right]
Learner picked: (3) Blue, matching the fixed center piece in the middle., gut: think-so (thinking: The spindle thing keeps the center stuck, so if the center is blue that whole side has to be blue.)
Broadly (verdict it): That's it. Because the blue center never changes its position, the rest of the blue pieces must be brought to it.

## Step 3: Cube Anatomy (Fact: Edges have two colors and sit between centers, while corners have three colors and sit at the tips.)
Broadly (hunch): How many colored stickers are on a corner piece compared to an edge piece? Options: (1) Corners have three stickers, edges have two (2) Corners have two stickers, edges have three (3) Both piece types have three stickers
Learner guessed: (1) Corners have three stickers, edges have two
Broadly (teaching): Corners have three stickers, while edges have two. Edges have two colors and sit between centers, while corners have three colors and sit at the tips. A corner touches three faces of the cube where the outer planes meet, while an edge touches only two adjacent faces.
  - Spot the positions: Every edge piece sits squarely between two centers, showing one sticker on each of those two sides.
  - Check the tips: Every corner piece sits at an outer vertex, showing three stickers where three different faces meet.
Broadly (check): You are looking for a piece that has both white and red on it, and no other color. Where on the cube can this piece belong when solved?
  (1) In the middle of the white face. [wrong idea: Thinking an edge can move to a center slot]
  (2) Directly between the white center and the red center. [right]
  (3) At one of the outer tips where three faces meet. [wrong idea: Confusing edge pieces with corner pieces]
Learner picked: (3) At one of the outer tips where three faces meet., gut: guessing (thinking: Since it has white and red, I'm thinking maybe it goes on the corner tips where faces meet?)
Broadly (verdict notquite): Pieces at the tips are corners, which always show three colors. A piece with only two colors is an edge.
  [miss read as: wrong-idea, surface]

## Step 4: Cube Anatomy (another go at the same Fact) (Fact: Edges have two colors and sit between centers, while corners have three colors and sit at the tips.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): You thought a two-color piece might go on an outer corner tip where faces meet. Every corner tip touches three faces at once, so a piece there must have three colors, not two. Edges have two colors and sit between centers, while corners have three colors and sit at the tips. The shape of the puzzle gives corners three exposed faces at the tips, while edges bridge only two faces between centers.
  - Compare the corner tip: Look at an outer tip: three faces meet there, which means any piece sitting at a corner must have three distinct colors.
  - Compare the space between centers: Look between two centers: only two faces meet along that border, which means an edge piece has exactly two colors.
Broadly (check): You inspect a piece on your desk and find it has blue, yellow, and orange stickers on it. Where can this piece go on the cube?
  (1) At an outer tip where three faces meet. [right]
  (2) Along the border directly between two centers. [wrong idea: Pieces with three colors belong along the borders between centers]
Learner picked: (1) At an outer tip where three faces meet., gut: think-so (thinking: It has three different colors on it, so it has to be a corner piece at the tip where three sides touch.)
Broadly (verdict it): Right. Outer tips meet three faces, so only a three-color corner piece can fit there.

## Step 5: Move Notation (Fact: A single letter turns that face 90 degrees clockwise looking directly at it, while an apostrophe turns it 90 degrees counter-clockwise.)
Broadly (hunch): In cube notation, what does adding an apostrophe (like R' or U') tell you to do? Options: (1) Turn that face counter-clockwise (2) Turn that face two full times (3) Turn the opposite face clockwise
Learner guessed: I don't know
Broadly (teaching): Whether an apostrophe reverses the direction or changes the turn entirely, cube notation uses it to keep moves simple and unambiguous. A single letter turns that face 90 degrees clockwise looking directly at it, while an apostrophe turns it 90 degrees counter-clockwise. Standard notation assigns clockwise to the plain letter, so the apostrophe marks the opposite direction for that same face.
  - Face names: Each face takes its first letter from its position: R for Right, L for Left, U for Up, D for Down, F for Front, and B for Back.
  - The default turn: A plain letter like R or U means turn that face a quarter turn (90 degrees) clockwise, as if you were looking straight at that face like a clock.
  - The prime mark: An apostrophe after a letter (called 'prime', like R' or U') tells you to make that same quarter turn in reverse: 90 degrees counter-clockwise.
Broadly (check): If you hold a cube facing you and perform the move F followed immediately by F', what is the result on the front face?
  (1) The front face returns to the exact position it started in. [right]
  (2) The front face ends up rotated 180 degrees from where it started. [wrong idea: Both moves go in the same direction, turning the face 180 degrees]
  (3) The front face stays turned clockwise while the back face turns once. [wrong idea: The apostrophe means turn the back face instead of reversing the front face]
Learner picked: (2) The front face ends up rotated 180 degrees from where it started., gut: guessing (thinking: If you turn it once for F and then turn it again for F', wouldn't it have turned twice and be flipped around 180 degrees?)
Broadly (verdict notquite): F turns the face 90 degrees clockwise, but F' turns it counter-clockwise. Together, they undo each other rather than adding up.
  [miss read as: wrong-idea, surface]

## Step 6: Move Notation (another go at the same Fact) (Fact: A single letter turns that face 90 degrees clockwise looking directly at it, while an apostrophe turns it 90 degrees counter-clockwise.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): Turning twice does add up to 180 degrees, but only if both turns go in the same direction. An apostrophe tells you to turn in the opposite direction. A single letter turns that face 90 degrees clockwise looking directly at it, while an apostrophe turns it 90 degrees counter-clockwise. The apostrophe marks an undo turn, spinning the face backward 90 degrees instead of forward.
  - Same direction adds up: Turning a face 90 degrees clockwise and then another 90 degrees clockwise rotates it 180 degrees.
  - Opposite direction undoes: A plain letter turns 90 degrees clockwise, while a letter with an apostrophe turns 90 degrees counter-clockwise.
  - The contrast: Turning clockwise and then counter-clockwise brings the face right back to where it started.
Broadly (check): Say you turn the top face with U' first, and then follow it with U. Where does the top face end up?
  (1) Right back in its original starting position. [right]
  (2) Turned 90 degrees clockwise past where it started. [wrong idea: The second move overrides or doubles the first without opposing it]
  (3) Rotated halfway around, 180 degrees from its start. [wrong idea: Apostrophe turns keep moving forward in the same direction]
Learner picked: (1) Right back in its original starting position., gut: think-so (thinking: U' turns it backward and then U turns it forward, so it basically just undoes itself and goes back to where it was.)
Broadly (verdict it): U' turns 90 degrees counter-clockwise, and U turns 90 degrees clockwise. The second turn undoes the first.

## Step 7: Move Notation (Fact: A letter followed by the number 2 means turning that face 180 degrees.)
Broadly (hunch): What does a notation move like F2 mean? Options: (1) Turn the front face a half turn (180 degrees) (2) Turn the front face twice clockwise then back (3) Turn two front layers together
Learner guessed: (1) Turn the front face a half turn (180 degrees)
Broadly (teaching): A move like F2 means turning the front face a half turn (180 degrees). A letter followed by the number 2 means turning that face 180 degrees. Turning a face 90 degrees twice in the same direction adds up to a 180-degree half turn.
  - Double the turn: A plain letter is one 90-degree turn, so appending the number 2 calls for two 90-degree turns.
  - Direction does not matter: Turning 180 degrees clockwise reaches the exact same position as turning 180 degrees counter-clockwise.
Broadly (check): Say you perform the move R2 on a solved cube. What does doing R2 a second time do?
  (1) It returns the right face to its original starting position. [right]
  (2) It flips the right face upside down relative to its starting position. [wrong idea: Thinking repeated turns keep accumulating offset without resetting]
  (3) It leaves the right face turned 90 degrees away from where it began. [wrong idea: Confusing 180-degree turns with 90-degree turns]
Learner picked: (2) It flips the right face upside down relative to its starting position., gut: guessing (thinking: R2 turns it upside down (180 degrees), so doing it again probably keeps it flipped upside down or turns it around another half turn.)
Broadly (verdict notquite): The first R2 turned it upside down by 180 degrees. The second R2 turns it another 180 degrees, restoring it fully.
  [miss read as: missing-piece]

## Step 8: Move Notation (another go at the same Fact) (Fact: A letter followed by the number 2 means turning that face 180 degrees.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): A half turn does flip the face upside down, just as you thought. Doing another half turn adds another 180 degrees, carrying it all the way around. A letter followed by the number 2 means turning that face 180 degrees. Two 90-degree turns add up to a 180-degree half turn.
  - Start at 0 degrees: Before any turn, the face sits at 0 degrees.
  - Add the first 180-degree turn: Doing one move like U2 rotates the top face by 180 degrees, placing it at 0 + 180 = 180 degrees.
  - Add the second 180-degree turn: Doing U2 a second time adds another 180 degrees, giving 180 + 180 = 360 degrees.
  - Full circle: Rotating a face 360 degrees brings every piece on that face completely around to its start.
Broadly (check): Say you turn the front face with F2, and then immediately turn it with F2 again. Where does the front face end up?
  (1) It ends up turned 90 degrees clockwise from its start. [wrong idea: Each 2 move only turns 90 degrees]
  (2) It ends up flipped 180 degrees away from where it began. [wrong idea: Turning 180 degrees twice keeps it upside down]
  (3) It ends up right back in its starting position. [right]
Learner picked: (3) It ends up right back in its starting position., gut: think-so (thinking: 180 plus 180 makes 360, so that's a full circle right back where it started.)
Broadly (verdict it): 180 degrees plus 180 degrees equals 360 degrees. A full 360-degree rotation returns the face to its exact start.

## Step 9: The White Cross (Fact: Gathering the four white edges around the yellow center on top lets you match each side color before turning it down.)
Broadly (hunch): Why bring all four white edges up around the yellow center first? Options: (1) It lets you match each edge's side color freely without breaking completed pieces (2) It turns all the corners into place automatically (3) It solves the yellow face ahead of time
Learner guessed: I don't know
Broadly (teaching): Bringing all four white edges up around the yellow center gives you a staging area on top. Gathering the four white edges around the yellow center on top lets you match each side color before turning it down. Moving edges around the top face lets you freely line up their side colors with the side centers without disrupting the edges already placed below.
  - Look at one edge: Take a white-red edge sitting next to the yellow center on top: turning the top face lets you swing it over until its red sticker lines up with the red side center.
  - Protect what is solved: If you had placed that white-red edge directly into the bottom white face right away, placing the next white edge could easily knock the red one out of place.
  - The staging area rule: Gathering the four white edges around the yellow center on top lets you match each side color before turning it down.
Broadly (check): Say all four white edges are gathered around the yellow center on top. Why does having them all on the top face make matching the side centers easier?
  (1) It automatically twists each edge so its side color matches its side center without turning. [wrong idea: Gathering them on top physically locks their side stickers to the right centers automatically.]
  (2) It lets you turn the top face to align each side color freely without disturbing pieces down below. [right]
  (3) It creates the finished white face right there on top around the yellow center. [wrong idea: White edges must touch the yellow center because yellow and white are the same solved face.]
Learner picked: (3) It creates the finished white face right there on top around the yellow center., gut: guessing (thinking: If all four white edges are up there around the yellow, doesn't that mean you're just making the white face on top?)
Broadly (verdict notquite): The yellow center defines the yellow face, not the white one. The white face belongs on the opposite side.
  [miss read as: wrong-idea, surface]

## Step 10: The White Cross (another go at the same Fact) (Fact: Gathering the four white edges around the yellow center on top lets you match each side color before turning it down.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Putting the white edges around the yellow center makes a daisy pattern on top, not a finished white face. The yellow center stays yellow, serving as a temporary staging ring. Gathering the four white edges around the yellow center on top lets you match each side color before turning it down. The top layer can spin freely without breaking the bottom, allowing you to line up each edge with its side center before flipping it into the white face.
  - Picture the daisy pattern: Look straight down at the top face: you see a yellow center framed by four white petals. The white face will actually be built on the bottom of the cube, opposite this yellow top.
  - Notice the side stickers: Each white edge piece has a second sticker pointing out along the side: blue, orange, green, or red.
  - Spin the ring freely: Turn the top layer to slide an edge across until its side sticker matches the side center below it, then send it down with a half turn.
Broadly (check): A cube has all four white edges parked around the yellow center on top. Why does parking them on top make it possible to align the edge side colors without scrambling previously placed edges?
  (1) It lets you spin the top layer freely to match one edge's side color at a time before sending it down to the bottom. [right]
  (2) It physically prevents the side faces from turning until every white edge touches the yellow center. [wrong idea: Edges can only be turned upside down if they sit next to yellow.]
  (3) It keeps the entire white face completed on the top layer so the side centers lock into place automatically. [wrong idea: Putting the four white edges around the yellow center makes the white face right there on top.]
Learner picked: (1) It lets you spin the top layer freely to match one edge's side color at a time before sending it down to the bottom., gut: think-so (thinking: The daisy thing is just on top so you can spin the top layer around and line up the colors one by one before putting them on the bottom.)
Broadly (verdict it): That's it. Turning the top layer lines up each edge with its side center without disturbing edges that were already flipped down.

## Step 11: The White Cross (Fact: Matching a white edge's side color to its matching lateral center and turning that face 180 degrees locks the edge into the white cross.)
Broadly (hunch): Once a white edge on top matches its side center color, what move drops it into the white face below? Options: (1) A 180-degree turn of that matching side face (2) A 90-degree turn of the top face (3) A 90-degree turn of the bottom face
Learner guessed: (1) A 180-degree turn of that matching side face
Broadly (teaching): A 180-degree turn of that matching side face is exactly what brings the white sticker straight down to meet the white center. Matching a white edge's side color to its matching lateral center and turning that face 180 degrees locks the edge into the white cross. A 180-degree turn sends a top edge straight to the bottom layer while preserving the alignment between its side color and the side center.
  - Align the side colors: Suppose the white-red edge is on the top face. Turn the top layer until the red sticker sits directly against the red center.
  - Turn the face 180 degrees: Turn the red face 180 degrees. The edge travels from the yellow top face straight to the white bottom face.
  - Lock the edge in place: The white sticker now touches the white center on bottom, and the red sticker stays aligned with the red center, locking this edge into the white cross.
Broadly (check): Say you have a white-blue edge on the top layer, but its blue sticker is currently sitting over the orange center. What happens if you turn that front orange face 180 degrees right away?
  (1) A 180-degree turn leaves the edge stuck halfway on the top layer. [wrong idea: A 180-degree turn leaves the edge stuck halfway on the top layer]
  (2) The edge automatically shifts over to join the blue center on the bottom. [wrong idea: Turning 180 degrees automatically aligns the edge to the correct center]
  (3) The white sticker reaches the bottom, but the edge sits against the wrong side center. [right]
Learner picked: (2) The edge automatically shifts over to join the blue center on the bottom., gut: guessing (thinking: If you flip it down 180 degrees, maybe it just shifts across to the blue side where it belongs?)
Broadly (verdict notquite): Turning the face 180 degrees only moves the edge within that one slice. It cannot shift sideways to a different center.
  [miss read as: wrong-idea, surface]

## Step 12: The White Cross (another go at the same Fact) (Fact: Matching a white edge's side color to its matching lateral center and turning that face 180 degrees locks the edge into the white cross.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): A face turn only moves pieces around that one face's perimeter. It cannot move a piece sideways to a different center. Matching a white edge's side color to its matching lateral center and turning that face 180 degrees locks the edge into the white cross. Turning a face 180 degrees carries an edge straight from top to bottom along that same center, so the side colors must already match before you turn.
  - The mismatched turn: Take a white-green edge sitting over the red center. Turn the red face 180 degrees: the edge lands on the bottom white face, but its green sticker is stuck against the red center.
  - The matched turn: Now take that same white-green edge, but turn the top layer first until green sits over the green center. Turn the green face 180 degrees: the edge lands on bottom with green touching green and white touching white.
  - The one difference: A face turn only travels between top and bottom on that exact face. It never hops sideways to find its matching color on its own.
Broadly (check): Suppose a white-orange edge is on the top layer, aligned with the orange center. Why does turning that orange face 180 degrees successfully place the edge into the white cross?
  (1) The turn cycles the edge past each side center until it finds the matching one on bottom. [wrong idea: Edges must move through all four side centers before landing on bottom]
  (2) The turn automatically pulls the edge toward whatever center matches its side sticker. [wrong idea: Turning 180 degrees relocates an edge to any center that matches its sticker]
  (3) The turn swings the edge straight to the bottom while keeping the orange stickers joined. [right]
Learner picked: (3) The turn swings the edge straight to the bottom while keeping the orange stickers joined., gut: think-so (thinking: Since the orange colors are already touching, flipping that orange side straight down sends the white part to the bottom while staying on the orange center.)
Broadly (verdict it): That's it. Because orange already matched orange, flipping that face 180 degrees drops white into the white face while keeping the side color locked.

## Step 13: First Layer Corners (Fact: A white corner belongs directly between the two side centers that share its other two colors.)
Broadly (hunch): Where does a corner piece with white, red, and green stickers belong on the cube? Options: (1) Between the white, red, and green centers (2) Between the white, orange, and blue centers (3) Anywhere along the bottom yellow layer
Learner guessed: (1) Between the white, red, and green centers
Broadly (teaching): A corner with white, red, and green stickers sits exactly where the white, red, and green center faces meet. A white corner belongs directly between the two side centers that share its other two colors. Centers never move, so their colors set the only corner slot where all three stickers can match.
  - Check the corner's colors: Look at a corner piece with white, blue, and red stickers. It has three distinct colors that must each match a face.
  - Find the matching side centers: Scan the middle ring of the cube for the blue center and the red center sitting next to each other.
  - Identify the target slot: A white corner belongs directly between the two side centers that share its other two colors.
Broadly (check): You spot a corner piece with white, orange, and green stickers on the top layer. How do you find the exact bottom slot where it belongs?
  (1) Place it into any corner slot that still has an empty white spot facing the bottom layer. [wrong idea: Any open white corner slot works as long as the white sticker points down]
  (2) Find the orange center; the slot is any corner directly touching that orange face. [wrong idea: Aligning only one side color is enough to choose the slot]
  (3) Locate the orange center and the green center; the slot sits right between them on the white layer. [right]
Learner picked: (1) Place it into any corner slot that still has an empty white spot facing the bottom layer., gut: guessing (thinking: Since we're trying to solve the white layer, maybe you just put it in any open white spot on the bottom?)
Broadly (verdict notquite): White will land on the bottom, but the orange and green stickers will clash with the side centers. The corner only fits between the orange and green centers.
  [miss read as: wrong-idea, surface]

## Step 14: First Layer Corners (another go at the same Fact) (Fact: A white corner belongs directly between the two side centers that share its other two colors.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): Putting a white corner into any open spot on the bottom does make white face the bottom. But each corner piece has two other colors that have to line up with the sides, too. A white corner belongs directly between the two side centers that share its other two colors. Corners lock into fixed spots because all three of their colors must match the centers meeting at that spot.
  - The near miss: Picture a white-red-blue corner placed into the slot between the green and orange centers. The white sticker touches the bottom face, but its red and blue stickers clash with the green and orange centers around it.
  - The matched slot: Now move that same white-red-blue corner between the red and blue centers. Here, white touches the bottom, red meets the red center, and blue meets the blue center.
  - The rule: A white corner belongs directly between the two side centers that share its other two colors.
Broadly (check): A corner piece has white, red, and green stickers. If you put it in the bottom slot between the red and blue centers, what goes wrong?
  (1) The green sticker clashes with the blue side center beside it. [right]
  (2) The piece works fine because its red sticker still matches the red center. [wrong idea: Corners only need to match one side center.]
  (3) Nothing goes wrong as long as the white sticker points down to complete the bottom face. [wrong idea: Any open spot with white on the bottom solves the piece.]
Learner picked: (1) The green sticker clashes with the blue side center beside it., gut: think-so (thinking: The piece has green, so if you put it next to blue, those two colors won't match.)
Broadly (verdict it): That's it. A white corner belongs directly between the two side centers that share its other two colors.

## Step 15: First Layer Corners (Fact: With the target slot at the front-right bottom, the sequence R U R' U' inserts the corner from the top layer into its slot.)
Broadly (hunch): When a corner sits in the top layer above its slot on the front-right, what does the move R do first? Options: (1) It lifts the bottom slot up to meet the top layer (2) It twists the bottom white cross edges (3) It sends the corner piece straight to the back layer
Learner guessed: (3) It sends the corner piece straight to the back layer
Broadly (teaching): Turning R brings the right-side slot up into the top layer to meet the corner piece. With the target slot at the front-right bottom, the sequence R U R' U' inserts the corner from the top layer into its slot. R lifts the target slot into the top layer, U pairs the corner into it, and R' drops the slot back down before U' resets the top.
  - Lift the slot: Hold the cube so the corner's destination sits at the front-right bottom, directly under the piece on top. Turning R brings that bottom-right slot up into the top layer.
  - Pair and restore: Turn U to swing the corner into the lifted slot, then turn R' to pull the slot and its corner back down into the bottom layer.
  - The full four-move cycle: Finish with U' to restore the top layer.
Broadly (check): A corner piece sits in the top layer directly above its correct slot at the front-right bottom. What is the role of R' in the sequence R U R' U'?
  (1) It raises the opposite bottom-left slot so both corners can swap places. [wrong idea: Thinking R' lifts the opposite left corner instead]
  (2) It returns the right-hand slot back down into the bottom layer with the corner. [right]
  (3) It rotates the top layer counter-clockwise to line up the white sticker. [wrong idea: Thinking R' is the move that turns the top layer]
Learner picked: (3) It rotates the top layer counter-clockwise to line up the white sticker., gut: guessing (thinking: Since R usually means turning the right side toward me, maybe R' turns the top layer backward to line it up?)
Broadly (verdict notquite): R' turns the right face, not the top layer. U and U' are the moves that turn the top layer.
  [wrong idea: Thinking R' is the move that turns the top layer]
Broadly (contrast): If you hold the cube looking at the front face and perform the move R', which layer of the cube physically turns?
  (1) The right layer turns counter-clockwise. [right]
  (2) The top layer turns counter-clockwise.
  (3) The front layer turns counter-clockwise.
Learner picked: (1) The right layer turns counter-clockwise. (thinking: R stands for the right face, and the apostrophe means counter-clockwise, so the right layer turns counter-clockwise.)
Broadly (fix): The letter R always refers to the right face, while U turns the top face. Turning R' rotates the right layer counter-clockwise, leaving the top layer stationary. [wrong idea broke]
  [miss read as: slip]

## Step 16: First Layer Corners (another go at the same Fact) (Fact: With the target slot at the front-right bottom, the sequence R U R' U' inserts the corner from the top layer into its slot.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A corner piece sits directly above its target slot at the front-right bottom. What does turning R first achieve in R U R' U'?
  (1) It twists the top layer so the white sticker faces outward. [wrong idea: Thinking R aligns the top face colors before moving the slot]
  (2) It brings the bottom-right slot up into the top layer. [right]
  (3) It sends the corner piece down into the bottom layer right away. [wrong idea: Thinking R places the corner piece directly into the bottom layer immediately]
Learner picked: (2) It brings the bottom-right slot up into the top layer., gut: think-so (thinking: The text says turning R lifts the target slot up from the bottom right into the top layer to meet the corner.)
Broadly (verdict it): That's it. Turning R lifts the target slot up so the corner can join it.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: First, you look at the center pieces because they stay locked in place and tell you what color each side is. To solve the first layer, you put the four white edges around the yellow center on top like a daisy so you can line up each side color, and then turn that side 180 degrees to flip it down into a white cross on the bottom. Then you find the white corner pieces and match them up above the two side colors they belong between. Finally, you use moves like R U R' U' to lift the bottom slot up and drop the corner into its spot.
Broadly: You tied every piece together, from fixed centers setting the colors to aligning the cross and slotting corners with R U R' U'. You have the full logic to solve that first layer.
  [landed]

## Close
Broadly: You saw that every piece on the cube has exactly one home defined by the fixed centers, and short sequences let you bring the slot up to meet the piece without breaking what you already built. Solving the second layer starts by using that same idea to tuck side edge pieces into place between those matched centers.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 13,
      "note": "The hunch asks where a 'white, red, and green' piece belongs, making option 1 obvious simply by matching the same three color names: 'Between the white, red, and green centers'."
    }
  ],
  "echoAccepted": [],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 2,
      "note": "Broadly re-teaches fixed centers using the visual picture of a rigid internal six-armed spindle.",
      "newAngle": true
    },
    {
      "step": 4,
      "note": "Broadly re-teaches corner versus edge piece anatomy by contrasting three faces meeting at a corner tip with two faces meeting along a border.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly re-teaches move notation by contrasting moves in the same direction that accumulate with moves in opposite directions that cancel out.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly re-teaches 180-degree turns using a worked numerical example adding angles (0 + 180 = 180, 180 + 180 = 360).",
      "newAngle": true
    },
    {
      "step": 10,
      "note": "Broadly re-teaches the white cross staging area using the visual picture of a daisy with yellow center and white petals on top.",
      "newAngle": true
    },
    {
      "step": 12,
      "note": "Broadly re-teaches 180-degree cross insertion by contrasting turning a mismatched edge versus turning an aligned edge.",
      "newAngle": true
    },
    {
      "step": 14,
      "note": "Broadly re-teaches corner placement by contrasting a near-miss slot where side colors clash with a correctly matched slot.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly effectively supported a lost beginner by consistently pivoting to concrete analogies, worked numerical examples, and contrasting cases whenever a check failed. This patient scaffolding allowed the learner to independently and accurately explain the complete first-layer solution at the end."
}

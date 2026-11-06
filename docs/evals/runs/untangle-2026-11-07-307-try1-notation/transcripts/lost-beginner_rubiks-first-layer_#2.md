Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the faces of a standard cube? Options: (1) They swap places with each other around the core. (2) They rotate in place without changing their relative spots. (3) They shift over to corner slots as the layers turn.
  Learner chose: I don't know Thinking: I'm not really sure how the inside pieces work.
- Q: What makes the white cross completely solved? Options: (1) Four white edge pieces line up with white and with their side centers. (2) Four white edge stickers match the colors of all four top corners. (3) Four white edge stickers form a plus on the white face alone.
  Learner chose: I don't know Thinking: I really don't know much about Rubik's cubes yet, so I'm not sure what completely solves the cross.
- Q: How do you know a white corner piece is sitting in its correct destination? Options: (1) All three of its colors match the three centers around that corner. (2) Two of its side stickers line up with the corner piece beside it. (3) Its white sticker points in the same direction as the white center.
  Learner chose: I don't know Thinking: I really don't know, I've never solved a cube before.

## Route
1. Cube Pieces and Faces: The six center pieces never change positions relative to one another, so each center determines the true color of its face. [ungrounded]
2. Face Notation and Turns: Each face is named by its position: F for Front, B for Back, R for Right, L for Left, U for Up, and D for Down. [page 2, exact] | A plain letter means a clockwise turn, an apostrophe means counterclockwise, and the number 2 means a half turn. [page 3, exact]
3. The White Cross: A white edge piece is properly solved only when its white sticker touches the white center and its side sticker matches the side center. [page 3, exact] | Gathering white edges on the top yellow face allows you to match each side color to its center and turn that face 180 degrees to form the cross. [page 4, exact]
4. First Layer Corners: To insert a corner piece, place it on the top layer directly above its matching slot while keeping the white cross on the bottom. [page 3, exact] | When a corner's white sticker faces the right on the top layer, the sequence R U R' lifts the slot, inserts the corner, and restores the cross. [page 3, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] WCA 3x3 (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[3] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[4] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
- [1][2] Here are the findings gathered directly from standard, high-trust sources: the official **World Cube Association (WCA) Regulations**
- [3] Here are the findings gathered directly from standard, high-trust sources: the official **World Cube Association (WCA) Regulations**, the university guide **"How to Solve the Rubik's Cube" (Shelley Chang / Lucas Garron, Stanford University)**
- [4] Here are the findings gathered directly from standard, high-trust sources: the official **World Cube Association (WCA) Regulations**, the university guide **"How to Solve the Rubik's Cube" (Shelley Chang / Lucas Garron, Stanford University)**, and the official **Rubik’s Brand 3×3 Solve Guide**
- [2][3] *(Source: World Cube Association Competition Regulations, Article 12: Notation; Stanford University Guide)*
- [2] `F` (Front face)
- [2] `B` (Back face)
- [2] `R` (Right face)
- [2] `L` (Left face)
- [2] `U` (Upper face / Top)
- [2] `D` (Bottom / Down face)
- [3] A bare letter denotes turning that face 90 degrees clockwise with respect to the center of the cube
- [2][3] Denoted by an apostrophe (prime symbol): `F'`, `B'`, `R'`, `L'`, `U'`, `D'`
- [2][3] Denoted by the number 2: `F2`, `B2`, `R2`, `L2`, `U2`, `D2`
- [3][4] *(Sources: Shelley Chang / Lucas Garron, Stanford University Guide; Rubik's Official 3×3 Solve Guide)*
- [3][4] The standard beginner/layer-by-layer method divides solving the first layer into two main phases: solving the **First Layer Edges (The Cross)**, followed by solving the **First Layer Corners**
- [3] **Objective:** Solve all four white edge pieces, building a cross on the first layer
- [3] Each white edge piece has two colors: the white sticker, and an adjacent color sticker that must align with the matching center piece on the side faces
- [4] **The Daisy / Staging (Step 1):** Bring all four white edge pieces to the UP face (surrounding the yellow center)
- [4] *Action & State:* Turn the `U` face to create empty space so each incoming white edge can slide into place without kicking out previously placed edges
- [4] **The White Cross (Step 2):** Keep yellow on top
- [4] Match the side sticker of a white edge piece to its matching center piece by rotating the `U` layer
- [4] Rotate that front face 180 degrees (`F2`)
- [4] *Action & State:* This moves the matched white edge from the top face down to the bottom face, joining the white sticker to the white center while preserving side-center alignment
- [4] Repeat for all four white edge pieces until the white cross is completed on the bottom
- [3][4] **Orientation rule:** Once the cross is finished, keep the white cross on the bottom face (`D`) for the remainder of the solve
- [3][4] **Objective:** Complete the first layer by filling in all four corner pieces containing a white sticker into their correct positions between matching center pieces
- [3] Find a corner piece with a white sticker
- [3] If the target corner is on the top layer, rotate `U` until the corner is directly above the slot where it belongs (held at the `UFR` position: Upper-Front-Right)
- [3] Move sequence: `R U R'`
- [3] *State effect:* `R` raises the target bottom-right slot to the top layer; `U` inserts the corner into that slot; `R'` returns the slot back down into the first layer, correctly orienting the corner without disturbing the white cross edges
- [3] Move sequence: `F' U' F`
- [3] *State effect:* `F'` lifts the front-layer slot to the top layer; `U'` inserts the corner into the slot; `F` restores the cross and returns the corner to the bottom layer
- [3] Move sequence: `R U2 R'` or `F' U2 F`
- [3] *State effect:* Reorients the white sticker away from the top face to the side (Front or Right), reducing the puzzle state back to Case 1 or Case 2
- [3][4] Apply a trigger / extraction move (e.g., `R U R'` / Right Trigger) to displace that corner using an unsolved corner from the top layer
- [3][4] *State effect:* The white corner is ejected into the top layer, where it can now be positioned and solved using Cases 1, 2, or 3
- [3][4] Repeat these steps until all four corners are placed into the bottom layer, completing the entire first layer

## Step 1: Cube Pieces and Faces (Fact: The six center pieces never change positions relative to one another, so each center determines the true color of its face.)
Broadly (hunch): When you turn the sides of a standard Rubik's cube, what happens to the center pieces? Options: (1) They stay in the exact same spots relative to each other (2) They swap places with the corner pieces (3) They rotate around the outer rim of the cube
Learner guessed: (1) They stay in the exact same spots relative to each other
Broadly (teaching): You thought that the center pieces stay in the exact same spots relative to each other, and that is spot on. The six center pieces never change positions relative to one another, so each center determines the true color of its face. The six centers are bolted directly to a rigid internal core, so twisting any side only rotates a center in place without shifting it to another spot.
  - Look at the core: Inside the cube, a fixed six-way spindle holds all six center pieces together.
  - Turn a side: Twisting an outer layer spins the center piece on its screw, but cannot move it away from the other five centers.
  - Find the true side: Because each center piece never leaves its place, the sticker on the center piece tells you which color belongs on that entire side.
Broadly (check): A scrambled cube shows five blue stickers surrounding a red center piece. Which color belongs on that side when the cube is solved?
  (1) Blue, because most of the stickers currently on that side are blue. [wrong idea: the majority of stickers on a side determines its solved color]
  (2) Red, because the fixed center piece defines the color of that side. [right]
  (3) Whichever color you choose first, because any side can become any color. [wrong idea: colors can be freely chosen for any side when solving]
Learner picked: (1) Blue, because most of the stickers currently on that side are blue., gut: guessing (thinking: There are already five blue ones there, so it seems like that side is basically blue.)
Broadly (verdict notquite): The outer stickers move around freely. The stationary center piece defines the side instead.
  [wrong idea: the majority of stickers on a side determines its solved color]
Broadly (contrast): A side of the cube has eight green stickers and one yellow center piece. What color must that side be when completely solved?
  (1) Green, matching the eight outer stickers
  (2) Either green or yellow, depending on your choice
  (3) Yellow, matching the single center piece [right]
Learner picked: (3) Yellow, matching the single center piece (thinking: You just said the center piece never moves and defines the side, so it has to be yellow even with eight green ones.)
Broadly (fix): Outer stickers move freely around the cube, so having eight green pieces there is just a temporary scramble. The center piece never moves, which forces that side to end up yellow. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Pieces and Faces (another go at the same Fact) (Fact: The six center pieces never change positions relative to one another, so each center determines the true color of its face.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You want to find which side of a scrambled cube should become the orange side when solved. How can you find it right away?
  (1) Count the face that already has the highest number of orange stickers. [wrong idea: the majority of stickers on a face tells you its solved color]
  (2) Look for the corner piece that has an orange sticker. [wrong idea: corner pieces determine the side because they show three colors at once]
  (3) Find the side with the orange center piece. [right]
Learner picked: (3) Find the side with the orange center piece., gut: sure (thinking: Since the center never moves and tells you the color, you just look for the orange center.)
Broadly (verdict it): Center pieces never swap places with each other. The orange center tells you that whole face must end up orange.

## Step 3: Face Notation and Turns (Fact: Each face is named by its position: F for Front, B for Back, R for Right, L for Left, U for Up, and D for Down.)
Broadly (hunch): What face does the letter U stand for in cube notation? Options: (1) Under face (2) Up face (3) Unsolved face
Learner guessed: (2) Up face
Broadly (teaching): You thought U stands for the Up face, and that is spot on. Each face is named by its position: F for Front, B for Back, R for Right, L for Left, U for Up, and D for Down. Naming faces by their position relative to your eyes keeps every move clear no matter what colors you look at.
  - Hold the cube in your hands: Hold the cube straight in front of you so one side faces your chest and another points toward the ceiling.
  - Label the six positions: The side facing your chest is Front (F), and the opposite side hidden from you is Back (B). The side to your right hand is Right (R), the side to your left hand is Left (L), the ceiling side is Up (U), and the table side is Down (D).
  - Position names the letter: Each face is named by its position: F for Front, B for Back, R for Right, L for Left, U for Up, and D for Down.
Broadly (check): You hold a cube with the green center facing you and the white center pointing at the ceiling. Which face does the yellow center belong to if it points directly at the table?
  (1) The Down face, because it points straight toward the floor. [right]
  (2) The Front face, because that is the side resting on the table. [wrong idea: Confusing Front and Down]
  (3) The Back face, because yellow is opposite to white. [wrong idea: Faces are tied to specific colors rather than relative viewing positions]
Learner picked: (3) The Back face, because yellow is opposite to white., gut: guessing (thinking: White is on top so yellow must be the back side since it's the opposite color.)
Broadly (verdict notquite): The face pointing directly at the table is the Down face. Back is the face pointing away from your chest.
  [miss read as: wrong-idea, surface]

## Step 4: Face Notation and Turns (another go at the same Fact) (Fact: Each face is named by its position: F for Front, B for Back, R for Right, L for Left, U for Up, and D for Down.)
Broadly (re-teach, angle: picture)
Broadly (teaching): You noticed yellow sits directly opposite white, which is completely right on the cube. But the name we give that side comes from where it points in your hands, not from being opposite. Each face is named by its position: F for Front, B for Back, R for Right, L for Left, U for Up, and D for Down. Face letters describe spatial directions from your viewpoint: Front faces you, Back is behind, Left and Right are the sides, Up points toward the ceiling, and Down points toward the floor.
  - Picture the vertical axis: Look straight at the cube: the top face looking up at the ceiling is Up (U), and the bottom face looking down toward the floor is Down (D).
  - Picture the front-to-back axis: The face looking right at your eyes is Front (F), and the opposite side facing straight away behind it is Back (B).
  - Picture the horizontal axis: The face nearest your left hand is Left (L), and the face nearest your right hand is Right (R).
Broadly: The hands-on part didn't build, so here it is in words. [interactive dropped: teachingcheck: The figure leaks the answer to the check by showing R to the right of F. The interactive does not let the learner make any move or interact with any controls.]
Broadly (check): You hold a cube with the red center facing your eyes and the white center facing the ceiling. What letter names the face looking directly at your right hand?
  (1) L, because it sits across from your dominant hand. [wrong idea: The learner confuses left and right viewpoints.]
  (2) R, because it sits at your right hand's position. [right]
  (3) B, because it is on the side facing away from the front center. [wrong idea: The learner confuses horizontal sides with front or back.]
Learner picked: (2) R, because it sits at your right hand's position., gut: think-so (thinking: The face on the right hand side must be R for Right.)
Broadly (verdict it): That's it. The position on your right side is always named R.

## Step 5: Face Notation and Turns (Fact: A plain letter means a clockwise turn, an apostrophe means counterclockwise, and the number 2 means a half turn.)
Broadly (hunch): What does a letter with an apostrophe, like R', mean you should do? Options: (1) Turn that face counterclockwise (2) Turn that face twice (3) Turn that face clockwise
Learner guessed: I don't know
Broadly (teaching): A letter with an apostrophe tells you to turn that face in reverse, moving it counterclockwise. A plain letter means a clockwise turn, an apostrophe means counterclockwise, and the number 2 means a half turn. The symbols tell you whether to turn a face like a clock face, in reverse, or twice as far.
  - Look at the Right face: Imagine looking straight at the Right face like a wall clock. Turning it in the direction the clock hands travel is R.
  - Add the apostrophe or the number 2: Turning that same face backwards against the clock hands is R'. Turning it two quarter-turns—180 degrees—is R2.
  - Apply the rule across all faces: A plain letter means a clockwise turn, an apostrophe means counterclockwise, and the number 2 means a half turn.
Broadly (check): A solving guide tells you to make the turn F2, and then on the next step tells you to make the turn F'. How do those two turns compare?
  (1) F2 turns the Front face clockwise once, while F' turns it two quarter turns. [wrong idea: Thinking 2 means clockwise and apostrophe means two quarter turns]
  (2) F2 turns the Front face a half turn, while F' turns the Front face counterclockwise. [right]
  (3) F2 turns the Front face counterclockwise twice, while F' turns it counterclockwise once. [wrong idea: Confusing 2 with two counterclockwise turns or assuming apostrophe means two turns]
Learner picked: (3) F2 turns the Front face counterclockwise twice, while F' turns it counterclockwise once., gut: guessing (thinking: The 2 probably means doing it twice, and since both have symbols maybe they're both going backwards or counterclockwise.)
Broadly (verdict notquite): The number 2 indicates a half turn rather than a counterclockwise direction. A plain 2 turns the face 180 degrees, while F' turns it counterclockwise once.
  [miss read as: wrong-idea, surface]

## Step 6: Face Notation and Turns (another go at the same Fact) (Fact: A plain letter means a clockwise turn, an apostrophe means counterclockwise, and the number 2 means a half turn.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): It is easy to wonder if any extra mark means turning backward. An apostrophe and the number 2 actually tell you two completely different things about the turn. A plain letter means a clockwise turn, an apostrophe means counterclockwise, and the number 2 means a half turn. The apostrophe specifies the direction of the turn, while the number 2 specifies the amount of the turn.
  - Case 1: Changing the direction: Look at a single quarter-turn: U turns the Up face clockwise, but adding an apostrophe makes U', which turns that same face counterclockwise.
  - Case 2: Changing the amount: Now look at a half turn: U2 does not reverse direction into counterclockwise, but simply tells you to turn the Up face a full half turn.
  - The single difference: Only the apostrophe reverses the direction to counterclockwise; the number 2 only means a half turn.
Broadly (check): A move list asks you to execute L and then L2. How does the turn L2 differ from the turn L?
  (1) L2 turns two different side faces at the same time instead of just the Left face. [wrong idea: The number 2 indicates two separate faces moving together]
  (2) L2 turns the Left face counterclockwise instead of clockwise. [wrong idea: Symbols always flip the turn to counterclockwise]
  (3) L2 turns the Left face a half turn instead of a single quarter turn. [right]
Learner picked: (3) L2 turns the Left face a half turn instead of a single quarter turn., gut: think-so (thinking: The 2 means doing a half turn instead of one turn.)
Broadly (verdict it): That's it. A plain letter is a single quarter turn clockwise, and the number 2 means a half turn.

## Step 7: The White Cross (Fact: A white edge piece is properly solved only when its white sticker touches the white center and its side sticker matches the side center.)
Broadly (hunch): What must line up for a white edge piece on the cross to be completely correct? Options: (1) Only the white sticker needs to touch the white center (2) Both the white sticker and the side sticker must match their centers (3) The edge must sit between two white corners
Learner guessed: (2) Both the white sticker and the side sticker must match their centers
Broadly (teaching): Both the white sticker and the side sticker must indeed match their centers for the piece to be in its true place. A white edge piece is properly solved only when its white sticker touches the white center and its side sticker matches the side center. Each edge piece has two distinct stickers that belong between two specific center colors.
  - A specific piece: Picture the white-blue edge piece sitting with its white sticker touching the white center, but its other sticker touching the red center instead of the blue center.
  - Why one match fails: That piece looks white on the white face, but it blocks the red face from ever matching its own edge correctly.
  - The full rule: A white edge piece is properly solved only when its white sticker touches the white center and its side sticker matches the side center.
Broadly (check): A cube has all four white edges touching the white center, forming a white plus sign. On the front, the green edge sticker touches the orange center. What does this mean for that edge?
  (1) The edge is not solved because its side sticker does not match the side center. [right]
  (2) The edge is already solved because its white sticker sits correctly on the white face. [wrong idea: White matching the white face is sufficient for the edge to be solved]
  (3) The edge is solved as long as the neighboring corner pieces match the green color. [wrong idea: Edges only depend on corner alignment rather than side centers]
Learner picked: (2) The edge is already solved because its white sticker sits correctly on the white face., gut: guessing (thinking: It already made the white plus sign on the white face, so that edge seems solved there.)
Broadly (verdict notquite): Having white on the white face is only half the piece. The side sticker must also match its center for the edge to be solved.
  [miss read as: wrong-idea, surface]

## Step 8: The White Cross (another go at the same Fact) (Fact: A white edge piece is properly solved only when its white sticker touches the white center and its side sticker matches the side center.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): Making the white plus sign on the white face seems like the whole job at first glance. But looking only at the white face misses where that piece actually has to live on the rest of the cube. A white edge piece is properly solved only when its white sticker touches the white center and its side sticker matches the side center. Every edge piece belongs to two faces at once, so matching only one center leaves it in the wrong slot.
  - Case 1: the near miss: Picture a white-red edge piece on the white face, but sitting next to the green center. The white face shows a neat plus sign, but the red sticker clashes with green, so the red face cannot be solved.
  - Case 2: the true match: Now picture that same white-red edge piece sitting between the white center and the red center. White meets white, and red meets red.
  - The single difference: Only the second piece connects cleanly to both of its colored faces at the same time.
Broadly (check): A cube shows a complete white plus sign around the white center. Looking at the blue face, the blue center touches an edge with an orange sticker. Why must that edge still move?
  (1) The edge is in the wrong place because its side sticker does not match the blue center. [right]
  (2) The edge is already in the right spot because its white sticker aligns with the white center. [wrong idea: Matching the white center is enough to solve an edge]
Learner picked: (1) The edge is in the wrong place because its side sticker does not match the blue center., gut: think-so (thinking: The blue center is touching an orange sticker, so the colors on the side don't match up.)
Broadly (verdict it): That's it. An edge connects two faces, so both of its stickers must match their centers.

## Step 9: The White Cross (Fact: Gathering white edges on the top yellow face allows you to match each side color to its center and turn that face 180 degrees to form the cross.)
Broadly (hunch): Once a white edge on the yellow top face matches its side center, how far do you turn that face to send it home? Options: (1) A quarter turn (90 degrees) (2) A half turn (180 degrees) (3) A full turn (360 degrees)
Learner guessed: I don't know
Broadly (teaching): Turning that side face 180 degrees sends the white edge directly to the white center opposite it. Gathering white edges on the top yellow face allows you to match each side color to its center and turn that face 180 degrees to form the cross. Yellow sits directly opposite white, so a half turn swings an aligned edge from top to bottom to form the cross.
  - Park on top: Bring a white-and-red edge up so its white sticker sits around the top yellow center.
  - Align the side: Turn the top layer until the red sticker lines up flush with the red side center.
  - Swing home: Turn the red face 180 degrees so the white sticker meets the bottom white center, fully locking that edge in place.
Broadly (check): A white-and-blue edge sits on the top yellow layer. Why must you match its blue sticker to the blue center before turning that face 180 degrees?
  (1) Because turning that face swings the edge directly into place beside both matching centers at once. [right]
  (2) Because a 180-degree turn swaps the side color of the edge piece. [wrong idea: Turning 180 degrees changes which color the edge touches on the side]
  (3) Because the white sticker aligns to the white center independently of the side center. [wrong idea: White center alignment happens independently of the side center]
Learner picked: (3) Because the white sticker aligns to the white center independently of the side center., gut: guessing (thinking: I guess white goes to white on its own, so maybe the side color is separate somehow.)
Broadly (verdict notquite): A half turn always lands the white sticker on the bottom white face regardless of the side color. You match the side center first so both stickers are solved at once.
  [miss read as: wrong-idea, surface]

## Step 10: The White Cross (another go at the same Fact) (Fact: Gathering white edges on the top yellow face allows you to match each side color to its center and turn that face 180 degrees to form the cross.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): It is easy to picture the white sticker landing on the white center all by itself. But because both colors sit on the very same piece, the side sticker and the white sticker move together as one unit. Gathering white edges on the top yellow face allows you to match each side color to its center and turn that face 180 degrees to form the cross. Turning a matched face 180 degrees carries both stickers together so the side color stays matched while the white sticker lands on the white center.
  - The unmatched turn: Picture a white edge piece on the top yellow face whose side color does not match the side center below it. If you turn that face 180 degrees, the white sticker reaches the white center, but the side sticker lands beside the wrong center.
  - The matched turn: Now picture lining up that side color with its matching center first. When you turn that face 180 degrees, the side color stays locked to its center while the white sticker swings directly down to meet the white center.
  - Two stickers, one piece: A single edge piece holds both colors at once, so matching the side color first is what ensures both centers match after the turn.
Broadly (check): What happens if you turn a face 180 degrees to put a white edge into the cross before matching its side color to its center?
  (1) The white sticker fails to reach the white center until the side color is aligned. [wrong idea: The white sticker cannot reach the bottom at all]
  (2) The side color matches its side center automatically as soon as the white sticker reaches the white center. [wrong idea: White center alignment fixes the side center automatically]
  (3) The white sticker reaches the white center, but the side color fails to match its side center. [right]
Learner picked: (3) The white sticker reaches the white center, but the side color fails to match its side center., gut: think-so (thinking: If you don't match the side first, turning it upside down still puts the white on white, but the side ends up next to the wrong center.)
Broadly (verdict it): That is it. The turn swings the white sticker down, but leaving the side color unmatched leaves the edge unsolved.

## Step 11: First Layer Corners (Fact: To insert a corner piece, place it on the top layer directly above its matching slot while keeping the white cross on the bottom.)
Broadly (hunch): Where do you hold the white cross while solving the first layer corners? Options: (1) On the bottom face (2) On the top face (3) On the right face
Learner guessed: I don't know
Broadly (teaching): Holding the white cross on the bottom keeps your solved pieces safe while you work on the corners. To insert a corner piece, place it on the top layer directly above its matching slot while keeping the white cross on the bottom. Positioning the target slot beneath the piece lets you move it directly into place without disturbing the rest of the cross.
  - Hold the cross down: Turn the cube so the solved white cross sits on the bottom face, with yellow on top.
  - Spot the target slot: Find a corner piece with white, red, and green; its target slot sits at the bottom between the white, red, and green centers.
  - Line up the piece: Turn the top layer until that white-red-green corner sits directly above the slot between the red and green centers.
  - The setup rule: To insert any corner piece, you place it on the top layer directly above its matching slot while keeping the white cross on the bottom.
Broadly (check): You hold the white cross on the bottom, with orange on your front face and blue on your right. Where should a white-orange-blue corner piece sit before you insert it?
  (1) On the top layer, directly above the corner between the orange and blue centers. [right]
  (2) On the bottom layer, between the orange center and the green center. [wrong idea: Thinking the corner piece should already be placed on the bottom layer beside its slot before insertion]
  (3) On the top layer, directly above the corner between the red and green centers. [wrong idea: Thinking any position on the top layer works regardless of the side centers below it]
Learner picked: (2) On the bottom layer, between the orange center and the green center., gut: guessing (thinking: Since we are putting it into the bottom layer with the cross, maybe it needs to be on the bottom layer first.)
Broadly (verdict notquite): Placing it on the bottom puts it in the wrong layer and risks breaking your white cross. It belongs on the top layer directly above its target slot.
  [wrong idea: Thinking the corner piece should already be placed on the bottom layer beside its slot before insertion]
Broadly (contrast): The white cross is solved on the bottom. If you move a corner piece onto the bottom layer to get it next to its slot, what happens to the white cross?
  (1) A piece from the white cross gets kicked out of place. [right]
  (2) The white cross pieces flip their colors upside down.
  (3) The white cross stays complete while the corner slides into position.
Learner picked: (1) A piece from the white cross gets kicked out of place. (thinking: You just said moving things around on the bottom risks breaking the white cross, so a piece probably gets kicked out.)
Broadly (fix): Moving a corner piece along the bottom forces you to turn a face with a solved white cross edge, breaking that edge. Keeping the corner on the top layer lets you drop it in without disrupting the cross. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 12: First Layer Corners (another go at the same Fact) (Fact: To insert a corner piece, place it on the top layer directly above its matching slot while keeping the white cross on the bottom.)
Broadly (re-teach)
Broadly (fresh check, same teaching): The white cross is on the bottom. You need to insert the white-red-blue corner piece into the slot between the red and blue centers. Where must that corner sit before insertion?
  (1) On the top layer, directly above the red and blue centers. [right]
  (2) On the top layer, directly above any pair of side centers. [wrong idea: Thinking the corner can sit above any center colors on the top layer]
  (3) On the bottom layer, right next to the red and blue centers. [wrong idea: Thinking the corner should be set up on the bottom layer to be near the slot]
Learner picked: (1) On the top layer, directly above the red and blue centers., gut: think-so (thinking: You said to keep it on the top layer right above where it needs to go, so directly above the red and blue centers.)
Broadly (verdict it): That's it. Keeping the corner on the top layer right over its slot lets you insert it without breaking the cross on the bottom.

## Step 13: First Layer Corners (Fact: When a corner's white sticker faces the right on the top layer, the sequence R U R' lifts the slot, inserts the corner, and restores the cross.)
Broadly (hunch): What does the first turn R do in the insertion sequence R U R'? Options: (1) It lifts the target bottom slot up to the top layer (2) It rotates the yellow center piece (3) It moves the corner piece directly to the back face
Learner guessed: I don't know
Broadly (teaching): Turning R brings the bottom-right target slot up into the top layer to meet your waiting corner. When a corner's white sticker faces the right on the top layer, the sequence R U R' lifts the slot, inserts the corner, and restores the cross. Moving R brings the bottom slot up to the top layer, U pairs the corner into it, and R' brings the pair back down into the cross.
  - Lift the slot: Picture a corner on the top layer right above its slot, with its white sticker pointing to the right. Turning R lifts the bottom-right slot up into the top layer.
  - Pair the corner: Turning U rotates the top layer clockwise, snapping the white corner piece directly into that lifted slot.
  - Restore the cross: Turning R' brings the slot and the newly inserted corner back down to the bottom layer, leaving the white cross intact.
Broadly (check): Suppose you complete the turns R and U to connect the corner piece, but you forget the final turn R'. What is left unresolved?
  (1) The corner piece fails to pair with the slot in the top layer. [wrong idea: Thinking the corner is not connected to the slot yet]
  (2) The entire cube remains solved because U completed the insertion. [wrong idea: Thinking the cross stays intact throughout the entire sequence]
  (3) The slot and its white cross edge remain stranded in the top layer. [right]
Learner picked: (1) The corner piece fails to pair with the slot in the top layer., gut: guessing (thinking: If you don't do the last move, maybe the corner just doesn't get connected or paired properly.)
Broadly (verdict notquite): Not quite. The turn U already snapped the corner piece into the slot.
  [wrong idea: Thinking the corner is not connected to the slot yet]
Broadly (contrast): You do the turn R to lift the slot, and then you do the turn U. Where is the corner piece sitting right after the turn U?
  (1) Locked into the bottom layer
  (2) Joined with the slot in the top layer [right]
  (3) Separated from the slot in the top layer
Learner picked: (2) Joined with the slot in the top layer (thinking: You just said U snaps the corner into the slot right on the top layer, so it's joined with the slot up there.)
Broadly (fix): The turn U connects the corner directly into the lifted slot right in the top layer. The only job left for R' is to bring that joined pair back down to the bottom layer to restore the cross. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 14: First Layer Corners (another go at the same Fact) (Fact: When a corner's white sticker faces the right on the top layer, the sequence R U R' lifts the slot, inserts the corner, and restores the cross.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A corner piece is on the top layer with its white sticker facing right. Why must you finish the sequence with R' after turning R and U?
  (1) To pair the corner piece with the slot in the top layer. [wrong idea: Thinking R' is needed to pair the corner with its slot]
  (2) To rotate the top layer so the corner matches the side centers. [wrong idea: Thinking R' rotates the top layer to line up centers]
  (3) To put the paired slot back into the bottom layer and fix the cross. [right]
Learner picked: (3) To put the paired slot back into the bottom layer and fix the cross., gut: think-so (thinking: The explanation just said R' brings the joined pair back down to the bottom layer to restore the cross.)
Broadly (verdict it): That's it. R' brings the paired corner down into place and restores the white cross.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: First, the center pieces show what color each side is because they don't move. You make the white cross on the bottom by putting white edges on the top yellow side, lining up their side colors with the matching centers, and turning that face a half turn. Then to solve the corners, you keep the white cross on the bottom, put the corner piece on top right above where it belongs, and use moves like R U R' to lift the spot up, slide the corner in, and put it back down.
Broadly: You connected how fixed centers define the colors, how to drop aligned edges from the yellow top into the white cross, and how positioning and R U R' slot each corner home. You have completely built the whole first layer.
  [landed]

## Close
Broadly: You saw that every turn that lifts a piece to connect it must be reversed to protect the cross below. Solving the second layer starts by using that exact same pull-and-restore rhythm to slot the middle edges without breaking the bottom layer.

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
      "note": "Broadly re-taught face notation using a mental picture of spatial axes after the learner confused the table-facing side with the back face.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly re-taught move notations using contrasting cases to distinguish turn direction from turn amount after the learner thought F2 meant two counterclockwise turns.",
      "newAngle": true
    },
    {
      "step": 8,
      "note": "Broadly re-taught the white cross requirements by contrasting a near miss with a true match after the learner assumed a white sticker touching the white center was sufficient.",
      "newAngle": true
    },
    {
      "step": 10,
      "note": "Broadly re-taught the 180-degree turn technique using contrasting cases of matched versus unmatched turns after the learner thought white aligns independently of side colors.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly adapted well to the lost beginner by addressing misinterpretations with contrasting cases and spatial visualizations. These concrete explanations guided the learner to a complete understanding of solving the first layer."
}

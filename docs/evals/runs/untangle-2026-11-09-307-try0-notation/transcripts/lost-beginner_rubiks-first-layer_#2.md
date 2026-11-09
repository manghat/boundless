Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: How do you know what color a face should be when fully solved? Options: (1) By checking the color of the single center square on that face. (2) By counting whichever color currently covers the most squares on that face. (3) By looking at the corner square you decide to solve first.
  Learner chose: I don't know Thinking: I really don't know much about how Rubik's cubes work.
- Q: What direction do you turn the right face when you see the move R'? Options: (1) A half turn clockwise looking straight at the right face. (2) A quarter turn clockwise looking straight at the left face. (3) A quarter turn counterclockwise looking straight at the right face.
  Learner chose: I don't know Thinking: I know R means turning the right side towards me, but I have no idea what the little apostrophe mark means here.
- Q: A white edge piece sits beside the white center, but its side color does not match the adjacent center. What describes this piece? Options: (1) It is completely solved because all white stickers belong on the white face. (2) It is in the wrong position and must be moved to match its side center. (3) It is solved once you twist the side center in place to match the edge.
  Learner chose: I don't know Thinking: I'm not sure, I'd guess having white on the white side might be enough, but honestly I don't know.
- Q: Where must a corner piece with white, blue, and red stickers go to be solved in the first layer? Options: (1) Between the white and red centers, regardless of what the other neighboring center is. (2) Directly between the white, blue, and red center pieces. (3) In any corner slot touching the white center as long as white points upward.
  Learner chose: I don't know Thinking: I really don't know how the pieces are supposed to line up.

## Route
1. Cube Anatomy and Centers: Each center piece has one color and never moves relative to the other centers, setting the final color of that entire face. [page 3]
2. Move Notation Basics: A single face letter means turn that face ninety degrees clockwise, while an apostrophe after the letter means turn it counter-clockwise. [page 3, exact] | A number two after a face letter means turn that face one hundred eighty degrees. [page 3, exact]
3. The White Cross: A white cross edge is correctly solved only when its non-white sticker matches the center piece on the side face. [page 3, exact] | Matching an edge piece's side color to its side center and turning that face one hundred eighty degrees puts it into the white cross. [page 3, exact]
4. Right Face Turn Direction (detour): Turning the right face clockwise rotates the right side upward and away from you when looking at the front of the cube. [page 3, exact]
5. First Layer Corners: A corner piece must be positioned directly above the target slot between its two matching side centers before inserting it into the first layer. [page 3, exact] | The move sequence R U R' inserts a corner from the top-front-right position when its white sticker faces right. [page 3, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] WCA Regulations - January 2026 | World Cube Association (https://www.worldcubeassociation.org/posts/wca-regulations-january-2026)
[3] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[4] iitm.ac.in (https://www.cse.iitm.ac.in/~kalyantv/pdf/Rubix_cube_solution.pdf)
[5] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[6] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
- [1] **World Cube Association (WCA) Regulations (Article 12: Notation)**
- [2] *Authority:* International governing body for twisty puzzle competitions
- [3] **"How to Solve the Rubik's Cube" Guide by Shelley Chang / Lucas Garron (Stanford/Garron WCA Reference Guide)**
- [4][5] **The Official Rubik's 3×3 Solution Guide (Rubik's / IIT Madras Reference Archive)**
- [3] **`F`** = Front face
- [3][6] **`U`** = Up (top) face
- [3] **Letter alone (e.g., `F`, `R`, `U`):** Rotate that face 90 degrees clockwise relative to looking directly at the face
- [3] **Letter with apostrophe/prime (e.g., `F'`, `R'`, `U'`):** Rotate that face 90 degrees counter-clockwise
- [3] **Letter with number 2 (e.g., `F2`, `R2`, `U2`):** Rotate that face 180 degrees (two 90-degree turns)
- [3] The standard layer-by-layer method divides Layer 1 into two sequential steps: **Part 1: The White Cross (Edges)** and **Part 2: The First Layer Corners**
- [3] **Goal:** Position and orient the four white edge pieces around the white center piece so that the second color on each white edge piece matches its adjacent side center piece
- [3] **Locate an edge piece** containing white
- [3] *Direct state change:* Rotating a matched face 180 degrees (e.g., `F2`) places the white sticker adjacent to the white center without disturbing other properly placed edges, keeping the lateral color aligned with the front center
- [3] **Post-condition for Cross:** The bottom face contains a white cross with all four edge side-stickers matching the blue, red, green, and orange center pieces
- [3][6] Keep the completed white cross on the bottom (`D`) face for the corner stage
- [3] **Goal:** Position and orient all four corner pieces containing white into their correct locations between their matching center colors
- [3] Find a corner piece with a white sticker on the top (`U`) layer
- [3] Turn `U` until that corner is positioned directly above its intended target slot (the slot between the two centers matching the corner's other two colors, at the `UFR`—Up-Front-Right position)
- [3] *Command sequence:* **`R U R'`**
- [3] *State change:* `R` lifts the target corner slot to the top layer; `U` pairs the corner with the edge; `R'` pulls both down into the `DFR` bottom layer; `U'` resets the top layer
- [3] *Command sequence:* **`F' U' F`** (or via top layer: **`U R U' R'`**)
- [3] *State change:* `F'` lifts the slot up laterally; `U'` inserts the corner into the slot; `F` drops the solved corner into the bottom layer without breaking the existing cross
- [3] *Command sequence:* **`R U2 R'`** (followed by repositioning) or repeating **`R U R' U'`** three times
- [3] *State change:* `R U2 R'` twists the orientation of the corner piece so that the white sticker now faces the side (reducing the state to Case 1 or Case 2)
- [3] Hold the trapped piece at the front-right slot (`DFR`) and execute **`R U R'`**
- [3] *State change:* `R` lifts the piece out of the bottom slot; `U` moves it onto the top layer; `R'` restores the white cross piece on the bottom
- [3] Then proceed with Step 1 and 2
- [3] **Post-condition for Layer 1:** Repeat for all 4 corners
- [3][5] The entire white face is fully solved and the adjacent row of stickers around all four side faces (F, R, B, L) match their respective center pieces, forming small "T" shapes

## Step 1: Cube Anatomy and Centers (Fact: Each center piece has one color and never moves relative to the other centers, setting the final color of that entire face.)
Broadly (hunch): When solving a Rubik's cube, how do you know which color belongs on a given face? Options: (1) The center piece determines the face color (2) The corner pieces set the face color (3) You choose any color you want for each face
Learner guessed: (1) The center piece determines the face color
Broadly (teaching): You might wonder why the center piece determines the face color. Each center piece has one color and never moves relative to the other centers, setting the final color of that entire face. The six center pieces are physically attached to an internal core that keeps them permanently locked in place with each other.
  - Look at the white center: Find the square directly in the middle of a face with a single white sticker. Turn the layers around it, and notice that this middle square stays in place while edges and corners travel around it.
  - Compare all six centers: No matter how much you scramble the cube, the white center always stays directly opposite the yellow center, and the other four centers never swap their relative positions either.
  - The core rule: Each center piece has one color and never moves relative to the other centers, setting the final color of that entire face.
Broadly (check): A scrambled cube has six green stickers surrounding a red center piece. When the cube is fully solved, what color will that face be?
  (1) Red, because the center piece never changes position and defines the face. [right]
  (2) Any color the solver chooses, because any face can be solved to any color. [wrong idea: The solver chooses which face becomes which color freely]
  (3) Green, because most of the stickers already sitting on that side are green. [wrong idea: Majority sticker color dictates the solved face]
Learner picked: (3) Green, because most of the stickers already sitting on that side are green., gut: guessing (thinking: Since there are already six green stickers there, it feels like that side is already mostly green so it should just end up green.)
Broadly (verdict notquite): Surrounding stickers move freely during turns, so having mostly green stickers there now is temporary. The red center never moves, so that face must become red.
  [wrong idea: Majority sticker color dictates the solved face]
Broadly (contrast): A face has eight blue stickers around a yellow center piece. When the cube is fully solved, what color will that face be?
  (1) Yellow [right]
  (2) Blue
  (3) White
Learner picked: (1) Yellow (thinking: You just said the center piece can't move and defines the whole face, so if the center is yellow, it has to be yellow.)
Broadly (fix): The eight surrounding blue pieces will travel to other faces as you turn the layers. The yellow center piece cannot move, so the whole face must become yellow. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy and Centers (another go at the same Fact) (Fact: Each center piece has one color and never moves relative to the other centers, setting the final color of that entire face.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A scrambled cube has an orange center piece. When the cube is solved, why must that entire face be orange?
  (1) The person solving the cube chooses which color goes on each face. [wrong idea: The solver chooses which face gets which color during solving]
  (2) The outer pieces get moved to lock the center piece into their color. [wrong idea: The outer pieces dictate where the center ends up]
  (3) The center piece never moves, so all pieces on that side must match it. [right]
Learner picked: (3) The center piece never moves, so all pieces on that side must match it., gut: sure (thinking: The center piece stays in place and doesn't move, so the rest of the pieces have to match the orange center.)
Broadly (verdict it): That's it. Because the center piece cannot move relative to the other centers, it fixes the color for that entire face.

## Step 3: Move Notation Basics (Fact: A single face letter means turn that face ninety degrees clockwise, while an apostrophe after the letter means turn it counter-clockwise.)
Broadly (hunch): What does an apostrophe mark mean when added to a move letter like R'? Options: (1) Turn ninety degrees counter-clockwise (2) Turn ninety degrees clockwise (3) Turn one hundred eighty degrees
Learner guessed: (1) Turn ninety degrees counter-clockwise
Broadly (teaching): An apostrophe mark added to a move letter like R' means you turn that face ninety degrees counter-clockwise. A single face letter means turn that face ninety degrees clockwise, while an apostrophe after the letter means turn it counter-clockwise. The letter identifies which face to turn, and the apostrophe reverses that face's default clockwise direction.
  - Look at a single face directly: Imagine looking straight at the front face F as if it were the face of an ordinary wall clock.
  - Read a letter without a mark: When you see just F, turn that face ninety degrees clockwise, following the normal sweep of clock hands.
  - Read a letter with an apostrophe: When you see F', the apostrophe tells you to turn that face ninety degrees counter-clockwise instead.
  - Apply the rule to every face: Every single face letter means turn ninety degrees clockwise, and adding an apostrophe means turn ninety degrees counter-clockwise.
Broadly (check): If you look straight at the top face and carry out the move U, which way does that face turn?
  (1) Ninety degrees counter-clockwise, because a plain letter reverses the default direction. [wrong idea: Thinking letters without marks turn counter-clockwise]
  (2) Ninety degrees clockwise, because a plain face letter always represents a clockwise turn. [right]
  (3) One hundred eighty degrees clockwise, because single letters indicate a half turn of the face. [wrong idea: Confusing a letter move with a half turn]
Learner picked: (1) Ninety degrees counter-clockwise, because a plain letter reverses the default direction., gut: guessing (thinking: Wait, I get confused with the letters and clocks. Maybe the plain letter was the reverse turn?)
Broadly (verdict notquite): A letter by itself never reverses the direction. An apostrophe is what signals a counter-clockwise turn.
  [miss read as: wrong-idea, surface]

## Step 4: Move Notation Basics (another go at the same Fact) (Fact: A single face letter means turn that face ninety degrees clockwise, while an apostrophe after the letter means turn it counter-clockwise.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): You wondered if the plain letter was the reverse turn. A letter by itself actually means the normal forward turn, like clock hands moving. A single face letter means turn that face ninety degrees clockwise, while an apostrophe after the letter means turn it counter-clockwise. The plain letter sets the default direction as clockwise, and the apostrophe acts as the modifier that reverses it to counter-clockwise.
  - Compare the two notation marks side by side: Look directly at any face: a turn can only go with the clock or against it.
  - Case 1: The letter stands alone: When you see F with nothing attached, you follow standard clock hands: ninety degrees clockwise.
  - Case 2: The apostrophe is added: When you see F', that added mark is the only thing reversing the move to ninety degrees counter-clockwise.
Broadly (check): Looking straight at the left face, you need to turn it counter-clockwise ninety degrees. Which move notation describes this turn?
  (1) L', because the apostrophe marks a turn counter-clockwise. [right]
  (2) L, because a plain face letter turns the face counter-clockwise. [wrong idea: A plain letter means counter-clockwise]
Learner picked: (1) L', because the apostrophe marks a turn counter-clockwise., gut: think-so (thinking: The apostrophe is the mark that switches it to counter-clockwise, so L' should be the counter-clockwise turn.)
Broadly (verdict it): That's it. The apostrophe after the face letter reverses the normal turn to counter-clockwise.

## Step 5: Move Notation Basics (Fact: A number two after a face letter means turn that face one hundred eighty degrees.)
Broadly (hunch): What turn does a move with the number two, such as F2, tell you to make? Options: (1) Turn the face two full rotations (2) Turn the face one hundred eighty degrees (3) Turn two faces at the same time
Learner guessed: (1) Turn the face two full rotations
Broadly (teaching): You wondered if F2 means turning the face two full rotations. Rather than doing two full circles, it means turning that face two quarter-turns, or halfway around. A number two after a face letter means turn that face one hundred eighty degrees. Each base turn is ninety degrees, so doing that turn twice moves the face one hundred eighty degrees.
  - Look at the front face: A normal move like F rotates the front face ninety degrees clockwise, which is one quarter of a circle.
  - Double the turn: Doing that ninety-degree turn twice gives ninety plus ninety, landing at one hundred eighty degrees.
  - The general rule: A number two after any face letter means turn that face one hundred eighty degrees.
Broadly (check): A solver applies the move D2 to the bottom face. Why does turning clockwise or counter-clockwise reach the exact same spot?
  (1) Turning one hundred eighty degrees is a half turn, which points to the same position in both directions. [right]
  (2) Turning the face three hundred sixty degrees brings every piece back where it started. [wrong idea: Confusing a half turn with a full circle return to start]
  (3) Turning ninety degrees clockwise and then ninety degrees counter-clockwise cancels the move. [wrong idea: Thinking the number two indicates repeating two alternating directions]
Learner picked: (3) Turning ninety degrees clockwise and then ninety degrees counter-clockwise cancels the move., gut: guessing (thinking: Since it says clockwise or counter-clockwise, maybe one cancels out the other?)
Broadly (verdict notquite): The number two tells you to turn in one direction for a half turn. It does not mean rocking back and forth.
  [miss read as: wrong-idea, surface]

## Step 6: Move Notation Basics (another go at the same Fact) (Fact: A number two after a face letter means turn that face one hundred eighty degrees.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): A clockwise turn followed by a counter-clockwise turn brings you right back to 0 degrees, leaving the face unchanged. The number 2 keeps going in the same direction instead of reversing. A number two after a face letter means turn that face one hundred eighty degrees. The 2 means making two 90-degree quarter-turns in the same direction, which adds up to 180 degrees.
  - The first quarter-turn: Start at 0 degrees and turn the face 90 degrees clockwise.
  - Add the second quarter-turn: Turn another 90 degrees in that same direction: 90 degrees plus 90 degrees equals 180 degrees.
  - Why turning either way lands at 180 degrees: Going counter-clockwise twice gives the same distance: 360 degrees minus 180 degrees leaves you at the exact same 180-degree position.
Broadly (check): A solver needs to make the turn B2 on the back face. What does this move do to that face?
  (1) Turns ninety degrees clockwise and then ninety degrees back to zero degrees. [wrong idea: Thinking the number two cancels out by turning 90 degrees forward and 90 degrees back]
  (2) Turns the back face through two full 360-degree circles. [wrong idea: Thinking the number two means two full 360-degree rotations]
  (3) Turns the back face halfway around, through one hundred eighty degrees. [right]
Learner picked: (3) Turns the back face halfway around, through one hundred eighty degrees., gut: think-so (thinking: The numbers show that 90 plus 90 is 180 degrees, which is turning it halfway around.)
Broadly (verdict it): That's it. Two quarter-turns of 90 degrees combine into a half-turn of 180 degrees.

## Step 7: The White Cross (Fact: A white cross edge is correctly solved only when its non-white sticker matches the center piece on the side face.)
Broadly (hunch): What makes a white edge piece correctly placed on the white face? Options: (1) Its white sticker touches the white center and its side sticker matches the side center (2) Its white sticker touches the white center regardless of its side sticker (3) Its side sticker touches any side center of the same color
Learner guessed: (2) Its white sticker touches the white center regardless of its side sticker
Broadly (teaching): Having the white sticker touch the white center seems like it should be enough, regardless of what its side sticker is doing. But because an edge piece joins two faces at once, both of its stickers matter. A white cross edge is correctly solved only when its non-white sticker matches the center piece on the side face. An edge piece has two colored stickers that move together as a single solid piece, so both sides must line up with their matching centers.
  - A single white-and-red edge: Picture a white-and-red edge piece sitting on the white face. Its white sticker touches the white center, but its red sticker sits next to the green center.
  - Why one match fails: Even though the white side looks white there, the red part is in the wrong place. If you leave it next to the green center, the red face and green face can never be solved later.
  - The rule for every cross edge: A white cross edge is correctly solved only when its non-white sticker matches the center piece on the side face.
Broadly (check): A white-and-blue edge sits on the white face touching the white center, while its blue sticker sits next to the orange center. What must happen to solve this piece?
  (1) The orange center must be turned to meet the blue sticker. [wrong idea: Moving the center piece instead of the edge]
  (2) It is already solved because its white sticker sits next to the white center. [wrong idea: Touching the white center is enough to be solved]
  (3) It must move so its blue sticker aligns with the blue center. [right]
Learner picked: (1) The orange center must be turned to meet the blue sticker., gut: guessing (thinking: Since the blue sticker is touching the orange center, maybe we can just turn the center piece until it matches the blue color?)
Broadly (verdict notquite): Center pieces never move relative to each other. The edge piece itself must move to sit between the white and blue centers.
  [wrong idea: Moving the center piece instead of the edge]
Broadly (contrast): You want to pair a green edge sticker with the green center piece. What changes position when you make a turn on the cube?
  (1) The green center piece moves to a different face.
  (2) All six center pieces switch places with each other.
  (3) The edge piece moves to a different spot on the cube. [right]
Learner picked: (3) The edge piece moves to a different spot on the cube. (thinking: You just reminded me that the center pieces can't move, so it has to be the edge piece that moves around.)
Broadly (fix): Center pieces are physically fixed to the core, so turning an outer layer never changes where a center sits relative to the other centers. You always solve the cube by moving edge pieces to meet their matching centers, not the other way around. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 8: The White Cross (another go at the same Fact) (Fact: A white cross edge is correctly solved only when its non-white sticker matches the center piece on the side face.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A white-and-green edge piece rests on the white face next to the white center, but its green sticker touches the red center. Why is this edge not solved yet?
  (1) Its white sticker belongs on the red side rather than on the white face. [wrong idea: The piece needs to be rotated upside down in the exact same spot]
  (2) Its side sticker does not match the green center piece. [right]
  (3) It is already solved because its white sticker lines up with the white center. [wrong idea: Touching the white center is enough to solve any white cross piece]
Learner picked: (2) Its side sticker does not match the green center piece., gut: think-so (thinking: The green sticker is touching the red center instead of matching the green center piece, and both colors have to match their centers.)
Broadly (verdict it): That's it. An edge is only solved when both of its colors line up with matching centers.

## Step 9: The White Cross (Fact: Matching an edge piece's side color to its side center and turning that face one hundred eighty degrees puts it into the white cross.)
Broadly (hunch): Once a white edge matches its side center on top, how many degrees do you turn that face to place it beside the bottom white center? Options: (1) One hundred eighty degrees (2) Ninety degrees clockwise (3) Two full rotations
Learner guessed: (1) One hundred eighty degrees
Broadly (teaching): Turning that face one hundred eighty degrees brings the piece all the way to the bottom face. Matching an edge piece's side color to its side center and turning that face one hundred eighty degrees puts it into the white cross. Rotating a side face halfway around swings the matched edge from the top face straight down to the white center on the bottom while keeping the side colors aligned.
  - Line up the side color: Picture a white-and-red edge piece on the top face. First turn the top face until the red sticker sits directly over the red side center.
  - Turn that face halfway around: Next, turn the front red face one hundred eighty degrees. The edge travels down to meet the white center on the bottom.
  - The rule for each cross edge: Matching an edge piece's side color to its side center and turning that face one hundred eighty degrees puts it into the white cross.
Broadly (check): A white-and-orange edge piece sits on the top face with its orange sticker matched to the orange center. Why does turning the orange face one hundred eighty degrees put this edge into the white cross?
  (1) It moves the orange center down to the bottom face to meet the white sticker. [wrong idea: Turning the face changes which center belongs on that face.]
  (2) Turning the face ninety degrees is already enough to put the edge down into the white cross. [wrong idea: Any quarter turn is enough to put an edge from top to bottom.]
  (3) It swings the white sticker down to the bottom while keeping the orange colors matched. [right]
Learner picked: (1) It moves the orange center down to the bottom face to meet the white sticker., gut: guessing (thinking: If you turn that whole face around, maybe the orange center travels down along with it to the bottom?)
Broadly (verdict notquite): Centers never change places with each other. The edge piece moves, swinging down to meet the white center.
  [miss read as: wrong-idea, surface]

## Step 10: The White Cross (another go at the same Fact) (Fact: Matching an edge piece's side color to its side center and turning that face one hundred eighty degrees puts it into the white cross.)
Broadly (re-teach, angle: picture)
Broadly (teaching): Turning that face spins it completely around, but the orange center piece stays anchored right in the middle of its face. The edge piece on the outer rim is what travels around that stationary center. Matching an edge piece's side color to its side center and turning that face one hundred eighty degrees puts it into the white cross. The center piece only pivots in place while the edge swings around it from the top edge to the bottom edge.
  - The center is the hub of the wheel: Picture that face as a spinning wheel: the center piece is the fixed hub, and the outer edges are the rim. When you turn that face, the center piece pivots in place without going anywhere.
  - The edge piece swings around the hub: Because the edge piece sits on the rim, turning the face one hundred eighty degrees swings that edge all the way around the stationary center piece.
  - Landing in the white cross: The edge travels from the top edge of that face straight down to the bottom edge, placing its white sticker next to the bottom white center while staying matched to its side center.
Broadly (check): A white-and-red edge piece on the top face matches the red center. What happens to the pieces on the red face when you turn it one hundred eighty degrees?
  (1) The red center moves to the bottom face, carrying the edge piece with it into the white cross. [wrong idea: Turning a face moves its center piece to the opposite side of the cube]
  (2) The red center stays fixed in the middle while the edge piece swings down to the bottom face. [right]
Learner picked: (2) The red center stays fixed in the middle while the edge piece swings down to the bottom face., gut: think-so (thinking: The wheel comparison makes sense: the center is like the fixed hub in the middle that stays put, and the edge piece on the outside swings down around it.)
Broadly (verdict it): That's it. The center piece simply pivots in place, while the edge piece travels around it to join the white cross on the bottom.

## Step 11: First Layer Corners (Fact: A corner piece must be positioned directly above the target slot between its two matching side centers before inserting it into the first layer.)
Broadly (hunch): Where should a first-layer corner piece sit before you insert it into its solved position? Options: (1) Directly above its matching corner slot (2) Directly opposite its matching corner slot (3) Anywhere on the top layer
Learner guessed: (3) Anywhere on the top layer
Broadly (teaching): Putting the piece anywhere on the top layer is a natural starting point, but it needs an exact spot to land in the right place. A corner piece must be positioned directly above the target slot between its two matching side centers before inserting it into the first layer. Each corner piece has three specific colors, so it only fits between the exact centers that match those colors.
  - Look at the corner's colors: Take a corner with white, red, and blue stickers. Its home in the first layer is the slot nestled directly between the white center, the red center, and the blue center.
  - Find the column straight above that home: Keep the white face on the bottom. The target slot sits on the bottom layer between the red and blue centers, so you turn the top layer until the white-red-blue corner rests straight over that slot.
  - Align before inserting: A corner piece must be positioned directly above the target slot between its two matching side centers before inserting it into the first layer.
Broadly (check): You hold the cube with the white face on the bottom. You want to insert the white-green-orange corner into the first layer. Where must this piece sit before you insert it?
  (1) Directly above the bottom slot that sits between the green and orange centers. [right]
  (2) In any top-layer corner position, because the insertion move directs it to the white face. [wrong idea: Any corner slot on the top layer works]
  (3) Directly above the green center alone, without checking the other side center. [wrong idea: Matching only one side center is enough]
Learner picked: (2) In any top-layer corner position, because the insertion move directs it to the white face., gut: guessing (thinking: Since we're just trying to get it onto the white face at the bottom, maybe any spot on the top layer works once you do the move?)
Broadly (verdict notquite): Putting it in any top position drops the corner into whatever slot sits right below it. It needs to sit above the one slot where its side colors match.
  [miss read as: wrong-idea, surface]

## Step 12: First Layer Corners (another go at the same Fact) (Fact: A corner piece must be positioned directly above the target slot between its two matching side centers before inserting it into the first layer.)
Broadly (re-teach, angle: contrasting-case)
Broadly (teaching): You noticed the goal is to get white onto the bottom face, so it feels like any spot on the top layer could work. An insertion move travels straight down into the single slot underneath it, rather than steering across to the correct colors. A corner piece must be positioned directly above the target slot between its two matching side centers before inserting it into the first layer. An insertion move drops the piece straight down into the slot beneath it, so starting over the wrong centers places the colors beside centers they do not match.
  - Case 1: The near miss: Picture a white-blue-red corner resting on the top layer, but placed straight above the green and orange centers. When you insert it, the piece drops straight down into the green-orange slot, landing white on the bottom but trapped between side centers it cannot match.
  - Case 2: The correct column: Now picture that same white-blue-red corner turned on top until it sits straight above the slot between the blue center and red center. Inserting it straight down places its blue and red stickers right against their matching blue and red centers.
  - The single difference: Because the move acts like an elevator that only goes straight down, the corner must sit directly above its target slot between its two matching side centers before you begin.
Broadly (check): A learner holds a cube with white on the bottom and has a white-red-green corner sitting in the top layer directly above the blue and orange centers. What happens if they insert it into the bottom layer right now?
  (1) The corner forces the blue and orange centers to swap with red and green. [wrong idea: Misaligned insertion moves the side centers instead of placing the corner]
  (2) The corner lands between the blue and orange centers, where its side colors do not match. [right]
  (3) The corner automatically steers across to land between the red and green centers. [wrong idea: Any top-layer position routes the corner to its matching colors on the bottom]
Learner picked: (2) The corner lands between the blue and orange centers, where its side colors do not match., gut: think-so (thinking: The elevator comparison helps: it drops straight down into whatever slot is directly beneath it, so it would end up stuck between blue and orange where it doesn't belong.)
Broadly (verdict it): The insertion move drops the piece straight down into the slot directly beneath it. Since it started over the blue and orange centers, it lands in the wrong slot.

## Step 13: First Layer Corners (Fact: The move sequence R U R' inserts a corner from the top-front-right position when its white sticker faces right.)
Broadly (hunch): What move sequence lifts the slot, inserts a corner piece facing right, and restores the bottom cross? Options: (1) R U R' (2) F' U' F (3) R U2 R'
Learner guessed: (3) R U2 R'
Broadly (teaching): You thought of R U2 R', testing whether a double turn of the top layer brings the corner home. The move sequence R U R' inserts a corner from the top-front-right position when its white sticker faces right. Turning the right face up brings the target slot to the top, a single turn of the top face connects the corner into that slot, and turning the right face back down restores the white cross with the corner solved.
  - Lift the slot: Hold the cube with white on the bottom and the white-blue-red corner sitting directly above its slot at the top-front-right, with its white sticker facing right. Turning R brings the bottom-right slot up into the top layer.
  - Join the corner: Turning U rotates the top face ninety degrees clockwise, pairing the corner's white sticker right against the lifted white slot.
  - Restore the bottom: Turning R' lowers the slot back down into the bottom layer, locking the white cross edge back in place with the corner correctly solved beside it.
  - The general rule: Whenever a first-layer corner sits in the top-front-right position with white facing right, the three-move trigger R U R' inserts it cleanly into the bottom layer without breaking the cross.
Broadly (check): A corner piece sits in the top-front-right position with its white sticker facing right. A learner turns R to lift the slot, but then turns U2 instead of U before finishing with R'. What happens to the corner?
  (1) It enters the bottom slot anyway, but with its white sticker pointing outward instead of downward. [wrong idea: Turning U2 simply inserts the corner facing a different direction into the bottom slot.]
  (2) It overshoots the lifted slot, so turning R' sends the empty slot back down and leaves the corner on top. [right]
  (3) It breaks the white cross on the bottom face because the top turned one hundred eighty degrees. [wrong idea: A double turn breaks the white cross permanently.]
Learner picked: (1) It enters the bottom slot anyway, but with its white sticker pointing outward instead of downward., gut: guessing (thinking: Turning U2 is just turning the top twice as far, so I guess the piece still gets pushed down into the slot, just twisted the wrong way.)
Broadly (verdict notquite): Not quite. Turning U2 pushes the corner past the slot entirely, so it never enters the bottom.
  [wrong idea: Turning U2 simply inserts the corner facing a different direction into the bottom slot.]
Broadly (contrast): A learner lifts the bottom slot by turning R, but instead of turning U, they turn U' in the opposite direction before turning R'. Where does the corner end up?
  (1) It enters the bottom slot flipped with white facing the side.
  (2) It stays in the top layer because it moved away from the lifted slot. [right]
  (3) It enters the bottom slot because R' always pulls a corner downward.
Learner picked: (2) It stays in the top layer because it moved away from the lifted slot. (thinking: You explained that turning away from the slot leaves the corner stranded, so the empty slot goes down and the corner stays behind on top.)
Broadly (fix): Turning R' only pulls down whichever piece was placed directly into the lifted right slot. Turning away from that slot means R' lowers an empty slot back to the bottom, leaving the corner behind on top. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 14: First Layer Corners (another go at the same Fact) (Fact: The move sequence R U R' inserts a corner from the top-front-right position when its white sticker faces right.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A corner piece sits at the top-front-right position with its white sticker facing right. Why does the move R come first when inserting this piece?
  (1) It moves the corner piece directly down into the bottom layer. [wrong idea: Turning R directly pushes the corner piece down into the bottom layer.]
  (2) It brings the bottom slot up to the top layer to meet the corner. [right]
  (3) It rotates the corner piece in place to face its white sticker forward. [wrong idea: Turning R rotates the corner piece in place so its white sticker faces front.]
Learner picked: (1) It moves the corner piece directly down into the bottom layer., gut: think-so (thinking: I know R means turning the right face towards me, so that turn should push the corner piece straight down into the bottom layer.)
Broadly (verdict notquite): Turning R moves the right face upward, not downward. It lifts the bottom slot to the top layer so the corner can join it.
  [wrong idea: Turning R directly pushes the corner piece down into the bottom layer.]
Broadly (contrast): A corner piece sits in the top-front-right position with white facing right, and you turn R. Where does that corner piece move?
  (1) It moves straight down into the bottom-front-right slot.
  (2) It drops into the bottom-back-right slot.
  (3) It stays in the top layer and shifts to the back. [right]
Learner picked: (1) It moves straight down into the bottom-front-right slot. (thinking: Wait, I still thought R means turning the right side towards me, so wouldn't that pull the top piece straight down into the front bottom slot?)
Broadly (fix): Turning R swings the right face clockwise, which lifts the bottom slot up and pushes the top-front-right corner back along the top. Only the later turn R' moves pieces back down into the bottom layer. [wrong idea held]

Detour: stepping down from First Layer Corners to Right Face Turn Direction (missing: R notation clockwise direction)

## Step 15: Right Face Turn Direction (Fact: Turning the right face clockwise rotates the right side upward and away from you when looking at the front of the cube.)
Broadly (hunch): When looking at the front face of a cube, which way does the move R turn the right side? Options: (1) Down toward you (2) Up and away from you
Learner guessed: (1) Down toward you
Broadly (teaching): Turning the right face down toward you feels intuitive from the front, but clockwise turns follow the face you are turning. Turning the right face clockwise rotates the right side upward and away from you when looking at the front of the cube. Every clockwise turn is judged by looking directly at that specific face, where the top moves right and the front edge travels upward.
  - Look directly at the right face: Imagine turning the cube so the right face is straight in front of your eyes like a wall clock.
  - Follow the clock hands: On that face, the 12 moves toward the 3, which carries the front-facing edge upward toward the top.
  - Return to the front view: Looking back at the front face, that same turn lifts the front-right column upward and away from you.
Broadly (check): A learner looks at the front face of the cube and needs to turn the right face counter-clockwise (the move R'). Which way does the right side move?
  (1) It rotates the right side upward and away from you. [wrong idea: Confusing clockwise and counter-clockwise direction]
  (2) It rotates the right side downward and toward you. [right]
Learner picked: (1) It rotates the right side upward and away from you., gut: guessing (thinking: Wait, R and R' always trip me up. If you just said R rotates it upward and away, then maybe R' is the one that goes upward too?)
Broadly (verdict notquite): That is the clockwise move R. A counter-clockwise turn goes the opposite direction, pulling the right side downward.
  [miss read as: slip]

## Step 16: Right Face Turn Direction (another go at the same Fact) (Fact: Turning the right face clockwise rotates the right side upward and away from you when looking at the front of the cube.)
Broadly (re-teach, angle: analogy)
Broadly (teaching): It is easy to get R and R' tangled up, but because R' is the exact opposite of R, they can never move the pieces in the same direction. Turning the right face clockwise rotates the right side upward and away from you when looking at the front of the cube. Clockwise on the right face follows a dial whose front edge moves straight up toward the top.
  - Picture rolling a wheel: Imagine your right hand rests on the right wheel of a bicycle while you face forward.
  - Roll forward for R: Rolling the wheel forward—clockwise from the right side—pushes the front of that wheel upward and away from you.
  - Reverse for R': Rolling that same wheel backward pulls the top down toward you, which is counter-clockwise (R').
  - Where the picture stops: A bike wheel rolls smoothly along the ground, but a cube face snaps in exact ninety-degree turns.
Broadly (check): You look at the front of the cube. If turning R rotates the right side upward and away from you, what does turning R' do to that side?
  (1) It rotates the right side downward and toward you. [right]
  (2) It rotates the right side upward and away from you. [wrong idea: R and R' turn the face in the same direction]
Learner picked: (1) It rotates the right side downward and toward you., gut: think-so (thinking: The bicycle wheel picture makes sense: rolling forward is R going up and away, so rolling it in reverse for R' pulls it backward, down and toward me.)
Broadly (verdict it): That's it. Since R' is counter-clockwise, it runs opposite to R, pulling the top-right pieces down toward you.

Back from the detour through Right Face Turn Direction

## Step 17: First Layer Corners (another go at the same Fact) (Fact: The move sequence R U R' inserts a corner from the top-front-right position when its white sticker faces right.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): Now that you know R rotates the right face upward and away rather than downward, you can trace exactly how R U R' brings a corner piece home. The move sequence R U R' inserts a corner from the top-front-right position when its white sticker faces right. Turning R brings the bottom slot up to the top layer, U pairs the corner into it, and R' brings the paired slot back down into the bottom layer.
  - 1 upward turn brings the slot up: Hold the cube with white on the bottom and 1 white corner in the top-front-right position with its white sticker facing right. Move 1 is R: 1 turn of 90 degrees rotates the right face upward and away, bringing the bottom-front-right slot up into the top-front-right position.
  - 1 clockwise turn pairs the corner: Move 2 is U: 1 turn of 90 degrees clockwise on the top face pairs the corner piece with the slot in the top layer, placing its white sticker squarely against the white slot.
  - 1 downward turn restores the layer: Move 3 is R': 1 turn of 90 degrees counter-clockwise rotates the right face downward and toward you, returning the paired slot with 1 solved corner back into the bottom layer.
Broadly (check): A white corner piece sits at the top-front-right position with its white sticker facing right. What does the first move, R, do to the target bottom slot?
  (1) It rotates the right face upward, bringing the target bottom slot into the top layer to meet the corner. [right]
  (2) It leaves the bottom slot where it is and pushes the top corner directly down into it. [wrong idea: Turning R directly pushes the corner piece down into the bottom layer.]
Learner picked: (1) It rotates the right face upward, bringing the target bottom slot into the top layer to meet the corner., gut: think-so (thinking: Since we just learned that R rotates the right face upward and away like rolling a wheel forward, it brings the bottom slot up to the top layer.)
Broadly (verdict it): That's it. Turning R brings the bottom slot up to the top so the next move can pair the corner into it.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you start by making a white cross on the bottom, but the side colors on the edge pieces have to match the side centers too because centers never move. Then you line up each corner piece on the top directly over the matching bottom slot. You use moves like R U R' to lift the bottom slot up, pair the corner with it, and bring it back down into the white layer.
Broadly: You tied the whole layer together, from matching the cross edges to fixed centers to lifting each slot with R U R' to insert the corner. That gives you the full, solid first layer.
  [landed]

## Close
Broadly: You see that every move on the cube does not just place a piece, but temporarily lifts a target slot up to catch it before putting the cross back safely. Solving the middle layer begins by applying this exact same lift-and-insert logic to edge pieces without disturbing the white layer you just completed.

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
      "note": "Broadly re-taught move notation using a side-by-side contrasting case comparing F and F'.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly re-taught the number-two modifier using a worked example adding two 90-degree turns.",
      "newAngle": true
    },
    {
      "step": 10,
      "note": "Broadly re-taught cross insertion using the picture of a spinning wheel hub and rim.",
      "newAngle": true
    },
    {
      "step": 12,
      "note": "Broadly re-taught corner placement using a contrasting case and an elevator picture.",
      "newAngle": true
    },
    {
      "step": 16,
      "note": "Broadly re-taught right-face turn direction using an analogy of rolling a bicycle wheel forward and backward.",
      "newAngle": true
    },
    {
      "step": 17,
      "note": "Broadly re-taught the R U R' sequence through a step-by-step worked example after returning from the detour.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "Broadly adapted well to the lost learner by using clear physical analogies and taking an appropriate detour to address the underlying misconception about turn directions. The concrete explanations enabled the learner to thoroughly explain the first-layer solution process in their own words."
}

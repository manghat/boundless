Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What determines which color a solved face must be? Options: (1) The color of the edge pieces around that face. (2) The color you decide to build first on any face. (3) The color of the single center piece on that face.
  Learner chose: I don't know Thinking: I'm not really sure how a Rubik's cube works.
- Q: What makes a white cross edge piece truly solved? Options: (1) Its stickers match both the white center and the adjacent side center. (2) Its stickers match the corner pieces on either side of it. (3) Its white sticker matches the white center only.
  Learner chose: I don't know Thinking: I really don't know, I've never solved one before.
- Q: How do you identify the exact spot where a specific corner piece belongs? Options: (1) Find the slot directly below where the corner piece currently sits. (2) Find any corner slot containing the face color. (3) Find the slot between the three centers that match the corner's three colors.
  Learner chose: I don't know Thinking: I really don't know how to place the pieces.

## Route
1. Cube Anatomy: The six center pieces are fixed to the core and set the solved color for each face. [page 5, exact]
2. Move Notation: A single face letter like F, R, or U means turning that face 90 degrees clockwise while looking directly at it. [page 6, exact] | A letter with an apostrophe means a 90-degree counter-clockwise turn, while a letter followed by 2 means a 180-degree turn. [page 6, exact]
3. The Daisy: Holding the yellow center on top and white on the bottom lets you place all four white edges around the yellow center. [page 6, exact]
4. White Cross: Matching a white edge's side color to its center and turning that face 180 degrees moves the edge into the white cross. [page 6, exact]

## Sources
[1] WCA Guidelines | World Cube Association (https://www.worldcubeassociation.org/regulations/history/official/2025-01-01/guidelines.html)
[2] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[3] worldcubeassociation.org (https://documents.worldcubeassociation.org/edudoc/competitor-tutorial/tutorial.pdf)
[4] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
[5] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
[6] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
- [1] **World Cube Association (WCA Regulations, Article 12: Notation)**
- [2][3] Official governing body for twisty puzzle competitions worldwide
- [4][5][6] **The Official Rubik’s® 3×3 Solution Guide (Rubiks.com / CSE IIT Madras Archive)**
- [4][5][6] Canonical manufacturer/educational curriculum for teaching beginners layer-by-layer solving
- [6] **Base letter alone (e.g., `F`, `R`, `U`):** Rotate that face **90° clockwise** (a quarter turn) relative to looking directly at that face
- [6] **Letter with prime `'` or `i` (e.g., `F'`, `Ri`):** Rotate that face **90° counter-clockwise**
- [6] **Letter with `2` (e.g., `F2`, `R2`):** Rotate that face **180°** (two quarter turns; direction clockwise or counter-clockwise yields the same result)
- [5] **Centers (6):** Have 1 colored tile; fixed to the internal core and do not move relative to one another
- [5] They define the target color of that face
- [6] **Hold orientation:** Yellow center facing **U** (top), white center facing **D** (bottom)
- [6] Locate white edge pieces anywhere on the cube
- [6] Bring each white edge onto the **U** face around the yellow center piece so the white tiles face Up
- [6] If an edge slot on **U** is already occupied by a white edge, turn **U** to clear the slot before lifting another edge
- [6] Look at a white edge in the top layer; observe its non-white side color
- [6] Rotate **U** until the non-white sticker aligns directly above its matching side center piece
- [6] Execute **`F2`** (turn the matching front face 180°)
- [6] *State change:* Moves the edge from the **U** layer down to the **D** layer; white joins the white center on the bottom, and the lateral color remains aligned to its center
- [6] Repeat for all 4 white edges

## Step 1: Cube Anatomy (Fact: The six center pieces are fixed to the core and set the solved color for each face.)
Broadly (hunch): What decides which color a face on a Rubik's cube should end up being? Options: (1) The center piece on that face (2) The corner pieces on that face (3) Whichever color you choose first
Learner guessed: (1) The center piece on that face
Broadly (teaching): The center piece on that face decides it. The six center pieces are fixed to the core and set the solved color for each face. Center pieces cannot move relative to one another because an internal spindle anchors each one in place.
  - Look at the core: Every standard cube has an internal six-armed core holding one center piece on each of the six sides.
  - Turn any outer layer: When you turn an outer slice, the edge and corner pieces swap places, but the center piece simply pivots in place.
  - Read the solved color: Because the centers never travel to other faces, whatever color sits in a center tells you what color that whole face must become.
Broadly (check): Suppose a scrambled cube shows five blue stickers and four white stickers on a single face, with a blue center in the middle. Which color must that entire face be when fully solved?
  (1) Either color, because you can choose to build either the white face or the blue face on that side. [wrong idea: The solver chooses which face to build anywhere]
  (2) Blue, because the center piece dictates the solved color of that face regardless of other stickers. [right]
  (3) Blue, because having five blue stickers means the majority count determines the face color. [wrong idea: Majority sticker count decides the face color]
Learner picked: (3) Blue, because having five blue stickers means the majority count determines the face color., gut: guessing (thinking: There are already mostly blue stickers on that side, so it should be blue.)
Broadly (verdict notquite): Not quite. Edge and corner stickers move around freely during turns, so their count never decides the solved face.
  [wrong idea: Majority sticker count decides the face color]
Broadly (contrast): A face has eight red stickers around a green center piece. What color must that face be when the cube is solved?
  (1) Green [right]
  (2) Whichever color has more edges
  (3) Red
Learner picked: (1) Green (thinking: The center is green and you said the center piece fixes the color even if there are red stickers.)
Broadly (fix): Edge and corner stickers move across the cube, but the center piece never leaves its face. The green center piece fixes that side as green, no matter how many red stickers surround it. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy (another go at the same Fact) (Fact: The six center pieces are fixed to the core and set the solved color for each face.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You want to turn a scrambled face into the all-yellow side. How do you find which face of the cube that must be?
  (1) Look for the face that has the yellow center piece in the middle. [right]
  (2) Pick any face you like and move the yellow center over to it. [wrong idea: Pick any face because centers can be rotated anywhere on the cube]
  (3) Count each side's yellow stickers and pick the side that has the most. [wrong idea: Find the face that already contains the most yellow stickers]
Learner picked: (1) Look for the face that has the yellow center piece in the middle., gut: sure (thinking: The center piece never moves, so you just look for the yellow center.)
Broadly (verdict it): That's it. Because center pieces cannot leave their spot, the yellow center defines the yellow face.

## Step 3: Move Notation (Fact: A single face letter like F, R, or U means turning that face 90 degrees clockwise while looking directly at it.)
Broadly (hunch): When you see a single capital letter like F in a cube guide, what turn does it ask for? Options: (1) A 90-degree clockwise turn (2) A 90-degree counter-clockwise turn (3) A 180-degree half turn
Learner guessed: I don't know
Broadly (teaching): A single capital letter gives both which face to turn and which way to twist it. A single face letter like F, R, or U means turning that face 90 degrees clockwise while looking directly at it. Each letter stands for one face—Front, Right, or Up—and the basic turn without extra symbols is always a quarter-turn like a clock face.
  - Name the face: The letter tells you which side of the cube moves, such as F for Front, R for Right, or U for Up.
  - Face it and turn: Picture looking straight at that side as if it were the face of an analog clock, then rotate it 90 degrees in the direction the clock hands run.
Broadly (check): You hold the cube and need to perform the move R. How do you turn that layer?
  (1) Turn the right layer a quarter-turn so its top edge moves toward the back, matching a clock face viewed from that side. [right]
  (2) Turn the right layer a half-turn of 180 degrees so its top edge ends up on the bottom. [wrong idea: Confusing a letter with a half-turn]
  (3) Turn the right layer toward your body, because clockwise moves downward from the front view. [wrong idea: Turn from the current front perspective instead of looking directly at that face]
Learner picked: (3) Turn the right layer toward your body, because clockwise moves downward from the front view., gut: think-so (thinking: R means turning the right side towards you.)
Broadly (verdict notquite): Clockwise is judged while looking directly at the right face itself. From that view, the top edge rotates away from you, not toward you.
  [wrong idea: Turn from the current front perspective instead of looking directly at that face]
Broadly (contrast): You look directly at the right face as if it were a wall clock. When you turn that face 90 degrees clockwise, which way does its top edge move?
  (1) Toward the front face and down to the table
  (2) Away from the front face and toward the back [right]
  (3) Straight down through the center of the cube
Learner picked: (1) Toward the front face and down to the table (thinking: I still feel like a clock or turning it towards me means it comes forward toward the front and down.)
Broadly (fix): Every turn is judged by looking directly at that face, not from the front. Looking straight at the right face, a clock's hands move the top edge away from the front and toward the back. [wrong idea held]
  [miss read as: wrong-idea, deep]

## Step 4: Move Notation (another go at the same Fact) (Fact: A single face letter like F, R, or U means turning that face 90 degrees clockwise while looking directly at it.)
Broadly (re-teach, angle: picture) [another contrast: the wrong idea is deep]
Broadly (teaching): It feels natural to picture the right side rolling forward toward you, like wheels rolling on a table. But clockwise is defined only from looking straight at that face, where the clock numbers sit. A single face letter like F, R, or U means turning that face 90 degrees clockwise while looking directly at it. Clockwise only makes sense relative to looking directly at the face you are turning.
  - Look straight at the face: Before deciding which way is clockwise, look directly at that face so 12 o'clock is on its top edge and 3 o'clock is to its right.
  - Follow the clock hands: When looking straight at the right face, 12 o'clock moves toward 3 o'clock: the top edge moves away from you, not toward you.
  - Turn 90 degrees: One quarter turn brings the top edge to the right side of that face.
Broadly (check): You look directly down at the U face from above. Which direction does a 90-degree clockwise turn move the edge closest to you?
  (1) To your right [wrong idea: Turn from the current front perspective instead of looking directly at that face]
  (2) To your left [right]
Learner picked: (2) To your left, gut: guessing (thinking: If 12 is at the top away from me, the bottom edge near me is 6 o'clock, so a clock hand moving clockwise goes to the left side.)
Broadly (verdict it): Looking directly at the top face, the edge closest to you is at the bottom, at 6 o'clock. A clockwise turn moves 6 o'clock toward 9 o'clock, which is to your left.

## Step 5: Move Notation (Fact: A letter with an apostrophe means a 90-degree counter-clockwise turn, while a letter followed by 2 means a 180-degree turn.)
Broadly (hunch): What does a number 2 after a letter like F2 tell you to do? Options: (1) Turn that face twice for a 180-degree turn (2) Turn two different faces at the same time (3) Repeat the previous move two times
Learner guessed: I don't know
Broadly (teaching): A 2 after a move letter tells you to give that face a half turn rather than a standard quarter turn. A letter with an apostrophe means a 90-degree counter-clockwise turn, while a letter followed by 2 means a 180-degree turn. An apostrophe reverses the standard clockwise turn to counter-clockwise, and a 2 doubles the turn from one quarter turn into two.
  - Read the apostrophe as counter-clockwise: When you see an apostrophe, such as R', turn that face 90 degrees counter-clockwise while looking right at it.
  - Read the 2 as a half turn: When you see a 2, such as F2, turn that face 180 degrees, which is two quarter turns in either direction.
Broadly (check): You make the move U' on the top face. Which single move turns that same face right back to where it started?
  (1) U2 [wrong idea: Thinking 180 degrees cancels out a 90-degree move]
  (2) U' [wrong idea: Thinking an apostrophe turn is undone by repeating the apostrophe]
  (3) U [right]
Learner picked: (2) U', gut: guessing (thinking: If I turned it with U', maybe turning it with U' again brings it back around?)
Broadly (verdict notquite): Turning counter-clockwise again moves the face further away. A clockwise turn undoes a counter-clockwise turn.
  [miss read as: wrong-idea, surface]

## Step 6: Move Notation (another go at the same Fact) (Fact: A letter with an apostrophe means a 90-degree counter-clockwise turn, while a letter followed by 2 means a 180-degree turn.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): Repeating U' turns that face another 90 degrees counter-clockwise in the same direction, pushing it to 180 degrees from where it began rather than bringing it home. A letter with an apostrophe means a 90-degree counter-clockwise turn, while a letter followed by 2 means a 180-degree turn. An apostrophe specifies one quarter turn counter-clockwise, and a 2 specifies two quarter turns.
  - Count degrees on a single turn: A move like U' turns the face 90 degrees counter-clockwise from its starting 0 degrees.
  - Add a second turn in the same direction: Doing U' a second time adds another 90 degrees counter-clockwise: 90 degrees plus 90 degrees equals a 180-degree turn.
  - Recognize the 180-degree result: Because two 90-degree turns add to 180 degrees, doing U' twice puts the face in the exact same position as U2.
Broadly (check): You perform the move R on the right face. Which single move turns that face by an equal amount in the opposite direction?
  (1) R' [right]
  (2) R2 [wrong idea: A half turn reverses any single move]
  (3) R [wrong idea: Repeating the exact same move reverses it]
Learner picked: (1) R', gut: think-so (thinking: The apostrophe reverses the turn to go the opposite way, so R' should undo R.)
Broadly (verdict it): That's it. R is a 90-degree clockwise turn, so R' turns it 90 degrees counter-clockwise in the opposite direction.

## Step 7: The Daisy (Fact: Holding the yellow center on top and white on the bottom lets you place all four white edges around the yellow center.)
Broadly (hunch): When building the initial daisy pattern, which center piece sits on top facing you? Options: (1) The yellow center (2) The white center (3) The green center
Learner guessed: I don't know
Broadly (teaching): To make the daisy, the yellow center sits on top facing up, with white on the bottom. Holding the yellow center on top and white on the bottom lets you place all four white edges around the yellow center. Gathering the four white edges around the yellow center creates a staging ring without disturbing the white face below.
  - Hold the cube in place: Keep the yellow center facing up on top and the white center facing down on the bottom.
  - Bring white edges up: Turn the side faces to bring all four white edge pieces up to surround the yellow center.
Broadly (check): You hold the yellow center on top and white on the bottom to build the daisy. When this step is complete, what do you see looking directly down at the top face?
  (1) A yellow center surrounded by four white corners [wrong idea: Thinking the daisy places white corners rather than edges]
  (2) A white center surrounded by four white edges [wrong idea: Confusing the daisy with the final white cross on the white face]
  (3) A yellow center surrounded by four white edges [right]
Learner picked: (1) A yellow center surrounded by four white corners, gut: guessing (thinking: Daisy petals feel like the corner pieces around the middle, so maybe it's four white corners.)
Broadly (verdict notquite): The daisy places edge pieces next to the center, not corners.
  [wrong idea: Thinking the daisy places white corners rather than edges]
Broadly (contrast): A piece on the top face shares a straight border with the yellow center. Which type of piece is it?
  (1) A corner piece
  (2) An edge piece [right]
Learner picked: (2) An edge piece (thinking: You said edge pieces share a side with the center, so sharing a straight border must mean it's an edge piece.)
Broadly (fix): Edge pieces sit directly between centers and share an entire side with them. Corner pieces only touch the center at their points. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 8: The Daisy (another go at the same Fact) (Fact: Holding the yellow center on top and white on the bottom lets you place all four white edges around the yellow center.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You look at the top face of the cube while building the daisy. Which pieces must show white stickers directly beside the yellow center?
  (1) The four corner pieces on the top face. [wrong idea: Thinking the daisy places white corners rather than edges around the center]
  (2) All eight edge and corner pieces on the top face. [wrong idea: Thinking all eight surrounding pieces must be white to form the daisy]
  (3) The four edge pieces on the top face. [right]
Learner picked: (3) The four edge pieces on the top face., gut: sure (thinking: The daisy uses the four white edges around the yellow center, not corners.)
Broadly (verdict it): That's it. The four edge pieces sit directly adjacent to the yellow center to form the daisy.

## Step 9: White Cross (Fact: Matching a white edge's side color to its center and turning that face 180 degrees moves the edge into the white cross.)
Broadly (hunch): Once a white edge's side color matches its side center, how do you drop it into the white face? Options: (1) Turn that side face 180 degrees (2) Turn the top face 90 degrees (3) Turn the bottom face 180 degrees
Learner guessed: I don't know
Broadly (teaching): To move an edge from the top face straight to the bottom face, you make a half turn of its matching face. Matching a white edge's side color to its center and turning that face 180 degrees moves the edge into the white cross. A 180-degree turn sweeps the edge around from the yellow top face directly down to the white bottom face while keeping its side color aligned.
  - Line up the side color: Take a white-blue edge currently sitting on the top face around the yellow center. Turn the top layer until that blue sticker sits directly over the blue center piece.
  - Turn that face 180 degrees: Look directly at the blue face and turn it 180 degrees, which is a half turn of the front face if blue is in front. The edge swings from the top down to the bottom.
  - The edge is placed: Its white sticker now sits on the bottom face next to the white center, while its blue sticker stays lined up with the blue center. Matching each white edge's side color to its center and turning that face 180 degrees moves every edge into the white cross.
Broadly (check): A white-red edge is on the top face with its red sticker matched to the red center on the right side. You turn that right face 180 degrees. What does this do?
  (1) It leaves the edge on the top face directly beside the yellow center. [wrong idea: A 180 degree turn brings the edge back to its original spot on the top face.]
  (2) It puts the edge in the white cross with its red sticker still matching the red center. [right]
  (3) It moves the edge to the white face, but leaves its red sticker mismatched from the red center. [wrong idea: Turning the face 180 degrees places the edge on the white face but scrambles its side alignment.]
Learner picked: (3) It moves the edge to the white face, but leaves its red sticker mismatched from the red center., gut: guessing (thinking: Turning it 180 degrees flips it upside down to the bottom, so wouldn't the red color get flipped away from the red center?)
Broadly (verdict notquite): Because the red sticker was already matched to the red center, turning that red face keeps the colors aligned all the way down.
  [wrong idea: Turning the face 180 degrees places the edge on the white face but scrambles its side alignment.]
Broadly (contrast): A white-green edge sits on top with its green sticker matched to the green center. You turn only that green face 180 degrees. What happens to the green sticker?
  (1) It flips upside down to face the yellow top center.
  (2) It stays on the green face, aligned with the green center. [right]
  (3) It leaves the green face and moves to a different side.
Learner picked: (2) It stays on the green face, aligned with the green center. (thinking: Since we're just turning that same green face, the green sticker stays on that green face with the center.)
Broadly (fix): Because you turn the green face itself, every piece on it stays on that green face. The edge travels from the top to the bottom without ever leaving the green center behind. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 10: White Cross (another go at the same Fact) (Fact: Matching a white edge's side color to its center and turning that face 180 degrees moves the edge into the white cross.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A white-orange edge sits on the top face with orange aligned with the orange center. Why does turning that orange face 180 degrees solve this piece into the white cross?
  (1) It flips the white sticker down to the bottom while turning the orange sticker away to an adjacent side face. [wrong idea: Turning the face 180 degrees scrambles the side center alignment while placing white.]
  (2) It transports the edge across the top layer to connect with the red center opposite orange. [wrong idea: A 180-degree turn moves the piece across to the opposite side face rather than to the bottom.]
  (3) It swings the white sticker down to the bottom white center while keeping the orange sticker on the orange face. [right]
Learner picked: (3) It swings the white sticker down to the bottom white center while keeping the orange sticker on the orange face., gut: sure (thinking: Since we're turning that orange face, the orange sticker stays on it, and the white part swings all the way down to the bottom white center.)
Broadly (verdict it): It. The edge rotates entirely within the orange face, bringing white to the bottom while staying matched to orange.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: The center piece never moves and tells you what color each side is. To solve the bottom, you first make a daisy by putting four white edge pieces around the yellow top center. Then you line up each edge's side color with its matching center and turn that face 180 degrees to flip it down to the white cross on the bottom. The turns use letters for faces, where plain letters mean clockwise looking at that face, an apostrophe means turning it the opposite way, and a 2 means a half turn.
Broadly: You've got each step clear, from fixed centers and notation all the way to building the daisy and turning matching edges down to the cross. That connects every piece of the method smoothly.
  [landed]

## Close
Broadly: You saw that rotating a side face by 180 degrees carries an edge straight to the bottom without pulling its side color away from that face's center. Now you use those locked-in side centers to pinpoint where each three-colored corner belongs between them.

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
      "note": "Broadly re-taught clockwise notation using an analogy of wheels rolling and clock positions after the learner held onto the wrong perspective.",
      "newAngle": true
    },
    {
      "step": 6,
      "note": "Broadly re-taught prime and half-turn notation using a worked example that adds degrees of rotation after the learner thought U' was undone by repeating it.",
      "newAngle": true
    }
  ],
  "goalLanded": false,
  "summary": "Broadly helped the learner master cube anatomy, basic move notation, and forming the white cross through responsive contrasts and re-teaches. However, the curriculum omitted corner pieces entirely, leaving the stated goal of solving the first layer incomplete."
}

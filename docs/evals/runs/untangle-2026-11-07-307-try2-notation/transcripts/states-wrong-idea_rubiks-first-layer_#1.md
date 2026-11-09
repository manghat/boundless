Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the outer faces? Options: (1) They stay fixed in place relative to one another. (2) They move around the cube and swap places with each other. (3) They rotate out to the edges and corners.
  Learner chose: They stay fixed in place relative to one another. (right) Thinking: The centers never actually change positions relative to each other when you turn the sides.
- Q: How do you know what color a completely scrambled face must become when solved? Options: (1) By counting whichever color appears most often on that face. (2) By looking at the single center piece on that face. (3) By looking at the colors on any solved corner piece.
  Learner chose: By looking at the single center piece on that face. (right) Thinking: Since the center pieces never move relative to each other, the center piece on a face tells you what color that whole face has to be.
- Q: What does a single letter without an apostrophe tell you to do? Options: (1) Turn that face one quarter turn counterclockwise. (2) Turn that face one quarter turn clockwise. (3) Turn that face one half turn.
  Learner chose: I don't know Thinking: I haven't learned what the letters mean yet.
- Q: What makes a white cross edge truly solved? Options: (1) Its white sticker faces up, regardless of the side color. (2) Its white sticker sits right next to a solved white corner. (3) Its white sticker faces up and its side sticker matches the side center.
  Learner chose: Its white sticker faces up and its side sticker matches the side center. (right) Thinking: For an edge to be properly solved in the cross, both of its colors need to match up: the white part with the white center on top, and its other color with the matching center on the side.
- Q: What happens if you insert a cross edge using only turns of the front face? Options: (1) It can knock previously solved cross edges out of their proper spots. (2) It permanently changes which center pieces sit opposite each other. (3) It will always leave all other already-solved cross edges completely untouched.
  Learner chose: It will always leave all other already-solved cross edges completely untouched. (wrong) Thinking: Once an edge or piece is solved, it doesn't need to move again or get disrupted by working on another piece.
- Q: How do you pick the correct slot for a first-layer corner piece? Options: (1) Find any slot on the bottom layer that currently has an empty spot. (2) Find any slot where at least one of its three colors touches a center. (3) Find the slot formed between the three centers matching all its colors.
  Learner chose: Find the slot formed between the three centers matching all its colors. (right) Thinking: Just like with the edges, a piece belongs where all of its colors match the neighboring centers.
- Q: How can you tell that the first layer is completely solved? Options: (1) The top face is one solid color and the top row of every side matches its center. (2) The entire top face is one solid color, even if side stickers do not match side centers. (3) The top face is solid and exactly two opposite side rows match their centers.
  Learner chose: The top face is one solid color and the top row of every side matches its center. (right) Thinking: The first layer is only fully solved if the whole top color is complete and all the edge and corner colors around the sides line up with their matching centers.

## Route
1. Cube Anatomy and Centers: The six center pieces never change their positions relative to each other. | A face's solved color is determined entirely by the color of its center piece.
2. Move Notation Basics: Each move letter stands for turning that face ninety degrees clockwise while looking directly at it. [page 3, exact] | An apostrophe marks a ninety-degree counterclockwise turn, and the number two marks a half turn. [page 5, exact]
3. Inserting First-Layer Corners: The sequence R U R' lifts a corner slot open, inserts the corner, and restores the cross. [page 4, exact]

## Sources
[1] anu.edu.au (https://maths-people.anu.edu.au/~burkej/cube/singmaster.pdf)
[2] Notation | Cubing History (https://www.cubinghistory.com/3x3/3x3Notation)
[3] Complete Rubik's Cube Notation Guide: Every Move Explained (https://aicubetrainer.com/speedcubing-notation-guide)
[4] cubeskills.com (https://www.cubeskills.com/uploads/pdf/tutorials/the-beginners-method-for-solving-the-rubiks-cube.pdf)
[5] Singmaster notation - Speedsolving.com Wiki (https://www.speedsolving.com/wiki/index.php/Singmaster_notation)
[6] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
- [1][2] Here is the source material gathered from foundational references: David Singmaster’s *Notes on Rubik's 'Magic Cube'* (1979/1981)
- [3] Here is the source material gathered from foundational references: David Singmaster’s *Notes on Rubik's 'Magic Cube'* (1979/1981), modern speedcubing standard notation guides
- [4] Here is the source material gathered from foundational references: David Singmaster’s *Notes on Rubik's 'Magic Cube'* (1979/1981), modern speedcubing standard notation guides, and beginner layer-by-layer reference guides
- [4] The cube is held fixed in space
- [3] Letters specify turning that face 90° clockwise when looking directly at that face
- [3] **`U`** (Up / top face)
- [3] **`D`** (Down / bottom face)
- [3] **`L`** (Left face)
- [3] **`R`** (Right face)
- [3] **`F`** (Front face)
- [3] **`B`** (Back face)
- [3][5] **No modifier** (e.g., `R`): A single 90° clockwise quarter turn
- [4][5] **Prime / Inverted (`'`)** (e.g., `R'`): A 90° counterclockwise (anti-clockwise) quarter turn
- [2] *(Historical variant: Singmaster originally published this as `-1` before changing to an apostrophe
- [6] *(Historical variant: Singmaster originally published this as `-1` before changing to an apostrophe; some manuals label it `Ri` or `i` for "inverted"
- [5] **Double Turn (`2`)** (e.g., `R2`): A 180° half turn (two quarter turns)
- [6] They are fixed to the core and define the solved color of each face
- [6] **Edges:** 12 pieces (2 colors per piece)
- [6] **Corners:** 8 pieces (3 colors per piece)
- [4] Solving the first layer requires two distinct sequential phases: solving the **Cross (Edges)**, followed by solving the **Corners**
- [4][6] **Objective State:** The 4 edge pieces of the reference layer (typically White) are positioned around the matching center piece so that each edge’s secondary color aligns directly with the adjacent center piece (forming a correctly aligned cross)
- [4] Align the edge's non-white sticker with its matching lateral center using `U` or `D` slice setups, then turn that face into the white center (`F`, `F'`, or `F2`)
- [4] **Initial State:** The white edge piece is in position at the top face, but its orientation is inverted (the non-white color is on the top face and white is on the front side face)
- [4] $$\text{F U' R U}$$
- [4] **State Change:** Moves the flipped edge out of position, reorients it by turning the adjacent right layer, and restores the top alignment piece back in place
- [4][6] **Objective State:** All four 3-color corner pieces containing White are placed between their corresponding center pieces, completing the entire first face and its surrounding side ring (the complete "First Layer")
- [4] Identify a target corner piece located in the opposite (working) layer
- [4][6] Position it directly below/above the target slot using `U` or `D` turns until the slot sits between the two non-white center colors of the piece
- [4] $$\text{R U R'}$$
- [4] **State Change:** Lifts the corner out of the first layer and places it into the free working layer without permanently disrupting the cross edges (restored by `R'`)
- [4] $$\text{R U R'}$$
- [4] *State change:* Pairs the corner piece with the top edge/center slot and pulls it into solved orientation
- [4] $$\text{U R U' R'}$$
- [4] *State change:* Moves the corner away (`U`), exposes the slot (`R`), places the corner (`U'`), and locks the slot down (`R'`)
- [4] $$\text{(R U2 R') U' (R U R')}$$
- [4] *State change:* `R U2 R'` twists the corner orientation relative to the layer; `U'` repositions it; `R U R'` performs the final insertion

## Step 1: Move Notation Basics (Fact: Each move letter stands for turning that face ninety degrees clockwise while looking directly at it.)
Broadly (hunch): When a move is written as a single letter like R or F, how do you know which way to twist? Options: (1) Clockwise looking straight at that face (2) Clockwise looking down from the top (3) Counterclockwise looking straight at that face
Learner guessed: (1) Clockwise looking straight at that face
Broadly (teaching): Clockwise looking straight at that face is spot on. Each move letter stands for turning that face ninety degrees clockwise while looking directly at it. Every face turn is defined from your own point of view when looking straight at that specific face.
  - Hold the cube in front of you: Look straight at the front face. A move written as F means turning this front face one quarter turn clockwise, just like the hands of a clock.
  - Shift your gaze to another face: When a move says R, imagine looking straight at the right face and turning it ninety degrees clockwise.
  - The general rule: Each move letter stands for turning that face ninety degrees clockwise while looking directly at it.
Broadly (check): If you are following a sequence and see the move U, how do you turn the top face?
  (1) Turn the top face ninety degrees in whichever way matches clockwise on the front face. [wrong idea: Judging direction from the front face instead of looking directly at the face being turned]
  (2) Turn the top face ninety degrees clockwise while looking down at it. [right]
  (3) Turn the top face ninety degrees counterclockwise while looking down at it. [wrong idea: Turning counterclockwise instead of clockwise]
Learner picked: (2) Turn the top face ninety degrees clockwise while looking down at it., gut: sure (thinking: U means turning the up face clockwise while looking directly at it from above.)
Broadly (verdict it): That's it. You look directly at the top face and make a ninety-degree clockwise twist.

## Step 2: Move Notation Basics (Fact: An apostrophe marks a ninety-degree counterclockwise turn, and the number two marks a half turn.)
Broadly (hunch): What does an apostrophe after a letter change about the turn? Options: (1) It turns the face the opposite direction (2) It turns the face twice as far (3) It turns two adjacent layers together
Learner guessed: (1) It turns the face the opposite direction
Broadly (teaching): An apostrophe does turn the face in the opposite direction. It flips that ninety-degree turn from clockwise to counterclockwise. An apostrophe marks a ninety-degree counterclockwise turn, and the number two marks a half turn. The apostrophe reverses the standard clockwise direction, while the number two doubles the turn to one hundred eighty degrees.
  - The inverted turn: Looking straight at the right side, the move R turns it ninety degrees clockwise, so R' turns that same face ninety degrees counterclockwise.
  - The double turn: Adding a two, as in R2, means turning that face two quarter-turns in a row, which is one hundred eighty degrees.
  - The general symbol rule: Every letter by itself is a ninety-degree clockwise turn, an apostrophe makes it counterclockwise, and a 2 makes it a half turn.
Broadly (check): If an algorithm tells you to perform F' followed by F2, what does the front face do across those two moves?
  (1) It turns one hundred eighty degrees counterclockwise, then turns ninety degrees clockwise. [wrong idea: An apostrophe means two turns while a number indicates direction]
  (2) It turns ninety degrees counterclockwise, then turns one hundred eighty degrees. [right]
  (3) It turns ninety degrees counterclockwise, then turns ninety degrees counterclockwise again. [wrong idea: The apostrophe and the two both reverse the direction of a quarter turn]
Learner picked: (2) It turns ninety degrees counterclockwise, then turns one hundred eighty degrees., gut: sure (thinking: F' has an apostrophe so it is a quarter turn counterclockwise, and 2 means a half turn of 180 degrees.)
Broadly (verdict it): F' turns the front face ninety degrees counterclockwise, and F2 gives it a half turn.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first look at the fixed center pieces because the centers never change positions and determine what color each face must be. You use move notation where a letter means a ninety-degree clockwise turn looking directly at that face, an apostrophe makes it counterclockwise, and a 2 makes it a half turn, so you can precisely position pieces into their correct spots where all their colors match the surrounding centers. Each layer is solved one sticker at a time, so a solved piece never has to move again. With sequences like R U R', you can insert each corner into its proper spot because turning R opens the slot, U slides the corner in, and R' restores the cross, so the whole first layer and its side rows match their centers completely.
Broadly: You clearly laid out how center pieces set the face colors and how moves like R U R' open a slot, bring a corner in, and restore the cross. You mentioned that solved pieces never need to move again, so we'll go back over how solved pieces temporarily move out of the way during sequences.
  [missed, reopened: corner-insertion-trigger; wrong idea stated: a solved piece never moves again when solving other pieces]

## Step 3: Inserting First-Layer Corners (Fact: The sequence R U R' lifts a corner slot open, inserts the corner, and restores the cross.)
Broadly (hunch): How do you place a corner into the first layer without breaking the cross edge below it?
Learner: (skipped)
Broadly (teaching): You mentioned that a solved piece never has to move again once it is in place. In practice, already-solved pieces often must leave their home temporarily so a new piece can enter. The sequence R U R' lifts a corner slot open, inserts the corner, and restores the cross. The first turn brings the target slot up to meet the incoming piece, and the final opposite turn puts the cross edge right back where it started.
  - Step 1: Move 1 lifts the slot: You start with 4 solved cross edges on top; the 1st turn, R, rotates the right face 90 degrees clockwise, lifting the corner slot up into the top layer while temporarily displacing 1 cross edge.
  - Step 2: Move 2 inserts the corner: The 2nd turn, U, rotates the top face 90 degrees clockwise, bringing 1 target corner directly into that lifted slot.
  - Step 3: Move 3 restores the cross: The 3rd turn, R', rotates the right face 90 degrees counterclockwise, returning the 1 displaced cross edge back home and leaving all 4 cross edges intact with the new corner in place.
Broadly (check): What happens to the top layer if someone performs R and U to insert a corner, but forgets the final move R'?
  (1) The new corner reaches the top layer, but one cross edge remains displaced from its home position. [right]
  (2) The corner still enters the slot, but the cross stays intact because a corner can be inserted without touching or moving the slot at all. [wrong idea: moves can insert a corner without touching the slot at all]
  (3) The cross remains completely intact because earlier solved pieces are never disturbed by moves like R. [wrong idea: a solved piece never moves again when solving other pieces]
Learner picked: (1) The new corner reaches the top layer, but one cross edge remains displaced from its home position., gut: sure (thinking: The first turn R actually moves a solved cross edge out of the way to open the slot. If you don't do R' to undo it, that cross edge stays displaced.)
Broadly (verdict it): It. The first move lifted the slot and pulled an edge away, so omitting R' leaves that cross edge displaced.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you use the fixed centers to know which color belongs on each face. You follow notation where a single letter is a ninety-degree clockwise turn facing that side, an apostrophe means counterclockwise, and a 2 means a half turn. When solving pieces like the cross edges and corners, already-solved pieces actually have to move out of the way temporarily, like using R to lift a slot, U to bring the corner in, and R' to restore the cross edge back to its spot so the whole layer matches the centers.
Broadly: You tied the whole sequence together clearly, showing how fixed centers guide the colors and how moves like R U R' borrow and restore pieces to solve the layer. That completely lands it.
  [landed]

## Close
Broadly: You saw that every corner insert is really an undo sequence: opening a slot always temporarily displaces a cross edge, so the final move has to bring that edge right back home. The next layer builds directly on this balance, using pairs of moves that move solved pieces out of the way and return them without undoing your finished first layer.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [],
  "factualError": [
    {
      "step": 3,
      "note": "Broadly stated that you start with four solved cross edges on top and that R lifts the slot into the top layer, but turning U would scramble cross edges on top and R cannot lift a first-layer slot into the top layer if the cross is already on top."
    }
  ],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly guided the learner through notation and successfully dismantled their misconception that solved pieces never move during subsequent steps. However, its physical description of the corner insertion sequence mechanically confused the top and bottom layers of the cube."
}

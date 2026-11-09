Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the outer faces? Options: (1) They stay in the same positions relative to each other. (2) They travel to different faces just like edge pieces do. (3) They swap positions with corners whenever a face turns twice.
  Learner chose: They stay in the same positions relative to each other. (right) Thinking: Center pieces don't move from the middle, they stay fixed in place relative to each other.
- Q: Where can a piece with exactly two colored stickers end up on a solved cube? Options: (1) Only in a center slot after an odd number of turns. (2) In any corner slot or any edge slot on the cube. (3) Only in one of the twelve edge slots between two centers.
  Learner chose: Only in one of the twelve edge slots between two centers. (right) Thinking: Pieces with two stickers are edge pieces, so they have to go in edge slots between centers.
- Q: What does an apostrophe after a face letter mean in standard notation? Options: (1) Turn that face one quarter-turn counterclockwise. (2) Turn the opposite face one quarter-turn clockwise. (3) Turn that face one half-turn around.
  Learner chose: Turn that face one quarter-turn counterclockwise. (right) Thinking: The apostrophe means prime, which is a counterclockwise turn.
- Q: How do you decide which way is clockwise when turning the left face? Options: (1) Turn it in the exact same direction as a clockwise turn of the right face. (2) Look from the front face and match the top side's clockwise path. (3) Look directly at the left face and turn it like a clock on that wall.
  Learner chose: Look directly at the left face and turn it like a clock on that wall. (right) Thinking: You always look straight at the face you are turning to see clockwise.
- Q: What makes an edge piece correctly placed in the white cross? Options: (1) Its white sticker matches the white center and its side sticker matches the side center. (2) Its side sticker matches the adjacent corner sticker on that side. (3) Its white sticker touches the white center, regardless of the side sticker.
  Learner chose: Its white sticker touches the white center, regardless of the side sticker. (wrong) Thinking: Since you solve it one sticker at a time, you just need the white sticker touching the white center to solve that part.
- Q: How do you identify the exact spot where a white corner piece belongs? Options: (1) It belongs directly above the bottom corner that has the same colors. (2) It can go into any of the four corner slots on the white face. (3) It belongs between the white center and the two centers matching its other colors.
  Learner chose: It can go into any of the four corner slots on the white face. (wrong) Thinking: Since it's solved one sticker at a time, any corner on the white face works as long as the white sticker is there.

## Route
1. Cube Anatomy and Fixed Centers: Center pieces only rotate in place and never swap positions with each other. | An edge piece always has two colors and can only fit into an edge slot.
2. Standard Move Notation: A letter followed by an apostrophe means a quarter-turn counterclockwise looking directly at that face. | Clockwise turns are judged by looking straight at the named face, not from the front of the whole cube.
3. The White Cross: Placing all four white edge pieces around the yellow center makes it easy to align their side colors without disturbing the others. [page 3] | A white edge belongs in the cross only when its side sticker matches the side center before you rotate it down. [page 3, exact]
4. First-Layer Corners: A corner piece belongs in the one slot bordered by the three centers whose colors match all three of its stickers. [page 3] | Repeating the sequence R U R' U' rotates and drops a top-layer corner directly into the lower-right front slot without breaking the cross. [page 4, exact]

## Sources
[1] worldcubeassociation.org (https://regulations.worldcubeassociation.org/history/files/2014-04-03/wca-regulations-and-guidelines.pdf)
[2] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/history/official/2018-01-01/)
[3] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[4] [GUIDE] How to solve a Rubik's Cube [Beginner Method] [EFFORT POST] | Hypixel Forums (https://hypixel.net/threads/guide-how-to-solve-a-rubiks-cube-beginner-method-effort-post.5127407/)
[5] Keyhole F2L - Speedsolving.com Wiki (https://www.speedsolving.com/wiki/index.php/Keyhole_F2L)
[6] Edge Supertwist Method - Speedsolving.com Wiki (https://www.speedsolving.com/wiki/index.php/Edge_Supertwist_Method)
- [1][2] **Source:** *World Cube Association (WCA) Regulations, Article 12: Notation* (Regulation 12a1)
- [2] **Clockwise 90 degrees:**
- [2] `F` (front face)
- [2] `B` (back face)
- [2] `R` (right face)
- [2] `L` (left face)
- [2] `U` (upper face)
- [2] `D` (bottom face)
- [2] **Counter-clockwise 90 degrees:**
- [2] `F'`, `B'`, `R'`, `L'`, `U'`, `D'`
- [2] **180 degrees:**
- [2] `F2`, `B2`, `R2`, `L2`, `U2`, `D2`
- [3] **Source:** *Official Rubik’s® 3×3 Solve Guide* (Stages 1–3)
- [3] **Stage / Step 1: Daisy (White Edges Surrounding Yellow Center)**
- [3] Bring all white `EDGE` pieces to surround the yellow `CENTER` on the `UP` face
- [3] *Note:* Rotate the `UP` face to clear space to slide another white edge into position around the yellow center
- [3] **Stage / Step 2: The White Cross**
- [3] Keep the yellow face on top
- [3] Rotate the `UP` face to match the adjoining tile of a white edge piece to its side `CENTER`
- [2][3] Rotate the front face twice (`F2`) to move the white edge to the bottom white face
- [3] Repeat for all four white edge pieces until the white cross is completed on the bottom layer
- [3] **Stage / Step 3: The White Corners**
- [3] Position a white corner piece in the top layer directly above the empty bottom corner space where it belongs
- [3] Use fundamental trigger sequences to insert the corner into the bottom layer without disturbing the cross
- [3][4][5][6] **Sources:** *Speedsolving Wiki (Beginner Layer-by-Layer / Keyhole / Method Documentation)* & *Rubik's Guide Triggers*
- [4][6] `R U R' U'`
- [5][6] Used to orient and seat the white corner into the lower right front slot (`DFR`); repeated up to 5 times depending on whether the white sticker faces front, right, or up
- [4] `L' U' L U`
- [4] Used symmetrically to insert corners into the lower left front slot (`DFL`)
- [5] `R U' R'` or `F U F'`

## Step 1: The White Cross (Fact: Placing all four white edge pieces around the yellow center makes it easy to align their side colors without disturbing the others.)
Broadly (hunch): When setting up the white edges around the yellow center, why do you turn the top face before sliding a new edge in? Options: (1) To clear an empty space so you do not knock out a white edge you already placed (2) To lock the yellow center piece tightly in place (3) To flip the bottom layer so white faces upward
Learner guessed: (1) To clear an empty space so you do not knock out a white edge you already placed
Broadly (teaching): Turning the top face clears an open slot so bringing up a new piece leaves the ones you already positioned right where they are. Placing all four white edge pieces around the yellow center makes it easy to align their side colors without disturbing the others. Gathering the edges around the opposite center gives you a holding area where each piece can turn freely into place before heading to the white side.
  - Park the pieces on top: The yellow center sits directly opposite the white center. Bringing each white edge piece up around yellow keeps them all visible in one open layer.
  - Match one color pair at a time: Because each edge piece has two colors, its side sticker must line up with a side center. On the yellow face, you can spin the top layer until one edge matches its partner center without moving the rest of the cube.
  - Send each edge home safely: Once an edge matches its side center, turning that side face a half turn sends the edge straight to the white center, locked securely in place.
Broadly (check): A learner has three white edges parked around the yellow center and spots the fourth edge in the middle layer. What should they check before rotating the middle piece up into the top layer?
  (1) Check that an empty slot sits directly above the piece so an existing white edge is not pushed away. [right]
  (2) Check that the fourth edge matches the color order of the three pieces already on top. [wrong idea: edges-must-be-inserted-in-a-fixed-color-order]
  (3) Check that the fourth edge's side sticker matches its center before moving it up. [wrong idea: side-stickers-must-match-before-reaching-yellow]
Learner picked: (1) Check that an empty slot sits directly above the piece so an existing white edge is not pushed away., gut: sure (thinking: The text said you clear an open slot so bringing up a new piece doesn't knock out or push away the ones already there.)
Broadly (verdict it): That's it. Turning the top layer until an open slot sits above the piece keeps the edges you already parked safe.

## Step 2: The White Cross (Fact: A white edge belongs in the cross only when its side sticker matches the side center before you rotate it down.)
Broadly (hunch): Once a white edge on the yellow top layer matches its side center, how do you send it straight down to the white face? Options: (1) Turn that side face 180 degrees (2) Turn the bottom face 90 degrees (3) Turn the top face 180 degrees
Learner guessed: (1) Turn that side face 180 degrees
Broadly (teaching): Turning that side face 180 degrees sends the edge directly down to the white face. A white edge belongs in the cross only when its side sticker matches the side center before you rotate it down. Rotating the matching side face keeps both stickers locked to their centers when the white sticker reaches the bottom.
  - Line up the side color first: Turn the top face until the edge piece's side sticker sits over the center of the exact same color.
  - Rotate down to white: Turn that matching side face two quarter-turns so the white sticker meets the white center on the bottom.
Broadly (check): A white-and-red edge is parked on the yellow top face, but it sits directly above the green center. What must happen before rotating that edge down to the white face?
  (1) Rotate the entire cube until the red center is under the white-and-red edge. [wrong idea: turn the entire cube rather than the top layer]
  (2) Turn the green face two turns immediately to get the white sticker down. [wrong idea: rotate side face immediately regardless of alignment]
  (3) Turn the top face until the red sticker lines up with the red center. [right]
Learner picked: (3) Turn the top face until the red sticker lines up with the red center., gut: sure (thinking: The text says to turn the top face until the edge piece's side sticker sits over the center of the same color.)
Broadly (verdict it): That's it. Matching the red sticker to the red center first ensures both colors land on their matching centers once rotated down.

## Step 3: First-Layer Corners (Fact: A corner piece belongs in the one slot bordered by the three centers whose colors match all three of its stickers.)
Broadly (hunch): Where should a corner piece sit before you insert it into its bottom slot? Options: (1) Directly above the slot where it belongs (2) Directly opposite the slot across the bottom layer (3) Anywhere on the top layer
Learner guessed: (1) Directly above the slot where it belongs
Broadly (teaching): Putting the piece directly above its target slot is exactly how to line it up before moving it down. A corner piece belongs in the one slot bordered by the three centers whose colors match all three of its stickers. Centers never swap positions, so each corner slot on the cube is permanently defined by the three centers meeting at that vertex.
  - Read all three colors on the corner: Every corner piece has three stickers. A white corner piece will have white plus two side colors, like blue and red.
  - Find the matching trio of centers: Look for the single corner pocket surrounded by the white center and those two specific side centers.
Broadly (check): You find a corner piece with white, green, and orange stickers. Which corner slot on the bottom layer does it belong in?
  (1) The slot between the white center and the green center, regardless of the third center. [wrong idea: match-only-one-side-color]
  (2) Any open bottom slot where the white sticker can face downward. [wrong idea: any-white-corner-fits-any-white-slot]
  (3) The slot bordered by the white, green, and orange centers. [right]
Learner picked: (3) The slot bordered by the white, green, and orange centers., gut: sure (thinking: The text directly says a corner piece belongs in the one slot bordered by the three centers whose colors match all three stickers.)
Broadly (verdict it): That is it. A corner only belongs where all three of its colors match the three surrounding centers.

## Step 4: First-Layer Corners (Fact: Repeating the sequence R U R' U' rotates and drops a top-layer corner directly into the lower-right front slot without breaking the cross.)
Broadly (hunch): What happens when you repeat the sequence R U R' U' with a target corner above the lower-right front slot? Options: (1) The corner twists and drops into the lower-right slot without breaking the cross (2) The entire top layer swaps with the bottom layer (3) All four edges on the white cross turn counter-clockwise
Learner guessed: (1) The corner twists and drops into the lower-right slot without breaking the cross
Broadly (teaching): You noticed that the sequence twists and drops the corner into place while leaving the cross intact. Repeating the sequence R U R' U' rotates and drops a top-layer corner directly into the lower-right front slot without breaking the cross. Each repetition cycles the corner between the top and bottom positions while changing its orientation and restoring the rest of the cube.
  - Hold the target slot at the lower-right front: Place the target corner in the top layer directly above its matching slot.
  - Run the sequence until the piece aligns: Perform R U R' U' up to five times until the corner sits in place with its white sticker facing down.
Broadly (check): A corner sits in the lower-right front slot, but its white sticker faces the front instead of the bottom. What happens if you repeat R U R' U'?
  (1) The corner cycles out, twists, and drops back in correctly. [right]
  (2) The corner twists down into place, but the white cross breaks. [wrong idea: the algorithm breaks previously solved cross edges]
  (3) The corner stays trapped with the white sticker facing front. [wrong idea: once in the slot the sequence cannot reorient it]
Learner picked: (1) The corner cycles out, twists, and drops back in correctly., gut: sure (thinking: The text says each repetition cycles the corner between the top and bottom positions and twists it into place without breaking the rest.)
Broadly (verdict it): That's it. Repeating the sequence cycles the corner until the white sticker faces down.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first park all the white edges around the yellow center. Then you line up each edge's side sticker with its matching center and turn that face 180 degrees to make the white cross. Once an edge is placed there, it's solved and stays put forever. Next, you find each white corner, put it above the spot between the three centers that match all its colors, and repeat R U R' U' until it drops in with the white sticker facing down.
Broadly: You laid out how parking the edges on yellow lines up their side centers to form the cross, and how lining up corners lets R U R' U' drop them cleanly into place. Every piece of the layer connects soundly in your own words.
  [landed]

## Close
Broadly: You shifted from trying to solve the cube sticker by sticker to solving full pieces that match every center they touch. With your entire white layer locked in, the middle layer starts by matching edge pieces to their side centers without disturbing that base.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 3,
      "note": "Option 3 directly mirrored the teaching's phrasing ('bordered by the three centers whose colors match') by just inserting the colors, allowing the learner to pass via trivial text matching without reasoning."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly successfully guided the learner through each stage of solving the first layer, replacing their initial sticker-by-sticker misconception with a piece-oriented approach. By the end, the learner clearly explained the entire sequence from the daisy cross to corner placement in their own words."
}

Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the six center pieces when you turn the faces of a standard cube? Options: (1) They swap positions with corner pieces and travel around the cube. (2) They swap places with edge pieces whenever a face is turned ninety degrees. (3) They stay fixed in place relative to each other while other pieces move.
  Learner chose: They stay fixed in place relative to each other while other pieces move. (right) Thinking: The center pieces don't move from their spots relative to each other, so the colors always stay in the same place.
- Q: How many stickers are on any edge piece of a standard cube? Options: (1) Three stickers. (2) One sticker. (3) Two stickers.
  Learner chose: Two stickers. (right) Thinking: An edge piece sits between two centers, so it has two colored sides or stickers.
- Q: What does an apostrophe after a face letter mean in standard notation? Options: (1) Turn the opposite face clockwise looking straight at it. (2) Turn that face one hundred eighty degrees. (3) Turn that face counterclockwise looking straight at it.
  Learner chose: Turn that face counterclockwise looking straight at it. (right) Thinking: The apostrophe means prime, which is counterclockwise.
- Q: How do you tell which direction is clockwise for the bottom face? Options: (1) Turn it in the exact same physical direction that turns the top face clockwise. (2) Look straight at the bottom face and turn it in the direction a clock moves. (3) Follow the clockwise direction of the front face while holding the cube still.
  Learner chose: Look straight at the bottom face and turn it in the direction a clock moves. (right) Thinking: Clockwise always means looking directly at the face you are turning and following how a clock moves.
- Q: What makes an edge piece correctly placed in the first layer cross? Options: (1) Its side sticker matches the color of the adjacent corner piece. (2) Its top sticker matches the top center and its side sticker matches the side center. (3) Its top sticker matches the top center, regardless of the side color.
  Learner chose: Its top sticker matches the top center, regardless of the side color. (wrong) Thinking: Since we're solving the first layer sticker by sticker, as long as the top sticker matches the top center to form the cross, it's in the right spot.
- Q: Where must a corner piece with white, red, and blue stickers end up when white is the top face? Options: (1) Any corner spot on the top face as long as the white sticker points up. (2) Between the white, red, and blue centers with all three colors aligned. (3) Between the red and blue centers on the bottom layer with white facing down.
  Learner chose: Any corner spot on the top face as long as the white sticker points up. (wrong) Thinking: Since we're doing the first layer sticker by sticker, as long as the white sticker is on top it doesn't matter which corner spot it's in.

## Route
1. Cube Anatomy and Centers: Center pieces on a standard cube cannot move relative to one another. | A cube has single-color centers, two-color edges, and three-color corners.
2. Move Notation Basics: An apostrophe or prime symbol after a face letter means turning that face counterclockwise. | Clockwise turns are determined by looking directly at the face being turned.
3. The First Layer Cross: Placing all four white edges around the yellow center makes it simple to align their side colors without disturbing the rest of the cube. [page 3, exact] | Turning the top face to match an edge's side sticker with its side center, then turning that face 180 degrees with F2, locks the edge into the white cross. [page 3, exact]
4. First Layer Corners: A corner piece belongs directly between the three centers that share its three colors. [page 1, exact] | Positioning a white corner directly above its target slot and executing R U R' inserts it into the bottom layer without breaking the cross. [page 1, exact]

## Sources
[1] website-files.com (https://cdn.prod.website-files.com/6a60d3f468ef7bcb557441c1/6ab13a8a81eca35c7ab17e5d_26_RUBIKS_SolveGuide_8.5x14_ONLINE.pdf)
[2] Understanding Rubik’s Cube Notation For Every WCA Puzzle (https://www.cubelelo.com/blogs/cubing/understanding-rubik-s-cube-notation-for-every-wca-puzzle)
[3] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[4] Beginner's Method | WikiCube | Fandom (https://rubiks.fandom.com/wiki/Beginner%27s_Method)
[5] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
[6] ctfassets.net (https://assets.ctfassets.net/r3qu44etwf9a/6kAQCoLmbXXu29TTuArrk1/404118e1f9bfb6f9997157a284bbc572/Rubiks_Solution-Guide_3x3.pdf)
- [1][2][3] Here is the reference material gathered from standard Rubik's solve guides (including the official Rubik’s brand guide and standardized Singmaster/WCA notation documentation)
- [2][4] **6 Faces:** Front ($F$), Back ($B$), Up ($U$), Down ($D$), Left ($L$), Right ($R$)
- [5][6] **Fixed Centers:** Center pieces have 1 colored sticker, are fixed to the core, determine the color of the face, and never change relative positions
- [6] Standard opposite pairs: White opposite Yellow, Green opposite Blue, Red opposite Orange
- [3][5] **Face Letter alone (e.g., $F$, $U$, $R$, $L$):** Turn that face 90° clockwise as viewed directly facing that side
- [3][5] **Letter with prime symbol (e.g., $F'$, $U'$, $R'$, $L'$):** Turn that face 90° counter-clockwise (inverted)
- [3] **Letter followed by 2 (e.g., $F2$, $U2$):** Turn that face 180° (two quarter-turns; clockwise or counter-clockwise produces the same result)
- [5] **The White Cross** (oriented and permuted relative to the side centers)
- [1] **The First-Layer White Corners** (matching adjacent side colors to complete the entire first layer)
- [3] **Target State:** Form a "Daisy" by bringing all 4 white edge pieces around the Yellow center on the $U$ face
- [3] Find white edge pieces in the middle, top, or bottom layers
- [3] If an edge is in the middle layer, rotate $F$ or $R$ to lift it to $U$
- [3] If the destination spot on $U$ already has a white edge, rotate $U$ to clear an open non-white spot before executing the insertion turn
- [3] `F U' R` or `F' U L'` to reorient and insert it
- [1][3] **Orientation:** Keep Yellow center on $U$, White center on $D$
- [1][3] Look at one white edge piece currently on the $U$ face and inspect its non-white side sticker
- [1][3] Turn the $U$ face ($U$, $U'$, or $U2$) until that edge's side sticker matches the side center directly below it (e.g., red edge matches red center)
- [1][3] Rotate that matching front face 180 degrees using **`F2`**
- [1][3] *Effect on state:* Moves the white edge to the $D$ face, connecting the white sticker directly to the white center while locking its side sticker into its matching side center
- [1][3] Repeat this exact process for all four white edges
- [1][3] **Resulting State:** White cross completed on the $D$ face with all 4 edge side colors aligned with their respective center pieces
- [1] `R U R' U'` (or simply `R U R'`)
- [1] `L' U' L U` (or simply `L' U' L`)
- [1] Locate a corner piece with a white sticker in the top layer ($U$)
- [1] Look at its two non-white colors (e.g., Red and Blue)
- [1] Rotate the $U$ face to move this corner directly above its intended target slot between the corresponding centers (e.g., positioned at the front-right slot directly above the Red and Blue centers)
- [1] Execute Right Trigger: **`R U R'`**
- [1] *Effect on state:* Inserts the corner cleanly into the bottom layer without disturbing the White cross
- [1] Execute Left Trigger: **`L' U' L`**
- [1] *Effect on state:* Inserts the corner into the bottom layer with white facing down
- [1] Repeat until all four corners are in place
- [5] The entire white face is solid, and all adjacent bottom-layer row stickers match the center colors of all four side faces, completing the entire First Layer

## Step 1: The First Layer Cross (Fact: Placing all four white edges around the yellow center makes it simple to align their side colors without disturbing the rest of the cube.)
Broadly (hunch): When building toward a white cross, why might someone gather the white edges around the opposite yellow center first? Options: (1) It lets you line up side colors before moving each edge into place (2) It locks the bottom corners into place early (3) It turns every edge piece upside down automatically
Learner guessed: (1) It lets you line up side colors before moving each edge into place
Broadly (teaching): Gathering white edges around the yellow center lets you freely line up each edge's side color before moving it into its final spot. Placing all four white edges around the yellow center makes it simple to align their side colors without disturbing the rest of the cube. The yellow face gives you a free staging area where you can turn edges and match their side colors one at a time without breaking edges you already solved.
  - Collect edges on the staging face: Bring all four white edge pieces up around the yellow center, forming a pattern often called a daisy.
  - Match one side color at a time: Turn the layer holding your gathered edges to line up an edge piece's side sticker with the matching side center.
  - Send each edge down safely: Rotate that matched side face to drop the white edge to the bottom white face, leaving the remaining staging edges intact.
Broadly (check): Suppose you have already gathered all four white edges around the yellow center. What happens if you immediately flip them straight down to the white face without matching their side colors first?
  (1) The edges will land correctly because grouping them around the yellow center already lined up their side colors. [wrong idea: gathering around yellow automatically solves side alignment]
  (2) The white cross forms on the bottom, but the edge side stickers will not match their side centers. [right]
  (3) Flipping an edge down to the white face knocks the other three white edges off the yellow center. [wrong idea: flipping one edge breaks the other three edges on yellow]
Learner picked: (2) The white cross forms on the bottom, but the edge side stickers will not match their side centers., gut: think-so (thinking: The text talked about matching the side stickers with their side centers first, so if you don't do that they won't match.)
Broadly (verdict it): The white stickers will all sit on the bottom face, but their side colors will be mismatched with the side centers.

## Step 2: The First Layer Cross (Fact: Turning the top face to match an edge's side sticker with its side center, then turning that face 180 degrees with F2, locks the edge into the white cross.)
Broadly (hunch): Once a white edge around the yellow center matches its side center color, how do you move it to the bottom white face? Options: (1) Turn that matching side face by a half-turn (180 degrees) (2) Turn the top face counterclockwise once (3) Turn the entire cube upside down without moving any face
Learner guessed: (1) Turn that matching side face by a half-turn (180 degrees)
Broadly (teaching): A half-turn of 180 degrees sends that matched edge straight down to the opposite face. Turning the top face to match an edge's side sticker with its side center, then turning that face 180 degrees with F2, locks the edge into the white cross. A 180-degree turn of that side face carries the edge from the top layer directly to the bottom without breaking its alignment with the side center.
  - Match the side sticker: Turn the top face until the edge piece's side sticker shares the same color as the center right below it.
  - Execute F2: Turn that front face 180 degrees so the white sticker leaves the top layer and joins the bottom face, locking both colors into place.
Broadly (check): Suppose a white-and-red edge is on the top face, matched up with the red front center. What happens if you perform a 90-degree turn (F) instead of F2?
  (1) The edge locks into the white cross, but its red sticker ends up swapped with the opposite center. [wrong idea: direction must reverse to align]
  (2) The edge stops in the middle layer, leaving the white cross on the bottom incomplete. [right]
  (3) The edge arrives at the bottom face, but its white sticker points to the side instead of downward. [wrong idea: 90 degrees reaches the bottom face]
Learner picked: (2) The edge stops in the middle layer, leaving the white cross on the bottom incomplete., gut: think-so (thinking: F2 sends it all the way down to the bottom face, so just F must only move it halfway into the middle layer and leave the cross incomplete.)
Broadly (verdict it): A 90-degree turn moves the piece halfway, leaving it stranded between the top and bottom faces. Turning it the full 180 degrees with F2 brings it down to lock into the white cross.

## Step 3: First Layer Corners (Fact: A corner piece belongs directly between the three centers that share its three colors.)
Broadly (hunch): Where does a corner piece with white, red, and blue stickers belong on a solved cube? Options: (1) Between the white, red, and blue centers (2) Next to the yellow center opposite the white side (3) In any bottom corner slot as long as white faces down
Learner guessed: (3) In any bottom corner slot as long as white faces down
Broadly (teaching): A corner piece doesn't just need its white sticker facing down on the bottom layer. It must also match both side colors around it. A corner piece belongs directly between the three centers that share its three colors. Each corner piece has three unique stickers, so only one specific corner slot touches all three matching center colors.
  - Every corner has three colors: A corner piece carries three stickers.
  - Only one slot matches all three: Because center colors define each face, a corner fits only where its three colors meet the three centers that share those exact colors.
Broadly (check): A corner piece has white, green, and orange stickers, and white is on the bottom face. Which slot does this corner belong in?
  (1) Any bottom corner slot, as long as the white sticker is pointing downward. [wrong idea: any corner slot on the matching base face is fine]
  (2) Any slot between the white and green centers, regardless of whether orange matches. [wrong idea: only one side center needs to match]
  (3) The slot sitting directly between the white, green, and orange centers. [right]
Learner picked: (3) The slot sitting directly between the white, green, and orange centers., gut: think-so (thinking: The text directly says a corner piece belongs directly between the three centers that share its three colors.)
Broadly (verdict it): That's it. Every corner piece belongs exactly where its three colors meet those three center faces.

## Step 4: First Layer Corners (Fact: Positioning a white corner directly above its target slot and executing R U R' inserts it into the bottom layer without breaking the cross.)
Broadly (hunch): How do you slide a top corner into the bottom layer without scrambling the white cross you already made? Options: (1) Use a short sequence like R U R' to open the slot and place it (2) Turn the front face 180 degrees directly into the slot (3) Rotate the bottom face until the empty corner slot appears
Learner guessed: (3) Rotate the bottom face until the empty corner slot appears
Broadly (teaching): Rotating the bottom face breaks the white cross edges you just aligned with their side centers. Positioning a white corner directly above its target slot and executing R U R' inserts it into the bottom layer without breaking the cross. R lifts the target slot up to the top layer, U pairs the corner into it, and R' returns the slot to the bottom with the white cross restored.
  - Position above the slot: Turn the top layer to place the corner directly above the three centers where it belongs, keeping the target slot at the front right.
  - Open, pair, and restore: R brings the bottom-layer slot up into the top layer. U moves the corner into that slot, and R' drives the slot straight back down to the bottom.
Broadly (check): Suppose you position a white corner directly above its target slot at the front right and turn R, but then forget to do U before turning R'. What happens to the cube?
  (1) The white cross remains intact, but the corner stays in the top layer. [right]
  (2) The corner still drops into the target slot, but with its colors flipped. [wrong idea: the corner somehow falls into the slot without the pairing move]
  (3) The white cross edges on the bottom are broken and displaced. [wrong idea: turning the right face scrambles the bottom cross permanently even with R']
Learner picked: (1) The white cross remains intact, but the corner stays in the top layer., gut: think-so (thinking: The text says R' returns the slot and restores the cross, and U was the step that pairs the corner into it, so without U the cross remains intact but the corner didn't go in.)
Broadly (verdict it): That's it. R lifted the slot and R' restored it, leaving the corner unmoved on top because U never paired it.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make the white cross on the bottom by putting white edges around the yellow center, matching their side stickers to the side centers, and turning the side face 180 degrees with F2. Then you put the corners between their three matching centers by putting them on top and using R U R' so the bottom cross doesn't get messed up.
Broadly: You connected how building the cross around yellow lets you match side centers before sending edges down with F2, and how R U R' drops each corner into its three-center slot safely. That completes the whole first layer without breaking what you already built.
  [landed]

## Close
Broadly: You saw that every single piece on the cube has exactly one true home determined by matching every one of its colors to its neighboring centers, not just the white one. With the entire white layer locked in and its side colors matching their centers, you are ready to use those established side colors to slot the four middle-layer edge pieces into place.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 3,
      "note": "The check asked where a corner with white, green, and orange stickers belongs, allowing the learner to pass simply by matching the teaching's phrasing that a piece belongs 'between the three centers that share its three colors'."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "The structured sequence helped the learner overcome misconceptions about single-sticker solving and successfully explain how to complete the first layer using standard notation. However, the check on corner placement permitted a superficial echo of the rule without demanding genuine geometric deduction."
}

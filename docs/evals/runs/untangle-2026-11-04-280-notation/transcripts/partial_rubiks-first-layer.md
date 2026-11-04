Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: What happens to the white center piece when you make turns on a standard Rubik's cube? Options: (1) It travels to different positions across the faces of the cube. (2) It rotates in place and always remains opposite the yellow center. (3) It swaps positions with outer corners as layers turn past each other.
  Learner chose: It rotates in place and always remains opposite the yellow center. (right) Thinking: Center pieces don't move from the middle, they just stay opposite each other.
- Q: You face the green side directly and see the move 'F prime'. How do you turn the front face? Options: (1) Turn the front face a half-turn of one hundred eighty degrees. (2) Turn the front face ninety degrees counter-clockwise. (3) Turn the front face ninety degrees clockwise, like a clock hand.
  Learner chose: Turn the front face ninety degrees counter-clockwise. (right) Thinking: Prime means counter-clockwise.
- Q: A white edge sits on the white face, but its side color does not match the adjacent center. What must happen? Options: (1) Move the edge out of the face and place it next to its matching center. (2) Leave the edge in place, because a turn of the top layer fixes all side colors at once. (3) Leave the edge in place, because only the white face color matters for the cross.
  Learner chose: Leave the edge in place, because only the white face color matters for the cross. (wrong) Thinking: The white sticker is already on the white side, so that part is done and shouldn't need to move.
- Q: How do you pick the correct corner piece to complete a spot between the white, red, and blue centers? Options: (1) Find any corner piece that has a white sticker on it. (2) Find the unique piece with white, red, and blue stickers. (3) Find any piece that contains both red and blue, regardless of sticker count.
  Learner chose: Find the unique piece with white, red, and blue stickers. (right) Thinking: A corner has three colors, so it needs to have all three matching colors: white, red, and blue.
- Q: A corner sits directly above its target slot with its white sticker facing right. What does the sequence R U R' do? Options: (1) It rotates the center pieces without moving the corner into the slot. (2) It drops the corner into its target slot with white facing downward. (3) It breaks the bottom cross and flips the adjacent edge outward.
  Learner chose: It drops the corner into its target slot with white facing downward. (right) Thinking: I think R U R' is the move that inserts the corner down into place.

## Route
1. Cube Anatomy and Move Notation: Center pieces never move relative to each other and define the solved color of each face. | A letter followed by an apostrophe means turning that face ninety degrees counter-clockwise when looking directly at it.
2. First Layer Corners: Each corner piece has three colors and must match the three centers surrounding its specific slot. | Repeating the four-move trigger R U R' U' rotates and inserts a corner piece into its target slot directly below.
3. The White Cross: Each edge of the white cross must match both the white center and the side center it touches. [page 6] | Aligning an edge's side color with its matching center on the yellow face lets a 180-degree turn lock it into the white cross. [page 6, exact]

## Sources
[1] WCA Regulations | World Cube Association (https://www.worldcubeassociation.org/regulations/)
[2] stanford.edu (https://cube.stanford.edu/class/files/rubiks_cube_solution.pdf)
[3] Meep. (https://meep.cubing.net/wcanotation.html)
[4] rossnazirullah.com (https://rossnazirullah.com/students/images/rubiks.pdf)
[5] wpmucdn.com (https://cpb-us-e1.wpmucdn.com/sites.psu.edu/dist/f/40213/files/2016/01/Instruction-Set-1acg50h.pdf)
[6] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
- [1][2] According to the official **World Cube Association (WCA) Regulations** (and university-archived guides, e.g., Stanford / Lucas Garron)
- [3] **U** = Up face
- [3] **D** = Down face
- [3] **L** = Left face
- [3] **R** = Right face
- [3] **F** = Front face
- [3] **B** = Back face
- [2][3] A single letter by itself (e.g., `F`, `R`, `U`) indicates turning that face **90 degrees clockwise** relative to looking directly at that face
- [2][3] A letter followed by an apostrophe or prime symbol (e.g., `F'`, `R'`, `U'`) indicates a **90 degree counter-clockwise** turn
- [4][5] *(Note: In older Rubik’s guides, this is sometimes marked with an “i”, such as `Ri`, `Ui`, `Fi`)*
- [2][3] A letter followed by the number **2** (e.g., `F2`, `U2`, `R2`) indicates a double turn (**180 degrees**)
- [6] According to official guides from **Rubik's / Seven Towns** and **CubeSkills**
- [6] **Objective:** Form a cross (typically the white cross) on the first face such that all four edge pieces match both the center on the first face and the adjacent side center pieces
- [6] Position all 4 white edge pieces around the opposite yellow center on the `U` face to form a "daisy"
- [6] For each edge, rotate `U` until the adjacent color of the edge matches its corresponding side center
- [6] Turn that front face 180 degrees (`F2`) to move the edge down to the white center on the bottom layer
- [6] Repeat for all four edges
- [2][6] According to reference guides from **Stanford (Chang & Garron)**, **Rubik's Guide**, and **CubeSkills**
- [2] Keep the completed cross on the bottom (`D` face, white)
- [2] Locate a corner piece containing white on the top layer (`U`)
- [2] Rotate `U` until that corner is positioned directly above where it belongs, placing it at the **UFR** (Up-Front-Right) position
- [2] `R U R'`
- [2] `U R U' R'` (or `F' U' F`)
- [2] `(R U2 R') U' (R U R')` (or `R U2 R'` / `F' U2 F` to orient the sticker to the side, then re-insert)
- [2] Apply `R U R'` to displace it into the top layer, then solve it using one of the cases above

## Step 1: The White Cross (Fact: Each edge of the white cross must match both the white center and the side center it touches.)
Broadly (hunch): When you put a white edge in place on the white face, what matters about its second color? Options: (1) It must match the side center next to it (2) It can touch any side center (3) It only matters once all corners are placed
Learner guessed: (2) It can touch any side center
Broadly (teaching): You might expect the side color could touch any side center as long as white is on top. In a completed cross, that second color can only go to one specific place. Each edge of the white cross must match both the white center and the side center it touches. Centers never change their positions relative to one another, so every edge piece has only one solved spot on the entire cube.
  - Every edge has two stickers: A white edge piece always shares its piece with one side color, such as red, blue, orange, or green.
  - Centers set each face's color: Because the centers never swap places, the side sticker on your white edge must line up with the center of that same color.
  - Both colors lock the piece in place: If the white sticker touches the white center while the side sticker sits next to the wrong center, that edge is not in its solved home.
Broadly (check): A white-and-red edge piece sits on the white face, but touches the blue center. What does this mean for the cross?
  (1) The edge is finished because turning the middle layer later will align all the colors. [wrong idea: turning the center face later will fix misplaced edges]
  (2) The edge is in the wrong place because red does not match the blue center. [right]
  (3) The edge is finished because its white sticker correctly meets the white center. [wrong idea: an edge belongs wherever its white sticker matches the white face]
Learner picked: (2) The edge is in the wrong place because red does not match the blue center., gut: think-so (thinking: The lesson just said both colors have to match, so if red doesn't match blue then it's in the wrong place.)
Broadly (verdict it): That is it. Because the side color touches the wrong center, the edge must move to the red side.

## Step 2: The White Cross (Fact: Aligning an edge's side color with its matching center on the yellow face lets a 180-degree turn lock it into the white cross.)
Broadly (hunch): If a white edge is lined up with its matching side center on the yellow layer, how far do you turn that side to put it in the white cross? Options: (1) 90 degrees (2) 180 degrees (3) 270 degrees
Learner guessed: (2) 180 degrees
Broadly (teaching): A 180-degree turn of that side face is exactly what swings the edge from yellow down to white. Aligning an edge's side color with its matching center on the yellow face lets a 180-degree turn lock it into the white cross. White sits directly opposite yellow on a standard cube, so rotating the matching side face halfway around takes the edge straight between the two opposite centers.
  - Match the side sticker first: Turn the yellow layer until the edge piece's side color sits directly over its matching side center.
  - Swing it to the opposite face: Because white is directly opposite yellow, a 180-degree turn of that side face moves the edge into the white layer while keeping the side color matched.
Broadly (check): A white edge sits on the yellow face, and its side color does not match the side center below it yet. What move must happen before turning that side 180 degrees?
  (1) Turn that side face 90 degrees to force the side colors to line up. [wrong idea: turn the side face immediately without matching]
  (2) Turn the yellow layer until the edge's side color matches its side center. [right]
  (3) Turn the white face until its center aligns with the edge above it. [wrong idea: turn the white face to meet the edge]
Learner picked: (2) Turn the yellow layer until the edge's side color matches its side center., gut: think-so (thinking: The text just said to turn the yellow layer until the side color matches the side center.)
Broadly (verdict it): That's it. Aligning the side colors first ensures the 180-degree turn locks the edge into the cross correctly.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you make the white cross by lining up the side colors on the yellow face and doing a 180-degree turn so both colors match the centers. Then you put in the corners with three colors using move notation like R U R' U' until the whole bottom layer is solved.
Broadly: You tied the whole layer together, from matching the edge colors around the cross with a half turn to slotting the three-color corners with R U R' U'. You have the full sequence clear in your mind.
  [landed]

## Close
Broadly: You saw that every edge and corner piece belongs to one exact home defined by all the center colors around it, not just the white one. With the white cross and its surrounding corners locked into place, the middle layer begins by matching edge pieces along the sides.

---

{
  "prematureAdvance": [],
  "hunchLeak": [],
  "echoAccepted": [
    {
      "step": 2,
      "note": "The correct option \"Turn the yellow layer until the edge's side color matches its side center\" nearly duplicated the bullet \"Turn the yellow layer until the edge piece's side color sits directly over its matching side center\", allowing the learner to pass by phrase-matching without applying reasoning."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [],
  "goalLanded": true,
  "summary": "Broadly effectively targeted the learner's gap regarding edge placement and the daisy method to complete the first layer. The learner was able to explain the entire first-layer sequence in their own words at the end."
}

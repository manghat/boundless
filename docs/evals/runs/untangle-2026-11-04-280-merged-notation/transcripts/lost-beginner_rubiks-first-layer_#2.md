Goal: Solve the first layer of a Rubik's cube using standard move notation

## Edge Finding
- Q: Which pieces determine what color an entire face will be when solved? Options: (1) The single center piece on that face. (2) The four edge pieces bordering that face. (3) The four corner pieces on that face.
  Learner chose: I don't know Thinking: I'm not really sure how the cube is built or which pieces fix the colors.
- Q: When is an edge piece in the white cross correctly placed? Options: (1) When both of its stickers match the colors of the two neighboring corner pieces. (2) When its white sticker touches the white center and its other sticker matches the neighbor center. (3) When its white sticker sits next to the white center, regardless of its other sticker.
  Learner chose: I don't know Thinking: I really don't know much about how the pieces need to line up.
- Q: How do you identify which slot a corner piece belongs in? Options: (1) Find the slot bounded by the three centers matching its three colors. (2) Find the slot sitting next to any two completed cross edges. (3) Find any open corner slot on the face sharing its base color.
  Learner chose: I don't know Thinking: I don't really know how corners work either.

## Route
1. Cube Anatomy: The six center pieces are fixed in position relative to each other and define the solved color of each face. [page 4] | A Rubik's cube has twelve edge pieces with two colors each and eight corner pieces with three colors each. [page 4, exact]
2. Move Notation: A single letter turns that face 90 degrees clockwise, an apostrophe turns it counter-clockwise, and a number 2 turns it 180 degrees. [page 2, exact]
3. First Layer Cross: A first-layer cross edge is correctly solved only when its side sticker matches the adjacent center piece color. [page 4] | Aligning a white edge with its matching side center on the top layer and turning that face 180 degrees seats the edge into the bottom cross. [page 5, exact]
4. First Layer Corners: A first-layer corner piece belongs in the slot directly between the three centers matching its three colors. [page 5]

## Sources
[1] Singmaster notation - Speedsolving.com Wiki (https://www.speedsolving.com/wiki/index.php/Singmaster_notation)
[2] WCA 3x3 (https://www.randelshofer.ch/cubetwister/doc/notations/wca_3x3.html)
[3] thejokerhouse.com (https://thejokerhouse.com/en/content/104-rubiks-cube-notation)
[4] solvethecube.com (https://solvethecube.com/)
[5] Rubik's® | 3×3 Solve Guide (https://rubiks.com/solve-guide)
[6] iitm.ac.in (https://www.cse.iitm.ac.in/~kalyantv/pdf/Rubix_cube_solution.pdf)
- [1][2] **Basic Faces / Face Moves (Clockwise, 90 degrees)**
- [2] **`F`** = Front face
- [2] **`B`** = Back face
- [2] **`R`** = Right face
- [2] **`L`** = Left face
- [1][2] **`U`** = Up / Upper face
- [1][2] **`D`** = Down / Bottom face
- [3] *(Clockwise is defined as looking directly at the face in question
- [1][2] **Modifiers**
- [2] **`'`** (Prime / apostrophe): Counter-clockwise turn of 90 degrees (`F'`, `B'`, `R'`, `L'`, `U'`, `D'`)
- [1] *(Early Singmaster texts occasionally denoted this as $^{-1}$)*
- [2] **`2`**: A half-turn / 180-degree rotation (`F2`, `B2`, `R2`, `L2`, `U2`, `D2`)
- [2] Counter-clockwise 180-degree turns are sometimes formally specified as `F2'`, `B2'`, `R2'`, `L2'`, `U2'`, `D2'`
- [4] **Centers**: 6 pieces, fixed in relationship to each other, determine face color
- [4] **Edges**: 12 pieces with 2 colors each
- [4] **Corners**: 8 pieces with 3 colors each
- [4] The cube is solved **layer by layer, not face by face**
- [4] Solving the first face must match the side colors of the adjacent center pieces
- [4][5] The standard first layer is built around a chosen reference color (conventionally **White**)
- [5] According to the *Official Rubik's 3×3 Solution Guide* and standard beginner manuals
- [5] With the **Yellow center on the UP (`U`) face**, bring all four white edge pieces to surround the Yellow center
- [5] Rotate the Up face (`U` or `U'`) until the side color of the white edge piece matches its corresponding side center piece
- [2][5] Turn that matching front face twice: **`F2`** to rotate the edge 180 degrees to the Down (`D`) face
- [5] Repeat for all 4 edges until the **White Cross** is formed on the bottom face with each white edge's adjacent tile matching the adjacent center piece (Blue, Red, Green, Orange)
- [5] From the official guide and foundational beginner algorithms
- [5][6] Keep the completed cross on the bottom (Down face)
- [5] Locate a corner piece containing White in the top layer (`U`)
- [5] Turn the `U` layer until the corner is positioned directly above the target slot where it belongs (between the two centers matching its other two colors)

## Step 1: Cube Anatomy (Fact: The six center pieces are fixed in position relative to each other and define the solved color of each face.)
Broadly (hunch): When you turn the sides of a Rubik's cube, how do the center pieces move relative to each other? Options: (1) They stay locked in their relative positions (2) They swap places with edge pieces (3) They rotate freely across different faces
Learner guessed: (3) They rotate freely across different faces
Broadly (teaching): It looks like the center pieces travel around the cube as you spin the sides, but their positions relative to each other never change. The six center pieces are fixed in position relative to each other and define the solved color of each face. Each center piece is attached directly to the internal central core, so turning an outer layer only rotates a center in place rather than moving it to another face.
  - Look at the core: The cube's internal mechanism connects all six center pieces on fixed axles pointing in opposite directions.
  - Turn an outer layer: When you turn any side, edges and corners swap positions, but the center piece only spins in place.
  - Set the solved color: Because the centers never swap places, the center piece's sticker dictates what color that entire face must be when solved.
Broadly (check): A scrambled cube has a yellow center piece opposite a white center piece. After five turns of different faces, which color center piece is opposite the white center piece?
  (1) Whichever color face was turned last is now opposite the white center piece. [wrong idea: Center pieces swap with the colors of the layers being turned]
  (2) Any color could be opposite, depending on which outer faces were turned. [wrong idea: Turning faces moves center pieces to different positions on the cube]
  (3) The yellow center piece is still opposite the white center piece. [right]
Learner picked: (2) Any color could be opposite, depending on which outer faces were turned., gut: guessing (thinking: It feels like turning five different faces would shuffle which centers end up across from each other.)
Broadly (verdict notquite): Center pieces are anchored to a fixed core and cannot swap positions with each other. The opposite center will always remain yellow.
  [wrong idea: Turning faces moves center pieces to different positions on the cube]
Broadly (contrast): Hold a cube with the green center facing you and turn the right side four times. Where is the green center now?
  (1) It has shifted to the right face.
  (2) It has moved to the top face.
  (3) It is still directly facing you. [right]
Learner picked: (3) It is still directly facing you. (thinking: Since only the right side was turned and centers stay in place on their core, the front center shouldn't have gone anywhere.)
Broadly (fix): Turning an outside layer leaves the other centers completely unmoved. The green center piece stays right in front of you because only corners and edges travel around it. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 2: Cube Anatomy (another go at the same Fact) (Fact: The six center pieces are fixed in position relative to each other and define the solved color of each face.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You want to know what color a completely solved side must be on a scrambled cube. What tells you that color?
  (1) The color shared by the corner pieces on that side. [wrong idea: Corner pieces determine the face color]
  (2) The color that shows up on most stickers across that side. [wrong idea: Most frequent sticker color on that face defines the solved side]
  (3) The color of the center piece on that side. [right]
Learner picked: (3) The color of the center piece on that side., gut: think-so (thinking: Since the center piece stays locked to the core and doesn't move around, its color must decide what the whole side becomes.)
Broadly (verdict it): That's it. Since center pieces stay fixed to the core, each one sets the color for its entire face.

## Step 3: Cube Anatomy (Fact: A Rubik's cube has twelve edge pieces with two colors each and eight corner pieces with three colors each.)
Broadly (hunch): How many colors does a single corner piece have? Options: (1) One color (2) Two colors (3) Three colors
Learner guessed: (2) Two colors
Broadly (teaching): You guessed two colors for a corner piece. A Rubik's cube has twelve edge pieces with two colors each and eight corner pieces with three colors each. Every edge sits between two faces, while every corner sits where three faces meet.
  - Edge pieces: An edge sits right between two faces, so it has two colored stickers.
  - Corner pieces: A corner sits at the vertex where three faces come together, giving it three colored stickers.
Broadly (check): You see a piece on the cube that has red and blue stickers, and no other colors. What kind of slot can this piece fit into?
  (1) It can fit into a corner slot where three faces meet. [wrong idea: Confusing edges and corners by sticker count]
  (2) It can fit into an edge slot between two faces. [right]
Learner picked: (1) It can fit into a corner slot where three faces meet., gut: guessing (thinking: I keep mixing up corners and edges, but a corner has sides meeting so maybe two colors go there.)
Broadly (verdict notquite): Corner slots require a piece with three colors. A piece with only two colors is an edge piece.
  [miss read as: wrong-idea, surface]

## Step 4: Cube Anatomy (another go at the same Fact) (Fact: A Rubik's cube has twelve edge pieces with two colors each and eight corner pieces with three colors each.)
Broadly (re-teach, angle: picture)
Broadly (teaching): It is easy to picture a corner as just where two sides touch, but every corner of a cube is where three faces meet at a point. A Rubik's cube has twelve edge pieces with two colors each and eight corner pieces with three colors each. Every piece shows one color for each outside face it touches.
  - Picture a single corner point: Look at the top-front-right corner of the cube. Three completely different faces meet at that single point: the top face, the front face, and the right face, meaning that one corner piece must show three colors.
  - Picture the border between two faces: Now slide your eye along the boundary between just the top face and the front face. That straight middle spot sits between only two faces, so an edge piece shows only two colors.
  - Count the spots on the whole cube: A cube has twelve straight borders, holding twelve edge pieces. It has eight sharp corner points, holding eight corner pieces.
Broadly (check): Suppose you pry one piece out of a scrambled cube and find it has yellow, green, and orange on it. Where on the cube does this piece belong?
  (1) At the point where the yellow, green, and orange faces meet, because it has three colors. [right]
  (2) In any open edge or corner slot on one of those three colored faces. [wrong idea: Pieces can fit into either edge or corner slots regardless of color count]
  (3) Between the yellow and green faces, because edges hold colors that share a border. [wrong idea: Piece type is determined by color count matching two faces]
Learner picked: (1) At the point where the yellow, green, and orange faces meet, because it has three colors., gut: think-so (thinking: Since it has three colors, it must belong at the corner point where three sides meet.)
Broadly (verdict it): That's it. A corner piece touches three faces at a vertex, so only a piece with three colors can fill that spot.

## Step 5: Move Notation (Fact: A single letter turns that face 90 degrees clockwise, an apostrophe turns it counter-clockwise, and a number 2 turns it 180 degrees.)
Broadly (hunch): What does a letter followed by an apostrophe (like R') tell you to do? Options: (1) Turn that face counter-clockwise 90 degrees (2) Turn that face clockwise 180 degrees (3) Turn two opposite faces together
Learner guessed: (2) Turn that face clockwise 180 degrees
Broadly (teaching): Turning that face 180 degrees is one kind of move, but the apostrophe specifically changes the direction of the turn. A single letter turns that face 90 degrees clockwise, an apostrophe turns it counter-clockwise, and a number 2 turns it 180 degrees. Each face needs simple markers to tell you both how far to turn and in which direction.
  - The base turn: A plain letter by itself means you turn that face 90 degrees clockwise, as if you were looking directly at that face like a clock.
  - The apostrophe modifier: An apostrophe attached to the letter reverses that direction, turning the face 90 degrees counter-clockwise instead.
  - The number 2 modifier: A number 2 after the letter doubles the turn, rotating the face 180 degrees in a half circle.
Broadly (check): If you perform the move F and want to undo it in a single turn, which move puts that face back where it started?
  (1) The move F2 [wrong idea: Confusing the number 2 modifier with an undo operation]
  (2) The move F [wrong idea: Believing repeating the original forward turn restores the state]
  (3) The move F' [right]
Learner picked: (1) The move F2, gut: guessing (thinking: I remember the number 2 meant turning it all the way around or doubling it, so maybe that resets it back to the start.)
Broadly (verdict notquite): F2 turns the face 180 degrees, which rotates the pieces further instead of backing up. F' turns it 90 degrees counter-clockwise to undo the 90 degree clockwise turn.
  [wrong idea: Confusing the number 2 modifier with an undo operation]
Broadly (contrast): Say you start with a solved cube and perform the move U2. What does the top face look like now?
  (1) It is rotated halfway around, with pieces across from where they started. [right]
  (2) It is back to its original solved position.
  (3) It is turned a quarter turn counter-clockwise.
Learner picked: (1) It is rotated halfway around, with pieces across from where they started. (thinking: They just explained that the 2 means a 180 degree turn, which is halfway around.)
Broadly (fix): The number 2 means turning a face 180 degrees, which is a half turn rather than a reset. To undo a move, you turn the opposite direction using an apostrophe. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 6: Move Notation (another go at the same Fact) (Fact: A single letter turns that face 90 degrees clockwise, an apostrophe turns it counter-clockwise, and a number 2 turns it 180 degrees.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You make the move R' on a solved cube. Which single move returns that right face to its starting position?
  (1) Another move R' [wrong idea: Thinking repeating the same turn undoes it]
  (2) The move R2 [wrong idea: Thinking the number 2 reverses any move]
  (3) The move R [right]
Learner picked: (3) The move R, gut: think-so (thinking: Since the apostrophe turned it counter-clockwise, turning it clockwise with just plain R should undo it and put it back.)
Broadly (verdict it): That's it. R' turned the face 90 degrees counter-clockwise, so R turns it 90 degrees clockwise right back.

## Step 7: First Layer Cross (Fact: A first-layer cross edge is correctly solved only when its side sticker matches the adjacent center piece color.)
Broadly (hunch): To count as correctly placed in the white cross, what must a white edge piece line up with? Options: (1) Just the white center piece (2) Both the white center and its adjacent side center (3) Any two matching corner pieces
Learner guessed: (1) Just the white center piece
Broadly (teaching): Matching just the white center piece brings white onto the face, but an edge piece always lives between two centers at once. A first-layer cross edge is correctly solved only when its side sticker matches the adjacent center piece color. Every edge piece has two colored stickers, so it must fit both centers it sits between.
  - Look at one edge piece: Take the white-and-red edge piece. Putting its white sticker next to the white center puts white on the bottom, but red still points out to the side.
  - Check the side neighbor: If that red sticker sits next to the blue center instead of the red center, the piece is in the wrong slot.
  - The rule for every cross edge: A cross edge is only solved when both of its colors line up: the white sticker matches the white center, and the side sticker matches the neighboring center.
Broadly (check): A cube has all four white edges around the white center, but the green-and-white edge sits against the orange center. What is true about this edge?
  (1) It is correctly solved because its white sticker is in place on the white face. [wrong idea: Matching only the primary base color means the piece is solved]
  (2) It is in the wrong place because its side sticker does not match the adjacent center. [right]
  (3) It cannot be judged until the corner pieces next to it are put into place. [wrong idea: Corner pieces determine edge placement]
Learner picked: (1) It is correctly solved because its white sticker is in place on the white face., gut: guessing (thinking: Since the white sticker is right there touching the white center with all the other white edges, it seems like it's done for that side.)
Broadly (verdict notquite): Not quite. An edge has two stickers, and its green sticker must match the green center to be solved.
  [wrong idea: Matching only the primary base color means the piece is solved]
Broadly (contrast): You place the white-blue edge so its white sticker touches the white center. Looking at the side, the blue sticker sits against the red center. What happens when you try to solve the blue side later?
  (1) The blue face cannot finish solving because this blue edge is in the wrong place. [right]
  (2) The blue face forces the red center piece to swap spots with the blue center.
  (3) The blue face solves normally because the white sticker is already where it belongs.
Learner picked: (1) The blue face cannot finish solving because this blue edge is in the wrong place. (thinking: Since they just said both colors have to match the centers, having blue against red means it's in the wrong spot, so the blue side won't be able to finish.)
Broadly (fix): Matching just the white sticker puts the piece on the right face, but in the wrong slot. An edge piece connects two faces at once, so both of its colors must match their centers. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 8: First Layer Cross (another go at the same Fact) (Fact: A first-layer cross edge is correctly solved only when its side sticker matches the adjacent center piece color.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You see a white edge piece sitting on the white face. How do you confirm it is in the right slot?
  (1) Check that the other three white edge pieces are also on the white face. [wrong idea: Any edge placement on the base face is correct as long as all four white stickers form a cross]
  (2) Check that its side sticker matches the color of the neighboring corner piece. [wrong idea: Matching adjacent corner pieces determines edge placement]
  (3) Check that its side sticker matches the color of the neighboring center piece. [right]
Learner picked: (3) Check that its side sticker matches the color of the neighboring center piece., gut: think-so (thinking: The edge has two colors, so the other sticker on the side has to match up with the center next to it.)
Broadly (verdict it): That's it. An edge piece must match both the white center and the side center to be solved.

## Step 9: First Layer Cross (Fact: Aligning a white edge with its matching side center on the top layer and turning that face 180 degrees seats the edge into the bottom cross.)
Broadly (hunch): If a white edge on top matches its side center, how many degrees do you turn that front face to drop it into the bottom cross? Options: (1) 90 degrees (2) 180 degrees (3) 270 degrees
Learner guessed: (1) 90 degrees
Broadly (teaching): Turning that face 90 degrees leaves the edge on the side rather than all the way down into the bottom cross. Aligning a white edge with its matching side center on the top layer and turning that face 180 degrees seats the edge into the bottom cross. A 180-degree turn rotates the piece from the top layer directly to the bottom layer while keeping its side sticker matched to that face's center.
  - Line up the side color: Hold the cube with white on the bottom. Say the blue-and-white edge sits in the top layer; rotate the top until its blue sticker touches the blue center.
  - Turn that face halfway around: Turn the front blue face 180 degrees. The white sticker flips down to touch the white center on the bottom, and the blue sticker stays locked to the blue center.
  - The rule for seating cross edges: Aligning a white edge with its matching side center on the top layer and turning that face 180 degrees seats the edge into the bottom cross.
Broadly (check): A red-and-white edge sits in the top layer. Its red sticker matches the red center. What happens if you turn the red face 180 degrees?
  (1) The edge moves to the bottom cross with its red sticker still matching the red center. [right]
  (2) The edge completes a full loop and stays in the top layer. [wrong idea: A 180-degree turn brings a piece all the way back to its starting position on top.]
  (3) The white sticker moves to the bottom, but the red sticker moves away from the red center. [wrong idea: Turning the face 180 degrees breaks the match with that face's center.]
Learner picked: (3) The white sticker moves to the bottom, but the red sticker moves away from the red center., gut: guessing (thinking: If you spin the whole red face halfway around, it feels like the red sticker would turn away and end up on the wrong side.)
Broadly (verdict notquite): That face rotates in place around its own center, so the red sticker stays aligned with the red center the entire turn.
  [wrong idea: Turning the face 180 degrees breaks the match with that face's center.]
Broadly (contrast): You look directly at the green face. A green-and-white edge sits at the top of this green face. If you turn the green face 180 degrees, what face is the green sticker on now?
  (1) The green face [right]
  (2) The white face
  (3) The orange face
Learner picked: (1) The green face (thinking: Since you're turning the green face around its own center, the green sticker is still on the green face, just flipped to the bottom.)
Broadly (fix): Every piece on the green face stays on the green face when that face turns. The green sticker simply moves from the top of the green center to the bottom of the green center. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 10: First Layer Cross (another go at the same Fact) (Fact: Aligning a white edge with its matching side center on the top layer and turning that face 180 degrees seats the edge into the bottom cross.)
Broadly (re-teach)
Broadly (fresh check, same teaching): You hold the cube with white on the bottom. An orange-and-white edge on the top layer matches the orange center. Why do you turn the orange face 180 degrees?
  (1) It takes two turns because one turn only moves the edge to the middle layer. [wrong idea: A 90 degree turn is enough to reach the bottom layer from the top layer.]
  (2) It moves the white sticker to the bottom while keeping the orange sticker on the orange center. [right]
  (3) It carries the orange sticker over to meet the opposite side center. [wrong idea: Turning 180 degrees swaps the edge to the opposite side color center.]
Learner picked: (2) It moves the white sticker to the bottom while keeping the orange sticker on the orange center., gut: think-so (thinking: Since we just talked about how spinning that face keeps the color on the same center, turning it 180 flips white down to the bottom while orange stays lined up with orange.)
Broadly (verdict it): That's it. Half a turn drops the white sticker right into the cross while keeping orange lined up.

## Step 11: First Layer Corners (Fact: A first-layer corner piece belongs in the slot directly between the three centers matching its three colors.)
Broadly (hunch): Where must a corner piece with white, blue, and red stickers end up in a solved first layer? Options: (1) Between the white, blue, and red center pieces (2) Between any two centers that share its side colors (3) In any open bottom corner slot
Learner guessed: (1) Between the white, blue, and red center pieces
Broadly (teaching): You thought a corner with white, blue, and red stickers belongs between the white, blue, and red center pieces. That locates the exact place it must go. A first-layer corner piece belongs in the slot directly between the three centers matching its three colors. Because center pieces define the face colors and never move relative to one another, every three-sticker corner has exactly one matching corner space on the cube.
  - Look at a single corner piece: Take a corner piece that has white, green, and red stickers.
  - Find where those three faces meet: Scan the cube for the white center, the green center, and the red center to see the one place where all three touch.
  - Identify the target slot: A first-layer corner piece belongs in the slot directly between the three centers matching its three colors.
Broadly (check): A corner piece in the bottom layer has its white sticker facing down on the white face, next to the green center and orange center. Its three stickers are white, green, and red. Is this corner piece in its correct slot?
  (1) Yes, because its white sticker is already facing down on the white face. [wrong idea: White facing down on the white face is enough to make a first-layer corner correct.]
  (2) No, because its red sticker does not match the orange center sharing that corner slot. [right]
  (3) Yes, because it touches both the white center and the green center. [wrong idea: Matching two colors out of three is sufficient to be in the right slot.]
Learner picked: (1) Yes, because its white sticker is already facing down on the white face., gut: guessing (thinking: The white sticker is already facing down on the white face, so that corner looks like it's solved on the bottom.)
Broadly (verdict notquite): White on the white face is only one of the three stickers. The side colors must also line up with their matching centers.
  [wrong idea: White facing down on the white face is enough to make a first-layer corner correct.]
Broadly (contrast): A corner piece sits in the bottom layer with white on the white face. Its side stickers are blue and red, but it sits between the blue center and orange center. What do you see on the side faces of the first layer?
  (1) The red sticker sticks out next to the orange center. [right]
  (2) The white sticker turns upside down onto the top face.
  (3) Both side stickers match their center pieces.
Learner picked: (1) The red sticker sticks out next to the orange center. (thinking: Since the piece has red, but the slot is between blue and orange, the red sticker is sitting next to the wrong center, which is orange.)
Broadly (fix): White facing down only solves one side of the piece. If the other two colors don't match the side centers, the layer's sides will show mismatched colors. [wrong idea broke]
  [miss read as: wrong-idea, surface]

## Step 12: First Layer Corners (another go at the same Fact) (Fact: A first-layer corner piece belongs in the slot directly between the three centers matching its three colors.)
Broadly (re-teach)
Broadly (fresh check, same teaching): A corner piece has white, blue, and orange stickers. Which three centers must touch this piece's target slot for it to be solved correctly?
Learner: It needs to go between the white, blue, and orange centers., gut: think-so (thinking: Since the corner piece has white, blue, and orange stickers on it, all three of its colors have to match the three centers it touches.)
Broadly (verdict it): That's it. Every corner piece belongs exactly where its three colors match the three surrounding centers.
  [held: The target slot is identified by matching all three center pieces to the three colors on the corner piece.]

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you first make a white cross on the bottom by lining up edge pieces so their side colors match the side centers, then flipping them down with a 180-degree turn. Then you put the corner pieces in, making sure all three colors on the corner match the three centers around it so the whole bottom and its side edges line up.
Broadly: You clearly understand how to match edges and corners to their centers to lock in that first layer. We'll go back over standard move notation together so you can write and follow those turns with cube letters.
  [missed, reopened: face-letters-and-turns]

## Step 13: Move Notation (another go at the same Fact) (Fact: A single letter turns that face 90 degrees clockwise, an apostrophe turns it counter-clockwise, and a number 2 turns it 180 degrees.)
Broadly (re-teach, angle: worked-example)
Broadly (teaching): You know how the pieces fit together, and now we need the exact code for each twist. A single letter turns that face 90 degrees clockwise, an apostrophe turns it counter-clockwise, and a number 2 turns it 180 degrees. Each symbol tells you the exact angle and direction to spin that face as you look straight at it.
  - The 90-degree clockwise base: Look straight at the right face and do R: that turns it 90 degrees clockwise, moving a top sticker one quarter-turn back.
  - The 90-degree counter-clockwise twist: Add an apostrophe for R': that turns the right face 90 degrees counter-clockwise, pulling that same sticker back to where it began.
  - The 180-degree half circle: Add a 2 for R2: that spins the right face 180 degrees, which is 90 degrees plus 90 degrees, sending top stickers straight to the bottom.
Broadly (check): Starting from a solved cube, someone turns the front face with F and then immediately turns it with F2. How many degrees total has that front face turned away from its solved position?
  (1) 270 degrees, because F turns it 90 degrees and F2 turns it another 180 degrees. [right]
  (2) 90 degrees, because the 2 turn resets the face back to where it began. [wrong idea: Treating a 2 turn as moving the face back to zero degrees]
  (3) 90 degrees, because the 2 turn reverses the direction of the first turn. [wrong idea: Treating a 2 turn as moving the face counter-clockwise]
Learner picked: (1) 270 degrees, because F turns it 90 degrees and F2 turns it another 180 degrees., gut: think-so (thinking: F is a 90-degree turn, and F2 turns it another 180 degrees, so adding those together makes 270 degrees.)
Broadly (verdict it): That's it. The 90-degree turn followed by the 180-degree turn adds up to 270 degrees total.

## Explain the goal
Broadly: Explain the goal in your own words.
Learner: To solve the first layer, you follow move letters where a plain letter turns that face 90 degrees clockwise, an apostrophe turns it counter-clockwise, and a 2 turns it 180 degrees. You build the cross on the bottom by lining up edge colors with their side centers and doing a 180-degree turn like F2 to drop them down, and then you put in the corners so all three colors match the three centers around them.
Broadly: You tied the move notation directly to aligning the cross edges and placing each three-colored corner between its matching centers. You have the whole sequence and its reasons in hand.
  [landed]

## Close
Broadly: You saw that every single piece on the cube belongs only where all of its colors match the fixed center pieces next to it. The next step takes that rule right into the middle layer by pairing edge pieces between their matching centers without disturbing the white layer you just completed.

---

{
  "prematureAdvance": [],
  "hunchLeak": [
    {
      "step": 11,
      "note": "The hunch asks where a corner with \"white, blue, and red stickers\" goes and option 1 provides the obvious lexical match \"Between the white, blue, and red center pieces\"."
    }
  ],
  "echoAccepted": [
    {
      "step": 12,
      "note": "The check asks which three centers touch a piece with \"white, blue, and orange stickers\", allowing the learner to pass simply by repeating \"the white, blue, and orange centers\" without demonstrating independent reasoning."
    }
  ],
  "factualError": [],
  "interactiveWrong": [],
  "reteach": [
    {
      "step": 4,
      "note": "Broadly retaught piece anatomy using a descriptive mental picture of vertices versus borders across the cube.",
      "newAngle": true
    },
    {
      "step": 13,
      "note": "Broadly retaught notation using a worked example of tracking a sticker through R, R', and R2 turns.",
      "newAngle": true
    }
  ],
  "goalLanded": true,
  "summary": "The tutor effectively used contrasts and fresh checks to guide a lost beginner through cube mechanics and notation. Although one hunch leaked its answer and a check invited an echo, targeted reteaching ensured the learner could fully explain the entire goal by the end."
}

# 2048-Tetris
Demo: https://ezkidtrix.github.io/2048-Tetris/

This idea originated from a mobile game I found a few years ago known as "Drop the Number: 2048" where it had falling tiles (tetris) with numbers on them and you had to combine them to form larger tiles (2048), which then gave me the idea to code my own version so I could change and customize the game to my liking. Over a couple of weeks and months I slowly developed the game and made it what it is now.

## How to play
### Goal
The goal of the game is to combine falling numbered tiles with tiles of the same value either to the bottom, right, left, or a combination of those at the same time in the 5x7 tile grid. 

### Features
The range of tiles that can spawn are shown below the grid, since each tile is a power of 2 (or 2^x) means that you'll always have an even number as a tile and score.

You also have a score, each time you combine tiles into a larger numbered tile, the value of the new tile is added to the score. Ex. combining two 32 tiles, would then become a single 64, and then 64 would be added to the score.

If you can get extremely far into the game (1,000,000 or higher), it will be abbreviated to a couple letters to save space on the tile and score counter as large numbers are unreadable on the tiles. 

Since I've managed to get a score of over one sexdecillion in a single game, I kind of needed the abbreviations since that would go off the screen basically and would be unreadable on tiles. (if you can beat that, I have no words lol)

### Controls
Use A or D, or Left and Right arrow keys to move the tiles side to side in the different columns of the grid. You can also press either S or the down arrow to quick drop (aka. "soft drop") a piece down. ("soft drop" originated from NES Tetris but I adapted it into this game)
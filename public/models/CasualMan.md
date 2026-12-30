# Hội An 2000 character

[Mint’s Casual Man](https://mint.gg/free-3d-models/man-in-casual-clothes) is distributed under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The [rigged GLB](CasualMan.glb) is the animated download from Mint. Its embedded copyright field credits Mint for the character and Mesh2Motion for the motions. Keep the original GLB in the build to preserve vertex order, texture coordinates and skeleton bindings.

The 19,330-triangle mesh has 17 joints and a single material with base colour, normal and packed material maps. The game uses `idle-subtle`, `walk`, `jog`, `sprint` and `jump-2`. The face is static. The hands rotate at the wrists without individual finger controls. The shirt dyes, close-up eye shading and bicycle and motorcycle poses are local to [human.js](../../src/film/human.js).

[CasualMan.ao](CasualMan.ao) stores one unsigned byte per vertex in glTF position order. [The Blender bake](../../art/bake_character.py) samples a 13.5 cm hemisphere around each bind-pose vertex. To regenerate with Blender 4.5 from the game root, run

```sh
blender -b --factory-startup --python-exit-code 1 -P art/bake_character.py
npm run build
npm test
```

The ordinary web build reads both files from disk. It needs neither Blender nor access to Mint. A replacement mesh also needs updated joint names, pose targets, sole samples and material masks.

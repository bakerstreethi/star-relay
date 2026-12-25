# Room 25 characters

The default pair and legacy portrait saves now share two Room 25 meshes. The male character is adapted from Midnight Parcel and the second character uses its own profiles. Blender welds each region, refines the jaw and neck, smooths the contour and exports the positions in game coordinates. The game uses its own joint controls and separate embedded GLB support. Existing GLBs keep their geometry.

To rebuild from the project root with Blender 4.3 and Node, create an empty scratch directory and run the following commands with that directory.

```sh
node scripts/cast-source.cjs /tmp
blender -b -t 2 -P scripts/cast-blender.py -- /tmp
node build.cjs
```

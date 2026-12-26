How the two sculptures became small enough for a web page. The original `.blend` files are not in the repository, because each is hundreds of megabytes.

Needs Python with `bpy numpy scipy`, and Node with `meshoptimizer sharp`. Run everything in this folder:

1. `python dump.py girl.blend g` and `python dump.py piano.blend p` read the meshes and textures (use absolute paths).
2. `python cutp.py` cuts the keys, hammers and wheels out of the piano and slims every part.
3. `python turn.py`, then `node slim.mjs g0 g1 160000`, then `python rig.py` give the girl her joints and the standing shape of her gown.
4. `node pack.mjs` and `node tex.mjs` write `public/models/`.

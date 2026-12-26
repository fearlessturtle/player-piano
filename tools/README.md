How the sculptures became small enough for a web page. The original `.blend` files are not in the repository, because each is hundreds of megabytes.

Needs Python with `bpy numpy scipy`, and Node with `meshoptimizer sharp`. Run everything in this folder:

1. `python dump.py girl.blend g` and `python dump.py piano.blend p` read the meshes and textures (use absolute paths).
2. `python cutp.py` cuts the keys, hammers and wheels out of the piano and slims every part.
3. `python turn.py`, then `python unveil.py` and `python surgery.py` take the thick sculpted veil off her and close what it hid. `node slim.mjs h0 h1 160000` and `python fair.py` slim and mend the rest.
4. `python drape.py 260` lets a thin cloth fall over her head and shoulders in Blender. That is the new veil.
5. `node lace.cjs` draws its lace and the lace of the gown thread by thread (`lace.js`), and `node lace.mjs` writes them to `public/models/`.
6. `python rig.py` gives her joints, cuts away the elbows and the fingers that were sculpted in one piece (`src/hands.js` builds jointed ones), the standing shape of her gown, and says where the lace lies.
7. `python angel.py` cuts the stone angel out of a third sculpture (`python dump.py diorama.blend d`).
8. `node pack.mjs` and `node tex.mjs` write `public/models/`.

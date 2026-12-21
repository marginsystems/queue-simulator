# Queue Simulator

A one-person timing game at Window 02. Wait for the man to shuffle, then press W once when the gap opens. An early or extra step costs a place. Drag to look, S to step back, R to replay, H to hide controls and M for optional sound. Starts silent.

Run npm install and npm run build with Node 22 and Python 3. Open dist/index.html in a WebGL2 browser. All runtime assets are bundled. See ASSETS.md for credits.

The processed assets are included. To regenerate the room, run Blender 4.4 in background mode with room.py, then run improve.py with OpenCV and NumPy. For human.py use NumPy, Pillow and SciPy, with MPFB src/mpfb/data linked as d and the MakeHuman system assets extracted under assets.

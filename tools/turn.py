# turns the girl so that she faces +z, with y up
import numpy as np
d = np.load('g.npz'); v = d['UVv']; r = 2 ** -.5
def turn(a): return np.c_[(a[:, 0] + a[:, 1]) * r, a[:, 2], (a[:, 0] - a[:, 1]) * r].astype('f')
turn(d['P'][v]).tofile('g0.pos'); turn(d['N'][v]).tofile('g0.nor'); d['UV'].astype('f').tofile('g0.uv'); d['UT'].astype('u4').tofile('g0.idx')

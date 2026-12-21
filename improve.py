import cv2 as c,numpy as np
a=c.imread('room.png')
a=c.medianBlur(a,7)
for i in range(2):a=c.bilateralFilter(a,15,38,8)
c.imwrite('room.webp',a,[c.IMWRITE_WEBP_QUALITY,96])

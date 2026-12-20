import math, wave, struct, random
from pathlib import Path
sr=24000
duration=60
random.seed(19)
out=Path("public/industry-evolution-music.wav")
with wave.open(str(out),"w") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
    frames=[]
    for i in range(sr*duration):
        t=i/sr
        fade=min(1,t/2,(duration-t)/3)
        drone=(0.10*math.sin(2*math.pi*55*t)+0.045*math.sin(2*math.pi*82.4*t)+0.025*math.sin(2*math.pi*110*t))
        pulse=(0.035*math.sin(2*math.pi*110*t)*max(0,math.sin(2*math.pi*1.8*t))**8)
        tick=0.0
        if i % int(sr*0.75) < 120:
            tick=0.045*math.sin(2*math.pi*1450*(i%int(sr*0.75))/sr)*math.exp(-((i%int(sr*0.75))/sr)*32)
        shimmer=0.012*math.sin(2*math.pi*(330+22*math.sin(t*0.22))*t)
        s=max(-0.8,min(0.8,(drone+pulse+tick+shimmer)*fade))
        v=int(s*32767)
        frames.append(struct.pack("<hh",v,int(v*0.94)))
    w.writeframes(b"".join(frames))

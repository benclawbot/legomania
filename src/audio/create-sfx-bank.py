"""Build the local sample bank from Sandra/sindriax's CC0 generated WAV pack.

Input path must be the unpacked 'pack/' directory rendered by author's generator from
https://github.com/sindriax/blip8-sounds . No network, payment, executable downloads, or
third party brand assets are accessed by this script. Only the selected mono WAVs are read.
"""
import base64, hashlib, json, pathlib, sys, wave
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt
RATE=22050
SOURCE=pathlib.Path(sys.argv[1])
HERE=pathlib.Path(__file__).resolve().parent
select={
 'jump': 'player/jump_classic.wav','spring':'player/jump_high.wav','land':'player/land_2.wav','landSoft':'player/land_3.wav',
 'crash':'explosions/explosion_mid.wav','brick':'explosions/explosion_small_crunched.wav','cannon':'character/big_impact.wav',
 'contact':'player/hurt_hard.wav','boost':'player/dash_2.wav','charge':'pickups/powerup_major_fast.wav',
 'checkpoint':'pickups/coin_fat.wav','lap':'ui/confirm_high.wav','perfect':'pickups/gem_2.wav','click':'ui/blip_mid_short.wav',
 'countdown':'alerts/countdown_tick.wav','go':'alerts/countdown_go.wav','squeak':'water/bubble_2.wav',
 'clackA':'footsteps/step_wood_1.wav','clackB':'footsteps/step_metal_2.wav',
}
# Soften aliasy square-wave hiss without changing published motifs.
def filt(x, hz, btype,order=2):
    return sosfilt(butter(order,hz,fs=RATE,btype=btype,output='sos'),x)
def finish(x,loop=False):
    x=filt(x,48,'highpass')
    if not loop:
        # 2–8 ms de-click fades before gain staging.
        n=min(int(.003*RATE),len(x)//5)
        m=min(int(.008*RATE),len(x)//5)
        x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m)
    else:
        # Match endpoints and slopes: crossfade a quiet 12ms overlap.
        n=int(RATE*.012)
        tail=x[-n:].copy();head=x[:n].copy();q=np.sin(np.linspace(0,np.pi/2,n))**2
        x[:n]=(1-q)*tail+q*head
        # remove overlap tail; sample before start exactly matches the blended start
        x=x[:-n]
    return np.round(np.clip(x/(np.max(np.abs(x))+1e-12)*.83,-.85,.85)*32767).astype('<i2')
def hollow(duration=.085,seed=25):
    # Modal resonances of a small hard-plastic toy body, not metal or a speech sound.
    g=np.random.default_rng(seed);t=np.arange(int(RATE*duration))/RATE
    attack=np.minimum(1,t/.0015)
    return attack*(.52*np.sin(2*np.pi*315*t)*np.exp(-t*78)+.32*np.sin(2*np.pi*697*t+.15)*np.exp(-t*104)+.11*np.sin(2*np.pi*1214*t)*np.exp(-t*132)+.095*filt(g.uniform(-1,1,len(t)),3100,'lowpass')*np.exp(-t*95))
samples={};provenance={}
for id,file in select.items():
    path=SOURCE/file
    with wave.open(str(path),'rb') as wav:
        assert wav.getframerate()==44100 and wav.getnchannels()==1 and wav.getsampwidth()==2
        x=np.frombuffer(wav.readframes(wav.getnframes()),dtype='<i2').astype(np.float64)/32768.
    x=resample_poly(x,1,2)
    x=filt(x,1400 if id.startswith('clack') else 2600 if id in ['crash','brick','contact','cannon'] else 4600,'lowpass')
    if id.startswith('clack'):
        h=hollow(seed=17 if id.endswith('A') else 52);x=np.pad(x,(0,max(0,len(h)-len(x))))
        x[:len(h)]+=.25*h
    samples[id]=finish(x)
    provenance[id]={'sourcePath':file,'originalWavSha256':hashlib.sha256(path.read_bytes()).hexdigest()}
# Seamless irregular chassis harmonics and small grit. Always kept alive in WebAudio;
# pitch and gain change smoothly, not retriggered at 60fps.
n=int(1.8*RATE);t=np.arange(n)/RATE;g=np.random.default_rng(424)
z=.012*np.sin(2*np.pi*63*t)+.007*np.sin(2*np.pi*141.6*t)+.011*filt(g.uniform(-1,1,n),1100,'lowpass')
# floor-rumble + actual source-derived wooden taps, irregular intervals
for i,st in enumerate(np.arange(0.045,1.70,.077)):
    tap=samples['clackA' if i%3 else 'clackB'].astype(float)/32768
    off=int((st+g.uniform(-.016,.017))*RATE);m=min(len(tap),n-off)
    z[off:off+m]+=g.uniform(.023,.058)*tap[:m]
samples['bodyLoop']=finish(z,True);provenance['bodyLoop']={'derivedFrom':['clackA','clackB'],'originalSynthesis':'Modal hull, resonance and floor-rumble loop'}
# Tire friction is shaped continuous noise (not sharp repeated clicks).
z=filt(g.uniform(-1,1,n),[510,1920],'bandpass',2)*(.5+.15*np.sin(2*np.pi*8.5*t))+.025*np.sin(2*np.pi*690*t+.4*np.sin(2*np.pi*4.5*t))
samples['tireLoop']=finish(z,True);provenance['tireLoop']={'originalSynthesis':'Filtered tire-rub/bearing noise'}
for id,x in samples.items():
    provenance[id]|={'rate':RATE,'frames':len(x),'duration':round(len(x)/RATE,4),'pcmSha256':hashlib.sha256(x.tobytes()).hexdigest(),'peak':round(float(np.max(np.abs(x)))/32768,5)}
lines=['/** Generated from the documented CC0 pack (and original loops) by create-sfx-bank.py. */','export const SFX_RATE=22050;','export const SFX_PCM={']
for name,x in samples.items(): lines.append('  '+name+':'+json.dumps(base64.b64encode(x.tobytes()).decode())+',')
lines.append('} as const;\nexport type SfxId=keyof typeof SFX_PCM;\n')
(HERE/'sfx-data.ts').write_text('\n'.join(lines))
(HERE/'sfx-provenance.json').write_text(json.dumps({'author':'Sandra (sindriax)','license':'CC0-1.0','archive':'https://sindriax.itch.io/blip8-sounds','generator':'https://github.com/sindriax/blip8-sounds/blob/a88f04fa69575eab80f16b8f61cf69a567d7f1e2/generate.py','authorLicense':'https://github.com/sindriax/blip8-sounds/blob/a88f04fa69575eab80f16b8f61cf69a567d7f1e2/LICENSE','generatorSha256':'819af9052206f51fcb5ff59eb3f6da7da38570e59bea53653db1296aa6fc954c','synthesisPackage':'blip8 0.1.0 (build-time only)','synthesisWheelSha256':'be6e80a333e74923bcceea83fff975330c3c9d962081404de2adca7bdba006d3','processing':'Resample mono to 22050Hz; lowpass, DC trim, tiny fades, peak normalization. Clacks tuned using original plastic resonance; loops built from documented sources and original DSP. All PCM16 little-endian.','samples':provenance},indent=2)+'\n')
print(f'{len(samples)} samples, {sum(len(v)*2 for v in samples.values())} PCM bytes')

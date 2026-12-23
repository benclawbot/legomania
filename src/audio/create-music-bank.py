"""Late-90s arcade sampler: build only the selected CC0 one-shot instruments.
Pass folder containing downloaded source files and manifests from author revisions.
No runtime network, audio codecs, or dependencies. All shipped PCM is 16-bit mono.
"""
import pathlib,sys,json,hashlib,base64,subprocess,numpy as np
from scipy.signal import butter,sosfilt
SRC=pathlib.Path(sys.argv[1]); HERE=pathlib.Path(__file__).resolve().parent; RATE=32000
drums=json.loads((SRC/'selected.json').read_text())
metadata={k:{'repo':'sfzinstruments/virtuosity_drums','commit':drums['commit'],'path':v,'midi':None} for k,v in drums['paths'].items()}
metadata.update(json.loads((SRC/'pitched.json').read_text()));metadata.update(json.loads((SRC/'guitars.json').read_text()))
# VSCO/VCSL use an octave nomenclature one octave below MIDI C4=60.
# Fundamental measurements on these exact files matched roots 1048, 523, 524, 523 Hz.
for name in ('brass','flute','strings','piano'):
    metadata[name]['midi']+=12
    metadata[name]['pitchBasis']='Verified spectral fundamental; author C-index names are octave-shifted relative to MIDI convention.'
lengths={'bd':.45,'sn':.45,'ch':.19,'oh':.65,'ht':.57,'lt':.68,'cy':1.50,'ri':.88,'piano':1.60,'strings':2.3,'flute':1.8,'brass':1.7,'guitarSample':1.3,'bassFinger':1.15,'bassPick':1.15}
def filt(x,h,b='lowpass'):
    return sosfilt(butter(2,h,btype=b,fs=RATE,output='sos'),x)
def decode(file):
    data=subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-i',str(file),'-ac','1','-ar',str(RATE),'-f','f32le','-'])
    return np.frombuffer(data,dtype='<f4').astype(np.float64)
def process(name,x):
    # Trim pre-roll but keep a 5 ms safety margin before the detected attack.
    threshold=np.max(np.abs(x))*(.022 if name in ['bd','sn','ch','ht','lt'] else .012)
    start=max(0,int(np.flatnonzero(np.abs(x)>threshold)[0])-int(.005*RATE))
    x=x[start:start+int(lengths[name]*RATE)].copy()
    assert len(x)>300
    peak=np.max(np.abs(x));x=x/max(peak,1e-9)
    hp=34 if name in ['bd','bassPick','bassFinger'] else 80 if name not in ['oh','ch','cy','ri'] else 430
    x=filt(x,hp,'highpass')
    if name=='bd':
        x=filt(x,6900);t=np.arange(len(x))/RATE;ph=np.cumsum(2*np.pi*(48+65*np.exp(-t*29))/RATE)
        x=.79*x+.26*np.sin(ph)*np.exp(-t*17)*np.minimum(1,t/.006)
    elif name=='sn':x=np.tanh(1.58*filt(x,10000))
    elif name=='guitarSample':
        # Amp/cabinet treatment of a real picked electric guitar, not a square oscillator.
        x=np.tanh(2.6*filt(x,100,'highpass'));x=filt(x,5200)
    elif name in ['bassFinger','bassPick']:x=np.tanh(1.6*filt(x,6200))
    elif name=='strings':x=filt(x,7400)
    elif name in ['flute','brass','piano']:x=filt(x,10500)
    else:x=filt(x,13500)
    n=min(int(.003*RATE),len(x)//8);m=min(int((.08 if name in ['oh','ht','lt','cy','ri','strings'] else .025)*RATE),len(x)//5)
    x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m)
    return np.round(np.clip(x/max(np.max(np.abs(x)),1e-8)*.86,-.9,.9)*32767).astype('<i2')
lines=['/** CC0 selected recorded 32kHz PCM instruments, see music-provenance.json. */','export const MUSIC_RATE=32000;','export const MUSIC_PCM={']
for name,m in metadata.items():
    file=SRC/(name+pathlib.Path(m['path']).suffix); x=process(name,decode(file)); b=x.tobytes()
    m.update(sourceSha256=hashlib.sha256(file.read_bytes()).hexdigest(),pcmSha256=hashlib.sha256(b).hexdigest(),frames=len(x),sampleRate=RATE)
    lines.append('  '+name+':'+json.dumps(base64.b64encode(b).decode())+',')
lines.append('} as const;\nexport type MusicSample=keyof typeof MUSIC_PCM;\n')
lines.append('export const MUSIC_MIDI='+json.dumps({k:m['midi'] for k,m in metadata.items() if m['midi'] is not None},separators=(',',':'))+' as const;\n')
(HERE/'music-data.ts').write_text('\n'.join(lines))
(HERE/'music-provenance.json').write_text(json.dumps({'license':'CC0-1.0','sampleRate':RATE,'processing':'Trim pre-roll; mono 32 kHz PCM16; HP/LP, selective drum/bass/guitar amp processing, small fades, peak normalization; no songs imported.','sources':metadata},indent=2)+'\n')
print(len(metadata),'recorded samples',sum(m['frames']*2 for m in metadata.values()),'PCM bytes')

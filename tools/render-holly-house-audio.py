"""Arrange and render the Holly House score. Run with NumPy and imageio-ffmpeg."""
import argparse
import json
import math
import re
import struct
import subprocess
import tempfile
import wave
import xml.etree.ElementTree as ET
from pathlib import Path

import imageio_ffmpeg
import numpy as np

ROOT=Path(__file__).resolve().parents[1]/"north_pole/commission/assets/audio/christmas"
RATE=32000
PPQ=480
FOLK="Traditional"
HISTORICAL="https://doi.org/10.3288/1/book2"
NUTCRACKER="https://imslp.org/wiki/The_Nutcracker_(ballet),_Op.71_(Tchaikovsky,_Pyotr)"
TCHAIKOVSKY="Pyotr Ilyich Tchaikovsky"
# Original performances of the traditional melody only. Numbers are MIDI pitches;
# a colon marks a duration in quarter notes, and a hyphen is a rest.
CAROLS=[
 ("twelve","The Twelve Days of Christmas","Traditional / Frederic Austin",96,65,"parlor village",0,
  "60:.5 60:.5 60 65:.5 65:.5 65 64:.5 65:.5 67:.5 69:.5 70:.5 67:.5 69:1.5 70:.5 72:2 74:.5 71:1.5 72:4 72:.5 70:.5 69:.5 67:.5 65 70 62 65 67:.5 65:.5 64:.5 62:.5 60 69:.5 70:.5 72 74:.5 70:.5 69:.5 65:.5 67 65:3"),
 ("deck","Deck the Halls",FOLK,105,67,"shop village celebration",9,
  "74:1.5 72:.5 71 69 67 69 71 67 69:.5 71:.5 72:.5 69:.5 71:1.5 69:.5 67 66 67:2 74:1.5 72:.5 71 69 67 69 71 67 69:.5 71:.5 72:.5 69:.5 71:1.5 69:.5 67 66 67:2 69:1.5 71:.5 72 69 71:1.5 72:.5 74 69 71 72 74:.5 76:.5 78:.5 79:.5 78 76 74:2 74:1.5 72:.5 71 69 67 69 71 67 76:.5 76:.5 76:.5 76:.5 74:1.5 72:.5 71 69 67:2"),
 ("jingle","Jingle Bells","James Lord Pierpont",110,60,"village shop celebration",11,
  "64 64 64:2 64 64 64:2 64 67 60 62 64:4 65 65 65:1.5 65:.5 65 64 64:.5 64:.5 64 62 62 64 62:2 67:2 64 64 64:2 64 64 64:2 64 67 60 62 64:4 65 65 65:1.5 65:.5 65 64 64:.5 64:.5 67 67 65 62 60:4"),
 ("wenceslas","Good King Wenceslas",FOLK,91,67,"village parlor",71,
  "67 67 67 69 67 67 62:2 64 62 64 66 67:2 67:2 67 67 67 69 67 67 62:2 64 62 64 66 67:2 67:2 74 72 71 69 71 69 67:2 64 62 64 66 67:2 67:2 62 62 64 66 67 67 69:2 74 72 71 69 67:2 72:2 67:2"),
 ("tree","O Christmas Tree",FOLK,83,65,"parlor village",46,
  "60 65:1.5 65:.5 65 67 69:1.5 69:.5 69 69 67:.5 69:.5 70 64 67 65:2 60 65:1.5 65:.5 65 67 69:1.5 69:.5 69 69 67:.5 69:.5 70 64 67 65:2 72 72 69 74 72:1.5 72:.5 70 70 70 67 72 70:1.5 70:.5 69 69 60 65:1.5 65:.5 65 67 69:1.5 69:.5 69 69 67:.5 69:.5 70 64 67 65:2"),
 ("wish","We Wish You a Merry Christmas",FOLK,104,67,"finale celebration shop",0,
  "62 67 67:.5 69:.5 67:.5 66:.5 64 64 64 69 69:.5 71:.5 69:.5 67:.5 66 62 62 71 71:.5 72:.5 71:.5 69:.5 67 64 62:.5 62:.5 64 69 66 67:2 62 67 67 67 66:2 66 67 66 64 62:2 69 71 69 67 74 62 62:.5 62:.5 64 69 66 67:2"),
 ("bells","Carol of the Bells (Shchedryk)","Mykola Leontovych",111,67,"evening village",10,
  ("70 69:.5 70:.5 67 " * 4)+("74 72:.5 74:.5 70 " * 2)+("79 77:.5 79:.5 74 " * 2)+"82 81 79 77 75 74 72 70 69 67:3"),
 ("wassail","Here We Come A-Wassailing",FOLK,106,62,"village shop",73,
  "62 64:.5 66 64:.5 62 64:.5 66 64:.5 62 69:.5 69 69:.5 69:3 71 71:.5 69 66:.5 69:1.5 67 66:.5 64 62 64 66 67:2 66 67 69:2 74 71 69:2 66 67 69:2 67 66 64:2 62:2"),
 ("gentlemen","God Rest Ye Merry, Gentlemen",FOLK,88,64,"evening parlor quest",24,
  "64 64 71 71 69 67 66 64 62 64 66 67 69 71:3 64 64 71 71 69 67 66 64 62 64 66 67 69 71:3 71 72 69 71 72 74 76 71 69 67 64 66 67 69:3 67 69 71 72 71 69 67 66 64 67 66 64:3"),
 ("holly","The Holly and the Ivy",FOLK,90,67,"parlor village",46,
  "67 67:.5 67:.5 67 76 74 71:1.5 67:.5 67:.5 67:.5 67 76 74:2 74:.5 72:.5 71:.5 69:.5 67 71:.5 71:.5 64:.5 64:.5 62 67:.5 69:.5 71:.5 72:.5 71 69 67:2"),
 ("sugar","Dance of the Sugar Plum Fairy",TCHAIKOVSKY,79,64,"quest shop evening",8,
  "-:.5 83:.25 79:.25 83:.5 81:.5 78:.5 79:.5 77:.25 77:.25 76:.5 79:.5 78:.5 77:.5 76:.5 75:.5 76:2 -.5"),
 ("greensleeves","Greensleeves",FOLK,88,69,"parlor quest evening",24,
  "69 72:2 74 76:1.5 77:.5 76 74:2 71 67:1.5 69:.5 71 72:2 69 69:1.5 68:.5 69 71:2 68 64:2 69 72:2 74 76:1.5 77:.5 76 74:2 71 67:1.5 69:.5 71 72:1.5 71:.5 69 68:1.5 66:.5 68 69:3 79:3 79:1.5 77:.5 76 74:2 71 67:1.5 69:.5 71 72:2 69 69:1.5 68:.5 69 71:2 68 64:3 79:3 79:1.5 77:.5 76 74:2 71 67:1.5 69:.5 71 72:1.5 71:.5 69 68:1.5 66:.5 68 69:3"),
 ("auld","Auld Lang Syne",FOLK,86,65,"finale evening parlor",0,
  "60 65:1.5 65:.5 65 69 67:1.5 65:.5 67 69 65:1.5 65:.5 69 72 74:3 74 72:1.5 69:.5 69 65 67:1.5 65:.5 67 69 65:1.5 62:.5 62 60 65:3 74 72:1.5 69:.5 69 65 67:1.5 65:.5 67 74 72:1.5 69:.5 69 72 74:3 74 72:1.5 69:.5 69 65 67:1.5 65:.5 67 69 65:1.5 62:.5 62 60 65:3")
]
# Standard MIDI program numbers, zero-based.
VOICES={0:(.006,.90,[1,.44,.19,.1]),8:(.003,.56,[1,.18,.08,.10]),9:(.002,.54,[1,.17,.08,.16]),
        10:(.004,1.27,[1,.11,.08,.17]),11:(.007,.85,[1,.13,.081,.02]),24:(.003,.52,[1,.42,.19,.09]),
        45:(.007,.35,[1,.27,.14,.04]),46:(.005,.68,[1,.47,.21,.12]),48:(.08,1.6,[1,.33,.18,.08]),
        71:(.024,1.15,[1,.05,.24,.04]),73:(.04,1.08,[1,.14,.03,.01])}
PROGRAMS=list(VOICES)
COMPOSERS={"twelve":"https://imslp.org/wiki/Twelve_Days_of_Christmas_(Austin,_Frederic)",
           "bells":"https://imslp.org/wiki/Carol_of_the_Bells_(Leontovych,_Mykola)","sugar":NUTCRACKER}

def carol(score):
    key,title,composer,bpm,tonic,locations,voice,melody=score
    beats=3 if key in {"tree","bells","greensleeves","wish"} else 4
    minor=key in {"bells","gentlemen","sugar","greensleeves"}
    chord=[tonic,tonic+(3 if minor else 4),tonic+7]
    bars=[0,0,5,0,7,0,5,7,0,5,7,0]
    events=[]; cursor=0
    raw=melody.replace("-.5","-:.5").split()
    for verse in range(3 if len(raw)<32 else 2):
        start=cursor
        for i,token in enumerate(raw):
            text,_,length=token.partition(":")
            duration=float(length or 1)
            if text!="-":
                note=int(text)
                if key=="sugar" and verse==1:note-=12
                events.append((cursor,duration*.91,note,voice,64+i%4*4))
                if i%6==0 and verse:
                    events.append((cursor+.075,duration*.76,note+12,10,30))
            cursor+=duration
        end=cursor
        basic=0
        while start+basic<end-.25:
            bar=int(basic//beats)
            step=int(basic%beats)
            offset=bars[bar%len(bars)]
            if end-start-basic<beats:offset=0
            bass=(tonic-24+offset)
            if step==0:
                events.append((start+basic,min(1.68,end-start-basic),bass,45,51))
                if verse:
                    events.append((start+basic,min(beats-.12,end-start-basic),bass+7,48,36))
            else:
                index=(step+bar)%3
                pitch=(chord[index]-12+offset)
                events.append((start+basic,min(.66,end-start-basic),pitch,46 if verse else 24,43))
            basic+=1
        cursor+=.65
    return events,bpm

def xml_events(path,limit,voice):
    score=ET.parse(path).getroot()
    events=[]
    offset=0
    for part in score.findall("part")[:1]:
        division=1
        for bar in part.findall("measure")[:limit]:
            cursor=0; previous=0; extent=0
            for node in bar:
                tag=node.tag
                if tag=="attributes":
                    division=int(node.findtext("divisions",str(division)))
                duration=int(node.findtext("duration","0"))/division
                if tag=="backup":cursor-=duration
                elif tag=="forward":cursor+=duration
                elif tag=="note":
                    chord=node.find("chord") is not None
                    st=previous if chord else cursor
                    if not chord:previous=cursor;cursor+=duration
                    if node.find("pitch") is not None and duration:
                        p=node.find("pitch")
                        base={"C":0,"D":2,"E":4,"F":5,"G":7,"A":9,"B":11}[p.findtext("step")]
                        pitch=(int(p.findtext("octave"))+1)*12+base+int(float(p.findtext("alter","0")))
                        staff=node.findtext("staff","1")
                        events.append((max(0,offset+st),duration*.91,pitch,voice if staff=="1" else 46,64 if staff=="1" else 49))
                    extent=max(extent,cursor)
            offset+=extent
    return events

def varlen(n):
    result=[n&127]; n>>=7
    while n:result.insert(0,(n&127)|128);n>>=7
    return bytes(result)

def midi(path,events,bpm):
    clock=round(60000000/bpm)
    tracks=[]
    t=bytes([0,255,81,3])+clock.to_bytes(3,'big')+b'\x00\xff\x2f\x00'
    tracks.append(t)
    for chan,program in enumerate(PROGRAMS):
        notes=[]
        for st,d,p,voice,v in events:
            if voice!=program or not 0<=p<=127:continue
            at=round(st*PPQ);end=max(at+1,round((st+d)*PPQ))
            notes.append((at,1,p,v));notes.append((end,0,p,0))
        if not notes:continue
        last=0
        data=bytearray([0,0xc0|chan,program])
        for tick,on,p,velocity in sorted(notes):
            data+=varlen(tick-last)+bytes([(0x90 if on else 0x80)|chan,p,velocity]);last=tick
        data+=b'\x00\xff\x2f\x00'
        tracks.append(bytes(data))
    header=b'MThd'+struct.pack('>IHHH',6,1,len(tracks),PPQ)
    path.write_bytes(header+b''.join(b'MTrk'+struct.pack('>I',len(t))+t for t in tracks))

def render(events,bpm):
    beat=60/bpm
    ending=max(st+d for st,d,*_ in events)*beat+2.4
    stereo=np.zeros((int(ending*RATE),2),dtype=np.float32)
    for st,beats,note,voice,velocity in events:
        if not 0<=note<=127:continue
        attack,decay,harmonics=VOICES[voice]
        duration=beats*beat
        t=np.arange(int((duration+.54)*RATE),dtype=np.float32)/RATE
        hz=440*2**((note-69)/12)
        a=2*np.pi*hz*t
        env=np.minimum(1,t/attack)*np.exp(-t/decay)*np.exp(-np.maximum(t-duration,0)*11)
        tone=sum(v*np.sin(a*(i+1)) for i,v in enumerate(harmonics) if hz*(i+1)<RATE/2)
        if voice in {8,9,10}:tone+=.14*np.sin(a*2.76)*np.exp(-t*6)
        pos=math.sin(voice*2.71)*.25
        snd=tone*env*(velocity/127)**1.45*.19
        start=int(st*beat*RATE)
        stereo[start:start+len(t),0]+=snd*(.76-pos)
        stereo[start:start+len(t),1]+=snd*(.76+pos)
    dry=stereo.copy()
    for lag,level in [(37,.16),(73,.12),(113,.09),(173,.055),(281,.025)]:
        shift=int(lag*RATE/1000);stereo[shift:]+=dry[:-shift,::-1]*level
    peak=max(.001,np.max(np.abs(stereo)))
    stereo*=min(.54/peak,2.3)
    return stereo

def encode(path,samples):
    samples=np.asarray(samples)
    if samples.ndim==1:samples=np.column_stack([samples,samples])
    peak=np.max(np.abs(samples))
    if peak>.65:samples=samples*.65/peak
    with tempfile.TemporaryDirectory() as temp:
        path_wave=Path(temp)/"render.wav"
        with wave.open(str(path_wave),"wb") as out:
            out.setparams((2,2,RATE,0,"NONE","not compressed"))
            out.writeframes((samples*32767).astype("<i2").tobytes())
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),"-loglevel","error","-y","-i",str(path_wave),
                        "-c:a","libmp3lame","-b:a","72k",str(path)],check=True)
    return round(len(samples)/RATE,3)

def sounds():
    rng=np.random.default_rng(1909)
    data=[]
    for key,dur,group in [('wind',6,'ambient'),('hearth',6,'ambient'),('water',6,'ambient'),
                         ('step',.22,'effects'),('bell',.71,'effects'),('page',.33,'effects'),
                         ('coins',.48,'effects'),('build',.65,'effects'),('complete',1.38,'effects'),
                         ('bird',.69,'effects'),('goose',.57,'effects'),('hen',.62,'effects')]:
        t=np.arange(int(RATE*dur))/RATE;n=rng.normal(0,1,len(t))
        low=np.convolve(n,np.ones(43)/43,'same')
        if group=='ambient':
            x=low*(.27+.09*np.sin(t*2*np.pi/dur))
            if key=='water':x=x*.42+.045*n
            if key=='hearth':
                x=x*.53
                for at in rng.integers(0,len(t)-640,33):
                    x[at:at+600]+=rng.normal(0,.16,600)*np.exp(-np.arange(600)/100)
            env=np.minimum(1,t/.05)*np.minimum(1,(dur-t)/.05)
        elif key in {'bird','goose','hen'}:
            f={'bird':1200,'goose':292,'hen':450}[key]
            env=(np.sin(t*math.pi/dur)**2)
            x=(np.sin(2*np.pi*(f*t+45*np.sin(7*t)))+.17*n)*.16
        elif key in {'bell','coins','complete'}:
            env=np.minimum(1,t/.008)*np.minimum(1,(dur-t)/.045)
            x=np.zeros(len(t))
            for i,f in enumerate([523.25,659.25,783.99] if key=='complete' else [780,1169]):
                delay=i*(.17 if key=='complete' else .045);dt=np.maximum(t-delay,0)
                x+=np.sin(2*np.pi*f*dt)*np.exp(-dt*7)*(t>delay)*.23
        else:
            env=np.minimum(1,t/.015)*np.exp(-t*(7 if key=='build' else 14))
            x=.40*low+.08*n
            if key=='build':x+=.12*np.sin(2*np.pi*(141*t-33*t*t))
        path=Path(group)/(key+".mp3");seconds=encode(ROOT/path,x*env)
        data.append({"id":key,"file":str(path),"duration":seconds,"kind":group,
                     "creator":"BlackHollow procedural sound design","license":"Original project asset"})
    return data

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("sources",type=Path,help="Folder with checked Clefsight march.musicxml and waltz.musicxml")
    args=parser.parse_args()
    for folder in ("midi","music","ambient","effects","licenses"):(ROOT/folder).mkdir(parents=True,exist_ok=True)
    version=[]
    def save(key,title,composer,locations,source,events,bpm,arranger,license):
        a=Path("music")/(key+".mp3");m=Path("midi")/(key+".mid")
        midi(ROOT/m,events,bpm)
        version.append(dict(id=key,title=title,composer=composer,arranger=arranger,source=source,
            license=license,attribution="Credits in the soundtrack manifest",midi=str(m),audio=str(a),
            duration=encode(ROOT/a,render(events,bpm)),locations=locations.split(),volume=.58))
    for score in CAROLS:
        key,title,composer,_,_,locations,*_=score
        events,bpm=carol(score)
        save(key,title,composer,locations,COMPOSERS.get(key,HISTORICAL),events,bpm,
             "BlackHollow original instrumental arrangement", "Original project arrangement of public-domain music")
    classical=[
        ("march","March from The Nutcracker","https://clefsight.com/pieces/tchaikovsky-march-from-the-nutcracker-acab48",110,40,71,"celebration village"),
        ("waltz","Waltz of the Flowers","https://clefsight.com/pieces/tchaikovsky-waltz-of-the-flowers-from-the-nutcracker-16f626",122,105,46,"finale village")
    ]
    for key,title,source,bpm,limit,voice,locations in classical:
        events=xml_events(args.sources/(key+".musicxml"),limit,voice)
        save(key,title,TCHAIKOVSKY,locations,source,events,bpm,
            "Stepan Esipoff / Clefsight transcription; BlackHollow timbre and excerpt edit","CC0-1.0 transcription; public-domain composition and arrangement")
    (ROOT/"manifest.json").write_text(json.dumps({"version":1,"tracks":version,"sounds":sounds()},indent=2,ensure_ascii=False)+"\n")
if __name__=="__main__":
    main()

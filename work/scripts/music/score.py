"""Arrange each season from the approved scores before sampling.
Bar zero is the pickup for day/evening. The nocturne starts on bar one.
Edit notation here, never time-stretch the master recording.
"""
from copy import deepcopy
from importlib import import_module
from bisect import bisect_right

ANCHORS = {'day': 'spring', 'evening': 'autumn', 'night': 'summer'}


def arrange(season, period):
    q = deepcopy(import_module(period).q)
    if season == ANCHORS[period]:
        return q
    return SETTINGS[season, period](Parts(q, period))

class Parts:
    def __init__(self, piece, period):
        self.q = piece
        self.pickup = int(period != 'night')
        self.downbeats = piece.marks[::piece.pulses]
        self.notes = {}
        for at, lane, pitch, length, touch in piece.events:
            bar = bisect_right(self.downbeats, at+.001) - self.pickup
            self.notes.setdefault((bar, lane), []).append((at, pitch, length, touch))
        piece.events = []

    def voice(self, bars, lane, new=None, *, gain=1., octave=0, gate=1., above=0, below=128):
        """Redistribute a phrase. A gain of zero reserves the space for new writing."""
        for b in bars:
            key = (b, lane)
            fallback = []
            for at, n, length, velocity in self.notes.get(key, ()):
                if above <= n <= below:
                    if gain:
                        self.q.events.append((at, new or lane, n+12*octave, length*gate, velocity*gain))
                else:
                    fallback.append((at, n, length, velocity))
            self.notes[key] = fallback

    def part(self, lane, bars):
        for bar, line in bars.items():
            self.q.at(lane, bar + self.pickup, line)

    def finish(self, pace, space):
        """Give each phrase its own tempo. Keep inter-note offsets and the original rubato."""
        q = self.q
        for (_, lane), notes in self.notes.items():
            q.events.extend((at, lane, pitch, length, touch) for at, pitch, length, touch in notes)
        marks = q.marks[:]
        speeds = []
        for i in range(len(marks)-1):
            b = i//q.pulses + 1 - self.pickup
            speed = next(speed for end, speed in pace if b <= end)
            speeds.append(speed)
            q.marks[i+1] = q.marks[i] + (marks[i+1]-marks[i])/speed

        def stretch(t):
            i = min(len(speeds)-1, max(0, bisect_right(marks, t)-1))
            return q.marks[i] + (t-marks[i])/speeds[i]

        q.events = [(stretch(at), lane, pitch, stretch(at+length)-stretch(at), touch)
                    for at,lane,pitch,length,touch in sorted(q.events)]
        q.room *= space
        q.duration = q.marks[-1] + 5.7
        return q

def summer_day(a):
    # A breeze off the water. A flute answers in syncopation, then takes
    # the tune as the clarinet drops into its lower register.
    a.voice(range(1,9),'tip',gain=0)
    a.voice([2,3,4,6,7,8],'reed','f',gain=1.05,gate=.96)
    a.voice(range(9,17),'guitar',gate=.69,gain=.98)
    a.voice(range(9,17),'tip','h',octave=1,gain=.91,gate=2.25)
    a.voice(range(17,25),'s',gain=0)
    a.voice(range(17,25),'v',gain=.72)
    a.voice(range(25,33),'reed','f',gain=1.1)
    a.voice([26,27,28,29,30],'pluck',gain=0)
    a.part('tip',{
        1:'1:C5:.24:35 1.58:A4:.29:31 3.55:C5:.23:34',
        2:'.55:F4:.31:30 1:D5:.27:35 2.59:Bb4:.3:32',
        4:'.55:E4:.33:28 2:G4:.3:34',
        5:'1:C5:.25:34 1.59:A4:.28:31 3.53:C5:.28:36',
        6:'.58:A4:.25:34 1:E5:.3:37', 7:'1:A4:.31:32 3.54:G4:.26:31',
        17:'1:A4:.27:32 2.54:F4:.27:30 3.54:A4:.3:34',
        18:'.56:E4:.24:28 1:A4:.27:34 3:C5:.23:34',
        19:'.58:D5:.32:29 2:Bb4:.3:34 3:F4:.25:31',
        20:'.55:F4:.31:31 1:C5:.26:36 2.55:A4:.26:33',
        21:'1:Bb4:.28:33 2.52:D5:.28:32',22:'.56:F#4:.26:31 1:A4:.26:33 2:D5:.28:32',
        23:'1:Bb4:.26:31 2:G4:.27:30 2.56:Db4:.28:27'})
    a.part('h',{1:'0:F3+C4:1.6:30',5:'0:F3+C4:1.9:33',8:'0:G4:1.3:32 1.1:Bb4:.92:29 1.57:D5:1:28 2.02:E5:.94:28',
                24:'0:C4:1.81:29 .63:G4:1.46:29 1.37:D5:1.06:26 1.83:E5:1.2:24',
                32:'0:A4:1.69:31 .56:C5:1.34:30 1.06:F5:1.2:27'})
    a.part('f',{1:'3.58:C5:.32:41',2:'0:F5:.81:54 1.52:D5:.32:44 2:Bb4:.78:48',
                10:'2.57:D5:.33:41 3:F5:.6:48',11:'0:E5:.99:51 1.54:C5:.38:42 2:G4:1.28:44',
                15:'1.57:E5:.33:45 2:C5:.68:48 3:A4:.65:42',
                16:'0:E5:1.33:49',33:'3.53:D5:.36:39',34:'0:F5:1.15:44 1.6:Db5:.35:37 2:Bb4:1:39',
                35:'0:A4:1.23:39'})
    return a.finish([(8,1.055),(16,1.08),(24,1.012),(32,1.067),(36,1.014)],.94)


def autumn_day(a):
    # Autumn market. A cello answers the guitar; more space on the
    # offbeats. Carry the bass melody across the minor sixth at the end.
    a.voice(range(37),'tip',gain=0)
    a.voice(range(37),'bass',gain=.77)
    a.voice([2,3,4,6,7,8],'reed','bow',gain=.92,octave=-1,gate=1.03)
    a.voice(range(9,17),'gtr',gain=.85)
    a.voice(range(9,17),'guitar',gain=.92,gate=1.2)
    a.voice(range(17,25),'c',gain=0)
    a.voice(range(17,25),'gtr','h',gain=1.02,gate=1.43)
    a.voice(range(17,25),'reed','bow',gain=.94,octave=-1,gate=1.06)
    a.voice(range(25,33),'guitar',gain=.87)
    a.voice(range(33,37),'reed',gain=0)
    a.part('pluck',{1:'1.03:C3:.55:42 3:A3:.35:38',2:'1:F3:.46:37 2.52:Bb2:.46:38',
        3:'1:D3:.52:40',5:'1:C3:.48:37 2.57:A3:.36:32 3.55:G3:.3:30',
        6:'1:A2:.44:38 3:E3:.38:33',10:'1:F3:.5:36 3:D3:.47:32',
        12:'1:A2:.36:34 3:C3:.42:36',13:'1:D3:.37:34',14:'1:E3:.4:34 2.58:G3:.36:31',
        17:'0:D3:.71:43 2:A2:.43:37',18:'0:A2:.61:42 2:E3:.54:37',
        19:'0:Bb2:.65:42 2:F3:.42:38',20:'0:A2:.63:43 2:C3:.46:36',
        21:'0:G2:.67:44 2:D3:.46:35',22:'0:F#2:.62:40 2:A2:.44:38',23:'0:G2:.61:43 2:Bb2:.52:36'})
    a.part('v',{1:'0:A3:3.53:25',2:'0:F3:3.74:31',3:'0:G3:3.6:32',4:'0:E3:2.2:26',
        9:'0:F3:1.84:38 2:G3:.77:35 3:A3:.87:38',10:'0:Bb3:2.52:38 3:A3:.81:32',
        11:'0:G3:1.49:37 1.61:A3:.39:28 2:C4:1.66:33',12:'0:A3:2.41:35',
        29:'0:C4:1.65:39 2:F3:1.6:33',30:'0:A3:2.35:38 2.56:C4:1.13:34',
        31:'0:Bb3:1.56:39 2:G3:1.7:36',32:'0:F3:2.74:32'})
    a.part('bow',{25:'2.52:C3:.45:30 3:F3:.46:42 3.57:G3:.32:33',26:'0:A3:1.41:44 1.58:F3:.42:39 2:D3:1.41:40',
        27:'0:G3:1.32:43 1.51:F3:.36:39 2:D3:1.43:40',28:'0:E3:1.94:41 2:C3:1.41:37',
        33:'0:Bb2:1.36:38 1.51:D3:.48:36 2:F3:.56:37 2.56:G3:.36:34 3:A3:.86:35',
        34:'0:Bb3:1.45:40 1.57:G3:.38:36 2:F3:1.64:38',35:'0:E3:1.45:35 1.62:G3:.35:31 2:F3:2.61:38'})
    return a.finish([(8,.935),(16,.972),(24,.925),(32,.958),(36,.91)],1.04)


def winter_day(a):
    # Behind the bakery window. Felt-soft piano left hand and a few tiny
    # flecks of glass. The nylon player holds the upper part of the tune.
    for lane in ('tip','pluck'):
        a.voice(range(37),lane,gain=0)
    a.voice(range(37),'bass',gain=.54)
    a.voice(range(37),'guitar','p',gain=.93,gate=1.43)
    a.voice(range(9,17),'gtr','h',gain=1.03,gate=1.6)
    a.voice(range(17,25),'gtr','p',gain=.945,gate=1.12)
    a.voice(range(17,25),'s',gain=.7)
    a.voice(range(25,29),'reed',gain=0)
    a.voice(range(33,37),'guitar',gain=0)
    a.part('box',{1:'1.55:C6:1:24 2.57:G5:.91:19',2:'0:D6:1.41:28 2:Bb5:1.3:21',
        4:'1.55:G5:.88:22',5:'1.56:C6:.99:26 3:F5:.84:24',
        8:'1.02:D6:1.13:26 2:C6:1:21',10:'0:D6:1.49:22',14:'2.03:C6:1.36:23',
        19:'0:F6:1.52:25 2.04:D6:1.51:24',23:'0:G6:1.48:20',
        26:'0:D6:1.1:29 1.6:C6:.73:23 2:Bb5:1.12:22',
        31:'0:Bb5:1.03:22 2:G5:.8:20',32:'0:F5:.93:23',36:'2.14:A5:1.6:19'})
    a.part('h',{3:'1.53:D5:.79:32 2.1:Bb4:.91:35 2.6:G4:1:33',
        6:'1.5:D5:1.1:27 2:C#5:.83:28',7:'1:A4:1.09:31 2.07:G4:.72:28 2.57:B4:1.18:31',
        16:'1.04:A4:.93:31 1.56:C#5:1.17:33 2.1:E5:1.3:31',
        27:'0:Bb4:1.21:51 1.54:D5:.48:44 2:Bb4:.64:45 2.58:A4:.5:39 3:G4:.68:41',
        28:'0:E5:1.45:52 1.57:D5:.57:41 2:C5:1.02:49 3:G4:.83:39',
        34:'3:G5:.86:30',35:'0:C5:1.28:33 .6:F5:1.04:26'})
    return a.finish([(8,.884),(16,.935),(24,.89),(32,.926),(36,.874)],1.19)


def spring_evening(a):
    # Ripples. Keep the piano's sixth, then float a little flute figure
    # upwards through the gap in its answer. New harp arpeggios in 3/4.
    a.voice(range(1,9),'p','h',gain=1.19,gate=1.18,below=62)
    a.voice([5,8,12,17,20,26],'h',gain=.88)
    a.voice(range(17,24),'s',gain=.69)
    a.voice(range(17,24),'v',gain=.72)
    a.voice(range(25,33),'p','h',gain=1.13,below=61)
    a.part('f',{1:'2.48:D4:.38:36',2:'0:F#4:1.37:48 1.57:A4:.38:39 2:D5:.68:47',
        3:'0:B4:1.31:45 1.56:G4:.4:38 2.16:A4:.7:41',4:'0:F#4:1.29:38',
        6:'1.59:D5:.4:38 2.06:F#5:.66:48',7:'0:G#5:1.28:53 1.53:E5:.81:45',8:'0:C#5:1.22:41',
        17:'1.56:B4:.41:44 2.06:D5:.41:46 2.54:F#5:.36:50',
        18:'0:G5:1.1:52 1.23:E5:.27:42 1.58:D5:.76:47 2.54:B4:.38:43',
        19:'0:F#5:1.36:55 1.56:D5:.57:43 2.23:B4:.64:42',
        33:'1.59:B4:.66:36 2.54:D5:.38:37',34:'0:F5:1.32:41 1.48:D5:.82:38',35:'0:A4:1.62:35'})
    a.part('tip',{2:'1:D4:.35:27 2.5:A4:.28:23',3:'1:B4:.3:26 2:G4:.31:24',
        5:'1:D4:.29:29',6:'1:F#4:.32:26 2:D4:.33:24',7:'1:B4:.28:24',8:'1:E4:.28:26',
        9:'1:D4:.33:27 2:G4:.35:24',10:'1:A4:.27:24',11:'1:G4:.28:26 2:B4:.32:22'})
    a.part('h',{9:'2.54:A4:1.26:28',10:'1:D4:1.12:27 1.55:F#4:1.14:33 2.07:A4:1.3:28',
        11:'1.4:G4:1.06:31 2.14:B4:1.22:26',13:'.55:D4:1.48:29 1.55:F#4:.98:31 2.54:A4:1:27',
        14:'.51:E4:1.26:28 1.05:F#4:1.42:29 2:A4:1.43:27',15:'1.04:D4:1.1:34 2.54:B4:.96:29',
        18:'1.51:G4:1:31 2:B4:1.1:30 2.46:D5:1.16:28',19:'.54:F#4:1.3:32 1.53:A4:1.21:33 2.46:D5:1.18:29',
        21:'.5:G4:1.7:36 1.05:B4:1.38:34 1.6:D5:1.27:34 2.09:G5:1.22:32',
        22:'.48:F#4:1.58:33 1.52:A4:1.35:32 2.54:D5:1.24:28',
        23:'.54:Bb3:1.64:32 1.06:D4:1.51:34 1.54:F4:1.24:34 2.08:G4:1.33:31 2.55:Bb4:1.21:29'})
    return a.finish([(8,1.025),(16,1.06),(24,1.05),(32,1.024),(36,1.)],1.02)


def summer_evening(a):
    # Two musicians walking home: the guitar from the bakery under the
    # piano, and a lower woodwind answering across the bridge.
    a.voice(range(1,17),'p','guitar',gain=1.02,gate=.61,below=62)
    a.voice(range(1,17),'h','gtr',gain=1.02,gate=.81)
    a.voice(range(8,13),'f','reed',gain=.91)
    a.voice(range(13,17),'p','gtr',gain=.93,gate=.85,above=65)
    a.voice(range(17,25),'c',gain=.93)
    a.voice(range(17,25),'s',gain=.84)
    a.voice(range(25,33),'p','guitar',gain=1.04,gate=.76,below=61)
    a.voice(range(26,30),'f','reed',gain=.93)
    # The sampler extends the guitar's bottom E down a tone for drop D.
    a.part('c',{1:'0:G2:2.84:27',2:'0:F#2:2.77:26',3:'0:E2:2.76:28',4:'0:D2:2.22:22',
                5:'0:G2:2.85:30',6:'0:B2:2.67:28',7:'0:G#2:2.91:31',8:'0:A2:1.9:26'})
    a.part('gtr',{1:'2.06:D4:.74:32',2:'.51:F#4:.64:33 1.57:A4:.63:34',
        3:'1.54:B3:.63:35 2.03:D4:.56:32 2.55:G4:.57:30',4:'1.02:F#3+A3:.72:33',
        6:'1.06:F#4:.8:38 2:D4:.93:35',7:'1.49:E4:.94:34 2.45:G#4:.6:33',
        17:'1:D4+G4:.68:40 2:D4+A4:.7:33',18:'1:E4+G4:.75:36 2:D4+G4:.61:33',
        19:'1:A3+D4:.8:41 2:D4+F#4:.86:34',20:'1:A3+E4:.73:34',
        21:'1:G3+B3:.69:41 2:B3+E4:.66:35',22:'1:F#3+D4:.72:39 2:A3+D4:.7:37',
        23:'1:G3+D4:.72:38 2:Bb3+F4:.63:35',
        26:'.51:A4:.52:35 1.03:F#4:.84:38 2:D4:.83:34',27:'1:E4+G4:.84:34 2:B3+E4:.7:33',
        28:'1:A3+D4:1.1:35',32:'.6:A3:1.2:34 1.13:D4:1.23:32 1.58:F#4:1.38:31'})
    a.part('reed',{2:'1.54:D4:.39:37 2.04:F#4:.68:46',3:'0:G4:1.37:51 1.57:B4:.7:45',
        4:'0:A4:1.52:44',5:'2.48:D4:.48:39',6:'0:F#4:1.5:47 1.6:D4:.76:41',
        7:'0:B3:1.29:43 1.6:E4:.88:46',8:'0:C#4:1.16:38',
        21:'0:G4:1.42:49 1.57:E4:1.29:44',22:'0:D4:1.46:45 1.61:F#4:.86:45',
        23:'0:D4:1.31:43 1.57:Bb3:1.23:41',24:'0:A3:1.14:37',
        33:'0:D4:1.26:40 1.36:F#4:.28:32 1.67:G4:1.09:43',34:'0:F4:1.22:40 1.48:D4:1.04:38'})
    return a.finish([(8,.967),(16,1.01),(24,.98),(32,.97),(36,.94)],.954)


def winter_evening(a):
    # A wide, nearly empty room. Lose the inner piano notes on the first
    # pass. Little bells from the post office answer the falling third.
    a.voice(range(1,9),'p',gain=0,above=49,below=62)
    a.voice(range(1,9),'p',gain=.84,gate=1.15,below=48)
    a.voice(range(1,9),'h',gain=0)
    a.voice(range(8,13),'f','h',gain=1.07,gate=1.49)
    a.voice(range(13,17),'p',gain=.71,above=66)
    a.voice(range(17,25),'v',gain=.67)
    a.voice(range(17,25),'s','mist',gain=1.15)
    a.voice(range(25,33),'p',gain=.82,below=61)
    a.voice(range(26,33),'f','h',gain=1.03,gate=1.44)
    a.part('box',{1:'1.59:D6:1.2:22',2:'1.04:A5:1.11:28 1.59:F#5:1.3:25',
        3:'1.55:G5:.95:22',4:'1.37:D5:1:26',5:'1.57:D6:1.24:23',
        6:'1.1:F#5:.76:23 1.69:D5:1.14:22',7:'2.54:B5:.85:22',8:'1.47:E5:.83:28 2.53:A5:.98:25',
        10:'1.04:F#5:1.49:26',12:'2:E5:.87:22 2.51:F#5:1.09:25',
        13:'0:D6:1.33:28 1.62:B5:1:24',14:'2.08:D6:1.11:27',15:'0:E6:1.52:30 1.55:D6:1.03:26',
        17:'0:A5:1.62:31',18:'0:G5:1.49:26',19:'0:F#5:1.62:29',21:'0:B5:1.38:31 1.58:G5:1.12:29',
        22:'1.53:F#5:1.03:27',23:'1.58:G5:1.33:26',24:'0:E5:1.82:23',
        30:'0:F#6:1.3:23 1.62:D6:1:22',32:'0:D5:1.75:26',
        34:'1.52:F5:1.33:24',35:'1.59:D5:1.67:24',36:'1.08:A5:2.11:19'})
    a.part('c',{3:'0:E3:2.72:26',4:'0:D3:2.41:21',5:'0:G2:2.83:29',
        6:'0:B2:2.84:29',7:'0:G#2:2.84:30',8:'0:A2:1.67:24'})
    a.part('mist',{5:'1:D4:2.19:28',6:'0:F#4:2.62:26',7:'0:E4:3.56:25',25:'.5:B4:2.48:23',
        26:'0:A4:2.87:24',27:'0:G4:2.83:23',28:'0:F#4:1.94:21'})
    return a.finish([(8,.903),(16,.931),(24,.95),(32,.918),(36,.915)],1.19)


def spring_night(a):
    # Little lights wake up in pairs. After the opening, the fairground
    # bell gives its phrase to a flute, and the harp grows a second hand.
    a.voice([1,2,3,4],'bell',gain=.68)
    a.voice(range(5,9),'box','f',gain=1.27,gate=.88)
    a.voice(range(5,9),'bow',gain=.75)
    a.voice(range(9,16),'s',gain=.81)
    a.voice(range(9,16),'h',gain=.91)
    a.voice(range(17,21),'v',gain=0)
    a.part('h',{1:'2.59:C5:.9:30 3.31:G5:.98:27',2:'2.57:F5:.95:25 3.42:D5:1.07:25',
        3:'2.62:Eb5:1.36:26 3.45:C5:1.25:25',
        9:'2.47:Ab4:.9:33 3.05:Eb5:.87:29 3.58:C5:1:27',
        10:'2.03:G4:1:28 2.55:Bb4:.98:31 3.15:D5:1.2:28',
        11:'1.56:Eb5:.95:30 2.04:C5:1.12:33 2.57:G4:.96:30',
        12:'1.57:D5:1.72:30 2.56:Bb4:.97:26',13:'2.53:Eb5:1.12:34 3.06:G5:1.14:29',
        14:'1.51:F5:1.31:31 2.54:D5:1.1:29',15:'1.48:Eb5:1.1:29 2.53:G4:.89:26'})
    a.part('box',{5:'0:G5:1.2:34 1.55:C6:1:30',6:'1.5:Bb5:1.43:28 3.01:F5:1.31:27',
        7:'1:G5:1.21:32 2.53:Eb5:1.57:31',8:'3:G5:.95:28 3.5:Bb5:1.17:31'})
    a.part('f',{2:'2.57:D5:.41:31 3.12:Bb4:.65:29',3:'0:C5:1.47:38 1.58:Eb5:1.3:42 3:C5:.74:36',
        4:'0:Bb4:1.49:36 1.59:G4:1:30',13:'1.58:Eb5:.82:39 2.56:G5:1.03:42',
        14:'0:F5:1.61:49 2:D5:1.2:41 3.5:F5:.41:38',15:'0:G5:1.41:48 1.56:Eb5:.9:39 2.59:D5:.44:37 3:Bb4:.77:34',
        16:'0:G4:1.73:34',18:'2.53:D5:.43:32 3:F5:.74:39',
        19:'0:G5:1.49:40 1.56:Eb5:1.14:36 3:Bb4:.81:32',20:'0:C5:1.86:37',
        22:'2.41:F4:.56:29 3:Bb4:.82:31',23:'0:G4:2.04:32'})
    return a.finish([(4,1.025),(8,1.061),(16,1.055),(20,1.032),(24,1.)],1.025)


def autumn_night(a):
    # The first low piano notes are the answer to the dusk piece.
    # A solo cello enters early. Lower and darken the central ostinato.
    a.voice(range(1,5),'h','p',gain=.78,gate=1.16)
    a.voice(range(5,17),'h','p',gain=.84,gate=1.19,below=59)
    a.voice([5,6,7,8,17,18,19,20],'bow',gain=1.07)
    a.voice(range(1,25),'bell',gain=.57)
    a.voice(range(9,17),'s','v',gain=.95)
    a.voice(range(9,17),'v',gain=.72)
    a.voice(range(9,13),'box',gain=.85)
    a.voice([21,22,23,24],'h','p',gain=.84,gate=1.08)
    a.part('bow',{1:'1.51:Eb3:2.27:28',2:'0:D3:2.44:36 2.63:F3:.48:34 3.19:Bb2:.73:30',
        23:'0:Eb3:2.47:32 2.71:G3:1.1:26',24:'0:Bb3:1.72:24'})
    a.part('reed',{3:'1.47:Eb4:.83:36 2.54:F4:.5:37 3.13:C4:.76:33',
        4:'0:Bb3:1.35:36 1.58:G3:1.44:30',7:'1.55:Eb4:.74:36 2.53:Bb3:.41:32 3.07:Ab3:.76:31',
        8:'0:G3:1.7:36',9:'0:C5:1.27:53 1.53:Ab4:.83:47 2.54:Bb4:1.35:45',
        10:'0:G4:2.19:49 2.53:Bb3:.38:36 3:Eb4:.45:43 3.54:F4:.38:45',
        11:'0:G4:1.26:51 1.54:Eb4:.74:45 2.58:C4:1.35:43',12:'0:D4:1.42:42 1.54:G3:1.13:35',
        17:'1.58:Eb4:1.06:36 2.75:C4:.99:33',18:'0:D4:1.83:35 2.54:F4:.51:32 3.14:D4:.7:33',
        19:'0:Eb4:2.45:39 3.02:G4:.76:35',20:'0:G4:1.47:35 1.63:Eb4:.97:31 2.68:C4:1:30'})
    a.part('p',{5:'2.58:G4:1.28:24',6:'1.57:F4:1.14:28 2.64:D4:1.07:25',
        13:'2.51:C5:1.31:32',14:'1.58:Bb4:.5:27 2:F5:.91:29 3:D5:.87:28',
        15:'0:Eb5:1.38:34 1.57:G4:.87:30 2.58:D5:.48:25 3:Bb4:.83:27',16:'0:G4:2.24:29',
        22:'2.55:D4:.54:23'})
    return a.finish([(4,.935),(8,.956),(16,.975),(20,.94),(24,.96)],.981)


def winter_night(a):
    # Snow on the letter box. The pendulum pauses; most bars only have
    # two harp attacks. A high answer sounds after the main bell fades.
    a.voice(range(1,21),'h',gain=0)
    a.voice(range(1,25),'bell',gain=.87)
    a.voice(range(1,25),'box',gain=.91,gate=1.11)
    a.voice(range(5,9),'v',gain=0)
    a.voice(range(9,17),'v',gain=.76)
    a.voice(range(9,17),'s','mist',gain=1.38)
    a.voice(range(17,21),'bow',gain=.85)
    a.voice(range(17,21),'v',gain=0)
    a.part('h',{1:'.59:C4:2.91:32 2.1:Eb4+G4:1.84:24',
        2:'0:Bb3:3.41:39 1.57:D4+F4:1.69:27',
        3:'0:Ab3:3.74:36 1.59:C4+Eb4:2.07:28 3.04:G4:1.49:22',
        4:'0:G3:3.3:33 1.56:D4+F4:2:24',
        5:'0:C3+G3:3.56:43 1.62:Eb4:1.9:31 3.1:G4:1.13:25',
        6:'0:Bb2+F3:3.66:42 1.58:D4:2.19:29',
        7:'0:Ab2+Eb3:3.36:41 1.59:C4:2:30 3.1:G4:1.21:24',
        8:'0:G2+Eb3:2.96:36 1.58:Bb3:2.31:26',
        9:'0:F2:3.59:42 .58:C3:2.94:36 1.51:Ab3+Eb4:2.18:31 3:C4:1.58:28',
        10:'0:Eb2:3.52:41 .59:Bb2:2.97:35 1.56:G3+D4:2.27:31',
        11:'0:Ab2:3.69:42 .55:Eb3:3.1:35 1.56:C4+G4:2.29:31 3.02:Eb4:1.19:26',
        12:'0:G2+D3:3.3:44 1.51:Bb3+F4:2.23:31',
        13:'0:Ab2:3.58:44 .54:Eb3:2.89:37 1.53:C4:2.3:37 2.08:Eb4:1.92:31 3.08:G4:1.35:27',
        14:'0:Bb2:3.53:42 .51:F3:2.93:35 1.51:D4:2.18:33 2.04:F4:1.91:30 3.09:Bb4:1.14:26',
        15:'0:C3:3.57:45 .49:G3:2.83:34 1.52:Eb4:2.11:32 2.61:G4:1.5:29',
        16:'0:C3+G3:2.84:33',
        17:'0:Ab2+Eb3:3.66:36 2.55:C4:1.63:26',18:'0:Bb2+F3:3.61:35 2.55:D4:1.61:25',
        19:'0:G2+Eb3:3.78:38 2.51:Bb3:1.56:25',20:'0:C3+G3:3.43:34 1.67:Eb4:1.84:24'})
    a.part('bell',{1:'3.04:G6:1.24:18',3:'1.11:Eb6:1.22:21',6:'2.09:F6:1.14:20',
        7:'3.53:Eb6:1:19',9:'3.05:C6:1.56:21',11:'2.15:Bb5:1.49:21',
        12:'1.96:G5:1.31:23',15:'3.59:G6:1:19',17:'2.06:Eb6:1.2:19',
        19:'2.03:Bb5:1.22:18',21:'3.45:C6:1.63:18',23:'1.56:G5:1.74:17'})
    a.part('p',{3:'0:Ab2:3.58:26',4:'0:G2:3.02:23',5:'1.53:G4:1.59:24',6:'1.51:Bb4:1.4:24',
        7:'1.58:Eb4:1.85:24',8:'1.56:G4:1.75:21',
        17:'1.53:Eb4:.83:27 2.6:G4:1.16:26',18:'1.53:F4:1.18:25 3:D4:1:23',
        19:'1.5:Eb4:1.45:27 3.05:Bb4:.93:25',20:'0:G4:1.5:26 1.61:Eb4:1.17:25 3:C4:.94:21',
        23:'0:Eb3:3.47:26'})
    return a.finish([(4,.907),(8,.94),(16,.944),(20,.915),(24,.892)],1.175)


SETTINGS = {
    ('summer', 'day'): summer_day,
    ('autumn', 'day'): autumn_day,
    ('winter', 'day'): winter_day,
    ('spring', 'evening'): spring_evening,
    ('summer', 'evening'): summer_evening,
    ('winter', 'evening'): winter_evening,
    ('spring', 'night'): spring_night,
    ('autumn', 'night'): autumn_night,
    ('winter', 'night'): winter_night,
}

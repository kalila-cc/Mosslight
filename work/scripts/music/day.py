"""麦香小巷 · second setting. A guitar sings to a clarinet in the square.
Concert pitch, four quarter notes per bar, with a slightly late offbeat.
Bar zero is the anacrusis."""
from room import Piece, midi

pace=[87,  94,97,96,91, 96,98,97,88,
      97,99,98,93, 97,99,95,87,
      91,95,95,91, 96,98,94,82,
      94,97,98,92, 97,100,97,87, 93,89,77,66]
q=Piece('麦香小巷',2,pace,4,room=.93,rubato=.017)
q.seats.update(gtr=(-.001,-.096,.341,.931),guitar=(-.004,-.14,.307,.8),
             reed=(-.04,.109,.437,.64),short=(-.023,.1,.393,.56),
             bass=(-.013,.108,.26,.589),tip=(-.019,-.31,.41,.621),
             pluck=(-.016,.264,.396,.759),s=(-.19,-.25,.52,.3))

# Even out the short high strings against the long open notes; leave
# some difference in tone so the shift up the fingerboard is audible.
touch={60:.95,62:.99,65:1.06,67:.98,69:.907,70:1.122,71:1.126,
       72:.941,73:.96,74:1.167,76:1.127,77:1.125}
def sing(b,guitar='',reed='',tips='',cello=''):
    for lane,notes in zip(('gtr','reed','tip','pluck'),(guitar,reed,tips,cello)):
        for token in notes.split():
            t,n,d,v=token.split(':')
            k=midi(n)
            scale=touch.get(k,1) if lane=='gtr' else .931 if lane=='reed' and k>=76 else 1
            q.note(lane,b+1,float(t),k,float(d),float(v)*scale)

# Three little steps, a longer note and a short high skip. Keep the space
# at the end of each phrase open for the reply on the other side.
pick='2.55:C4:.4:53 3:F4:.5:60 3.57:G4:.36:51'
hello='0:A4:.87:71 1.56:C5:.36:65 2:A4:.51:62 2.57:G4:.38:49 3:F4:.73:57'
over='0:D5:1.38:73 1.56:C5:.36:58 2:Bb4:.86:61 3:A4:.43:49'
sing(0,pick)
sing(1,hello)
sing(2,over,'3.49:F4:.42:53','0:D5:.61:31')
sing(3,'0:G4:1.36:65 2.52:D4:.35:42 3:F4:.98:56',
     '0:Bb4:.92:64 1.54:A4:.31:49 2:G4:1.32:56')
sing(4,'0:E4:1.45:58 '+pick,'0:G4:.48:48 .55:A4:.37:53 1:Bb4:.45:52 1.59:G4:.64:47',
     '2:C5:.22:29')
sing(5,hello,'','1:E4:.32:34 3:A4:.31:31','1.55:C3:.32:28')
sing(6,'0:E5:1.29:67 1.52:D5:.3:57 2:C#5:.41:59 2.58:A4:.79:53',
     '2.61:E4:.33:44 3:A4:.52:56 3.57:C#5:.35:51','1:G4:.21:34')
sing(7,'0:D5:1.69:66 2.55:B4:.36:46 3:G4:.66:52',
     '0:F5:.86:68 1.47:E5:.41:55 2:D5:.9:59 3:B4:.61:52',
     '1:A4:.31:35 3.53:D4:.26:29','2:G2:.4:34')
sing(8,'0:G4:1.14:52 1.52:F4:.34:46 2:E4:.79:52',
     '0:Bb4:1.24:60 1.46:G4:.6:45 2.55:C4:.35:47 3:F4:.47:61 3.57:G4:.34:53',
     '1:D5:.28:36 2:C5:.23:28')

# The clarinet takes the tune. The fingerboard answers in the cracks.
sing(9,'1:C4:.38:40 1.58:F4:.45:42 3.58:C5:.41:45',
     '0:A4:1.17:76 1.56:C5:.33:69 2:A4:.46:63 2.56:G4:.33:53 3:F4:.68:58',
     '1:A4:.31:29','3:C3:.34:30')
sing(10,'1.02:F4:.44:39 2.56:F4:.36:43 3:D4:.85:49',
     '0:D5:1.35:73 1.59:C5:.34:55 2:Bb4:.77:63 3:A4:.37:54 3.56:F4:.33:48',
     '1:D4:.25:32 3:F4:.23:33')
sing(11,'1.54:C5:.39:50 2:D5:.55:59 2.57:C5:.39:51 3:A4:.8:56',
     '0:G4:1.31:68 1.55:F4:.34:51 2:E4:.58:55 3:C4:.76:45',
     '1:G4:.26:29','3.58:G3:.27:31')
sing(12,'0:C5:.72:56 1.04:A4:.42:48 1.58:F4:.74:47',
     '0:D4:.89:56 1:F4:.31:52 1.58:A4:1.13:61 3.03:G4:.48:51 3.54:A4:.35:56',
     '2.53:C5:.28:27')
sing(13,'1:D4:.46:39 1.55:F4:.77:44 3:D5:.71:53',
     '0:Bb4:.87:71 1.55:D5:.32:65 2:Bb4:.51:59 2.58:A4:.32:54 3:G4:.63:55',
     '1:F4:.24:31 3:Bb4:.27:34')
sing(14,'1.54:G4:.35:40 2:E4:.49:42 2.55:G4:.4:44 3:C5:.77:53',
     '0:E5:1.26:72 1.58:D5:.38:58 2:C5:1.39:65',
     '1:G4:.32:34','3:C3:.24:29')
sing(15,'0:D5:1.06:61 1.59:C5:.36:50 2:A4:.47:55 2.56:G4:.37:46 3:F4:.67:50',
     '0:A4:.98:62 1.56:G4:.31:51 2:F4:.76:55 3:D4:.77:47',
     '1:F4:.31:32 3:A4:.25:30')
sing(16,'0:A4:1.72:55 2.54:E4:.36:39 3:A4:.46:48 3.54:C#5:.41:47',
     '0:C#4:.92:55 1:E4:.47:48 1.58:A4:1.12:54','1.07:G4:.22:29')

# A quieter street. Let the long notes drift over a descending bass and
# a change from the major fourth chord to its borrowed minor sixth.
sing(17,'0:D5:1.85:67 2.04:A4:.49:49 2.57:F4:.37:46 3:A4:.85:57',
     '1.62:D4:1.31:47 3:F4:.83:49')
sing(18,'0:C5:1.16:62 1.54:A4:.41:49 2:E4:1.34:48',
     '0:E4:1.39:54 1.59:A4:.36:56 2:C5:.81:63 3:D5:.54:60 3.57:E5:.35:55')
sing(19,'0:D4:1.33:42 1.63:F4:.37:42 2:A4:.54:53 2.58:Bb4:.35:51 3:D5:.8:56',
     '0:F5:1.54:76 1.62:E5:.32:61 2:D5:1.32:64 3.55:C5:.4:54')
sing(20,'0:F5:1.12:61 1.6:E5:.35:50 2:C5:1.17:58 3.53:A4:.43:45',
     '0:A4:1.28:59 1.61:G4:.33:51 2:F4:1.16:52')
sing(21,'0:D5:.82:61 1.52:C5:.38:49 2:Bb4:.78:57 3:F4:.45:46 3.55:G4:.41:49',
     '0:F4:.75:54 1.51:A4:.36:48 2:G4:1.51:54')
sing(22,'0:A4:1.64:58 2.07:F#4:.51:44 2.57:A4:.4:50 3:C5:.48:54 3.59:E5:.31:48',
     '0:F#4:.85:54 1:A4:.48:56 1.56:C5:1.27:66 3:D5:.78:61',
     '1.55:F#4:.29:30')
sing(23,'0:D5:1.84:64 2:Bb4:1.62:55',
     '0:G5:1.18:71 1.57:F5:.38:58 2:Db5:.56:61 2.58:Bb4:.37:54 3:G4:.65:48')
sing(24,'0:G4:.6:45 .64:E4:.64:41 1.39:C4:.6:40 '+pick,
     '0:E4:1.18:47')

# Guitar on its own for the downbeat, then an answering line that follows
# the lead a sixth below. Resist filling the last rest of the phrase.
sing(25,hello,'','1.12:F4:.29:28')
sing(26,over,'1.52:F4:.46:50 2:G4:.49:51 2.59:F4:.34:46 3:D4:.74:43',
     '0:D5:.67:33 1:Bb4:.28:31')
sing(27,'0:G4:.84:61 1.54:Bb4:.35:53 2:G4:.46:58 2.6:F4:.35:47 3:D4:.64:52',
     '0:Bb4:.93:68 1.56:D5:.34:61 2:Bb4:.45:62 2.58:A4:.35:52 3:G4:.7:56',
     '1:F4:.26:31 3:Bb4:.26:33')
sing(28,'0:E4:.92:51 1.53:G4:.39:45 2:C5:.87:58',
     '0:E5:.99:72 1.51:D5:.36:57 2:C5:.52:64 2.57:G4:.34:49 3:A4:.52:60 3.55:G4:.36:51',
     '1:C5:.28:32 3:E4:.32:30','3.56:G3:.33:29')
sing(29,'0:A4:.88:61 1.53:C5:.35:56 2:A4:.5:53 2.57:G4:.36:48 3:F4:.77:51',
     '0:F4:.97:56 1.54:A4:.33:52 2:F4:.46:49 2.59:E4:.32:43 3:D4:.61:47',
     '1:C5:.25:33 3:A4:.28:28')
sing(30,'0:E5:1.05:66 1.53:D5:.35:50 2:C5:.86:58 3:A4:.7:53',
     '0:C5:1.12:70 1.55:A4:.38:55 2:F#4:.79:57 3:E4:.39:48 3.58:F#4:.34:51',
     '1:F#4:.2:28','3:D3:.41:32')
sing(31,'0:Bb4:1.31:56 1.55:A4:.4:49 2:G4:.41:51 2.57:E4:.36:42 3:C4:.86:48',
     '0:G4:1.18:64 1.56:F4:.32:52 2:E4:.57:54 2.66:F4:.27:44 3:G4:.6:51',
     '1:D5:.22:29 2.56:C5:.22:32 3.52:G4:.22:26')
sing(32,'0:F4:1.86:57 2.54:C4:.38:41 3:F4:.5:49 3.59:G4:.33:42',
     '0:A4:1.42:57','1.12:C5:.26:29 1.67:A4:.26:29 2:F4:.25:25')
sing(33,'0:A4:.87:56 1.56:C5:.38:56 2:A4:.56:52 2.58:G4:.38:45 3:F4:.82:49')
sing(34,'0:Db5:1.39:54 1.6:Bb4:.42:48 2:G4:1.38:45',
     '1.61:F4:.4:43 2:Bb4:.84:51 3:G4:.76:45')
sing(35,'0:C5:1.12:56 1.6:G4:.37:42 2:A4:1.24:49',
     '0:A4:1.31:49 1.59:E4:.35:39 2:F4:1.3:45','3:C5:.36:26')
sing(36,'0:F4:3.88:48 1.57:C5:.45:34 2.15:A4:1.93:36')

# Thumb, inner strings, bass. The double stops sit below the tune. Light
# pushes on the offbeats give the long melody notes room to ring.
voicing={
 'F':('F2','C3','A3+C4'),  'F6':('F2','C3','A3+D4'),
 'FA':('A2','C3','F3+C4'), 'FC':('C3','F3','A3+C4'),
 'Gm':('G2','D3','F3+Bb3'),'Bb':('Bb2','F3','A3+D4'),
 'Bb6':('Bb2','F3','G3+D4'),'Bm6':('Bb2','F3','G3+Db4'),
 'G7':('G2','D3','F3+B3'), 'D7':('D3','A3','F#3+C4'),
 'DF':('F#2','D3','A3+C4'),'C':('C3','G3','E3+Bb3'),
 'Am':('A2','E3','G3+C4'), 'A7':('A2','E3','G3+C#4'),
 'Dm':('D3','A3','F3+C4'), 'AE':('E2','A2','G3+C#4')
}
changes=('F Bb Gm C  F A7 Dm/G7 Gm/C '
         'F Bb Am Dm  Gm C Dm A7 '
         'Dm Am Bb FA  Gm DF Gm/Bm6 C '
         'F Bb Gm C  FA D7 Gm/C F6  Bb Bm6 FC F').split()
assert len(changes)+1==len(pace)
for b,symbol in enumerate(changes,1):
    def play(t,n,d,v,lane='guitar'):
        q.note(lane,b+1,t,n,d,v,roll=.017)
    def bass(t,n,v):
        k=midi(n)
        play(t,k-12 if k>=48 else k,1.13,v,'bass')
    first,*second=symbol.split('/')
    root,fifth,h=voicing[first]
    quiet=b in (1,2,3,4,17,24,25,33,34,35,36)
    close=b in (4,8,16,24,32)
    if not quiet:
        bass(0,root,44 if b<17 or b>=25 else 39)
    if b==36:
        play(0,'F2+C3+A3+D4',4.26,38)
        continue
    if second:
        r2,f2,h2=voicing[second[0]]
        play(0,root,1.72,42)
        play(.91 if b==8 else .59,h,.74,33)
        bass(2,r2,38)
        play(2,r2,1.84,41)
        play(2.53 if b==8 else 2.96,h2,.52,32)
    elif 17<=b<=22 or b in (24,33,34,35):
        play(0,root,3.25,44)
        play(.59,fifth,1.71,35)
        play(1.06,h,1.72,37)
        if not close and b!=35:
            play(2.57,fifth,.74,32)
            play(3.04,h.split('+')[0],.9,34)
    elif b in (1,5,9,13,25,29):
        play(0,root,1.92,47)
        play(.68 if b in (5,13) else 1,h,.43,38)
        play(2,fifth,1.28,36)
        play(2.57,h,.57,34)
        if not quiet:bass(2,fifth,33)
    else:
        play(0,root,1.76,44)
        play(.57,h,.57,35)
        if not quiet and b%4==2:bass(2,fifth,34)
        play(1.94,fifth,1.26,39)
        if not close:
            play(2.58 if b%2==0 else 3,h,.52,36)
        else:
            play(2.11,h,.81,32)
for b,c,v,s in [
    (17,'D3','A3','F4'), (18,'C3','G3','E4'),
    (19,'Bb2','A3','D4'),(20,'A2','C4','F4'),
    (21,'G2','Bb3','D4'),(22,'F#2','A3','C4'),
    (23,'G2','Bb3','D4'),(24,'C3','Bb3','E4'),
]:
    for i,n,vel in [('c',c,44),('v',v,34),('s',s,31)]:
        if b==23 and i=='s':
            q.note(i,b+1,0,n,1.93,vel)
            q.note(i,b+1,2,'Db4',1.87,vel)
        else:
            q.note(i,b+1,0,n,3.81 if b!=24 else 1.64,vel-(8 if b==24 else 0))

import re
from n2w import num2words
def norm(t):
    t = t.replace('$', ' dollars ').replace('%',' percent ').replace('#','').replace('&',' and ')
    t = re.sub(r'(\d),(\d)', r'\1\2', t)
    t = re.sub(r'\d+', lambda m: ' '+num2words(int(m.group()))+' ', t)
    t = re.sub(r"[^a-zA-Z' ]", ' ', t.replace('-', ' ')).lower()
    return [w.strip("'") for w in t.split() if w.strip("'")]
PR={'llamo':'Y AA M OW','snoozed':'S N UW Z D','snoozes':'S N UW Z IH Z','hahaha':'HH AA HH AA HH AA','kiddo':'K IH D OW','licious':'L IH SH AH S','nev':'N EH V','nevster':'N EH V S T ER','nevvy':'N EH V IY','mia':'M IY AH','kai':'K AY','zoe':'Z OW IY','brock':'B R AA K',"mia's":'M IY AH Z','thermoses':'TH ER M AH S IH Z','mmm':'M','snowmen':'S N OW M EH N','woohoo':'W UW HH UW',"snowman's":'S N OW M AE N Z'}

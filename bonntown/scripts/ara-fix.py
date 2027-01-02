import json,re,sys
e=sys.argv[1]; m=re.match(r"ara3d: (\S+\.json): (.*)",e)
if not m: print('cannot parse'); sys.exit(1)
f,msg=m.groups(); d=json.load(open(f)); p=d['params']
mm=re.match(r"garmentStyles\.(\w+)\.pattern: use one of (.*)\.",msg)
if mm:
  opts=[o.strip() for o in mm.group(2).split(',')]
  pref=[o for o in ('solid','jersey','linen','khaki','workwear','suiting','denim') if o in opts]
  p['garmentStyles'][mm.group(1)]['pattern']=pref[0] if pref else opts[0]
else:
  mm=re.match(r"garmentStyles\.(\w+)",msg)
  if mm: p['garmentStyles'].pop(mm.group(1),None)
  else: print('UNHANDLED',msg); sys.exit(1)
json.dump(d,open(f,'w'),indent=1)

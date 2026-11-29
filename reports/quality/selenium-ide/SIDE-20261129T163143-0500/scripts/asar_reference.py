"""Read selected installed tool metadata without modifying or unpacking the installation."""
from pathlib import Path
import struct,json
class Asar:
 def __init__(self,path=Path(r'C:\Program Files\Selenium IDE\resources\app.asar')):
  self.path=path
  with path.open('rb') as f:
   _,size,_,length=struct.unpack('<IIII',f.read(16));self.base=8+size;self.tree=json.loads(f.read(length))
 def node(self,name):
  d=self.tree
  for part in name.split('/'):
   if 'link' in d:d=self.node(d['link'])
   d=d['files'][part]
  if 'link' in d:return self.node(d['link'])
  return d
 def read(self,name):
  d=self.node(name)
  with self.path.open('rb') as f:f.seek(self.base+int(d['offset']));return f.read(d['size']).decode('utf-8')
 def paths(self,prefix=''):
  d=self.node(prefix) if prefix else self.tree
  def walk(node,p):
   for name,x in node.get('files',{}).items():
    child=p+'/'+name if p else name
    if 'files' in x:yield from walk(x,child)
    else:yield child
  return list(walk(d,prefix))

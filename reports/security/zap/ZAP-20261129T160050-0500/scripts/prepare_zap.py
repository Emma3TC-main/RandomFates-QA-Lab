from pathlib import Path
import os,json,secrets,xml.etree.ElementTree as ET,socket
from zap_api import PRIVATE,PUBLIC
assert not (PRIVATE/'desktop-process.json').exists(),'Do not rotate configuration of an existing run'
config=PRIVATE/'home/config.xml';tree=ET.parse(config);root=tree.getroot()
def setvalue(path,value):
 current=root
 for part in path.split('/'):
  child=current.find(part)
  if child is None:child=ET.SubElement(current,part)
  current=child
 current.text=value
setvalue('api/key',secrets.token_hex(32));setvalue('api/disablekey','false');setvalue('api/enabled','true')
setvalue('view/mode','safe');setvalue('view/locale','es_ES')
setvalue('network/localServers/mainProxy/address','127.0.0.1');setvalue('network/localServers/mainProxy/port','18080')
setvalue('network/localServers/mainProxy/enabled','true');setvalue('network/localServers/mainProxy/proxy','true');setvalue('network/localServers/mainProxy/api','true')
setvalue('callhome/enabled','false')
tree.write(config,encoding='utf-8',xml_declaration=True)
with socket.socket() as s:s.bind(('127.0.0.1',18080))
print(json.dumps({'private_configuration_written':True,'api_key_in_command_line':False,'api_key_disabled':False,'proxy_bind':'127.0.0.1:18080','mode_requested':'safe','preserves_original_home':True}))

"""Author native SIDE 3.0 cases from the actual recorded project; no test results are generated."""
from pathlib import Path
import json,uuid,csv
from ide_control import PRIVATE,PUBLIC
base=json.loads((PRIVATE/'recorded-project-original.side').read_text(encoding='utf-8'))
assert base['version']=='3.0'
RUN='SIDE-20261129T163143-0500';namespace=uuid.uuid5(uuid.NAMESPACE_URL,RUN)
def cmd(name,target='',value=''):return {'command':name,'target':target,'value':value}
EMAIL='css=input[name="email"]';PASS='css=input[name="password"]';CONFIRM='css=input[name="confirmPassword"]';SUBMIT='css=form button'
DATA='side.consultoria@example.invalid'
EMPTY='Completa correo, contraseña y confirmación.'
MISMATCH='Las contraseñas no coinciden.'
SHORT='La contraseña debe tener al menos 8 caracteres por seguridad.'
def error(text):return "xpath=//div[text()="+json.dumps(text,ensure_ascii=False)+"]"
def register():return [cmd('open','/register'),cmd('waitForElementVisible',EMAIL)]
def message(text):return [cmd('waitForElementVisible',error(text)),cmd('assertText',error(text),text)]
def path_is(path):return [cmd('executeScript','return location.pathname;','observedPath'),cmd('assert','observedPath',path)]
cases=[]
def add(number,title,steps,objective,technique,data,expected,coverage):
 case=f'SIDE-{number:03d}'
 for i,c in enumerate(steps):c.update(id=str(uuid.uuid5(namespace,case+':'+str(i))))
 cases.append({'id':str(uuid.uuid5(namespace,case)),'name':case+' | '+title,'commands':steps,'_meta':{'ID':case,'Funcionalidad':title,'Objetivo':objective,'Precondiciones':'Blackbox activo; navegador anónimo; sin sesión; registro nunca válido ni enviado a la API','Tecnica':technique,'Pasos':' → '.join(c['command']+' '+c['target'] for c in steps),'Datos_sinteticos':data,'Esperado':expected,'Observado':'NOT_EXECUTED','Estado':'NOT_EXECUTED','Evidencia':'Pendiente de ejecución real','Defecto':'','Diferencia_Playwright':coverage}})
add(1,'Registro vacío: validación propia',register()+[cmd('click',SUBMIT)]+message(EMPTY)+path_is('/register'),
 'Comprobar campos obligatorios en registro','Campos obligatorios','Tres entradas vacías',EMPTY,
 'Playwright E2E-013 validó login vacío; esta prueba verifica el formulario de registro')
add(2,'Correo con formato incorrecto',register()+[cmd('type',EMAIL,'sin-arroba'),cmd('click',SUBMIT),cmd('executeScript','return document.querySelector("input[name=email]").validity.typeMismatch;','typeMismatch'),cmd('assert','typeMismatch','true'),cmd('executeScript','return document.querySelector("input[name=email]").validationMessage.length > 0;','nativeMessage'),cmd('assert','nativeMessage','true')]+path_is('/register'),
 'Comprobar validación HTML nativa del email','Partición inválida de formato','sin-arroba; contraseñas vacías','typeMismatch=true, mensaje nativo no vacío y permanencia en registro','Formato inválido de registro no cubierto por E2E anterior')
add(3,'Corrección del formato sin crear cuenta',register()+[cmd('type',EMAIL,'sin-arroba'),cmd('click',SUBMIT),cmd('type',EMAIL,DATA),cmd('executeScript','return document.querySelector("input[name=email]").validity.valid;','emailValid'),cmd('assert','emailValid','true'),cmd('click',SUBMIT)]+message(EMPTY)+[cmd('assertValue',EMAIL,DATA)],
 'Recuperar validez del correo manteniendo los otros campos vacíos','Transición de entrada inválida a válida',DATA+'; contraseñas vacías','Correo válido y validación de campos restantes; sin registro real','Recuperación de error de formato nueva frente a E2E')
add(4,'Valores conservados tras contraseñas distintas',register()+[cmd('type',EMAIL,DATA),cmd('type',PASS,'Negativa8A'),cmd('type',CONFIRM,'Negativa8B'),cmd('click',SUBMIT)]+message(MISMATCH)+[cmd('assertValue',EMAIL,DATA),cmd('assertValue',PASS,'Negativa8A'),cmd('assertValue',CONFIRM,'Negativa8B')],
 'Verificar rechazo por diferencia y conservación de valores','Relación entre campos y persistencia visual','Contraseñas ficticias distintas; nunca credenciales de una cuenta','Mensaje de diferencia; los tres valores se conservan','Conservación de valores después del error no cubierta por E2E')
about='xpath=//h1[contains(normalize-space(.),"Conoce")]'
contact='css=input[placeholder="Tu nombre"]'
add(5,'Historial Atrás y Adelante',[
 cmd('open','/about'),cmd('waitForElementVisible',about),cmd('open','/contact'),cmd('waitForElementVisible',contact),cmd('executeScript','history.back();') ,cmd('waitForElementVisible',about)]+path_is('/about')+[
 cmd('executeScript','history.forward();'),cmd('waitForElementVisible',contact)]+path_is('/contact'),
 'Recorrer entradas reales del historial Chromium integrado','Transición de navegación','Sin datos','Atrás vuelve a Acerca y Adelante restaura Contacto','E2E anterior navegó por enlaces; no comprobó Atrás/Adelante')
add(6,'Recarga de una ruta pública',[
 cmd('open','/about'),cmd('waitForElementVisible',about),cmd('executeScript','setTimeout(() => location.reload(), 0); return true;'),cmd('waitForElementVisible',about),cmd('executeScript','return performance.getEntriesByType("navigation")[0].type;','navigationType'),cmd('assert','navigationType','reload')]+path_is('/about'),
 'Comprobar recarga real de documento conservando la ruta','Persistencia de ruta y recuperación','Sin datos','Documento de navegación tipo reload, ruta Acerca y contenido disponible','Playwright no probó recargar la ruta pública')
add(7,'Registro reiniciado al regresar desde login',register()+[
 cmd('type',EMAIL,DATA),cmd('click','linkText=Inicia sesión'),cmd('waitForElementVisible','css=input[type="password"]'),cmd('type','css=input[type="password"]',''),cmd('type','css=input[type="email"]',''),cmd('click','linkText=Registrar nueva cuenta'),cmd('waitForElementVisible',CONFIRM),cmd('assertValue',EMAIL,''),cmd('assertValue',PASS,''),cmd('assertValue',CONFIRM,'')]+path_is('/register'),
 'Comprobar reinicio de estado local al desmontar y volver a registro','Transición entre pantallas',DATA+' solo en borrador; no se envía','Registro nuevo con valores vacíos tras recorrido por enlaces','Remontaje del formulario y limpieza visual no cubiertos por E2E')
add(8,'Recuperación desde NotFound por historial',[
 cmd('open','/contact'),cmd('waitForElementVisible',contact),cmd('open','/qa-side-ruta-inexistente'),cmd('waitForElementVisible','xpath=//h1[contains(.,"Esta ruleta")]'),cmd('executeScript','history.back();'),cmd('waitForElementVisible',contact),cmd('assertElementPresent',contact)]+path_is('/contact'),
 'Recuperar el recorrido previo desde una ruta inexistente','Recuperación de error mediante historial','Una ruta fija inexistente','Atrás restaura Contacto y su campo de nombre','E2E-004 volvió al inicio por el enlace; aquí se comprueba historial')
add(9,'Límite de siete caracteres y controles editables',register()+[
 cmd('type',EMAIL,DATA),cmd('type',PASS,'1234567'),cmd('type',CONFIRM,'1234567'),cmd('click',SUBMIT)]+message(SHORT)+[
 cmd('assertEditable',EMAIL),cmd('assertEditable',PASS),cmd('executeScript','return document.querySelector("form button").disabled;','submitDisabled'),cmd('assert','submitDisabled','false')],
 'Verificar límite inferior de longitud y recuperación de controles','Valor límite 8−1','Siete caracteres iguales en ambos campos; no se crea cuenta','Mensaje de longitud mínima; campos editables y botón habilitado','Valor límite de registro y disponibilidad de controles no cubiertos por E2E')
add(10,'Sustitución coherente de mensajes de validación',register()+[
 cmd('type',EMAIL,DATA),cmd('type',PASS,'1234567'),cmd('type',CONFIRM,'7654321'),cmd('click',SUBMIT)]+message(MISMATCH)+[
 cmd('type',CONFIRM,'1234567'),cmd('click',SUBMIT)]+message(SHORT)+[
 cmd('assertElementNotPresent',error(MISMATCH)),cmd('type',PASS,''),cmd('click',SUBMIT)]+message(EMPTY)+[cmd('assertElementNotPresent',error(SHORT))],
 'Comprobar que cada intento inválido sustituye el error anterior','Transiciones de estado de validación','Diferencia → longitud 7 → campo vacío','Tres mensajes correctos y eliminación del anterior; ningún estado válido se envía','Secuencia de recuperación de tres validaciones nueva frente a E2E')
add(11,'Menú adaptable abre, navega y se cierra',[
 cmd('open','/about'),cmd('waitForElementVisible',about),cmd('executeScript','return innerWidth < 1024;','compactViewport'),cmd('assert','compactViewport','true'),cmd('click','css=header nav button'),cmd('waitForElementVisible','css=header > div a[href="/contact"]'),cmd('assertElementPresent','css=header > div a[href="/contact"]'),cmd('click','css=header > div a[href="/contact"]'),cmd('waitForElementVisible',contact),cmd('assertElementNotPresent','css=header > div a[href="/contact"]')]+path_is('/contact'),
 'Comprobar el componente de menú en el viewport integrado real','Estados cerrado/abierto/cerrado','Viewport integrado de menos de 1024 px','Submenú visible, navegación a Contacto y cierre automático','Interacción adaptable no cubierta en el viewport Playwright de 1440 px')
add(12,'Recuperación de flujo OTP sin desafío',[
 cmd('open','/auth/otp'),cmd('waitForElementVisible','css=input[type="password"]'),cmd('type','css=input[type="password"]',''),cmd('type','css=input[type="email"]',''),cmd('executeScript','return sessionStorage.getItem("auth_challenge_token") === null;','missingChallenge'),cmd('assert','missingChallenge','true')]+path_is('/login')+[
 cmd('assertElementNotPresent','css=input[inputmode="numeric"]')],
 'Comprobar salida del flujo OTP cuando falta su precondición','Estado ausente y operación no permitida','Sin desafío ni sesión; no se fabrican tokens','Redirección a login, sin campo OTP ni autenticación','Sustituye sesión expirada por ausencia real de desafío; no repite login/OTP de E2E')
tests=[{k:v for k,v in c.items() if k!='_meta'} for c in cases]
base.update({'name':'RandomFates - SIDE Blackbox complementaria','url':'http://127.0.0.1:5173','urls':['http://127.0.0.1:5173'],'tests':tests,'timeout':10000,'delay':0,'suites':[{'id':str(uuid.uuid5(namespace,'suite')),'name':'SIDE - Consulta y validacion anonima','parallel':False,'persistSession':False,'timeout':180000,'tests':[t['id'] for t in tests]}]})
assert all(c['command'] not in ['pause','submit'] for t in tests for c in t['commands'])
(PRIVATE/'working-project.side').write_text(json.dumps(base,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
(PUBLIC/'case-design.json').write_text(json.dumps([c['_meta'] for c in cases],indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(json.dumps({'planned':len(tests),'version':base['version'],'commands':sum(len(t['commands']) for t in tests),'assertions_planned':sum(c['command'].startswith('assert') for t in tests for c in t['commands']),'business_writes':0,'side_file_private':True},ensure_ascii=True))

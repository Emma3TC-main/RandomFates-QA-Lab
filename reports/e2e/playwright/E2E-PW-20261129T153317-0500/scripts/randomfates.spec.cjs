const {test,expect,check,shot,response,gotoData,beginLogin,completeLogin,login,account,privateOtp,manifest,API}=require('./helpers.cjs');

test('E2E-001 | Inicio y conexión real a Blackbox',async({page,audit})=>{
 const health=response(page,'/health');const front=await page.goto('/');const r=await health;
 await check(audit,'Frontend 200, health Blackbox 200 y success verdadero',async()=>{expect(front.status()).toBe(200);expect(r.status()).toBe(200);const b=await r.json();expect(b.success).toBe(true);expect(b.data.status).toBe('ok');});
 await check(audit,'Renderizado del encabezado principal',async()=>expect(page.getByRole('heading',{name:'Sorteos digitales en tiempo real',exact:true})).toBeVisible());
 await shot(page,audit,'home','Inicio y health operativo','Inicio renderizado; health de Blackbox HTTP 200');
});
test('E2E-002 | Navegación pública Acerca y Contacto',async({page,audit})=>{
 await page.goto('/');await page.getByRole('link',{name:'Acerca',exact:true}).click();
 await check(audit,'Acerca navega a /about y muestra su contenido',async()=>{await expect(page).toHaveURL(/\/about$/);await expect(page.getByRole('heading',{name:'Conoce RandomFates',exact:true})).toBeVisible();});
 await page.getByRole('link',{name:'Contacto',exact:true}).click();
 await check(audit,'Contacto navega a /contact y muestra su formulario',async()=>{await expect(page).toHaveURL(/\/contact$/);await expect(page.getByPlaceholder('Tu nombre')).toBeVisible();});
 await shot(page,audit,'public-navigation','Navegación pública funcional','Acerca y Contacto accesibles');
});
test('E2E-003 | Control principal Empezar ahora',async({page,audit})=>{
 await page.goto('/');await page.getByRole('button',{name:'Empezar ahora',exact:true}).click();
 await check(audit,'El visitante llega a registro según useStartNow, sin crear cuenta',async()=>{await expect(page).toHaveURL(/\/register$/);await expect(page.locator('input[type="email"]')).toBeVisible();});
 await shot(page,audit,'register-form','Empezar conduce a registro según el contrato de navegación','Formulario de registro visible; no se envía');
});
test('E2E-004 | Ruta inexistente y retorno seguro',async({page,audit})=>{
 await page.goto('/qa-e2e-ruta-inexistente');
 await check(audit,'La ruta desconocida muestra NotFound',async()=>expect(page.getByRole('heading',{name:'Esta ruleta se quedó sin destino.',exact:true})).toBeVisible());
 await shot(page,audit,'not-found','Pantalla de ruta desconocida','NotFound renderizado');
 await page.getByRole('link',{name:'Reiniciar la suerte',exact:true}).click();
 await check(audit,'El enlace de recuperación vuelve al inicio',async()=>expect(page).toHaveURL('http://127.0.0.1:5173/'));
});
test('E2E-005 | Protección de dashboard sin sesión',async({page,audit})=>{
 await page.goto('/dashboard');
 await check(audit,'Visitante redirigido a login sin datos del dashboard',async()=>{await expect(page).toHaveURL(/\/login$/);await expect(page.getByRole('heading',{name:'Resumen General',exact:true})).toHaveCount(0);});
 await shot(page,audit,'anonymous-guard','No acceder al dashboard sin sesión','Redirección al login');
});
test('E2E-006 | Inicio de autenticación sin token final',async({page,audit})=>{
 try{await beginLogin(page,audit);await shot(page,audit,'otp-challenge','Login crea desafío, requiere OTP','Pantalla OTP sin access token final');}
 finally{privateOtp('clear');}
});
test('E2E-007 | Verificación OTP y sesión USER',async({page,audit})=>{
 await completeLogin(page,audit,await beginLogin(page,audit));
 await check(audit,'El USER llega a Resumen General tras OTP',async()=>expect(page.getByRole('heading',{name:'Resumen General',exact:true})).toBeVisible());
 await shot(page,audit,'otp-session','OTP válido permite sesión USER','Sesión USER y dashboard visibles');
});
test('E2E-008 | Dashboard autenticado con datos reales',async({page,audit})=>{
 await login(page,audit);const r=await gotoData(page,'/dashboard','/raffles?');
 await check(audit,'Dashboard obtiene sorteos reales HTTP 200',async()=>{expect(r.status()).toBe(200);expect(Array.isArray((await r.json()).data)).toBe(true);await expect(page.getByRole('heading',{name:'Resumen General',exact:true})).toBeVisible();});
 await shot(page,audit,'dashboard','Dashboard con datos de la API','Vista autenticada y lista API disponibles');
});
test('E2E-009 | Logout elimina sesión y protege rutas',async({page,audit})=>{
 await login(page,audit);const rp=response(page,'/auth/logout','POST');
 await page.getByRole('button',{name:'Salir',exact:true}).click();const r=await rp;
 await check(audit,'Logout HTTP 200 elimina tokens locales',async()=>{expect(r.status()).toBe(200);await expect(page).toHaveURL(/\/login$/);expect(await page.evaluate(()=>!!localStorage.getItem('rf_accessToken')||!!localStorage.getItem('rf_refreshToken'))).toBe(false);});
 await page.goto('/dashboard');await check(audit,'El dashboard vuelve a exigir login',async()=>expect(page).toHaveURL(/\/login$/));
 await shot(page,audit,'logout','Sesión cerrada; dashboard protegido','Tokens eliminados y login visible');
});
test('E2E-010 | Cuenta sintética consultada por la UI',async({page,audit})=>{
 await login(page,audit);const user=await account(page,audit);
 await check(audit,'Correo visible coincide con /auth/me y con USER A',async()=>{expect(user.id===manifest.accounts.userA.id).toBe(true);expect(await page.getByLabel('Correo',{exact:true}).inputValue()===user.email).toBe(true);});
 await shot(page,audit,'account','La cuenta muestra el usuario autenticado','Correspondencia UI y /auth/me verificada');
});
test('E2E-011 | Navegación USER por sorteos y catálogo de juegos',async({page,audit})=>{
 await login(page,audit);await page.getByRole('link',{name:'Sorteos',exact:true}).click();
 await check(audit,'Sorteos accesible para USER',async()=>expect(page.getByRole('heading',{name:'Sorteos',exact:true})).toBeVisible());
 await page.getByRole('link',{name:'Minijuegos',exact:true}).click();
 await check(audit,'Catálogo de juegos accesible sin jugar',async()=>{await expect(page).toHaveURL(/\/games$/);await expect(page.getByRole('heading',{name:'Salas de Juego',exact:true})).toBeVisible();});
 await shot(page,audit,'games-catalog','Navegación USER sin ejecutar juegos','Catálogo de salas visible');
});
test('E2E-012 | USER A no ve el sorteo privado de USER B',async({page,audit})=>{
 await login(page,audit);const r=await gotoData(page,'/raffles','/raffles?');
 await check(audit,'La lista propia incluye fixture A y excluye fixture B',async()=>{
   expect(r.status()).toBe(200);const rows=(await r.json()).data;expect(Array.isArray(rows)).toBe(true);
   expect(rows.some(x=>x.id===manifest.fixtures.ownRaffle.id)).toBe(true);
   expect(rows.some(x=>x.id===manifest.fixtures.foreignRaffle.id)).toBe(false);
   const own=rows.find(x=>x.id===manifest.fixtures.ownRaffle.id);await expect(page.getByRole('heading',{name:own.title,exact:true}).first()).toBeVisible();
 });
 await shot(page,audit,'own-raffles','Lista USER A sin recurso privado B','Lista API y representación de fixture propio comprobadas');
 const denied=await gotoData(page,'/raffles?raffleId='+manifest.fixtures.foreignRaffle.id,'/raffles/'+manifest.fixtures.foreignRaffle.id);
 await check(audit,'Acceso directo al recurso ajeno devuelve 403',async()=>{expect(denied.status()).toBe(403);await expect(page.getByRole('heading',{name:'Mis sorteos',exact:true})).toBeVisible();});
 await shot(page,audit,'foreign-denied','La UI no presenta el detalle ajeno','API deniega detalle privado con HTTP 403');
});
test('E2E-013 | Validación negativa de credenciales vacías',async({page,audit})=>{
 await page.goto('/login');await page.locator('input[type="email"]').fill('');await page.locator('input[type="password"]').fill('');
 await page.getByRole('button',{name:'Ingresar de forma segura',exact:true}).click();
 await check(audit,'El formulario informa campos obligatorios y no llama login',async()=>{await expect(page.getByText('Ingresa correo y contraseña.',{exact:true})).toBeVisible();expect(audit.network.some(r=>r.path==='/v1/auth/login')).toBe(false);await expect(page).toHaveURL(/\/login$/);});
 await shot(page,audit,'validation','Campos vacíos rechazados localmente','Mensaje de validación sin petición de login');
});
test('E2E-014 | USER no accede a consola administrativa',async({page,audit})=>{
 await login(page,audit);await page.goto('/ops-console/dashboard');
 await check(audit,'Guard administrativo redirige USER al acceso ADMIN',async()=>{await expect(page).toHaveURL(/\/ops-console\/login$/);await expect(page.getByRole('heading',{name:'Panel de Administración',exact:true})).toHaveCount(0);expect(audit.network.some(r=>r.path.startsWith('/v1/ops/'))).toBe(false);});
 await shot(page,audit,'user-admin-denied','Consola restringida a ADMIN con MFA','USER redirigido sin consultar datos administrativos');
});
test('E2E-015 | ADMIN con OTP accede a dashboard',async({page,audit})=>{
 await login(page,audit,'ADMIN');const r=await gotoData(page,'/ops-console/dashboard','/ops/kpis');
 await check(audit,'ADMIN obtiene KPI HTTP 200 y dashboard visible',async()=>{expect(r.status()).toBe(200);expect((await r.json()).success).toBe(true);await expect(page.getByRole('heading',{name:'Panel de Administración',exact:true})).toBeVisible();});
 await shot(page,audit,'admin-dashboard','ADMIN real con MFA reciente consulta dashboard','KPI reales y dashboard administrativo disponibles');
});
test('E2E-016 | Consulta administrativa de usuarios',async({page,audit})=>{
 await login(page,audit,'ADMIN');const r=await gotoData(page,'/ops-console/users','/users?');
 await check(audit,'Consulta ADMIN HTTP 200 con cuentas sintéticas existentes',async()=>{expect(r.status()).toBe(200);const rows=(await r.json()).data;expect(Array.isArray(rows)).toBe(true);expect(rows.some(u=>u.id===manifest.accounts.userA.id)).toBe(true);expect(rows.some(u=>u.id===manifest.accounts.userB.id)).toBe(true);await expect(page.getByRole('heading',{name:'Control de Usuarios',exact:true})).toBeVisible();});
 await shot(page,audit,'admin-users','ADMIN puede leer cuentas sin modificarlas','Listado HTTP 200 y pantalla de usuarios; datos enmascarados');
});
test('E2E-017 | KPI del dashboard representa respuesta API',async({page,audit})=>{
 await login(page,audit);const r=await gotoData(page,'/dashboard','/raffles?');const b=await r.json();
 await check(audit,'KPI Sorteos totales coincide con longitud de la respuesta real',async()=>{
   expect(r.status()).toBe(200);expect(Array.isArray(b.data)).toBe(true);
   const label=page.getByText('SORTEOS TOTALES',{exact:true});const card=label.locator('xpath=ancestor::div[h2][1]');
   await expect(card.getByRole('heading',{name:String(b.data.length),exact:true})).toBeVisible();
 });
 await shot(page,audit,'api-kpi','KPI coincide con el conjunto real de datos','Total de sorteos comparado con API Blackbox');
});
test('E2E-018 | Consola, red y recursos en flujo representativo',async({page,audit})=>{
 await login(page,audit);await account(page,audit);const r=await gotoData(page,'/raffles','/raffles?');expect(r.status()).toBe(200);
 await expect(page.getByRole('heading',{name:'Mis sorteos',exact:true})).toBeVisible();
 await check(audit,'Sin errores JS ni errores console ni HTTP inesperados en el flujo',async()=>{
   expect(audit.pageErrors).toEqual([]);expect(audit.console.filter(x=>x.type==='error')).toEqual([]);
   expect(audit.network.filter(x=>x.status>=400)).toEqual([]);expect(audit.failedResources.filter(x=>x.error!=='net::ERR_ABORTED')).toEqual([]);
   expect(audit.network.every(x=>x.origin===API)).toBe(true);
 });
 await shot(page,audit,'stable-flow','Flujo login, cuenta y sorteos sin errores relevantes','Se comprobaron consola y respuestas reales del navegador');
});

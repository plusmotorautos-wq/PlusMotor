import React,{useState,useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {simulatePurchase} from '../../src/domain/purchase-simulator.mjs';
import './style.css';
import Radar from './Radar';
import {mergeReport} from '../../src/domain/radar-intelligence.mjs';
import {configured,signIn,signOut,loadRows,appendRow,readRevision,type Session,type StoredRow,type Report} from './radar-store';

type View='Escritorio'|'Simulador'|'Radar'|'Inventario'|'Compras'|'Ventas'|'Preparación'|'Finanzas'|'Configuración';
const nav:{name:View;icon:string;group:string}[]=[
{name:'Escritorio',icon:'▦',group:'GENERAL'},{name:'Radar',icon:'◎',group:'INTELIGENCIA'},{name:'Simulador',icon:'▤',group:'INTELIGENCIA'},{name:'Inventario',icon:'▱',group:'OPERACIONES'},{name:'Compras',icon:'↙',group:'OPERACIONES'},{name:'Preparación',icon:'◇',group:'OPERACIONES'},{name:'Ventas',icon:'↗',group:'OPERACIONES'},{name:'Finanzas',icon:'＄',group:'GESTIÓN'},{name:'Configuración',icon:'⚙',group:'GESTIÓN'}];
const clp=(v:number)=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(v);
const fields=[['purchasePrice','Precio de adquisición'],['expectedSalePrice','Precio esperado de venta'],['preparationCost','Preparación y detailing'],['transferCost','Transferencia y documentos'],['logisticsCost','Traslado y logística'],['sellingCost','Gastos de venta'],['taxCost','Impuestos estimados (manual)'],['contingency','Contingencia']] as const;
type Input=Record<typeof fields[number][0],string>;
const initial:Input={purchasePrice:'',expectedSalePrice:'',preparationCost:'0',transferCost:'0',logisticsCost:'0',sellingCost:'0',taxCost:'0',contingency:'0'};
type Draft={name:string;purchase:number;sale:number;profit:number;limit:number;date:string};
type InstallEvent=Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
function App({session,initialRows,onExit}:{session:Session;initialRows:StoredRow[];onExit:()=>void}){
 const [installEvent,setInstallEvent]=useState<InstallEvent|null>(null);
 const [installed,setInstalled]=useState(()=>window.matchMedia('(display-mode: standalone)').matches);
 const [installHelp,setInstallHelp]=useState(false);
 useEffect(()=>{
   const capture=(e:Event)=>{e.preventDefault();setInstallEvent(e as InstallEvent);};
   const done=()=>{setInstalled(true);setInstallEvent(null);setInstallHelp(false);};
   window.addEventListener('beforeinstallprompt',capture);window.addEventListener('appinstalled',done);
   return()=>{window.removeEventListener('beforeinstallprompt',capture);window.removeEventListener('appinstalled',done);};
 },[]);
 async function installApp(){if(!installEvent){setInstallHelp(v=>!v);return;}try{await installEvent.prompt();const choice=await installEvent.userChoice;if(choice.outcome==='accepted')setInstalled(true);}catch{setInstallHelp(true);}finally{setInstallEvent(null);}}

 const [view,setView]=useState<View>('Escritorio');
 const [open,setOpen]=useState(false);
 const [input,setInput]=useState<Input>(initial);
 const [margin,setMargin]=useState('15');
 const [basis,setBasis]=useState('return_on_cost');
 const [confirmed,setConfirmed]=useState(false);
 const [vehicle,setVehicle]=useState('');
 const [drafts,setDrafts]=useState<Draft[]>([]);
 const [rows,setRows]=useState(initialRows);
 const reports=rows.map(r=>r.report);
 const pending=useRef<{key:string;row:StoredRow}|null>(null);
 const saving=useRef(false);
 async function saveReport(idx:number,report:Report){
  if(saving.current)throw Error('Guardado en curso');
  saving.current=true;
  try{
   const prev=idx<0?null:rows[idx];
   if(idx>=0&&!prev)throw Error('Ficha inexistente');
   const requestKey=JSON.stringify([prev?.vehicle_id??'new',report]);
   if(pending.current&&pending.current.key!==requestKey)throw Error('Hay un guardado sin confirmar. Reintenta el mismo contenido o vuelve a iniciar sesión para recuperar el estado del servidor.');
   const row=pending.current?.row??{vehicle_id:prev?.vehicle_id??crypto.randomUUID(),revision:(prev?.revision??0)+1,report:prev?mergeReport(prev.report,report):report};
   pending.current={key:requestKey,row};
   let saved:StoredRow;
   try{saved=await appendRow(session,row);}catch(e){
    const existing=await readRevision(session,row);
    if(!existing||JSON.stringify(existing.report)!==JSON.stringify(row.report))throw e;
    saved=existing;
   }
   setRows(old=>idx<0?[...old,saved]:old.map((v,i)=>i===idx?saved:v));
   pending.current=null;
  }finally{saving.current=false;}
 }
 const [message,setMessage]=useState('');
 const change=(v:View)=>{setView(v);setOpen(false);setMessage('');};
 let result:ReturnType<typeof simulatePurchase>|null=null, error='';
 try{if(input.purchasePrice!==''&&input.expectedSalePrice!==''&&margin!==''&&Object.values(input).every(v=>v!=='')){
 result=simulatePurchase({...Object.fromEntries(Object.entries(input).map(([k,v])=>[k,Number(v)])),targetMarginBps:Math.round(Number(margin)*100),targetBasis:basis});
 }}catch(e){error=e instanceof Error?e.message:'Datos inválidos';}
 function saveDraft(){if(!result||!confirmed||!vehicle.trim())return;setDrafts(d=>[...d,{name:vehicle.trim(),purchase:Number(input.purchasePrice),sale:Number(input.expectedSalePrice),profit:result!.profit,limit:result!.maximumPurchasePrice,date:new Date().toLocaleDateString('es-CL')}]);setMessage('Borrador agregado a esta sesión. No se guardó en la base de datos.');}
 const subtitle:Record<View,string>={'Escritorio':'Visión operativa del negocio','Simulador':'Evalúa el costo total antes de negociar','Radar':'Observaciones de mercado con procedencia','Inventario':'Vehículos propios y consignados','Compras':'Control de adquisiciones','Ventas':'Seguimiento comercial','Preparación':'Inspecciones y costos de puesta a punto','Finanzas':'Caja y capital invertido','Configuración':'Estado de las conexiones y seguridad'};
 return <div className="layout"><aside className={open?'sidebar open':'sidebar'}><div className="brand"><img src="/icons/wordmark.svg" alt="PlusMotor"/><small>CONTROL</small></div><div className="workspace"><span className="dot"/> PlusMotor · Temuco</div><nav aria-label="Módulos">{['GENERAL','INTELIGENCIA','OPERACIONES','GESTIÓN'].map(g=><div key={g} className="navgroup"><div className="navlabel">{g}</div>{nav.filter(n=>n.group===g).map(n=><button key={n.name} className={view===n.name?'selected':''} aria-current={view===n.name?'page':undefined} onClick={()=>change(n.name)}><span aria-hidden="true">{n.icon}</span>{n.name}</button>)}</div>)}</nav><div className="sidefoot">v0.3 · Vista preliminar</div></aside>
 <main><header><button className="mobile" aria-label="Abrir menú" aria-expanded={open} onClick={()=>setOpen(!open)}>☰</button><span className="crumb">PlusMotor / {view}</span>{!installed&&<button className="install" onClick={installApp}>Instalar app</button>}<button className="secondary" onClick={onExit}>Cerrar sesión</button><span className="preview">VISTA PRELIMINAR</span></header>{installHelp&&<div className="install-help" role="status">En Chrome, abre ⋮ y selecciona Instalar aplicación o Añadir a pantalla de inicio. En Safari, abre Compartir y selecciona Añadir a pantalla de inicio. Si no aparece, inicia sesión en Vercel primero.</div>}
 <div className="content"><div className="heading"><div><p className="overline">GESTIÓN AUTOMOTRIZ</p><h1>{view}</h1><p>{subtitle[view]}</p></div>{view==='Escritorio'&&<button className="primary" onClick={()=>change('Simulador')}>+ Nueva simulación</button>}</div>
 <div className="notice" role="status"><strong>Radar conectado.</strong> Las fichas confirmadas se guardan en Supabase. Las simulaciones siguen siendo borradores temporales; no introduzcas información personal de terceros.</div>
 {view==='Escritorio'&&<><div className="metrics">{[['Capital invertido','—','Sin datos conectados'],['Vehículos en inventario','—','Sin datos conectados'],['Fichas guardadas',String(reports.length),'Datos con evidencia'],['Simulaciones de esta sesión',String(drafts.length),'Borradores temporales']].map(([a,b,c])=><article className="metric" key={a}><p>{a}</p><strong>{b}</strong><small>{c}</small></article>)}</div><div className="panels"><section className="panel"><div className="section-head"><h2>Inteligencia de compra</h2><span className="tag">PRIORIDAD 01</span></div><p>Calcula el precio máximo de adquisición con todos los gastos estimados.</p><button className="primary" onClick={()=>change('Simulador')}>Abrir simulador →</button></section><section className="panel"><h2>Radar de mercado</h2><p>Registra precios publicados con su enlace de origen. No equivalen a precios de cierre.</p><button className="secondary" onClick={()=>change('Radar')}>Registrar observación →</button></section></div><section className="panel"><h2>Actividad operativa</h2>{drafts.length+reports.length===0?<div className="empty">Todavía no hay actividad registrada.</div>:<p>{drafts.length} simulaciones · {reports.length} fichas recuperadas de Supabase.</p>}</section></>}
 {view==='Simulador'&&<><div className="simgrid"><section className="panel"><h2>Evaluar vehículo</h2><label>Vehículo de referencia<input value={vehicle} onChange={e=>{setVehicle(e.target.value);setMessage('')}} placeholder="Ej. Swift 2015 (solo ejemplo)"/></label><div className="formgrid">{fields.map(([k,title])=><label key={k}>{title} (CLP)<input type="number" min="0" step="1" value={input[k]} onChange={e=>{setInput({...input,[k]:e.target.value});setConfirmed(false);setMessage('')}} placeholder="0"/></label>)}</div><label>Base del objetivo<select value={basis} onChange={e=>{setBasis(e.target.value);setConfirmed(false);setMessage('')}}><option value="return_on_cost">Retorno sobre costo</option><option value="sale_margin">Margen sobre venta</option></select></label><label>Objetivo (%)<input type="number" min="0" max="100" step=".01" value={margin} onChange={e=>{setMargin(e.target.value);setConfirmed(false);setMessage('')}}/></label><label className="check"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> He considerado todos los gastos conocidos.</label><button className="primary" disabled={!result||!confirmed||!vehicle.trim()} onClick={saveDraft}>Guardar borrador de sesión</button><p className="fine">El 15% es una referencia editable, no una política aprobada.</p></section><section className="panel results"><h2>Resultado estimado</h2>{error&&<p role="alert">{error}</p>}{result?<><div className="bigresult"><small>Precio máximo de adquisición</small><strong>{clp(result.maximumPurchasePrice)}</strong><p>{!result.targetFeasibleAtZeroPurchase?'Escenario inviable incluso sin costo de compra':result.meetsTarget?'Alcanza el objetivo':'No alcanza el objetivo'}</p></div>{[['Costo total',clp(result.totalCost)],['Gastos adicionales',clp(result.extraCosts)],['Utilidad estimada',clp(result.profit)],['Margen sobre venta',result.marginPercent.toFixed(1)+'%'],['Retorno sobre costo',result.returnOnCostPercent===null?'—':result.returnOnCostPercent.toFixed(1)+'%'],['Holgura de negociación',clp(result.purchasePriceHeadroom)]].map(([a,b])=><div className="resultrow" key={a}><span>{a}</span><strong>{b}</strong></div>)}</>:<div className="empty">Ingresa los precios y costos para calcular.</div>}<p className="fine">Sin tasación automática, financiación ni tratamiento tributario automático. La decisión de compra sigue siendo humana.</p></section></div>{message&&<p className="status" role="status">{message}</p>}<section className="panel"><h2>Borradores de esta sesión</h2>{drafts.length===0?<div className="empty">No hay simulaciones guardadas.</div>:<div className="tablewrap"><table><thead><tr><th>Vehículo</th><th>Compra</th><th>Venta</th><th>Utilidad</th><th>Compra máxima</th></tr></thead><tbody>{drafts.map((d,i)=><tr key={i}><td>{d.name}</td><td>{clp(d.purchase)}</td><td>{clp(d.sale)}</td><td>{clp(d.profit)}</td><td>{clp(d.limit)}</td></tr>)}</tbody></table></div>}</section></>}
 {view==='Radar'&&<Radar reports={reports} saveReport={saveReport}/>}
 {view==='Configuración'&&<section className="panel"><h2>Infraestructura</h2><div className="resultrow"><span>Repositorio GitHub</span><strong>Conectado</strong></div><div className="resultrow"><span>Supabase</span><strong>Conexión autorizada</strong></div><div className="resultrow"><span>Autenticación de la app / RLS</span><strong>Sesión autorizada</strong></div><div className="resultrow"><span>Kaizen Autos</span><strong>Revisión pendiente</strong></div><div className="resultrow"><span>Web comercial</span><a href="https://plusmotor-web.vercel.app" target="_blank" rel="noreferrer noopener">Abrir ↗</a></div></section>}
 {!['Escritorio','Simulador','Radar','Configuración'].includes(view)&&<section className="panel"><h2>{view}</h2><div className="empty"><strong>Módulo planificado</strong><p>Disponible en una etapa posterior, con persistencia segura y datos reales. No hay operaciones simuladas ni registros comerciales precargados.</p></div></section>}
 </div></main></div>;
}
function AuthGate(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[active,setActive]=useState<{session:Session;rows:StoredRow[]}|null>(null);
 async function login(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);setError('');try{const session=await signIn(email.trim(),password);const rows=await loadRows(session);setActive({session,rows});}catch(e){setError(e instanceof Error?e.message:'No fue posible iniciar sesión');}finally{setPassword('');setBusy(false);}}
 async function logout(){const current=active;setActive(null);setPassword('');setError('');if(current)try{await signOut(current.session);}catch{setError('Sesión local cerrada. No fue posible confirmar revocación remota.');}}
 if(active)return <App session={active.session} initialRows={active.rows} onExit={logout}/>;
 return <main className="content" style={{maxWidth:480,margin:'8vh auto'}}><section className="panel"><h1>PlusMotor Control</h1><p>Acceso interno autorizado. La sesión se conserva solo en memoria; al recargar, inicia sesión para recuperar tus fichas.</p>{!configured?<p role="alert">Configuración de Supabase pendiente. El Radar permanece bloqueado para evitar guardados ficticios.</p>:<form onSubmit={login}><label>Correo<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Contraseña<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary" disabled={busy}>{busy?'Conectando…':'Iniciar sesión'}</button></form>}{error&&<p role="alert">{error}</p>}<p className="fine">Sin registro público. Solo cuentas habilitadas por administración.</p></section></main>;
}
createRoot(document.getElementById('root')!).render(<AuthGate/>);

// Network-only worker: no caching of protected HTML, API responses, tokens or business data.
if(import.meta.env.PROD && 'serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{}));}

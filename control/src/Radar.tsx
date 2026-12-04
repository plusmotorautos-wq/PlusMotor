import React,{useState,useRef} from 'react';
import {PROMPT_VERSION,prompts,buildPrompt,validateReport,currentListings,reportQuality,platformFor,listingKey} from '../../src/domain/radar-intelligence.mjs';
type Report=ReturnType<typeof validateReport>;
const clp=(v:number)=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(v);
const labels:Record<string,string>={marca:'Marca',modelo:'Modelo',generacion:'Generación',anio:'Año',version:'Versión',motor:'Motor',combustible:'Combustible',transmision:'Transmisión',traccion:'Tracción',carroceria:'Carrocería',color:'Color',kilometraje:'Kilometraje',consumo:'Consumo',equipamiento:'Equipamiento',ubicacion:'Ubicación',mantenciones:'Mantenciones',estado_mecanico:'Estado mecánico',estado_estetico:'Estado estético',documentacion:'Documentación',limitaciones:'Limitaciones',multas:'Multas',precio_negociado:'Precio negociado',precio_cierre:'Precio de cierre',tasacion_fiscal:'Tasación fiscal',reventa_estimada:'Reventa estimada',rotacion_estimada:'Rotación estimada',motivo_descarte:'Motivo de descarte'};
const empty={titulo:'',url:'',marca:'',modelo:'',anio:'',kilometraje:'',precio:'',ubicacion:''};
export default function Radar({reports,saveReport}:{reports:Report[],saveReport:(idx:number,report:Report)=>Promise<void>}){
 const [task,setTask]=useState('PM-001'),[query,setQuery]=useState(''),[prompt,setPrompt]=useState(''),[raw,setRaw]=useState(''),[target,setTarget]=useState('new'),[accept,setAccept]=useState(false),[status,setStatus]=useState(''),[manual,setManual]=useState(empty);
 const manualAttempt=useRef<{key:string;fecha:string}|null>(null);
 function generate(){try{setPrompt(buildPrompt(task,query));setStatus('Prompt generado. La búsqueda se ejecuta externamente; aquí no hay conexión de IA.');}catch(e){setStatus(String(e));}}
 async function copy(){try{await navigator.clipboard.writeText(prompt);setStatus('Prompt copiado.');}catch{setStatus('Selecciona y copia el texto manualmente.');}}
 async function add(report:Report){
  const idx=target==='new'?-1:Number(target);
  if(idx>=reports.length||idx< -1||!Number.isInteger(idx))throw Error('Ficha inválida');
  if(idx>=0&&!accept)throw Error('Confirma que corresponde al mismo vehículo');
  const incoming=new Set(report.publicaciones.map(p=>listingKey(p.url)));
  if(reports.some((r,i)=>i!==idx&&r.publicaciones.some(p=>incoming.has(listingKey(p.url)))))throw Error('Anuncio ya registrado en otra ficha. Revisa la asociación.');
  await saveReport(idx,report);
  setRaw('');setManual(empty);setAccept(false);setStatus('Guardado confirmado en Supabase. Evidencia propuesta, no verificada automáticamente.');
 }
 const [busy,setBusy]=useState(false);
 async function importReport(){if(busy)return;setBusy(true);try{if(!accept)throw Error('Revisa la identidad y la procedencia antes de importar');if(raw.length>150000)throw Error('Informe demasiado grande');await add(validateReport(JSON.parse(raw)));}catch(e){setStatus(String(e));}finally{setBusy(false);}}
 async function saveManual(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);try{
  const key=JSON.stringify([target,manual]);
  if(manualAttempt.current?.key!==key)manualAttempt.current={key,fecha:new Date().toISOString()};
  const fecha=manualAttempt.current.fecha,canal=platformFor(manual.url);
  const campos=['marca','modelo','anio','kilometraje','ubicacion'].filter(k=>manual[k as keyof typeof manual].trim()).map(k=>({campo:k,valor:['anio','kilometraje'].includes(k)?Number(manual[k as keyof typeof manual]):manual[k as keyof typeof manual],fuente:manual.url,fecha,evidencia:'declarado'}));
  await add(validateReport({version:PROMPT_VERSION,titulo:manual.titulo,campos,publicaciones:[{url:manual.url,canal,precio:manual.precio.trim()?Number(manual.precio):null,estado:'desconocido',fecha,condiciones:'desconocidas'}],cobertura:[]}));
  manualAttempt.current=null;
 }catch(e){setStatus(String(e));}finally{setBusy(false);}}
 return <>
 <section className="panel"><h2>Investigación asistida · v{PROMPT_VERSION}</h2><p>Genera instrucciones para investigar una referencia en una IA externa. Usa solo una referencia autorizada; no introduzcas documentos privados ni datos de propietarios. No hay conexión automática.</p>
 <label>Tarea<select value={task} onChange={e=>{setTask(e.target.value);setPrompt('')}}>{prompts.map(p=><option key={p.id} value={p.id}>{p.id} · {p.title}</option>)}</select></label>
 <label>Referencia (patente, URL o modelo)<input value={query} maxLength={300} onChange={e=>{setQuery(e.target.value);setPrompt('')}}/></label>
 <button className="primary" disabled={!query.trim()} onClick={generate}>Generar prompt</button>
 {prompt&&<><label>Prompt generado<textarea readOnly rows={8} value={prompt}/></label><button className="secondary" onClick={copy}>Copiar prompt</button></>}
 </section>
 <section className="panel" aria-busy={busy}><h2>Registrar evidencia</h2><p>Importa un informe JSON revisado o captura un aviso manualmente. Elige una ficha existente solo si confirmas que es el mismo vehículo.</p>
 <fieldset disabled={busy}><label>Destino<select value={target} onChange={e=>{setTarget(e.target.value);setAccept(false)}}><option value="new">Nueva ficha de mercado</option>{reports.map((r,i)=><option value={i} key={i}>{r.titulo}</option>)}</select></label>
 <label className="check"><input type="checkbox" checked={accept} onChange={e=>setAccept(e.target.checked)}/> Revisé identidad y fuentes; confirmo la asociación si corresponde.</label>
 <label>Informe JSON<textarea rows={6} value={raw} onChange={e=>{setRaw(e.target.value);setAccept(false)}} placeholder="Pega aquí la respuesta estructurada de la investigación"/></label>
 <button className="primary" disabled={busy||!raw.trim()||!accept} onClick={importReport}>Validar e importar</button>
 <details><summary>Captura manual de aviso</summary><form onSubmit={saveManual}><div className="formgrid">{([['titulo','Identificación de referencia','text'],['url','Enlace del aviso','url'],['marca','Marca','text'],['modelo','Modelo / versión declarada','text'],['anio','Año','number'],['kilometraje','Kilometraje','number'],['precio','Precio publicado CLP','number'],['ubicacion','Ubicación','text']] as const).map(([key,label,type])=><label key={key}>{label}<input required={key==='titulo'||key==='url'} type={type} min={type==='number'?0:undefined} value={manual[key]} onChange={e=>{setManual({...manual,[key]:e.target.value});setAccept(false)}}/></label>)}</div><button className="secondary" disabled={busy||(target!=='new'&&!accept)}>Agregar aviso</button></form></details></fieldset>
 {status&&<p className="status" role="status">{status}</p>}
 </section>
 <section className="panel"><h2>Fichas de mercado · {reports.length}</h2><p>Registros recuperados de Supabase. Solo se confirma una ficha después de guardarla. Los canales y estados son observaciones, no ventas confirmadas.</p>
 {reports.length===0&&<div className="empty">Sin fichas registradas.</div>}
 <div className="radar-cards">{reports.map((r,i)=>{const current=currentListings(r),q=reportQuality(r);const source=[...r.publicaciones].sort((a,b)=>Date.parse(a.fecha)-Date.parse(b.fecha))[0];return <article className="radar-card" key={i}>
 <h3>{r.titulo}</h3><p>Fuente inicial registrada: {source?.canal??'Sin publicación'}</p><p>{q.known}/{q.total} campos con información · {q.conflicts.length} discrepancias</p>
 <p>{q.criticalMissing.length} campos críticos sin evidencia documental declarada. Revisión humana obligatoria.</p>
 <div className="channel-row">{[...new Set(current.map(p=>p.canal))].map(c=><span className="tag" key={c}>{c}</span>)}</div>
 <details><summary>Publicaciones y precios por canal ({current.length})</summary>{current.map(p=><div className="radar-entry" key={listingKey(p.url)}><a href={p.url} target="_blank" rel="noopener noreferrer">{p.canal} · Ver anuncio</a><strong>{p.precio===null?'Precio desconocido':clp(p.precio)}</strong><p>{p.estado} · {p.condiciones} · {p.fecha}</p></div>)}</details>
 <details><summary>Campos, evidencia y discrepancias</summary>{Object.entries(labels).map(([k,l])=><div className="radar-entry" key={k}><strong>{l}{q.conflicts.includes(k)?' · Revisar discrepancia':''}</strong>{r.campos.filter(c=>c.campo===k).length===0?<p>Desconocido</p>:r.campos.filter(c=>c.campo===k).map((c,j)=><p key={j}>{String(c.valor)} · {c.evidencia} (propuesta) · <a href={c.fuente} target="_blank" rel="noopener noreferrer">Fuente</a> · {c.fecha}</p>)}</div>)}</details>
 <details><summary>Historial de observaciones ({r.publicaciones.length})</summary>{[...r.publicaciones].sort((a,b)=>Date.parse(b.fecha)-Date.parse(a.fecha)).map((p,j)=><p key={j}>{p.fecha} · {p.canal} · {p.precio===null?'Sin precio':clp(p.precio)} · {p.estado} · <a href={p.url} target="_blank" rel="noopener noreferrer">Fuente</a></p>)}</details>
 <details><summary>Cobertura de investigación</summary>{r.cobertura.length===0?<p>Sin registro de consultas.</p>:r.cobertura.map((c,j)=><p key={j}>{c.fuente}: {c.estado} · {c.fecha} · {c.detalle}</p>)}</details>
 </article>})}</div></section></>;
}

import {validateReport} from '../../src/domain/radar-intelligence.mjs';
export type Report=ReturnType<typeof validateReport>;
export type Session={access_token:string;user:{id:string}};
export type StoredRow={vehicle_id:string;revision:number;report:Report};
const url=String(import.meta.env.VITE_SUPABASE_URL??'').replace(/\/$/,'');
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY??'');
export const configured=url==='https://pbpozfrigvwqfbusngfs.supabase.co'&&key.startsWith('sb_publishable_');
async function request(path:string, token?:string, body?:unknown, prefer?:string){
 if(!configured)throw Error('Conexión Supabase no configurada.');
 const response=await fetch(url+path,{method:body===undefined?'GET':'POST',headers:{apikey:key,...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{}),...(prefer?{Prefer:prefer}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{}),cache:'no-store',credentials:'omit'});
 if(!response.ok)throw Error(response.status===401?'Sesión inválida o vencida. Inicia sesión nuevamente.':response.status===409?'Conflicto de revisión. No se sobrescribió el historial.':response.status===403?'Acceso no autorizado.':'No se pudo confirmar la operación ('+response.status+').');
 if(response.status===204)return null;
 return response.json();
}
export async function signIn(email:string,password:string):Promise<Session>{
 const s=await request('/auth/v1/token?grant_type=password',undefined,{email,password});
 if(typeof s?.access_token!=='string'||typeof s?.user?.id!=='string')throw Error('Respuesta de sesión inválida.');
 const members=await request('/rest/v1/radar_members?select=user_id&limit=1',s.access_token);
 if(!Array.isArray(members)||!members.some(m=>m.user_id===s.user.id))throw Error('Cuenta sin autorización de PlusMotor.');
 return {access_token:s.access_token,user:{id:s.user.id}};
}
export async function signOut(s:Session){await request('/auth/v1/logout',s.access_token,{});}
export async function loadRows(s:Session):Promise<StoredRow[]>{
 const map=new Map<string,StoredRow>();let offset=0;
 while(true){
  const rows=await request('/rest/v1/radar_report_revisions?select=vehicle_id,revision,report&order=vehicle_id.asc,revision.desc&limit=500&offset='+offset,s.access_token);
  if(!Array.isArray(rows))throw Error('Respuesta de base de datos inválida.');
  for(const r of rows){if(!map.has(r.vehicle_id))map.set(r.vehicle_id,{vehicle_id:r.vehicle_id,revision:r.revision,report:validateReport(r.report)});}
  if(rows.length<500)break;offset+=rows.length;
 }
 return [...map.values()];
}
export async function appendRow(s:Session,row:StoredRow):Promise<StoredRow>{
 const result=await request('/rest/v1/radar_report_revisions?select=vehicle_id,revision,report',s.access_token,{vehicle_id:row.vehicle_id,revision:row.revision,report:validateReport(row.report)},'return=representation');
 if(!Array.isArray(result)||result.length!==1||result[0].vehicle_id!==row.vehicle_id||result[0].revision!==row.revision)throw Error('No se confirmó el guardado.');
 return {vehicle_id:row.vehicle_id,revision:row.revision,report:validateReport(result[0].report)};
}
export async function readRevision(s:Session,row:StoredRow):Promise<StoredRow|null>{
 const rows=await request('/rest/v1/radar_report_revisions?select=vehicle_id,revision,report&vehicle_id=eq.'+encodeURIComponent(row.vehicle_id)+'&revision=eq.'+row.revision,s.access_token);
 if(!Array.isArray(rows)||rows.length>1)throw Error('Respuesta inválida.');
 if(!rows.length)return null;
 return {vehicle_id:rows[0].vehicle_id,revision:rows[0].revision,report:validateReport(rows[0].report)};
}

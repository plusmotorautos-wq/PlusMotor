// Public catalog: explicitly allowlisted fields, no private business data.
export function filterVehicles(vehicles, filters={}) {
 const norm=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const terms=norm(filters.q).split(/\s+/).filter(Boolean);
 const lower=(value,bound)=>bound==null||bound===""||value>=Number(bound);
 const upper=(value,bound)=>bound==null||bound===""||value<=Number(bound);
 const same=(value,filter)=>!filter||norm(value)===norm(filter);
 const out=vehicles.filter(v=>v.published===true&&v.status==="available"&&terms.every(t=>norm([v.brand,v.model,v.version,v.type].join(" ")).includes(t))&&same(v.brand,filters.brand)&&same(v.model,filters.model)&&same(v.type,filters.type)&&lower(v.price,filters.priceFrom)&&upper(v.price,filters.budget)&&lower(v.year,filters.year)&&upper(v.year,filters.yearTo)&&lower(v.km,filters.kmFrom)&&upper(v.km,filters.km)&&same(v.transmission,filters.transmission)&&same(v.fuel,filters.fuel)&&same(v.drive,filters.drive));
 const sorts={"price-asc":(a,b)=>a.price-b.price,"price-desc":(a,b)=>b.price-a.price,km:(a,b)=>a.km-b.km,recent:(a,b)=>String(b.publishedAt??"").localeCompare(String(a.publishedAt??""))};
 return out.sort(sorts[filters.sort]||sorts.recent);
}
export function normalizeVehicle(v){
 if(!v||v.published!==true||v.status!=="available"||typeof v.id!=="string"||!v.id.match(/^[a-zA-Z0-9_-]{1,80}$/)||typeof v.brand!=="string"||!v.brand.trim()||typeof v.model!=="string"||!v.model.trim()||!Number.isSafeInteger(v.price)||v.price<=0||!Number.isSafeInteger(v.year)||v.year<1950||v.year>2100||!Number.isSafeInteger(v.km)||v.km<0)return null;
 const clean=(x)=>typeof x==="string"?x.slice(0,1500):"";
 const photos=Array.isArray(v.photos)?v.photos.filter(x=>typeof x==="string"&&(/^\/(?!\/)[a-zA-Z0-9_./%-]+$/.test(x)||/^https:\/\/[^\s]+$/.test(x))).slice(0,20):[];
 return {id:v.id,published:true,status:"available",brand:clean(v.brand),model:clean(v.model),version:clean(v.version),type:clean(v.type),transmission:clean(v.transmission),fuel:clean(v.fuel),drive:clean(v.drive),description:clean(v.description),location:clean(v.location),publishedAt:clean(v.publishedAt),price:v.price,year:v.year,km:v.km,photos};
}
export function makeMailto(intent,values){
 const allowed=["Busco un auto","Compra directa","Consignación","Otra consulta","Consulta por vehículo"];
 const subject="PlusMotor | "+(allowed.includes(intent)?intent:"Otra consulta");
 const body=["Hola PlusMotor,","", "Motivo: "+(allowed.includes(intent)?intent:"Otra consulta"),...Object.entries(values).filter(([,v])=>String(v??"").trim()).map(([k,v])=>k+": "+String(v).trim().slice(0,600)),"","Gracias."].join("\n");
 return "mailto:plusmotorautos@gmail.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
}

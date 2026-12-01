// Adapted from Kaizen Autos 20f8f94985cf97d567b7e3ea8df5e3813ac7eb35; manual evaluation, no personal data.
export const factorDefs=[{id:'profit',label:'Rentabilidad potencial',weight:30},{id:'speed',label:'Velocidad de reventa',weight:25},{id:'mechanics',label:'Estado mecánico',weight:20},{id:'docs',label:'Historial y documentación',weight:15},{id:'running',label:'Consumo y repuestos',weight:10}]
export function scoreOpportunity(values, critical=false) {
 if (!Array.isArray(values)||values.length!==5) throw new RangeError('Se requieren cinco factores');
 const valid=values.map(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=100?v:null);
 const coverage=valid.filter(v=>v!==null).length;
 const score=coverage===5?Math.round(valid.reduce((s,v,i)=>s+v*factorDefs[i].weight/100,0)):null;
 return {score,coverage,grade:score===null?'NE':score>=90?'A+':score>=80?'A':score>=65?'B':score>=50?'C':'D',blocked:!!critical};
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {filterVehicles,normalizeVehicle} from './catalog.mjs';
const sample={id:'test-1',brand:'Suzuki',model:'Swift',price:4500000,year:2015,km:120000,published:true,status:'available',type:'Hatchback',transmission:'Manual',fuel:'Gasolina',drive:'4x2',photos:[]};
const truck={...sample,id:'test-2',brand:'Mitsubishi',model:'L200',price:5900000,year:2014,km:170000,type:'Camioneta',fuel:'Diésel',drive:'4x4'};
test('filtra marca, modelo, precio, año, km y combustible conjuntamente',()=>{
 assert.deepEqual(filterVehicles([sample,truck],{brand:'Suzuki',model:'Swift',priceFrom:'4000000',budget:'5000000',year:'2013',yearTo:'2016',kmFrom:'100000',km:'150000',fuel:'Gasolina'}).map(v=>v.id),['test-1']);
});
test('filtra tracción y conserva búsqueda por texto',()=>{
 assert.deepEqual(filterVehicles([sample,truck],{drive:'4x4',fuel:'diesel',q:'l200'}).map(v=>v.id),['test-2']);
});
test('respeta los límites cero y rangos invertidos',()=>{
 assert.equal(filterVehicles([sample],{km:'0'}).length,0);
 assert.equal(filterVehicles([sample],{year:'2020',yearTo:'2010'}).length,0);
});
test('no admite candidatos privados o vendidos ni expone campos internos',()=>{
 assert.equal(normalizeVehicle({...sample,published:false}),null);
 assert.equal(normalizeVehicle({...sample,status:'sold'}),null);
 assert.equal(filterVehicles([{...sample,published:false},{...truck,status:'sold'}]).length,0);
 const normalized=normalizeVehicle({...sample,cost:3000000,plate:'TEST00',sellerPhone:'123',inspectionNotes:'private'});
 for(const key of ['cost','plate','sellerPhone','inspectionNotes'])assert.equal(Object.hasOwn(normalized,key),false);
 assert.equal(normalized.drive,'4x2');
});
test('ordena por precio',()=>{
 assert.deepEqual(filterVehicles([sample,truck],{sort:'price-desc'}).map(v=>v.id),['test-2','test-1']);
});

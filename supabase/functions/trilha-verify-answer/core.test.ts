import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Q,questionKey} from './catalog.ts';
import {verifyEvents} from './core.ts';
const id='12345678-1234-4234-8234-123456789abc';
test('as 175 respostas modelo são aceitas pelo validador do servidor',()=>{
 let count=0;
 for(const [tech,levels] of Object.entries(Q))for(const [l,items] of levels.entries())for(const [i,q] of items.entries()){
  const question_id=questionKey(tech,l,i);assert.deepEqual(verifyEvents([{id,kind:'correct',question_id,answer:q[2],xp:99999}]),[{id,kind:'correct',question_id}]);count++;
 }
 assert.equal(count,175);
});
test('declaração de acerto sem resposta válida não concede XP',()=>{
 for(const answer of [undefined,'errado','', ' '.repeat(4097)])assert.deepEqual(verifyEvents([{id,kind:'correct',question_id:'sql00',answer}]),[{id,kind:'reset'}]);
 assert.throws(()=>verifyEvents([{id,kind:'correct',question_id:'fake00',answer:'whatever'}]));
 assert.throws(()=>verifyEvents([{id:'x',kind:'reset'}]));
 assert.throws(()=>verifyEvents(Array(101).fill({id,kind:'reset'})));
});

import test from 'node:test';import assert from 'node:assert/strict';import {scoreOpportunity} from '../src/domain/market-intelligence.mjs';
test('weights',()=>{assert.equal(scoreOpportunity([100,0,0,0,0]).score,30);assert.equal(scoreOpportunity([80,80,80,80,80]).grade,'A')});
test('missing or invalid evidence',()=>{assert.equal(scoreOpportunity([100,null,100,100,100]).grade,'NE');assert.equal(scoreOpportunity([101,90,90,90,90]).score,null)});
test('critical veto independent of grade',()=>{assert.equal(scoreOpportunity([100,100,100,100,100],true).blocked,true)});

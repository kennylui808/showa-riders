import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {campaignStorageKey,migrateRiderUnlocks,maxUnlockedStage,isRiderUnlocked,selectableStage,recordStageClear} from './engine.mjs';
test('New campaign starts at stage 1 with all three bonus Riders locked even if legacy save cleared 20 stages; subsequent refresh retains new progress',()=>{
 const storage=new Map([['showa7-cleared',Array.from({length:20},(_,i)=>i+1)],['showa7-stage',20],['showa7-rider','blackrx'],['showa7-riderUnlocksV3',{legacyBlack:true,legacyMoon:true,legacyRX:true}],['showa7-music',false]]);
 const read=(key,def)=>storage.get(campaignStorageKey(key))??def,write=(key,val)=>storage.set(campaignStorageKey(key),val);
 const completed=read('cleared',[]),unlocks=migrateRiderUnlocks(completed,read('riderUnlocksV3',null),read('riderUnlocksV2',null));assert.equal(maxUnlockedStage(completed),1);assert.equal(selectableStage(read('stage',1),completed),1);
 for(const r of ['black','shadowmoon','blackrx'])assert(!isRiderUnlocked(r,completed,unlocks));
 assert.equal(read('music',true),false);
 write('riderUnlocksV3',unlocks);write('cleared',recordStageClear(completed,{stage:{id:1},phase:'won'},unlocks).completed);assert.deepEqual(read('cleared',[]),[1]);assert.equal(maxUnlockedStage(read('cleared',[])),2);assert.equal(storage.get('showa7-cleared').length,20);
 const s=fs.readFileSync('game.mjs','utf8');assert.match(s,/localStorage\.getItem\(campaignStorageKey\(key,country\)\)/);assert.match(s,/localStorage\.setItem\(campaignStorageKey\(key,country\)/);
});

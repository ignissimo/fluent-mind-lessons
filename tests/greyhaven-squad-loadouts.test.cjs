const test=require('node:test'),assert=require('node:assert/strict'),C=require('../greyhaven/core'),B=require('../greyhaven/backup-power-core'),{prepared}=require('./greyhaven-backup-fixture.cjs');
const copy=x=>JSON.parse(JSON.stringify(x));
function act(s,a,x={}){const r=B.act(s,a,x);assert(r.ok,r.message);return r;}
function cmd(s,value,role,object){return act(s,'command',{value,role,object,spoken:true});}
function heal(s){cmd(s,'medic','medic');if(!s.backupPower.medicUsed)cmd(s,'medic','medic');}
test('all 27 squads complete the mission, with equipment and hidden setbacks saved',()=>{
 for(const engineer of C.roles.engineer)for(const medic of C.roles.medic)for(const scout of C.roles.scout){
  let s=prepared();for(const [r,id]of Object.entries({engineer,medic,scout}))C.change(s,r,id);s.training[0]=true;s.loadouts=B.migratedLoadouts(s);act(s,'start');
  for(const r of ['engineer','medic','scout'])for(const item of ['armour','radio','sidearm','rifle'])assert(B.has(s.backupPower,r,item));
  act(s,'search',{object:'bag'});act(s,'move',{value:'street'});act(s,'move',{value:'yard'});
  // The same careless opening has different consequences, but every branch recovers.
  act(s,'search',{object:'container'});
  if(s.backupPower.trap==='detected'){for(const value of ['star','moon','sun'])act(s,'symbol',{value});}
  else {heal(s);cmd(s,'scout','scout');}
  act(s,'search',{object:'container'});cmd(s,'scout','scout');cmd(s,'door','engineer','door');if(!s.backupPower.sideDoor)cmd(s,'door','engineer','door');act(s,'move',{value:'depot'});act(s,'cover',{value:'left'});
  let turns=0;while(s.backupPower.battle.status==='active'&&turns++<20){if(!s.backupPower.ammo.mag)act(s,'reload');act(s,'shoot');if(s.backupPower.health.leader<50)heal(s);}
  assert.equal(s.backupPower.battle.status,'won');heal(s);act(s,'search',{object:'bench'});act(s,'command',{value:'power',role:'leader',object:'generator',spoken:true,unit:'amber'});for(const value of ['yard','street','station'])act(s,'move',{value});act(s,'connect');if(!s.backupPower.connected){s=C.validate(copy(s));assert.equal(s.backupPower.setbacks.radio,1);act(s,'connect');}act(s,'paper');act(s,'finish');C.syncRewards(s);assert.doesNotThrow(()=>C.validate(copy(s)));assert(s.backupPower.finished);
 }
});

test('radio repair has a saved extra step, never a dead end',()=>{for(const engineer of C.roles.engineer){let s=C.validate(copy(require('./greyhaven-completed-squad.json')));C.change(s,'engineer',engineer);s.stage=4;s.training[0]=false;s.radioRepair=0;C.repairRadio(s);assert.equal(s.training[0],engineer==='nova');if(!s.training[0]){s=C.validate(copy(s));assert.equal(s.radioRepair,1);C.repairRadio(s);}assert(s.training[0]);assert(C.accessible(s,5));}});
test('loadouts validate, persist independently and lock during missions',()=>{const s=C.fresh();C.change(s,'loadout',{role:'medic',weapon:'smg',extras:['bandage','water']});assert.deepEqual(C.validate(copy(s)).loadouts,s.loadouts);assert.equal(s.loadouts.scout.weapon,null);for(const edit of [k=>k.extras=['ammo','rope'],k=>k.extras=['water','water'],k=>k.weapon='unknown']){const bad=copy(s);edit(bad.loadouts.medic);assert.throws(()=>C.validate(bad));}s.lostSignal.events.push({});const before=copy(s.loadouts);assert.equal(C.change(s,'loadout',{role:'medic',weapon:'rifle'}),false);assert.deepEqual(s.loadouts,before);});
test('old active Backup Power saves keep their actual kit and checkpoint',()=>{const s=prepared();act(s,'start');const old=copy(s);old.version=6;delete old.loadouts;delete old.radioRepair;const b=old.backupPower;b.version=1;delete b.kitVersion;delete b.setbacks;b.items=b.items.filter(i=>i.owner==='leader'||B.oldGear(s,i.owner).includes(i.item));for(const r of ['engineer','medic','scout'])for(const item of B.oldGear(s,r))if(!b.items.some(i=>i.id==='base-'+r+'-'+item))b.items.push({id:'base-'+r+'-'+item,item,owner:r});const migrated=C.validate(old);assert.equal(migrated.version,7);assert.equal(migrated.backupPower.kitVersion,1);assert.deepEqual(migrated.backupPower.items,b.items);assert.doesNotThrow(()=>C.validate(migrated));});

test('v6 saves before Backup Power migrate even when new fields change key order',()=>{const s=prepared();s.version=6;delete s.loadouts;delete s.radioRepair;s.backupPower.version=1;delete s.backupPower.kitVersion;delete s.backupPower.setbacks;const loaded=C.validate(copy(s));assert.equal(loaded.backupPower.started,false);assert.doesNotThrow(()=>C.validate(copy(loaded)));});

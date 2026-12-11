(function(root){
  'use strict';
  const PREFIX='fluentmind:hanukkah-advent:player:v1:';
  const LEGACY='fluentmind:hanukkah-advent:v1:A2';
  const copy=value=>JSON.parse(JSON.stringify(value));
  function create(storage){
    const records=new Map(),failed=new Set();
    try{
      for(let i=0;i<storage.length;i++){
        const key=storage.key(i);
        if(!key?.startsWith(PREFIX))continue;
        try{
          const record=JSON.parse(storage.getItem(key));
          if(record?.version===1&&typeof record.id==='string'&&key===PREFIX+record.id&&typeof record.name==='string'&&record.name.trim()&&record.progress?.version===1)records.set(record.id,record);
        }catch{/* A malformed player must not prevent opening other saves. */}
      }
    }catch{failed.add('read');}
    function persist(record){
      try{storage.setItem(PREFIX+record.id,JSON.stringify(record));failed.delete(record.id);return true;}
      catch{failed.add(record.id);return false;}
    }
    if(!records.has('guest')){
      try{
        const old=JSON.parse(storage.getItem(LEGACY));
        if(old?.version===1&&Array.isArray(old.candles)&&old.candles.some(s=>s==='started'||s==='completed')){
          const guest={version:1,id:'guest',name:'Guest',progress:old};records.set('guest',guest);persist(guest);
        }
      }catch{/* Keep the original key; a failed migration cannot destroy it. */}
    }
    // Layout 2 moves the existing Light game from slot 5 to 4, Jibber from 4 to 5.
    for(const record of records.values()){
      if(record.layoutVersion===2)continue;
      const progress=record.progress;
      if(Array.isArray(progress.candles)&&progress.candles.length===8){[progress.candles[3],progress.candles[4]]=[progress.candles[4],progress.candles[3]];}
      if(Array.isArray(progress.pendingIgnitions))progress.pendingIgnitions=progress.pendingIgnitions.map(id=>id===4?5:id===5?4:id);
      if(record.rounds){const four=record.rounds['candle-4-a1'],five=record.rounds['candle-5-a1'];delete record.rounds['candle-4-a1'];delete record.rounds['candle-5-a1'];if(five)record.rounds['candle-4-a1']=five;if(four)record.rounds['candle-5-a1']=four;}
      record.layoutVersion=2;persist(record);
    }
    return{
      list(){return [...records.values()].map(copy);},
      add(name){
        name=String(name).trim().slice(0,80);
        if(!name)throw new Error('Please enter a name.');
        let id;do{id=root.crypto?.randomUUID?.()||`p-${Date.now()}-${Math.random().toString(36).slice(2)}`;}while(records.has(id));
        const record={version:1,layoutVersion:2,id,name,progress:{version:1,candles:Array(8).fill('not-started'),pendingIgnitions:[],finaleSeen:false}};
        records.set(id,record);persist(record);return copy(record);
      },
      adapter(id){
        if(!records.has(id))throw new Error('Unknown player');
        return{
          getItem(){return JSON.stringify(records.get(id).progress);},
          setItem(key,value){
            const record=records.get(id);record.progress=JSON.parse(value);
            // Keep the latest state in memory even if browser writes fail.
            if(!persist(record))throw new Error('Progress could not be saved.');
          },
        };
      },
      roundStorage(id, moduleId){
        if(!records.has(id))throw new Error('Unknown player');
        return {
          load(){return copy(records.get(id).rounds?.[moduleId]??null);},
          save(value){const record=records.get(id);record.rounds=record.rounds||{};record.rounds[moduleId]=copy(value);return persist(record);},
        };
      },
      clearRounds(id){const record=records.get(id);if(record){record.rounds={};persist(record);}},
      saveFailed(){return failed.size>0;},
    };
  }
  root.HanukkahPlayers={create};
})(globalThis);

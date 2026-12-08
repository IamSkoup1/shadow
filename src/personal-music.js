let database;

function open(){
 if(!database)database=new Promise((resolve,reject)=>{
  const request=indexedDB.open('fuli-personal-music',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('scenes');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 }).catch(error=>{database=null;throw error;});
 return database;
}

export async function readMusic(scenes){
 const db=await open();
 const store=db.transaction('scenes').objectStore('scenes');
 return Promise.all(scenes.map(scene=>new Promise((resolve,reject)=>{
  const request=store.get(scene);
  request.onsuccess=()=>resolve([scene,request.result]);
  request.onerror=()=>reject(request.error);
 })));
}

export async function saveMusic(scene,file){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const transaction=db.transaction('scenes','readwrite');
  const store=transaction.objectStore('scenes');
  if(file)store.put(file,scene);else store.delete(scene);
  transaction.oncomplete=resolve;
  transaction.onabort=()=>reject(transaction.error);
 });
}

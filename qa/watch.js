// QA-only runner. Never included in the distribution.
// Start with fresh settings in the isolated QA namespace, before game.js loads.
localStorage.removeItem('wind.test.options')
const report={checks:[],errors:[],captures:[],events:[],runtime:navigator.userAgent}
let rev='',doneTesting=false
const err=console.error.bind(console)
console.error=(...a)=>{report.errors.push(a.map(String).join(' '));err(...a)}
async function upload(name,body){
 const r=await fetch('/capture/'+name,{method:'POST',body})
 if(!r.ok)throw Error('capture rejected '+name)
}
function publish(){return upload('result.json',JSON.stringify(report,null,2))}
function onError(e){
 report.errors.push(String(e?.stack||e));document.title='検証停止 '+String(e?.message||e).slice(0,80)
 publish();doneTesting=true
}
addEventListener('error',e=>onError(e.error||e.message))
addEventListener('unhandledrejection',e=>onError(e.reason))
async function poll(){
 try{
  const key=await(await fetch('revision.js',{cache:'no-store'})).text()
  if(rev&&rev!==key&&doneTesting){location.reload();return}
  rev=key
 }finally{setTimeout(poll,1400)}
}
poll()

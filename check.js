// فحص آلي للأسئلة: node check.js
const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/js/'+f,'utf8'),{Q,SIGNS,QG}=new Function(r('signs.js')+r('questions.js')+r('extra.js')+';return {Q,SIGNS,QG}')();let bad=0;const err=(m,q)=>{bad++;console.log('✗',m,'|',q)},seen=new Set;
for(const q of[...Q,...QG]){const k=q.q+JSON.stringify(q.sc||'');if(seen.has(k))err('مكرر',q.q);seen.add(k);if(q.o.length!==4||new Set(q.o).size!==4)err('الخيارات',q.q);if(!q.e)err('بلا شرح',q.q);if(!Number.isInteger(q.p)||q.p>234||(q.g&&!q.p))err('صفحة',q.q)}
for(const s of SIGNS)if(!fs.existsSync(__dirname+'/img/'+s[0]+'.webp'))err('صورة ناقصة',s[0]);console.log(`مكتوب ${Q.length+QG.length}، شواخص ${SIGNS.length}، أخطاء ${bad}`);process.exit(bad?1:0);

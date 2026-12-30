// shared harness for The Missing Dance tests
module.exports=`const B=()=>api().M();
 const dlg=()=>D.querySelector('#engDlg.on');
 const ans=async(k)=>{await until(()=>dlg(),{label:'dialog'});const bs=D.querySelectorAll('#engDlg .dc button');if(bs.length){click(bs[k||0])}else click(D.querySelector('#engDlg'));await sleep(3)};
 const clear=async()=>{let n=0;while(dlg()&&n++<10){const bs=D.querySelectorAll('#engDlg .dc button');if(bs.length)return;click(D.querySelector('#engDlg'));await sleep(3)}};
 const run=async(sec)=>{for(let i=0;i<sec*50;i++){if(dlg()){if(D.querySelectorAll('#engDlg .dc button').length)return;await clear()}if(D.querySelector('#modal.on'))return;api().step(.02)}};
 const settle=async(max=800)=>{for(let i=0;i<max;i++){if(dlg()){if(D.querySelectorAll('#engDlg .dc button').length)return;await clear()}if(D.querySelector('#modal.on'))return;const b=B();const a=b.ch[b.active];if(!b.ch.kat.path.length&&!b.ch.will.path.length&&!a.then)return;api().step(.02)}};
 const keypad=async(code)=>{await until(()=>D.querySelector('#mcard [data-k]'),{label:'keypad'});for(const d of code)click(D.querySelector('#mcard [data-k="'+d+'"]'));click(D.querySelector('#mcard [data-k="OK"]'));await sleep(3)};
 const be=(who)=>{if(B().active!==who)api().sw()};
 const waitFor=async(fn,max=3000)=>{for(let i=0;i<max&&!fn();i++){if(dlg()&&!D.querySelectorAll('#engDlg .dc button').length)await clear();api().step(.02)}return fn()};
`;

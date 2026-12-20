const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),cp=require('child_process')
process.chdir(__dirname)
const read=s=>fs.readFileSync(s,'utf8')
const html=read('index.html').replace(/<a[^>]*id="(?:responsive-proof|bundle-proof)"[^>]*>.*?<\/a>/g,'');
let app=read('app.js'), data=read('data.js')
for(const src of [app,data]){assert(!/<\/script/i.test(src));new vm.Script(src)}
const assetPaths=fs.readdirSync('assets').flatMap(group=>fs.readdirSync('assets/'+group).map(f=>group+'/'+f))

const mime=s=>({'.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff':'font/woff'})[path.extname(s)]
const uri=s=>'data:'+mime(s)+';base64,'+fs.readFileSync('assets/'+s).toString('base64')
const css=read('style.css').replace(/url\('assets\/([^']+)'\)/g,(_,s)=>"url('"+uri(s)+"')")
assert(!css.includes('assets/'))
const store=Object.fromEntries(assetPaths.filter(s=>!s.startsWith('fonts/')).map(s=>[s,uri(s)]))
const extract=`(function(){
 const files=${JSON.stringify(store)}
 window.STUDIO_ASSET=path=>{
   const item=files[path]
   if(!item) throw Error('Missing artwork '+path)
   if(!item.startsWith('data:') || !window.URL || !URL.createObjectURL) return item
   try {
     const raw=atob(item.slice(item.indexOf(',')+1)), bytes=new Uint8Array(raw.length)
     for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
     return files[path]=URL.createObjectURL(new Blob([bytes],{type:item.slice(5,item.indexOf(';'))}))
   }catch{return item}
 }
})();`
const complete=html.replace('href="assets/images/white.png"',()=> 'href="'+uri('images/white.png')+'"')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace('<script src="data.js"></script>',()=>'<script>'+extract+'</script>\n<script>'+data+'</script>')
 .replace('<script src="app.js"></script>',()=>'<script>'+app+'</script>')
assert(!complete.includes('<script src=')&&!complete.includes('href="assets/')&&!complete.includes('check.html')&&!complete.includes('bundle-proof'))
fs.writeFileSync('Mohaned-Interactive-Pro.html',complete)
console.log('Created Mohaned-Interactive-Pro.html')

// Coding-assisted verification of pinned observations and independent scientific invariants.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),cp=require('node:child_process'),path=require('node:path');
const root=path.resolve(__dirname,'..');const {inputBlob,...expected}=JSON.parse(fs.readFileSync(path.join(root,"research/rar-galaxy-holdout.json"),'utf8'));
const bytes=fs.readFileSync(path.join(root,"data/galaxies.json"));assert.equal(crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),inputBlob);
const actual=JSON.parse(cp.execFileSync(process.execPath,[path.join(root,"scripts/audit_rar_galaxy_holdout.cjs")],{cwd:root,encoding:'utf8',maxBuffer:10*1024*1024}));
function compare(a,b,k){if(typeof a==='number'){assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-7*Math.max(1e-12,Math.abs(b),Math.abs(a)),k+': '+a+' vs '+b);}else if(a&&typeof a==='object'){assert.deepEqual(Object.keys(a),Object.keys(b),k);for(const p of Object.keys(a))compare(a[p],b[p],k+'.'+p);}else assert.equal(a,b,k);}
compare(actual,expected,'result');
assert.equal(actual.variants.length,5);for(const v of actual.variants){assert.ok(v.nGalaxies<=175&&v.nPoints<=3391);assert.ok(v.heldOutRmsDex.rar<v.heldOutRmsDex.unity);assert.ok(v.galaxyBootstrap95[0]<=v.fullA0&&v.fullA0<=v.galaxyBootstrap95[1]);}assert.equal(actual.variants[0].nGalaxies,141);assert.equal(actual.variants[0].nPoints,2688);
console.log('Pinned observations and numerical replay passed');

"use strict";
function audit(d){
 if(d.points.length!==d.n_points||d.points.some(p=>![p.x,p.y,p.y_err,p.v_gas,p.v_disk,p.v_bulge].every(Number.isFinite)||p.x<=0||p.y_err<=0))throw Error("Invalid SPARC data");
 const signed=v=>Math.sign(v)*v*v;
 const rows=[0.25,0.5,0.75,1].map(ml=>{
 const values=d.points.map(p=>({r:p.x,deficit:p.y**2-signed(p.v_gas)-ml*signed(p.v_disk)-0.7*signed(p.v_bulge),sigma:2*Math.abs(p.y)*p.y_err}));
 const summary=values.filter(p=>p.r>=2*d.disk_scale_length_kpc);
 return {disk_ml:ml,bulge_ml:0.7,n_outer:summary.length,positive_outer:summary.filter(p=>p.deficit>0).length,above_3sigma_outer:summary.filter(p=>p.sigma>0&&p.deficit>3*p.sigma).length,outermost:values.reduce((a,b)=>a.r>b.r?a:b)};
 });
 return {galaxy:d.galaxy,source:"data/reference.json",source_sha256:d.provenance.upstream_sha256,outer_radius_min_kpc:2*d.disk_scale_length_kpc,units:"squared velocity (km/s)^2",rows,scope:"Fixed distance and inclination; first-order random velocity errors only, no baryon model errors or covariance. Descriptive mass discrepancy, not detection of a particle or formal significance."};
}
module.exports=audit;
if(require.main===module){const fs=require("node:fs"),path=require("node:path");const data=JSON.parse(fs.readFileSync(path.join(__dirname,"../data/reference.json"),"utf8"));console.log(JSON.stringify(audit(data),null,2));}

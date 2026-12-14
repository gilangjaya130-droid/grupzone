const {valid,supa,db}=require("./_auth");
module.exports=async function handler(req,res){
 if(req.method!=="GET")return res.status(405).json({ok:false});
 if(!valid(req))return res.status(401).json({ok:false,error:"Sesi admin berakhir. Login kembali."});
 try{const rows=await supa("group_submissions?select=*&status=eq.pending&order=submitted_at.asc");const {url,key}=db();const data=await Promise.all(rows.map(async x=>{let proof_url=null;if(x.payment_proof_path){const r=await fetch(url+"/storage/v1/object/sign/grupzone-proofs/"+encodeURIComponent(x.payment_proof_path),{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({expiresIn:300})});if(r.ok){const d=await r.json();proof_url=url+"/storage/v1"+d.signedURL;}}return {...x,proof_url};}));return res.status(200).json({ok:true,submissions:data});}catch(e){return res.status(500).json({ok:false,error:e.message});}
};
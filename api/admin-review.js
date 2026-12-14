const {valid,supa}=require("./_auth");
module.exports=async function handler(req,res){
 if(req.method!=="POST")return res.status(405).json({ok:false});
 if(!valid(req))return res.status(401).json({ok:false,error:"Sesi admin berakhir. Login kembali."});
 const {id,decision}=req.body||{};if(typeof id!=="string"||!["valid","invalid"].includes(decision))return res.status(400).json({ok:false,error:"Keputusan tidak valid."});
 try{const rows=await supa("group_submissions?id=eq."+encodeURIComponent(id)+"&select=id,package,status");if(!rows.length||rows[0].status!=="pending")return res.status(404).json({ok:false,error:"Pengajuan tidak ditemukan atau sudah diproses."});
 let expires=null;if(decision==="valid"){const days=String(rows[0].package).includes("30")?30:7;expires=new Date(Date.now()+days*86400000).toISOString();}
 await supa("group_submissions?id=eq."+encodeURIComponent(id),{method:"PATCH",body:JSON.stringify({status:decision==="valid"?"approved":"rejected",expires_at:expires})});return res.status(200).json({ok:true});
 }catch(e){return res.status(500).json({ok:false,error:e.message});}
};
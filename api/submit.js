const {db,supa}=require("./_auth");
const crypto=require("crypto");
module.exports=async function handler(req,res){
 if(req.method!=="POST")return res.status(405).json({ok:false,error:"Method not allowed"});
 try{
  const b=req.body||{};const required=["group_name","platform","category","invite_link","description","admin_contact","proof_base64","proof_type"];
  if(required.some(k=>typeof b[k]!=="string"||!b[k].trim()))return res.status(400).json({ok:false,error:"Lengkapi semua data dan bukti transaksi."});
  if(!["image/jpeg","image/png","image/webp"].includes(b.proof_type))return res.status(400).json({ok:false,error:"Format bukti harus JPG, PNG, atau WebP."});
  if(![7,30].includes(Number(b.days)))return res.status(400).json({ok:false,error:"Paket publikasi tidak valid."});
  if(b.group_name.length>60||b.description.length>400||b.proof_base64.length>4*1024*1024)return res.status(413).json({ok:false,error:"Data terlalu besar atau melebihi batas."});
  let link;try{link=new URL(b.invite_link);if(link.protocol!=="https:")throw 0;}catch{return res.status(400).json({ok:false,error:"Link undangan harus menggunakan HTTPS."});}
  const bytes=Buffer.from(b.proof_base64,"base64");if(bytes.length>3*1024*1024)return res.status(413).json({ok:false,error:"Bukti maksimal 5 MB."});
  const {url,key}=db();const ext=b.proof_type==="image/png"?"png":b.proof_type==="image/webp"?"webp":"jpg";const path=Date.now()+"-"+crypto.randomBytes(8).toString("hex")+"."+ext;
  const up=await fetch(url.replace(/\/$/,"")+"/storage/v1/object/grupzone-proofs/"+path,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":b.proof_type,"x-upsert":"false"},body:bytes});
  if(!up.ok){const t=await up.text();throw new Error(t.includes("Bucket not found")?"Bucket grupzone-proofs belum dibuat di Supabase Storage.":"Gagal mengunggah bukti transaksi ke penyimpanan.");}
  await supa("group_submissions",{method:"POST",body:JSON.stringify({group_name:b.group_name.trim(),platform:b.platform,category:b.category,invite_link:link.href,description:b.description.trim(),admin_contact:b.admin_contact.trim(),package:Number(b.days)===7?"7 hari":"30 hari",status:"pending",payment_proof_path:path})});
  return res.status(200).json({ok:true});
 }catch(e){return res.status(500).json({ok:false,error:e.message||"Terjadi kesalahan server."});}
};
module.exports.config={api:{bodyParser:{sizeLimit:'4mb'}}};

const mongoose=require('mongoose');
const schema=new mongoose.Schema({
 first_name:{type:String,required:true,trim:true,maxlength:80},
 last_name:{type:String,required:true,trim:true,maxlength:80},
 email:{type:String,required:true,trim:true,lowercase:true},
 position:{type:String,required:true,trim:true,maxlength:100},
 salary:{type:Number,required:true,min:0},
 date_of_joining:{type:Date,required:true},
 department:{type:String,required:true,trim:true,maxlength:100},
 profile_picture:{type:String,default:''},
 user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true,immutable:true}
},{timestamps:{createdAt:'created_at',updatedAt:'updated_at'}});
module.exports=mongoose.model('Employee',schema);

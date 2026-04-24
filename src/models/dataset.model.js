const mongoose=require("mongoose");
const dataSetSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    name:String,  // file name
    data:Array     // paresed JSON data
},{timestamps:true})

module.exports=mongoose.model("Dataset",dataSetSchema)
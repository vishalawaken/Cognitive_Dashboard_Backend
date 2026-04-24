const multer=require("multer");
const path=require("path");

// Allowed File Types
const allowedMimeTypes=[
    "text/csv",
    "application/vnd.ms-excel"
]

// Storage config
const storage=multer.diskStorage({
    destination:function(req,file,cb){
        cb(null,"uploads/")
    },
    filename:function(req,file,cb){
        const uniqueName=Date.now()+"-"+ Math.round(Math.random()*1e9);
        const ext=path.extname(file.originalname);
        cb(null,uniqueName+ext)
    }
})

// File Filter (security)
const fileFilter=(req,file,cb)=>{
    if(allowedMimeTypes.includes(file.mimetype)){
        cb(null,true);
    }
    else{
        cb(new Error("Only CSV Files are allowed"),false)
    }
}

const upload=multer({
    storage,
    fileFilter,
    limits:{
        fileSize:5*1024*1024 // 5 mb limit
    }
})

module.exports=upload;
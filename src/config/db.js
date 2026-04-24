const mongoose=require("mongoose")
const connectDB=async()=>{
    try {
        await mongoose.connect(process.env.MONGO_DB_URI);
        console.log("Mongo DB Connected")
    } catch (error) {
        console.error(error)
        process.exit(1);
    }
}

module.exports=connectDB;
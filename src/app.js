const express=require("express")
const cors=require("cors")
const cookieParser = require("cookie-parser")
const authRoutes=require("./routes/authRoutes")
const datasetRoutes=require("./routes/dataset.routes")

const app=express();

app.use(express.json());
app.use(cookieParser())

app.use(cors({
    origin:"http://localhost:3000",
    credentials:true
}))

// Routes
app.use("/api/auth",authRoutes);
app.use("/api/dataset",datasetRoutes);

module.exports=app;
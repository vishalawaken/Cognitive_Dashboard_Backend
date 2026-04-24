const express = require("express")
const router = express.Router();


const upload = require("../middleware/upload.middleware")
const authMiddleware = require("../middleware/auth.middleware")
const {getAIInsights,askAI}=require("../controllers/dataset.controller")
const { uploadDataset,getDataSets,getDatasetById,getChartData } = require("../controllers/dataset.controller")

const handleUpload = (req, res, next) => {
  upload.single("file")(req, res, function (err) {
    if (err) {
      return res.status(400).json({ msg: err.message });
    }
    next();
  });
};

router.post(
  "/upload",
  authMiddleware,
  handleUpload,
  uploadDataset
);

//  GET all datasets
router.get("/", authMiddleware, getDataSets);

//  GET single dataset
router.get("/:id", authMiddleware, getDatasetById);

//  GET chart data
router.get("/:id/chart", authMiddleware, getChartData);

// AI PART BELOW
router.get("/:id/insights", authMiddleware, getAIInsights);

router.post("/:id/ask", authMiddleware, askAI);

module.exports = router;
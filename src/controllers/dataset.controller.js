const fs = require("fs");
const Papa = require("papaparse");
const Dataset = require("../models/dataset.model");
const {generateInsights,askAIQuestion}=require("../services/ai.service")

// ✅ Upload Dataset
exports.uploadDataset = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ msg: "No file uploaded" });
    }

    // ✅ read file
    const fileContent = fs.readFileSync(file.path, "utf8");

    // ✅ parse CSV
    const parsed = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true
    });

    if (!parsed.data || parsed.data.length === 0) {
      fs.unlinkSync(file.path);
      return res.status(400).json({ msg: "Empty or invalid CSV" });
    }

    // ✅ basic cleaning (remove empty rows)
    const cleanedData = parsed.data.filter(row =>
      Object.values(row).some(val => val !== "")
    );

    // ✅ limit rows (prevent huge data)
    if (cleanedData.length > 10000) {
      fs.unlinkSync(file.path);
      return res.status(400).json({
        msg: "Dataset too large (max 10,000 rows allowed)"
      });
    }

    // ✅ save dataset
    const dataset = await Dataset.create({
      userId: req.user._id,
      name: file.originalname,
      data: cleanedData
    });

    // ✅ delete file after processing (IMPORTANT)
    fs.unlinkSync(file.path);

    return res.status(201).json({
      msg: "Dataset uploaded successfully",
      datasetId: dataset._id,
      rows: cleanedData.length
    });

  } catch (error) {
    console.error(error);

    // cleanup file if error
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }

    return res.status(500).json({
      msg: "Server error while uploading dataset"
    });
  }
};

exports.getDataSets=async(req,res)=>{
    try {
        const datasets=await Dataset.find({userId:req.user._id}).select("_id name createdAt")
        res.json(datasets)
    } catch (error) {
        res.status(500).json({msg:"Error Fetching Datasets"})
    }
}

exports.getDatasetById=async(req,res)=>{
    try {
        const dataset=await Dataset.findOne({
            _id:req.params.id,
            userId:req.user._id
        })
        if(!dataset){
            return res.status(404).json({msg:"Dataset Not Found"})
        }
        res.json(dataset)
    } catch (error) {
        res.status(500).json({msg:"Error fetching dataset"})
    }
}

exports.getChartData = async (req, res) => {
  try {
    const dataset = await Dataset.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!dataset) {
      return res.status(404).json({ msg: "Dataset not found" });
    }

    const data = dataset.data;

    // ✅ dynamic fields from query
    const xField = req.query.x;
    const yField = req.query.y;

    // ✅ validation
    if (!xField || !yField) {
      return res.status(400).json({
        msg: "Please provide x and y fields (e.g. ?x=name&y=salary)"
      });
    }

    const result = {};

    data.forEach(item => {
      const xValue = item[xField];
      const yValue = Number(item[yField]) || 0;

      // skip invalid rows
      if (!xValue) return;

      if (!result[xValue]) {
        result[xValue] = 0;
      }

      result[xValue] += yValue;
    });

    // ✅ convert to chart format
    const chartData = Object.keys(result).map(key => ({
      [xField]: key,
      [yField]: result[key]
    }));

    res.json({
      xField,
      yField,
      data: chartData
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Error generating chart data" });
  }
};

// exports.getAIInsights = async (req, res) => {
//   try {
//     const dataset = await Dataset.findOne({
//       _id: req.params.id,
//       userId: req.user._id
//     });

//     if (!dataset) {
//       return res.status(404).json({ msg: "Dataset not found" });
//     }

//     const insights = await generateInsights(dataset.data);

//     res.json({
//       insights
//     });

//   } catch (error) {
//     res.status(500).json({
//       msg: "Error generating AI insights"
//     });
//   }
// };

exports.getAIInsights = async (req, res) => {
  try {
    const dataset = await Dataset.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!dataset) {
      return res.status(404).json({ msg: "Dataset not found" });
    }

    if (!dataset.data || dataset.data.length === 0) {
      return res.json({ insights: "No data available" });
    }

    // ✅ Pass the actual data array — service handles prompt building
    const insights = await generateInsights(dataset.data);

    res.json({
      insights: insights || "No insights generated"
    });

  } catch (error) {
    console.error("❌ INSIGHTS ERROR:", error);

    res.status(500).json({
      msg: "Error generating AI insights",
      error: error.message
    });
  }
};

exports.askAI = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ msg: "Question is required" });
    }

    const dataset = await Dataset.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!dataset) {
      return res.status(404).json({ msg: "Dataset not found" });
    }

    const answer = await askAIQuestion(dataset.data, question);

    res.json({ answer });

  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "AI query failed" });
  }
};
const express = require("express");
const cors = require("cors");
const multer = require("multer");

const {
    S3Client,
    PutObjectCommand,
    GetObjectCommand
} = require("@aws-sdk/client-s3");

const {
    getSignedUrl
} = require("@aws-sdk/s3-request-presigner");

const app = express();
app.use(cors());

const upload = multer({
    storage: multer.memoryStorage()
});

const s3 = new S3Client({
    region: "ap-southeast-2"
});

const bucket = "practical-3-c067";

app.post("/upload-to-s3", upload.array("files"), async (req, res) => {
    const files = [];

    for (const file of req.files) {
        await s3.send(new PutObjectCommand({
            Bucket: bucket,
            Key: `data/${file.originalname}`,
            Body: file.buffer,
            ContentType: file.mimetype
        }));

        files.push(file.originalname);
    }

    res.json({ files });
});

app.get("/get-url/:filename", async (req, res) => {
    const command = new GetObjectCommand({
        Bucket: bucket,
        Key: `data/${req.params.filename}`
    });

    const url = await getSignedUrl(s3, command, {
        expiresIn: 60
    });

    res.json({ url });
});

app.listen(3000, "localhost", () => {
    console.log("Server running on port 3000");
});
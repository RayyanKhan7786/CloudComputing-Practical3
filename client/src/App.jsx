import { useState } from "react";

function App() {
    const [files, setFiles] = useState([]);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [url, setUrl] = useState("");

    async function uploadFiles() {
        const formData = new FormData();

        for (const file of files) {
            formData.append("files", file);
        }

        const res = await fetch("http://localhost:3000/upload-to-s3", {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        if (res.ok) {
            setUploadedFiles(data.files);
            setUrl("");
        }
    }

    async function getFile(filename) {
        const res = await fetch(
            `http://localhost:3000/get-url/${encodeURIComponent(filename)}`
        );

        const data = await res.json();

        if (res.ok) {
            setUrl(data.url);
        }
    }

    return (
        <div>
            <input type="file" multiple
                onChange={e => setFiles(e.target.files)} />

            <button onClick={uploadFiles}>Upload files</button>

            {uploadedFiles.map(file => (
                <button key={file} onClick={() => getFile(file)}>
                    Get {file}
                </button>
            ))}

            <p>
                <a href={url} target="_blank" rel="noreferrer">{url}</a>
            </p>
        </div>
    );
}

export default App;
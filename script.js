let posterMapping = {};
let posterImages = []; // Array of {poster: "406", img: Image}

// Logging helper
function log(message) {
    console.log(message);
    const logDiv = document.getElementById("log");
    logDiv.innerText += message + "\n";
}

// Load poster mapping JSON
async function loadPosterMapping() {
    const res = await fetch("poster_mapping.json");
    posterMapping = await res.json();
    log(`Loaded poster mapping for ${Object.keys(posterMapping).length} posters`);
}

// Load all poster images from thumbs folders
async function loadPosterImages() {
    log("Loading poster images...");
    const basePath = "dataset/";
    for (const posterNumber of Object.keys(posterMapping)) {
        for (let i = 1; i <= 3; i++) { // 3 images per poster
            const img = new Image();
            img.src = `${basePath}${posterNumber}/thumbs/${i}.jpg`; // Use thumbs folder
            await new Promise(resolve => {
                img.onload = resolve;
                img.onerror = () => { log(`Failed to load image ${img.src}`); resolve(); };
            });
            posterImages.push({poster: posterNumber, img});
        }
    }
    log(`Loaded ${posterImages.length} poster images`);
}

// Capture camera frame
function captureImage(video) {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas;
}

// Compare two images using pixel difference
function imageDifference(canvas1, img2) {
    const ctx = canvas1.getContext("2d");
    const width = canvas1.width;
    const height = canvas1.height;

    // Resize img2 to canvas1 size
    const tmpCanvas = document.createElement("canvas");
    tmpCanvas.width = width;
    tmpCanvas.height = height;
    const tmpCtx = tmpCanvas.getContext("2d");
    tmpCtx.drawImage(img2, 0, 0, width, height);

    const data1 = ctx.getImageData(0, 0, width, height).data;
    const data2 = tmpCtx.getImageData(0, 0, width, height).data;

    let diff = 0;
    for (let i = 0; i < data1.length; i += 4) {
        diff += Math.abs(data1[i] - data2[i]);     // R
        diff += Math.abs(data1[i+1] - data2[i+1]); // G
        diff += Math.abs(data1[i+2] - data2[i+2]); // B
    }
    return diff / (width * height); // normalized difference
}

// Find closest poster
function findClosestPoster(canvas) {
    log("Scanning for closest poster...");
    let minDiff = Infinity;
    let bestPoster = null;

    for (const item of posterImages) {
        const diff = imageDifference(canvas, item.img);
        if (diff < minDiff) {
            minDiff = diff;
            bestPoster = item.poster;
        }
    }

    log(`Closest poster: ${bestPoster} (diff=${minDiff})`);
    return bestPoster;
}

// Scan poster button handler
async function scanPoster(video) {
    const canvas = captureImage(video);
    const posterNumber = findClosestPoster(canvas);
    if (posterNumber) {
        const box = posterMapping[posterNumber];
        log(`Poster Number: ${posterNumber}, Box: ${box}`);
        document.getElementById("result").innerText = `Poster Number: ${posterNumber}\nBox: ${box}`;
    } else {
        log("No matching poster found");
        document.getElementById("result").innerText = "No matching poster found.";
    }
}

// Initialize app
async function init() {
    await loadPosterMapping();
    await loadPosterImages();

    const video = document.getElementById("video");

    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
        .then(stream => {
            video.srcObject = stream;
            video.setAttribute("playsinline", true); // iOS fix
            video.play();
            log("Camera started");
        })
        .catch(err => {
            log("Camera error: " + err);
            alert("Camera access denied or not supported");
        });

    document.getElementById("scanBtn").addEventListener("click", () => scanPoster(video));
}

// Start
init();
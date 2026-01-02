/**
 * JavaScript Image Recognition Demo
 * Uses TensorFlow.js and MobileNet for browser-based classification
 */

// We store the model globally so we only load it once
let model = null;
let currentThreshold = 0.1;

document.addEventListener('DOMContentLoaded', function() {
    initializeModel();
    setupEventListeners();
});

// ========================================
// Model Initialization
// ========================================

async function initializeModel() {
    const statusEl = document.getElementById('modelStatus');
    
    try {
        // Load MobileNet - this downloads ~17MB on first run
        const startTime = performance.now();
        model = await mobilenet.load();
        const loadTime = ((performance.now() - startTime) / 1000).toFixed(1);
        
        // Update status to ready
        statusEl.className = 'status ready';
        statusEl.querySelector('.status-text').textContent = 
            `Model ready! (loaded in ${loadTime}s)`;
        
        console.log('MobileNet loaded successfully');
    } catch (error) {
        statusEl.className = 'status error';
        statusEl.querySelector('.status-text').textContent = 
            'Failed to load model. Check your connection.';
        console.error('Model loading error:', error);
    }
}

// ========================================
// Image Classification
// ========================================

async function classifyImage(imgElement) {
    if (!model) {
        alert('Model is still loading. Please wait.');
        return null;
    }
    
    const startTime = performance.now();
    const predictions = await model.classify(imgElement);
    const classifyTime = (performance.now() - startTime).toFixed(0);
    
    return { predictions, classifyTime };
}

// Filter predictions by confidence threshold
function filterPredictions(predictions, threshold) {
    return predictions.filter(function(p) {
        return p.probability >= threshold;
    });
}

// Display predictions in the results area
function displayResults(predictions, classifyTime, containerId) {
    const container = document.getElementById(containerId || 'results');
    const timeEl = document.getElementById('classifyTime');
    
    const filtered = filterPredictions(predictions, currentThreshold);
    
    if (filtered.length === 0) {
        container.innerHTML = '<p class="placeholder-text">No predictions above threshold</p>';
    } else {
        container.innerHTML = filtered.map(function(p) {
            const percent = (p.probability * 100).toFixed(1);
            const confidence = p.probability > 0.7 ? 'high' : p.probability > 0.4 ? 'medium' : 'low';
            
            return `
                <div class="prediction ${confidence}">
                    <span class="label">${p.className}</span>
                    <span class="confidence">${percent}%</span>
                </div>
            `;
        }).join('');
    }
    
    if (timeEl && classifyTime) {
        timeEl.textContent = `Classified in ${classifyTime}ms`;
    }
}

// ========================================
// Image Loading
// ========================================

// Load image from URL with CORS support
function loadImageFromUrl(url) {
    return new Promise(function(resolve, reject) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = function() { resolve(img); };
        img.onerror = function() { reject(new Error('Failed to load image')); };
        img.src = url;
    });
}

// Show preview and classify
async function previewAndClassify(imgSrc) {
    const previewImg = document.getElementById('previewImage');
    const placeholder = document.getElementById('previewPlaceholder');
    const results = document.getElementById('results');
    
    // Show loading state
    results.innerHTML = '<p class="placeholder-text loading-pulse">Classifying...</p>';
    
    try {
        // Load the image
        const img = await loadImageFromUrl(imgSrc);
        
        // Update preview
        previewImg.src = img.src;
        previewImg.style.display = 'block';
        placeholder.style.display = 'none';
        
        // Classify
        const result = await classifyImage(img);
        if (result) {
            displayResults(result.predictions, result.classifyTime);
        }
    } catch (error) {
        results.innerHTML = '<p class="placeholder-text">Error loading image. Check the URL.</p>';
        console.error(error);
    }
}

// Handle file upload
function handleFileUpload(file) {
    if (!file || !file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }
    
    const url = URL.createObjectURL(file);
    previewAndClassify(url);
}

// ========================================
// Event Listeners
// ========================================

function setupEventListeners() {
    // File input
    const fileInput = document.getElementById('fileInput');
    fileInput.addEventListener('change', function(e) {
        if (e.target.files[0]) {
            handleFileUpload(e.target.files[0]);
        }
    });
    
    // Drag and drop
    const dropZone = document.getElementById('dropZone');
    
    dropZone.addEventListener('dragover', function(e) {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });
    
    dropZone.addEventListener('dragleave', function() {
        dropZone.classList.remove('dragover');
    });
    
    dropZone.addEventListener('drop', function(e) {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file) handleFileUpload(file);
    });
    
    // Click on drop zone opens file picker
    dropZone.addEventListener('click', function(e) {
        if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'LABEL') {
            fileInput.click();
        }
    });
    
    // URL input
    const urlBtn = document.getElementById('urlBtn');
    const urlInput = document.getElementById('urlInput');
    
    urlBtn.addEventListener('click', function() {
        const url = urlInput.value.trim();
        if (url) previewAndClassify(url);
    });
    
    urlInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const url = urlInput.value.trim();
            if (url) previewAndClassify(url);
        }
    });
    
    // Sample images
    const sampleThumbs = document.querySelectorAll('.sample-thumb');
    sampleThumbs.forEach(function(thumb) {
        thumb.addEventListener('click', function() {
            // Remove selected class from all
            sampleThumbs.forEach(function(t) { t.classList.remove('selected'); });
            // Add to clicked one
            this.classList.add('selected');
            // Classify the full-size image
            const fullUrl = this.dataset.full;
            previewAndClassify(fullUrl);
        });
    });
    
    // Confidence threshold slider
    const thresholdSlider = document.getElementById('thresholdSlider');
    const thresholdValue = document.getElementById('thresholdValue');
    
    thresholdSlider.addEventListener('input', function() {
        currentThreshold = this.value / 100;
        thresholdValue.textContent = this.value + '%';
        
        // Re-filter current results if we have any
        const resultsEl = document.getElementById('results');
        if (resultsEl.querySelector('.prediction')) {
            // We need to re-classify to apply the new threshold
            const previewImg = document.getElementById('previewImage');
            if (previewImg.src) {
                classifyImage(previewImg).then(function(result) {
                    if (result) displayResults(result.predictions, result.classifyTime);
                });
            }
        }
    });
    
    // Transform comparison buttons
    const transformBtns = document.querySelectorAll('.classify-transform');
    transformBtns.forEach(function(btn) {
        btn.addEventListener('click', async function() {
            const targetId = this.dataset.target;
            const img = document.getElementById(targetId);
            const resultsDiv = this.parentElement.querySelector('.transform-results');
            
            resultsDiv.innerHTML = '<span class="loading-pulse">Classifying...</span>';
            
            try {
                const result = await classifyImage(img);
                if (result && result.predictions.length > 0) {
                    const top = result.predictions[0];
                    resultsDiv.innerHTML = `
                        <div class="result-item">
                            <strong>${top.className}</strong><br>
                            ${(top.probability * 100).toFixed(1)}% confidence
                        </div>
                    `;
                }
            } catch (error) {
                resultsDiv.innerHTML = '<span>Error</span>';
            }
        });
    });
    
    // Webcam controls
    setupWebcam();
    
    // Batch classification
    const runBatchBtn = document.getElementById('runBatch');
    runBatchBtn.addEventListener('click', runBatchClassification);
}

// ========================================
// Webcam Classification
// ========================================

let webcamStream = null;

function setupWebcam() {
    const startBtn = document.getElementById('startWebcam');
    const captureBtn = document.getElementById('captureFrame');
    const stopBtn = document.getElementById('stopWebcam');
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('webcamCanvas');
    const results = document.getElementById('webcamResults');
    
    startBtn.addEventListener('click', async function() {
        try {
            webcamStream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            video.srcObject = webcamStream;
            
            startBtn.disabled = true;
            captureBtn.disabled = false;
            stopBtn.disabled = false;
        } catch (error) {
            alert('Could not access webcam. Please grant permission.');
            console.error(error);
        }
    });
    
    captureBtn.addEventListener('click', async function() {
        // Set canvas size to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Draw current frame to canvas
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        
        // Classify the canvas directly
        results.innerHTML = '<p class="loading-pulse">Classifying...</p>';
        
        try {
            const result = await classifyImage(canvas);
            if (result) {
                const filtered = filterPredictions(result.predictions, 0.1);
                results.innerHTML = filtered.slice(0, 3).map(function(p) {
                    return `
                        <div class="prediction">
                            <span class="label">${p.className}</span>
                            <span class="confidence">${(p.probability * 100).toFixed(1)}%</span>
                        </div>
                    `;
                }).join('');
            }
        } catch (error) {
            results.innerHTML = '<p>Classification failed</p>';
        }
    });
    
    stopBtn.addEventListener('click', function() {
        if (webcamStream) {
            webcamStream.getTracks().forEach(function(track) {
                track.stop();
            });
            webcamStream = null;
        }
        video.srcObject = null;
        
        startBtn.disabled = false;
        captureBtn.disabled = true;
        stopBtn.disabled = true;
        results.innerHTML = '<p class="placeholder-text">Capture a frame to classify</p>';
    });
}

// ========================================
// Batch Classification
// ========================================

async function runBatchClassification() {
    const batchItems = document.querySelectorAll('.batch-item');
    
    for (const item of batchItems) {
        const img = item.querySelector('img');
        const resultDiv = item.querySelector('.batch-result');
        
        resultDiv.innerHTML = '<span class="loading-pulse">Analyzing...</span>';
        resultDiv.className = 'batch-result loading';
        
        try {
            const result = await classifyImage(img);
            if (result && result.predictions.length > 0) {
                const top = result.predictions[0];
                resultDiv.innerHTML = `
                    <strong>${top.className}</strong><br>
                    <small>${(top.probability * 100).toFixed(1)}%</small>
                `;
                resultDiv.className = 'batch-result';
            }
        } catch (error) {
            resultDiv.innerHTML = 'Error';
            resultDiv.className = 'batch-result';
        }
    }
}

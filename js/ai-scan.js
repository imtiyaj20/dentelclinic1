document.addEventListener('DOMContentLoaded', () => {

    const fileInput = document.getElementById('image-upload');
    const uploadArea = document.getElementById('upload-area');
    const scannerView = document.getElementById('scanner-view');
    const previewImage = document.getElementById('preview-image');
    const resultsArea = document.getElementById('results-area');

    // Handle Drag & Drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary-dark)';
        uploadArea.style.background = 'var(--primary-light)';
    });

    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary-color)';
        uploadArea.style.background = 'var(--glass-bg)';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    });

    // Handle Click Upload
    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    });

    function processFile(file) {
        if (!file.type.match('image.*')) {
            alert('Please upload a valid image file (JPG, PNG).');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            // Set image preview
            previewImage.src = e.target.result;

            // Switch UI
            uploadArea.style.display = 'none';
            scannerView.style.display = 'block';

            // Simulate AI Analysis Delay (3.5 seconds for dramatic effect)
            setTimeout(() => {
                showResults();
            }, 3500);
        };
        reader.readAsDataURL(file);
    }

    function showResults() {
        // Hide Scanner
        scannerView.style.display = 'none';

        // Show Results Area
        resultsArea.style.display = 'block';

        // Animate metrics based on random realistic "Analysis"
        // This simulates a Vision API/Tensorflow model output for educational purposes

        const metrics = [
            { id: 'symmetry', score: getRandomInt(80, 98) },
            { id: 'visibility', score: getRandomInt(75, 95) },
            { id: 'gum', score: getRandomInt(60, 90) },
            { id: 'jaw', score: getRandomInt(70, 96) }
        ];

        metrics.forEach(metric => {
            setTimeout(() => {
                document.getElementById(`bar-${metric.id}`).style.width = `${metric.score}%`;
                animateValue(`val-${metric.id}`, 0, metric.score, 1000);

                // Color coding based on score
                const bar = document.getElementById(`bar-${metric.id}`);
                if (metric.score > 85) {
                    bar.style.background = 'var(--success)';
                } else if (metric.score > 70) {
                    bar.style.background = 'var(--primary-color)';
                } else {
                    bar.style.background = 'var(--warning)';
                }
            }, 300); // slight delay so the DOM renders the 0% before transitioning
        });
    }

    function getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function animateValue(id, start, end, duration) {
        const obj = document.getElementById(id);
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start) + '%';
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
});

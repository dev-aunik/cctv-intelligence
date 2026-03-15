// charts.js -> Initialize Chart.js analytics

// Total faces chart
const ctxFaces = document.getElementById('total-faces-chart').getContext('2d');
window.facesChart = new Chart(ctxFaces, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{ label: 'Faces Detected', data: [], borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.2)', fill: true, tension: 0.4 }]
    },
    options: {
        animation: false,
        scales: {
            y: { beginAtZero: true, suggestedMax: 5 }
        }
    }
});

// Demographics chart
const ctxDemo = document.getElementById('demographics-chart').getContext('2d');
window.demoChart = new Chart(ctxDemo, {
    type: 'pie',
    data: {
        labels: ['Male', 'Female', 'Unknown'],
        datasets: [{ data: [0, 0, 0], backgroundColor: ['#3b82f6', '#ec4899', '#6b7280'] }]
    }
});

// Objects chart
const ctxObjects = document.getElementById('objects-chart').getContext('2d');
window.objectsChart = new Chart(ctxObjects, {
    type: 'bar',
    data: {
        labels: ['Cars', 'Persons', 'Bicycles'],
        datasets: [{ label: 'Count', data: [0, 0, 0], backgroundColor: '#8b5cf6' }]
    },
    options: {
        scales: {
            y: { beginAtZero: true, suggestedMax: 10 }
        }
    }
});

// Helper function to update faces chart over time
window.updateAnalytics = function(faceCount, objects) {
    const now = new Date().toLocaleTimeString('en-US', { hour12: false, hour: "numeric", minute: "numeric", second: "numeric" });
    
    // Line Chart (Faces over time)
    if(window.facesChart.data.labels.length > 20) {
        window.facesChart.data.labels.shift();
        window.facesChart.data.datasets[0].data.shift();
    }
    window.facesChart.data.labels.push(now);
    window.facesChart.data.datasets[0].data.push(faceCount);
    window.facesChart.update();

    // Randomize demo chart slightly if we see a face to simulate AI processing
    if (faceCount > 0) {
        window.demoChart.data.datasets[0].data = [Math.floor(Math.random()*10), Math.floor(Math.random()*10), faceCount];
        window.demoChart.update();
    }

    // Objects Chart
    window.objectsChart.data.datasets[0].data = [objects.cars, objects.persons, objects.bicycles];
    window.objectsChart.update();
};

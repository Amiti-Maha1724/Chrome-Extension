// Simple charting library for basic functionality
class SimpleChart {
    constructor(canvasId, type) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.type = type;
        this.data = [];
        this.labels = [];
    }
    
    drawPieChart(data, labels, colors) {
        const total = data.reduce((sum, value) => sum + value, 0);
        let startAngle = 0;
        
        data.forEach((value, index) => {
            const sliceAngle = (value / total) * 2 * Math.PI;
            
            this.ctx.beginPath();
            this.ctx.moveTo(this.canvas.width/2, this.canvas.height/2);
            this.ctx.arc(this.canvas.width/2, this.canvas.height/2, 
                        Math.min(this.canvas.width, this.canvas.height)/2 - 10,
                        startAngle, startAngle + sliceAngle);
            this.ctx.closePath();
            
            this.ctx.fillStyle = colors[index] || this.getColor(index);
            this.ctx.fill();
            
            startAngle += sliceAngle;
        });
    }
    
    drawLineChart(data, labels) {
        const padding = 40;
        const width = this.canvas.width - padding * 2;
        const height = this.canvas.height - padding * 2;
        const maxValue = Math.max(...data);
        
        this.ctx.strokeStyle = '#3498db';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        
        data.forEach((value, index) => {
            const x = padding + (index / (data.length - 1)) * width;
            const y = this.canvas.height - padding - (value / maxValue) * height;
            
            if (index === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        });
        
        this.ctx.stroke();
    }
    
    getColor(index) {
        const colors = ['#2ecc71', '#e74c3c', '#3498db', '#f39c12', '#9b59b6'];
        return colors[index % colors.length];
    }
}
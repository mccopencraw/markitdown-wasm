import { DocumentConverter } from './converter.js';

// Initialize the app
class MarkItDownApp {
    constructor() {
        this.converter = new DocumentConverter();
        this.files = [];
        this.convertedResults = [];
        this.currentMode = 'single';
    }

    init() {
        this.setupEventListeners();
        console.log('MarkItDown WASM App initialized');
    }

    setupEventListeners() {
        const dropZone = document.getElementById('dropZone');
        const fileInput = document.getElementById('fileInput');

        // Mode toggle
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setMode(e.target.textContent.toLowerCase().includes('batch') ? 'batch' : 'single');
            });
        });

        // Drop zone events
        dropZone?.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = '#00d4ff';
        });

        dropZone?.addEventListener('dragleave', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'rgba(124, 58, 237, 0.5)';
        });

        dropZone?.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.style.borderColor = 'rgba(124, 58, 237, 0.5)';
            this.handleFiles(e.dataTransfer.files);
        });

        fileInput?.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });
    }

    setMode(mode) {
        this.currentMode = mode;
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.textContent.toLowerCase().includes(mode));
        });
        document.getElementById('fileInput').multiple = mode === 'batch';
    }

    async handleFiles(fileList) {
        for (const file of fileList) {
            if (this.isSupported(file.name)) {
                this.files.push(file);
            } else {
                this.showStatus(`Unsupported file: ${file.name}`, 'error');
            }
        }
        this.updateFilesList();
    }

    isSupported(filename) {
        const ext = '.' + filename.split('.').pop().toLowerCase();
        const supported = ['.pdf','.docx','.doc','.txt','.html','.md','.rst','.epub','.fb2','.odt','.pptx','.xlsx','.csv','.json','.xml'];
        return supported.includes(ext);
    }

    formatSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    getFileIcon(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const icons = {
            'pdf': '📕', 'docx': '📘', 'doc': '📘', 'txt': '📄',
            'html': '🌐', 'md': '📝', 'rst': '📝', 'epub': '📚',
            'fb2': '📚', 'odt': '📘', 'pptx': '📊', 'xlsx': '📊',
            'csv': '📊', 'json': '📋', 'xml': '📋'
        };
        return icons[ext] || '📄';
    }

    updateFilesList() {
        const container = document.getElementById('filesContainer');
        const listSection = document.getElementById('filesList');

        if (this.files.length === 0) {
            listSection.style.display = 'none';
            return;
        }

        listSection.style.display = 'block';
        container.innerHTML = this.files.map((file, i) => `
            <div class="file-item">
                <div class="file-info">
                    <span class="file-icon">${this.getFileIcon(file.name)}</span>
                    <div>
                        <div class="file-name">${file.name}</div>
                        <div class="file-size">${this.formatSize(file.size)}</div>
                    </div>
                </div>
                <div>
                    <button class="btn btn-secondary" onclick="app.convertFile(${i})">Convert</button>
                    <button class="btn" style="background: #ef4444;" onclick="app.removeFile(${i})">✕</button>
                </div>
            </div>
        `).join('');
    }

    removeFile(i) {
        this.files.splice(i, 1);
        this.updateFilesList();
    }

    clearAll() {
        this.files = [];
        this.updateFilesList();
    }

    async convertFile(i) {
        const file = this.files[i];
        this.showStatus(`Converting ${file.name}...`, 'info');

        try {
            const result = await this.converter.convert(file);
            this.convertedResults.push(result);
            this.showStatus(`✓ ${file.name} converted successfully!`, 'success');
            this.updateOutputTabs();
            this.showOutput(this.convertedResults.length - 1);
        } catch (error) {
            this.showStatus(`Error converting ${file.name}: ${error.message}`, 'error');
        }
    }

    async convertAll() {
        for (let i = 0; i < this.files.length; i++) {
            await this.convertFile(i);
        }
    }

    updateOutputTabs() {
        const tabs = document.getElementById('outputTabs');
        tabs.innerHTML = this.convertedResults.map((result, i) => `
            <button class="tab-btn ${i === this.convertedResults.length - 1 ? 'active' : ''}"
                    onclick="app.showOutput(${i})">${result.filename}</button>
        `).join('');
        document.getElementById('outputSection').style.display = 'block';
    }

    showOutput(i) {
        document.getElementById('markdownOutput').textContent = this.convertedResults[i].content;
        document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
            btn.classList.toggle('active', idx === i);
        });
    }

    copyAll() {
        const all = this.convertedResults.map(r => `# ${r.filename}\n\n${r.content}`).join('\n\n---\n\n');
        navigator.clipboard.writeText(all);
        this.showStatus('All markdown copied to clipboard!', 'success');
    }

    async downloadAll() {
        if (this.convertedResults.length === 0) {
            this.showStatus('No converted files to download', 'error');
            return;
        }

        for (const result of this.convertedResults) {
            const blob = new Blob([result.content], { type: 'text/markdown' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = result.filename;
            a.click();
            URL.revokeObjectURL(url);
        }
        this.showStatus('Downloading files...', 'success');
    }

    clearOutput() {
        this.convertedResults = [];
        document.getElementById('outputSection').style.display = 'none';
        document.getElementById('outputTabs').innerHTML = '';
        document.getElementById('markdownOutput').textContent = '';
    }

    showStatus(message, type) {
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
}

// Initialize on load
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new MarkItDownApp();
    app.init();
});

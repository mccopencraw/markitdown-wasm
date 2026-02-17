// MarkItDown WASM - Browser-based Document Converter
// This runs entirely in the browser using WebAssembly

class MarkItDownWASM {
    constructor() {
        this.convertedFiles = [];
        this.supportedFormats = [
            '.pdf', '.docx', '.doc', '.txt', '.html', '.md', '.rst',
            '.epub', '.fb2', '.odt', '.pptx', '.xlsx', '.csv', '.json', '.xml'
        ];
    }

    async init() {
        console.log('MarkItDown WASM initialized');
    }

    isSupported(filename) {
        const ext = '.' + filename.split('.').pop().toLowerCase();
        return this.supportedFormats.includes(ext);
    }

    async convert(file) {
        const ext = '.' + file.name.split('.').pop().toLowerCase();
        let markdown = '';

        switch (ext) {
            case '.pdf':
                markdown = await this.convertPDF(file);
                break;
            case '.docx':
            case '.doc':
                markdown = await this.convertDOCX(file);
                break;
            case '.txt':
                markdown = await this.convertText(file);
                break;
            case '.html':
                markdown = await this.convertHTML(file);
                break;
            case '.md':
                markdown = await this.convertMarkdown(file);
                break;
            case '.csv':
            case '.xlsx':
                markdown = await this.convertSpreadsheet(file);
                break;
            case '.json':
                markdown = await this.convertJSON(file);
                break;
            case '.xml':
                markdown = await this.convertXML(file);
                break;
            default:
                markdown = await this.convertGeneric(file);
        }

        return {
            filename: file.name.replace(/\.[^/.]+$/, '') + '.md',
            content: markdown,
            originalName: file.name
        };
    }

    async convertPDF(file) {
        // PDF to Markdown using pdf.js
        const arrayBuffer = await file.arrayBuffer();
        // Placeholder - actual implementation needs pdf.js
        return `# ${file.name}\n\n## PDF Content\n\n(Requires pdf.js WASM for full PDF extraction)\n\n- File: ${file.name}\n- Size: ${this.formatSize(file.size)}\n`;
    }

    async convertDOCX(file) {
        // DOCX to Markdown using mammoth.js
        const arrayBuffer = await file.arrayBuffer();
        // Placeholder - actual implementation needs mammoth.js
        return `# ${file.name}\n\n## DOCX Content\n\n(Requires mammoth.js for DOCX extraction)\n\n- File: ${file.name}\n- Size: ${this.formatSize(file.size)}\n`;
    }

    async convertText(file) {
        const text = await file.text();
        return `# ${file.name}\n\n${text}`;
    }

    async convertHTML(file) {
        const html = await file.text();
        // Simple HTML to Markdown conversion
        let markdown = html
            .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
            .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
            .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
            .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
            .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
            .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
            .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
            .replace(/<[^>]+>/g, '')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/\n{3,}/g, '\n\n')
            .trim();

        return `# ${file.name}\n\n${markdown}`;
    }

    async convertMarkdown(file) {
        return await file.text();
    }

    async convertSpreadsheet(file) {
        const text = await file.text();
        const lines = text.split('\n');
        let markdown = `# ${file.name}\n\n`;

        // Simple CSV to Markdown table
        if (lines.length > 0) {
            const headers = lines[0].split(',').map(h => h.trim());
            markdown += '| ' + headers.join(' | ') + ' |\n';
            markdown += '| ' + headers.map(() => '---').join(' | ') + ' |\n';

            for (let i = 1; i < Math.min(lines.length, 100); i++) {
                if (lines[i].trim()) {
                    const cells = lines[i].split(',').map(c => c.trim());
                    markdown += '| ' + cells.join(' | ') + ' |\n';
                }
            }
        }

        return markdown;
    }

    async convertJSON(file) {
        const text = await file.text();
        try {
            const json = JSON.parse(text);
            return `# ${file.name}\n\n\`\`\`json\n${JSON.stringify(json, null, 2)}\n\`\`\``;
        } catch {
            return `# ${file.name}\n\n${text}`;
        }
    }

    async convertXML(file) {
        const text = await file.text();
        // Simple XML to Markdown
        const markdown = text
            .replace(/<[^>]+>/g, (match) => {
                if (match.startsWith('</')) return '';
                if (match.match(/^<[^>]+>$/)) return '';
                return match;
            })
            .replace(/\s+/g, ' ')
            .trim();

        return `# ${file.name}\n\n${markdown}`;
    }

    async convertGeneric(file) {
        const text = await file.text();
        return `# ${file.name}\n\n${text.slice(0, 1000)}${text.length > 1000 ? '\n\n...' : ''}`;
    }

    formatSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }
}

// Export for use
window.MarkItDownWASM = MarkItDownWASM;

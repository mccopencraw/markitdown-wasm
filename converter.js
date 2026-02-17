// Document Converter Module
// Handles conversion of various document formats to Markdown

export class DocumentConverter {
    constructor() {
        this.supportedFormats = [
            '.pdf', '.docx', '.doc', '.txt', '.html', '.md', '.rst',
            '.epub', '.fb2', '.odt', '.pptx', '.xlsx', '.csv', '.json', '.xml'
        ];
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
            case '.rst':
                markdown = await this.convertRST(file);
                break;
            case '.epub':
            case '.fb2':
                markdown = await this.convertEPUB(file);
                break;
            case '.pptx':
                markdown = await this.convertPPTX(file);
                break;
            case '.odt':
                markdown = await this.convertODT(file);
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
        // PDF conversion using pdf-lib and pdf.js
        try {
            const arrayBuffer = await file.arrayBuffer();
            // Simplified PDF text extraction
            // For full PDF support, integrate pdf.js WASM
            const text = await this.extractPDFText(arrayBuffer);
            return this.formatAsMarkdown(file.name, text);
        } catch (error) {
            return this.fallbackConversion(file, 'PDF');
        }
    }

    async extractPDFText(arrayBuffer) {
        // Placeholder for pdf.js integration
        // In production, use pdf.js Worker to parse PDF structure
        return `PDF content extraction requires pdf.js WASM library.
For full PDF support, this app integrates with:
- pdf.js for text extraction
- pdf-lib for PDF manipulation`;
    }

    async convertDOCX(file) {
        // DOCX conversion using mammoth.js
        try {
            const arrayBuffer = await file.arrayBuffer();
            // Simplified - mammoth.js integration needed
            return this.fallbackConversion(file, 'DOCX');
        } catch (error) {
            return this.fallbackConversion(file, 'DOCX');
        }
    }

    async convertText(file) {
        const text = await file.text();
        return this.formatAsMarkdown(file.name, text);
    }

    async convertHTML(file) {
        const html = await file.text();
        return this.htmlToMarkdown(file.name, html);
    }

    async convertMarkdown(file) {
        return await file.text();
    }

    async convertSpreadsheet(file) {
        const text = await file.text();
        return this.tableToMarkdown(file.name, text);
    }

    async convertJSON(file) {
        const text = await file.text();
        try {
            const json = JSON.parse(text);
            return this.jsonToMarkdown(file.name, json);
        } catch {
            return this.formatAsMarkdown(file.name, text);
        }
    }

    async convertXML(file) {
        const text = await file.text();
        return this.xmlToMarkdown(file.name, text);
    }

    async convertRST(file) {
        const text = await file.text();
        return this.formatAsMarkdown(file.name, text);
    }

    async convertEPUB(file) {
        return this.fallbackConversion(file, 'EPUB/FB2');
    }

    async convertPPTX(file) {
        return this.fallbackConversion(file, 'PPTX');
    }

    async convertODT(file) {
        return this.fallbackConversion(file, 'ODT');
    }

    async convertGeneric(file) {
        const text = await file.text();
        return this.formatAsMarkdown(file.name, text.slice(0, 5000));
    }

    fallbackConversion(file, format) {
        return `# ${file.name}\n\n## ${format} Document\n\nThis file type requires server-side processing for full conversion.\n\n**File Info:**\n- Name: ${file.name}\n- Size: ${this.formatSize(file.size)}\n- Type: ${format}\n\n**For full conversion, use:**\n- Server-side MarkItDown (Python)\n- Cloudflare Workers with Python runtime\n- Pyodide WASM with dependencies`;
    }

    formatAsMarkdown(filename, content) {
        const lines = content.split('\n');
        const cleanedLines = lines.filter(line => line.trim());
        const content_text = cleanedLines.join('\n').trim();

        return `# ${filename}\n\n${content_text}`;
    }

    htmlToMarkdown(filename, html) {
        let markdown = html;

        // Headers
        markdown = markdown.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n');
        markdown = markdown.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n');
        markdown = markdown.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n');
        markdown = markdown.replace(/<h4[^>]*>(.*?)<\/h4>/gi, '#### $1\n\n');
        markdown = markdown.replace(/<h5[^>]*>(.*?)<\/h5>/gi, '##### $1\n\n');
        markdown = markdown.replace(/<h6[^>]*>(.*?)<\/h6>/gi, '###### $1\n\n');

        // Text formatting
        markdown = markdown.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
        markdown = markdown.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');
        markdown = markdown.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
        markdown = markdown.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');
        markdown = markdown.replace(/<u[^>]*>(.*?)<\/u>/gi, '<u>$1</u>');
        markdown = markdown.replace(/<s[^>]*>(.*?)<\/s>/gi, '~~$1~~');
        markdown = markdown.replace(/<strike[^>]*>(.*?)<\/strike>/gi, '~~$1~~');

        // Links and images
        markdown = markdown.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)');
        markdown = markdown.replace(/<img[^>]*src="([^"]*)"[^>]*\/?>/gi, '![Image]($1)');
        markdown = markdown.replace(/<img[^>]*alt="([^"]*)"[^>]*src="([^"]*)"[^>]*\/?>/gi, '![$1]($2)');

        // Lists
        markdown = markdown.replace(/<ul[^>]*>/gi, '\n');
        markdown = markdown.replace(/<\/ul>/gi, '\n');
        markdown = markdown.replace(/<ol[^>]*>/gi, '\n');
        markdown = markdown.replace(/<\/ol>/gi, '\n');
        markdown = markdown.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n');

        // Numbered lists (basic)
        markdown = markdown.replace(/<li[^>]*>(.*?)<\/li>/gim, (match, p1) => {
            return `- ${p1.trim()}\n`;
        });

        // Paragraphs and line breaks
        markdown = markdown.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n');
        markdown = markdown.replace(/<br\s*\/?>/gi, '\n');
        markdown = markdown.replace(/<hr\s*\/?>/gi, '\n---\n\n');

        // Code
        markdown = markdown.replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`');
        markdown = markdown.replace(/<pre[^>]*>(.*?)<\/pre>/gis, '```\n$1\n```\n');
        markdown = markdown.replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gis, '> $1\n');

        // Tables (basic)
        markdown = markdown.replace(/<table[^>]*>/gi, '\n');
        markdown = markdown.replace(/<\/table>/gi, '\n');
        markdown = markdown.replace(/<tr[^>]*>/gi, '| ');
        markdown = markdown.replace(/<\/tr>/gi, ' |\n');
        markdown = markdown.replace(/<th[^>]*>(.*?)<\/th>/gi, '$1 |');
        markdown = markdown.replace(/<td[^>]*>(.*?)<\/td>/gi, '$1 |');

        // Remove remaining HTML tags
        markdown = markdown.replace(/<[^>]+>/g, '');

        // HTML entities
        markdown = markdown.replace(/&nbsp;/g, ' ');
        markdown = markdown.replace(/&amp;/g, '&');
        markdown = markdown.replace(/&lt;/g, '<');
        markdown = markdown.replace(/&gt;/g, '>');
        markdown = markdown.replace(/&quot;/g, '"');
        markdown = markdown.replace(/&#39;/g, "'");

        // Clean up
        markdown = markdown.replace(/\n{3,}/g, '\n\n');
        markdown = markdown.replace(/^[ \t]+/gm, '');
        markdown = markdown.trim();

        return `# ${filename}\n\n${markdown}`;
    }

    tableToMarkdown(filename, content) {
        const lines = content.split('\n').filter(l => l.trim());
        if (lines.length === 0) return `# ${filename}\n\n(empty)`;

        let markdown = `# ${filename}\n\n`;

        // Detect delimiter
        const delimiter = lines[0].includes(',') ? ',' : '\t';

        // Parse CSV/TSV
        const rows = lines.map(line => {
            if (delimiter === ',') {
                // Handle quoted values
                const result = [];
                let current = '';
                let inQuotes = false;
                for (const char of line) {
                    if (char === '"') {
                        inQuotes = !inQuotes;
                    } else if (char === delimiter && !inQuotes) {
                        result.push(current.trim());
                        current = '';
                    } else {
                        current += char;
                    }
                }
                result.push(current.trim());
                return result;
            }
            return line.split(delimiter).map(c => c.trim());
        });

        if (rows.length > 0) {
            const headers = rows[0];
            markdown += '| ' + headers.join(' | ') + ' |\n';
            markdown += '| ' + headers.map(() => '---').join(' | ') + ' |\n';

            for (let i = 1; i < Math.min(rows.length, 1000); i++) {
                markdown += '| ' + rows[i].join(' | ') + ' |\n';
            }
        }

        return markdown;
    }

    jsonToMarkdown(filename, json) {
        const formatted = JSON.stringify(json, null, 2);
        return `# ${filename}\n\n\`\`\`json\n${formatted}\n\`\`\``;
    }

    xmlToMarkdown(filename, xml) {
        // Basic XML to readable format
        let markdown = xml
            .replace(/<!--[\s\S]*?-->/g, '\n')
            .replace(/<\?xml[^>]*\?>/g, '')
            .replace(/<[^>]+>/g, (match) => {
                if (match.startsWith('</')) return '';
                if (match.startsWith('<')) return '';
                if (match.match(/^<[^>]+\/>$/)) return '';
                return match;
            })
            .replace(/\s+/g, ' ')
            .trim();

        return `# ${filename}\n\n${markdown}`;
    }

    formatSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }
}

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);

        // CORS headers
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        };

        // Handle CORS preflight
        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        // API endpoints
        if (url.pathname === '/convert' && request.method === 'POST') {
            return await handleConvert(request, corsHeaders);
        }

        if (url.pathname === '/health') {
            return new Response(JSON.stringify({ status: 'ok' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        // Serve static files from /assets
        if (url.pathname.startsWith('/assets/')) {
            return await env.ASSETS.fetch(request);
        }

        // SPA fallback - serve index.html for all other routes
        return await env.ASSETS.fetch(new URL('/', request.url).toString());
    }
};

async function handleConvert(request, corsHeaders) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file) {
            return new Response(JSON.stringify({ error: 'No file provided' }), {
                status: 400,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        const fileName = file.name;
        const fileContent = await file.arrayBuffer();
        const fileType = fileName.split('.').pop().toLowerCase();

        // Convert based on file type
        let markdown = '';

        switch (fileType) {
            case 'pdf':
                markdown = await convertPDF(fileContent, fileName);
                break;
            case 'docx':
                markdown = await convertDOCX(fileContent, fileName);
                break;
            case 'txt':
            case 'md':
            case 'rst':
                markdown = new TextDecoder().decode(fileContent);
                break;
            case 'html':
                markdown = convertHTML(fileName, new TextDecoder().decode(fileContent));
                break;
            case 'csv':
            case 'xlsx':
                markdown = convertTable(fileName, new TextDecoder().decode(fileContent));
                break;
            case 'json':
                markdown = convertJSON(fileName, new TextDecoder().decode(fileContent));
                break;
            case 'xml':
                markdown = convertXML(fileName, new TextDecoder().decode(fileContent));
                break;
            default:
                markdown = new TextDecoder().decode(fileContent);
        }

        return new Response(JSON.stringify({
            success: true,
            filename: fileName.replace(/\.[^/.]+$/, '') + '.md',
            markdown: markdown
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        return new Response(JSON.stringify({
            error: error.message
        }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
}

// Placeholder converters - in production, use proper libraries
async function convertPDF(content, filename) {
    // In production, use pdfplumber or similar
    return `# ${filename}\n\nPDF content requires server-side processing.\n\nFor full PDF support, integrate:\n- pdfplumber\n- PyMuPDF (fitz)\n- pdf.js WASM`;
}

async function convertDOCX(content, filename) {
    // In production, use python-docx
    return `# ${filename}\n\nDOCX content requires server-side processing.\n\nFor full DOCX support, integrate:\n- python-docx\n- mammoth.js (browser)`;
}

function convertHTML(filename, html) {
    let markdown = html;

    // Headers
    markdown = markdown.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n');
    markdown = markdown.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n');
    markdown = markdown.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n');

    // Text formatting
    markdown = markdown.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
    markdown = markdown.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');
    markdown = markdown.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
    markdown = markdown.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');

    // Links
    markdown = markdown.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)');

    // Lists
    markdown = markdown.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n');

    // Paragraphs
    markdown = markdown.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n');
    markdown = markdown.replace(/<br\s*\/?>/gi, '\n');

    // Remove tags
    markdown = markdown.replace(/<[^>]+>/g, '');

    // Entities
    markdown = markdown.replace(/&nbsp;/g, ' ');
    markdown = markdown.replace(/&amp;/g, '&');
    markdown = markdown.replace(/&lt;/g, '<');
    markdown = markdown.replace(/&gt;/g, '>');

    // Clean up
    markdown = markdown.replace(/\n{3,}/g, '\n\n').trim();

    return `# ${filename}\n\n${markdown}`;
}

function convertTable(filename, content) {
    const lines = content.split('\n').filter(l => l.trim());
    let markdown = `# ${filename}\n\n`;

    if (lines.length > 0) {
        const delimiter = lines[0].includes(',') ? ',' : '\t';
        const headers = lines[0].split(delimiter).map(h => h.trim());

        markdown += '| ' + headers.join(' | ') + ' |\n';
        markdown += '| ' + headers.map(() => '---').join(' | ') + ' |\n';

        for (let i = 1; i < Math.min(lines.length, 1000); i++) {
            markdown += '| ' + lines[i].split(delimiter).map(c => c.trim()).join(' | ') + ' |\n';
        }
    }

    return markdown;
}

function convertJSON(filename, content) {
    try {
        const json = JSON.parse(content);
        return `# ${filename}\n\n\`\`\`json\n${JSON.stringify(json, null, 2)}\n\`\`\``;
    } catch {
        return `# ${filename}\n\n${content}`;
    }
}

function convertXML(filename, content) {
    let result = content
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<\?xml[^>]*\?>/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    return `# ${filename}\n\n${result}`;
}

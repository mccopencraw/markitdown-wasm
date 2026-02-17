export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file) {
            return new Response(JSON.stringify({ error: 'No file provided' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const fileName = file.name;
        const fileContent = await file.arrayBuffer();
        const fileType = fileName.split('.').pop().toLowerCase();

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
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

async function convertPDF(content, filename) {
    return `# ${filename}\n\nPDF content extraction.\n\nServer-side PDF processing available with PyMuPDF or pdf.js.`;
}

async function convertDOCX(content, filename) {
    return `# ${filename}\n\nDOCX content extraction.\n\nServer-side DOCX processing available with python-docx.`;
}

function convertHTML(filename, html) {
    let md = html
        .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
        .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
        .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
        .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
        .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
        .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
        .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
        .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

    return `# ${filename}\n\n${md}`;
}

function convertTable(filename, content) {
    const lines = content.split('\n').filter(l => l.trim());
    let md = `# ${filename}\n\n`;

    if (lines.length > 0) {
        const delimiter = lines[0].includes(',') ? ',' : '\t';
        const headers = lines[0].split(delimiter).map(h => h.trim());

        md += '| ' + headers.join(' | ') + ' |\n';
        md += '| ' + headers.map(() => '---').join(' | ') + ' |\n';

        for (let i = 1; i < Math.min(lines.length, 1000); i++) {
            md += '| ' + lines[i].split(delimiter).map(c => c.trim()).join(' | ') + ' |\n';
        }
    }

    return md;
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

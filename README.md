# MarkItDown WASM - Browser-Based Document Converter

A web application that converts documents to Markdown directly in the browser, deployable to Cloudflare Pages.

## Features

- 📄 **Single & Batch Upload** - Convert one file or multiple files at once
- 🌐 **Browser-Only Processing** - No server required for most formats
- 📑 **Supported Formats**:
  - PDF, DOCX, DOC
  - TXT, HTML, Markdown
  - CSV, XLSX, JSON, XML
  - RST, EPUB, FB2, ODT, PPTX

## Deployment to Cloudflare Pages

### Prerequisites

1. Cloudflare account
2. Wrangler CLI installed: `npm install -g wrangler`
3. Cloudflare API token with Pages permissions

### Deployment Steps

```bash
# Navigate to project directory
cd ~/opencoder/markitdown-wasm

# Login to Cloudflare
wrangler login

# Deploy to Cloudflare Pages
npx wrangler pages deploy . --project-name=markitdown-wasm
```

### Using Wrangler.toml

```bash
# Create wrangler.toml
cat > wrangler.toml << 'EOF'
name = "markitdown-wasm"
compatibility_date = "2024-01-01"

[build]
command = "echo 'Static site - no build required'"

[site]
bucket = "./"
EOF

# Deploy
npx wrangler pages deploy . --project-name=markitdown-wasm
```

## Local Development

```bash
# Using Python http.server
cd ~/opencoder/markitdown-wasm
python3 -m http.server 8000

# Using Cloudflare Pages Functions locally
npx wrangler pages dev .
```

## Project Structure

```
markitdown-wasm/
├── index.html              # Main web application
├── app.js                   # Application logic
├── converter.js             # Document conversion module
├── worker.js                # Cloudflare Worker (optional)
├── functions/
│   └── api/
│       └── convert.js       # Pages Functions API endpoint
├── wrangler.toml           # Cloudflare configuration
└── README.md               # This file
```

## Environment Variables

None required for basic functionality.

For enhanced PDF/DOCX support, consider:
- Cloudflare Worker with Python runtime
- External API integration
- Browser-based libraries (pdf.js, mammoth.js)

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Limitations

- PDF and DOCX full-text extraction requires additional libraries
- Large files (>10MB) may be slow in browser
- Some complex formatting may not convert perfectly

## Future Enhancements

- [ ] Full PDF text extraction with pdf.js WASM
- [ ] DOCX support with mammoth.js
- [ ] Drag-and-drop ZIP download
- [ ] Preview before conversion
- [ ] Custom output formatting options

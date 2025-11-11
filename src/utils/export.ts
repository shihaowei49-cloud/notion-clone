import { Page, Block } from '../types';

/**
 * Convert a block to Markdown format
 */
function blockToMarkdown(block: Block, allPages: Record<string, Page>): string {
  const indent = '  '.repeat(block.indentLevel || 0);

  switch (block.type) {
    case 'h1':
      return `${indent}# ${block.content}\n\n`;

    case 'h2':
      return `${indent}## ${block.content}\n\n`;

    case 'h3':
      return `${indent}### ${block.content}\n\n`;

    case 'paragraph':
      return `${indent}${block.content}\n\n`;

    case 'bulleted-list':
      return `${indent}- ${block.content}\n`;

    case 'numbered-list':
      return `${indent}1. ${block.content}\n`;

    case 'todo':
      const checkbox = block.checked ? '[x]' : '[ ]';
      return `${indent}- ${checkbox} ${block.content}\n`;

    case 'toggle':
      return `${indent}<details>\n${indent}  <summary>${block.content}</summary>\n${indent}</details>\n\n`;

    case 'code':
      const language = block.language || '';
      return `${indent}\`\`\`${language}\n${block.content}\n${indent}\`\`\`\n\n`;

    case 'quote':
      return `${indent}> ${block.content}\n\n`;

    case 'callout':
      const icon = block.calloutIcon || '💡';
      return `${indent}> ${icon} **${block.calloutStyle?.toUpperCase() || 'INFO'}**: ${block.content}\n\n`;

    case 'divider':
      return `${indent}---\n\n`;

    case 'image':
      const alt = block.imageData?.alt || 'image';
      const src = block.imageData?.src || '';
      return `${indent}![${alt}](${src})\n\n`;

    case 'table':
      if (!block.tableData) return '';

      const { columns, rows } = block.tableData;
      let table = '';

      // Header
      table += '| ' + columns.map(col => col.name).join(' | ') + ' |\n';
      table += '| ' + columns.map(() => '---').join(' | ') + ' |\n';

      // Rows
      rows.forEach(row => {
        table += '| ' + columns.map(col => {
          const value = row.cells[col.id];
          if (value === undefined || value === null) return '';
          if (typeof value === 'boolean') return value ? '✓' : '';
          if (Array.isArray(value)) return value.join(', ');
          return String(value);
        }).join(' | ') + ' |\n';
      });

      return table + '\n';

    case 'page':
      if (block.pageId && allPages[block.pageId]) {
        const linkedPage = allPages[block.pageId];
        return `${indent}[📄 ${linkedPage.title}](#${linkedPage.id})\n\n`;
      }
      return '';

    default:
      return `${indent}${block.content}\n\n`;
  }
}

/**
 * Export page to Markdown
 */
export function exportToMarkdown(page: Page, allPages: Record<string, Page>): string {
  let markdown = '';

  // Title
  markdown += `# ${page.title}\n\n`;

  // Metadata
  if (page.icon) {
    markdown += `Icon: ${page.icon}\n\n`;
  }

  markdown += `Created: ${new Date(page.createdAt).toLocaleString()}\n`;
  markdown += `Updated: ${new Date(page.updatedAt).toLocaleString()}\n\n`;
  markdown += `---\n\n`;

  // Blocks
  page.blocks.forEach(block => {
    markdown += blockToMarkdown(block, allPages);
  });

  return markdown;
}

/**
 * Export page to HTML
 */
export function exportToHTML(page: Page, allPages: Record<string, Page>): string {
  const escapeHtml = (text: string) => {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(page.title)}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
      color: #37352F;
    }
    h1 { font-size: 2.5em; margin-bottom: 0.5em; }
    h2 { font-size: 1.875em; margin-top: 1.5em; }
    h3 { font-size: 1.5em; margin-top: 1.25em; }
    .metadata { color: #787774; font-size: 0.875em; margin-bottom: 2em; }
    code {
      background: #F5F5F5;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Monaco', 'Courier New', monospace;
    }
    pre {
      background: #F5F5F5;
      padding: 16px;
      border-radius: 6px;
      overflow-x: auto;
    }
    pre code { background: none; padding: 0; }
    blockquote {
      border-left: 3px solid #E0E0E0;
      padding-left: 16px;
      margin-left: 0;
      color: #787774;
    }
    .callout {
      padding: 12px 16px;
      border-radius: 6px;
      margin: 1em 0;
    }
    .callout-info { background: #E3F2FD; }
    .callout-warning { background: #FFF3E0; }
    .callout-error { background: #FFEBEE; }
    .callout-success { background: #E8F5E9; }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 1em 0;
    }
    th, td {
      border: 1px solid #E0E0E0;
      padding: 8px 12px;
      text-align: left;
    }
    th { background: #F5F5F5; font-weight: 600; }
    img { max-width: 100%; height: auto; }
    ul, ol { padding-left: 2em; }
    hr { border: none; border-top: 1px solid #E0E0E0; margin: 2em 0; }
  </style>
</head>
<body>
  <h1>${page.icon || ''} ${escapeHtml(page.title)}</h1>
  <div class="metadata">
    <div>Created: ${new Date(page.createdAt).toLocaleString()}</div>
    <div>Updated: ${new Date(page.updatedAt).toLocaleString()}</div>
  </div>
  <hr>
`;

  page.blocks.forEach(block => {
    const indent = block.indentLevel ? `style="margin-left: ${(block.indentLevel || 0) * 2}em;"` : '';

    switch (block.type) {
      case 'h1':
        html += `  <h1 ${indent}>${escapeHtml(block.content)}</h1>\n`;
        break;
      case 'h2':
        html += `  <h2 ${indent}>${escapeHtml(block.content)}</h2>\n`;
        break;
      case 'h3':
        html += `  <h3 ${indent}>${escapeHtml(block.content)}</h3>\n`;
        break;
      case 'paragraph':
        html += `  <p ${indent}>${escapeHtml(block.content)}</p>\n`;
        break;
      case 'bulleted-list':
        html += `  <ul><li ${indent}>${escapeHtml(block.content)}</li></ul>\n`;
        break;
      case 'numbered-list':
        html += `  <ol><li ${indent}>${escapeHtml(block.content)}</li></ol>\n`;
        break;
      case 'todo':
        const checked = block.checked ? 'checked' : '';
        html += `  <div ${indent}><input type="checkbox" ${checked} disabled> ${escapeHtml(block.content)}</div>\n`;
        break;
      case 'code':
        html += `  <pre ${indent}><code>${escapeHtml(block.content)}</code></pre>\n`;
        break;
      case 'quote':
        html += `  <blockquote ${indent}>${escapeHtml(block.content)}</blockquote>\n`;
        break;
      case 'callout':
        const calloutClass = `callout-${block.calloutStyle || 'info'}`;
        html += `  <div class="callout ${calloutClass}" ${indent}>${block.calloutIcon || '💡'} ${escapeHtml(block.content)}</div>\n`;
        break;
      case 'divider':
        html += `  <hr ${indent}>\n`;
        break;
      case 'image':
        if (block.imageData?.src) {
          html += `  <img src="${escapeHtml(block.imageData.src)}" alt="${escapeHtml(block.imageData.alt || '')}" ${indent}>\n`;
        }
        break;
    }
  });

  html += `</body>
</html>`;

  return html;
}

/**
 * Export page to JSON
 */
export function exportToJSON(page: Page): string {
  return JSON.stringify(page, null, 2);
}

/**
 * Download content as file
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export page in specified format
 */
export function exportPage(page: Page, allPages: Record<string, Page>, format: 'markdown' | 'html' | 'json') {
  const safeName = page.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'untitled';

  switch (format) {
    case 'markdown':
      const markdown = exportToMarkdown(page, allPages);
      downloadFile(markdown, `${safeName}.md`, 'text/markdown');
      break;

    case 'html':
      const html = exportToHTML(page, allPages);
      downloadFile(html, `${safeName}.html`, 'text/html');
      break;

    case 'json':
      const json = exportToJSON(page);
      downloadFile(json, `${safeName}.json`, 'application/json');
      break;
  }
}

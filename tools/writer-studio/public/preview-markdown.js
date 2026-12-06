export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function extractLocalImageName(rawPath = '') {
  const cleaned = String(rawPath || '')
    .trim()
    .replace(/^<|>$/g, '');
  const match = cleaned.match(/^(?:\.\/)?images\/([^/?#\\]+)$/);
  if (!match) return '';
  let decoded;
  try {
    decoded = decodeURIComponent(match[1]);
  } catch {
    return '';
  }
  if (!decoded || decoded === '.' || decoded === '..' || /[/\\]/.test(decoded)) {
    return '';
  }
  return decoded;
}

function renderResolvedImage({
  alt,
  title,
  rawSrc,
  resolveImage,
  inline = false,
  caption = '',
  source = '',
}) {
  const localName = extractLocalImageName(rawSrc);
  const resolved = localName ? resolveImage?.(localName) : null;
  const altText = alt || localName || '图片';
  const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';

  if (localName && resolved?.status === 'ready' && resolved.dataUrl) {
    if (inline) {
      return `<img class="md-inline-img" src="${escapeHtml(resolved.dataUrl)}" alt="${escapeHtml(
        altText
      )}"${titleAttr} />`;
    }
    const captionText = caption || alt;
    return `<figure class="md-figure"><img src="${escapeHtml(resolved.dataUrl)}" alt="${escapeHtml(
      altText
    )}"${titleAttr} />${
      captionText || source
        ? `<figcaption>${escapeHtml(captionText)}${
            source ? `<span class="mdx-figure-source">${escapeHtml(source)}</span>` : ''
          }</figcaption>`
        : ''
    }</figure>`;
  }

  if (localName && resolved?.status === 'missing') {
    if (inline) {
      return `<span class="md-inline-img-missing">[图片未找到：${escapeHtml(localName)}]</span>`;
    }
    return `<figure class="mdx-figure md-figure-missing"><div class="mdx-figure-box"><span aria-hidden="true">⚠</span><small>图片未找到：${escapeHtml(
      localName
    )}</small></div>${
      caption || alt ? `<figcaption>${escapeHtml(caption || alt)}</figcaption>` : ''
    }</figure>`;
  }

  if (localName) {
    if (inline) {
      return `<span class="md-inline-img-loading">[载入图片：${escapeHtml(localName)}]</span>`;
    }
    return `<figure class="mdx-figure"><div class="mdx-figure-box"><span aria-hidden="true">🖼</span><small>正在载入：${escapeHtml(
      localName
    )}</small></div>${
      caption || alt ? `<figcaption>${escapeHtml(caption || alt)}</figcaption>` : ''
    }</figure>`;
  }

  if (/^https?:\/\//i.test(rawSrc)) {
    if (inline) {
      return `<span class="md-inline-img-missing">[外部图片：${escapeHtml(altText)}]</span>`;
    }
    return `<figure class="mdx-figure"><div class="mdx-figure-box"><span aria-hidden="true">🖼</span><small>外部图片（本地预览不发起外网请求）</small></div><figcaption>${escapeHtml(
      altText
    )}<span class="mdx-figure-source">${escapeHtml(rawSrc)}</span></figcaption></figure>`;
  }

  if (inline) {
    return `<span class="md-inline-img-missing">[未支持的图片路径：${escapeHtml(rawSrc)}]</span>`;
  }
  return `<figure class="mdx-figure"><div class="mdx-figure-box"><span aria-hidden="true">🖼</span><small>未支持的图片路径：${escapeHtml(
    rawSrc
  )}</small></div></figure>`;
}

export function inlineMarkdown(value, options = {}) {
  const { resolveImage, allowLineBreak = false } = options;
  const tokens = [];
  const stash = (html) => {
    const id = `@@WS_TOKEN_${tokens.length}@@`;
    tokens.push(html);
    return id;
  };

  let text = String(value || '');

  text = text.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${escapeHtml(code)}</code>`));

  text = text.replace(/!\[([^\]]*)]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, alt, rawSrc, title = '') =>
    stash(renderResolvedImage({ alt, title, rawSrc, resolveImage, inline: true }))
  );

  text = text.replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) =>
    stash(
      `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`
    )
  );

  if (allowLineBreak) {
    text = text.replace(/<br\s*\/?>/gi, () => stash('<br />'));
  }

  let html = escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');

  html = html.replace(/@@WS_TOKEN_(\d+)@@/g, (_, index) => tokens[Number(index)] || '');
  return html;
}

function parseComponentAttributes(tagText) {
  const attributes = {};
  for (const match of tagText.matchAll(/(\w+)=(?:\{([^}]*)\}|"([^"]*)"|'([^']*)')/g)) {
    attributes[match[1]] = (match[2] ?? match[3] ?? match[4] ?? '').trim();
  }
  return attributes;
}

function componentPlaceholder(tagText, imageImports, resolveImage) {
  const attributes = parseComponentAttributes(tagText);
  const name = tagText.match(/^<([A-Z][\w.]*)/)?.[1] || 'MDX 组件';
  const caption = [attributes.alt, attributes.caption].filter(Boolean).join(' · ');
  const source = attributes.source
    ? attributes.sourceUrl
      ? `${attributes.source}：${attributes.sourceUrl}`
      : attributes.source
    : '';

  if (name === 'ArticleImage' && attributes.src) {
    const importedPath = imageImports.get(attributes.src) || attributes.src;
    if (extractLocalImageName(importedPath)) {
      return renderResolvedImage({
        alt: attributes.alt || '',
        rawSrc: importedPath,
        resolveImage,
        inline: false,
        caption: attributes.caption || attributes.alt || '',
        source,
      });
    }
  }

  return `<figure class="mdx-figure"><div class="mdx-figure-box"><span aria-hidden="true">🖼</span><small>${escapeHtml(
    name
  )} · 站点渲染时显示</small></div>${
    caption || source
      ? `<figcaption>${escapeHtml(caption)}${
          source ? `<span class="mdx-figure-source">${escapeHtml(source)}</span>` : ''
        }</figcaption>`
      : ''
  }</figure>`;
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((cell) => cell.trim());
}

function parseTableSeparator(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return null;
  const cells = splitTableRow(trimmed);
  if (!cells.length || !cells.every((cell) => /^:?-{3,}:?$/.test(cell))) return null;
  return cells.map((cell) => {
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });
}

function renderTable(headerCells, alignments, bodyRows, resolveImage) {
  const alignAttr = (index) => {
    const align = alignments[index] || 'left';
    return align === 'left' ? '' : ` style="text-align:${align}"`;
  };
  const headHtml = `<thead><tr>${headerCells
    .map(
      (cell, index) =>
        `<th${alignAttr(index)}>${inlineMarkdown(cell, {
          resolveImage,
          allowLineBreak: true,
        })}</th>`
    )
    .join('')}</tr></thead>`;
  const bodyHtml = bodyRows.length
    ? `<tbody>${bodyRows
        .map(
          (row) =>
            `<tr>${headerCells
              .map(
                (_, index) =>
                  `<td${alignAttr(index)}>${inlineMarkdown(row[index] || '', {
                    resolveImage,
                    allowLineBreak: true,
                  })}</td>`
              )
              .join('')}</tr>`
        )
        .join('')}</tbody>`
    : '';
  return `<div class="md-table-wrap"><table>${headHtml}${bodyHtml}</table></div>`;
}

export function markdownToHtml(source, stripFrontmatter = true, options = {}) {
  const { resolveImage } = options;
  const body = stripFrontmatter ? source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '') : source;
  const lines = body.split(/\r?\n/);
  const output = [];
  const imports = [];
  const imageImports = new Map();
  let paragraph = [];
  let list = null;
  let rawBlock = [];
  let rawDepth = 0;
  let componentLines = null;
  let inFence = false;

  const flushParagraph = () => {
    if (paragraph.length) {
      output.push(`<p>${inlineMarkdown(paragraph.join(' '), { resolveImage })}</p>`);
    }
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    output.push(
      `<${list.type}>${list.items
        .map((item) => `<li>${inlineMarkdown(item, { resolveImage })}</li>`)
        .join('')}</${list.type}>`
    );
    list = null;
  };
  const flushRaw = () => {
    if (!rawBlock.length) return;
    output.push(
      `<div class="mdx-note"><strong>未渲染的 MDX/HTML</strong><pre>${escapeHtml(
        rawBlock.join('\n')
      )}</pre></div>`
    );
    rawBlock = [];
    rawDepth = 0;
  };
  const flushComponent = () => {
    if (!componentLines) return;
    const tagText = componentLines.join('\n');
    componentLines = null;
    if (/<\/[A-Z]/.test(tagText)) {
      rawBlock.push(tagText);
      flushRaw();
    } else {
      output.push(componentPlaceholder(tagText, imageImports, resolveImage));
    }
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmed = line.trim();
    if (/^(```|~~~)/.test(trimmed)) inFence = !inFence;
    if (inFence) {
      flushParagraph();
      flushList();
      paragraph.push(trimmed);
      continue;
    }
    if (componentLines) {
      componentLines.push(line);
      if (/\/>\s*$/.test(trimmed)) flushComponent();
      continue;
    }
    if (/^import\s\S/.test(trimmed)) {
      imports.push(trimmed);
      const imageImport = trimmed.match(
        /^import\s+([A-Za-z_$][\w$]*)\s+from\s+['"](\.\/images\/[^'"]+)['"]\s*;?$/
      );
      if (imageImport) imageImports.set(imageImport[1], imageImport[2]);
      continue;
    }
    if (/^<[A-Z][\w.]*[^>]*\/>\s*$/.test(trimmed)) {
      flushParagraph();
      flushList();
      output.push(componentPlaceholder(trimmed, imageImports, resolveImage));
      continue;
    }
    if (/^<[A-Z][\w.]*/.test(trimmed)) {
      flushParagraph();
      flushList();
      componentLines = [line];
      if (/\/>\s*$/.test(trimmed)) flushComponent();
      continue;
    }
    if (rawDepth > 0 || /^<\/?[a-z]/.test(trimmed)) {
      flushParagraph();
      flushList();
      rawBlock.push(line);
      rawDepth += (trimmed.match(/<[A-Za-z][^>]*>/g) || []).length;
      rawDepth -= (trimmed.match(/<\/[A-Za-z][^>]*>/g) || []).length;
      if (rawDepth <= 0 && /<\/[A-Za-z][^>]*>/.test(trimmed)) flushRaw();
      continue;
    }
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }
    if (/^---+$/.test(trimmed)) {
      flushParagraph();
      flushList();
      output.push('<hr>');
      continue;
    }
    const standaloneImage = trimmed.match(/^!\[([^\]]*)]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (standaloneImage) {
      flushParagraph();
      flushList();
      output.push(
        renderResolvedImage({
          alt: standaloneImage[1],
          rawSrc: standaloneImage[2],
          title: standaloneImage[3] || '',
          resolveImage,
          inline: false,
        })
      );
      continue;
    }
    const heading = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      output.push(`<h${level}>${inlineMarkdown(heading[2], { resolveImage })}</h${level}>`);
      continue;
    }
    if (trimmed.includes('|') && index + 1 < lines.length) {
      const alignments = parseTableSeparator(lines[index + 1]);
      if (alignments) {
        flushParagraph();
        flushList();
        const headerCells = splitTableRow(trimmed);
        const bodyRows = [];
        index += 2;
        while (index < lines.length) {
          const rowLine = lines[index].trim();
          if (!rowLine || !rowLine.includes('|')) {
            index -= 1;
            break;
          }
          bodyRows.push(splitTableRow(rowLine));
          index += 1;
        }
        output.push(renderTable(headerCells, alignments, bodyRows, resolveImage));
        continue;
      }
    }
    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    const ordered = trimmed.match(/^\d+\.\s+(.+)$/);
    if (bullet || ordered) {
      flushParagraph();
      const type = bullet ? 'ul' : 'ol';
      if (list && list.type !== type) flushList();
      list ||= { type, items: [] };
      list.items.push((bullet || ordered)[1]);
      continue;
    }
    const quote = trimmed.match(/^>\s*(.+)$/);
    if (quote) {
      flushParagraph();
      flushList();
      output.push(`<blockquote>${inlineMarkdown(quote[1], { resolveImage })}</blockquote>`);
      continue;
    }
    paragraph.push(trimmed);
  }
  flushParagraph();
  flushList();
  flushComponent();
  flushRaw();
  const importNote = imports.length
    ? `<div class="mdx-imports">MDX 导入 × ${imports.length}（站点构建时生效，不显示在正文）</div>`
    : '';
  return `${importNote}${output.join('\n')}`;
}

# Markdown to PDF Renderer

Render large Markdown documents to PDF with a browser-based pipeline that preserves HTML/CSS styling, uses Open Sans, and keeps wide tables from running off the page.

This project exists for cases where `pandoc input.md -o output.pdf` is not good enough. Instead of relying on Pandoc's default PDF route, this repo uses:

**Pandoc -> standalone HTML -> Chromium headless -> PDF**

That approach is a better fit for Markdown documents like the attached reference, which include long tables, inline code, a manual table of contents, and a layout that depends on HTML/CSS-style rendering rather than LaTeX defaults. :contentReference[oaicite:0]{index=0} :contentReference[oaicite:1]{index=1}

---

## Why this exists

The source Markdown and reference PDF show a few important requirements:

- Open Sans-style body text
- strong heading hierarchy
- blue underlined links
- gray inline code styling
- full-width tables
- wrapped long values, especially in the `Variant Path` column
- no table content running off the right edge of the page

The attached Markdown contains the structure, and the attached PDF shows the desired output characteristics. :contentReference[oaicite:2]{index=2} :contentReference[oaicite:3]{index=3}

A browser renderer is a much better fit for this than Pandoc's direct PDF output.

---

## What this repo does

This containerized renderer:

1. converts Markdown to standalone HTML with Pandoc
2. applies a fixed CSS stylesheet
3. opens the HTML in headless Chromium
4. prints it to PDF using browser-quality layout

The result is stable, scriptable, and CI-friendly.

---

## Font behavior

This project uses **Open Sans** for the primary document text.

That works because:

- the container installs `fonts-open-sans`
- the stylesheet puts `"Open Sans"` first in the `font-family` stack
- Chromium uses the first available matching font

Example CSS:

```css
body, h1, h2, h3, h4, h5, h6, table, th, td {
  font-family: "Open Sans", "Segoe UI", Arial, sans-serif;
}

# Executing on Windows
To run the conversion process from PowerShell on Windows the command is as follows:
```bash
docker run --rm `
  --mount "type=bind,source=$((Get-Location).Path),target=/work" `
  -w /work `
  md-to-pdf-chrome `
  inbound_markdown_to_convert.md `
  outbound_pdffile.pdf
  ```
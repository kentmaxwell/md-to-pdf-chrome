const { chromium } = require("playwright-core");
const { execFileSync } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");

async function main() {
  const input = process.argv[2];
  if (!input) {
    console.error("Usage: node render.js <input.md> [output.pdf] [css]");
    process.exit(1);
  }

  const output = process.argv[3] || input.replace(/\.md$/i, ".pdf");
  const css = process.argv[4] || "/app/markdown-default-style.css";

  const inputAbs = path.resolve(input);
  const outputAbs = path.resolve(output);

  if (!fs.existsSync(inputAbs)) {
    console.error(`Input file not found: ${inputAbs}`);
    process.exit(1);
  }

  const baseName = path.basename(inputAbs, path.extname(inputAbs));
  const title = baseName;

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "md-render-"));
  const html = path.join(tempDir, `${baseName}.html`);

  try {
    execFileSync(
      "pandoc",
      [
        inputAbs,
        "-f", "gfm+pipe_tables",
        "-t", "html5",
        "--standalone",
        "--metadata", `title=${title}`,
        `--css=${css}`,
        "-o", html
      ],
      { stdio: "inherit" }
    );

    const browser = await chromium.launch({
      headless: true,
      executablePath: "/usr/bin/chromium",
      args: ["--no-sandbox", "--disable-dev-shm-usage"]
    });

    const page = await browser.newPage();
    await page.goto(`file://${html}`, { waitUntil: "load" });

    await page.evaluate(() => {
      document.querySelectorAll("table").forEach((table) => {
        const headerCells = table.querySelectorAll("thead tr th");
        const firstBodyRow = table.querySelector("tr");
        const cols = headerCells.length
          ? headerCells.length
          : firstBodyRow
            ? firstBodyRow.children.length
            : 0;
        if (cols > 0) {
          table.classList.add(`cols-${cols}`);
        }
      });
    });

    const mermaidCount = await page.evaluate(() => {
      const blocks = document.querySelectorAll(
        'pre.mermaid, pre.language-mermaid, pre > code.language-mermaid, pre > code.mermaid'
      );
      let count = 0;
      blocks.forEach((node) => {
        const pre = node.tagName === "PRE" ? node : node.parentElement;
        if (!pre || pre.dataset.mermaidProcessed) return;
        pre.dataset.mermaidProcessed = "1";
        const div = document.createElement("div");
        div.className = "mermaid";
        div.textContent = pre.textContent;
        pre.replaceWith(div);
        count += 1;
      });
      return count;
    });

    if (mermaidCount > 0) {
      await page.addScriptTag({
        path: require.resolve("mermaid/dist/mermaid.min.js")
      });
      await page.evaluate(async () => {
        // eslint-disable-next-line no-undef
        mermaid.initialize({
          startOnLoad: false,
          theme: "default",
          fontSize: 12,
          flowchart: { useMaxWidth: true, htmlLabels: true },
          sequence: { useMaxWidth: true }
        });
        // eslint-disable-next-line no-undef
        await mermaid.run({ querySelector: ".mermaid" });
      });
    }

    await page.pdf({
      path: outputAbs,
      printBackground: true,
      preferCSSPageSize: true
    });

    await browser.close();
    console.log(`Created ${outputAbs}`);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
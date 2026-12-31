// Remark plugin: insert a section image before each H2 that has one on disk
// (src/assets/blog/<postSlug>/<heading-slug>.jpg + an entry in pexels.json).
// The image node uses a path relative to the Markdown file so Astro's image
// pipeline picks it up and optimizes it like any other Markdown image.
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';

const libDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(libDir, '..', '..');
let pexels = {};
try {
  pexels = JSON.parse(readFileSync(join(projectRoot, 'src/content/pexels.json'), 'utf8'));
} catch {
  pexels = {};
}

function imageSlugFor(filePath) {
  const base = basename(filePath).replace(/\.mdx?$/, '');
  if (base === 'plumber-running-toilet') return 'plumber-for-running-toilet';
  return base.replace(/-v[23]$/, '');
}

function headingText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(headingText).join('');
}

// Older image files were named with a legacy slugifier (collapses "--" to "-").
// Try every slug variant and keep the one that exists on disk.
function candidateSlugs(text, slugger) {
  const github = slugger.slug(text);
  const legacy = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
  return [...new Set([github, github.replace(/-+/g, '-'), legacy])];
}

export default function sectionImages() {
  return (tree, file) => {
    const filePath = file.history[0] ?? '';
    if (!filePath) return;
    const imageSlug = imageSlugFor(filePath);
    const sections = pexels[imageSlug];
    if (!sections) return;

    const slugger = new GithubSlugger();

    const visit = (parent) => {
      if (!parent?.children) return;
      for (let i = 0; i < parent.children.length; i++) {
        const node = parent.children[i];
        if (node.type === 'heading' && node.depth === 2) {
          const text = headingText(node).trim();
          // Register the heading with the slugger either way, so duplicate
          // headings get the same -1/-2 suffixes Astro assigns them.
          const candidates = candidateSlugs(text, slugger);
          if (!/^frequently asked$/i.test(text) && !/^still stuck/i.test(text)) {
            const match = candidates.find(
              (candidate) =>
                sections[candidate] &&
                existsSync(join(projectRoot, 'src/assets/blog', imageSlug, `${candidate}.jpg`)),
            );
            if (match) {
              parent.children.splice(i, 0, {
                type: 'image',
                url: `../../assets/blog/${imageSlug}/${match}.jpg`,
                alt: sections[match].alt ?? text,
                title: null,
              });
              i++;
            }
          }
          continue;
        }
        visit(node);
      }
    };

    visit(tree);
  };
}

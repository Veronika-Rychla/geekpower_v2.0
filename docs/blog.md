---
title: Blog, Markdown editor and images
summary: Blog posts and the public JSON API, the shared Markdown editor, and Cloudinary image uploads.
related: [mdx-and-quizzes, organizations, courses-and-lessons, image-cleanup]
code:
  [
    app/blog/,
    app/api/blog/,
    components/blog/editor/,
    components/blog/markdown/,
    components/markdown-editor/,
    lib/md-theme/,
    lib/cloudinary/,
    lib/blog.ts,
    app/markdown.css,
  ]
---

# Blog, Markdown editor and images

## Posts

Posts are Markdown in `blog_posts.message`, written in the full-page editor (`/blog/new`, `/blog/[guid]/edit`, `components/blog/editor/`).

- A bare YouTube URL in its own paragraph becomes an embed.
- A single newline is a line break (remark-breaks).

## The public website

The public JSON API in `app/api/blog/` serves the main org's posts to the separate public website. The website renders them with a copy of `components/blog/markdown/` + `lib/mdx/remark-callouts.ts` + `app/markdown.css`, so **keep that renderer self-contained and change both sites together**.

## Markdown editor

`components/markdown-editor/` (toolbar, textarea with Cloudinary image upload, write/preview tabs) is shared by the blog and section (lesson and Extra) editors.

## Markdown colors

Rendered Markdown (lessons, Extras, blog, inside `.prose`) colors each element on its own: headings `#` to `####`, links, bold, italic, inline code, quotes, list bullets and `==highlight==`. The colors are `--md-*` variables in `app/markdown.css`: "spectrum" (hues picked around the Iris accent, none orange, which marks admin-only UI) on a dark ground and "daylight" on a light one. The rules there are unlayered so they beat the typography plugin's `prose` colors; anything under `.not-prose` keeps the UI colors.

The palette button at the right end of the editor toolbar (`components/markdown-editor/md-theme-picker/`) opens a picker with 15 presets for the dark Iris ground (`lib/md-theme/presets/`) and a color per element. It opens under the toolbar, over the text, so the preview beside it stays visible and shows the colors live. Apply saves them in the `gp-md-theme` cookie (per browser) and an inline `<head>` script (`mdThemeScript`) applies them before first paint. Unlike the site theme picker it works in production too. The public website copies `app/markdown.css`, so it only gets the defaults.

## Images

Images (blog and lessons) are uploaded from the browser straight to Cloudinary, with parameters signed by the `createImageUpload(folder)` action (`lib/cloudinary/`). The Markdown stores the absolute Cloudinary URL. Blog and lesson folders need a teacher; the `bug-reports` folder takes screenshots from any student or teacher (see [bug-reports](bug-reports.md)). Images that end up unused are deleted by a daily job ([image-cleanup](image-cleanup.md)).

Needs `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`.

# Editing the homepage

Edit the HTML in `_pages/about.md`, `_pages/publications.html`, or
`_pages/experience.html`. The old `/contact/` address still works for existing
links. The shared layout is in `_layouts/home.html`. Styles and behavior live
in `assets/css/home.css` and `assets/js/home.js`.

From the repository root, preview your changes with Python 3.9 or newer.

```sh
python3 tools/preview.py
```

Open http://127.0.0.1:4173/ and refresh after editing. Stop with Ctrl+C.
Pass `--port 4174` to use another port.

## Prepare the GitHub Pages files

```sh
python3 tools/preview.py --build
git diff --stat
```

This command rewrites the four static `index.html` files from the sources
above. Include both the source and generated files in your commit. The
GitHub Pages workflow copies the static files directly. Changes made only
to a generated file will be lost the next time you run `--build`.

## Export a standalone preview

```sh
python3 tools/export_preview.py /absolute/path/to/preview-folder
```

Open the exported `index.html` in a browser. Local navigation uses relative
links. Styles, scripts and the portrait are embedded for offline viewing.
External links still require an internet connection.

These tools use only Python's standard library. They support this site's
HTML and template fields. They do not run Jekyll, commit, or publish.

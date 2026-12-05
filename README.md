# sergicaelles.com

Personal academic website for Sergi Caelles, built with Jekyll and hosted on GitHub Pages.

## Updating Content

All site content is driven by YAML files in `_data/` and metadata in `_config.yml`:

- `_config.yml` — Name, role, social handles, and obfuscated email.
- `_data/about.yml` — Biography paragraphs and career highlights.
- `_data/latest_news.yml` — Chronological news entries.
- `_data/publications.yml` — Papers, links, optional thumbnails or editorial badges, and BibTeX entries.
- `_data/authors.yml` — Co-author names and profile URLs.
- `_data/projects.yml` — Side and hackathon projects.

Styles live directly in `assets/css/main.css` (Vanilla CSS with light/dark theme tokens) and client-side interactions in `assets/js/main.js`.

## Running Locally

```bash
bundle install
bundle exec jekyll serve
```

'use strict';
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { SOURCES, loadMirrors } = require('./download');

/**
 * Where downloads may come from: 'auto' (the official address, a mirror when it cannot be reached or crawls),
 * 'official' (never a mirror) or 'mirror' (mirrors first). Kept in the data folder, where the app's Models page reads and
 * changes the same file (backend/app/download_source.py); `fallback` is what this screen saved before there was a folder.
 */
const fileOf = (L) => path.join(L.data, 'download-source.txt');

function readSource(L, fallback) {
  let saved = '';
  try { saved = fs.readFileSync(fileOf(L), 'utf8').trim(); } catch { /* not chosen yet */ }
  return [saved, fallback, process.env.REMIQORA_DOWNLOAD_SOURCE].find((s) => SOURCES.includes(s)) || 'auto';
}

async function writeSource(L, source) {
  if (!SOURCES.includes(source)) throw new Error(`unknown download source ${source}`);
  await fsp.mkdir(L.data, { recursive: true });
  await fsp.writeFile(fileOf(L), source);
}

/** What the download steps get as ctx.downloads. */
const downloadOptions = (source, resources, chromiumFetch) => ({ source, mirrors: loadMirrors(resources.backend), chromiumFetch, probed: new Map() });

module.exports = { readSource, writeSource, downloadOptions };

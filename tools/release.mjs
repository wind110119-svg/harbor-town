// 依檔案內容更新 sw.js 的版本，讓手機知道有新版。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const sw = readFileSync('sw.js', 'utf8'), files = JSON.parse(sw.match(/FILES = (\[.*?\])/)[1].replaceAll("'", '"')).filter(f => f !== './');
const h = createHash('sha256'); for (const f of files) { if (!existsSync(f)) throw new Error('缺少檔案 ' + f); h.update(readFileSync(f)); }
const v = h.digest('hex').slice(0, 10); writeFileSync('sw.js', sw.replace(/VERSION = '.*?'/, `VERSION = '${v}'`)); console.log('版本', v);

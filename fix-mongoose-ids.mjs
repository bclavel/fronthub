#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = readdirSync(dirPath);

  files.forEach(file => {
    const filePath = join(dirPath, file);
    if (statSync(filePath).isDirectory()) {
      if (!file.startsWith('.') && file !== 'node_modules' && file !== '__tests__') {
        arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
      }
    } else if (file.endsWith('.ts') && !file.endsWith('.test.ts')) {
      arrayOfFiles.push(filePath);
    }
  });

  return arrayOfFiles;
}

const files = getAllFiles('src/app/api');
let totalReplacements = 0;

files.forEach(file => {
  let content = readFileSync(file, 'utf8');
  const original = content;

  // Replace ._id.toString() with String(._id)
  content = content.replace(/(\w+)\._id\.toString\(\)/g, 'String($1._id)');

  if (content !== original) {
    const count = (original.match(/(\w+)\._id\.toString\(\)/g) || []).length;
    console.log(`Fixed ${count} occurrences in ${file}`);
    totalReplacements += count;
    writeFileSync(file, content, 'utf8');
  }
});

console.log(`\nTotal replacements: ${totalReplacements} across ${files.length} files`);

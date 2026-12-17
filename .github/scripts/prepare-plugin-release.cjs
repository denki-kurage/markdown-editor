const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const plugin = path.join(root, 'packages/markdown-block-editor');
const destination = process.argv[2] && path.resolve(process.argv[2]);

function fail(message) {
	throw new Error(message);
}

function read(relativePath) {
	return fs.readFileSync(path.join(plugin, relativePath), 'utf8');
}

function capture(content, pattern, name) {
	const match = content.match(pattern);
	if (!match) fail(`Missing ${name}`);
	return match[1];
}

if (!destination || fs.existsSync(destination)) {
	fail('Provide a destination directory that does not already exist.');
}

const readme = read('README.txt');
const version = JSON.parse(read('package.json')).version;
const versions = {
	'README Stable tag': capture(readme, /^Stable tag:\s*(\S+)/m, 'Stable tag'),
	'PHP Version': capture(read('markdown-block-editor.php'), /^\s*\*\s*Version:\s*(\S+)/m, 'PHP Version'),
	'source block.json': JSON.parse(read('src/kurage/block.json')).version,
	'built block.json': JSON.parse(read('build/kurage/block.json')).version,
};
if (!/^\d+\.\d+\.\d+$/.test(version)) fail(`Invalid release version: ${version}`);
for (const [name, value] of Object.entries(versions)) {
	if (value !== version) fail(`${name}: expected ${version}, got ${value}`);
}
const changelog = readme.split(/^== Changelog ==\s*$/m)[1]?.split(/^== .+ ==\s*$/m)[0];
if (!changelog?.split('\n').some((line) => line.trim() === `= ${version} =`)) {
	fail(`Missing changelog for ${version}`);
}
if (process.env.GITHUB_EVENT_NAME === 'workflow_dispatch') {
	if (process.env.GITHUB_REF_TYPE !== 'tag') fail('Select a Git tag when running the release workflow.');
	const tag = process.env.GITHUB_REF_NAME;
	if (tag !== version && tag !== `v${version}`) fail(`Git tag ${tag} does not match ${version}`);
}

for (const item of [
	'README.txt', 'markdown-block-editor.php', 'schema.json', 'LICENSE.txt',
	'THIRD-PARTY-NOTICES.txt', 'build', 'front-themes', 'prismjs',
]) {
	fs.cpSync(path.join(plugin, item), path.join(destination, item), { recursive: true, errorOnExist: true });
}
for (const file of ['build/kurage/index.js', 'build/kurage/index.asset.php', 'build/vs/loader.js']) {
	if (!fs.statSync(path.join(destination, file)).isFile()) fail(`Missing release file: ${file}`);
}

const languageDir = path.join(destination, 'languages');
fs.mkdirSync(languageDir);
const catalogs = fs.readdirSync(path.join(plugin, 'languages'))
	.filter((name) => /^markdown-block-editor-[A-Za-z_]+\.po$/.test(name))
	.sort();
if (!catalogs.includes('markdown-block-editor-ja.po')) fail('Missing Japanese translation catalog.');
for (const catalog of catalogs) {
	const source = path.join(plugin, 'languages', catalog);
	const json = path.join(languageDir, catalog.replace(/\.po$/, '-mbe.json'));
	fs.copyFileSync(source, path.join(languageDir, catalog));
	execFileSync('pnpm', ['exec', 'po2json', source, json, '-f', 'jed1.x'], {
		cwd: root,
		stdio: 'inherit',
	});
	const data = JSON.parse(fs.readFileSync(json, 'utf8'));
	if (!data.locale_data?.messages) fail(`Invalid translation JSON: ${json}`);
}

const block = JSON.parse(read('build/kurage/block.json'));
for (const field of ['editorScript', 'script', 'viewScript', 'editorStyle', 'style', 'viewStyle']) {
	for (const reference of [block[field]].flat().filter((value) => typeof value === 'string' && value.startsWith('file:'))) {
		if (!fs.existsSync(path.resolve(destination, 'build/kurage', reference.slice(5)))) {
			console.warn(`::warning::block.json ${field} references a missing file: ${reference}`);
		}
	}
}
console.log(`Prepared ${destination}: version ${version}, ${catalogs.length} translation catalogs.`);

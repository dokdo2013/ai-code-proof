// quick smoke: fetch a public repo's commits and print AI trailer counts
const repo = process.argv[2] || 'dokdo2013/mcp-cost-audit';
const r = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=100`, {headers:{'Accept':'application/vnd.github+json','User-Agent':'ai-code-proof-test'}});
console.log('status', r.status, 'remaining', r.headers.get('x-ratelimit-remaining'));
if(!r.ok){process.exit(1)}
const commits = await r.json();
const re = /^(co-authored-by|authored-by|generated-by|assisted-by)\s*:\s*(.+)$/gim;
let hits=0;
for(const c of commits){ const m=(c.commit.message||'').match(re); if(m){hits++; console.log('HIT', c.commit.author.name, '|', m.join(' ; '));} }
console.log('commits', commits.length, 'hits', hits);

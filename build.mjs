// AI Code Proof — static site builder (single page + methodology).
import fs from 'node:fs';
import path from 'node:path';
const SITE = (process.argv.find(a => a.startsWith('--site=')) || '--site=https://aicode.haenu.com').split('=')[1];
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), 'dist');
const ADS = 'ca-pub-7503255255011124';
const INDEXNOW_KEY = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'indexnow-key.txt'), 'utf8').trim();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const TITLE = 'AI 코드 검증 — GitHub 저장소가 AI로 쓰였는지 커밋 증거로 확인 (무료)';
const DESC = 'GitHub 공개 저장소 주소만 넣으면 커밋 메시지의 AI 공동작성 서명(Co-Authored-By), AI 코딩 도구 설정 파일, AI 봇 작성자 흔적을 모아 0~100점 AI 흔적 리포트와 공유 배지를 만듭니다. 모든 분석은 브라우저 안에서, 서버 전송 없이.';

const FAQ = [
  ['AI가 쓴 코드인지 100% 정확하게 판별할 수 있나요?',
   '아니요. AI 작성 여부는 확률이 아니라 흔적으로만 알 수 있습니다. 이 도구는 커밋 메시지의 Co-Authored-By 서명, AI 코딩 도구가 남기는 설정 파일(.cursorrules, CLAUDE.md, .github/copilot-instructions.md 등), AI 봇이 작성자로 찍힌 커밋을 셉니다. 흔적이 없으면 "뚜렷한 AI 신호 없음"이라고 할 뿐, 사람이 썼다고 보증하지는 않습니다.'],
  ['무엇을 보고 점수를 매기나요?',
   '최근 커밋 100건의 메시지와 작성자·커미터 정보, 저장소 파일 트리의 AI 도구 설정 파일 존재 여부를 봅니다. AI 서명 비율이 높을수록, AI 봇이 커밋 작성자로 찍힐수록, AI 도구 설정 파일이 많을수록 점수가 올라갑니다. 점수는 0~100이고 A(뚜렷한 신호 없음)~D(AI 신호 강함) 등급으로 표시합니다.'],
  ['입력한 저장소 정보가 서버로 전송되나요?',
   '아니요. 이 페이지는 서버가 없고, 브라우저가 GitHub 공개 API(api.github.com)를 직접 호출해 받은 정보를 브라우저 안에서만 계산합니다. 입력한 토큰(선택)도 브라우저 밖으로 나가지 않습니다.'],
  ['비공개 저장소도 스캔할 수 있나요?',
   '선택 입력칸에 읽기 전용 GitHub 토큰을 넣으면 비공개 저장소도 스캔됩니다. 토큰은 저장하지 않고 브라우저 메모리에서만 씁니다. 토큰 없이 공개 저장소는 시간당 60회까지 무료로 스캔됩니다.'],
  ['받은 배지는 어디에 쓰나요?',
   'README, 랜딩 페이지, 투자·인수 실사 자료에 붙일 수 있는 SVG 배지입니다. "AI Code Proof: no AI signal 0/100"처럼 점수와 등급이 표시됩니다. 배지는 브라우저에서 즉시 만들어지며, 근거 목록은 화면에만 보입니다.'],
  ['AI 코드 감사(AI code audit) 서비스와 무엇이 다른가요?',
   '해외 유료 서비스(VerifyYourCode $99, Fluvius $1,900 등)는 사람이 직접 검토하거나 결정론적 룰 엔진으로 점수를 매깁니다. 이 도구는 공개 데이터(커밋·파일 트리)에서 누구나 확인할 수 있는 증거만 모아 무료로 먼저 보여 주는 1단계 무료 스캔입니다.']
];

const ld = [
  { '@context': 'https://schema.org', '@type': 'WebApplication', name: TITLE, description: DESC, url: SITE + '/', applicationCategory: 'DeveloperApplication', operatingSystem: 'Web', inLanguage: 'ko', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' } },
  { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'ko', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
];

const html = `<!doctype html>
<html lang="ko" data-theme="light">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(TITLE)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:url" content="${SITE}/">
<meta property="og:site_name" content="AI Code Proof">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(TITLE)}">
<meta name="twitter:description" content="${esc(DESC)}">
<meta name="twitter:image" content="${SITE}/og-image.png">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🔎</text></svg>">
<link rel="stylesheet" href="/tokens.css">
<link rel="stylesheet" href="/style.css">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}" crossorigin="anonymous"></script>
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
<script src="/app.js" defer></script>
</head>
<body>
<header><div class="wrap hrow"><a class="brand" href="/">AI Code Proof <span>· AI 흔적 검증</span></a><button class="themebtn" id="themebtn" type="button" aria-label="테마 바꾸기">밝게 / 어둡게</button></div></header>
<main><div class="wrap">
<h1>이 저장소, AI로 쓰였을까? 커밋 증거로 확인하세요</h1>
<p class="lead">GitHub 공개 저장소 주소만 넣으면 최근 커밋의 AI 공동작성 서명, AI 코딩 도구 설정 파일, AI 봇 작성자 흔적을 모아 <b>0~100점 AI 흔적 리포트</b>와 README에 붙일 <b>공유 배지</b>를 만들어 드립니다. 서버로 아무것도 보내지 않고 브라우저 안에서만 계산합니다.</p>

<div class="card">
  <label for="repo" style="font-weight:600;display:block;margin-bottom:6px">GitHub 저장소</label>
  <div class="row">
    <input id="repo" type="text" placeholder="예: dokdo2013/mcp-cost-audit 또는 https://github.com/owner/repo" autocomplete="off" spellcheck="false">
    <button class="primary" id="scan" type="button">무료 스캔</button>
  </div>
  <div class="row" style="margin-top:10px">
    <input id="token" type="text" placeholder="(선택) 비공개 저장소용 읽기 전용 GitHub 토큰 — 저장하지 않음" autocomplete="off" spellcheck="false" style="font-size:13px">
  </div>
  <div class="hint">공개 저장소는 토큰 없이 시간당 60회까지 스캔할 수 있습니다. 토큰을 넣어도 이 페이지 밖으로 나가지 않습니다.</div>
  <div class="err" id="err"></div>
</div>

<div id="result" style="display:none" class="card"></div>

<h2>무엇을 근거로 보나요</h2>
<table>
<tr><th>증거</th><th>어디서 보나</th><th>뜻</th></tr>
<tr><td>AI 공동작성 서명</td><td>커밋 메시지의 <code>Co-Authored-By: Claude / Copilot / Cursor …</code></td><td>AI 코딩 도구가 커밋에 남기는 가장 흔한 표식</td></tr>
<tr><td>AI 봇 작성자</td><td>작성자·커미터 이름·이메일(예: copilot, devin, aider)</td><td>AI 에이전트가 직접 커밋한 흔적</td></tr>
<tr><td>AI 도구 설정 파일</td><td><code>.cursorrules</code>, <code>CLAUDE.md</code>, <code>.github/copilot-instructions.md</code>, <code>.windsurfrules</code>, <code>AGENTS.md</code> 등</td><td>저장소가 AI 코딩 도구와 함께 쓰이고 있다는 신호</td></tr>
<tr><td>사람 쪽 약한 신호</td><td>테스트 파일, 다양한 커밋 메시지, 긴 이력</td><td>참고용이며 점수를 깎지 않습니다</td></tr>
</table>
<p class="note">이 점수는 <b>증거 기반 추정</b>입니다. AI 탐지기는 오탐이 잦아 "확률적 판별"을 하지 않습니다. 커밋에 아무 흔적이 없어도 AI를 썼을 수 있고, 흔적이 있어도 사람이 함께 고쳤을 수 있습니다.</p>

<h2>자주 묻는 질문</h2>
<div class="faq">
${FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p class="muted">${esc(a)}</p>`).join('\n')}
</div>

<h2>유료 검증·감사 서비스와 비교</h2>
<table>
<tr><th>서비스</th><th>가격</th><th>방식</th></tr>
<tr><td>AI Code Proof (이 페이지)</td><td>무료</td><td>공개 커밋·파일 트리의 AI 흔적 리포트 + SVG 배지, 브라우저 로컬</td></tr>
<tr><td>VerifyYourCode</td><td>1회 $99</td><td>코드 점수·공개 검증 페이지(해외)</td></tr>
<tr><td>Fluvius AI 코드 감사</td><td>$1,900</td><td>사람이 검토하는 AI 코드 감사(해외)</td></tr>
</table>
<p class="note">가격은 2026-12-30 기준 공개 정보입니다.</p>

<h2>스캔 결과를 제출용 리포트로 — Pro 리포트 키트</h2>
<p class="muted">무료 스캔은 화면에서만 보입니다. 인수·투자 실사, 고객·조달 제출에 쓸 <b>7절 검증 리포트 템플릿</b>(범위·점수·커밋 증거·구조 증거·한계·재현·해석표·제출 문구)을 $15에 받을 수 있습니다.</p>
<p><a class="primary" href="https://slateindex.gumroad.com/l/ai-code-proof-pro-kit" target="_blank" rel="noopener">Pro 리포트 키트 보기 ($15)</a></p>
<p class="note">무료 스캔 기능은 그대로 무료입니다. 키트는 리포트 서식과 해석 가이드 문서입니다.</p>
</div></main>
<footer><div class="wrap">AI Code Proof · 커밋 증거 기반 AI 흔적 검증 · <a href="/privacy/">개인정보·약관</a> · 데이터 출처: GitHub 공개 API</div></footer>
</body></html>`;

const privacy = `<!doctype html><html lang="ko" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>개인정보 처리와 면책 — AI Code Proof</title><meta name="description" content="AI Code Proof는 서버가 없고 브라우저에서만 GitHub 공개 API를 호출합니다. 입력·토큰 저장 없음, 점수는 증거 기반 추정입니다.">
<link rel="canonical" href="${SITE}/privacy/"><meta property="og:image" content="${SITE}/og-image.png"><link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/style.css">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}" crossorigin="anonymous"></script>
</head><body><header><div class="wrap hrow"><a class="brand" href="/">AI Code Proof</a></div></header><main><div class="wrap">
<h1>개인정보 처리와 면책</h1>
<p class="lead">이 사이트는 서버가 없는 정적 페이지입니다.</p>
<h2>무엇을 저장하나요</h2>
<ul><li>입력한 저장소 주소·토큰은 브라우저 밖으로 나가지 않으며 어디에도 저장하지 않습니다.</li><li>테마 설정만 브라우저 localStorage에 저장됩니다.</li><li>광고는 Google AdSense가 제공하며, Google의 쿠키 정책이 적용됩니다.</li></ul>
<h2>점수의 성격</h2>
<p class="muted">점수는 GitHub 공개 커밋 메타데이터와 파일 이름만 본 증거 기반 추정입니다. AI 작성 여부를 법적으로 증명하지 않으며, 오탐·미탐이 있을 수 있습니다.</p>
<h2>문의</h2>
<p class="muted">indexslate@gmail.com</p>
</div></main><footer><div class="wrap"><a href="/">홈으로</a></div></footer></body></html>`;

fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.mkdirSync(path.join(OUT, 'privacy'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'privacy', 'index.html'), privacy);
fs.writeFileSync(path.join(OUT, 'ads.txt'), `google.com, pub-7503255255011124, DIRECT, f08c47fec0942fa0\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url><url><loc>${SITE}/privacy/</loc><changefreq>monthly</changefreq><priority>0.3</priority></url></urlset>\n`);
fs.writeFileSync(path.join(OUT, INDEXNOW_KEY + '.txt'), INDEXNOW_KEY);
console.log('built', OUT);

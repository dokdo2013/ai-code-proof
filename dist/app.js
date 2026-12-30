/* AI Code Proof — evidence-based "was this repo written by a human or AI?" scanner.
   Runs entirely in the browser. Only reads public GitHub metadata via api.github.com. */
(function () {
  var AI_NAMES = /(claude|copilot|cursor|codex|devin|aider|windsurf|chatgpt|openai|anthropic|gemini|junie|sweep|tabnine|amazon q|qodo|cody|sourcegraph)/i;
  var AI_EMAILS = /(anthropic\.com|copilot@github\.com|noreply@openai\.com|users\.noreply\.github\.com.*(copilot|cursor|claude)|cursor\.sh|codeium\.com|windsurf\.ai|devin\.ai|aider\.chat)/i;
  var AI_TRAILER = /^(co-authored-by|authored-by|generated-by|assisted-by)\s*:\s*(.+)$/gim;
  var AI_MARKER_FILES = [
    ['.cursorrules', 'Cursor 규칙 파일'],
    ['.cursor/', 'Cursor 설정 폴더'],
    ['CLAUDE.md', 'Claude Code 지침 파일'],
    ['.claude/', 'Claude Code 설정 폴더'],
    ['AGENTS.md', '에이전트 공용 지침 파일'],
    ['.github/copilot-instructions.md', 'GitHub Copilot 지침 파일'],
    ['.windsurfrules', 'Windsurf 규칙 파일'],
    ['.aider.conf.yml', 'Aider 설정 파일'],
    ['.aider.chat.history.md', 'Aider 대화 기록'],
    ['.codex/', 'Codex 설정 폴더'],
    ['GEMINI.md', 'Gemini CLI 지침 파일'],
    ['.github/prompts/', 'Copilot 프롬프트 폴더']
  ];
  var AI_MSG = /(generated (by|with) (claude|gpt|copilot|cursor|ai)|co-authored-by:\s*(claude|copilot|cursor|codex|devin|aider)|🤖|\[ai\]|by claude code|via claude code|noreply@anthropic)/i;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]); }); }

  function parseRepo(input) {
    var s = (input || '').trim();
    if (!s) return null;
    s = s.replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
    var parts = s.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1].replace(/[#?].*$/, '') };
  }

  function gh(path, token) {
    var headers = { 'Accept': 'application/vnd.github+json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    return fetch('https://api.github.com' + path, { headers: headers }).then(function (r) {
      if (r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0') {
        throw new Error('GitHub API 호출 한도를 넘었습니다(로그인 없이 시간당 60회). 잠시 뒤 다시 시도하거나 선택 입력에 GitHub 토큰을 넣어 주세요.');
      }
      if (r.status === 404) throw new Error('저장소를 찾을 수 없습니다. 공개 저장소인지, owner/repo가 맞는지 확인해 주세요.');
      if (!r.ok) throw new Error('GitHub API 오류: HTTP ' + r.status);
      return r.json();
    });
  }

  function analyze(repoInfo, commits, tree) {
    var evidence = [];
    var score = 0; // higher = more AI evidence
    var aiCommitCount = 0;
    var humanCommitCount = 0;
    var trailers = {};
    var aiAuthors = {};
    var dates = [];
    var msgs = [];

    commits.forEach(function (c) {
      var msg = (c.commit && c.commit.message) || '';
      var authorName = (c.commit && c.commit.author && c.commit.author.name) || (c.author && c.author.login) || '';
      var authorEmail = (c.commit && c.commit.author && c.commit.author.email) || '';
      var committerName = (c.commit && c.commit.committer && c.commit.committer.name) || '';
      var committerEmail = (c.commit && c.commit.committer && c.commit.committer.email) || '';
      var isAI = false;

      var m;
      AI_TRAILER.lastIndex = 0;
      while ((m = AI_TRAILER.exec(msg)) !== null) {
        var who = (m[2] || '').trim();
        if (AI_NAMES.test(who) || AI_EMAILS.test(who)) {
          isAI = true;
          var key = who.replace(/\s*<.*$/, '').trim().slice(0, 40);
          trailers[key] = (trailers[key] || 0) + 1;
        }
      }
      if (AI_NAMES.test(authorName) || AI_NAMES.test(committerName) || AI_EMAILS.test(authorEmail) || AI_EMAILS.test(committerEmail)) {
        isAI = true;
        var nm = (AI_NAMES.test(authorName) ? authorName : committerName).slice(0, 40);
        aiAuthors[nm] = (aiAuthors[nm] || 0) + 1;
      }
      if (AI_MSG.test(msg)) isAI = true;

      if (isAI) aiCommitCount++; else humanCommitCount++;
      dates.push(new Date((c.commit && c.commit.author && c.commit.author.date) || 0).getTime());
      msgs.push(msg.split('\n')[0]);
    });

    var total = commits.length || 1;
    var aiRatio = aiCommitCount / total;

    // 1) AI trailers / authors in commits
    var trailerEntries = Object.keys(trailers).map(function (k) { return [k, trailers[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    if (trailerEntries.length) {
      var tc = trailerEntries.reduce(function (a, x) { return a + x[1]; }, 0);
      var pts = Math.min(45, Math.round((tc / total) * 45) + 10);
      score += pts;
      evidence.push({ kind: 'ai', title: 'AI 공동작성 서명(트레일러) ' + tc + '건', detail: trailerEntries.map(function (x) { return x[0] + ' ×' + x[1]; }).join(', '), pts: pts });
    }
    var authorEntries = Object.keys(aiAuthors).map(function (k) { return [k, aiAuthors[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    if (authorEntries.length) {
      var ac = authorEntries.reduce(function (a, x) { return a + x[1]; }, 0);
      var pts2 = Math.min(30, Math.round((ac / total) * 30) + 8);
      score += pts2;
      evidence.push({ kind: 'ai', title: 'AI 봇/도구가 작성자·커미터인 커밋 ' + ac + '건', detail: authorEntries.map(function (x) { return x[0] + ' ×' + x[1]; }).join(', '), pts: pts2 });
    }
    if (AI_MSG.test(commits.map(function (c) { return c.commit.message; }).join('\n'))) {
      score += 8;
      evidence.push({ kind: 'ai', title: '커밋 메시지에 AI 생성 표기', detail: '메시지 본문에 "Generated by …" 또는 🤖 같은 표기가 있습니다.', pts: 8 });
    }

    // 2) AI tool config files in the tree
    var paths = (tree.tree || []).map(function (t) { return t.path; });
    var foundMarkers = [];
    AI_MARKER_FILES.forEach(function (pair) {
      var hit = paths.filter(function (p) { return p === pair[0].replace(/\/$/, '') || p.indexOf(pair[0]) === 0; });
      if (hit.length) foundMarkers.push(pair[1] + ' (' + hit[0] + ')');
    });
    if (foundMarkers.length) {
      var mp = Math.min(20, 6 + foundMarkers.length * 4);
      score += mp;
      evidence.push({ kind: 'ai', title: 'AI 코딩 도구 설정 파일 ' + foundMarkers.length + '종', detail: foundMarkers.join(', '), pts: mp });
    } else {
      evidence.push({ kind: 'human', title: 'AI 코딩 도구 설정 파일 없음', detail: '.cursorrules, CLAUDE.md, .github/copilot-instructions.md 등이 트리에 없습니다.', pts: 0 });
    }

    // 3) human-side signals
    var uniqMsgs = new Set(msgs).size;
    if (total >= 20) {
      evidence.push({ kind: 'human', title: '커밋 이력 ' + total + '건(최근 표본)', detail: '서로 다른 메시지 ' + uniqMsgs + '종. 커밋 메시지 다양성은 사람이 직접 쓴 이력의 약한 근거입니다.', pts: 0 });
    }
    var hasTests = paths.some(function (p) { return /(^|\/)(tests?|__tests__|spec)\//.test(p) || /\.(test|spec)\.[a-z]+$/.test(p); });
    if (hasTests) evidence.push({ kind: 'human', title: '테스트 파일 존재', detail: '테스트 폴더·파일이 트리에 있습니다. 자동 생성 코드에서도 흔하므로 약한 근거입니다.', pts: 0 });

    // 4) big-bang initial commit heuristic
    var sorted = dates.slice().sort(function (a, b) { return a - b; });
    var spanDays = sorted.length > 1 ? (sorted[sorted.length - 1] - sorted[0]) / 86400000 : 0;

    score = Math.max(0, Math.min(100, score));
    var verdict, grade;
    if (score >= 60) { verdict = 'AI 생성·보조 신호가 강함'; grade = 'd'; }
    else if (score >= 30) { verdict = 'AI 보조 흔적 있음'; grade = 'c'; }
    else if (score >= 10) { verdict = '약한 AI 신호'; grade = 'b'; }
    else { verdict = '뚜렷한 AI 신호 없음'; grade = 'a'; }

    return {
      score: score, verdict: verdict, grade: grade,
      total: total, aiCommits: aiCommitCount, humanCommits: humanCommitCount,
      aiRatio: aiRatio, evidence: evidence, spanDays: spanDays,
      markers: foundMarkers,
      repo: repoInfo.full_name, stars: repoInfo.stargazers_count, pushedAt: repoInfo.pushed_at
    };
  }

  function badgeSvg(result) {
    var color = result.grade === 'a' ? '#047857' : result.grade === 'b' ? '#2563eb' : result.grade === 'c' ? '#b45309' : '#b91c1c';
    var label = result.grade === 'a' ? 'no AI signal' : result.grade === 'b' ? 'weak AI signal' : result.grade === 'c' ? 'AI-assisted' : 'AI-heavy';
    var score = String(result.score);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="40" role="img" aria-label="AI Code Proof: ' + label + ' ' + score + '/100">' +
      '<rect width="260" height="40" rx="6" fill="#111827"/>' +
      '<rect x="150" width="110" height="40" rx="6" fill="' + color + '"/>' +
      '<text x="12" y="25" font-family="Verdana,Arial,sans-serif" font-size="12" fill="#ffffff">AI Code Proof</text>' +
      '<text x="205" y="25" text-anchor="middle" font-family="Verdana,Arial,sans-serif" font-size="12" font-weight="700" fill="#ffffff">' + label + ' ' + score + '</text></svg>';
  }

  function render(result) {
    var box = $('result');
    box.style.display = 'block';
    var evHtml = result.evidence.map(function (e) {
      return '<li class="' + e.kind + '"><b>' + esc(e.title) + '</b><small>' + esc(e.detail) + '</small></li>';
    }).join('');
    var badge = badgeSvg(result);
    var dataUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(badge)));
    box.innerHTML =
      '<div class="score"><div class="grade ' + result.grade + '">' + result.grade.toUpperCase() + '</div>' +
      '<div><div class="num">' + result.score + '<span style="font-size:16px;color:var(--color-text-tertiary)"> / 100</span></div>' +
      '<div class="sub">' + esc(result.verdict) + '</div>' +
      '<div class="sub">' + esc(result.repo) + ' · ★ ' + result.stars + ' · 최근 ' + result.total + '커밋 중 AI 서명 ' + result.aiCommits + '건 (' + Math.round(result.aiRatio * 100) + '%)</div></div></div>' +
      '<div class="stats">' +
      '<div class="stat"><div class="k">표본 커밋</div><div class="v">' + result.total + '</div></div>' +
      '<div class="stat"><div class="k">AI 서명 커밋</div><div class="v">' + result.aiCommits + '</div></div>' +
      '<div class="stat"><div class="k">표본 기간</div><div class="v">' + Math.round(result.spanDays) + '일</div></div>' +
      '<div class="stat"><div class="k">AI 도구 설정 파일</div><div class="v">' + result.markers.length + '</div></div>' +
      '</div>' +
      '<h3>근거 목록</h3><ul class="ev">' + evHtml + '</ul>' +
      '<h3>공유용 배지</h3>' +
      '<div class="badgebox"><img alt="AI Code Proof badge" src="' + dataUrl + '">' +
      '<div><button class="ghost" type="button" id="dlbadge">SVG 배지 내려받기</button> ' +
      '<button class="ghost" type="button" id="copyreadme">README용 코드 복사</button></div></div>' +
      '<pre id="readme">![AI Code Proof](' + dataUrl + ')</pre>' +
      '<p class="note">배지는 이 브라우저에서 만든 정적 SVG입니다. 서버에 저장·전송되지 않습니다. ' +
      '점수는 커밋 메타데이터와 파일 이름만 본 ' +
      '증거 기반 추정이며, 코드가 사람이 썼는지 법적으로 증명하는 것은 아닙니다.</p>';

    $('dlbadge').onclick = function () {
      var a = document.createElement('a');
      a.href = dataUrl; a.download = 'ai-code-proof-' + result.grade + '.svg';
      document.body.appendChild(a); a.click(); a.remove();
    };
    $('copyreadme').onclick = function () {
      var txt = $('readme').textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { $('copyreadme').textContent = '복사됨'; }, function () {});
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function run() {
    var input = $('repo').value;
    var token = $('token') ? $('token').value.trim() : '';
    var p = parseRepo(input);
    var err = $('err');
    err.style.display = 'none';
    if (!p) { err.textContent = '저장소 주소를 owner/repo 또는 GitHub URL로 넣어 주세요.'; err.style.display = 'block'; return; }
    var btn = $('scan');
    btn.disabled = true; btn.textContent = '스캔 중…';
    Promise.all([
      gh('/repos/' + p.owner + '/' + p.repo, token),
      gh('/repos/' + p.owner + '/' + p.repo + '/commits?per_page=100', token),
      gh('/repos/' + p.owner + '/' + p.repo + '/git/trees/HEAD?recursive=1', token).catch(function () { return { tree: [] }; })
    ]).then(function (res) {
      var result = analyze(res[0], res[1], res[2]);
      render(result);
    }).catch(function (e) {
      err.textContent = e.message || String(e); err.style.display = 'block';
    }).then(function () { btn.disabled = false; btn.textContent = '무료 스캔'; });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = $('scan');
    if (btn) btn.addEventListener('click', run);
    var inp = $('repo');
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    var tb = $('themebtn');
    if (tb) tb.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', cur);
      try { localStorage.setItem('acp-theme', cur); } catch (e) {}
    });
    try {
      var saved = localStorage.getItem('acp-theme');
      if (saved === 'dark' || saved === 'light') document.documentElement.setAttribute('data-theme', saved);
    } catch (e) {}
  });
})();

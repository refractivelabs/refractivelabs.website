// The application form. Each careers page has <div class="apply" data-role="...">; this fills it in and posts to the apply service.
(function () {
  var box = document.querySelector('.apply'); if (!box) return;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), url = local ? 'http://127.0.0.1:8124/apply' : 'https://apply-app-wn4enu2afq-wn.a.run.app/apply';
  box.innerHTML = '<form novalidate><label>Name<input name="name" autocomplete="name" maxlength="120" required></label>' +
    '<label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label>' +
    '<label class="drop"><span class="what">Resume</span><input name="resume" type="file" accept=".pdf,.doc,.docx" required><span class="file"><b>Choose a file</b> or drop it here. PDF or Word, up to 10 MB.</span></label>' +
    '<label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
    '<button type="submit">Submit application</button><p class="say" role="alert"></p></form>';
  var form = box.firstChild, el = form.elements, drop = form.querySelector('.drop'), file = form.querySelector('.file'), say = form.querySelector('.say'), button = form.querySelector('button'), empty = file.innerHTML, busy = false;
  function wrong(text, at) { say.textContent = text; if (at) { at.setAttribute('aria-invalid', 'true'); at.focus(); } }
  function show() { var f = el.resume.files[0]; if (f) { file.textContent = f.name; el.resume.removeAttribute('aria-invalid'); say.textContent = ''; } else file.innerHTML = empty; }
  el.resume.addEventListener('change', show);
  form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
  ['dragenter', 'dragover'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
  ['dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
  drop.addEventListener('drop', function (e) { if (e.dataTransfer.files.length) { el.resume.files = e.dataTransfer.files; show(); } });
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return; say.textContent = '';
    var f = el.resume.files[0];
    if (!el.name.value.trim()) return wrong('Please add your name.', el.name);
    if (!el.email.value.trim() || !el.email.checkValidity()) return wrong('Please check your email address.', el.email);
    if (!f) return wrong('Please attach your resume.', el.resume);
    if (!/\.(pdf|docx?)$/i.test(f.name)) return wrong('Please attach a PDF or Word file.', el.resume);
    if (f.size > 10485760) return wrong('Your resume must be under 10 MB.', el.resume);
    var data = new FormData(form); data.set('role', box.dataset.role);
    busy = true; button.disabled = true; button.textContent = 'Sending…';
    fetch(url, { method: 'POST', body: data }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw { say: j.error }; }); }).then(function () {
      box.innerHTML = '<p class="done" role="status" tabindex="-1">Thank you. We have your application.</p>'; box.firstChild.focus();
    }).catch(function (x) { busy = false; button.disabled = false; button.textContent = 'Submit application'; wrong(x.say || 'That did not go through. Please check your connection and try again.'); });
  });
})();

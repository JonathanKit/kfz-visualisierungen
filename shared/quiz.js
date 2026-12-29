/* Kfz-Visualisierungen - Interaktiver Selbstcheck (Multiple-Choice) */
(function () {
  const KfzViz = (window.KfzViz = window.KfzViz || {});

  KfzViz.initQuiz = function initQuiz(opts) {
    const cfg = opts || {};
    const container = cfg.container;
    const questions = Array.isArray(cfg.questions) ? cfg.questions : [];
    const summaryEl = cfg.summaryEl;
    const resetBtn = cfg.resetBtn;
    if (!container) return { reset: function () {} };

    const answers = new Array(questions.length).fill(null);

    function updateSummary() {
      if (!summaryEl) return;
      let answered = 0;
      let correct = 0;
      for (let i = 0; i < questions.length; i++) {
        if (answers[i] !== null) {
          answered++;
          if (answers[i] === questions[i].correct) correct++;
        }
      }
      summaryEl.textContent = answered === 0
        ? '0 / ' + questions.length + ' beantwortet'
        : correct + ' / ' + questions.length + ' richtig (' + answered + ' beantwortet)';
    }

    function updateCard(idx) {
      const q = questions[idx];
      const chosen = answers[idx];
      const card = container.querySelector('[data-quiz-idx="' + idx + '"]');
      if (!card) return;
      const buttons = card.querySelectorAll('.quiz-option');
      buttons.forEach(function (btn, optIdx) {
        btn.classList.remove('is-correct', 'is-wrong');
        if (chosen !== null) {
          btn.setAttribute('aria-disabled', 'true');
          if (optIdx === q.correct) btn.classList.add('is-correct');
          else if (optIdx === chosen) btn.classList.add('is-wrong');
        } else {
          btn.removeAttribute('aria-disabled');
        }
      });
      const fb = card.querySelector('.quiz-feedback');
      if (!fb) return;
      if (chosen === null) {
        fb.hidden = true;
        fb.textContent = '';
        fb.classList.remove('is-ok', 'is-err');
      } else {
        const ok = chosen === q.correct;
        fb.hidden = false;
        fb.classList.toggle('is-ok', ok);
        fb.classList.toggle('is-err', !ok);
        fb.textContent = (ok ? 'Richtig: ' : 'Nicht ganz: ') + q.explanation;
      }
    }

    function build() {
      container.textContent = '';
      questions.forEach(function (q, idx) {
        const card = document.createElement('div');
        card.className = 'quiz-card';
        card.setAttribute('data-quiz-idx', String(idx));

        const p = document.createElement('p');
        p.className = 'quiz-question';
        p.textContent = (idx + 1) + '. ' + q.q;
        card.appendChild(p);

        const list = document.createElement('div');
        list.className = 'quiz-options';
        q.options.forEach(function (label, optIdx) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn quiz-option';
          btn.textContent = label;
          btn.addEventListener('click', function () {
            if (answers[idx] !== null) return;
            answers[idx] = optIdx;
            updateCard(idx);
            updateSummary();
          });
          list.appendChild(btn);
        });
        card.appendChild(list);

        const fb = document.createElement('div');
        fb.className = 'quiz-feedback';
        fb.setAttribute('role', 'status');
        fb.setAttribute('aria-live', 'polite');
        fb.hidden = true;
        card.appendChild(fb);

        container.appendChild(card);
      });
      updateSummary();
    }

    function reset() {
      for (let i = 0; i < answers.length; i++) answers[i] = null;
      for (let i = 0; i < questions.length; i++) updateCard(i);
      updateSummary();
    }

    if (resetBtn) resetBtn.addEventListener('click', reset);
    build();

    return { reset: reset, updateSummary: updateSummary };
  };
})();

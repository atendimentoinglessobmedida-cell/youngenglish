(() => {
  const panel = document.getElementById('ism-missions');
  const content = panel.querySelector('.mission-content');
  const status = panel.querySelector('[role="status"]');
  const missions = [
    {
        "title": "1 · Começar: um novo amigo",
        "rule": "Use I like + aquilo de que você gosta.",
        "grammar": [
            "Complete: I ___ comics.",
            [
                "likes",
                "like",
                "liking"
            ],
            "like"
        ],
        "audio": "I like comics.",
        "listening": [
            "Do que a pessoa gosta?",
            [
                "Jogos",
                "Música",
                "Quadrinhos"
            ],
            "Quadrinhos"
        ],
        "translation": "Eu gosto de quadrinhos.",
        "tokens": [
            "comics.",
            "I",
            "like"
        ]
    },
    {
        "title": "2 · Conectar: na sala de música",
        "rule": "Use can + verbo sem to para dizer o que você sabe fazer.",
        "grammar": [
            "Complete: I can ___ the drums.",
            [
                "plays",
                "to play",
                "play"
            ],
            "play"
        ],
        "audio": "I can play the drums.",
        "listening": [
            "Que instrumento a pessoa sabe tocar?",
            [
                "Bateria",
                "Violão",
                "Piano"
            ],
            "Bateria"
        ],
        "translation": "Eu sei tocar bateria.",
        "tokens": [
            "the drums.",
            "play",
            "I",
            "can"
        ]
    },
    {
        "title": "3 · Desafiar: mudar a brincadeira",
        "rule": "Para falar de uma possibilidade, use if + presente e can + verbo para indicar uma alternativa.",
        "grammar": [
            "Complete: If it ___, we can play inside.",
            [
                "rain",
                "will rain",
                "rains"
            ],
            "rains"
        ],
        "audio": "If it rains, we can play inside.",
        "listening": [
            "Onde dá para brincar se chover?",
            [
                "No parque",
                "Dentro de casa",
                "Na rua"
            ],
            "Dentro de casa"
        ],
        "translation": "Se chover, podemos brincar dentro de casa.",
        "tokens": [
            "play",
            "inside.",
            "If it",
            "we can",
            "rains,"
        ]
    }
];
  const tasks = ['Gramática', 'Áudio', 'Jogo'];
  let mission = 0;
  let task = 0;
  let earned = 0;
  let order = [];
  let usedMissionAudio = false;

  function element(tag, text, parent) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }

  function button(parent, label, action) {
    const node = element('button', label, parent);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function advance() {
    task += 1;
    if (task === tasks.length) {
      mission += 1;
      task = 0;
    }
    order = [];
    render(true);
  }

  function stopMissionAudio() {
    if (!usedMissionAudio) return;
    usedMissionAudio = false;
    stopAudio();
  }

  function complete() {
    stopMissionAudio();
    earned += 1;
    content.querySelectorAll('button').forEach(node => { node.disabled = true; });
    status.textContent = 'Objetivo concluído!';
    panel.querySelector('progress').value = earned;
    panel.querySelector('.mission-count').textContent = earned + ' de 9 objetivos concluídos nesta sessão';
    button(content, 'Continuar', advance).focus();
  }

  function choices(prompt, options, answer, language) {
    element('p', prompt, content);
    options.forEach(option => {
      const optionButton = button(content, option, () => {
        if (option === answer) complete();
        else status.textContent = 'Ainda não. Tente outra opção.';
      });
      optionButton.lang = language;
    });
  }

  function render(focus = false) {
    content.replaceChildren();
    status.textContent = '';
    const title = element('h3', missions[mission]?.title ?? 'Trilha concluída', content);
    title.tabIndex = -1;
    if (focus) title.focus();
    if (mission === missions.length) {
      element('p', 'Você conquistou os nove objetivos. Parabéns!', content);
      return;
    }
    const data = missions[mission];
    element('p', tasks[task] + ' · Objetivo ' + (task + 1) + ' de 3', content);
    if (task === 0) {
      element('p', data.rule, content);
      choices(...data.grammar, 'en');
    } else if (task === 1) {
      button(content, 'Ouvir em inglês', () => {
        usedMissionAudio = true;
        say(data.audio);
      });
      const transcript = element('details', '', content);
      element('summary', 'Ler o que foi dito em inglês', transcript);
      element('p', data.audio, transcript).lang = 'en';
      choices(...data.listening, 'pt-BR');
    } else {
      element('p', 'Monte a frase escolhendo os blocos na ordem correta.', content);
      element('p', data.translation, content);
      const sentence = element('p', '', content);
      sentence.lang = 'en';
      const tokens = data.tokens.map(word => button(content, word, event => {
        order.push(word);
        event.currentTarget.disabled = true;
        sentence.textContent = order.join(' ');
        if (order.length !== data.tokens.length) {
          tokens.find(node => !node.disabled)?.focus();
          return;
        }
        if (sentence.textContent === data.audio) complete();
        else {
          status.textContent = 'Confira a ordem dos blocos. Use Limpar para tentar novamente.';
          reset.focus();
        }
      }));
      tokens.forEach(node => { node.lang = 'en'; });
      const reset = button(content, 'Limpar', () => {
        order = [];
        sentence.textContent = '';
        status.textContent = '';
        tokens.forEach(node => { node.disabled = false; });
        tokens[0].focus();
      });
    }
  }

  panel.addEventListener('toggle', () => { if (!panel.open) stopMissionAudio(); });
  render();
})();

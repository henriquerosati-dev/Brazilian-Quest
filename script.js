// 1. Estado inicial do jogador (nossa "ficha" de RPG)
const jogador = {
  hp: 20,
  hpMax: 20,
  sanidade: 10,
  sanidadeMax: 10,
  ataque: 5,
  defesa: 2,
  ervas: 1,

  // Itens da mochila (começam vazios = false)
  temFaca: false,
  temTerco: false,
  temChavePortao: false,
  temChaveCabana: false,
  temPetisco: false,
  temCaramelo: false,

  // Memória do jogo ("bandeirinhas" para lembrar o que já aconteceu)
  entrouSemLanterna: false,
  corpoSecoDerrotado: false,
  mulaDerrotada: false,
  mulaDistraida: false,
  cucaDerrotada: false,
  itensBanhadoPegos: false,
  itensFlorestaPegos: false,
  itensCapelaPegos: false
};

// 2. Fichas dos 3 inimigos do jogo
const corpoSeco = {
  nome: "Corpo-Seco",
  hp: 22,
  hpMax: 22,
  ataque: 6,
  danoSanidade: 2,
  aoVencer: "posCorpoSeco",
  imagem: "corpo-seco.png"
};

const mulaSemCabeca = {
  nome: "Mula sem Cabeça",
  hp: 26,
  hpMax: 26,
  ataque: 7,
  danoSanidade: 2,
  aoVencer: "floresta",
  imagem: "mula.png"
};

const cuca = {
  nome: "Cuca, a Devoradora",
  hp: 32,
  hpMax: 32,
  ataque: 8,
  danoSanidade: 3,
  aoVencer: "floresta",
  imagem: "cuca.png"
};

// 3. Pegando os elementos do HTML pelas "etiquetas" (id)
const elHp = document.getElementById("hp");
const elSanidade = document.getElementById("sanidade");
const elTexto = document.getElementById("texto-cena");
const elBotoes = document.getElementById("botoes-opcoes");
const elImagem = document.getElementById("imagem-cena");
// 4. Funções auxiliares para não repetir código
function atualizarStatus() {
  elHp.textContent = jogador.hp;
  elSanidade.textContent = jogador.sanidade;
}

function limparTela(texto, imagem = "") {
  atualizarStatus();
  elTexto.textContent = texto;
  elBotoes.innerHTML = "";

  if (imagem) {
    elImagem.src = `imagens/${imagem}`;
    elImagem.style.display = "block";
  } else {
    elImagem.src = "";
    elImagem.style.display = "none";
  }
}

function criarBotao(texto, aoClicar) {
  const botao = document.createElement("button");
  botao.textContent = texto;
  botao.addEventListener("click", aoClicar);
  elBotoes.appendChild(botao);
}

// 5. As 6 salas do jogo + cena pós-Corpo-Seco e o Final (agora com imagens!)
function mostrarCena(nomeCena) {
  // === SALA 1: ENTRADA DA MATA (Início e Saída!) ===
  if (nomeCena === "entrada") {
    if (jogador.temCaramelo) {
      limparTela("[ ENTRADA DA MATA ]\n\nCom o seu cachorro Caramelo finalmente nos braços, você avista a estrada de terra iluminada pelo luar. Você conseguiu!", "entrada.png");
      criarBotao("> Sair da floresta com o Caramelo! (VENCER)", () => {
        mostrarCena("final");
      });
      return;
    }

    limparTela("[ ENTRADA DA MATA ]\n\nA neblina engole a estrada de terra. Seu cachorro Caramelo fugiu para dentro da Mata Fechada. Você ouve um assobio fino entre as árvores...", "entrada.png");

    if (!jogador.corpoSecoDerrotado) {
      criarBotao("> Entrar no escuro sem lanterna (-2 Sanidade, evita perigos)", () => {
        jogador.sanidade -= 2;
        if (jogador.sanidade < 0) jogador.sanidade = 0;
        jogador.entrouSemLanterna = true;

        if (jogador.sanidade === 0) {
          gameOver("O medo na escuridão quebra a sua mente antes mesmo de entrar... GAME OVER (Loucura).");
          return;
        }
        mostrarCena("banhado");
      });

      criarBotao("> Acender a lanterna e entrar (protege a Sanidade)", () => {
        iniciarCombate(corpoSeco, "A luz da lanterna atrai um Corpo-Seco das sombras!");
      });
    } else {
      criarBotao("> Voltar para o Banhado", () => mostrarCena("banhado"));
      criarBotao("> Ir direto para a Floresta Fechada", () => mostrarCena("floresta"));
    }
    return;
  }

  // === CENA EXTRA: Logo após derrotar o Corpo-Seco ===
  if (nomeCena === "posCorpoSeco") {
    if (jogador.temCaramelo) {
      mostrarCena("entrada");
      return;
    }

    limparTela("[ MATA FECHADA ]\n\nO Corpo-Seco se desfaz em cinzas e silêncio. Com a lanterna em mãos, você vê dois caminhos à frente:", "entrada.png");
    criarBotao("> Ir para o Banhado", () => mostrarCena("banhado"));
    criarBotao("> Ir direto para a Floresta Fechada", () => mostrarCena("floresta"));
    return;
  }

  // === SALA 2: BANHADO ===
  if (nomeCena === "banhado") {
    // Se a Mula foi distraída com Petisco na ida, ela embosca você AQUI no caminho de volta!
    if (!jogador.mulaDerrotada && jogador.mulaDistraida && jogador.cucaDerrotada) {
      limparTela("[ BANHADO ]\n\nUm relincho de fogo ecoa sobre as águas escuras! A Mula sem Cabeça encontrou você no caminho de volta!", "banhado.png");
      criarBotao("> Enfrentar a Mula sem Cabeça!", () => {
        iniciarCombate(mulaSemCabeca, "A Mula sem Cabeça avança pelo banhado soltando labaredas!");
      });
      return;
    }

    let texto = "[ BANHADO ]\n\nÁgua escura até os tornozelos e um cheiro forte de mato podre. ";
    if (!jogador.itensBanhadoPegos) {
      texto += "Brilhando entre as raízes, você avista uma Erva-Benta e um pacote de Petisco!";
    } else {
      texto += "O banhado agora está vazio e silencioso.";
    }

    limparTela(texto, "banhado.png");

    if (!jogador.itensBanhadoPegos) {
      criarBotao("> Pegar Erva-Benta e Petisco", () => {
        jogador.itensBanhadoPegos = true;
        jogador.ervas += 1;
        jogador.temPetisco = true;
        mostrarCena("banhado");
      });
    }

    criarBotao("> Seguir para a Floresta Fechada", () => mostrarCena("floresta"));
    criarBotao("> Voltar para a Entrada da Mata", () => mostrarCena("entrada"));
    return;
  }

  // === SALA 3: FLORESTA FECHADA ===
  if (nomeCena === "floresta") {
    // Na ida, a Mula aparece aqui se ainda não foi derrotada nem distraída
    if (!jogador.mulaDerrotada && !jogador.mulaDistraida) {
      limparTela("[ FLORESTA FECHADA ]\n\nNo coração da mata, o cheiro de enxofre anuncia a chegada da Mula sem Cabeça!", "floresta.png");

      if (jogador.temPetisco) {
        criarBotao("> Jogar o Petisco para distraí-la e passar", () => {
          jogador.temPetisco = false;
          jogador.mulaDistraida = true;
          mostrarCena("floresta");
        });
      }

      criarBotao("> Enfrentar a Mula sem Cabeça!", () => {
        iniciarCombate(mulaSemCabeca, "A Mula sem Cabeça avança soltando labaredas!");
      });
      return;
    }

    let texto = "[ FLORESTA FECHADA ]\n\nVocê está na encruzilhada da mata. ";
    if (!jogador.itensFlorestaPegos) {
      texto += "Presos em um tronco caído, há uma Faca de Caça (+3 Ataque) e uma Chave do Portão.";
    } else {
      texto += "O vento balança as copas das árvores ao redor.";
    }

    limparTela(texto, "floresta.png");

    if (!jogador.itensFlorestaPegos) {
      criarBotao("> Pegar Faca de Caça e Chave do Portão", () => {
        jogador.itensFlorestaPegos = true;
        jogador.temFaca = true;
        jogador.ataque += 3;
        jogador.temChavePortao = true;
        mostrarCena("floresta");
      });
    }

    criarBotao("> Seguir para a Trilha Escondida", () => mostrarCena("trilha"));
    criarBotao("> Ir até a Cabana Abandonada", () => mostrarCena("cabana"));

    // Atalho com a lanterna na volta
    if (jogador.temCaramelo && jogador.entrouSemLanterna && !jogador.corpoSecoDerrotado) {
      criarBotao("> Acender a lanterna e cortar caminho direto para a Entrada", () => {
        iniciarCombate(corpoSeco, "A luz da lanterna corta a neblina... e atrai o Corpo-Seco!");
      });
    }

    criarBotao("> Voltar para o Banhado", () => mostrarCena("banhado"));
    return;
  }

  // === SALA 4: TRILHA ESCONDIDA ===
  if (nomeCena === "trilha") {
    limparTela("[ TRILHA ESCONDIDA ]\n\nUma vereda estreita e silenciosa coberta por folhas secas. Ao final dela, surge o portão de ferro da Capela Abandonada.", "trilha.png");

    if (jogador.temChavePortao) {
      criarBotao("> Abrir o portão da Capela Abandonada", () => mostrarCena("capela"));
    } else {
      criarBotao("> [Trancado] Portão da Capela (precisa da Chave do Portão)", () => {
        limparTela("[ TRILHA ESCONDIDA ]\n\nO portão de ferro da Capela está trancado. Você precisa da Chave do Portão.", "trilha.png");
        criarBotao("> Voltar", () => mostrarCena("trilha"));
      });
    }

    criarBotao("> Voltar para a Floresta Fechada", () => mostrarCena("floresta"));
    return;
  }

  // === SALA 5: CABANA ABANDONADA (Onde o Caramelo está!) ===
  if (nomeCena === "cabana") {
    if (!jogador.temChaveCabana) {
      limparTela("[ CABANA ABANDONADA ]\n\nVocê ouve latidos de dentro da cabana, mas a porta está trancada e você não consegue entrar.", "cabana.png");
      criarBotao("> Voltar para a Floresta Fechada", () => mostrarCena("floresta"));
      return;
    }

    if (!jogador.temCaramelo) {
      jogador.temCaramelo = true;
      limparTela("[ CABANA ABANDONADA ]\n\nVocê destranca a porta da cabana e encontra o seu cachorro Caramelo encolhido num canto! Ele late feliz e pula no seu colo. Hora de sair daqui!", "cabana.png");
      criarBotao("> Sair da Cabana com o Caramelo", () => {
        iniciarCombate(cuca, "Ao sair da cabana, a Cuca bloqueia a porta com olhos amarelos em chamas!");
      });
    } else {
      limparTela("[ CABANA ABANDONADA ]\n\nA cabana está vazia agora que o Caramelo está a salvo com você.", "cabana.png");
      criarBotao("> Voltar para a Floresta Fechada", () => mostrarCena("floresta"));
    }
    return;
  }

  // === SALA 6: CAPELA ABANDONADA (Área segura) ===
  if (nomeCena === "capela") {
    let texto = "[ CAPELA ABANDONADA ]\n\nA luz de uma vela benta acalma seu coração e fecha suas feridas (HP e Sanidade restaurados!). ";
    if (!jogador.itensCapelaPegos) {
      texto += "Sobre o altar há um Terço (+2 Defesa), uma Erva-Benta e a Chave da Cabana.";
    } else {
      texto += "O silêncio da capela traz paz.";
    }

    jogador.hp = jogador.hpMax;
    jogador.sanidade = jogador.sanidadeMax;
    limparTela(texto, "capela.png");

    if (!jogador.itensCapelaPegos) {
      criarBotao("> Pegar Terço, Erva-Benta e Chave da Cabana", () => {
        jogador.itensCapelaPegos = true;
        jogador.temTerco = true;
        jogador.defesa += 2;
        jogador.ervas += 1;
        jogador.temChaveCabana = true;
        mostrarCena("capela");
      });
    }

    criarBotao("> Voltar para a Trilha Escondida", () => mostrarCena("trilha"));
    return;
  }

  // === FINAL (Vitória!) ===
  if (nomeCena === "final") {
    limparTela("[ AMANHECER — VITÓRIA ]\n\nO amanhecer surge no horizonte. Você e o Caramelo estão a salvo longe da Mata Fechada. PARABÉNS — você venceu o Brazilian Quest!", "final.png");
    criarBotao("> Jogar novamente", () => reiniciarJogo());
    return;
  }
}
// 6. Sistema de Combate por Turnos
function iniciarCombate(inimigo, mensagem = "") {
  limparTela(`${mensagem}\n\n[ ${inimigo.nome} — HP: ${inimigo.hp}/${inimigo.hpMax} ]`, inimigo.imagem);

  // Botão 1: ATACAR
  criarBotao("> Atacar", () => {
    inimigo.hp -= jogador.ataque;
    if (inimigo.hp < 0) inimigo.hp = 0;

    let msg = `Você golpeia ${inimigo.nome} e causa ${jogador.ataque} de dano!`;

    if (inimigo.hp === 0) {
      // Marca na memória do jogo qual inimigo foi derrotado
      if (inimigo === corpoSeco) jogador.corpoSecoDerrotado = true;
      if (inimigo === mulaSemCabeca) jogador.mulaDerrotada = true;
      if (inimigo === cuca) jogador.cucaDerrotada = true;

      limparTela(`${msg} ${inimigo.nome} cai derrotado! Você venceu o combate.`);
      criarBotao("> Continuar", () => {
        if (inimigo === mulaSemCabeca && jogador.cucaDerrotada) {
          mostrarCena("banhado");
        } else {
          mostrarCena(inimigo.aoVencer);
        }
      });
      return;
    }

    turnoInimigo(inimigo, msg, false);
  });

  // Botão 2: DEFENDER / REZAR
  const reducao = jogador.defesa + 1;
  criarBotao(`> Defender / Rezar (-${reducao} dano, +1 Sanidade)`, () => {
    jogador.sanidade += 1;
    if (jogador.sanidade > jogador.sanidadeMax) jogador.sanidade = jogador.sanidadeMax;

    turnoInimigo(inimigo, "Você ergue sua guarda e sussurra uma prece. (+1 Sanidade)", true);
  });

  // Botão 3: USAR ERVA-BENTA (só aparece se você tiver alguma)
  if (jogador.ervas > 0) {
    criarBotao(`> Usar Erva-Benta (${jogador.ervas}x) (+14 HP, +4 Sanidade)`, () => {
      jogador.ervas -= 1;
      jogador.hp += 14;
      if (jogador.hp > jogador.hpMax) jogador.hp = jogador.hpMax;
      jogador.sanidade += 4;
      if (jogador.sanidade > jogador.sanidadeMax) jogador.sanidade = jogador.sanidadeMax;

      turnoInimigo(inimigo, "O aroma da Erva-Benta alivia suas feridas e sua mente!", true);
    });
  }
}

function turnoInimigo(inimigo, msgAnterior, defendendo) {
  let dano = inimigo.ataque;
  let perdaSan = inimigo.danoSanidade;

  if (defendendo) {
    dano -= jogador.defesa + 1;
    if (dano < 1) dano = 1;
    perdaSan = 0;
  }

  jogador.hp -= dano;
  if (jogador.hp < 0) jogador.hp = 0;

  jogador.sanidade -= perdaSan;
  if (jogador.sanidade < 0) jogador.sanidade = 0;

  let msg = `${msgAnterior} ${inimigo.nome} ataca e causa ${dano} de dano`;
  msg += perdaSan > 0 ? ` e -${perdaSan} de Sanidade!` : `!`;

  const dicaMula =
    inimigo === mulaSemCabeca && (!jogador.temFaca || !jogador.temTerco)
      ? "\n(Você ainda não estava preparado para enfrentar a Mula sem Cabeça...)"
      : "";

  if (jogador.hp === 0) {
    gameOver(`${msg}${dicaMula}\n\nSuas forças se esgotam na escuridão... GAME OVER.`);
    return;
  }

  if (jogador.sanidade === 0) {
    gameOver(`${msg}${dicaMula}\n\nO horror quebra a sua mente. Você foge sem rumo pela mata... GAME OVER (Loucura).`);
    return;
  }

  iniciarCombate(inimigo, msg);
}

function gameOver(mensagem) {
  limparTela(mensagem);
  criarBotao("> Tentar novamente", () => reiniciarJogo());
}

function reiniciarJogo() {
  jogador.hp = jogador.hpMax;
  jogador.sanidade = jogador.sanidadeMax;
  jogador.ataque = 5;
  jogador.defesa = 2;
  jogador.ervas = 1;

  jogador.temFaca = false;
  jogador.temTerco = false;
  jogador.temChavePortao = false;
  jogador.temChaveCabana = false;
  jogador.temPetisco = false;
  jogador.temCaramelo = false;

  jogador.entrouSemLanterna = false;
  jogador.corpoSecoDerrotado = false;
  jogador.mulaDerrotada = false;
  jogador.mulaDistraida = false;
  jogador.cucaDerrotada = false;
  jogador.itensBanhadoPegos = false;
  jogador.itensFlorestaPegos = false;
  jogador.itensCapelaPegos = false;

  corpoSeco.hp = corpoSeco.hpMax;
  mulaSemCabeca.hp = mulaSemCabeca.hpMax;
  cuca.hp = cuca.hpMax;

  mostrarCena("entrada");
}

// 7. Começa o jogo na Entrada da Mata!
mostrarCena("entrada");
// Dados ilustrativos do protótipo. Tudo que o usuário muda fica no localStorage.
window.SEED = {
  hoje: '2026-12-10',
  usuarioAtual: 'rafael',

  usuarios: [
    { id: 'rafael', nome: 'Rafael', ini: 'RA', perfil: 'fundador', cargo: 'Fundador e CEO', email: 'rafael@empresa.com.br', status: 'Ativo' },
    { id: 'yzabella', nome: 'Yzabella', ini: 'YZ', perfil: 'assistente', cargo: 'Assistente executiva', email: 'yzabella@empresa.com.br', status: 'Ativo' },
    { id: 'paula', nome: 'Paula', ini: 'CA', perfil: 'professor', cargo: 'Professor(a)', email: 'paula@empresa.com.br', status: 'Ativo' },
    { id: 'bruno', nome: 'Bruno', ini: 'SA', perfil: 'professor', cargo: 'Professor(a)', email: 'bruno@empresa.com.br', status: 'Ativo' },
    { id: 'equipe', nome: 'Intérpretes · Social media · Suporte', ini: 'EQ', perfil: 'equipe', cargo: 'Equipe', email: 'equipe@empresa.com.br', status: 'Ativo' },
  ],

  perfis: {
    fundador: { nome: 'Fundador', rotulo: 'Fundador' },
    assistente: { nome: 'Assistente executiva', rotulo: 'Assistente' },
    professor: { nome: 'Professor(a)', rotulo: 'Professor(a)' },
    equipe: { nome: 'Equipe', rotulo: 'Equipe' },
  },

  // pessoas que aparecem como responsáveis
  pessoas: {
    paula: { nome: 'Paula', ini: 'CA', papel: 'Professora' },
    bruno: { nome: 'Bruno', ini: 'SA', papel: 'Professor' },
    interpretes: { nome: 'Intérpretes', ini: 'IN', papel: 'Acessibilidade' },
    yzabella: { nome: 'Yzabella', ini: 'YZ', papel: 'Assistente executiva' },
    rafael: { nome: 'Rafael', ini: 'RA', papel: 'Fundador' },
    social: { nome: 'Social media', ini: 'SM', papel: 'Conteúdo' },
    suporte: { nome: 'Suporte', ini: 'SU', papel: 'Atendimento' },
    marina: { nome: 'Marina', ini: 'KS', papel: 'Convidada' },
    edicao: { nome: 'Edição', ini: 'ED', papel: 'Vídeo' },
    comercial: { nome: 'Comercial', ini: 'CO', papel: 'Parcerias' },
  },

  areas: [
    { id: 'aulas', nome: 'Aulas ao vivo', status: 'Funcionando', equipe: ['paula', 'bruno', 'interpretes'], aulasSem: 2, cor: '#ec5b2b' },
    { id: 'conteudo', nome: 'Conteúdo e redes', status: 'Funcionando', equipe: ['social', 'edicao', 'yzabella', 'rafael'], aulasSem: 0, cor: '#5aa2ff' },
    { id: 'convidados', nome: 'Convidados e parcerias', status: 'Funcionando', equipe: ['yzabella', 'comercial'], aulasSem: 0, cor: '#34d27b' },
    { id: 'suporte', nome: 'Suporte ao aluno', status: 'Funcionando', equipe: ['suporte', 'yzabella', 'bruno'], aulasSem: 0, cor: '#f5b83d' },
    { id: 'eventos', nome: 'Eventos e palestras', status: 'Funcionando', equipe: ['rafael', 'yzabella', 'social', 'edicao'], aulasSem: 0, cor: '#a77bff' },
    { id: 'curso', nome: 'Curso novo', status: 'Em implantação', equipe: ['rafael'], aulasSem: 0, cor: '#5aa2ff', implantacao: true },
    { id: 'unidade', nome: 'Nova unidade', status: 'Em implantação', equipe: ['yzabella'], aulasSem: 0, cor: '#5aa2ff', implantacao: true },
  ],

  // status: afazer | andamento | validacao | feito
  demandas: [
    { id: 1, titulo: 'Roteiro da aula de Tesouro Direto', area: 'aulas', resp: 'paula', status: 'afazer', prazo: '2026-12-10', reuniao: null, comentarios: [] },
    { id: 2, titulo: 'Slides da aula de Leilão', area: 'aulas', resp: 'bruno', status: 'afazer', prazo: '2026-12-15', reuniao: null, comentarios: [] },
    { id: 3, titulo: 'Teste de câmera e iluminação do estúdio', area: 'aulas', resp: 'interpretes', status: 'andamento', prazo: '2026-12-11', reuniao: null, comentarios: [{ autor: 'Bruno', texto: 'A luz lateral ainda cria sombra no intérprete.', quando: '09/12 18:20' }] },
    { id: 4, titulo: 'Publicar material de apoio em PDF', area: 'aulas', resp: 'paula', status: 'feito', prazo: '2026-12-08', reuniao: null, comentarios: [] },
    { id: 5, titulo: 'Preparar slides da aula de Renda Fixa', area: 'aulas', resp: 'paula', status: 'afazer', prazo: '2026-12-10', reuniao: null, comentarios: [] },
    { id: 6, titulo: 'Confirmar pauta com convidado de Leilão', area: 'convidados', resp: 'yzabella', status: 'afazer', prazo: '2026-12-12', reuniao: '2026-12-09', comentarios: [] },
    { id: 7, titulo: 'Atualizar FAQ da área de membros', area: 'suporte', resp: 'suporte', status: 'afazer', prazo: '2026-12-14', reuniao: null, comentarios: [] },
    { id: 8, titulo: 'Escala de intérpretes para aula das 20h', area: 'aulas', resp: 'interpretes', status: 'andamento', prazo: '2026-12-10', reuniao: null, comentarios: [] },
    { id: 9, titulo: 'Cortes da aula de Casas com legenda', area: 'conteudo', resp: 'social', status: 'andamento', prazo: '2026-12-11', reuniao: null, comentarios: [] },
    { id: 10, titulo: 'Revisar exercícios do módulo de FIIs', area: 'aulas', resp: 'bruno', status: 'andamento', prazo: '2026-12-15', reuniao: null, comentarios: [] },
    { id: 11, titulo: 'Carrossel Tesouro Direto', area: 'conteudo', resp: 'social', status: 'validacao', prazo: '2026-12-10', janela: '12h', reuniao: null, comentarios: [] },
    { id: 12, titulo: 'Vídeo de inscrição evento regional', area: 'eventos', resp: 'yzabella', status: 'validacao', prazo: '2026-12-10', janela: '12h', reuniao: null, comentarios: [] },
    { id: 13, titulo: 'Aula de terça · Casas com Marina', area: 'aulas', resp: 'marina', status: 'feito', prazo: '2026-12-08', reuniao: null, comentarios: [] },
    { id: 14, titulo: 'Confirmação evento B 18/04/27', area: 'eventos', resp: 'rafael', status: 'feito', prazo: '2026-12-07', reuniao: '2026-12-09', comentarios: [] },
    { id: 15, titulo: 'Calendário de posts de janeiro', area: 'conteudo', resp: 'social', status: 'afazer', prazo: '2026-12-18', reuniao: null, comentarios: [] },
    { id: 16, titulo: 'Proposta para parceiro Empresa 3', area: 'convidados', resp: 'comercial', status: 'andamento', prazo: '2026-12-17', reuniao: null, comentarios: [] },
    { id: 17, titulo: 'Responder alunos sem acesso ao módulo 2', area: 'suporte', resp: 'suporte', status: 'feito', prazo: '2026-12-09', reuniao: null, comentarios: [] },
    { id: 18, titulo: 'Mapear salas para Nova unidade', area: 'unidade', resp: 'yzabella', status: 'afazer', prazo: '2026-12-20', reuniao: null, comentarios: [] },
    { id: 19, titulo: 'Definir 3 frentes do curso novo', area: 'curso', resp: 'rafael', status: 'afazer', prazo: '2026-12-19', reuniao: '2026-12-10', comentarios: [] },
    { id: 20, titulo: 'Reels de bastidores do estúdio', area: 'conteudo', resp: 'edicao', status: 'afazer', prazo: '2026-12-16', reuniao: null, comentarios: [] },
    { id: 21, titulo: 'Inscrição no Fórum Entidade C', area: 'eventos', resp: 'yzabella', status: 'andamento', prazo: '2026-12-20', reuniao: null, comentarios: [] },
    { id: 22, titulo: 'Briefing visual para evento regional', area: 'eventos', resp: 'social', status: 'afazer', prazo: '2026-12-22', reuniao: null, comentarios: [] },
  ],

  reunioes: [
    {
      id: '2026-12-11', data: '11/12', hora: '13h', status: 'Hoje', titulo: 'Alinhamento semanal de operação', local: 'Google Meet', participantes: 'Rafael, Yzabella, Paula e Bruno',
      pauta: [
        'Status das 4 tarefas da reunião de 10/12 (0 de 4 concluídas)',
        'Aulas 2027: bater o martelo em terça e quinta',
        'Curso novo: apresentar as 3 frentes escolhidas',
        'Parceiros: lista de prospecção e checagem no Reclame Aqui',
        'Vaga do comercial: perfil e onde divulgar',
      ],
      decisoes: [], tarefas: [], transcricao: '',
    },
    {
      id: '2026-12-10', data: '10/12', hora: '14h', status: 'Feito', titulo: 'Reunião de direção',
      decisoes: ['A reunião serve só para decidir', 'Foco em 4 frentes neste mês', 'Palestras: fazer na mão por enquanto', 'Parcerias: sempre olhar o Reclame Aqui'],
      tarefas: [
        { t: 'Aulas 2027: definir terça e quinta', resp: 'rafael', status: 'afazer' },
        { t: 'Projeto novo: escolher 3 frentes', resp: 'yzabella', status: 'afazer' },
        { t: 'Prospectar parceiros', resp: 'yzabella', status: 'afazer' },
        { t: 'Vaga do comercial', resp: 'yzabella', status: 'afazer' },
      ],
      transcricao: 'Rafael: Vamos combinar que essa reunião é só pra decidir. Discussão longa vai pro WhatsApp... não, vai pro sistema.\nYzabella: Então eu levo as quatro frentes do mês pra próxima pauta.\nRafael: Palestra a gente continua fazendo na mão por enquanto. E parceiro novo, sempre olhar o Reclame Aqui antes.\nYzabella: Fico com projeto novo, parceiros e a vaga do comercial.',
    },
    {
      id: '2026-12-09', data: '09/12', hora: '14h', status: 'Feito', titulo: 'Reunião de direção',
      decisoes: ['Evento B confirmado para 18/04/27', 'Convidado de Leilão entra no dia 15/12'],
      tarefas: [
        { t: 'Confirmar pauta com convidado de Leilão', resp: 'yzabella', status: 'andamento' },
        { t: 'Confirmação evento B 18/04/27', resp: 'rafael', status: 'feito' },
      ],
      transcricao: 'Rafael: O evento B confirmou pra abril.\nYzabella: E o leiloeiro topou o dia 15.',
    },
  ],

  eventosCal: [
    { d: '2026-12-01', t: 'Aula · 20h', tipo: 'aulas' },
    { d: '2026-12-03', t: 'Aula ao vivo · 20h', tipo: 'aulas' },
    { d: '2026-12-04', t: 'Reunião Curso', tipo: 'reunioes' },
    { d: '2026-12-08', t: 'Casas · Marina', tipo: 'aulas' },
    { d: '2026-12-08', t: 'Alinhamento 14h', tipo: 'reunioes' },
    { d: '2026-12-10', t: 'Validações 12h', tipo: 'prazos' },
    { d: '2026-12-10', t: 'Aula 20h', tipo: 'aulas' },
    { d: '2026-12-10', t: 'Reunião 14h', tipo: 'reunioes' },
    { d: '2026-12-11', t: 'Prazo cortes', tipo: 'prazos' },
    { d: '2026-12-11', t: 'Alinhamento 13h', tipo: 'reunioes' },
    { d: '2026-12-15', t: 'Aula Leilão · 20h', tipo: 'aulas' },
    { d: '2026-12-17', t: 'Radar Eventos', tipo: 'eventos' },
    { d: '2026-12-17', t: 'Aula 20h', tipo: 'aulas' },
    { d: '2026-12-18', t: 'Pré-venda', tipo: 'lancamentos' },
    { d: '2026-12-22', t: 'Aula 20h', tipo: 'aulas' },
    { d: '2026-12-29', t: 'Aula 20h', tipo: 'aulas' },
    { d: '2027-01-05', t: 'Aula 20h', tipo: 'aulas' },
    { d: '2027-01-07', t: 'Aula 20h', tipo: 'aulas' },
    { d: '2027-01-12', t: 'Radar: lista final', tipo: 'eventos' },
    { d: '2027-01-15', t: 'Abertura do curso novo', tipo: 'lancamentos' },
    { d: '2027-01-22', t: 'Fórum Entidade C', tipo: 'eventos' },
    { d: '2027-02-05', t: 'Semana Nacional', tipo: 'eventos' },
    { d: '2027-02-19', t: 'Congresso Sul', tipo: 'eventos' },
  ],

  marcos: [
    { m: 'Jan', t: 'Radar', cor: 'blue' }, { m: 'Fev', t: 'Piloto', cor: 'yellow' }, { m: 'Mar', t: 'Estúdio' },
    { m: 'Abr', t: '2º evento', hl: true }, { m: 'Mai', t: 'Turma 2' }, { m: 'Jun', t: 'Balanço' },
    { m: 'Jul', t: 'Parcerias' }, { m: 'Ago', t: 'Fórum' }, { m: 'Set', t: 'Campanha' },
    { m: 'Out', t: 'Escala' }, { m: 'Nov', t: 'Campanha' }, { m: 'Dez', t: 'Meta 2027', goal: true },
  ],

  validacoes: [
    {
      id: 'v1', demanda: 11, janela: '12h', titulo: 'Carrossel Instagram · Tesouro Direto', de: 'social', area: 'Conteúdo e redes',
      link: 'https://drive.empresa.com.br/carrossel-tesouro-10dez', obs: 'Legendas revisadas e sinalização conferida com intérpretes. Pronto para publicar hoje às 18h.',
      slides: ['Como começar no Tesouro Direto com R$ 35', 'Selic, Prefixado ou IPCA+: qual escolher?', 'Onde abrir a conta e quanto custa', 'O passo a passo da primeira compra', 'Salve este post e compartilhe'],
      status: 'pendente',
    },
    {
      id: 'v2', demanda: 12, janela: '12h', titulo: 'Vídeo de inscrição · evento regional', de: 'yzabella', area: 'Eventos e palestras',
      link: 'https://drive.empresa.com.br/video-evento-regional-v2', obs: 'Versão de 90s com legenda. Inscrição precisa sair até sexta.',
      slides: ['Vídeo · 1min30', 'Rafael apresenta a proposta da palestra'],
      status: 'pendente',
    },
    {
      id: 'v3', demanda: null, janela: '17h', titulo: 'Arte do post de bastidores', de: 'social', area: 'Conteúdo e redes',
      link: 'https://drive.empresa.com.br/bastidores-estudio', obs: 'Para publicar amanhã às 9h.',
      slides: ['Bastidores do estúdio novo'],
      status: 'pendente',
    },
  ],

  palestras: [
    { t: 'evento regional', d: '10/04/27', st: 'Inscrição enviada', cor: 'yellow' },
    { t: 'evento B', d: '18/04/27', st: 'Confirmado', cor: 'green' },
  ],
  monitorados: [
    { t: 'Palestrante A', st: 'Ativo' }, { t: 'Entidade C', st: 'Ativo' },
    { t: 'Palestrante B', st: 'Ativo' }, { t: 'Slot monitorado 4', st: 'A definir' },
    { t: 'Slot monitorado 5', st: 'A definir' },
  ],
  radar: [
    { t: 'Fórum Entidade C de Educação Financeira', d: '22/01/27', local: 'São Paulo, SP', desc: 'Trilha dedicada a acessibilidade e impacto social.', prob: 'Alta', p: 92 },
    { t: 'Semana Nacional de Investimentos', d: '05/02/27', local: 'Online', desc: 'Painel aberto para escolas de educação financeira.', prob: 'Média', p: 58 },
    { t: 'Congresso Sul de Mercado de Capitais', d: '19/02/27', local: 'Curitiba, PR', desc: 'Grade focada em gestoras institucionais; vaga limitada.', prob: 'Baixa', p: 22 },
  ],

  aulasMes: {
    '2026-12': [
      { d: '08/12', tema: 'Casas', conv: 'Marina', st: 'Feito' },
      { d: '15/12', tema: 'Leilão', conv: 'Leiloeiro', st: 'A confirmar' },
      { d: '22/12', tema: 'A definir', conv: 'A definir', st: 'A definir' },
      { d: '29/12', tema: 'A definir', conv: 'A definir', st: 'A definir' },
    ],
    '2027-01': [
      { d: '05/01', tema: 'Planejamento do ano', conv: 'Rafael', st: 'A confirmar' },
      { d: '12/01', tema: 'Previdência', conv: 'A definir', st: 'A definir' },
      { d: '19/01', tema: 'A definir', conv: 'A definir', st: 'A definir' },
      { d: '26/01', tema: 'A definir', conv: 'A definir', st: 'A definir' },
    ],
    '2026-11': [
      { d: '03/11', tema: 'Ações', conv: 'Convidado 1', st: 'Feito' },
      { d: '10/11', tema: 'Câmbio', conv: 'Convidado 2', st: 'Feito' },
      { d: '17/11', tema: 'FIIs', conv: 'Bruno', st: 'Feito' },
      { d: '24/11', tema: 'Cripto', conv: 'Convidado 3', st: 'Feito' },
    ],
  },
  parceiros: ['Empresa 1', 'Empresa 2', 'Empresa 3', 'Empresa 4', 'Empresa 5'],

  metas: [
    { t: 'Rafael sem dar aula à noite', st: 'Em andamento' },
    { t: '1ª venda do curso novo', st: 'Em implantação' },
    { t: 'Equipe 100% fora do WhatsApp', st: 'Em andamento' },
  ],

  notas: '',
  todos: [
    { t: 'Revisar tópicos da palestra evento B', ok: false },
    { t: 'Alinhar com Yzabella agenda de janeiro', ok: false },
    { t: 'Separar referências para o curso de ouvintes', ok: false },
    { t: 'Confirmar horário da gravação com Bruno', ok: true },
  ],

  notificacoes: [
    { id: 'n1', t: '2 itens esperando sua validação', s: 'Janela das 12h', link: '#/validacoes', lida: false },
    { id: 'n2', t: 'Pauta da reunião de 11/12 pronta', s: 'Gerada pela IA a partir da transcrição', link: '#/reunioes/2026-12-11', lida: false },
    { id: 'n3', t: 'Radar: 1 evento novo com probabilidade alta', s: 'Fórum Entidade C · 22/01/27', link: '#/eventos', lida: false },
    { id: 'n4', t: 'Paula concluiu "Publicar material de apoio em PDF"', s: 'Aulas ao vivo · ontem', link: '#/area/aulas', lida: true },
  ],
};

// O que cada perfil vê (matriz "Quem vê o quê")
window.ACESSO = {
  fundador: ['visao', 'inicio', 'reunioes', 'calendario', 'demandas', 'validacoes', 'eventos', 'aulas', 'espaco', 'equipe'],
  assistente: ['visao', 'inicio', 'reunioes', 'calendario', 'demandas', 'validacoes', 'eventos', 'aulas'],
  professor: ['visao', 'inicio', 'calendario', 'demandas', 'aulas'],
  equipe: ['visao', 'inicio', 'calendario', 'demandas'],
};

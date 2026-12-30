# Escolher a pasta dos ficheiros Excel

**Porquê:** não ter de escolher os dois ficheiros um a um a cada exportação.

**Comportamento**
- Escolhe-se a pasta uma vez. A app lê os `.xlsx` dela (sem subpastas),
  reconhece cada um pelas colunas e usa o mais recente de cada tipo.
- Ao abrir, se a pasta mudou, carrega só o que for mais recente do que o que
  está em uso. Se não a conseguir ler, fica com os últimos dados guardados.
- Se o browser exigir nova autorização, aparece o botão "Recarregar ficheiros".
- Se faltar um dos ficheiros, diz qual.
- Escolher um a um continua a funcionar; um ficheiro trocado vai para o sítio certo.
- Se o ficheiro mais recente vier estragado mostra-se o erro; não se usa um
  mais antigo em silêncio.
- "Esquecer ficheiros" esquece também a pasta.

**Abordagens**
- Memorizar a pasta e atualizar ao abrir — **escolhida**. Só em browsers com
  `showDirectoryPicker`; nos outros, um botão escolhe os dois ficheiros de uma vez.
- Ler a pasta só quando é escolhida — mais simples, mas obriga a repetir a
  escolha a cada exportação.

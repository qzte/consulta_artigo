# Consulta de Artigos

Consulta de armazém, posição, supermercados e caixas a partir de dois
ficheiros Excel, no próprio dispositivo. Servida pelo GitHub Pages.

| ficheiro | para quê |
| --- | --- |
| `index.html` | a app |
| `sw.js` | cópia local dos ficheiros, para abrir logo e sem rede |
| `consulta_artigos_v2.x.x.html` | a app toda num só ficheiro, para abrir com duplo clique. **Gerado — não editar** |
| `gerar-ficheiro-unico.mjs` | gera o ficheiro anterior |
| `fonts/` | tipos de letra (ver `VENDOR.md`) |
| restantes `.js` | bibliotecas de terceiros (ver `VENDOR.md`) |
| `v2/` | endereço antigo da versão 2; só encaminha para a app. Não apagar |

O `index.html` sozinho não funciona fora do site: para isso é o ficheiro único.

## Publicar uma versão nova

1. Alterar o `index.html` e subir a versão no cabeçalho, no changelog, no
   `<title>`, na meta description e na janela "Ficheiros carregados", no `package.json` e no
   `CACHE_NAME` do `sw.js`.
2. `node gerar-ficheiro-unico.mjs`
3. `npm test` — falha se algum destes passos ficar por fazer.

## Pasta dos ficheiros

Escolhe-se a pasta e a app usa o `.xlsx` mais recente de cada tipo,
reconhecido pelas colunas. No Chrome e no Edge do computador a pasta fica
memorizada e é relida ao abrir a app ou no botão de recarregar; nos outros browsers escolhem-se os dois
ficheiros de uma vez. O Chrome e o Edge não deixam escolher a própria pasta
Transferências, Documentos ou Ambiente de trabalho: tem de ser uma dentro dela.

## Dados guardados no dispositivo

Guardam-se os Excel e os dados já processados a partir deles; estes são
refeitos sempre que a versão da app muda. Na primeira abertura aproveitam-se
os Excel que a versão 1 tiver deixado no dispositivo.

A versão 1 está no histórico do git (última: v1.60.0, commit `277a6bf`).

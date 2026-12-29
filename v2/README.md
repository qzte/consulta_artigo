# Consulta de Artigos — versão 2

A mesma app da versão 1 (que continua na raiz do repositório), mas mais
rápida a abrir. As duas podem ser usadas lado a lado.

| ficheiro | para quê |
| --- | --- |
| `index.html` | a app, servida pelo GitHub Pages em `/v2/` |
| `sw.js` | cópia local dos ficheiros, para abrir logo e sem rede |
| `consulta_artigos_v2.x.x.html` | a app toda num só ficheiro, para abrir com duplo clique. **Gerado — não editar** |
| `gerar-ficheiro-unico.mjs` | gera o ficheiro anterior |
| restantes `.js` | bibliotecas, iguais às da raiz (ver `../VENDOR.md`) |

O `index.html` sozinho não funciona fora do site: para isso é o ficheiro único.

## Publicar uma versão nova

1. Alterar o `index.html` e subir a versão no cabeçalho, no changelog, no
   `<title>`, na meta description e no rodapé, e o `CACHE_NAME` do `sw.js`.
2. `node v2/gerar-ficheiro-unico.mjs`
3. `npm test` — falha se algum destes passos ficar por fazer.

## Dados guardados no dispositivo

A versão 2 guarda os seus dados à parte dos da versão 1. Na primeira
abertura aproveita os ficheiros Excel que a versão 1 já lá tiver; a partir
daí são independentes. Os dados já processados são refeitos a partir do
Excel guardado sempre que a versão da app muda.

# Pinça transportadora com envolvedora stretch integrada

Projeto Next.js com App Router, React e CSS responsivo. A página está em português, inclui as dez seções do estudo, imagens originais e render conceitual, diagramas SVG próprios, fotos externas com atribuição, fontes, filtro de referências, busca de componentes, sequência ilustrada e simulador de produtividade.

## Executar

Requer Node.js 20 ou superior e acesso à internet para instalar dependências.

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Para produção, `npm run build` e `npm start`.

- `app/page.jsx`: componentes, diagramas, interação e estrutura.
- `app/data.js`: peças, referências, fontes e textos.
- `app/globals.css`: estilo, responsividade e impressão.
- `public/images/`: imagens do usuário e render do conceito, locais.

As fotos de fabricantes são carregadas dos URLs oficiais. Não foi possível baixar seus arquivos no ambiente de criação; existe fallback para diagramas SVG. As fotos ilustrativas de busca do chat não estão disponíveis como arquivos recuperáveis e foram substituídas por esquemas próprios e fotos oficiais acessíveis. O botão Imprimir / PDF usa a impressão do navegador. Não foi possível instalar dependências nem executar `next build` neste ambiente sem rede; o código foi verificado estaticamente. Este estudo não é um projeto de fabricação ou especificação certificada de içamento.

## Versão 1.1 — referências visuais

Antes de iniciar o Next.js, execute `npm run images` (requer Node.js 20+ e internet). O script lê `app/image-sources.json`, baixa os arquivos para `public/images/referencias/` e atualiza `app/downloaded-images.json`. Pode ser executado sem instalar as dependências. Use `npm run images -- --force` para tentar atualizar tudo. As imagens já baixadas são usadas localmente; caso falhe, o navegador tenta a URL oficial e mostra aviso se indisponível. Execute novamente o servidor depois do download. Não foi possível baixar os arquivos remotos no ambiente de criação; o ZIP inclui os endereços e o script, não os bytes das novas fotos. As referências são exemplos, não uma seleção dimensionada para fabricação. As fotos e renders pertencem aos respectivos titulares; confira permissões antes de publicação comercial.

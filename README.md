# Gerador de Proposta Comercial — Faculdade Líbano

Ferramenta de apoio comercial: o vendedor **busca o curso**, digita **só o valor** e baixa a proposta em **PDF** no padrão visual da Faculdade Líbano.

**Site:** https://jeanfelipecr-ds.github.io/gerador-proposta-libano/

![Prévia](preview.png)

## Como usar

1. Digite o nome do curso e escolha na lista.
2. Preencha o valor à vista, o parcelado e o adicional da conclusão rápida (4 meses).
3. Clique em **Gerar PDF** e, na janela de impressão, escolha **Salvar como PDF**.

Os valores ficam salvos no navegador para a próxima proposta.

## De onde vêm os dados

Tudo, exceto o preço, é lido **ao vivo** do site público [institutolibanopos.com.br](https://institutolibanopos.com.br):

| Informação | Fonte |
|---|---|
| Catálogo de cursos (busca) | página inicial do site |
| Carga horária, grade, TCC e estágio | página do curso |
| Campanha do mês e portaria do MEC | texto da página do curso |
| **Valores** | digitados pelo vendedor (o site mostra preço cheio, não o negociado) |

Por que ao vivo, e não uma lista copiada: a campanha muda todo mês e o catálogo muda sempre. Uma cópia ficaria desatualizada sem ninguém perceber. O custo disso é que a ferramenta precisa de internet e depende da estrutura atual do site. Se ela mudar, a busca para e a tela avisa.

## Atalho

Um link já pode abrir o curso e os valores preenchidos:

```
index.html#curso=fisioterapia-na-saude-da-mulher&avista=1328,80&parc=119,90&rap=27,90
```

## Técnica

Um único `index.html`, sem build e sem servidor. Ele usa só JavaScript puro, e a fonte (Poppins) e as logos estão embutidas no arquivo. O PDF sai pela impressão do navegador, que gera um arquivo vetorial, leve e com texto selecionável.

---

Ferramenta independente, não oficial, feita por [Jean Felipe Carneiro](https://jeanfelipecr-ds.github.io).

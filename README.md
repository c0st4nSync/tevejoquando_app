# Te vejo quando?

Calendário para casais: compromissos com cores, próximos encontros, ideias de encontro, importação de Google Agenda e iCloud, e sincronização entre dois celulares por código. Funciona no computador e no celular.

![Logo](logo.svg)

## Identidade

- **Logo:** cartão de calendário com dois círculos que se encontram (duas pessoas, um encontro) e uma estrela de destaque.
- **Cores:** Ink `#2B1E3D` · Roxo `#7B3FE4` · Rosa `#D63B7A` · Lilás `#F3EEFB` · Estrela `#FFE27A`.
- **Tipografia:** Fraunces (títulos, itálico) e Nunito (texto e botões), ambas do Google Fonts (licença livre).

## Como rodar

Windows: dê dois cliques em `iniciar.bat`. Na primeira vez ele instala as dependências e gera o site. Depois abre `http://localhost:8321`.

Manualmente:

```powershell
cd app
npm install
npm run build
cd ..
node server.js
```

Para desenvolver com recarga automática: `cd app` e `npm run dev`. O `/ical` é encaminhado para o servidor local.

## Dados

Os dados ficam no navegador de cada pessoa (localStorage). Para sincronizar, copie o código de um celular e cole no outro, em "Sincronizar entre os dois". A importação por link precisa do `server.js`, porque o navegador não consegue buscar o .ics sozinho.

## Estrutura

- `app/`: código React + TypeScript + Tailwind + shadcn/ui.
- `server.js`: serve o build e busca links .ics.
- `tevejoquando.html`: versão anterior em HTML puro, mantida como referência.

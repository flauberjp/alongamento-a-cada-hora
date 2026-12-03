# Alongamento a Cada Hora

Uma pausa para alongar a cada hora, das **9h às 17h**, com um vídeo demonstrativo em cada horário.

Versão standalone, sem dependências: só HTML, CSS e JavaScript puro. Não precisa instalar nada nem rodar build. Também é um PWA: dá para instalar no telefone e usar offline (exceto os vídeos).

## O que o app faz

- **9 horários por dia (9h às 17h)**, cada um com uma sugestão de alongamento diferente (título, instruções curtas e duração sugerida) e um vídeo demonstrativo do YouTube.
- **Marcação:** em cada horário, marque **Alonguei** ou **Não deu**, e desfaça quando quiser. As marcações ficam salvas no navegador (localStorage), por data (`AAAA-MM-DD`) e hora.
- **Progresso:** um anel mostra quantas das 9 pausas do dia já foram feitas, com contagem regressiva para o próximo lembrete e a sequência de dias alongando (dias seguidos com pelo menos uma pausa feita).
- **Lembretes:** um interruptor liga/desliga os lembretes de hora em hora (a escolha fica salva). Na hora da pausa, aparece um banner dentro do app e, se você permitir, uma notificação do navegador.
- **Dias da semana:** os lembretes só disparam nos dias ativados. Por padrão, **segunda a sexta ligados e sábado e domingo desligados** — cada dia pode ser ligado ou desligado separadamente, e dá para restaurar o padrão. Nos dias desativados não há banner, vídeo automático nem notificação; a contagem para o próximo lembrete pula para o próximo dia ativo (por exemplo, sexta depois das 17h → segunda às 9h). Você ainda pode ver e marcar as pausas manualmente num dia desativado, e dias desativados não contam nem quebram a sequência.
- **Vídeos:** cada horário tem o botão **“Ver como fazer”**, que abre o vídeo do YouTube incorporado dentro da própria página (com o link **“Assistir no YouTube”** como alternativa). Quando chega a hora do alongamento, o vídeo daquela pausa abre sozinho e toca em loop, sem som — toque no vídeo para ativar o som. Dá para fechar o vídeo; ele só não reabre naquele horário.
- **Histórico:** veja e corrija as marcações dos últimos 7 dias, navegando entre os dias e voltando para hoje.
- **Responsivo:** o layout se adapta do celular (a partir de 320px) ao computador, com alvos de toque de pelo menos 44px e vídeo em 16:9 ocupando a largura da tela, sem rolagem horizontal.

## Instalar no telefone (PWA)

O app é um PWA e pode ser instalado na tela de início, sem loja de aplicativos. O ícone é um SVG (sem imagens PNG) e o service worker guarda o app para uso offline.

### Android (Chrome)

1. Abra o site (por exemplo, no GitHub Pages) no Chrome.
2. Toque no menu **⋮** e depois em **“Instalar app”** ou **“Adicionar à tela inicial”**.
3. Confirme. O app abre em tela cheia, como um aplicativo instalado.

Também aparece um botão **“Instalar app”** dentro do próprio app quando o navegador oferece a instalação.

### iPhone / iPad (Safari)

1. Abra o site no Safari.
2. Toque em **Compartilhar** (o quadrado com a seta para cima).
3. Toque em **“Adicionar à Tela de Início”** e confirme.

O próprio app mostra essa dica no iPhone/iPad. Limitação do iOS: o ícone da tela de início é um SVG neste projeto; o iOS espera um ícone PNG para mostrar o ícone personalizado — sem um PNG, o iPhone pode mostrar um ícone genérico ou uma captura da página. O app funciona normalmente do mesmo jeito.

### Offline

Depois de instalado (ou da primeira visita servida por http/https), o app abre sem internet: marcações, progresso e histórico funcionam offline. **Os vídeos do YouTube precisam de internet** — sem conexão eles não carregam.

> O service worker só funciona servido por http/https (servidor local ou GitHub Pages, por exemplo). Abrindo o `index.html` direto pelo `file://`, o app funciona normal, mas sem service worker e sem instalação como PWA.

## Como rodar

Não precisa instalar nada, nem rodar build. Escolha uma opção:

### Opção A — abrir o arquivo direto (a mais simples)

1. Baixe ou clone este repositório.
2. Dê dois cliques em `index.html` (ou abra o arquivo no navegador).

Pronto, o app abre. Os vídeos precisam de internet para carregar do YouTube. Sem service worker neste modo (veja acima).

### Opção B — servir localmente com Python

```bash
python3 -m http.server 8000
```

Depois abra no navegador: http://localhost:8000

Para parar o servidor, pressione `Ctrl+C` no terminal.

### Opção C — servir com `npx serve`

```bash
npx serve .
```

Depois abra o endereço que aparecer no terminal (geralmente http://localhost:3000).

> O `npx serve` baixa o pacote `serve` na hora, pela internet. Não é uma dependência do app — é só uma forma de servir os arquivos.

## O que você precisa saber

- **Sem instalação:** não há `package.json`, `node_modules`, build nem banco de dados. São só os arquivos `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js` e `icon.svg`.
- **Seus dados ficam no navegador:** marcações, lembretes, dias da semana e preferências são salvos em `localStorage`, neste navegador e neste aparelho. Apagar os dados do site apaga o histórico. Não há conta, login nem sincronização entre aparelhos.
- **Vídeos precisam de internet:** os vídeos são incorporados do YouTube. Sem internet, o app abre e as marcações funcionam, mas os vídeos não carregam.
- **Lembretes só funcionam com a página aberta:** os lembretes são temporizadores dentro da página, não são agendamentos do servidor nem do sistema. Para receber o aviso na hora, deixe a aba do app aberta. A notificação do navegador também precisa de permissão (o app pede quando você clica em “Ativar notificações do navegador”) e da página aberta.
- **Autoplay sem som:** os navegadores só permitem reprodução automática sem som. Por isso, o vídeo que abre sozinho na hora da pausa começa mudo e em loop — toque no vídeo para ativar o som.

## Estrutura dos arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | Estrutura da página (título, anel de progresso, banner, lista de horários, histórico, lembretes e dias da semana). |
| `styles.css` | Toda a aparência do app (cores, modo claro/escuro, anel, banner, botões e o layout responsivo). |
| `app.js` | Toda a lógica: horários, marcações, progresso, sequência, lembretes, dias da semana, vídeos, histórico e instalação do PWA. |
| `manifest.webmanifest` | Manifesto do PWA (nome, cores, ícone e tela de início). |
| `sw.js` | Service worker: guarda o app para uso offline. |
| `icon.svg` | Ícone do app (SVG, texto). |
| `README.md` | Este arquivo. |
| `.gitignore` | Ignora arquivos de sistema e de editores; não há nada para instalar ou gerar. |

## Vídeos

Os vídeos são do YouTube, incorporados pelo endpoint oficial (`youtube.com/embed/<id>`), com `referrerpolicy="strict-origin-when-cross-origin"` e `playsinline=1`, para tocarem dentro da página.

| Hora | Alongamento | Vídeo |
| --- | --- | --- |
| 9h | Pescoço e ombros | `kxfQD9Q56xE` |
| 10h | Coluna e costas | `BMdYxIDt5Ys` |
| 11h | Punhos e mãos | `1QVa_he8a5g` |
| 12h | Quadril e pernas | `YL3rRHUIlBM` |
| 13h | Pausa do meio-dia | `-DV3i-uKBKM` |
| 14h | Peito e postura | `DpX8XIDJ0LU` |
| 15h | Laterais do tronco | `fUPjQkAgkzU` |
| 16h | Pernas e panturrilhas | `GTOBvb45lgg` |
| 17h | Corpo todo para fechar o dia | `awajs2TNZGY` |

## Diferenças em relação à versão original (Muse)

A versão original rodava no ambiente do Muse, com servidor, banco de dados e agendamentos de hora em hora no servidor. Esta versão standalone reproduz o mesmo comportamento usando só o navegador:

- O banco de dados virou `localStorage`.
- As ações do servidor viraram funções em `app.js`.
- Os lembretes agendados no servidor viraram temporizadores dentro da página (só disparam com a página aberta).
- O widget de progresso da tela inicial do Muse não existe aqui — o progresso aparece no anel da própria página.
- Os lembretes do servidor (todos os dias, 9h–17h) viraram a configuração de dias da semana: por padrão só de segunda a sexta, configurável dia a dia.

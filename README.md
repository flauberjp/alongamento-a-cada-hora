# Alongamento a Cada Hora

Uma pausa para alongar a cada hora, das **9h às 17h**, com um vídeo demonstrativo em cada horário.

Versão standalone, sem dependências: só HTML, CSS e JavaScript puro. Não precisa instalar nada nem rodar build.

## O que o app faz

- **9 horários por dia (9h às 17h)**, cada um com uma sugestão de alongamento diferente (título, instruções curtas e duração sugerida) e um vídeo demonstrativo do YouTube.
- **Marcação:** em cada horário, marque **Alonguei** ou **Não deu**, e desfaça quando quiser. As marcações ficam salvas no navegador (localStorage), por data (`AAAA-MM-DD`) e hora.
- **Progresso:** um anel mostra quantas das 9 pausas do dia já foram feitas, com contagem regressiva para o próximo lembrete e a sequência de dias alongando (dias seguidos com pelo menos uma pausa feita).
- **Lembretes:** um interruptor liga/desliga os lembretes de hora em hora (a escolha fica salva). Na hora da pausa, aparece um banner dentro do app e, se você permitir, uma notificação do navegador.
- **Vídeos:** cada horário tem o botão **“Ver como fazer”**, que abre o vídeo do YouTube incorporado dentro da própria página (com o link **“Assistir no YouTube”** como alternativa). Quando chega a hora do alongamento, o vídeo daquela pausa abre sozinho e toca em loop, sem som — toque no vídeo para ativar o som. Dá para fechar o vídeo; ele só não reabre naquele horário.
- **Histórico:** veja e corrija as marcações dos últimos 7 dias, navegando entre os dias e voltando para hoje.

## Como rodar

Não precisa instalar nada, nem rodar build. Escolha uma opção:

### Opção A — abrir o arquivo direto (a mais simples)

1. Baixe ou clone este repositório.
2. Dê dois cliques em `index.html` (ou abra o arquivo no navegador).

Pronto, o app abre. Os vídeos precisam de internet para carregar do YouTube.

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

- **Sem instalação:** não há `package.json`, `node_modules`, build nem banco de dados. São só os arquivos `index.html`, `styles.css` e `app.js`.
- **Seus dados ficam no navegador:** marcações, lembretes e preferências são salvos em `localStorage`, neste navegador e neste aparelho. Apagar os dados do site apaga o histórico. Não há conta, login nem sincronização entre aparelhos.
- **Vídeos precisam de internet:** os vídeos são incorporados do YouTube. Sem internet, o app abre e as marcações funcionam, mas os vídeos não carregam.
- **Lembretes só funcionam com a página aberta:** os lembretes são temporizadores dentro da página, não são agendamentos do servidor nem do sistema. Para receber o aviso na hora, deixe a aba do app aberta. A notificação do navegador também precisa de permissão (o app pede quando você clica em “Ativar notificações do navegador”) e da página aberta.
- **Autoplay sem som:** os navegadores só permitem reprodução automática sem som. Por isso, o vídeo que abre sozinho na hora da pausa começa mudo e em loop — toque no vídeo para ativar o som.

## Estrutura dos arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | Estrutura da página (título, anel de progresso, banner, lista de horários, histórico e configurações). |
| `styles.css` | Toda a aparência do app (cores, modo claro/escuro, anel, banner, botões). |
| `app.js` | Toda a lógica: horários, marcações, progresso, sequência, lembretes, vídeos e histórico. |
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

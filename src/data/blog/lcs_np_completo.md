---
banner_alt: Longest Common Subsequence
banner: https://images.unsplash.com/photo-1732046801426-f32529468176?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
title_prefix: lcs
title: O git diff é fácil. O LCS geral é NP-completo.
description: A Subsequência Comum Mais Longa resolve o git diff em tempo quadrático com programação dinâmica. Troque duas strings por z strings e o problema vira NP-completo. Eu mostro a prova por redução a partir de CLIQUE.
date: '2026-12-18'
---

# O `git diff` é fácil. O LCS geral é NP-completo.

Todo dia eu rodo `git diff` sem pensar. Ele devolve em milissegundos quais linhas sumiram e quais apareceram, mesmo em arquivo grande. Nunca parei pra me perguntar por que isso é rápido.

Aí cursei Teoria da Computação no doutorado (PPGI0084, UnB, com o professor Thiago de Paulo Faleiros) e o seminário que eu apresentei foi justamente sobre o problema que está embaixo do `diff`: a **Subsequência Comum Mais Longa** (_Longest Common Subsequence_, LCS).

A pegadinha é que o mesmo problema tem duas caras. Com **duas** sequências, ele cabe numa tabela e roda em $\Theta(mn)$. Com **$z$ sequências**, onde $z$ faz parte da entrada, ele é **NP-completo**. A mudança de 2 para $z$ parece inocente e muda tudo.

Esse post é o seminário escrito em formato de gente. Tem a programação dinâmica, o código, e a prova da NP-completude do começo ao fim.

## O que é uma subsequência

$w$ é subsequência de $s$ se eu consigo obter $w$ apagando zero ou mais símbolos de $s$ **sem trocar a ordem**.

Isso não é _substring_. Os símbolos não precisam ser vizinhos. Pegue duas strings:

```
X = A B C A B
Y = B C B A C
```

`BCA` é subsequência das duas: em `X` ela está nas posições 2, 3, 4, em `Y` nas posições 1, 2, 4. Tem comprimento 3. `BCB` também serve. Nenhuma comum de comprimento 4 existe.

[Duas linhas de caixinhas, X = A B C A B em cima e Y = B C B A C embaixo. Setas verdes ligam o B, o C e o A de X aos B, C e A de Y, mostrando o casamento de BCA. Os símbolos A e B finais de X e o B e C finais de Y ficam em branco.]

Formalmente, são duas versões do problema:

- **Otimização:** dadas $X \in \Sigma^m$ e $Y \in \Sigma^n$, calcule $\ell^* = \max\{|w| : w \text{ subsequência de } X \text{ e de } Y\}$ e uma $w$ que atinja esse valor.
- **Decisão:** $\text{LCS}_2 = \{\langle X, Y, k \rangle \mid \text{existe subsequência comum } w \text{ com } |w| \ge k\}$.

A versão de decisão importa porque classes como P e NP são definidas sobre problemas de decisão. A relação entre as duas é direta: $\langle X, Y, k \rangle \in \text{LCS}_2 \iff \ell^* \ge k$. No exemplo, $\langle \texttt{ABCAB}, \texttt{BCBAC}, 3 \rangle$ está na linguagem e com $k = 4$ não está.

## Por que o `git diff` é isso

Trate cada **linha** do arquivo como um símbolo. A LCS entre a versão antiga e a nova são as linhas que **não mudaram**, na mesma ordem. O resto vira remoção (`-`) ou inserção (`+`).

| Aplicação | Cada símbolo é | A subsequência comum mostra |
|---|---|---|
| `git diff` | uma linha | o que não mudou |
| Merge de edições | uma linha | a base que as versões compartilham |
| Bioinformática | uma base do DNA | trechos conservados |
| Detecção de plágio | uma palavra | o quanto dois textos se parecem |
| Análise de logs | um evento | o que duas execuções têm em comum |

Um detalhe que eu gosto: o `git diff` não usa a tabela que eu vou mostrar abaixo. Por padrão ele usa o algoritmo de Myers (1986), com tempo $O(ND)$, onde $N = m + n$ e $D$ é o número de edições. Quando os arquivos são parecidos, $D$ é pequeno e o algoritmo voa. Mas é o mesmo problema, só que com uma solução mais esperta pro caso comum.

## Caso base: duas strings e uma tabela

A ideia da programação dinâmica é olhar para **prefixos**. Seja $L(i, j)$ o comprimento de uma LCS dos prefixos $X_i = x_1 \cdots x_i$ e $Y_j = y_1 \cdots y_j$. A resposta que eu quero é $L(m, n)$.

São $(m+1)(n+1)$ subproblemas, e cada um só precisa olhar para os **últimos** símbolos $x_i$ e $y_j$:

$$
L(i, j) =
\begin{cases}
0 & \text{se } i = 0 \text{ ou } j = 0 \\
L(i-1, j-1) + 1 & \text{se } i, j > 0 \text{ e } x_i = y_j \\
\max\{L(i-1, j),\ L(i, j-1)\} & \text{se } i, j > 0 \text{ e } x_i \neq y_j
\end{cases}
$$

Três casos, e todos têm explicação direta:

- **Base:** prefixo vazio não tem nada em comum com ninguém.
- **Match:** os últimos símbolos são iguais, então eles podem fechar a subsequência. Eu pego a melhor das strings sem eles e somo 1.
- **Mismatch:** os últimos símbolos diferem, então pelo menos um deles fica de fora. Eu tento descartar cada um e fico com o melhor.

### O código

Eu não confio em algoritmo que eu só li. Então escrevi, rodei e conferi com os números do seminário:

```python
def lcs(x: str, y: str) -> str:
    m, n = len(x), len(y)
    L = [[0] * (n + 1) for _ in range(m + 1)]

    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if x[i - 1] == y[j - 1]:
                L[i][j] = L[i - 1][j - 1] + 1
            else:
                L[i][j] = max(L[i - 1][j], L[i][j - 1])

    # reconstrução: do canto (m, n) até a borda, ao contrário
    i, j, out = m, n, []
    while i > 0 and j > 0:
        if x[i - 1] == y[j - 1]:
            out.append(x[i - 1])
            i -= 1
            j -= 1
        elif L[i - 1][j] >= L[i][j - 1]:
            i -= 1  # empate: sobe
        else:
            j -= 1

    return "".join(reversed(out))


print(lcs("ABCAB", "BCBAC"))  # BCA
```

### A tabela, célula por célula

Com $X = \texttt{ABCAB}$ nas linhas e $Y = \texttt{BCBAC}$ nas colunas, a tabela preenchida fica assim:

|   | ε | B | C | B | A | C |
|---|---|---|---|---|---|---|
| **ε** | 0 | 0 | 0 | 0 | 0 | 0 |
| **A** | 0 | 0 | 0 | 0 | 1 | 1 |
| **B** | 0 | 1 | 1 | 1 | 1 | 1 |
| **C** | 0 | 1 | 2 | 2 | 2 | 2 |
| **A** | 0 | 1 | 2 | 2 | 3 | 3 |
| **B** | 0 | 1 | 2 | 3 | 3 | 3 |

Alguns passos pra pegar o jeito:

- $i = 1, j = 1$: `A` $\neq$ `B`. Mismatch: $\max\{L[0][1], L[1][0]\} = \max\{0, 0\} = 0$.
- $i = 1, j = 4$: `A` $=$ `A`. Match: $L[1][4] = L[0][3] + 1 = 1$.
- $i = 3, j = 3$: `C` $\neq$ `B`. Mismatch: $\max\{L[2][3], L[3][2]\} = \max\{1, 2\} = 2$.
- $i = 4, j = 4$: `A` $=$ `A`. Match: $L[4][4] = L[3][3] + 1 = 3$.
- Fim: $L[5][5] = 3$.

[Tabela 6x6 de células quadradas com cabeçalho B C B A C na horizontal e A B C A B na vertical. Células de match em verde claro, a célula final (5,5) com o valor 3 destacada por borda laranja grossa, e as duas células de origem do último max com borda tracejada.]

### Reconstruindo a resposta

O número 3 diz o **tamanho**. Pra recuperar uma subsequência de fato, eu volto do canto $(5, 5)$ até a borda, e a cada passo decido:

1. Símbolos iguais: emito o símbolo e ando na **diagonal**.
2. Diferentes: vou para a célula vizinha de maior valor. Em **empate**, eu subo.

Sai `A` em $(4, 4)$, `C` em $(3, 2)$ e `B` em $(2, 1)$. Como eu emito de trás para frente, cada letra entra na frente do resultado: $w = \texttt{BCA}$.

Dá pra ter mais de uma LCS. O critério de desempate muda qual delas aparece, mas nunca o comprimento. Com outra regra, eu poderia ter tirado `BCB`.

### Custo

- **Tempo:** $(m+1)(n+1)$ células, cada uma com uma comparação e um `max` de duas entradas já prontas, $O(1)$. Preencher é $\Theta(mn)$. Reconstruir é $O(m + n)$, porque cada passo diminui $i$, $j$ ou ambos.
- **Espaço:** a tabela guarda $\Theta(mn)$ valores. Se eu só quiser o **comprimento** e não a string, duas linhas bastam: $O(\min(m, n))$.

Com $N = m + n$ o tamanho da entrada, $mn \le N^2$, então o algoritmo é $O(N^2)$. Polinomial no tamanho da entrada.

Pra decisão é só preencher a tabela e aceitar se $L(m, n) \ge k$. Logo, $\text{LCS}_2 \in \text{P}$.

Fim da parte boa. Agora vem a parte que dá trabalho.

## Caso geral: $z$ sequências

E se eu quiser a subsequência comum de **três** strings? Ou dez? A saída natural é a mesma: uma tabela com uma dimensão por string.

O problema é o tamanho dela. Cada string adiciona uma dimensão:

$$
\prod_{i=1}^{z} (|s_i| + 1) \text{ células, ou } (\ell + 1)^z \text{ para } z \text{ strings de tamanho } \ell
$$

Com $\ell = 1000$:

| $z$ | Células | Sensação |
|---|---|---|
| 2 | $10^6$ | instantâneo |
| 3 | $10^9$ | pesado |
| 10 | $10^{30}$ | inviável |

[Três desenhos lado a lado. À esquerda, uma grade 2D verde (z = 2, 10^6 células). No meio, um cubo laranja (z = 3, 10^9 células). À direita, uma pilha de retângulos vermelhos sobrepostos com reticências (z = 10, 10^30 células). Setas ligam um desenho ao outro.]

O detalhe que quebra tudo: $z$ **vem na entrada**. A programação dinâmica só é polinomial quando $z$ é uma constante fixa. Se $z$ cresce junto com o problema, o expoente cresce junto.

Pergunta honesta: será que existe um jeito mais esperto, ou o problema é difícil de verdade? A formalização:

$$
\text{LCS} = \left\{ \langle \Sigma, S, k \rangle \;\middle|\; S = \{s_1, \dots, s_z\} \subseteq \Sigma^*,\ z \ge 1,\ k \in \mathbb{N},\ \exists w : |w| \ge k,\ w \text{ subsequência de todo } s_i \right\}
$$

Esse é o problema **SR10** do Garey e Johnson (1979), e Maier provou em 1978 que ele é NP-completo. Eu vou provar aqui.

## Estratégia da prova

Pelo Sipser (definição 7.34), $B$ é **NP-completo** se:

1. $B \in \text{NP}$, e
2. toda $A \in \text{NP}$ reduz a $B$ em tempo polinomial.

Não preciso reduzir _todo_ problema de NP a LCS. Pelo teorema 7.36, basta reduzir **um** problema NP-completo conhecido. A cadeia que eu uso é:

$$
\text{3SAT} \le_P \text{CLIQUE} \le_P \text{LCS}
$$

A primeira seta é clássica (Sipser). A segunda é a construção do seminário. O raciocínio por trás é esse: se existisse um algoritmo rápido para LCS, eu montaria um decisor rápido para CLIQUE (redução, depois LCS) e, por consequência, para tudo em NP. Então **LCS é pelo menos tão difícil quanto CLIQUE**.

### Passo 1: LCS está em NP

Preciso mostrar que, se a resposta é "sim", existe um certificado que eu confiro rápido. O certificado é a própria string $c$.

O verificador $M$, sobre $\langle \Sigma, S, k \rangle$ e $c$:

1. Se $|c| < k$, ou $|c| > \min_i |s_i|$, ou $c \notin \Sigma^*$: **rejeita**.
2. Para cada $s_i$: varra $s_i$ com um ponteiro, casando cada símbolo de $c$ em ordem. Se $s_i$ acabar antes de $c$, **rejeita**.
3. Se todas as strings terminaram: **aceita**.

Isso é uma varredura gulosa, e a ordem do casamento importa menos do que parece: pegar sempre o match mais à esquerda é seguro, porque deixa o máximo de texto sobrando para os próximos símbolos. O tempo é $O(\sum_i |s_i|)$, linear na entrada. Uma máquina de Turing não determinística só precisa **chutar** $c$ e rodar os passos 1 a 3.

```python
def is_subseq(w, s):
    it = iter(s)
    return all(c in it for c in w)


def verify(strings, c, k):
    if len(c) < k or len(c) > min(len(s) for s in strings):
        return False
    return all(is_subseq(c, s) for s in strings)
```

A linha do `is_subseq` é o ponteiro guloso. O `c in it` consome o iterador até achar o símbolo, então cada símbolo de `c` só pode casar _depois_ do anterior. Pequena e bonita, e é a verificação inteira.

Logo, $\text{LCS} \in \text{NP}$.

### Passo 2: CLIQUE

Uma **$k$-clique** num grafo é um conjunto de $k$ vértices dois a dois adjacentes.

$$
\text{CLIQUE} = \{\langle G, k \rangle \mid G = (V, E) \text{ tem uma } k\text{-clique}\}
$$

Num grafo com vértices $a, b, c, d$ e arestas $ab$, $ac$, $bc$, $cd$:

- $k = 3$: $\{a, b, c\}$ é clique.
- $k = 4$: faltam $ad$ e $bd$. Sem 4-clique.

CLIQUE está em NP (o certificado é a clique) e é NP-completo: a redução 3SAT $\le_P$ CLIQUE monta, para cada cláusula, um grupo de três vértices, com arestas entre literais que não se contradizem. Eu não vou refazer essa aqui. O Sipser faz melhor do que eu.

## A redução CLIQUE $\le_P$ LCS

Agora o coração do trabalho. Eu preciso de uma função $f$, computável em tempo polinomial, tal que:

$$
\langle G, k \rangle \in \text{CLIQUE} \iff f(\langle G, k \rangle) \in \text{LCS}
$$

### A intuição: strings são filtros

A construção usa três ideias:

- **Vértice vira símbolo.** O alfabeto é o conjunto de vértices.
- **Conjunto vira subsequência.** Uma subsequência estritamente crescente representa um conjunto de vértices.
- **Não-aresta vira filtro.** Cada par $\{u, v\}$ que **não** é aresta gera uma string que **barra** qualquer conjunto contendo $u$ e $v$ juntos.

Uma subsequência comum precisa passar por **todos** os filtros. Passar por todos significa que nenhum par proibido aparece. Nenhum par proibido significa que o conjunto é uma clique. E o threshold $k$ pede que ela tenha tamanho $k$.

### A construção

Sobre $\langle G, k \rangle$ com $G = (V, E)$ e $V = \{1, \dots, n\}$, a função $F$ faz:

1. $\Sigma \leftarrow V$ e $s_0 \leftarrow 1\,2 \cdots n$.
2. Para cada $u < v$ com $\{u, v\} \notin E$:
   $$s_{uv} \leftarrow \overrightarrow{V \setminus \{u\}} \cdot \overrightarrow{V \setminus \{v\}}$$
   (os vértices em ordem crescente, sem $u$, seguidos dos vértices em ordem crescente, sem $v$).
3. Saída: $\langle \Sigma, \{s_0\} \cup \{s_{uv}\}, k \rangle$.

A string $s_0$ obriga a subsequência a ser **crescente e sem repetição**, então ela é um conjunto. Cada $s_{uv}$ tem dois blocos, e cada bloco é crescente.

### Exemplo no grafo pequeno

Com $a < b < c < d$ e não-arestas $ad$ e $bd$:

```
s0  = a b c d
s_ad = b c d | a b c      (sem a | sem d)
s_bd = a c d | a b c      (sem b | sem d)
```

[Três linhas de caixinhas com letras. A primeira, s0, tem a b c d com todas as letras. A segunda, s_ad, tem b c d, uma barra vertical, e a b c. A terceira, s_bd, tem a c d, uma barra vertical, e a b c. Rótulos à direita explicam "sem a | sem d" e "sem b | sem d". As letras de abc no segundo bloco ficam em verde na versão com k = 3.]

- $k = 3$: `abc` cabe em `s0`, no 2º bloco de `s_ad` e no 2º bloco de `s_bd`. ✓ Isso é a clique $\{a, b, c\}$.
- $k = 4$: `abcd` trava em `s_ad`. O `a` só casa no 2º bloco, e depois dele não sobra `d`. ✗ Sem 4-clique.

Eu conferi isso rodando a redução em código, com força bruta nos subconjuntos:

```python
from itertools import combinations


def reduce_clique(n, edges, k):
    V = list(range(1, n + 1))
    E = {frozenset(e) for e in edges}
    strings = [V[:]]  # s0

    for u, v in combinations(V, 2):
        if frozenset((u, v)) not in E:
            strings.append([x for x in V if x != u] + [x for x in V if x != v])

    return strings, k


def lcs_bruteforce(strings, k):
    V = sorted(set(strings[0]))
    return any(
        all(is_subseq(list(w), s) for s in strings)
        for w in combinations(V, k)
    )


arestas = [(1, 2), (1, 3), (2, 3), (3, 4)]  # ab, ac, bc, cd
for k in (3, 4):
    S, k = reduce_clique(4, arestas, k)
    print(k, lcs_bruteforce(S, k))
# 3 True
# 4 False
```

Bateu com o slide. O `lcs_bruteforce` testa só subconjuntos crescentes, o que basta aqui porque o `s0` já força essa forma.

## O lema fundamental

Tudo depende de uma propriedade dos filtros $s_{uv}$, e é nela que eu gastei mais tempo pra entender.

> **Lema.** Seja $w$ estritamente crescente e $W$ o conjunto de seus símbolos. Para $u < v$:
> $$w \text{ é subsequência de } s_{uv} \iff \{u, v\} \not\subseteq W$$

Ou seja: $s_{uv}$ aceita exatamente os conjuntos que **não têm $u$ e $v$ juntos**.

**($\Leftarrow$)** Se $u \notin W$, então $w$ cabe inteira no 1º bloco ($V \setminus \{u\}$, crescente). Se $v \notin W$, cabe inteira no 2º bloco. Em qualquer dos casos, $w$ é subsequência.

**($\Rightarrow$)** Suponha $u, v \in W$. Como $u$ não está no 1º bloco, ele só pode casar no 2º. E como $w$ é crescente, $v$ vem _depois_ de $u$ em $w$, então também teria que casar no 2º bloco. Mas o 2º bloco é $V \setminus \{v\}$ e não contém $v$. Contradição.

Em ação, sobre $s_{ad}$ (blocos `bcd` e `abc`):

- $w = \texttt{bcd}$ (sem `a`): cabe no bloco 1.
- $w = \texttt{abc}$ (sem `d`): cabe no bloco 2.
- $w = \texttt{acd}$: o `a` casa no bloco 2, e depois dele não tem `d`. Não cabe.

[Linha de caixinhas com s_ad = b c d, barra, a b c. Na terceira variação, w = acd: o A e o C do bloco 2 ficam em verde, e um quadrado vermelho tracejado com "d? ✗" aparece depois do C, onde o D deveria estar.]

## Corretude: nos dois sentidos

### Clique $\Rightarrow$ subsequência comum

Se $G$ tem uma $k$-clique $C$:

1. Seja $w = \overrightarrow{C}$: os vértices de $C$ em ordem crescente, com $|w| = k$.
2. $w$ cabe em $s_0$, porque contém vértices em ordem.
3. Para toda não-aresta $\{u, v\}$ com $u < v$: como $C$ é clique, $\{u, v\} \not\subseteq C$.
4. Pelo lema, $w$ é subsequência de $s_{uv}$.

Logo $w$ é subsequência comum de tamanho $k$, e $f(\langle G, k \rangle) \in \text{LCS}$.

### Subsequência comum $\Rightarrow$ clique

Se existe subsequência comum $w$ com $|w| \ge k$:

1. $w$ cabe em $s_0$, então é crescente e sem repetição. Seja $W$ o conjunto dos seus símbolos, com $|W| = |w| \ge k$.
2. Suponha por absurdo que existam $u, v \in W$ ($u < v$) **não adjacentes**. Então $s_{uv}$ existe, e $w$ cabe nela.
3. Pelo lema, $\{u, v\} \not\subseteq W$. Contradição com $u, v \in W$.
4. Logo todo par de $W$ é aresta. Pegue $k$ vértices de $W$ e eu tenho uma $k$-clique.

As duas direções fecham. $\langle G, k \rangle \in \text{CLIQUE} \iff f(\langle G, k \rangle) \in \text{LCS}$.

## A redução é polinomial?

Uma redução correta e exponencial não serve pra nada. Então eu conto o tamanho da saída para um grafo com $n$ vértices:

| Grandeza | Valor | Limite |
|---|---|---|
| Alfabeto $\Sigma$ | $n$ símbolos | $n$ |
| Nº de strings | $1 + \#\{\text{não-arestas}\}$ | $\le 1 + \binom{n}{2} \le n^2$ |
| Tamanho de $s_0$ | $n$ | $n$ |
| Tamanho de cada $s_{uv}$ | $(n-1) + (n-1)$ | $2n - 2$ |
| Total de símbolos | $n + \sum_{\{u,v\} \notin E} (2n - 2)$ | $O(n^3)$ |
| Threshold | $k$ (copiado) | $k \le n$ |

[Retângulo largo de altura 1 com s0 (n símbolos) no topo, e uma pilha de até n² retângulos de duas metades, rosa, abaixo dele, com a largura total marcada como 2n − 2. Uma chave à esquerda indica "≤ n² strings", e embaixo uma etiqueta verde "Área ≤ n² · 2n = O(n³)".]

O tempo de $F$ é $O(n^2)$ pares $u < v$, cada um testado em $O(1)$ contra $E$, e a escrita de $O(n)$ símbolos por par. Total: $O(n^3)$, polinomial.

## Conclusão: LCS é NP-completo

Juntando as três peças:

1. $\text{LCS} \in \text{NP}$: o certificado é a string $c$, verificada em tempo linear.
2. CLIQUE é NP-completo (Sipser).
3. $\text{CLIQUE} \le_P \text{LCS}$: a $f$ roda em $O(n^3)$.

Logo, LCS é NP-completo. Se alguém achar um algoritmo polinomial para ele, $\text{P} = \text{NP}$.

Resumindo as duas caras do problema:

- $z = 2$ (o `git diff`): $\Theta(mn)$, está em **P**.
- $z$ livre (parte da entrada): **NP-completo**.

## O bônus: pseudopolinomialidade

Essa foi a última parte do seminário e é a que eu mais gosto, porque desmonta um truque que dá pra tentar.

Um algoritmo é **pseudopolinomial** se roda em tempo polinomial no _valor_ dos números da entrada, e não no seu número de bits. O exemplo clássico é SUBSET-SUM: a programação dinâmica roda em $O(n \cdot t)$, onde $t$ é o alvo. Mas $t$ ocupa só $\log t$ bits, então $t$ é **exponencial** no tamanho da entrada. Polinomial no valor, exponencial na entrada.

Será que o LCS escapa por aí? Será que dá pra dizer que a tabela só é grande porque eu fui descuidado com o valor de $k$?

Não dá. Em LCS o valor $k$ **já é polinomial no tamanho da entrada**:

- Se $k > \min_i |s_i|$, eu rejeito na hora.
- A redução gera $k \le |V|$.

Ou seja, mesmo com os números limitados por um polinômio, o problema continua NP-completo. Em linguagem de Garey e Johnson, LCS é **NP-completo no sentido forte**. Isso fecha a porta: **não existe algoritmo pseudopolinomial para LCS, a menos que $\text{P} = \text{NP}$**. A tabela de tamanho $\prod_i (|s_i| + 1)$ é polinomial só quando $z$ é fixo.

## O que eu levei disso

**O tamanho do $z$ muda a classe do problema.** Eu fiquei com essa lição de engenharia: uma restrição que parece detalhe (quantas strings eu vou comparar?) decide se eu resolvo em milissegundos ou se eu briguei com o universo. Quando alguém fala "é só a LCS", a primeira pergunta é: de quantas sequências?

**Merge não resolve o caso difícil.** O caso de uso que mais parece pedir mais de duas sequências é o merge de três versões. Os merges de três vias, como o `diff3`, resolvem isso rodando comparações **par a par** contra a versão base. Eles evitam o caso geral em vez de resolvê-lo.

**Pra provar NP-completude, a redução é o produto.** A parte que eu levei de volta pro trabalho foi a técnica: "transforme o problema difícil em filtros e veja o que passa por todos". Grafo vira strings, não-aresta vira filtro, clique vira o que sobrevive. É um jeito de pensar que serve fora da teoria.

Se você usa `git diff` todo dia, agora sabe a história por trás: um problema que é fácil com duas strings e impossível (até prova em contrário sobre P e NP) com muitas.

## Referências

- Cormen, T. H.; Leiserson, C. E.; Rivest, R. L.; Stein, C. (2012). _Algoritmos: Teoria e Prática_ (3ª ed.). Elsevier, seção 15.4.
- Garey, M. R.; Johnson, D. S. (1979). _Computers and Intractability_. W. H. Freeman. Problema SR10.
- Maier, D. (1978). The complexity of some problems on subsequences and supersequences. _Journal of the ACM_, 25(2):322–336.
- Myers, E. W. (1986). An $O(ND)$ difference algorithm and its variations. _Algorithmica_, 1(1–4):251–266.
- Sipser, M. (2007). _Introdução à Teoria da Computação_ (2ª ed.). Cengage Learning.

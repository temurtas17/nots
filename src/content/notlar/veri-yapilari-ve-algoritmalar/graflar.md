---
title: Graflar, BFS ve DFS
description: Düğümler ve aralarındaki bağlantılar. Harita, sosyal ağ, bağımlılık sırası; hepsi aynı iki gezinme yöntemiyle çözülür.
order: 6
---

> **Kısaca:** Graf, **düğümler** (vertex) ve onları bağlayan **kenarlardan** (edge) oluşur. Genelde **komşuluk listesiyle** saklanır. İki temel gezinme: **BFS** katman katman ilerler (kuyruk), **DFS** bir yolu sonuna kadar takip eder (stack / özyineleme). İkisi de **O(V + E)**.

## Türleri

- **Yönsüz** (arkadaşlık: iki taraflı) / **yönlü** (takip etme: tek taraflı).
- **Ağırlıksız** / **ağırlıklı** (yollar arası mesafe, maliyet).
- **Döngülü** / **döngüsüz**. Yönlü ve döngüsüz grafa **DAG** denir (görev bağımlılıkları, derleme sırası).
- Ağaç, aslında döngüsüz ve bağlı bir graftır.

## Nasıl saklanır?

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 240" role="img" aria-label="A'dan F'ye altı düğümlü yönsüz bir graf ve komşuluk listesi. A'dan başlayan BFS katmanları: A 0, B ve C 1, D ve E 2, F 3.">
<line class="ln" x1="60" y1="120" x2="170" y2="55"/><line class="ln" x1="60" y1="120" x2="170" y2="185"/><line class="ln" x1="170" y1="55" x2="170" y2="185"/>
<line class="ln" x1="170" y1="55" x2="290" y2="55"/><line class="ln" x1="170" y1="185" x2="290" y2="185"/>
<line class="ln" x1="290" y1="55" x2="400" y2="120"/><line class="ln" x1="290" y1="185" x2="400" y2="120"/>
<circle class="box hl" cx="60" cy="120" r="21"/><circle class="box" cx="170" cy="55" r="21"/><circle class="box" cx="170" cy="185" r="21"/>
<circle class="box" cx="290" cy="55" r="21"/><circle class="box" cx="290" cy="185" r="21"/><circle class="box" cx="400" cy="120" r="21"/>
<text class="c b" x="60" y="120">A</text><text class="c b" x="170" y="55">B</text><text class="c b" x="170" y="185">C</text>
<text class="c b" x="290" y="55">D</text><text class="c b" x="290" y="185">E</text><text class="c b" x="400" y="120">F</text>
<text class="c sm acc" x="60" y="84">0</text><text class="c sm acc" x="170" y="20">1</text><text class="c sm acc" x="170" y="222">1</text>
<text class="c sm acc" x="290" y="20">2</text><text class="c sm acc" x="290" y="222">2</text><text class="c sm acc" x="400" y="84">3</text>
<line class="grid" x1="448" y1="16" x2="448" y2="224"/>
<text class="sans b sm" x="468" y="24">Komşuluk listesi</text>
<text class="sm" x="468" y="56">A: B, C</text><text class="sm" x="468" y="80">B: A, C, D</text><text class="sm" x="468" y="104">C: A, B, E</text>
<text class="sm" x="468" y="128">D: B, F</text><text class="sm" x="468" y="152">E: C, F</text><text class="sm" x="468" y="176">F: D, E</text>
</svg>
</div>
<figcaption>Mavi sayılar, A'dan başlayan BFS'te her düğümün kaçıncı katmanda (kaç adım uzakta) bulunduğunu gösterir.</figcaption>
</figure>

| | Komşuluk listesi | Komşuluk matrisi |
|---|---|---|
| Ne tutar | her düğümün komşu listesi | V × V tablo, `m[i][j] = 1` bağlı |
| Bellek | O(V + E) | O(V²) |
| “i ile j bağlı mı?” | O(derece) | **O(1)** |
| Komşuları gezmek | **hızlı** | O(V) |
| Ne zaman | çoğu gerçek graf (seyrek) | çok yoğun graflar |

```ts
const graf = new Map<string, string[]>([
  ['A', ['B', 'C']], ['B', ['A', 'C', 'D']], ['C', ['A', 'B', 'E']],
  ['D', ['B', 'F']], ['E', ['C', 'F']], ['F', ['D', 'E']],
]);
```

## BFS: genişlik öncelikli arama

Kuyruk kullanır; önce 1 adım uzaktakiler, sonra 2 adım uzaktakiler... Bu yüzden **ağırlıksız grafta en kısa yolu** bulur.

```ts
function bfs(baslangic: string) {
  const mesafe = new Map([[baslangic, 0]]);
  const kuyruk = [baslangic];
  for (let i = 0; i < kuyruk.length; i++) {          // shift yerine indeks (O(1))
    const dugum = kuyruk[i];
    for (const komsu of graf.get(dugum) ?? []) {
      if (!mesafe.has(komsu)) {                       // ziyaret edildi mi?
        mesafe.set(komsu, mesafe.get(dugum)! + 1);
        kuyruk.push(komsu);
      }
    }
  }
  return mesafe; // A:0, B:1, C:1, D:2, E:2, F:3
}
```

## DFS: derinlik öncelikli arama

Bir komşuya git, onun komşusuna git... çıkmaza girince geri dön (backtrack). Özyinelemeyle çok kısa yazılır:

```ts
function dfs(dugum: string, gorulen = new Set<string>()) {
  gorulen.add(dugum);
  for (const komsu of graf.get(dugum) ?? []) {
    if (!gorulen.has(komsu)) dfs(komsu, gorulen);
  }
  return gorulen; // ziyaret sırası: A, B, C, E, F, D
}
```

> **En sık hata:** “Ziyaret edildi” kümesini unutmak. Döngülü grafta sonsuza kadar döner.

## Hangisi ne zaman?

| Soru | Yöntem |
|---|---|
| En kısa yol (ağırlıksız), “en az kaç adım?” | **BFS** |
| Bağlı mı, kaç ayrı parça (ada sayısı) var? | BFS ya da DFS |
| Döngü var mı? Bütün yolları dene (backtracking) | **DFS** |
| Bağımlılık sırası (kurs ön koşulları, build sırası) | **Topolojik sıralama** (DAG üzerinde DFS ya da Kahn) |
| En kısa yol (ağırlıklı, negatif yok) | **Dijkstra** (öncelik kuyruğu ile, O(E log V)) |

**Izgara (grid) soruları da graftır:** Her hücre bir düğüm, 4 komşusu (yukarı, aşağı, sol, sağ) kenar. “Adaların sayısı” sorusu: Her karaya basıldığında DFS ile bütün adayı işaretle, sayacı artır.

## Kendini sına

<details>
<summary>BFS neden ağırlıklı grafta en kısa yolu bulmaz?</summary>

BFS kenar **sayısını** en aza indirir. Ağırlıklı grafta 3 kısa kenar, 1 uzun kenardan daha kısa olabilir. Ağırlıklı ve negatifsiz grafta Dijkstra, negatif ağırlıkta Bellman-Ford kullanılır.

</details>

<details>
<summary>Topolojik sıralama nedir, nerede kullanılır?</summary>

Yönlü döngüsüz grafta düğümleri, her kenar “önce gelen → sonra gelen” olacak şekilde sıralamaktır. Ders ön koşulları, paket bağımlılıkları (npm), görev zamanlama. Döngü varsa sıralama yoktur; bu da döngü tespiti için kullanılır.

</details>

<details>
<summary>BFS ve DFS'in karmaşıklığı neden O(V + E)?</summary>

Her düğüm bir kez kuyruğa/stack'e girer (V) ve her kenara bir kez bakılır (E; yönsüz grafta iki yönden, yine O(E)).

</details>

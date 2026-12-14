---
title: Yığın (stack) ve kuyruk (queue)
description: Son giren ilk çıkar mı, ilk giren ilk çıkar mı? İki basit kural, birçok problemin anahtarı.
order: 3
---

> **Kısaca:** **Stack** (yığın) LIFO çalışır: son eklenen ilk çıkar, tabak yığını gibi. **Queue** (kuyruk) FIFO çalışır: ilk gelen ilk çıkar, banka sırası gibi. İkisinde de temel işlemler **O(1)**.

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 230" role="img" aria-label="Solda yığın: elemanlar üst üste, push ve pop aynı uçtan. Sağda kuyruk: elemanlar arkadan girer, önden çıkar.">
<text class="sans b sm" x="0" y="10">Stack (LIFO)</text>
<rect class="box" x="40" y="150" width="120" height="36"/><rect class="box" x="40" y="114" width="120" height="36"/><rect class="box hl" x="40" y="78" width="120" height="36"/>
<text class="c" x="100" y="168">A</text><text class="c" x="100" y="132">B</text><text class="c b" x="100" y="96">C</text>
<text class="l sm mut" x="168" y="96">← top</text>
<path class="ln" d="M40 52 V186 H160 V52"/>
<line class="ln arr hl" x1="70" y1="20" x2="70" y2="70"/><text class="r sm acc" x="62" y="38">push</text>
<line class="ln arr warm" x1="130" y1="70" x2="130" y2="20"/><text class="l sm wrm" x="138" y="38">pop</text>
<text class="sm mut sans" x="0" y="214">Son giren (C) ilk çıkar.</text>
<text class="sans b sm" x="300" y="10">Queue (FIFO)</text>
<line class="ln" x1="330" y1="90" x2="560" y2="90"/><line class="ln" x1="330" y1="136" x2="560" y2="136"/>
<rect class="box hl" x="340" y="95" width="60" height="36"/><rect class="box" x="410" y="95" width="60" height="36"/><rect class="box" x="480" y="95" width="60" height="36"/>
<text class="c b" x="370" y="113">A</text><text class="c" x="440" y="113">B</text><text class="c" x="510" y="113">C</text>
<line class="ln arr warm" x1="335" y1="113" x2="290" y2="113"/><text class="c sm wrm" x="305" y="80">dequeue</text>
<line class="ln arr hl" x1="625" y1="113" x2="565" y2="113"/><text class="c sm acc" x="600" y="80">enqueue</text>
<text class="c sm mut" x="370" y="152">front</text><text class="c sm mut" x="510" y="152">back</text>
<text class="sm mut sans" x="300" y="214">İlk giren (A) ilk çıkar.</text>
</svg>
</div>
</figure>

## Stack (yığın)

| İşlem | Ne yapar | Maliyet |
|---|---|---|
| `push(x)` | üste ekler | O(1) |
| `pop()` | üsttekini çıkarır | O(1) |
| `peek()` | üsttekine bakar | O(1) |

JavaScript'te dizinin sonu zaten bir stack'tir: `push` ve `pop`.

**Nerede karşına çıkar?**

- **Çağrı yığını (call stack):** Fonksiyon çağrıldıkça üste eklenir, bitince çıkar. Sonsuz özyineleme → *stack overflow*.
- **Geri al (undo)**, tarayıcıda geri tuşu.
- **Parantez eşleştirme**, ifade değerlendirme, DFS'in döngüyle yazılması.

### Klasik soru: parantezler dengeli mi?

```ts
function dengeliMi(s: string) {
  const ac: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const yigin: string[] = [];
  for (const c of s) {
    if (c === '(' || c === '[' || c === '{') yigin.push(c);
    else if (c in ac) {
      if (yigin.pop() !== ac[c]) return false; // yanlış ya da eksik açılış
    }
  }
  return yigin.length === 0; // açık kalan olmamalı
}

dengeliMi('{[()]}'); // true
dengeliMi('([)]');   // false
```

O(n) zaman, O(n) alan.

## Queue (kuyruk)

| İşlem | Ne yapar | Maliyet |
|---|---|---|
| `enqueue(x)` | arkaya ekler | O(1) |
| `dequeue()` | öndekini çıkarır | O(1) |

> **Dikkat:** JavaScript'te `push` + `shift` ile kuyruk yapmak kolaydır ama `shift` O(n)'dir. Büyük veride baş indeksini tutan bir yapı ya da bağlı liste kullan:

```ts
class Kuyruk<T> {
  private items: T[] = [];
  private bas = 0;
  enqueue(x: T) { this.items.push(x); }
  dequeue() { return this.bas < this.items.length ? this.items[this.bas++] : undefined; }
  get boyut() { return this.items.length - this.bas; }
}
```

**Nerede karşına çıkar?**

- **BFS** (genişlik öncelikli arama): bir sonraki ziyaret edilecek düğümler kuyrukta bekler.
- **İş kuyrukları:** e-posta gönderme, rapor üretme gibi işler (RabbitMQ, BullMQ). Bkz. [kuyruklar ve mimari](/sistem-tasarimi/kuyruklar-ve-mimari/).
- JavaScript **event loop**'unda görev kuyrukları. Bkz. [event loop](/javascript-typescript/event-loop-ve-async/).

## Akrabaları

- **Deque** (double-ended queue): iki uçtan da ekleme/çıkarma. Kayan pencere maksimumu gibi sorularda kullanılır.
- **Priority queue** (öncelik kuyruğu): en yüksek öncelikli eleman önce çıkar. Genelde **heap** ile yapılır: ekleme ve çıkarma O(log n). Bkz. [ağaçlar ve heap](/veri-yapilari-ve-algoritmalar/agaclar-ve-heap/).

## Kendini sına

<details>
<summary>İki stack ile bir kuyruk nasıl yapılır?</summary>

`giris` ve `cikis` diye iki stack tut. Ekleme her zaman `giris`'e. Çıkarırken `cikis` boşsa `giris`'teki her şeyi tek tek `cikis`'e aktar (sıra tersine döner), sonra `cikis`'ten pop et. Her eleman en fazla bir kez aktarılır: amortize O(1).

</details>

<details>
<summary>Özyineleme (recursion) ile stack'in ilişkisi ne?</summary>

Her özyinelemeli çağrı call stack'e bir çerçeve (frame) ekler. Bu yüzden özyinelemeli her algoritma, açık bir stack kullanılarak döngüyle de yazılabilir. Derinlik çok büyükse (ör. 100.000) döngü + kendi stack'in daha güvenlidir.

</details>

<details>
<summary>“Her gün için bir sonraki daha sıcak gün kaç gün sonra?” sorusunu nasıl çözersin?</summary>

**Monoton stack**: Henüz daha sıcak günü bulunmamış günlerin indekslerini azalan sıcaklık sırasıyla stack'te tut. Yeni gün, üstteki günlerden sıcaksa onları pop edip cevaplarını yaz. Her gün bir kez girip bir kez çıktığı için O(n).

</details>

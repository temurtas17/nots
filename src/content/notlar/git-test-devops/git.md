---
title: Git ve ekip iş akışı
description: Üç alan, dal, merge ile rebase farkı, reset ile revert, çakışma çözme, dallanma stratejileri ve iyi bir pull request.
order: 1
---

> **Kısaca:** Git'te değişiklik üç alandan geçer: **çalışma dizini** → `git add` → **hazırlık alanı** (staging) → `git commit` → **yerel depo** → `git push` → **uzak depo**. **Merge** dalları birleştirip geçmişi olduğu gibi korur; **rebase** commit'leri başka bir dalın ucuna yeniden yazarak doğrusal bir geçmiş üretir. Paylaşılan dalda geçmişi yeniden yazma.

## Üç alan ve uzak depo

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 124" role="img" aria-label="Çalışma dizininden git add ile hazırlık alanına, git commit ile yerel depoya, git push ile uzak depoya. Geri yönde git pull ve git switch.">
<rect class="box" x="0" y="36" width="130" height="50" rx="8"/><text class="c sm b" x="65" y="54">Çalışma</text><text class="c sm b" x="65" y="72">dizini</text>
<rect class="box warm" x="170" y="36" width="130" height="50" rx="8"/><text class="c sm b" x="235" y="54">Hazırlık</text><text class="c sm b" x="235" y="72">(staging)</text>
<rect class="box hl" x="340" y="36" width="130" height="50" rx="8"/><text class="c sm b" x="405" y="54">Yerel</text><text class="c sm b" x="405" y="72">depo</text>
<rect class="box ok" x="510" y="36" width="130" height="50" rx="8"/><text class="c sm b" x="575" y="54">Uzak depo</text><text class="c sm b" x="575" y="72">(GitHub)</text>
<line class="ln arr" x1="130" y1="48" x2="167" y2="48"/><text class="c sm" x="150" y="20">add</text>
<line class="ln arr" x1="300" y1="48" x2="337" y2="48"/><text class="c sm" x="320" y="20">commit</text>
<line class="ln arr" x1="470" y1="48" x2="507" y2="48"/><text class="c sm" x="490" y="20">push</text>
<path class="ln arr hl" d="M575 86 V108 H65 V90"/><text class="c sm acc" x="320" y="118">pull = fetch + merge (ya da rebase)</text>
</svg>
</div>
</figure>

| Komut | Ne yapar |
|---|---|
| `git status`, `git diff` | ne değişti? (`--staged`: hazırlıktakiler) |
| `git add -p` | değişiklikleri parça parça seçerek hazırla |
| `git commit -m "..."` | hazırlıktakileri kaydet |
| `git switch -c ozellik` | yeni dal aç ve geç |
| `git fetch` | uzaktaki değişiklikleri indir, **dalına dokunma** |
| `git pull` | fetch + birleştir |
| `git stash` | yarım işi kenara koy, sonra `git stash pop` |
| `git log --oneline --graph` | geçmişi dal ağacıyla gör |

## Merge mi, rebase mi?

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 170" role="img" aria-label="Solda merge: main ve feature dalları bir merge commit'iyle birleşiyor, iki kollu geçmiş. Sağda rebase: feature commit'leri main'in ucuna yeniden yazılmış, doğrusal geçmiş.">
<text class="sans b sm" x="0" y="12">merge</text>
<line class="ln" x1="30" y1="50" x2="250" y2="50"/><line class="ln" x1="90" y1="50" x2="150" y2="120"/><line class="ln" x1="150" y1="120" x2="210" y2="120"/><line class="ln" x1="210" y1="120" x2="250" y2="50"/>
<circle class="box" cx="30" cy="50" r="13"/><circle class="box" cx="90" cy="50" r="13"/><circle class="box" cx="160" cy="50" r="13"/><circle class="box hl" cx="250" cy="50" r="13"/>
<circle class="box warm" cx="150" cy="120" r="13"/><circle class="box warm" cx="210" cy="120" r="13"/>
<text class="c sm" x="30" y="50">A</text><text class="c sm" x="90" y="50">B</text><text class="c sm" x="160" y="50">C</text><text class="c sm b" x="250" y="50">M</text>
<text class="c sm" x="150" y="120">D</text><text class="c sm" x="210" y="120">E</text>
<text class="l sm mut" x="272" y="50">main</text><text class="l sm mut" x="230" y="120">feature</text>
<text class="c sm acc sans" x="250" y="24">merge commit</text>
<text class="sm mut sans" x="0" y="160">Geçmiş olduğu gibi kalır, iki kol görünür.</text>
<line class="grid" x1="320" y1="0" x2="320" y2="166"/>
<text class="sans b sm" x="350" y="12">rebase</text>
<line class="ln" x1="370" y1="50" x2="610" y2="50"/>
<circle class="box" cx="370" cy="50" r="13"/><circle class="box" cx="430" cy="50" r="13"/><circle class="box" cx="490" cy="50" r="13"/>
<circle class="box warm" cx="550" cy="50" r="13"/><circle class="box warm" cx="610" cy="50" r="13"/>
<text class="c sm" x="370" y="50">A</text><text class="c sm" x="430" y="50">B</text><text class="c sm" x="490" y="50">C</text><text class="c sm" x="550" y="50">D'</text><text class="c sm" x="610" y="50">E'</text>
<circle class="box ghost" cx="490" cy="120" r="13"/><circle class="box ghost" cx="550" cy="120" r="13"/>
<text class="c sm mut" x="490" y="120">D</text><text class="c sm mut" x="550" y="120">E</text>
<line class="ln arr dash" x1="500" y1="110" x2="542" y2="62"/><line class="ln arr dash" x1="560" y1="110" x2="602" y2="62"/>
<text class="sm mut sans" x="350" y="160">D ve E, C'nin üstüne yeniden yazıldı (yeni hash).</text>
</svg>
</div>
</figure>

| | Merge | Rebase |
|---|---|---|
| Geçmiş | gerçek, dallı | doğrusal, temiz |
| Commit'ler | korunur, + bir merge commit | **yeniden yazılır** (yeni hash) |
| Çakışma | bir kez çözülür | her commit için ayrı ayrı çıkabilir |
| Güvenli mi | her zaman | **sadece henüz paylaşılmamış** dallarda |

**Altın kural:** Başkalarının üzerinde çalıştığı (push edilmiş, paylaşılan) dalı rebase etme. Kendi dalını PR açmadan önce güncel `main`'in üstüne rebase etmek ise yaygın ve güvenlidir. Rebase'den sonra push için `git push --force-with-lease` (başkası arada push ettiyse reddeder; düz `--force` gibi ezmez).

**Squash merge:** PR'daki bütün commit'ler `main`'e tek commit olarak girer. `main` temiz kalır; ayrıntılı geçmiş PR'da durur.

## Geri almak

| Durum | Komut |
|---|---|
| Hazırlıktan çıkar (değişiklik kalsın) | `git restore --staged dosya` |
| Dosyadaki değişikliği at | `git restore dosya` |
| Son commit mesajını düzelt / unutulan dosyayı ekle (push etmeden) | `git commit --amend` |
| Commit'leri geri al, değişiklikler dizinde kalsın | `git reset --soft HEAD~1` |
| Commit'leri ve değişiklikleri tamamen at | `git reset --hard HEAD~1` (**dikkat**) |
| **Paylaşılmış** bir commit'i geri al | `git revert <hash>` → tersini yapan **yeni** commit |
| “Her şeyi kaybettim” | `git reflog`: HEAD'in son hallerinin listesi; kaybolan commit genelde oradadır |

**reset ile revert farkı:** `reset` geçmişi yeniden yazar (sadece yerel/paylaşılmamış işte), `revert` geçmişe yeni bir commit ekler (paylaşılan dalda güvenli yol).

## Çakışma (conflict) çözmek

İki dal aynı satırı farklı değiştirdiyse Git karar veremez ve dosyaya işaret koyar:

```
<<<<<<< HEAD
const sayfaBoyutu = 20;
=======
const sayfaBoyutu = 50;
>>>>>>> ozellik/sayfalama
```

Doğru hali yaz (gerekirse ikisini birleştir), işaretleri sil, `git add` ve devam et (`git merge --continue` / `git rebase --continue`). Ne yapacağından emin değilsen değişikliği yapan kişiyle konuş. Sonra testleri çalıştır.

## Dallanma stratejileri

- **Trunk-based / GitHub Flow:** Kısa ömürlü özellik dalları, PR ile `main`'e; `main` her zaman yayınlanabilir. Yarım özellikler **feature flag** arkasında. Sürekli teslimle uyumludur, bugün en yaygın olanı.
- **Git Flow:** `develop`, `release/*`, `hotfix/*` dalları; planlı sürüm döngüleri olan ürünlerde (kurulumlu yazılım, mobil uygulama sürümleri).

## İyi bir commit ve pull request

- Commit **tek bir mantıklı değişiklik** içersin; mesaj “ne ve neden” anlatsın: `Proje listesine il filtresi ekle` (“düzeltme”, “wip” değil). Bazı ekipler **Conventional Commits** kullanır: `feat:`, `fix:`, `refactor:`.
- PR küçük olsun (birkaç yüz satır), açıklaması **neyi, neden** değiştirdiğini ve **nasıl test edildiğini** söylesin; ekran değişikliğinde ekran görüntüsü.
- Kod incelemesinde (code review) kişiyi değil kodu konuş; soru sor, öneri sun.

## Kendini sına

<details>
<summary>git fetch ile git pull farkı?</summary>

fetch uzak depodaki yenilikleri indirir ve `origin/main` gibi uzak izleme dallarını günceller, ama senin dalına dokunmaz. pull bunun üstüne bir de birleştirme (merge ya da ayara göre rebase) yapar. Önce fetch edip ne geleceğine bakmak daha kontrollüdür.

</details>

<details>
<summary>Yanlışlıkla main'e şifre içeren bir dosya push ettin. Ne yaparsın?</summary>

Önce **şifreyi hemen değiştir / anahtarı iptal et**: depo geçmişinden silmek yetmez, çoktan kopyalanmış olabilir. Sonra dosyayı kaldırıp `.gitignore`'a ekle; gerekirse geçmişi temizleme araçlarıyla (git filter-repo) ve ekiple koordineli olarak temizle. Ders: gizli bilgiler ortam değişkenlerinde, depoda `.env.example`.

</details>

<details>
<summary>Bir hatanın hangi commit'le geldiğini nasıl bulursun?</summary>

`git bisect`: iyi olduğunu bildiğin bir commit ve kötü olan bir commit verirsin, Git aradaki commit'leri ikili aramayla tek tek kontrol ettirir. 1.000 commit arasında ~10 adımda bulur. `git log -S "metin"` ve `git blame` da işe yarar.

</details>

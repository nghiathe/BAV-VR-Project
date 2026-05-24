# Hướng dẫn GSAP trên MainPage.vue và các component liên quan

Tài liệu dành cho agent khác: version GSAP, cú pháp, vị trí implement trong từng component.

---

## 1. Thông tin phiên bản và cài đặt

| Mục | Giá trị |
|-----|--------|
| **GSAP version** | `^3.13.0` (trong `frontend/package.json`, mục `dependencies`) |
| **Plugin dùng** | `ScrollTrigger` (từ `gsap/ScrollTrigger`) |
| **Nơi khai báo dependency** | `frontend/package.json` |

```json
"dependencies": {
  "gsap": "^3.13.0",
  ...
}
```

---

## 2. MainPage.vue – Không dùng GSAP

**File:** `frontend/src/components/MainPage.vue`

MainPage chỉ compose các section (HeroSection, TrustStatsSection, GallerySection, …) và provide dark mode / auto mode. **Không import GSAP, không gọi gsap hay ScrollTrigger.** Mọi animation GSAP nằm trong từng component con.

---

## 3. Chuẩn chung: import, đăng ký plugin, vị trí code

Mọi component dùng GSAP đều theo pattern sau.

### 3.1 Import (đầu `<script setup>`)

```javascript
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
```

### 3.2 Vị trí implement

- **Chạy animation:** Trong **`onMounted`** (và nếu cần `await nextTick()` trước khi dùng ref).
- **Ref:** Cần `ref(null)` gắn với phần tử DOM (ví dụ `sectionRef`, `titleRef`) và gắn trong template bằng `ref="sectionRef"`.
- **Cleanup (tùy chọn):** Một số component (ví dụ blog/ielts) gọi `ScrollTrigger.getAll().forEach(t => t.kill())` trong `onUnmounted`; các section MainPage hiện không kill.

---

## 4. Cú pháp GSAP dùng trong project

### 4.1 `gsap.fromTo(target, fromVars, toVars)`

Animation từ trạng thái A → B. Thường dùng cho fade-in + fly-in khi scroll.

```javascript
gsap.fromTo(sectionRef.value, { opacity: 0, y: 24 }, {
  opacity: 1,
  y: 0,
  duration: 0.9,
  ease: 'power3.out',
  scrollTrigger: { trigger: sectionRef.value, start: 'top 85%', toggleActions: 'play none none none' }
})
```

- **target:** ref `.value` hoặc `element`, hoặc NodeList (ví dụ `boxesRef.value.children`).
- **fromVars:** object từ (vd. `opacity: 0, y: 40`).
- **toVars:** object đến + `duration`, `ease`, và có thể **`scrollTrigger`**.

### 4.2 `gsap.to(target, vars)`

Animation từ trạng thái hiện tại → giá trị đích. Dùng cho parallax (scrub) hoặc hover.

```javascript
gsap.to(heroSection.value, {
  backgroundPosition: '50% 120%',
  ease: 'none',
  scrollTrigger: {
    trigger: heroSection.value,
    start: 'top bottom',
    end: 'bottom top',
    scrub: 1
  }
})
```

### 4.3 `gsap.set(target, vars)`

Đặt ngay thuộc tính (không animation). Dùng để “bỏ qua” animation trên mobile hoặc khi cần hiện sẵn.

```javascript
gsap.set(titleRef.value, { opacity: 1, y: 0 })
```

### 4.4 `gsap.timeline({ scrollTrigger })`

Nhiều animation nối tiếp, kích hoạt theo scroll.

```javascript
const tl = gsap.timeline({ scrollTrigger: { trigger: sectionRef.value, start: 'top 82%', toggleActions: 'play none none none' } })
tl.fromTo(titleRef.value, { opacity: 0, y: 64 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' })
tl.fromTo(introRef.value, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', force3D: true }, '-=0.6')
```

### 4.5 ScrollTrigger options thường dùng

| Option | Ý nghĩa | Ví trị |
|--------|---------|--------|
| `trigger` | Element khi vào viewport sẽ kích hoạt | ref của section hoặc block |
| `start` | Điểm bắt đầu (trigger – viewport) | `'top 85%'`, `'top 98%'` (mobile), `'top 82%'` |
| `end` | Điểm kết thúc (tùy chọn) | `'bottom 20%'`, `'bottom top'` (parallax) |
| `toggleActions` | play/reverse khi start/end | `'play none none none'` (chạy 1 lần), `'play none none reverse'` (reverse khi scroll lên) |
| `scrub` | Gắn tiến độ animation với scroll | `true` hoặc số (vd. `1`, `1.5`) cho parallax |
| `scroller` | Element scroll (mặc định window) | Trang founder dùng custom scroller |

**Quy ước start theo breakpoint:**

- Mobile: `window.innerWidth < 768` → `start: 'top 98%'` (trigger sớm).
- Desktop: `start: 'top 80%'` hoặc `'top 82%'` / `'top 85%'`.

---

## 5. Từng component: file, vị trí code, cú pháp

### 5.1 HeroSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/HeroSection.vue` |
| **Import** | Dòng 428–429: `import { gsap } from 'gsap'`, `import { ScrollTrigger } from 'gsap/ScrollTrigger'` |
| **registerPlugin** | Dòng 435: `gsap.registerPlugin(ScrollTrigger)` |
| **Vị trí implement** | Trong `onMounted`, cuối block (sau reveal chữ, shine). Khoảng dòng 658–667. |

**Cú pháp (1 animation):** Parallax background.

```javascript
gsap.to(heroSection.value, {
  backgroundPosition: '50% 120%',
  ease: 'none',
  scrollTrigger: {
    trigger: heroSection.value,
    start: 'top bottom',
    end: 'bottom top',
    scrub: 1
  }
})
```

- **Ref:** `heroSection` gắn với `<section ref="heroSection">`.

---

### 5.2 TrustStatsSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/TrustStatsSection.vue` |
| **Import** | Dòng 42–43 |
| **registerPlugin** | Dòng 46 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 59–64. |

**Cú pháp:** Một `fromTo` cho cả section.

```javascript
gsap.fromTo(sectionRef.value, { opacity: 0, y: 24 }, {
  opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
  scrollTrigger: { trigger: sectionRef.value, start: window.innerWidth < 768 ? 'top 98%' : 'top 85%', toggleActions: 'play none none none' }
})
```

---

### 5.3 GallerySection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/GallerySection.vue` |
| **Import** | Dòng 19–20 |
| **registerPlugin** | Dòng 22 |
| **Vị trí implement** | `onMounted`, dòng 34–62. |

**Cú pháp:**

1. **Set:** `gsap.set(imgRef.value, { y: 0 })` (đảm bảo điểm bắt đầu).
2. **fromTo section (desktop):** fade-in section khi không phải mobile.
3. **to img (parallax):** `gsap.to(imgRef.value, { y: parallaxY, ease: 'none', force3D: true, scrollTrigger: { trigger, start, end, scrub } })`.

---

### 5.4 FeaturedWorkSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/FeaturedWorkSection.vue` |
| **Import** | Dòng 109–110 |
| **registerPlugin** | Dòng 114 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 207–239. |

**Cú pháp:** Nhiều `fromTo` với ScrollTrigger riêng.

- Section: `fromTo(trigger, { opacity: 0, y: 56, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 1.1, ..., scrollTrigger: st })`.
- Title (h2): `fromTo(titleHeadingRef.value, { opacity: 0, y: 40 }, { ... scrollTrigger: titleSt })`.
- Description: tương tự, có `delay: 0.1`.
- Cards: `fromTo(workCards, { opacity: 0, y: 48 }, { ..., stagger: 0.1, delay: 0.45, scrollTrigger: st })`.

---

### 5.5 ExpertiseSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/ExpertiseSection.vue` |
| **Import** | Dòng 29–30 |
| **registerPlugin** | Dòng 34 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 70–114. |

**Cú pháp:** Ba `fromTo`: title, section, boxes (stagger).

```javascript
gsap.fromTo(titleRef.value, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: titleRef.value, start: ..., end: 'bottom 20%', toggleActions: 'play none none none' } })
gsap.fromTo(sectionRef.value, ...)
gsap.fromTo(boxes, { opacity: 0, y: 40 }, { ..., stagger: 0.1, scrollTrigger: { trigger: boxesRef.value, ... } })
```

---

### 5.6 MotivationSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/MotivationSection.vue` |
| **Import** | Dòng 45–46 |
| **registerPlugin** | Dòng 50 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 57–72. |

**Cú pháp:** Một `fromTo` cho `motivationRef.value.children` (stagger).

```javascript
gsap.fromTo(motivationContent, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: motivationRef.value, start: ..., toggleActions: 'play none none none' } })
```

---

### 5.7 AboutSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/AboutSection.vue` |
| **Import** | Dòng 156–157 |
| **registerPlugin** | Dòng 170 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 194–249. |

**Đặc biệt:** Trên mobile + founder page dùng `gsap.set(...)` để hiện sẵn mọi `.reveal` và các ref (title, intro, image, challengesTitle, storyCards). Trường hợp bình thường:

- **Timeline:** `gsap.timeline({ scrollTrigger: { trigger: sectionRef.value, ...stWithScroller } })` với `tl.fromTo` cho title, intro, image.
- **Challenges:** `fromTo(challengesTitleRef.value, ...)`, `fromTo(storyCardsRef.value.children, ..., stagger: 0.12)`.
- **Các block .reveal:** `sectionRef.value.querySelectorAll('.reveal')` rồi `fromTo(el, { opacity: 0, y: 36 }, ...)` từng phần tử.

**Scroller:** Nếu có `founderPageScroller` (inject), truyền `scroller` vào ScrollTrigger.

---

### 5.8 TeamTechStackSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/TeamTechStackSection.vue` |
| **Import** | Dòng 128–129 |
| **registerPlugin** | Dòng 131 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 174–195. |

**Cú pháp:** Một `fromTo` cho `stackRef.value.querySelectorAll('.grid > div')` với stagger và `toggleActions: 'play none none reverse'`.

---

### 5.9 ProcessSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/ProcessSection.vue` |
| **Import** | Dòng 29–30 |
| **registerPlugin** | Dòng 32 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 41–53. |

**Cú pháp:** Hai `fromTo`: section (opacity + y), sau đó cards (`.relative.rounded-2xl`) với stagger và delay.

---

### 5.10 PricingSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/PricingSection.vue` |
| **Import** | Dòng 26–27 |
| **registerPlugin** | Dòng 29 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 42–48. |

**Cú pháp:** Một `fromTo` cho `sectionRef.value` (opacity, y, duration 1, ease power3.out, scrollTrigger).

---

### 5.11 TestimonialsSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/TestimonialsSection.vue` |
| **Import** | Dòng 36–37 |
| **registerPlugin** | Dòng 39 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 48–59. |

**Cú pháp:** Section `fromTo` + cards (`.rounded-2xl`) `fromTo` với stagger và delay.

---

### 5.12 FAQSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/FAQSection.vue` |
| **Import** | Dòng 37–38 |
| **registerPlugin** | Dòng 42 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 124–155. |

**Cú pháp:** Section `fromTo` + `document.querySelectorAll('.faq-block')` `fromTo` với stagger.

---

### 5.13 AdditionalServicesSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/AdditionalServicesSection.vue` |
| **Import** | Dòng 47–48 |
| **registerPlugin** | Dòng 50 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 65–77. |

**Cú pháp:** `fromTo(titleRef.value, ...)` + `fromTo(boxesRef.value.children, ..., stagger: 0.08)`, `toggleActions: 'play none none reverse'`.

---

### 5.14 ContactSection.vue

| Mục | Nội dung |
|-----|----------|
| **File** | `frontend/src/components/ContactSection.vue` |
| **Import** | Dòng 86–87 |
| **registerPlugin** | Dòng 88 |
| **Vị trí implement** | `onMounted` (sau `await nextTick()`), dòng 112–169. |

**Đặc biệt:**

- **Mobile:** Chỉ `gsap.set(...)` cho title, imageWrapper, desc, social (hiện sẵn, không animation).
- **Desktop:** `fromTo` title (clipPath + y), button (scale + elastic), imageWrapper (scale, rotate), desc, social (stagger).
- **Hover ảnh:** Trong `onMounted` add `mousemove` / `mouseleave` trên `imageWrapper.value`; trong handler gọi `gsap.to(imageRef.value, { x, y, scale })` và khi leave `gsap.to(..., { x: 0, y: 0, scale: 1 })`.

---

## 6. Checklist cho agent triển khai / sửa GSAP

1. **Version:** Giữ `gsap@^3.13.0`, dùng `gsap/ScrollTrigger`.
2. **Mỗi component:** Import `gsap` + `ScrollTrigger`, gọi `gsap.registerPlugin(ScrollTrigger)` ngay sau import.
3. **Ref:** Khai báo ref và gắn `ref="..."` trên phần tử cần animate.
4. **Vị trí:** Viết toàn bộ gsap/ScrollTrigger trong `onMounted`; nếu ref dùng ngay thì `await nextTick()` trước.
5. **ScrollTrigger:** Dùng `start` mobile `'top 98%'`, desktop `'top 80%'`–`'top 85%'`; `toggleActions` theo nhu cầu (một lần hay reverse).
6. **Parallax:** Dùng `gsap.to(..., { scrub: số, ease: 'none' })` với `start`/`end` phủ cả đoạn scroll (vd. `'top bottom'` → `'bottom top'`).
7. **Stagger:** Thêm `stagger: 0.1` (hoặc giá trị khác) trong toVars của `fromTo` khi target là nhiều phần tử.
8. **Founder page:** AboutSection (và nơi tương tự) nhận `founderPageScroller` qua inject; nếu có thì truyền `scroller` vào ScrollTrigger và có thể dùng `gsap.set` để bỏ animation trên mobile khi cần.

---

## 7. Các component MainPage không dùng GSAP

- `TableOfContents.vue`
- `TeamSection.vue`
- `FooterSection.vue`

Những component này không import GSAP; nếu cần thêm animation scroll, áp dụng cùng pattern (import, registerPlugin, onMounted + fromTo/to + scrollTrigger) như các section trên.

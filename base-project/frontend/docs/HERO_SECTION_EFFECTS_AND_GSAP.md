# HeroSection – Hiệu ứng và cách dùng GSAP

Tài liệu mô tả các hiệu ứng đang dùng trong `frontend/src/components/HeroSection.vue` và cách triển khai (để agent khác có thể tái sử dụng hoặc mở rộng).

---

## 1. Tổng quan hiệu ứng

| Hiệu ứng | Công nghệ | Mô tả ngắn |
|---------|-----------|-------------|
| **Reveal từng ký tự (title)** | Vue (ref + CSS transition) | Title "CHILTECKO\nWeb & App\nDeveloper Team" hiện từng chữ với delay, opacity + translateY |
| **Shine trên title (h1)** | CSS animation | Lớp shine chạy qua chữ (background-position) sau khi mount |
| **Parallax background** | GSAP + ScrollTrigger | Ảnh nền hero di chuyển theo scroll (background-position scrub) |
| **Float bar (desktop/mobile)** | Vue + CSS Transition | Thanh quick actions xuất hiện khi scroll vượt ngưỡng |
| **Menu popup / nút đóng** | Vue Transition + CSS | Menu full-screen, nút đóng có spin khi hover |
| **Pulse dots** | Tailwind | Hai chấm xanh `animate-pulse` hai bên "Available for any projects" |
| **Scroll hint** | Tailwind | Mũi tên `animate-bounce` phía dưới hero |

---

## 2. Chi tiết từng hiệu ứng

### 2.1 Reveal từng ký tự (title) – **không dùng GSAP**

- **Cách hoạt động:**
  - Chuỗi title được tách thành mảng ký tự: `titleChars = titleText.split('')`.
  - Mảng boolean `revealed` (ref) điều khiển từng ký tự đã “reveal” hay chưa.
  - Trong `onMounted`, dùng vòng lặp `setTimeout` (mỗi 60ms) set `revealed[i] = true` lần lượt.
  - Mỗi ký tự render trong một `<span>` với class `reveal-char`, khi `revealed[idx]` true thì thêm class `revealed`.
  - Delay hiển thị mỗi ký tự: `(idx * 0.06) + 's'` qua `:style` (transitionDelay).

- **CSS (trong component):**
```css
.reveal-char {
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.3s ease;
}
.reveal-char.revealed {
  opacity: 1;
  transform: translateY(0);
}
```

- **Vị trí code:** template (v-for titleChars, ref `shineTitle`), script (revealed, revealNext trong onMounted), style (.reveal-char).

---

### 2.2 Shine trên title (h1) – **CSS only**

- **Cách hoạt động:**
  - Sau khi mount, sau 300ms thì thêm class `shine-animate` vào phần tử h1 (ref `shineTitle`).
  - Class này chạy keyframes `shine` 2s: đổi `background-position` từ -200% đến 200% (tạo hiệu ứng vệt sáng chạy ngang).
  - Để thấy rõ shine trên chữ, phần tử h1 (hoặc span bên trong) cần có `background` (ví dụ gradient) và thường dùng `background-clip: text` / `-webkit-background-clip: text` nếu muốn shine “bám” vào chữ.

- **CSS (trong component):**
```css
.shine-animate {
  animation: shine 2s ease-in-out;
}
@keyframes shine {
  0%   { background-position: -200% center; }
  100% { background-position: 200% center; }
}
```

- **Vị trí code:** onMounted (setTimeout 300ms add class), style (.shine-animate, @keyframes shine).

---

### 2.3 Parallax background – **GSAP + ScrollTrigger**

- **Cách hoạt động:**
  - Một animation GSAP duy nhất: `gsap.to(heroSection.value, { backgroundPosition: '50% 120%', ... })`.
  - Gắn với ScrollTrigger: trigger là chính hero section, `start: 'top bottom'`, `end: 'bottom top'`, `scrub: 1` để đồng bộ với scroll (parallax mượt).
  - Khi user scroll, vị trí nền thay đổi từ mặc định sang `50% 120%`, tạo cảm giác nền di chuyển chậm hơn (parallax).

- **Đoạn code (trong onMounted):**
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

- **Import và đăng ký plugin:**
```javascript
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
```

- **Lưu ý:** Phần tử `heroSection` phải có `background-image` (trong component đang dùng `:style="{ backgroundImage: \`url(${heroBgImage})\` }"`). ScrollTrigger dùng `window` làm scroller mặc định (trang chủ không có custom scroller).

---

## 3. Cách dùng GSAP trong HeroSection (tóm tắt)

1. **Chỉ dùng một animation GSAP:** parallax background với ScrollTrigger.
2. **Không dùng:** timeline, fromTo, hay animation cho từng ký tự trong HeroSection (phần reveal làm bằng Vue + CSS).
3. **Chuẩn bị:**
   - Ref cho section: `const heroSection = ref(null)` và gắn `ref="heroSection"` trên `<section>`.
   - Gọi animation trong `onMounted` (sau khi DOM có ref).
4. **Dọn dẹp:** HeroSection không kill ScrollTrigger trong `onUnmounted`; các component khác (ví dụ AboutSection, FeaturedWorkSection) có kill khi unmount nếu cần tránh conflict.

---

## 4. Hướng dẫn cho agent khác (implementation checklist)

Để tái tạo hoặc mở rộng hiệu ứng HeroSection:

1. **Reveal từng ký tự**
   - Tách title thành mảng ký tự, dùng một ref mảng boolean (revealed).
   - Trong onMounted, loop với setTimeout (khoảng 50–80ms mỗi ký tự) set revealed[i] = true.
   - Mỗi ký tự: span có class phụ thuộc revealed, transition opacity + transform (ví dụ translateY).
   - Có thể thêm transitionDelay theo index (ví dụ idx * 0.05s).

2. **Shine trên chữ**
   - Thêm class (ví dụ `shine-animate`) cho phần tử title sau vài trăm ms sau mount.
   - CSS: animation keyframes đổi background-position (ví dụ -200% → 200%); nếu cần shine trên chữ thì dùng gradient + background-clip: text.

3. **Parallax nền bằng GSAP**
   - Cài/import: `gsap`, `gsap/ScrollTrigger`, `gsap.registerPlugin(ScrollTrigger)`.
   - Ref tới section có background-image.
   - Trong onMounted: `gsap.to(sectionRef, { backgroundPosition: '...', ease: 'none', scrollTrigger: { trigger, start, end, scrub } })`.
   - Trigger = chính section; start/end theo viewport (vd: 'top bottom' → 'bottom top').

4. **Float bar**
   - Ref boolean (vd: showFloatBar); trong onMounted add listener scroll, khi `window.scrollY > ngưỡng` set true, ngược lại false.
   - Dùng Vue `<Transition>` (tên ví dụ float-bar) và v-show; CSS enter/leave cho opacity + transform.

5. **Các hiệu ứng nhỏ**
   - Pulse: Tailwind `animate-pulse` trên element.
   - Bounce: Tailwind `animate-bounce` cho icon scroll.
   - Menu/nút đóng: Vue Transition + class hover (vd spin) trong CSS.

---

## 5. File tham chiếu

- Component: `frontend/src/components/HeroSection.vue`
- GSAP dùng: dòng 428–429 (import), 435 (registerPlugin), 658–667 (gsap.to + ScrollTrigger).
- Reveal: 377–398 (template), 377–384 (titleChars, revealed), 477–484 (revealNext).
- Shine: 473–476 (setTimeout add class), 531–541 (CSS .shine-animate, @keyframes shine).

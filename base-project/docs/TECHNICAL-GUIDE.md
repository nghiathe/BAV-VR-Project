# Hướng dẫn Kỹ thuật – Phòng Truyền Thống Ảo (Marzipano + Vue)

Tài liệu này mô tả cách sử dụng Marzipano, các store Pinia, và cách gắn hotspot trong project. Dùng làm tài liệu tham chiếu khi port sang project khác hoặc hướng dẫn Agent.

---

## 1. Tổng quan Kiến trúc

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        MarzipanoViewer.vue                               │
│   - ref="pano" (DOM container)                                           │
│   - onMounted → useMarzipano(pano).initializeMarzipano()                 │
│   - Render: <div id="pano"> + ToolTip + CertificationGrid (conditional)  │
└─────────────────────────────────────────────────────────────────────────┘
         │                              │
         │ useMarzipano(panoRef)        │ v-if="certificationStore.activeGroupId"
         ▼                              ▼
┌─────────────────────┐        ┌─────────────────────┐
│   useMarzipano.js   │        │ CertificationGrid   │
│   - Marzipano API   │        │   (overlay + grid)   │
│   - fetchScenes     │        │   + Popup            │
│   - loadScene       │        └─────────────────────┘
│   - createHotspot   │
└─────────────────────┘
         │
         │ Đọc/ghi state
         ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  STORES (Pinia)                                                           │
│  marzipanoStore  │  certificationStore  │  tooltipStore                   │
│  (scenes, scene) │  (groups, active)   │  (tooltip text/position)         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Sử dụng Marzipano

### 2.1 Import Marzipano (Dynamic)

Marzipano là CommonJS, **không dùng** `import Marzipano from "marzipano"`. Dùng dynamic import:

```javascript
// Trong useMarzipano.js – khi DOM đã có (onMounted)
Marzipano = (await import("marzipano")).default || (await import("marzipano"));
viewer = new Marzipano.Viewer(panoRef.value);
```

- `panoRef.value` = DOM element (thường là `<div id="pano">`).
- Mỗi app chỉ cần **một** `Marzipano.Viewer` trên một container.

### 2.2 Tạo Scene (Equirectangular 360°)

Mỗi scene = 1 ảnh panorama + 1 view + 1 geometry. Chuẩn dùng **equirectangular**:

```javascript
const sceneData = { id: "scene1", panorama: "/path/to/panorama.jpg", hotspots: [...] };

const source = Marzipano.ImageUrlSource.fromString(sceneData.panorama);
const geometry = new Marzipano.EquirectGeometry([{ width: 4000 }]);
const limiter = Marzipano.RectilinearView.limit.traditional(4000, Math.PI / 2);
const view = new Marzipano.RectilinearView(null, limiter);
scene = viewer.createScene({ source, geometry, view });
```

- **ImageUrlSource.fromString(url)**: URL ảnh panorama (hỗ trợ equirectangular).
- **EquirectGeometry([{ width }])**: `width` thường 4000 (độ phân giải ngang).
- **RectilinearView**: góc nhìn “phẳng”, `limit.traditional` giới hạn FOV/zoom.
- **viewer.createScene()**: tạo scene, chưa hiển thị.

### 2.3 Chuyển Scene và Gắn Hotspot

```javascript
scene.switchTo();  // Hiển thị scene này
const hotspotContainer = scene.hotspotContainer();
sceneData.hotspots.forEach((hotspot) => {
  createHotspot(hotspot, hotspotContainer);
});
```

- **switchTo()**: chuyển viewer sang scene này (chỉ 1 scene active tại một thời điểm).
- **scene.hotspotContainer()**: container để gắn DOM hotspot.
- Hotspot được tạo bằng **DOM thuần** (không phải Vue component), rồi gắn với **yaw, pitch** (radian).

### 2.4 Tọa độ Hotspot (yaw, pitch)

- **yaw**: góc ngang (radian). 0 = hướng “giữa” ảnh, tăng = quay sang trái (ngược chiều kim đồng hồ khi nhìn từ trên xuống).
- **pitch**: góc dọc (radian). 0 = ngang tầm mắt, dương = nhìn lên, âm = nhìn xuống.

Ví dụ: `yaw: 3.14` ≈ phía sau (180°); `yaw: -0.6` = lệch trái so với center.

---

## 3. Các Store – Dữ liệu và Mapping

### 3.1 marzipanoStore (`store/modules/marzipanoStore.js`)

| State / API | Kiểu | Mô tả |
|-------------|------|--------|
| `currentScene` | `ref(string)` | ID scene đang hiển thị (vd: `"default"`, `"tradition-room"`). |
| `scenes` | `ref(Array)` | Danh sách scene từ API/config. |
| `setScenes(newScenes)` | `(Array) => void` | Gán `scenes = newScenes` (sau khi fetch). |
| `switchScene(sceneId)` | `(string) => void` | Gán `currentScene = sceneId`. useMarzipano **watch** `currentScene` và gọi `loadScene`. |

**Cấu trúc mỗi phần tử trong `scenes`:**

```ts
interface Scene {
  id: string;                    // unique, vd: "default", "tradition-room"
  panorama: string;              // URL ảnh 360° (equirectangular)
  hotspots: HotspotConfig[];
}

interface HotspotConfig {
  id: number;
  yaw: number;                   // radian
  pitch: number;                 // radian
  image: string;                // URL icon hotspot
  title: string;                // tooltip khi hover
  // Một trong hai (mutually exclusive):
  scene?: string;               // ID scene đích → chuyển scene
  certificationGroup?: string;   // ID nhóm → mở CertificationGrid
}
```

- Hotspot **chuyển scene**: có `scene`, không có `certificationGroup`.
- Hotspot **mở grid**: có `certificationGroup`, không có `scene`.
- `certificationGroup` phải trùng với **key** trong `certificationStore.certificationGroups`.

---

### 3.2 certificationStore (`store/modules/certificationStore.js`)

| State / API | Kiểu | Mô tả |
|-------------|------|--------|
| `certificationGroups` | `ref(Record<string, Group>)` | Các nhóm nội dung, key = groupId (dùng trong hotspot). |
| `activeGroupId` | `ref(string \| null)` | Nhóm đang mở overlay; `null` = đóng grid. |
| `activeGroup` | `computed` | `certificationGroups[activeGroupId]` hoặc null. |
| `activeGroupTitle` | `computed` | Tiêu đề nhóm đang active. |
| `certifications` | `computed` | `activeGroup.items` (danh sách item của nhóm). |
| `displayedCertifications` | `computed` | Slice theo pagination (9 item/trang). |
| `currentPage`, `certificationsPerPage`, `hasNextPage`, `hasPrevPage`, `nextPage`, `prevPage` | | Phân trang trong grid. |
| `selectedCertificate` | `ref(object \| null)` | Item đang mở trong Popup. |
| `openGroup(groupId)` | `(string) => void` | Mở grid: `activeGroupId = groupId`, reset page. |
| `closeGroup()` | `() => void` | Đóng grid: `activeGroupId = null`, reset page và selected. |
| `selectCertificate(cert)` | `(object) => void` | Mở popup: `selectedCertificate = cert`. |
| `closePopup()` | `() => void` | Đóng popup: `selectedCertificate = null`. |

**Cấu trúc nhóm và item:**

```ts
interface CertificationGroups {
  [groupId: string]: {
    title: string;
    items: Array<{
      id: number;
      img: string;      // URL ảnh
      title: string;
      description: string;
      // video?: string;  // mở rộng sau
    }>;
  };
}
```

**Mapping hotspot → grid:**  
Hotspot có `certificationGroup: "ban-giam-hieu"` → click → `certificationStore.openGroup("ban-giam-hieu")` → UI hiển thị grid của nhóm đó và `CertificationGrid.vue` chỉ render khi `activeGroupId !== null`.

---

### 3.3 tooltipStore (`store/modules/tooltipStore.js`)

| State / API | Kiểu | Mô tả |
|-------------|------|--------|
| `tooltipVisible` | `ref(boolean)` | Ẩn/hiện tooltip. |
| `tooltipText` | `ref(string)` | Nội dung tooltip. |
| `tooltipX`, `tooltipY` | `ref(number)` | Vị trí (px) dùng cho `ToolTip` component. |
| `showTooltip(event, text)` | `(Event, string) => void` | Bật tooltip, set text và cập nhật vị trí từ event. |
| `updateTooltipPosition(event)` | `(Event) => void` | `tooltipX = event.clientX + 10`, `tooltipY = event.clientY - 40`. |
| `hideTooltip()` | `() => void` | Ẩn tooltip. |

Tooltip dùng cho **hotspot DOM**: trong `createHotspot` gắn `mouseenter` → `showTooltip(e, hotspot.title)`, `mousemove` → `updateTooltipPosition(e)`, `mouseleave` → `hideTooltip()`.

---

## 4. Luồng Gắn Hotspot (useMarzipano)

### 4.1 Tạo DOM hotspot

Hotspot **không** dùng Vue component; dùng DOM thuần để Marzipano gắn vào canvas/WebGL:

```javascript
const hotspotElement = document.createElement("div");
hotspotElement.classList.add("hotspot");
hotspotElement.innerHTML = `<img class="hotspot-img" src="${hotspot.image}" alt="Hotspot">`;
```

### 4.2 Gắn sự kiện (click)

- Nếu có `hotspot.certificationGroup` → `certificationStore.openGroup(hotspot.certificationGroup)`.
- Nếu có `hotspot.scene` → `marzipanoStore.switchScene(hotspot.scene)`.

Không dùng cả hai trên cùng một hotspot.

### 4.3 Gắn tooltip

- `mouseenter` → `tooltipStore.showTooltip(e, hotspot.title)`.
- `mousemove` → `tooltipStore.updateTooltipPosition(e)`.
- `mouseleave` → `tooltipStore.hideTooltip()`.

### 4.4 Đăng ký với Marzipano

```javascript
container.createHotspot(hotspotElement, { yaw: hotspot.yaw, pitch: hotspot.pitch });
```

`container` = `scene.hotspotContainer()`. Thứ tự gọi: sau `scene.switchTo()`, duyệt `sceneData.hotspots` và gọi `createHotspot` cho từng hotspot.

---

## 5. Luồng Khởi tạo và Chuyển Scene

1. **MarzipanoViewer** mount → gọi `initializeMarzipano()`.
2. **initializeMarzipano**:  
   - Dynamic import Marzipano.  
   - `viewer = new Marzipano.Viewer(panoRef.value)`.  
   - `await fetchScenes()` → `marzipanoStore.setScenes(response)`.  
   - `loadScene(marzipanoStore.currentScene)` (scene đầu tiên).  
   - `watch(marzipanoStore.currentScene)` → khi đổi thì `loadScene(newScene)`.
3. **loadScene(sceneId)**:  
   - Lấy `sceneData` từ `marzipanoStore.scenes`.  
   - Tạo source/geometry/view → `viewer.createScene()` → `scene.switchTo()`.  
   - Lấy `hotspotContainer`, với mỗi hotspot trong `sceneData.hotspots` gọi `createHotspot(hotspot, hotspotContainer)`.

Khi user click hotspot có `scene`: `marzipanoStore.switchScene(id)` → watch chạy → `loadScene(id)` → scene mới + hotspot mới được tạo.

---

## 6. Mapping Tóm tắt (Cho Agent / Project khác)

| Mục | Nơi định nghĩa | Nơi sử dụng |
|-----|----------------|-------------|
| Danh sách scenes + URL panorama | `fetchScenes()` (hoặc API) → `marzipanoStore.setScenes()` | `loadScene()` đọc `marzipanoStore.scenes` |
| Scene đang xem | `marzipanoStore.currentScene` | `loadScene()`, điều kiện UI |
| Chuyển scene | `marzipanoStore.switchScene(id)` | Click hotspot có `scene` |
| Hotspot → chuyển scene | Hotspot config có `scene: "id"` | `createHotspot` → `switchScene(hotspot.scene)` |
| Hotspot → mở grid | Hotspot config có `certificationGroup: "groupId"` | `createHotspot` → `certificationStore.openGroup(hotspot.certificationGroup)` |
| Nội dung grid theo nhóm | `certificationStore.certificationGroups[groupId]` | `CertificationGrid.vue` qua `activeGroupId` |
| Hiển thị grid overlay | `certificationStore.activeGroupId !== null` | `MarzipanoViewer.vue`: `v-if="certificationStore.activeGroupId"` |
| Tooltip hotspot | `hotspot.title` + tooltipStore | `createHotspot` (mouseenter/move/leave) → `ToolTip.vue` |

---

## 7. Checklist Port sang Project khác

- [ ] Copy/adapt `useMarzipano.js`: dynamic import Marzipano, Viewer, EquirectGeometry, RectilinearView, ImageUrlSource.
- [ ] Có 1 DOM container cho viewer và gọi `useMarzipano(containerRef).initializeMarzipano()` trong onMounted.
- [ ] marzipanoStore: `currentScene`, `scenes`, `setScenes`, `switchScene`; watch `currentScene` → `loadScene`.
- [ ] Scene config: `id`, `panorama` (URL), `hotspots[]` với `id`, `yaw`, `pitch`, `image`, `title`, và **hoặc** `scene` **hoặc** `certificationGroup`.
- [ ] createHotspot: DOM element, click (scene vs certificationGroup), tooltip (tooltipStore), `container.createHotspot(el, { yaw, pitch })`.
- [ ] certificationStore: `certificationGroups` (key = groupId), `activeGroupId`, `openGroup`/`closeGroup`; UI grid/popup dùng `activeGroupId` và `selectedCertificate`.
- [ ] tooltipStore: visible, text, x, y, showTooltip/updateTooltipPosition/hideTooltip.
- [ ] Types: có thể bổ sung `marzipano.d.ts` nếu dùng TypeScript.

---

## 8. File tham chiếu nhanh

| File | Vai trò |
|------|--------|
| `src/composables/useMarzipano.js` | Khởi tạo Marzipano, fetch scenes, loadScene, createHotspot. |
| `src/store/modules/marzipanoStore.js` | Scene hiện tại và danh sách scenes. |
| `src/store/modules/certificationStore.js` | Nhóm nội dung grid và trạng thái mở/đóng/popup. |
| `src/store/modules/tooltipStore.js` | Trạng thái tooltip khi hover hotspot. |
| `src/components/MarzipanoViewer.vue` | Container pano, ToolTip, CertificationGrid (conditional). |
| `src/types/marzipano.d.ts` | Khai báo module marzipano (CommonJS). |

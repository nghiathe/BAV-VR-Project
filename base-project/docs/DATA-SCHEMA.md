# Schema dữ liệu – Scenes & Hotspots

Tài liệu tham chiếu nhanh cho cấu trúc dữ liệu dùng trong Marzipano và stores. Agent có thể dùng để validate hoặc generate config.

---

## 1. Scenes (marzipanoStore.scenes)

```json
[
  {
    "id": "default",
    "panorama": "./assets/cityView.jpg",
    "hotspots": [
      {
        "id": 1,
        "yaw": 0,
        "pitch": 0,
        "image": "./assets/BAVhotspot.png",
        "scene": "tradition-room",
        "title": "Đi đến Phòng Truyền Thống Ảo"
      }
    ]
  },
  {
    "id": "tradition-room",
    "panorama": "./assets/panorama.jpg",
    "hotspots": [
      {
        "id": 1,
        "yaw": -0.6,
        "pitch": 0.05,
        "image": "./assets/BAVhotspot.png",
        "certificationGroup": "ban-giam-hieu",
        "title": "Ban Giám Hiệu"
      },
      {
        "id": 5,
        "yaw": 3.14,
        "pitch": 0,
        "image": "./assets/BAVhotspot.png",
        "scene": "default",
        "title": "Quay lại"
      }
    ]
  }
]
```

**Quy tắc hotspot:**
- **Chuyển scene:** có `scene` (string = id scene đích), không có `certificationGroup`.
- **Mở grid:** có `certificationGroup` (string = key trong certificationGroups), không có `scene`.
- `yaw`, `pitch`: radian (số).
- `id`: number, unique trong một scene (có thể trùng giữa các scene).

---

## 2. Certification Groups (certificationStore.certificationGroups)

```json
{
  "ban-giam-hieu": {
    "title": "Ban Giám Hiệu",
    "items": [
      {
        "id": 1,
        "img": "https://example.com/photo.jpg",
        "title": "GS.TS. Nguyễn Văn A",
        "description": "Hiệu trưởng (2020 - nay). Tiến sĩ..."
      }
    ]
  }
}
```

- **Key** của object = `groupId` dùng trong hotspot (`certificationGroup`).
- Mỗi nhóm: `title` (string), `items` (array).
- Mỗi item: `id` (number), `img` (URL), `title` (string), `description` (string).

---

## 3. Flow ID

```
scene.id (string)           → marzipanoStore.currentScene, switchScene(id)
hotspot.scene (string)      → scene đích khi click “chuyển scene”
hotspot.certificationGroup  → certificationStore.openGroup(groupId)
certificationGroups[groupId]→ certificationStore.activeGroupId, displayedCertifications
```

Agent khi thêm scene mới hoặc hotspot mới cần đảm bảo:
- `scene` trỏ đúng `id` có trong `scenes`.
- `certificationGroup` trỏ đúng key có trong `certificationGroups`.

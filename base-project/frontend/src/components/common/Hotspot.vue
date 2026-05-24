<template>
    <div
      class="hotspot"
      @mouseenter="onMouseEnter"
      @mousemove="onMouseMove"
      @mouseleave="onMouseLeave"
      @click="navigateToScene"
    >
      <span class="hotspot-pulse" aria-hidden="true"></span>
      <span class="hotspot-inner">
        <img v-if="hotspot.image" :src="hotspot.image" class="hotspot-img" alt="" />
        <i v-else :class="['hotspot-icon', 'fas', hotspotIconClass]" />
      </span>
    </div>
  </template>

  <script setup>
  /**
   * Presentational hotspot (tooltip via tooltipStore + click). Virtual Room 360° hotspots
   * are DOM elements created by useMarzipano.js; ToolTip.vue (driven by tooltipStore) shows
   * the tooltip. Use this component for overlay/standalone UI; parent view should include
   * ToolTip.vue so tooltip appears on hover.
   */
  import { computed } from "vue";
  import { useTooltipStore } from "@/store/tooltipStore.js";

  const props = defineProps({
    hotspot: { type: Object, required: true },
  });

  const emit = defineEmits(["navigate", "click"]);
  const tooltipStore = useTooltipStore();

  /** SCENE = mũi tên (theo arrowDirection: up/down/left/right), RESOURCE_GRID = chữ i. */
  const hotspotIconClass = computed(() => {
    const at = props.hotspot?.actionType;
    if (at !== "SCENE") return "fa-info-circle";
    const d = (props.hotspot?.arrowDirection || "up").toLowerCase();
    if (["down", "left", "right"].includes(d)) return `fa-arrow-${d}`;
    return "fa-arrow-up";
  });

  const tooltipText = () => props.hotspot?.label || props.hotspot?.title || "Hotspot";

  const onMouseEnter = (e) => {
    tooltipStore.showTooltip(e, tooltipText());
  };

  const onMouseMove = (e) => {
    tooltipStore.updateTooltipPosition(e);
  };

  const onMouseLeave = () => {
    tooltipStore.hideTooltip();
  };

  const navigateToScene = () => {
    emit("click", props.hotspot);
    if (props.hotspot?.scene) {
      emit("navigate", { scene: props.hotspot.scene });
    }
  };
  </script>
  
  <style scoped>
  .hotspot {
    --bav-gold: #c9a227;
    --bav-gold-light: #e5c65c;
    --bav-navy: #0c2340;
    position: absolute;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .hotspot-inner {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: linear-gradient(145deg, rgba(12, 35, 64, 0.95) 0%, rgba(8, 24, 48, 0.98) 100%);
    border: 2px solid rgba(201, 162, 39, 0.6);
    box-shadow:
      0 2px 12px rgba(0, 0, 0, 0.35),
      0 0 0 0 rgba(201, 162, 39, 0.4),
      inset 0 1px 0 rgba(255, 255, 255, 0.15);
    transition: transform 0.2s ease, box-shadow 0.25s ease, border-color 0.2s ease;
  }

  .hotspot:hover .hotspot-inner {
    transform: scale(1.12);
    border-color: rgba(229, 198, 92, 0.9);
    box-shadow:
      0 4px 20px rgba(0, 0, 0, 0.4),
      0 0 24px rgba(201, 162, 39, 0.5),
      inset 0 1px 0 rgba(255, 255, 255, 0.2);
  }

  .hotspot-pulse {
    position: absolute;
    inset: -4px;
    border-radius: 50%;
    border: 2px solid rgba(201, 162, 39, 0.5);
    animation: hotspot-pulse-ring 2s ease-out infinite;
    pointer-events: none;
  }

  @keyframes hotspot-pulse-ring {
    0% {
      transform: scale(0.85);
      opacity: 0.8;
    }
    100% {
      transform: scale(1.4);
      opacity: 0;
    }
  }
  
  .hotspot-img {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    object-fit: cover;
  }
  
  .hotspot-icon {
    font-size: 1.15rem;
    color: var(--bav-gold-light);
    text-shadow: 0 0 8px rgba(201, 162, 39, 0.5);
    transition: color 0.2s ease;
  }

  .hotspot:hover .hotspot-icon {
    color: #f0d76e;
    text-shadow: 0 0 12px rgba(201, 162, 39, 0.7);
  }
  </style>
  
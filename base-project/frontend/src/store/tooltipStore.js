/**
 * Tooltip state – shared reactive refs (không dùng Pinia).
 * Dùng cho tooltip khi hover hotspot trong panorama 360° (Marzipano DOM + ToolTip.vue).
 */
import { ref } from "vue";

const tooltipVisible = ref(false);
const tooltipText = ref("");
const tooltipX = ref(0);
const tooltipY = ref(0);

function showTooltip(event, text) {
  tooltipText.value = text;
  tooltipVisible.value = true;
  updateTooltipPosition(event);
}

function hideTooltip() {
  tooltipVisible.value = false;
}

function updateTooltipPosition(event) {
  tooltipX.value = event.clientX + 10;
  tooltipY.value = event.clientY - 40;
}

export function useTooltipStore() {
  return {
    tooltipVisible,
    tooltipText,
    tooltipX,
    tooltipY,
    showTooltip,
    hideTooltip,
    updateTooltipPosition,
  };
}

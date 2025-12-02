import { ref } from "vue";

export function use3DInteractions({ castRay }) {
  const isDragging = ref(false);
  const lastPos = ref({ x: 0, y: 0 });

  const onPointerDown = (event) => {
    isDragging.value = true;
    lastPos.value = { x: event.clientX, y: event.clientY };
  };

  const onPointerMove = (event, container, onClickRegion) => {
    if (!isDragging.value) return;

    const dx = event.clientX - lastPos.value.x;
    const dy = event.clientY - lastPos.value.y;

    lastPos.value = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event, container, onClickRegion) => {
    isDragging.value = false;

    const region = castRay(event, container);
    if (region) onClickRegion(region);
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

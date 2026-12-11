---
title: STM32 CAN Bus Logger
summary: Logs CAN frames from a test bench to an SD card with an STM32 and shows live statistics over UART.
category: embedded
status: done
date: 2026-03-01
tags: [STM32, CAN, C, FreeRTOS]
course: HW/SW Codesign
cover: ../images/stm32-can-logger/cover.jpg
coverAlt: STM32 board connected to a CAN transceiver
gallery:
  - image: ../images/stm32-can-logger/gallery-1.jpg
    alt: Wiring of the CAN transceiver
    caption: Transceiver wiring on the breadboard
  - image: ../images/stm32-can-logger/gallery-2.jpg
    alt: Oscilloscope trace of a CAN frame
    caption: CAN frame on the oscilloscope
  - image: ../images/stm32-can-logger/gallery-3.jpg
    alt: Terminal output with frame statistics
repoUrl: https://github.com/example/stm32-can-logger
youtubeId: aqz-KE-bpKQ
featured: true
---

Fixture project for e2e tests.

## Ring buffer

```c
static inline bool rb_push(ring_t *rb, can_frame_t f) {
  uint16_t next = (rb->head + 1) % RB_SIZE;
  if (next == rb->tail) return false; // full
  rb->buf[rb->head] = f;
  rb->head = next;
  return true;
}
```

<script setup lang="ts">
import type { StaOpenEventDetail } from 'staple-ui';

function onOpen(event: CustomEvent<StaOpenEventDetail>): boolean {
  return event.detail.open;
}
</script>

<template>
  <sta-select label="Size" :required="true" :hide-label="true" @sta-open="onOpen">
    <sta-option value="s">Small</sta-option>
  </sta-select>
  <sta-tree selection="single" @sta-select="(e) => e.detail.item.level" />
  <sta-slider label="Volume" :value="5" />
  <!-- @vue-expect-error not 'none' | 'single' | 'multiple' -->
  <sta-tree selection="several" />
  <!-- @vue-expect-error a slider's value is a number -->
  <sta-slider value="5" />
  <!-- @vue-expect-error the open contract's detail has no 'nope' -->
  <sta-select @sta-open="(e) => e.detail.nope" />
</template>

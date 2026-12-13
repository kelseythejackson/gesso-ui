<script setup lang="ts">
import type { GsOpenEventDetail } from 'gesso-ui';

function onOpen(event: CustomEvent<GsOpenEventDetail>): boolean {
  return event.detail.open;
}
</script>

<template>
  <gs-select label="Size" :required="true" :hide-label="true" @gs-open="onOpen">
    <gs-option value="s">Small</gs-option>
  </gs-select>
  <gs-tree selection="single" @gs-select="(e) => e.detail.item.level" />
  <gs-slider label="Volume" :value="5" />
  <!-- @vue-expect-error not 'none' | 'single' | 'multiple' -->
  <gs-tree selection="several" />
  <!-- @vue-expect-error a slider's value is a number -->
  <gs-slider value="5" />
  <!-- @vue-expect-error the open contract's detail has no 'nope' -->
  <gs-select @gs-open="(e) => e.detail.nope" />
</template>

<script lang="ts">
  let count: number = $state(0);
</script>

<sta-tree selection="several"></sta-tree>
<sta-slider value="5"></sta-slider>
<sta-select onsta-open={(e) => e.detail.nope}></sta-select>
<sta-select onsta-open={(e) => (count = e.detail.open)}></sta-select>

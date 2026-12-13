<script lang="ts">
  let count: number = $state(0);
</script>

<gs-tree selection="several"></gs-tree>
<gs-slider value="5"></gs-slider>
<gs-select ongs-open={(e) => e.detail.nope}></gs-select>
<gs-select ongs-open={(e) => (count = e.detail.open)}></gs-select>
